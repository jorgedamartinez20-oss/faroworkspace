// Faro · Ronda de selección (farostudios.net/rondaseleccion)
// El cliente entra con correo + código, ve fotos con marca de agua en baja calidad (sin descarga ni enlaces),
// elige las que quiere y envía la solicitud. Una sola sesión a la vez y una ventana de horas desde el primer ingreso.
// verify_jwt apagado a propósito: esta función valida correo + código y luego un token de sesión propio.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const ORIGENES = ["https://farostudios.net", "https://www.farostudios.net", "https://workspace.farostudios.net", "https://jorgedamartinez20-oss.github.io"];
const LATIDO_VIVO_MS = 75_000;   // si hay latido más reciente, hay otra persona dentro
const MAX_INTENTOS = 8;

const cors = (req: Request) => {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGENES.includes(o) ? o : ORIGENES[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin",
  };
};
const json = (req: Request, b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });

const enc = new TextEncoder();
async function sha(t: string) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(t));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const norm = (c: unknown) => String(c ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const tokenNuevo = () => [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, "0")).join("");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Método no permitido" }, 405);
  const sb = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false, autoRefreshToken: false } });
  let b: Record<string, any>;
  try { b = await req.json(); } catch { return json(req, { error: "Datos inválidos" }, 400); }
  const ahora = Date.now();

  // ---------- entrar ----------
  if (b.accion === "entrar") {
    const correo = String(b.correo ?? "").trim().toLowerCase();
    const codigo = norm(b.codigo);
    const MAL = { error: "Correo o código incorrectos." };
    if (!correo || codigo.length < 4) { await sleep(600); return json(req, MAL, 401); }
    const { data: rondas } = await sb.from("se_rondas").select("*").ilike("correo", correo).order("creado", { ascending: false });
    const lista = (rondas ?? []).filter((r: any) => r.correo.toLowerCase() === correo);
    if (!lista.length) { await sleep(600); return json(req, MAL, 401); }
    let ronda: any = null;
    for (const r of lista) { if (r.intentos < MAX_INTENTOS && (await sha(codigo + ":" + r.id)) === r.codigo_hash) { ronda = r; break; } }
    if (!ronda) {
      const bloqueada = lista.every((r: any) => r.intentos >= MAX_INTENTOS);
      for (const r of lista) await sb.from("se_rondas").update({ intentos: r.intentos + 1 }).eq("id", r.id);
      await sleep(600);
      return json(req, bloqueada ? { error: "Demasiados intentos. Escríbenos para habilitarte de nuevo." } : MAL, 401);
    }
    if (ronda.estado === "enviada") {
      const { data: sol } = await sb.from("se_solicitudes").select("items,cantidad,total,precio,enviada_en").eq("ronda_id", ronda.id).order("enviada_en", { ascending: false }).limit(1);
      return json(req, { fase: "enviada", nombre: ronda.nombre, solicitud: sol?.[0] ?? null });
    }
    if (ronda.estado === "cerrada") return json(req, { fase: "cerrada", nombre: ronda.nombre });
    if (ronda.estado === "abierta" && ronda.vence_en && new Date(ronda.vence_en).getTime() < ahora) return json(req, { fase: "vencida", nombre: ronda.nombre });
    if (ronda.estado === "abierta" && ronda.sesion_hash && ronda.sesion_latido && ahora - new Date(ronda.sesion_latido).getTime() < LATIDO_VIVO_MS)
      return json(req, { error: "Esta selección ya está abierta en otro dispositivo. Ciérrala allí o espera un minuto." }, 409);
    const tok = tokenNuevo();
    const cambios: Record<string, unknown> = { sesion_hash: await sha(tok), sesion_latido: new Date().toISOString(), intentos: 0 };
    if (ronda.estado === "lista") {
      cambios.estado = "abierta"; cambios.abierta_en = new Date().toISOString();
      cambios.vence_en = new Date(ahora + ronda.ventana_horas * 3600_000).toISOString();
    }
    await sb.from("se_rondas").update(cambios).eq("id", ronda.id);
    return json(req, { fase: "ok", token: ronda.id + "." + tok });
  }

  // ---------- el resto exige sesión ----------
  const [rid, tok] = String(b.token ?? "").split(".");
  if (!rid || !tok) return json(req, { error: "Sesión inválida", cierra: true }, 401);
  const { data: r } = await sb.from("se_rondas").select("*").eq("id", rid).maybeSingle();
  if (!r || r.estado !== "abierta" || r.sesion_hash !== (await sha(tok))) return json(req, { error: "La sesión ya no es válida.", cierra: true }, 401);
  if (r.vence_en && new Date(r.vence_en).getTime() < ahora) {
    await sb.from("se_rondas").update({ sesion_hash: null }).eq("id", r.id);
    return json(req, { error: "Se terminó tu tiempo.", fase: "vencida", cierra: true }, 401);
  }
  await sb.from("se_rondas").update({ sesion_latido: new Date().toISOString() }).eq("id", r.id);

  if (b.accion === "salir") { await sb.from("se_rondas").update({ sesion_hash: null }).eq("id", r.id); return json(req, { ok: true }); }

  if (b.accion === "galeria" || b.accion === "latido") {
    const { data: fotos } = await sb.from("se_fotos").select("id,orden,nombre,ancho,alto").eq("ronda_id", r.id).order("orden");
    const { data: el } = await sb.from("se_elegidas").select("foto_id").eq("ronda_id", r.id);
    // estética de la galería vinculada a este cliente (paleta y letra); la ronda se ve igual que su galería
    let tema: { paleta: string | null; fuente: string | null } | null = null;
    if (r.cliente_id) {
      const { data: cu } = await sb.from("en_cuentas").select("user_id").eq("cliente_id", r.cliente_id);
      const ids = (cu ?? []).map((x: any) => x.user_id);
      if (ids.length) {
        const { data: pr } = await sb.from("en_proyectos").select("config").in("cuenta_id", ids).order("creado", { ascending: false }).limit(1);
        const c = (pr?.[0]?.config ?? {}) as Record<string, any>;
        tema = { paleta: c.paleta ?? null, fuente: c.fuente ?? null };
      }
    }
    return json(req, { nombre: r.nombre, precio: Number(r.precio), horas: r.ventana_horas, vence_en: r.vence_en, tema, fotos: fotos ?? [], elegidas: (el ?? []).map((x: any) => x.foto_id) });
  }

  if (b.accion === "foto") {
    const { data: f } = await sb.from("se_fotos").select("ruta").eq("id", b.foto).eq("ronda_id", r.id).maybeSingle();
    if (!f) return json(req, { error: "No existe" }, 404);
    const { data: blob, error } = await sb.storage.from("seleccion").download(f.ruta);
    if (error || !blob) return json(req, { error: "No se pudo cargar" }, 500);
    return new Response(blob, { headers: { ...cors(req), "Content-Type": "image/jpeg", "Cache-Control": "no-store" } });
  }

  if (b.accion === "elegir") {
    const { data: f } = await sb.from("se_fotos").select("id").eq("id", b.foto).eq("ronda_id", r.id).maybeSingle();
    if (!f) return json(req, { error: "Foto inválida" }, 400);
    if (b.on) await sb.from("se_elegidas").upsert({ ronda_id: r.id, foto_id: f.id });
    else await sb.from("se_elegidas").delete().eq("ronda_id", r.id).eq("foto_id", f.id);
    const { count } = await sb.from("se_elegidas").select("foto_id", { count: "exact", head: true }).eq("ronda_id", r.id);
    return json(req, { cantidad: count ?? 0, total: (count ?? 0) * Number(r.precio) });
  }

  if (b.accion === "enviar") {
    const { data: el } = await sb.from("se_elegidas").select("foto_id").eq("ronda_id", r.id);
    const ids = (el ?? []).map((x: any) => x.foto_id);
    if (!ids.length) return json(req, { error: "Elige al menos una fotografía." }, 400);
    const { data: fotos } = await sb.from("se_fotos").select("id,orden,nombre").in("id", ids).order("orden");
    const items = (fotos ?? []).map((f: any) => ({ id: f.id, numero: f.orden, nombre: f.nombre }));
    const total = items.length * Number(r.precio);
    const nota = String(b.nota ?? "").slice(0, 500);
    const { data: sol, error } = await sb.from("se_solicitudes").insert({ ronda_id: r.id, items, cantidad: items.length, precio: r.precio, total, nota }).select("enviada_en").single();
    if (error) return json(req, { error: "No se pudo enviar. Intenta de nuevo." }, 500);
    await sb.from("se_rondas").update({ estado: "enviada", enviada_en: sol.enviada_en, sesion_hash: null }).eq("id", r.id);
    // aviso al teléfono del director (si falla, la solicitud ya quedó guardada)
    try {
      const secreto = Deno.env.get("PUSH_SECRET") ?? "";
      if (secreto) await fetch((Deno.env.get("SUPABASE_URL") ?? "") + "/functions/v1/notificar", {
        method: "POST", headers: { "Content-Type": "application/json", "x-push-secret": secreto },
        body: JSON.stringify({ tipo: "seleccion", data: { nombre: r.nombre, cantidad: items.length, total } }),
      });
    } catch (_) { /* sin aviso */ }
    return json(req, { fase: "enviada", nombre: r.nombre, solicitud: { items, cantidad: items.length, precio: Number(r.precio), total, enviada_en: sol.enviada_en } });
  }

  return json(req, { error: "Acción desconocida" }, 400);
});
