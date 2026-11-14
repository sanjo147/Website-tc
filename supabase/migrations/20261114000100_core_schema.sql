-- =====================================================================
-- Trikor Ventures – core schema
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
  -- ISO day numbers, 1 = Monday … 7 = Sunday. Null means every day in the range.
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
