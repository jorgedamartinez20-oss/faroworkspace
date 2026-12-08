-- Faro Workspace · Convenios de pago (modelos, talentos, colaboradores).
-- Se llenan en Contratos, se comparten por enlace (farostudios.net/contratos?c=...) y la persona los acepta sin cuenta.
-- Solo agrega cosas nuevas; se puede correr otra vez sin romper nada.

create sequence if not exists public.cv_seq;

create table if not exists public.doc_convenios (
  id            uuid primary key default gen_random_uuid(),
  numero        text not null unique,
  token         text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  persona       text not null check (length(persona) <= 160),
  titulo        text not null default 'Convenio de pago',
  datos         jsonb not null default '{}'::jsonb,
  texto         text not null,                       -- el convenio exacto que verá y aceptará la persona (JSON de bloques)
  hash_texto    text not null,
  estado        text not null default 'enviado' check (estado in ('enviado','visto','aceptado','anulado')),
  enviado_en    timestamptz not null default now(),
  visto_en      timestamptz,
  aceptado_en   timestamptz,
  firma_nombre  text,
  firma_dpi     text,
  firma_tel     text,
  firma_ip      text,
  firma_agente  text,
  firma_hash    text,
  creado        timestamptz not null default now()
);

create or replace function public.cv_antes_escribir() returns trigger
 language plpgsql set search_path to 'public' as $$
begin
  if tg_op = 'INSERT' then
    new.hash_texto := encode(sha256(convert_to(new.texto, 'UTF8')), 'hex');
    new.estado := 'enviado'; new.visto_en := null; new.aceptado_en := null;
    new.firma_nombre := null; new.firma_dpi := null; new.firma_tel := null;
    new.firma_ip := null; new.firma_agente := null; new.firma_hash := null;
  else
    if new.texto is distinct from old.texto or new.hash_texto is distinct from old.hash_texto
       or new.token is distinct from old.token or new.numero is distinct from old.numero then
      raise exception 'El texto de un convenio enviado no se cambia: anúlalo y crea otro.';
    end if;
    if old.estado = 'aceptado' and new.estado <> 'aceptado' and new.estado <> 'anulado' then
      raise exception 'Un convenio aceptado solo se puede anular.';
    end if;
    if old.estado = 'aceptado' and (new.firma_nombre is distinct from old.firma_nombre or new.firma_dpi is distinct from old.firma_dpi
       or new.firma_tel is distinct from old.firma_tel or new.firma_ip is distinct from old.firma_ip
       or new.firma_hash is distinct from old.firma_hash or new.aceptado_en is distinct from old.aceptado_en) then
      raise exception 'La constancia de aceptación no se puede cambiar.';
    end if;
    if old.estado <> 'aceptado' and new.estado = 'aceptado' and current_user in ('authenticated','anon') then
      raise exception 'Un convenio solo lo acepta la persona desde su enlace.';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists cv_antes_escribir on public.doc_convenios;
create trigger cv_antes_escribir before insert or update on public.doc_convenios
  for each row execute function public.cv_antes_escribir();

-- solo el equipo con permiso de formularios toca la tabla; la persona entra únicamente por las funciones de abajo
alter table public.doc_convenios enable row level security;
drop policy if exists "admin doc_convenios" on public.doc_convenios;
create policy "admin doc_convenios" on public.doc_convenios for all
  using (public.tiene_permiso('formularios')) with check (public.tiene_permiso('formularios'));

create or replace function public.cv_siguiente_numero() returns text
 language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.tiene_permiso('formularios') then raise exception 'sin permiso'; end if;
  return 'CV - ' || lpad(nextval('public.cv_seq')::text, 4, '0');
end $$;

-- la persona abre su enlace: devuelve el convenio y lo marca como visto
create or replace function public.cv_ver(p_token text) returns jsonb
 language plpgsql security definer set search_path to 'public' as $$
declare c public.doc_convenios;
begin
  if p_token is null or length(p_token) < 32 then raise exception 'Enlace no válido'; end if;
  select * into c from public.doc_convenios where token = p_token and estado <> 'anulado';
  if not found then raise exception 'Enlace no válido'; end if;
  if c.estado = 'enviado' then
    update public.doc_convenios set estado = 'visto', visto_en = now() where id = c.id;
    c.estado := 'visto';
  end if;
  return jsonb_build_object('numero', c.numero, 'titulo', c.titulo, 'persona', c.persona, 'texto', c.texto,
    'hash_texto', c.hash_texto, 'estado', c.estado, 'enviado_en', c.enviado_en, 'aceptado_en', c.aceptado_en,
    'firma_nombre', c.firma_nombre, 'firma_dpi', c.firma_dpi, 'firma_tel', c.firma_tel,
    'firma_ip', c.firma_ip, 'firma_agente', c.firma_agente, 'firma_hash', c.firma_hash);
end $$;

-- la persona acepta: nombre, DPI, celular, fecha/hora, IP (la lee el servidor) y navegador
create or replace function public.cv_aceptar(p_token text, p_nombre text, p_dpi text, p_tel text) returns jsonb
 language plpgsql security definer set search_path to 'public' as $$
declare
  c public.doc_convenios;
  h json := coalesce(nullif(current_setting('request.headers', true), '')::json, '{}'::json);
  v_ip text := split_part(coalesce(h->>'cf-connecting-ip', h->>'x-forwarded-for', ''), ',', 1);
  v_ag text := left(coalesce(h->>'user-agent', ''), 300);
  v_now timestamptz := now();
begin
  if p_token is null or length(p_token) < 32 then raise exception 'Enlace no válido'; end if;
  select * into c from public.doc_convenios where token = p_token for update;
  if not found or c.estado = 'anulado' then raise exception 'Enlace no válido'; end if;
  if c.estado = 'aceptado' then return jsonb_build_object('ok', true, 'ya', true); end if;
  p_nombre := btrim(coalesce(p_nombre, '')); p_dpi := btrim(coalesce(p_dpi, '')); p_tel := btrim(coalesce(p_tel, ''));
  if length(p_nombre) < 5 or length(p_nombre) > 160 then raise exception 'Escribe tu nombre completo'; end if;
  if length(regexp_replace(p_dpi, '\D', '', 'g')) < 6 or length(p_dpi) > 30 then raise exception 'Escribe tu DPI'; end if;
  if length(regexp_replace(p_tel, '\D', '', 'g')) < 8 or length(p_tel) > 30 then raise exception 'Escribe tu número de celular'; end if;
  update public.doc_convenios set
    estado = 'aceptado', aceptado_en = v_now, visto_en = coalesce(visto_en, v_now),
    firma_nombre = p_nombre, firma_dpi = p_dpi, firma_tel = p_tel,
    firma_ip = nullif(v_ip, ''), firma_agente = nullif(v_ag, ''),
    firma_hash = encode(sha256(convert_to(c.hash_texto || '|' || p_nombre || '|' || p_dpi || '|' || p_tel || '|' || v_now::text || '|' || c.id::text, 'UTF8')), 'hex')
   where id = c.id;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.cv_siguiente_numero() from public, anon;
grant execute on function public.cv_siguiente_numero() to authenticated;
revoke all on function public.cv_ver(text) from public;
revoke all on function public.cv_aceptar(text, text, text, text) from public;
grant execute on function public.cv_ver(text) to anon, authenticated;
grant execute on function public.cv_aceptar(text, text, text, text) to anon, authenticated;

revoke all on public.doc_convenios from anon, authenticated;
grant select, insert, update on public.doc_convenios to authenticated;
revoke all on sequence public.cv_seq from anon, authenticated;
