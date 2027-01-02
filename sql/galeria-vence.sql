-- "Disponible hasta": pasada la fecha (hora de Guatemala, el día indicado todavía cuenta) la galería se oculta
-- sola al cliente. No cambia "visible" ni borra nada: si se pone una fecha nueva, vuelve a abrirse.
-- Tú y tu equipo la siguen viendo en Workspace. Galerías sin fecha no cambian.
alter policy en_proy_cliente on public.en_proyectos
  using (visible and cuenta_id = public.pr_efectiva()
         and (vence is null or vence >= (now() at time zone 'America/Guatemala')::date));

alter policy en_arch_cliente on public.en_archivos
  using (habilitado and exists (select 1 from public.en_proyectos p
          where p.id = en_archivos.proyecto_id and p.visible and p.cuenta_id = public.pr_efectiva()
            and (p.vence is null or p.vence >= (now() at time zone 'America/Guatemala')::date)));

-- Para avisarle al cliente hasta cuándo estuvo disponible (solo título y fecha de SUS galerías).
create or replace function public.en_vencidas()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('titulo', coalesce(p.config->>'titulo', p.titulo), 'vence', p.vence) order by p.vence desc), '[]'::jsonb)
  from public.en_proyectos p
  where p.visible and p.cuenta_id = public.pr_efectiva() and p.vence < (now() at time zone 'America/Guatemala')::date
$$;
revoke execute on function public.en_vencidas() from public, anon;
grant execute on function public.en_vencidas() to authenticated;

-- Me gusta, visitas y descargas: tampoco en una galería vencida.
create or replace function public.en_proyecto_de(p_token text, p_proyecto uuid)
returns uuid language sql stable security definer set search_path to 'public' as $$
  select p.id from public.en_proyectos p
  where p.visible and (p.vence is null or p.vence >= (now() at time zone 'America/Guatemala')::date) and (
    (p_token is not null and length(p_token) >= 20 and p.config->>'acceso' = 'publica' and p.config->>'token_publico' = p_token)
    or (p_token is null and p_proyecto is not null and p.id = p_proyecto))
  limit 1
$$;

-- Listas compartidas: se cierran junto con su galería.
do $$
declare d text := pg_get_functiondef('public.en_lista_publica(text)'::regprocedure);
begin
  if position('where l.token = p_token and p.visible),' in d) > 0 then
    execute replace(d, 'where l.token = p_token and p.visible),',
      'where l.token = p_token and p.visible and (p.vence is null or p.vence >= (now() at time zone ''America/Guatemala'')::date)),');
  end if;
end $$;
