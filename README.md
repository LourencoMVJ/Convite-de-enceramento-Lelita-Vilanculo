# Convite de Encerramento — Lelita Vilanculo

Convite digital (Astro, 100% estático) publicado no GitHub Pages, com RSVP guardado no Supabase.

## Desenvolvimento
```bash
npm install
cp .env.example .env   # preencher URL e chave anon do Supabase (opcional: sem isto corre em modo demonstração)
npm run dev
```
Personalizar convidado: `?nome=Maria%20Silva`. Dados do evento (data, local): `src/config.ts`.

## Supabase
1. Criar projecto e executar `supabase/schema.sql` no SQL Editor (tabela `rsvps`, RLS: o público só pode inserir).
2. Ver as respostas no painel do Supabase (Table Editor).

## Publicação (GitHub Pages)
1. Repositório → Settings → Pages → Source: **GitHub Actions** (repositório privado exige plano pago; caso contrário tornar público).
2. Settings → Secrets and variables → Actions: criar `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY`.
3. Cada push em `main` publica automaticamente (`.github/workflows/deploy.yml`).
