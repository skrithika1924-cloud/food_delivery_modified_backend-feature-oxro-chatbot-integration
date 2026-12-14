create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  full_address text not null,
  flat text not null default '',
  street text not null default '',
  area text not null default '',
  landmark text not null default '',
  city text not null,
  state text not null,
  pincode text not null,
  latitude double precision not null,
  longitude double precision not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_addresses_latitude_range check (latitude between -90 and 90),
  constraint customer_addresses_longitude_range check (longitude between -180 and 180),
  constraint customer_addresses_pincode_format check (pincode ~ '^[0-9]{6}$')
);

create index if not exists customer_addresses_user_created_idx
  on public.customer_addresses (user_id, created_at desc);

create unique index if not exists customer_addresses_one_default_per_user_idx
  on public.customer_addresses (user_id)
  where is_default;

alter table public.customer_addresses enable row level security;
alter table public.customer_addresses force row level security;

drop policy if exists "Customers can read their own addresses" on public.customer_addresses;
create policy "Customers can read their own addresses"
  on public.customer_addresses for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Customers can insert their own addresses" on public.customer_addresses;
create policy "Customers can insert their own addresses"
  on public.customer_addresses for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Customers can update their own addresses" on public.customer_addresses;
create policy "Customers can update their own addresses"
  on public.customer_addresses for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Customers can delete their own addresses" on public.customer_addresses;
create policy "Customers can delete their own addresses"
  on public.customer_addresses for delete to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.customer_addresses to authenticated;
revoke all on public.customer_addresses from anon;