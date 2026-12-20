-- IvoireTech : table des factures. À exécuter une fois dans Supabase (SQL Editor > New query > coller > Run).
create table if not exists public.invoices (
  id text primary key,
  seq integer not null unique,
  data jsonb not null,
  created_at timestamptz not null default now()
);
-- Données clients : aucune règle publique, seul le serveur du site peut lire et écrire.
alter table public.invoices enable row level security;
