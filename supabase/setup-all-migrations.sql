-- Trikor Ventures: all migrations in order.

-- ===== 20261114000100_core_schema.sql =====
-- =====================================================================
-- Trikor Ventures - core schema
-- Tables, constraints, indexes and triggers. Security is in the next migration.
-- =====================================================================

-- ---------- shared trigger: keep updated_at current ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------- partners (property owners / suppliers) ----------
create table public.partners (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(trim(name)) > 0),
  contact_name  text,
  phone         text,
  email         text,
  notes         text,
  status        text not null default 'active' check (status in ('active', 'inactive')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- admin users (linked to Supabase Auth) ----------
create table public.admin_users (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null unique references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  role        text not null default 'admin' check (role in ('owner', 'admin', 'editor')),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- resorts ----------
create table public.resorts (
  id                 uuid primary key default gen_random_uuid(),
  resort_code        text not null unique check (resort_code ~ '^TR[0-9]{3,}$'),
  display_name       text not null check (length(trim(display_name)) > 0),
  internal_name      text not null check (length(trim(internal_name)) > 0),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  property_type      text not null default 'resort'
                     check (property_type in ('resort', 'homestay', 'villa', 'cottage', 'camp', 'treehouse', 'plantation_stay', 'other')),
  short_description  text not null default '',
  description        text not null default '',
  location           text not null check (length(trim(location)) > 0),
  address            text,
  latitude           numeric(9, 6) check (latitude between -90 and 90),
  longitude          numeric(9, 6) check (longitude between -180 and 180),
  contact_name       text,
  contact_phone      text,
  contact_email      text,
  check_in_time      time not null default '14:00',
  check_out_time     time not null default '11:00',
  activities         text not null default '',
  policies           text not null default '',
  status             text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured        boolean not null default false,
  sort_order         integer not null default 0,
  partner_id         uuid references public.partners (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index resorts_status_idx on public.resorts (status);
create index resorts_featured_idx on public.resorts (is_featured) where status = 'published';
create index resorts_location_idx on public.resorts (location);
create index resorts_partner_idx on public.resorts (partner_id);

-- ---------- room types (accommodation options within a resort) ----------
create table public.room_types (
  id                 uuid primary key default gen_random_uuid(),
  resort_id          uuid not null references public.resorts (id) on delete cascade,
  name               text not null check (length(trim(name)) > 0),
  category           text not null
                     check (category in ('cottage', 'a_frame_cabin', 'room', 'wooden_hut', 'dormitory', 'villa', 'tent', 'treehouse', 'other')),
  description        text not null default '',
  max_capacity       integer not null check (max_capacity > 0),
  base_occupancy     integer not null default 2 check (base_occupancy > 0),
  bed_configuration  text not null default '',
  ac_status          text not null default 'non_ac' check (ac_status in ('ac', 'non_ac')),
  total_units        integer not null default 1 check (total_units > 0),
  -- per_person: base_price per adult per night
  -- per_room:   base_price per unit per night
  -- fixed_package: base_price per unit for the whole stay
  pricing_model      text not null check (pricing_model in ('per_person', 'per_room', 'fixed_package')),
  base_price         numeric(10, 2) not null check (base_price >= 0),
  extra_guest_price  numeric(10, 2) check (extra_guest_price >= 0),
  status             text not null default 'active' check (status in ('active', 'inactive')),
  sort_order         integer not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint room_types_occupancy_check check (base_occupancy <= max_capacity),
  constraint room_types_resort_name_key unique (resort_id, name)
);

create index room_types_resort_idx on public.room_types (resort_id);
create index room_types_category_idx on public.room_types (category);

-- ---------- pricing rules (date-based nightly price overrides) ----------
create table public.pricing_rules (
  id                 uuid primary key default gen_random_uuid(),
  room_type_id       uuid not null references public.room_types (id) on delete cascade,
  name               text not null check (length(trim(name)) > 0),
  rule_type          text not null check (rule_type in ('seasonal', 'weekend', 'date_override')),
  start_date         date,
  end_date           date,
  -- ISO day numbers, 1 = Monday ... 7 = Sunday. Null means every day in the range.
  days_of_week       smallint[] check (days_of_week <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[]),
  price              numeric(10, 2) not null check (price >= 0),
  extra_guest_price  numeric(10, 2) check (extra_guest_price >= 0),
  priority           integer not null default 0,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint pricing_rules_date_range_check check (start_date is null or end_date is null or end_date >= start_date)
);

create index pricing_rules_room_idx on public.pricing_rules (room_type_id);
create index pricing_rules_dates_idx on public.pricing_rules (start_date, end_date) where is_active;

-- ---------- amenities catalogue ----------
create table public.amenities (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique check (code ~ '^[a-z0-9_]+$'),
  name           text not null,
  category       text not null default 'general'
                 check (category in ('general', 'pool', 'view', 'suitability', 'dining', 'activity', 'room')),
  is_filterable  boolean not null default false,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.resort_amenities (
  resort_id   uuid not null references public.resorts (id) on delete cascade,
  amenity_id  uuid not null references public.amenities (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (resort_id, amenity_id)
);
create index resort_amenities_amenity_idx on public.resort_amenities (amenity_id);

create table public.room_type_amenities (
  room_type_id  uuid not null references public.room_types (id) on delete cascade,
  amenity_id    uuid not null references public.amenities (id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (room_type_id, amenity_id)
);
create index room_type_amenities_amenity_idx on public.room_type_amenities (amenity_id);

-- ---------- resort media (files live in Supabase Storage; only paths here) ----------
create table public.resort_media (
  id              uuid primary key default gen_random_uuid(),
  resort_id       uuid not null references public.resorts (id) on delete cascade,
  room_type_id    uuid references public.room_types (id) on delete set null,
  media_type      text not null default 'image' check (media_type in ('image', 'video')),
  category        text not null default 'facilities'
                  check (category in ('cover', 'rooms', 'facilities', 'activities', 'videos')),
  storage_bucket  text not null default 'resort-media',
  storage_path    text not null check (length(trim(storage_path)) > 0),
  alt_text        text not null default '',
  is_cover        boolean not null default false,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint resort_media_path_key unique (storage_bucket, storage_path)
);

create index resort_media_resort_idx on public.resort_media (resort_id, sort_order);
create index resort_media_room_idx on public.resort_media (room_type_id);
-- at most one cover photograph per resort
create unique index resort_media_one_cover_idx on public.resort_media (resort_id) where is_cover;

-- ---------- customers ----------
create table public.customers (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null check (length(trim(full_name)) > 0),
  -- digits only, with country code, e.g. 919876543210
  phone       text not null unique check (phone ~ '^[0-9]{8,15}$'),
  email       text check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- enquiries ----------
create table public.enquiries (
  id                  uuid primary key default gen_random_uuid(),
  reference           text not null unique check (reference ~ '^TRK-[0-9]{6}-[A-Z0-9]{6}$'),
  enquiry_type        text not null default 'resort_booking' check (enquiry_type in ('resort_booking', 'general')),
  customer_id         uuid not null references public.customers (id) on delete restrict,
  resort_id           uuid references public.resorts (id) on delete set null,
  room_type_id        uuid references public.room_types (id) on delete set null,
  -- names captured at enquiry time so history survives later edits or deletions
  customer_name       text not null check (length(trim(customer_name)) > 0),
  resort_name         text,
  room_name           text,
  check_in            date,
  check_out           date,
  adults              integer not null default 1 check (adults between 1 and 100),
  children            integer not null default 0 check (children between 0 and 100),
  units               integer not null default 1 check (units between 1 and 50),
  estimated_amount    numeric(12, 2) check (estimated_amount >= 0),
  estimate_breakdown  jsonb,
  special_requests    text check (special_requests is null or length(special_requests) <= 2000),
  status              text not null default 'new'
                      check (status in ('new', 'contacted', 'availability_confirmed', 'awaiting_payment', 'confirmed', 'cancelled', 'closed')),
  admin_notes         text,
  source              text not null default 'website',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint enquiries_dates_check check (check_in is null or check_out is null or check_out > check_in),
  constraint enquiries_booking_requires_stay check (
    enquiry_type <> 'resort_booking' or (check_in is not null and check_out is not null)
  )
);

create index enquiries_customer_idx on public.enquiries (customer_id);
create index enquiries_resort_idx on public.enquiries (resort_id);
create index enquiries_room_idx on public.enquiries (room_type_id);
create index enquiries_status_idx on public.enquiries (status);
create index enquiries_created_idx on public.enquiries (created_at desc);

-- ---------- enquiry status history ----------
create table public.enquiry_status_history (
  id           uuid primary key default gen_random_uuid(),
  enquiry_id   uuid not null references public.enquiries (id) on delete cascade,
  from_status  text,
  to_status    text not null,
  note         text,
  changed_by   uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now()
);
create index enquiry_status_history_enquiry_idx on public.enquiry_status_history (enquiry_id, created_at);

-- ---------- testimonials (shown publicly only when verified AND published) ----------
create table public.testimonials (
  id             uuid primary key default gen_random_uuid(),
  customer_name  text not null check (length(trim(customer_name)) > 0),
  customer_place text,
  quote          text not null check (length(trim(quote)) > 0),
  resort_id      uuid references public.resorts (id) on delete set null,
  is_verified    boolean not null default false,
  is_published   boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index testimonials_resort_idx on public.testimonials (resort_id);

-- ---------- updated_at triggers ----------
do $$
declare
  t text;
begin
  foreach t in array array[
    'partners', 'admin_users', 'resorts', 'room_types', 'pricing_rules', 'amenities',
    'resort_media', 'customers', 'enquiries', 'testimonials'
  ]
  loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;

-- ---------- enquiry status history is written automatically ----------
create or replace function public.log_enquiry_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.enquiry_status_history (enquiry_id, from_status, to_status, note, changed_by)
    values (new.id, null, new.status, 'Enquiry received', auth.uid());
  elsif new.status is distinct from old.status then
    insert into public.enquiry_status_history (enquiry_id, from_status, to_status, changed_by)
    values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create trigger enquiries_log_status
after insert or update of status on public.enquiries
for each row execute function public.log_enquiry_status();

-- ===== 20261114000200_security.sql =====
-- =====================================================================
-- Trikor Ventures - security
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

-- ===== 20261114000300_storage.sql =====
-- =====================================================================
-- Trikor Ventures - storage
-- One public-read bucket for resort photographs and videos.
-- Path convention:  <RESORT_CODE>/<cover|rooms|facilities|activities|videos>/<file>
--   e.g.  TR001/rooms/2f9c....jpg
-- Only admins may upload, replace or delete. Anyone may view (public bucket).
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resort-media',
  'resort-media',
  true,
  52428800, -- 50 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins list resort media"
  on storage.objects for select to authenticated
  using (bucket_id = 'resort-media' and (select public.is_admin()));

create policy "Admins upload resort media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'resort-media'
    and (select public.is_admin())
    and name ~ '^TR[0-9]{3,}/(cover|rooms|facilities|activities|videos)/[A-Za-z0-9._-]+$'
  );

create policy "Admins update resort media"
  on storage.objects for update to authenticated
  using (bucket_id = 'resort-media' and (select public.is_admin()))
  with check (bucket_id = 'resort-media' and (select public.is_admin()));

create policy "Admins delete resort media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'resort-media' and (select public.is_admin()));

-- ===== 20261114000400_amenity_catalogue.sql =====
-- =====================================================================
-- Trikor Ventures - amenity catalogue (reference data, not sample data)
-- Codes marked is_filterable drive the filters on the resort listing page.
-- =====================================================================

insert into public.amenities (code, name, category, is_filterable, sort_order) values
  ('swimming_pool',       'Swimming pool',        'pool',        true,  10),
  ('private_pool',        'Private pool',         'pool',        true,  20),
  ('mountain_view',       'Mountain view',        'view',        true,  30),
  ('forest_view',         'Forest view',          'view',        true,  40),
  ('family_friendly',     'Family-friendly',      'suitability', true,  50),
  ('couple_friendly',     'Couple-friendly',      'suitability', true,  60),
  ('group_accommodation', 'Group accommodation',  'suitability', true,  70),
  ('restaurant',          'In-house restaurant',  'dining',      false, 100),
  ('breakfast_included',  'Breakfast included',   'dining',      false, 110),
  ('campfire',            'Campfire',             'activity',    false, 120),
  ('trekking',            'Guided trekking',      'activity',    false, 130),
  ('plantation_walk',     'Plantation walk',      'activity',    false, 140),
  ('wifi',                'Wi-Fi',                'general',     false, 200),
  ('parking',             'Parking',              'general',     false, 210),
  ('power_backup',        'Power backup',         'general',     false, 220),
  ('pet_friendly',        'Pet-friendly',         'general',     false, 230),
  ('hot_water',           'Hot water',            'room',        false, 300),
  ('attached_bathroom',   'Attached bathroom',    'room',        false, 310),
  ('balcony',             'Private balcony',      'room',        false, 320),
  ('room_service',        'Room service',         'room',        false, 330)
on conflict (code) do nothing;
