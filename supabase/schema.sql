-- IvoireTech : à exécuter une fois dans Supabase (menu SQL Editor > New query > coller > Run).

create table if not exists public.products (
  slug text primary key,
  data jsonb not null,
  position integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  id integer primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Sécurité : RLS activé sans aucune règle publique.
-- Seul le serveur du site (clé service_role, jamais envoyée au navigateur) peut lire et écrire.
alter table public.products enable row level security;
alter table public.settings enable row level security;

-- Factures (données clients : jamais publiques)
create table if not exists public.invoices (
  id text primary key,
  seq integer not null unique,
  data jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.invoices enable row level security;

-- Photos produits : dossier public en lecture, écriture réservée au serveur.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produits', 'produits', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
