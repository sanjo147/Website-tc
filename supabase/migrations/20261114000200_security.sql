-- =====================================================================
-- Trikor Ventures – security
-- Row Level Security, column-level grants and the public enquiry function.
--
-- Model
--   anon           reads published catalogue data (safe columns only) and may call
--                  create_enquiry(). It has NO direct access to customers or enquiries.
--   authenticated  gets rows only when listed in admin_users (is_admin()).
--   service_role   bypasses RLS; never used by the website itself.
-- =====================================================================

-- ---------- admin check ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
      and a.is_active
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, service_role;

-- ---------- enable RLS everywhere ----------
alter table public.partners               enable row level security;
alter table public.admin_users            enable row level security;
alter table public.resorts                enable row level security;
alter table public.room_types             enable row level security;
alter table public.pricing_rules          enable row level security;
alter table public.amenities              enable row level security;
alter table public.resort_amenities       enable row level security;
alter table public.room_type_amenities    enable row level security;
alter table public.resort_media           enable row level security;
alter table public.customers              enable row level security;
alter table public.enquiries              enable row level security;
alter table public.enquiry_status_history enable row level security;
alter table public.testimonials           enable row level security;

-- ---------- start from zero privileges, then grant deliberately ----------
revoke all on all tables in schema public from anon, authenticated;

-- anon: published catalogue, safe columns only.
-- resorts deliberately excludes internal_name, contact_*, partner_id.
grant select (
  id, resort_code, display_name, slug, property_type, short_description, description,
  location, address, latitude, longitude, check_in_time, check_out_time,
  activities, policies, status, is_featured, sort_order, created_at
) on public.resorts to anon;
grant select on public.room_types, public.pricing_rules, public.amenities,
  public.resort_amenities, public.room_type_amenities, public.resort_media to anon;
grant select (id, customer_name, customer_place, quote, resort_id, is_verified, is_published, created_at)
  on public.testimonials to anon;

-- authenticated: table privileges are broad, rows are gated by is_admin() below.
grant select, insert, update, delete on
  public.partners, public.resorts, public.room_types, public.pricing_rules, public.amenities,
  public.resort_amenities, public.room_type_amenities, public.resort_media, public.testimonials
  to authenticated;
grant select on public.admin_users to authenticated;
grant select, update on public.customers, public.enquiries to authenticated;
grant select, insert on public.enquiry_status_history to authenticated;

-- ---------- public (anon) read policies ----------
create policy "Public reads published resorts"
  on public.resorts for select to anon
  using (status = 'published');

create policy "Public reads active rooms of published resorts"
  on public.room_types for select to anon
  using (
    status = 'active'
    and exists (select 1 from public.resorts r where r.id = resort_id and r.status = 'published')
  );

create policy "Public reads active pricing rules of visible rooms"
  on public.pricing_rules for select to anon
  using (
    is_active
    and exists (select 1 from public.room_types rt where rt.id = room_type_id)
  );

create policy "Public reads amenities"
  on public.amenities for select to anon
  using (true);

create policy "Public reads amenities of published resorts"
  on public.resort_amenities for select to anon
  using (exists (select 1 from public.resorts r where r.id = resort_id and r.status = 'published'));

create policy "Public reads amenities of visible rooms"
  on public.room_type_amenities for select to anon
  using (exists (select 1 from public.room_types rt where rt.id = room_type_id));

create policy "Public reads media of published resorts"
  on public.resort_media for select to anon
  using (exists (select 1 from public.resorts r where r.id = resort_id and r.status = 'published'));

create policy "Public reads verified published testimonials"
  on public.testimonials for select to anon
  using (is_verified and is_published);

-- ---------- admin policies ----------
do $$
declare
  t text;
begin
  foreach t in array array[
    'partners', 'resorts', 'room_types', 'pricing_rules', 'amenities',
    'resort_amenities', 'room_type_amenities', 'resort_media', 'testimonials'
  ]
  loop
    execute format(
      'create policy "Admins manage %s" on public.%I for all to authenticated '
      || 'using ((select public.is_admin())) with check ((select public.is_admin()))',
      t, t
    );
  end loop;
end;
$$;

create policy "Admins read admin users"
  on public.admin_users for select to authenticated
  using ((select public.is_admin()));

create policy "Admins read customers"
  on public.customers for select to authenticated
  using ((select public.is_admin()));
create policy "Admins update customers"
  on public.customers for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Admins read enquiries"
  on public.enquiries for select to authenticated
  using ((select public.is_admin()));
create policy "Admins update enquiries"
  on public.enquiries for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Admins read enquiry history"
  on public.enquiry_status_history for select to authenticated
  using ((select public.is_admin()));
create policy "Admins add enquiry history notes"
  on public.enquiry_status_history for insert to authenticated
  with check ((select public.is_admin()));

