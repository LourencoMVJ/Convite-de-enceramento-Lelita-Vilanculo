-- =====================================================================
-- Convite de Graduação — Lelita Lourenço Macilau Vilanculo
-- Estrutura da base de dados (Supabase / PostgreSQL)
--
-- Como usar: Supabase → SQL Editor → New query → colar tudo → Run.
-- O script pode ser executado mais de uma vez sem estragar nada.
-- =====================================================================

-- 1) Tabela das respostas ------------------------------------------------
create table if not exists public.rsvps (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null,
  attendance  text        not null,
  companions  smallint    not null default 0,
  notes       text,
  created_at  timestamptz not null default now()
);

-- Regras de validação (re-criadas para que o script seja repetível,
-- e para actualizar o limite de acompanhantes caso já existisse outro).
alter table public.rsvps drop constraint if exists rsvps_name_check;
alter table public.rsvps drop constraint if exists rsvps_attendance_check;
alter table public.rsvps drop constraint if exists rsvps_companions_check;
alter table public.rsvps drop constraint if exists rsvps_notes_check;
alter table public.rsvps drop constraint if exists rsvps_decline_no_companions;

alter table public.rsvps add constraint rsvps_name_check
  check (char_length(btrim(name)) between 2 and 100);
alter table public.rsvps add constraint rsvps_attendance_check
  check (attendance in ('yes', 'no'));
alter table public.rsvps add constraint rsvps_companions_check
  check (companions between 0 and 2);                       -- máximo de 2 acompanhantes
alter table public.rsvps add constraint rsvps_notes_check
  check (notes is null or char_length(notes) <= 500);
alter table public.rsvps add constraint rsvps_decline_no_companions
  check (attendance = 'yes' or companions = 0);             -- quem recusa não traz ninguém

create index if not exists rsvps_created_at_idx on public.rsvps (created_at desc);

-- 2) Segurança (RLS) -----------------------------------------------------
-- O site usa só a chave "anon". Ela pode APENAS inserir respostas:
-- não lê, não altera e não apaga. Quem vê as respostas é você, no painel.
alter table public.rsvps enable row level security;

drop policy if exists "anon can insert rsvps" on public.rsvps;
create policy "anon can insert rsvps"
  on public.rsvps
  for insert
  to anon
  with check (true);

-- O Supabase dá permissões amplas por defeito: retirar e dar só o necessário.
revoke all on public.rsvps from anon, authenticated;
grant insert on public.rsvps to anon;

-- 3) Vistas para a organização (só visíveis no painel / service_role) ----
-- Última resposta de cada pessoa (se alguém responder duas vezes, vale a mais recente).
create or replace view public.rsvp_latest
with (security_invoker = true) as
select distinct on (lower(btrim(name)))
       id, btrim(name) as name, attendance, companions, notes, created_at
from public.rsvps
order by lower(btrim(name)), created_at desc;

-- Totais para planear lugares e catering.
create or replace view public.rsvp_summary
with (security_invoker = true) as
select
  count(*) filter (where attendance = 'yes')                       as pessoas_que_confirmaram,
  count(*) filter (where attendance = 'no')                        as pessoas_que_recusaram,
  coalesce(sum(companions) filter (where attendance = 'yes'), 0)   as acompanhantes,
  coalesce(sum(1 + companions) filter (where attendance = 'yes'), 0) as total_de_lugares
from public.rsvp_latest;

revoke all on public.rsvp_latest, public.rsvp_summary from anon, authenticated;

-- =====================================================================
-- Consultas úteis (executar à parte no SQL Editor):
--   select * from public.rsvp_summary;
--   select name, attendance, companions, notes, created_at
--     from public.rsvp_latest order by created_at desc;
-- =====================================================================
