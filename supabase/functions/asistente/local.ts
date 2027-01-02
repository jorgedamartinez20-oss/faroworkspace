// Respuestas sin IA (sin costo): reconoce el tema por palabras y busca en los datos del Workspace. Solo lee.
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const norm = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const Q = (n: number) => "Q " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fecha = (f: string) => { const [y, m, d] = f.slice(0, 10).split("-").map(Number); return `${d} de ${MESES[m - 1]} de ${y}`; };
const VACIAS = new Set("cuando cuanto cuanta cuantos cuantas hasta esta estan habilitada habilitado galeria galerias disponible vence vencen venceran vencida para como donde tengo tiene queda quedan cosa sobre cliente clientes sesion fotos pronto cual cuales entradas descargas visitas cotizacion cotizaciones agenda semana balance music comision espacio activas activa ocultas dame dime quiero saber todas todos hola gracias".split(" "));
const claves = (t: string) => norm(t).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !VACIAS.has(w));

export function mesDe(t: string, hoy: string) {
  const [y, m] = hoy.split("-").map(Number);
  const i = MESES.findIndex((x) => new RegExp(`\\b${x}\\b`).test(t));
  const anio = Number(t.match(/\b20\d\d\b/)?.[0]) || 0;
  if (i >= 0) return `${anio || (i + 1 > m ? y - 1 : y)}-${String(i + 1).padStart(2, "0")}`;
  if (/mes (pasado|anterior)/.test(t)) return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  return hoy.slice(0, 7);
}

const DONDE: [RegExp, string][] = [
  [/cupon/, "Galerías › Cupones"], [/resena/, "Galerías › Reseñas"], [/seleccion/, "Galerías › Selección"],
  [/galeria|entrega/, "Galerías › Entregas"], [/cotiza/, "Clientes › Cotizaciones"], [/aviso/, "Clientes › Avisos"], [/client/, "Clientes › Clientes"],
  [/recordatorio|sat\b/, "Agenda › Recordatorios"], [/bloque/, "Agenda › Bloqueos semanales"], [/reserva/, "Agenda › Reservas"], [/calendario|agenda/, "Agenda › Calendario"],
  [/formulario|contrato|factura|recibo/, "Formularios"], [/prospecto|crm|venta/, "Alcance y CRM"], [/contenido|publicacion/, "Contenido › Planificación"],
  [/produccion|inventario|equipo/, "Producciones"], [/herramienta|subtitulo|compri|color/, "Herramientas"],
  [/sitio|pagina web|landing|portafolio/, "Archivos y web › Sitio web"], [/documento/, "Archivos y web › Documentos"], [/archivo|material|almacen|espacio/, "Archivos y web › Materiales"],
  [/docente/, "Academy › Recursos docentes"], [/alumno|estudiante|academy/, "Academy › Gestión de estudiantes"],
  [/music ?pro|corte|comision|caja/, "Music Pro › Corte y comisión"], [/ajedrez/, "Ajedrez"], [/correo/, "Correo"], [/ajuste|notificacion|contrasena/, "Ajustes"],
];

type Dep = { sb: any; hoy: string; musicpro: (sb: any, mes?: string) => Promise<any>; espacio: () => Promise<any> };
const filas = async (q: any) => { const r = await q; if (r.error) throw new Error(r.error.message); return (r.data ?? []) as any[]; };

