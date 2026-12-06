-- Galería pública: un enlace único, sin correo ni contraseña, con todas las fotos habilitadas del proyecto.
-- No cambia tablas: el proyecto guarda config.acceso = 'publica' y config.token_publico (el enlace).
-- Mismo punto de entrada que las listas compartidas (en_lista_publica), así el servicio de archivos no cambia.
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
      'lista', '',
      'publica', true,
      'titulo', coalesce(p.config->>'titulo', p.titulo),
      'config', p.config,
      'archivos', coalesce((
        select jsonb_agg(jsonb_build_object('id', a.id, 'key', a.key, 'nombre', a.nombre, 'tipo', a.tipo, 'meta', a.meta) order by a.orden, a.creado)
        from public.en_archivos a
        where a.proyecto_id = p.id and a.habilitado and a.tipo = 'imagen'), '[]'::jsonb))
     from public.en_proyectos p
     where p.visible and p.config->>'acceso' = 'publica' and p.config->>'token_publico' = p_token and length(p_token) >= 20),
    'null'::jsonb)
$$;
