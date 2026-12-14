create table if not exists public.app_documents (
  key text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint app_documents_key_format check (key ~ '^[a-z][a-z0-9_]{0,62}$'),
  constraint app_documents_known_domain check (key in (
    'users', 'orders', 'coupons', 'wallets', 'wallet_ledger', 'wallet_topups',
    'wallet_pending_authorizations', 'wallet_idempotency', 'otp_verifications',
    'saved_addresses', 'dineout_bookings', 'categories', 'restaurants',
    'dineout_venues', 'locations'
  )),
  constraint app_documents_data_type check (jsonb_typeof(data) in ('object', 'array'))
);

alter table public.app_documents
  drop constraint if exists app_documents_known_domain;
alter table public.app_documents
  add constraint app_documents_known_domain check (key in (
    'users', 'orders', 'coupons', 'wallets', 'wallet_ledger', 'wallet_topups',
    'wallet_pending_authorizations', 'wallet_idempotency', 'otp_verifications',
    'saved_addresses', 'dineout_bookings', 'categories', 'restaurants',
    'dineout_venues', 'locations'
  ));

create index if not exists app_documents_updated_at_idx
  on public.app_documents (updated_at desc);
create index if not exists app_documents_data_gin_idx
  on public.app_documents using gin (data jsonb_path_ops);

alter table public.app_documents enable row level security;
alter table public.app_documents force row level security;

drop policy if exists "No client access to app documents" on public.app_documents;
revoke all on table public.app_documents from public, anon, authenticated;
grant all on table public.app_documents to service_role;
