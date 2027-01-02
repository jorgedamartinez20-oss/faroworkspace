-- "Pregúntale a Faro": historial del chat del asistente. Solo el director (con segundo factor) puede verlo o escribirlo.
create table if not exists public.as_mensajes (
  id bigint generated always as identity primary key,
  rol text not null check (rol in ('yo','faro')),
  texto text not null,
  creado timestamptz not null default now()
);
alter table public.as_mensajes enable row level security;
drop policy if exists as_mensajes_admin on public.as_mensajes;
create policy as_mensajes_admin on public.as_mensajes for all to authenticated using (public.es_admin()) with check (public.es_admin());
-- Sin estos permisos el historial no se guardaba ni se leía (las reglas de arriba siguen limitándolo al director).
revoke all on public.as_mensajes from anon, authenticated;
grant select, insert, delete on public.as_mensajes to authenticated;
