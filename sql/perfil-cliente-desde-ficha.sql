-- El director puede poner el avatar y el color de los perfiles de clientes desde la ficha (solo cuentas con rol 'cliente').
drop policy if exists perfiles_ws_director_pone on public.perfiles_ws;
create policy perfiles_ws_director_pone on public.perfiles_ws for insert to authenticated
  with check (public.es_admin() and exists (select 1 from public.ac_cuentas a where a.user_id = perfiles_ws.user_id and a.rol = 'cliente'));
drop policy if exists perfiles_ws_director_cambia on public.perfiles_ws;
create policy perfiles_ws_director_cambia on public.perfiles_ws for update to authenticated
  using (public.es_admin() and exists (select 1 from public.ac_cuentas a where a.user_id = perfiles_ws.user_id and a.rol = 'cliente'))
  with check (public.es_admin() and exists (select 1 from public.ac_cuentas a where a.user_id = perfiles_ws.user_id and a.rol = 'cliente'));
