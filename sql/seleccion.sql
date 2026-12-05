-- Faro Workspace · Ronda de selección (el cliente elige qué fotos "compra")
-- Solo agrega tablas y un bucket NUEVOS (prefijo se_ / bucket "seleccion"); no toca galerías, entregas ni ninguna tabla existente.
-- El cliente NO lee estas tablas: entra por la función "seleccion" (Edge Function) con correo + código.
-- Ya aplicado en Supabase; este archivo es el respaldo por si hay que correrlo otra vez (es seguro repetirlo).

create table if not exists public.se_rondas (
  id             uuid primary key,
  creado         timestamptz not null default now(),
  cliente_id     uuid references public.cl_clientes(id) on delete set null,
  nombre         text not null check (length(nombre) <= 120),
  correo         text not null check (length(correo) <= 200),
  codigo_hash    text not null,                       -- sha256(CODIGO:id); el código en claro no se guarda
  precio         numeric(10,2) not null default 50 check (precio >= 0),
  ventana_horas  integer not null default 5 check (ventana_horas between 1 and 72),
  estado         text not null default 'lista' check (estado in ('lista','abierta','enviada','cerrada')),
  abierta_en     timestamptz,                         -- primer ingreso: desde aquí corren las horas
  vence_en       timestamptz,
  intentos       integer not null default 0,          -- códigos fallidos (se bloquea a los 8)
  sesion_hash    text,                                -- una sola sesión a la vez
  sesion_latido  timestamptz,
  enviada_en     timestamptz,
  nota           text check (length(nota) <= 500)
);
create index if not exists se_rondas_correo on public.se_rondas (lower(correo));

create table if not exists public.se_fotos (
  id        uuid primary key default gen_random_uuid(),
  ronda_id  uuid not null references public.se_rondas(id) on delete cascade,
  orden     integer not null default 0,
  nombre    text not null default '',
  ruta      text not null,                            -- ruta dentro del bucket "seleccion" (miniatura con marca de agua)
  ancho     integer,
  alto      integer,
  archivo_id uuid,                                    -- si salió de una galería de Entregas (en_archivos), para enlazar luego la entrega final
  creado    timestamptz not null default now()
);
create index if not exists se_fotos_ronda on public.se_fotos (ronda_id, orden);

create table if not exists public.se_elegidas (
  ronda_id  uuid not null references public.se_rondas(id) on delete cascade,
  foto_id   uuid not null references public.se_fotos(id) on delete cascade,
  creado    timestamptz not null default now(),
  primary key (ronda_id, foto_id)
);

create table if not exists public.se_solicitudes (
  id          uuid primary key default gen_random_uuid(),
  ronda_id    uuid not null references public.se_rondas(id) on delete cascade,
  enviada_en  timestamptz not null default now(),
  items       jsonb not null default '[]'::jsonb,     -- [{id, nombre, orden}]
  cantidad    integer not null default 0,
  precio      numeric(10,2) not null default 0,
  total       numeric(10,2) not null default 0,
  nota        text check (length(nota) <= 500),
  estado      text not null default 'nueva' check (estado in ('nueva','atendida'))
);
create index if not exists se_solicitudes_ronda on public.se_solicitudes (ronda_id);

alter table public.se_rondas      enable row level security;
alter table public.se_fotos       enable row level security;
alter table public.se_elegidas    enable row level security;
alter table public.se_solicitudes enable row level security;

do $$
declare t text;
begin
  foreach t in array array['se_rondas','se_fotos','se_elegidas','se_solicitudes'] loop
    execute format('drop policy if exists "admin todo" on public.%I', t);
    execute format('create policy "admin todo" on public.%I for all using (es_admin()) with check (es_admin())', t);
    execute format('drop policy if exists "equipo clientes %s" on public.%I', t, t);
    execute format('create policy "equipo clientes %s" on public.%I for all using (tiene_permiso(''clientes'')) with check (tiene_permiso(''clientes''))', t, t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Bucket privado con las fotos ya reducidas y con marca de agua (nunca los originales)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seleccion', 'seleccion', false, 3145728, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "seleccion equipo ver" on storage.objects;
create policy "seleccion equipo ver" on storage.objects for select to authenticated
  using (bucket_id = 'seleccion' and (public.es_admin() or public.tiene_permiso('clientes')));
drop policy if exists "seleccion equipo subir" on storage.objects;
create policy "seleccion equipo subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'seleccion' and (public.es_admin() or public.tiene_permiso('clientes')));
drop policy if exists "seleccion equipo cambiar" on storage.objects;
create policy "seleccion equipo cambiar" on storage.objects for update to authenticated
  using (bucket_id = 'seleccion' and (public.es_admin() or public.tiene_permiso('clientes')));
drop policy if exists "seleccion equipo borrar" on storage.objects;
create policy "seleccion equipo borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'seleccion' and (public.es_admin() or public.tiene_permiso('clientes')));

notify pgrst, 'reload schema';
