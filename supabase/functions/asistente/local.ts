// Respuestas sin IA (sin costo): reconoce el tema por palabras y busca en los datos del Workspace. Solo lee.
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const norm = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const Q = (n: number) => "Q " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fecha = (f: string) => { const [y, m, d] = f.slice(0, 10).split("-").map(Number); return `${d} de ${MESES[m - 1]} de ${y}`; };
const VACIAS = new Set("cuando cuanto cuanta cuantos cuantas hasta esta estan habilitada habilitado galeria galerias disponible vence vencen venceran vencida para como donde tengo tiene queda quedan cosa sobre cliente clientes sesion fotos pronto cual cuales entradas descargas visitas cotizacion cotizaciones agenda semana balance music comision espacio activas activa ocultas dame dime quiero saber todas todos hola gracias vencidas vencio proximas proximo proxima abiertas abierta oculta ahora actual lista mias estan tienen sigue siguen hace fecha limite comprobante comprobantes recibo recibos factura facturas documento documentos contrato contratos anticipo ultimo ultima ultimos ultimas hecho hecha hice hizo emitido emitida nombre datos busca buscar sabes puedes favor porfa fue fueron que del los las una uno con por hay mis sus son ver dar les".split(" "));
const claves = (t: string) => norm(t).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !VACIAS.has(w) && !MESES.includes(w));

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