export async function responderLocal(pregunta: string, d: Dep): Promise<string> {
  const t = norm(pregunta), { sb, hoy } = d, out: string[] = [];
  if (/\bdonde\b|\bcomo (hago|creo|subo|agrego|cambio|pongo|borro)\b/.test(t)) {
    const x = DONDE.find(([re]) => re.test(t));
    if (x) return "Eso está en: " + x[1] + ".";
  }

  const com = /comision/.test(t), caja = /balance|\bcaja\b|saldo/.test(t), ven = /venta|vendi|vendido/.test(t);
  if (com || caja || ven || /music ?pro/.test(t)) {
    const mes = mesDe(t, hoy), r = await d.musicpro(sb, mes), nm = MESES[Number(mes.slice(5)) - 1] + " " + mes.slice(0, 4);
    const u = r.ultimo_dia_registrado_balance_actual;
    if (com) out.push(`Comisión de ${nm}: ${Q(r.comision_a_recibir)}\n• Ventas del mes: ${Q(r.ventas_del_mes)}\n• ${r.porcentaje}% = ${Q(r.comision_bruta)}` + (r.no_corresponde ? `\n• No corresponde: − ${Q(r.no_corresponde)}` : ""));
    if (ven && !com) out.push(`Ventas de ${nm}: ${Q(r.ventas_del_mes)}`);
    if (caja || (!com && !ven)) out.push(u ? `Balance en caja de Music Pro: ${Q(u.total_en_caja)}\n• Último día registrado: ${fecha(u.fecha)}` + (u.saldo_estado === "falta indicarlo" ? "\n• Ojo: a ese día le falta el saldo inicial." : "") : "Todavía no hay días registrados en Music Pro.");
  }

  if (/espacio|almacenamiento|\bgb\b|gigas?\b/.test(t)) {
    const e = await d.espacio();
    out.push(e.error ? e.error : `Almacenamiento: usas ${e.usado_gb} GB de ${e.gratis_gb} GB gratis.\n• Te quedan ${e.libre_gb} GB\n• ${e.archivos} archivos` + (e.costo_extra_usd_mes ? `\n• Costo extra: US$${e.costo_extra_usd_mes} al mes` : ""));
  }

  const esGal = /galeri|venc|habilitad|disponible|descarg|entradas/.test(t);
  if (!out.length && /agenda|reserva|semana|pendiente|recordatorio|sesiones|proxim|\bsat\b|\bhoy\b|manana/.test(t) && !esGal) {
    const ag = await filas(sb.from("agenda").select("fecha,hora,nombre,categoria,estado").gte("fecha", hoy).order("fecha").limit(30));
    const vivas = ag.filter((a) => !/cancel|rechaz/i.test(a.estado ?? "")).slice(0, 8);
    out.push(vivas.length ? "Próximas reservas:\n" + vivas.map((a) => `• ${fecha(a.fecha)}${a.hora ? " " + String(a.hora).slice(0, 5) : ""}: ${a.nombre ?? ""} (${a.categoria ?? ""}, ${a.estado ?? ""})`).join("\n") : "No tienes reservas próximas.");
    const rec = await filas(sb.from("recordatorios").select("titulo,fecha,dia,recurrencia,activo").eq("activo", true).limit(30));
    if (rec.length) out.push("Recordatorios activos:\n" + rec.slice(0, 10).map((r) => `• ${r.titulo}` + (r.fecha ? ` (${fecha(r.fecha)})` : r.dia ? ` (día ${r.dia})` : "")).join("\n"));
  }

  if (!out.length && /cotiza/.test(t)) {
    const c = await filas(sb.from("cotizaciones").select("nombre,categoria,estado,creado").order("creado", { ascending: false }).limit(6));
    out.push(c.length ? "Últimas cotizaciones:\n" + c.map((x) => `• ${x.nombre} · ${x.categoria ?? ""} · ${x.estado ?? ""} (${fecha(x.creado)})`).join("\n") : "No hay cotizaciones.");
  }

  const k = claves(pregunta);
  if (!out.length && (esGal || k.length)) {
    const gal = await filas(sb.from("en_proyectos").select("id,titulo,vence,visible,cuenta_id,config").order("creado", { ascending: false }).limit(200));
    const ctas = await filas(sb.from("en_cuentas").select("user_id,nombre").limit(500));
    const de = (p: any) => norm(`${p.titulo} ${p.config?.titulo ?? ""} ${ctas.find((c) => c.user_id === p.cuenta_id)?.nombre ?? ""}`);
    let lista = k.length ? gal.filter((p) => k.some((w) => de(p).includes(w))) : [];
    if (!lista.length && esGal) {
      lista = /vencid|ocult/.test(t) ? gal.filter((p) => !p.visible || (p.vence && p.vence < hoy)) : gal.filter((p) => p.visible && (!p.vence || p.vence >= hoy)).sort((a, b) => String(a.vence ?? "9").localeCompare(String(b.vence ?? "9")));
      if (!lista.length) out.push("No hay galerías en ese estado.");
    }
    if (lista.length) {
      const ev = /descarg|entrad|visit/.test(t) ? await filas(sb.from("en_eventos").select("proyecto_id,tipo,n").in("proyecto_id", lista.slice(0, 12).map((p) => p.id)).limit(1000)) : null;
      const suma = (id: string, tipo: string) => (ev ?? []).filter((e) => e.proyecto_id === id && e.tipo === tipo).reduce((a, e) => a + (e.n ?? 1), 0);
      out.push("Galerías:\n" + lista.slice(0, 12).map((p) => `• ${p.config?.titulo || p.titulo}: ` + (!p.visible ? "oculta" : !p.vence ? "sin fecha límite" : p.vence < hoy ? `venció el ${fecha(p.vence)}` : `disponible hasta el ${fecha(p.vence)}`) + (ev ? ` · ${suma(p.id, "entrada")} entradas, ${suma(p.id, "descarga")} descargas` : "")).join("\n"));
    }
  }

  if (!out.length && k.length) {
    const cl = (await filas(sb.from("cl_clientes").select("nombre,proyecto,tipo,fecha,whatsapp").limit(500))).filter((c) => k.some((w) => norm(c.nombre).includes(w)));
    if (cl.length) out.push("Clientes:\n" + cl.slice(0, 8).map((c) => `• ${c.nombre}` + (c.proyecto ? ` · ${c.proyecto}` : "") + (c.fecha ? ` · ${fecha(c.fecha)}` : "") + (c.whatsapp ? ` · WhatsApp ${c.whatsapp}` : "")).join("\n"));
  }

  return out.join("\n\n") || "No encontré eso. Prueba con:\n• ¿Cuánto espacio me queda?\n• ¿Cuál es el balance de Music Pro?\n• ¿Cuánta comisión me toca (o me tocó en diciembre)?\n• ¿Hasta cuándo está la galería de [nombre]?\n• ¿Qué tengo en la agenda?\n• ¿Dónde están los cupones?";
}
