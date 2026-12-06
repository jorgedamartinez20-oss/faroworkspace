-- Estadísticas de galerías (sin registro de quien mira) + corazones (likes) en galerías públicas.
-- Se cuenta: entradas, visitas (visitantes distintos), descargas, compartidas, likes y reseñas.
-- Quien mira se identifica solo con un código al azar guardado en su navegador; no hay nombre, correo ni cuenta.
-- Correr UNA vez en Supabase › SQL Editor. Es seguro volver a correrlo.

create table if not exists public.en_eventos (
  id bigint generated always as identity primary key,
  proyecto_id uuid not null references public.en_proyectos(id) on delete cascade,
  tipo text not null check (tipo in ('entrada','descarga','compartida')),
  archivo_id uuid,
  visitante text not null,
  n int not null default 1,
  creado timestamptz not null default now()
);
create index if not exists en_eventos_proy on public.en_eventos (proyecto_id, tipo);
alter table public.en_eventos enable row level security;
drop policy if exists en_eventos_admin on public.en_eventos;
create policy en_eventos_admin on public.en_eventos for select to authenticated
  using (public.es_admin() or public.tiene_permiso('clientes'));

create table if not exists public.en_likes (
  proyecto_id uuid not null references public.en_proyectos(id) on delete cascade,
  archivo_id uuid not null,
  visitante text not null,
  creado timestamptz not null default now(),
  primary key (archivo_id, visitante)
);
create index if not exists en_likes_proy on public.en_likes (proyecto_id);
alter table public.en_likes enable row level security;
drop policy if exists en_likes_admin on public.en_likes;
create policy en_likes_admin on public.en_likes for select to authenticated
  using (public.es_admin() or public.tiene_permiso('clientes'));

-- Resuelve el proyecto: por enlace público (token) o por id (galería privada). Devuelve null si no existe o no es visible.
create or replace function public.en_proyecto_de(p_token text, p_proyecto uuid)
returns uuid language sql stable security definer set search_path to 'public' as $$
  select p.id from public.en_proyectos p
  where p.visible and (
    (p_token is not null and length(p_token) >= 20 and p.config->>'acceso' = 'publica' and p.config->>'token_publico' = p_token)
    or (p_token is null and p_proyecto is not null and p.id = p_proyecto))
  limit 1
$$;

-- Registra una entrada, descarga o compartida.
create or replace function public.en_evento(p_token text, p_proyecto uuid, p_tipo text, p_visitante text, p_archivo uuid default null, p_n int default 1)
returns boolean language plpgsql security definer set search_path to 'public' as $$
declare pid uuid;
begin
  if p_tipo not in ('entrada','descarga','compartida') or p_visitante is null or length(p_visitante) < 8 or length(p_visitante) > 64 then return false; end if;
  pid := public.en_proyecto_de(p_token, p_proyecto);
  if pid is null then return false; end if;
  -- tope contra abuso: una persona no suma más de 400 eventos por galería al día
  if (select count(*) from public.en_eventos e where e.proyecto_id = pid and e.visitante = p_visitante and e.creado > now() - interval '1 day') >= 400 then return false; end if;
  insert into public.en_eventos (proyecto_id, tipo, archivo_id, visitante, n)
  values (pid, p_tipo, p_archivo, p_visitante, greatest(1, least(coalesce(p_n, 1), 500)));
  return true;
end $$;
grant execute on function public.en_evento(text, uuid, text, text, uuid, int) to anon, authenticated;

-- Corazón: pone o quita el like de este visitante a una foto. Devuelve el total de esa foto.
create or replace function public.en_like(p_token text, p_proyecto uuid, p_archivo uuid, p_visitante text, p_on boolean)
returns int language plpgsql security definer set search_path to 'public' as $$
declare pid uuid;
begin
  if p_visitante is null or length(p_visitante) < 8 or length(p_visitante) > 64 then return null; end if;
  pid := public.en_proyecto_de(p_token, p_proyecto);
  if pid is null or not exists (select 1 from public.en_archivos a where a.id = p_archivo and a.proyecto_id = pid) then return null; end if;
  if p_on then
    insert into public.en_likes (proyecto_id, archivo_id, visitante) values (pid, p_archivo, p_visitante) on conflict do nothing;
  else
    delete from public.en_likes where archivo_id = p_archivo and visitante = p_visitante;
  end if;
  return (select count(*)::int from public.en_likes where archivo_id = p_archivo);
end $$;
grant execute on function public.en_like(text, uuid, uuid, text, boolean) to anon, authenticated;

-- Al abrir la galería: cuántos likes tiene cada foto y cuáles marcó este visitante.
create or replace function public.en_likes_galeria(p_token text, p_proyecto uuid, p_visitante text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare pid uuid;
begin
  pid := public.en_proyecto_de(p_token, p_proyecto);
  if pid is null then return jsonb_build_object('conteos', '{}'::jsonb, 'mios', '[]'::jsonb); end if;
  return jsonb_build_object(
    'conteos', coalesce((select jsonb_object_agg(t.archivo_id::text, t.c) from (select archivo_id, count(*)::int c from public.en_likes where proyecto_id = pid group by archivo_id) t), '{}'::jsonb),
    'mios', coalesce((select jsonb_agg(archivo_id) from public.en_likes where proyecto_id = pid and visitante = coalesce(p_visitante, '')), '[]'::jsonb));
end $$;
grant execute on function public.en_likes_galeria(text, uuid, text) to anon, authenticated;

-- Para el Workspace (solo administrador / permiso Clientes): resumen por galería.
create or replace function public.en_stats(p_proyectos uuid[])
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not (public.es_admin() or public.tiene_permiso('clientes')) then raise exception 'sin permiso' using errcode = '42501'; end if;
  return coalesce((select jsonb_object_agg(p.id::text, jsonb_build_object(
      'entradas', (select count(*) from public.en_eventos e where e.proyecto_id = p.id and e.tipo = 'entrada'),
      'visitas', (select count(distinct e.visitante) from public.en_eventos e where e.proyecto_id = p.id and e.tipo = 'entrada'),
      'descargas', (select coalesce(sum(e.n), 0) from public.en_eventos e where e.proyecto_id = p.id and e.tipo = 'descarga'),
      'compartidas', (select coalesce(sum(e.n), 0) from public.en_eventos e where e.proyecto_id = p.id and e.tipo = 'compartida'),
      'likes', (select count(*) from public.en_likes l where l.proyecto_id = p.id),
      'resenas', (select count(*) from public.en_resenas r where r.proyecto_id = p.id),
      'ultima', (select max(e.creado) from public.en_eventos e where e.proyecto_id = p.id),
      'top', coalesce((select jsonb_agg(jsonb_build_object('id', t.archivo_id, 'n', t.c) order by t.c desc)
                       from (select archivo_id, count(*)::int c from public.en_likes where proyecto_id = p.id group by archivo_id order by c desc limit 5) t), '[]'::jsonb)))
    from public.en_proyectos p where p.id = any(p_proyectos)), '{}'::jsonb);
end $$;
grant execute on function public.en_stats(uuid[]) to authenticated;