const nombreMes = (mes: string) => MESES[Number(mes.slice(5)) - 1] + " " + mes.slice(0, 4);
const ayerDe = (f: string) => { const x = new Date(f + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };

// Music Pro: responde justo el periodo que se pidió; si no sabe calcularlo, lo dice (no cambia el periodo por otro).
async function dinero(t: string, d: Dep, com: boolean, caja: boolean, ven: boolean): Promise<string> {
  const { sb, hoy } = d;
  if (/finde|\bsabado\b|\bdomingo\b|semana|quincena|trimestre|semestre|ultimos|promedio|\bentre\b|\bdesde\b/.test(t) && !/\b\d{1,2} (de )?(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)/.test(t)) return "No sé sumar ese periodo. Puedo darte un día (hoy, ayer o \"26 de diciembre\"), un mes o un año.";
  const nombrados = MESES.filter((m) => new RegExp(`\\b${m}\\b`).test(t));
  if (nombrados.length > 1) return "Pregúntame un mes a la vez.";

  const dm = t.match(new RegExp(`\\b(\\d{1,2}) (?:de )?(${MESES.join("|")})\\b`));
  let dia = /\bhoy\b/.test(t) && !/hasta hoy/.test(t) ? hoy : /\bayer\b/.test(t) ? ayerDe(hoy) : "";
  if (dm) dia = `${mesDe(t, hoy).slice(0, 7)}-${dm[1].padStart(2, "0")}`;
  if (dia) {
    if (com) return "La comisión la calculo por mes o por año, no por un solo día.";
    const x = (await d.musicpro(sb, dia.slice(0, 7))).dias.find((y: any) => y.fecha === dia);
    if (!x) return `No hay nada registrado en Music Pro el ${fecha(dia)}.`;
    return (caja ? `Balance en caja del ${fecha(dia)}: ${Q(x.total_en_caja)}` : `Ventas del ${fecha(dia)}: ${Q(x.ventas)}`);
  }

  const anio = t.match(/\b(20\d\d)\b/)?.[1] ?? (/\bano pasado\b/.test(t) ? String(Number(hoy.slice(0, 4)) - 1) : /\b(del|este|el) ano\b|\banual\b/.test(t) ? hoy.slice(0, 4) : "");
  if (anio && !nombrados.length) {
    if (caja) return "El balance en caja lo puedo dar al día de hoy, de un día o de un mes.";
    let ventas = 0, comision = 0;
    for (let m = 1; m <= 12; m++) { const r = await d.musicpro(sb, `${anio}-${String(m).padStart(2, "0")}`); ventas += r.ventas_del_mes; if (r.ventas_del_mes || r.no_corresponde) comision += r.comision_a_recibir; }
    return com ? `Comisión del año ${anio}: ${Q(comision)}\n• Ventas del año: ${Q(ventas)}` : `Ventas del año ${anio}: ${Q(ventas)}`;
  }

  const mes = mesDe(t, hoy), r = await d.musicpro(sb, mes), partes: string[] = [];
  if (com) partes.push(`Comisión de ${nombreMes(mes)}: ${Q(r.comision_a_recibir)}\n• Ventas del mes: ${Q(r.ventas_del_mes)}\n• ${r.porcentaje}% = ${Q(r.comision_bruta)}` + (r.no_corresponde ? `\n• No corresponde: − ${Q(r.no_corresponde)}` : ""));
  if (ven && !com) partes.push(`Ventas de ${nombreMes(mes)}: ${Q(r.ventas_del_mes)}`);
  if (caja || (!com && !ven)) {
    const pidioMes = nombrados.length > 0 || /mes (pasado|anterior)/.test(t);
    const u = pidioMes ? r.dias.filter((x: any) => x.fecha <= hoy).at(-1) : r.ultimo_dia_registrado_balance_actual;
    partes.push(u ? `Balance en caja de Music Pro${pidioMes ? ` al cierre de ${nombreMes(mes)}` : ""}: ${Q(u.total_en_caja)}\n• Último día registrado: ${fecha(u.fecha)}` + (u.saldo_estado === "falta indicarlo" ? "\n• Ojo: a ese día le falta el saldo inicial." : "") : pidioMes ? `No hay días registrados en ${nombreMes(mes)}.` : "Todavía no hay días registrados en Music Pro.");
  }
  return partes.join("\n\n");
}

export async function responderLocal(pregunta: string, d: Dep): Promise<string> {
  const t = norm(pregunta), { sb, hoy } = d, out: string[] = [];
  if (/^\W*(por favor |porfa )?(borra|elimina|quita|cambia|modifica|crea|sube|agrega|pon|oculta|activa|habilita|envia|manda)(r|me|le|lo|la)?\b/.test(t)) {
    const x = DONDE.find(([re]) => re.test(t));
    return "Solo respondo preguntas: no cambio, borro ni envío nada." + (x ? " Eso se hace en: " + x[1] + "." : /fecha/.test(t) ? " La fecha de una galería se cambia en: Galerías › Entregas." : "");
  }
  if (/\bsat\b|declar|impuesto/.test(t)) {
    const rec = (await filas(sb.from("recordatorios").select("titulo,fecha,dia,activo").eq("activo", true).limit(100))).filter((r) => /\bsat\b|declar|impuesto|libro/.test(norm(r.titulo)));
    return rec.length ? "Recordatorios del SAT:\n" + rec.map((r) => `• ${r.titulo}` + (r.fecha ? ` (${fecha(r.fecha)})` : r.dia ? ` (día ${r.dia})` : "")).join("\n") : "No tienes recordatorios del SAT guardados, así que no sé la fecha. Puedes agregarlos en Agenda › Recordatorios.";
  }
  if (/\bdonde\b|\bcomo (hago|creo|subo|agrego|cambio|pongo|borro)\b/.test(t)) {
    const x = DONDE.find(([re]) => re.test(t));
    if (x) return "Eso está en: " + x[1] + ".";
  }

  const coincide = (texto: unknown, k: string[]) => { const p = new Set(norm(texto).split(/[^a-z0-9]+/)); return k.length > 0 && k.every((w) => p.has(w)); };
  const docLinea = (x: any) => `• ${String(x.tipo ?? "documento").replace(/^./, (c) => c.toUpperCase())} ${x.numero ?? ""}: ${x.cliente ?? ""} · ${fecha(String(x.datos?.fecha || x.creado))}` + (x.total != null ? ` · ${String(x.moneda ?? x.datos?.moneda ?? "GTQ").toUpperCase() === "USD" ? "US$ " + Number(x.total).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Q(Number(x.total))}` : "") + (x.estado ? ` · ${x.estado}` : "");
  const documentos = async () => (await filas(sb.from("doc_documentos").select("tipo,numero,cliente,total,moneda,estado,datos,creado").order("creado", { ascending: false }).limit(1000)))
    .sort((a, b) => String(b.datos?.fecha || b.creado).localeCompare(String(a.datos?.fecha || a.creado)));

  const pideDoc = /comprobante|recibo|factura|documento|contrato|anticipo/.test(t) || (/cotiza/.test(t) && claves(pregunta).length > 0);
  if (pideDoc && !/music ?pro/.test(t)) {
    const k = claves(pregunta), tipo = ["recibo", "factura", "cotizacion", "anticipo"].find((x) => t.includes(x.slice(0, 6)));
    let l = (await documentos()).filter((x) => !tipo || norm(x.tipo).includes(tipo.slice(0, 6)));
    if (k.length) l = l.filter((x) => coincide(x.cliente, k));
    if (l.length) return (/ultim/.test(t) ? "El más reciente:\n" + docLinea(l[0]) + (l.length > 1 ? `\n\nHay ${l.length} en total.` : "") : `Documentos${k.length ? "" : " más recientes"}:\n` + l.slice(0, 8).map(docLinea).join("\n"));
    return `No encontré ${tipo ? "ningún documento de ese tipo" : "ningún documento"}${k.length ? ` a nombre de "${k.join(" ")}"` : ""} en Formularios.`;
  }

  const com = /comision/.test(t), caja = /balance|\bcaja\b|saldo/.test(t), ven = /venta|vendi|vendido/.test(t);
  if (com || caja || ven || /music ?pro/.test(t)) out.push(await dinero(t, d, com, caja, ven));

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
    /* por nombre: palabras completas, y solo las galerías que más coinciden */
    const puntos = gal.map((p) => { const palabras = new Set(de(p).split(/[^a-z0-9]+/)); return k.filter((w) => palabras.has(w)).length; });
    const max = Math.max(0, ...puntos);
    let lista = max ? gal.filter((_, i) => puntos[i] === max) : [];
    if (!lista.length && esGal && k.length) out.push(`No encontré una galería con "${k.join(" ")}". Revisa el nombre o pregunta "¿qué galerías vencen pronto?".`);
    else if (!lista.length && esGal) {
      lista = /vencid|ocult/.test(t) ? gal.filter((p) => !p.visible || (p.vence && p.vence < hoy)) : gal.filter((p) => p.visible && (!p.vence || p.vence >= hoy)).sort((a, b) => String(a.vence ?? "9").localeCompare(String(b.vence ?? "9")));
      if (!lista.length) out.push("No hay galerías en ese estado.");
    }
    if (lista.length) {
      const ev = /descarg|entrad|visit/.test(t) ? await filas(sb.from("en_eventos").select("proyecto_id,tipo,n").in("proyecto_id", lista.slice(0, 12).map((p) => p.id)).limit(1000)) : null;
      const suma = (id: string, tipo: string) => (ev ?? []).filter((e) => e.proyecto_id === id && e.tipo === tipo).reduce((a, e) => a + (e.n ?? 1), 0);
      out.push("Galerías:\n" + lista.slice(0, 12).map((p) => `• ${p.config?.titulo || p.titulo}: ` + (!p.visible ? "oculta" : !p.vence ? "sin fecha límite" : p.vence < hoy ? `venció el ${fecha(p.vence)}` : `disponible hasta el ${fecha(p.vence)}`) + (ev ? ` · ${suma(p.id, "entrada")} entradas, ${suma(p.id, "descarga")} descargas` : "")).join("\n"));
    }
  }

  /* cualquier otro nombre: se busca en todo lo guardado */
  if (!out.length && k.length) {
    const en = async (titulo: string, q: any, nombre: (x: any) => unknown, linea: (x: any) => string) => {
      const l = (await filas(q)).filter((x) => coincide(nombre(x), k));
      if (l.length) out.push(`${titulo}:\n` + l.slice(0, 5).map(linea).join("\n") + (l.length > 5 ? `\n(y ${l.length - 5} más)` : ""));
    };
    const docs = (await documentos()).filter((x) => coincide(x.cliente, k));
    if (docs.length) out.push("Documentos:\n" + docs.slice(0, 5).map(docLinea).join("\n"));
    await en("Clientes", sb.from("cl_clientes").select("nombre,proyecto,fecha,whatsapp").limit(1000), (x) => x.nombre, (x) => `• ${x.nombre}` + (x.proyecto ? ` · ${x.proyecto}` : "") + (x.fecha ? ` · ${fecha(x.fecha)}` : "") + (x.whatsapp ? ` · WhatsApp ${x.whatsapp}` : ""));
    await en("Cotizaciones recibidas", sb.from("cotizaciones").select("nombre,organizacion,categoria,estado,creado").order("creado", { ascending: false }).limit(1000), (x) => `${x.nombre} ${x.organizacion ?? ""}`, (x) => `• ${x.nombre} · ${x.categoria ?? ""} · ${x.estado ?? ""} (${fecha(x.creado)})`);
    await en("Reservas", sb.from("agenda").select("nombre,categoria,estado,fecha").order("fecha", { ascending: false }).limit(1000), (x) => x.nombre, (x) => `• ${fecha(x.fecha)}: ${x.nombre} · ${x.categoria ?? ""} · ${x.estado ?? ""}`);
    await en("CRM", sb.from("prospectos").select("empresa,estado,proximo_seguimiento").limit(1000), (x) => x.empresa, (x) => `• ${x.empresa} · ${x.estado ?? ""}` + (x.proximo_seguimiento ? ` · seguimiento ${fecha(x.proximo_seguimiento)}` : ""));
    await en("Ventas en Music Pro", sb.from("mp_facturas").select("nombre,recibo,fecha,efectivo,tarjeta,deposito").order("fecha", { ascending: false }).limit(1000), (x) => x.nombre, (x) => `• ${fecha(x.fecha)}: ${x.nombre} · recibo ${x.recibo ?? ""} · ${Q(Number(x.efectivo || 0) + Number(x.tarjeta || 0) + Number(x.deposito || 0))}`);
  }

  return out.join("\n\n") || "No encontré eso. Prueba con:\n• ¿Cuánto espacio me queda?\n• ¿Cuál es el balance de Music Pro?\n• ¿Cuánta comisión me toca (o me tocó en diciembre)?\n• ¿Hasta cuándo está la galería de [nombre]?\n• ¿Qué tengo en la agenda?\n• ¿Cuándo fue el último recibo a [nombre]?\n• [un nombre], para ver todo lo guardado de él\n• ¿Dónde están los cupones?";
}
