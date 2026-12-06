-- Galería pública con la misma vista que la privada (portada, estilo, colores, música), sin login ni carrito.
-- El servicio de archivos solo reenvía "lista", "titulo", "archivos" y 3 campos de config, así que la configuración
-- completa viaja como JSON dentro de "lista" y la música como archivos de audio al inicio de "archivos" (meta.musica = true).
create or replace function public.en_lista_publica(p_token text)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(
    (select jsonb_build_object(
      'lista', l.nombre,
      'titulo', coalesce(p.config->>'titulo', p.titulo),
      'config', p.config,
      'archivos', coalesce((
        select jsonb_agg(jsonb_build_object('id', a.id, 'key', a.key, 'nombre', a.nombre, 'tipo', a.tipo, 'meta', a.meta) order by a.orden, a.creado)
        from public.en_lista_fotos lf join public.en_archivos a on a.id = lf.archivo_id
        where lf.lista_id = l.id and a.habilitado and a.tipo = 'imagen'), '[]'::jsonb))
     from public.en_listas l join public.en_proyectos p on p.id = l.proyecto_id
     where l.token = p_token and p.visible),
    (select jsonb_build_object(
      'lista', jsonb_build_object('pub', 1, 'vence', p.vence, 'config', p.config - 'token_publico' - 'musicas' - 'musica' - 'codigo' - 'descuento' - 'bienvenida' - 'nombre')::text,
      'titulo', coalesce(p.config->>'titulo', p.titulo),
      'config', p.config - 'token_publico',
      'archivos',
        coalesce((
          select jsonb_agg(jsonb_build_object('id', 'mus-' || t.o, 'key', t.k, 'nombre', regexp_replace(t.k, '^.*/', ''), 'tipo', 'audio', 'meta', jsonb_build_object('musica', true)) order by t.o)
          from jsonb_array_elements_text(
            case when jsonb_typeof(p.config->'musicas') = 'array' then p.config->'musicas'
                 when coalesce(p.config->>'musica', '') <> '' then jsonb_build_array(p.config->>'musica')
                 else '[]'::jsonb end) with ordinality as t(k, o)
          where t.o <= 3 and t.k like 'faro-studios/musica-galerias/%' and t.k not like '%..%'), '[]'::jsonb)
        || coalesce((
          select jsonb_agg(jsonb_build_object('id', a.id, 'key', a.key, 'nombre', a.nombre, 'tipo', a.tipo, 'meta', a.meta) order by a.orden, a.creado)
          from public.en_archivos a
          where a.proyecto_id = p.id and a.habilitado and a.tipo = 'imagen'), '[]'::jsonb))
     from public.en_proyectos p
     where p.visible and (p.vence is null or p.vence >= (now() at time zone 'America/Guatemala')::date) and p.config->>'acceso' = 'publica' and p.config->>'token_publico' = p_token and length(p_token) >= 20),
    'null'::jsonb)
$$;

-- Reseñas desde la galería pública (sin cuenta): se guardan a nombre de la cuenta dueña del proyecto, sin publicar (tú las apruebas).
create or replace function public.en_resena_publica(p_token text, p_nombre text, p_sesion text, p_estrellas int, p_texto text)
returns boolean language plpgsql security definer set search_path to 'public' as $$
declare pr public.en_proyectos%rowtype;
begin
  if p_token is null or length(p_token) < 20 or p_estrellas is null or p_estrellas < 1 or p_estrellas > 5 then return false; end if;
  select * into pr from public.en_proyectos p
   where p.visible and p.config->>'acceso' = 'publica' and p.config->>'token_publico' = p_token
     and (p.vence is null or p.vence >= (now() at time zone 'America/Guatemala')::date);
  if not found then return false; end if;
  if (select count(*) from public.en_resenas r where r.proyecto_id = pr.id) >= 300 then return false; end if;
  insert into public.en_resenas (proyecto_id, user_id, nombre, sesion, estrellas, texto, autoriza, publicada)
  values (pr.id, pr.cuenta_id, left(coalesce(p_nombre, ''), 60), left(coalesce(p_sesion, ''), 60), p_estrellas, left(coalesce(p_texto, ''), 1500), true, false);
  return true;
end $$;
grant execute on function public.en_resena_publica(text, text, text, int, text) to anon, authenticated;
