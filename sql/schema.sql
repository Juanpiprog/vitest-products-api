-- =========================================================
-- schema.sql
-- Script para crear la tabla "products" en Supabase (PostgreSQL).
--
-- NOTA: En Supabase la "base de datos" ya existe automáticamente
-- al crear el proyecto (es una instancia Postgres). Este script
-- solo crea la tabla y sus reglas dentro de esa base de datos.
--
-- CÓMO EJECUTARLO:
--   1. Entra a tu proyecto en https://app.supabase.com
--   2. Ve a "SQL Editor" -> "New query"
--   3. Pega este archivo completo y presiona "Run"
--
-- (Alternativa por CLI: supabase db push, usando este archivo
--  dentro de supabase/migrations/)
-- =========================================================

-- Extensión necesaria para generar UUIDs (ya viene habilitada
-- por defecto en la mayoría de proyectos Supabase)
create extension if not exists "pgcrypto";

-- Elimina la tabla si ya existe (útil en entornos de aprendizaje/demo)
-- Comenta esta línea si NO quieres borrar datos existentes.
drop table if exists public.products;

create table public.products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  price       numeric(12, 2) not null check (price > 0),
  stock       integer not null default 0 check (stock >= 0),
  category    text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.products is 'Catálogo de productos usado en el proyecto de ejemplo vitest-products-api';

-- Índice útil para filtrar/ordenar por categoría
create index if not exists idx_products_category on public.products (category);

-- =========================================================
-- Trigger para actualizar automáticamente "updated_at"
-- =========================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on public.products;

create trigger trg_products_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

-- =========================================================
-- Row Level Security (RLS)
-- Habilitada por buenas prácticas. Para este proyecto de
-- aprendizaje se define una política abierta; en producción
-- deberías restringirla según roles/autenticación reales.
-- =========================================================
alter table public.products enable row level security;

drop policy if exists "Permitir todo (demo)" on public.products;

create policy "Permitir todo (demo)"
on public.products
for all
using (true)
with check (true);

-- Si usas la clave "anon" desde el backend en lugar de la
-- "service_role", esta política abierta es necesaria para que
-- el CRUD funcione. Si en cambio usas SUPABASE_KEY=service_role
-- (recomendado para un backend propio), RLS se omite igual y
-- podrías incluso dejar la tabla sin política pública.
