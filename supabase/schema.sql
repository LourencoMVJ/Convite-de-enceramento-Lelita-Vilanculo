-- Execute no SQL Editor do Supabase (uma vez).
create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 100),
  attendance  text not null check (attendance in ('yes', 'no')),
  companions  smallint not null default 0 check (companions between 0 and 2),
  notes       text check (notes is null or char_length(notes) <= 500),
  created_at  timestamptz not null default now()
);

alter table public.rsvps enable row level security;

-- O público (anon) só pode INSERIR. Sem SELECT/UPDATE/DELETE: as respostas
-- ficam visíveis apenas para si no painel do Supabase.
drop policy if exists "anon can insert rsvps" on public.rsvps;
create policy "anon can insert rsvps"
  on public.rsvps for insert to anon
  with check (true);

revoke all on public.rsvps from anon, authenticated;
grant insert on public.rsvps to anon;

-- Se a tabela já existia com o limite antigo (3), actualize a regra:
-- alter table public.rsvps drop constraint if exists rsvps_companions_check;
-- alter table public.rsvps add constraint rsvps_companions_check check (companions between 0 and 2);