-- ---------- public enquiry submission ----------
-- The only way the public website writes customer data. It validates everything
-- again on the database side, so the function is safe to call directly.
create or replace function public.create_enquiry(
  p_enquiry_type       text,
  p_full_name          text,
  p_phone              text,
  p_email              text default null,
  p_resort_id          uuid default null,
  p_room_type_id       uuid default null,
  p_check_in           date default null,
  p_check_out          date default null,
  p_adults             integer default 1,
  p_children           integer default 0,
  p_units              integer default 1,
  p_estimated_amount   numeric default null,
  p_estimate_breakdown jsonb default null,
  p_special_requests   text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name        text := trim(coalesce(p_full_name, ''));
  v_phone       text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_email       text := nullif(lower(trim(coalesce(p_email, ''))), '');
  v_requests    text := nullif(trim(coalesce(p_special_requests, '')), '');
  v_today       date := (now() at time zone 'Asia/Kolkata')::date;
  v_resort      public.resorts%rowtype;
  v_room        public.room_types%rowtype;
  v_customer_id uuid;
  v_reference   text;
  v_attempt     integer := 0;
begin
  if p_enquiry_type not in ('resort_booking', 'general') then
    raise exception 'Invalid enquiry type' using errcode = '22023';
  end if;
  if length(v_name) < 2 or length(v_name) > 120 then
    raise exception 'Please provide your full name' using errcode = '22023';
  end if;
  if v_phone !~ '^[0-9]{8,15}$' then
    raise exception 'Please provide a valid phone number with country code' using errcode = '22023';
  end if;
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Please provide a valid email address' using errcode = '22023';
  end if;
  if length(coalesce(v_requests, '')) > 2000 then
    raise exception 'Message is too long' using errcode = '22023';
  end if;
  if p_estimated_amount is not null and (p_estimated_amount < 0 or p_estimated_amount > 99999999) then
    raise exception 'Invalid estimated amount' using errcode = '22023';
  end if;

  if p_enquiry_type = 'resort_booking' then
    select * into v_resort from public.resorts where id = p_resort_id and status = 'published';
    if not found then
      raise exception 'This resort is not available for enquiries' using errcode = '22023';
    end if;

    select * into v_room from public.room_types
      where id = p_room_type_id and resort_id = v_resort.id and status = 'active';
    if not found then
      raise exception 'This accommodation is not available for enquiries' using errcode = '22023';
    end if;

    if p_check_in is null or p_check_out is null then
      raise exception 'Check-in and check-out dates are required' using errcode = '22023';
    end if;
    if p_check_in < v_today then
      raise exception 'Check-in date cannot be in the past' using errcode = '22023';
    end if;
    if p_check_out <= p_check_in or p_check_out - p_check_in > 60 then
      raise exception 'Check-out must be 1 to 60 nights after check-in' using errcode = '22023';
    end if;
    if coalesce(p_adults, 0) < 1 or coalesce(p_children, -1) < 0 or coalesce(p_units, 0) < 1 then
      raise exception 'Invalid guest or unit count' using errcode = '22023';
    end if;
    if p_units > v_room.total_units then
      raise exception 'Only % unit(s) of this accommodation exist', v_room.total_units using errcode = '22023';
    end if;
    if p_adults + p_children > v_room.max_capacity * p_units then
      raise exception 'Guest count exceeds the capacity of the selected units' using errcode = '22023';
    end if;
  end if;

  insert into public.customers (full_name, phone, email)
  values (v_name, v_phone, v_email)
  on conflict (phone) do update
    set email = coalesce(excluded.email, public.customers.email)
  returning id into v_customer_id;

  loop
    v_attempt := v_attempt + 1;
    v_reference := 'TRK-' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-'
      || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    begin
      insert into public.enquiries (
        reference, enquiry_type, customer_id, customer_name, resort_id, room_type_id,
        resort_name, room_name, check_in, check_out, adults, children, units,
        estimated_amount, estimate_breakdown, special_requests
      ) values (
        v_reference, p_enquiry_type, v_customer_id, v_name,
        case when p_enquiry_type = 'resort_booking' then v_resort.id end,
        case when p_enquiry_type = 'resort_booking' then v_room.id end,
        case when p_enquiry_type = 'resort_booking' then v_resort.display_name end,
        case when p_enquiry_type = 'resort_booking' then v_room.name end,
        case when p_enquiry_type = 'resort_booking' then p_check_in end,
        case when p_enquiry_type = 'resort_booking' then p_check_out end,
        case when p_enquiry_type = 'resort_booking' then p_adults else 1 end,
        case when p_enquiry_type = 'resort_booking' then p_children else 0 end,
        case when p_enquiry_type = 'resort_booking' then p_units else 1 end,
        case when p_enquiry_type = 'resort_booking' then p_estimated_amount end,
        case when p_enquiry_type = 'resort_booking' then p_estimate_breakdown end,
        v_requests
      );
      exit;
    exception when unique_violation then
      if v_attempt >= 5 then
        raise;
      end if;
    end;
  end loop;

  return v_reference;
end;
$$;

revoke all on function public.create_enquiry(
  text, text, text, text, uuid, uuid, date, date, integer, integer, integer, numeric, jsonb, text
) from public;
grant execute on function public.create_enquiry(
  text, text, text, text, uuid, uuid, date, date, integer, integer, integer, numeric, jsonb, text
) to anon, authenticated, service_role;

-- trigger helpers are not meant to be called through the API
revoke all on function public.set_updated_at() from public;
revoke all on function public.log_enquiry_status() from public;
