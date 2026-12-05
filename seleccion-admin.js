/* Faro Workspace · Ronda de selección
 * Creas una ronda para un cliente: eliges las fotos ORIGINALES desde tu computadora y aquí mismo, en tu navegador, se convierten
 * en una vista previa con marca de agua y calidad muy baja (los originales nunca se suben). Le das al cliente el enlace
 * farostudios.net/rondaseleccion + su correo + un código. Él elige, confirma, y la solicitud llega aquí con números y nombres de archivo.
 * Base de datos: sql/seleccion.sql · función del servidor: supabase/functions/seleccion
 * Uso desde admin.html:  FaroSeleccion.iniciar(contenedor, ctx)   ctx = { api, raw, toast, errText, base }
 */
(function () {
  'use strict';
  const el = (t, a, ...k) => {
    const e = document.createElement(t);
    for (const n in (a || {})) { const v = a[n]; if (v == null || v === false) continue; if (n === 'class') e.className = v; else if (n === 'style') e.style.cssText = v; else if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else e.setAttribute(n, v === true ? '' : v); }
    k.flat(9).forEach(c => { if (c == null || c === false) return; e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  };
  const S = { rondas: [], fotos: {}, elegidas: {}, sols: {}, cargando: false, falta: false, error: '' };
  let host = null, ctx = null, css1 = false, alCambiar = null;
  const recarga = () => { try { window.selBadge && window.selBadge(); } catch (e) { } return alCambiar ? alCambiar() : cargar(); };
  const Q = n => 'Q' + (Math.round(Number(n) * 100) / 100).toLocaleString('es-GT');
  const fdh = v => { try { return new Date(v).toLocaleString('es-GT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Guatemala' }); } catch (e) { return ''; } };
  const num = n => String(n).padStart(3, '0');
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
  const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function codigoNuevo() {
    const set = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = crypto.getRandomValues(new Uint8Array(8));
    const s = [...a].map(x => set[x % set.length]).join('');
    return s.slice(0, 4) + '-' + s.slice(4);
  }
  const enlaceCliente = () => (ctx && ctx.base ? ctx.base() : 'https://www.farostudios.net/rondaseleccion');

  function css() {
    if (css1) return; css1 = true;
    document.head.append(el('style', {}, `
.se-top{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;margin-bottom:1rem}.se-top h2{margin:0;flex:1;min-width:12rem}
.se-lista{display:grid;gap:.7rem}
.se-card{border:1px solid var(--line);border-radius:14px;padding:.9rem 1rem;background:var(--card,#fff);display:grid;gap:.35rem}
.se-card .r1{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}.se-card b{font-size:1.02rem}
.se-pill{font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:.15rem .55rem;border-radius:99px;border:1px solid var(--line)}
.se-pill.nueva{background:#8B1A2A;color:#F5F2EE;border-color:#8B1A2A}.se-pill.abierta{background:#B8A06A;color:#252528;border-color:#B8A06A}
.se-meta{color:var(--muted,#6a675f);font-size:.9rem}.se-acc{display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.3rem}
.se-bg{position:fixed;inset:0;background:rgba(20,20,22,.55);z-index:90;display:flex;justify-content:flex-end}
.se-dr{width:min(560px,100%);background:var(--bg,#F5F2EE);height:100%;overflow:auto;padding:1.1rem 1.2rem 2rem;box-shadow:-10px 0 40px rgba(0,0,0,.25)}
.se-dr h3{margin:.1rem 0 .8rem;display:flex;justify-content:space-between;align-items:center}
.se-dr label{display:grid;gap:.25rem;margin:.6rem 0;font-weight:700;font-size:.88rem}.se-dr input[type=text],.se-dr input[type=email],.se-dr input[type=number]{padding:.55rem .7rem;border:1px solid var(--line);border-radius:10px;font:inherit;background:#fff}
.se-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:.45rem;margin:.6rem 0}
.se-grid figure{margin:0;position:relative;border-radius:8px;overflow:hidden;background:#ddd;aspect-ratio:1}.se-grid img{width:100%;height:100%;object-fit:cover;display:block}
.se-grid figcaption{position:absolute;left:4px;bottom:4px;background:rgba(20,20,22,.78);color:#F5F2EE;font-size:.7rem;padding:1px 6px;border-radius:99px}
.se-caja{border:1px dashed var(--line);border-radius:12px;padding:.8rem;margin:.6rem 0;background:rgba(184,160,106,.12);word-break:break-all}
.se-cod{font-family:ui-monospace,Menlo,monospace;font-size:1.5rem;letter-spacing:.12em;font-weight:700}
.se-bar{height:8px;border-radius:99px;background:rgba(0,0,0,.1);overflow:hidden;margin:.4rem 0}.se-bar i{display:block;height:100%;width:0;background:#8B1A2A;transition:width .2s}
`));
  }

  const get = async t => { const r = await ctx.api('/rest/v1/' + t); if (!r.ok) { const e = new Error(await ctx.errText(r)); e.status = r.status; throw e; } return r.json(); };

  async function cargar() {
    S.cargando = true; S.falta = false; S.error = ''; pintar();
    try {
      const [r, s] = await Promise.all([
        get('se_rondas?select=id,creado,nombre,correo,precio,ventana_horas,estado,abierta_en,vence_en,enviada_en,intentos&order=creado.desc&limit=200'),
        get('se_solicitudes?select=*&order=enviada_en.desc&limit=400')
      ]);
      S.rondas = r; S.sols = {}; s.forEach(x => { (S.sols[x.ronda_id] = S.sols[x.ronda_id] || []).push(x); });
    } catch (e) { if (/se_rondas|relation|schema cache|404/i.test(e.message) || e.status === 404) S.falta = true; else S.error = e.message; }
    S.cargando = false; pintar();
  }

  function pintar() {
    host.textContent = ''; css();
    const top = el('div', { class: 'se-top' }, el('h2', {}, 'Ronda de selección'),
      el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: cargar }, 'Actualizar'),
      el('button', { class: 'btn btn-gold btn-sm', type: 'button', onclick: () => formNueva() }, '+ Nueva ronda'));
    host.append(top, el('p', { class: 'se-meta' }, 'Paso previo a la entrega: el cliente ve fotos con marca de agua y baja calidad (sin descargar ni compartir), elige y confirma. Luego tú armas la galería completa.'));
    if (S.cargando) return host.append(el('p', {}, 'Cargando…'));
    if (S.falta) return host.append(el('p', { class: 'se-caja' }, 'Falta preparar la base de datos: corre sql/seleccion.sql en Supabase.'));
    if (S.error) return host.append(el('p', { class: 'se-caja' }, S.error));
    if (!S.rondas.length) return host.append(el('p', {}, 'Aún no hay rondas. Crea la primera con “Nueva ronda”.'));
    const l = el('div', { class: 'se-lista' });
    S.rondas.forEach(r => {
      const sols = S.sols[r.id] || [], nueva = sols.find(x => x.estado === 'nueva');
      const venc = r.estado === 'abierta' && r.vence_en && new Date(r.vence_en) < new Date();
      const est = nueva ? ['Fotos seleccionadas', 'nueva'] : r.estado === 'enviada' ? ['Enviada', ''] : venc ? ['Tiempo agotado', ''] : r.estado === 'abierta' ? ['Cliente eligiendo', 'abierta'] : r.estado === 'cerrada' ? ['Cerrada', ''] : ['Lista · sin entrar', ''];
      const last = sols[0];
      l.append(el('div', { class: 'se-card' },
        el('div', { class: 'r1' }, el('b', {}, r.nombre), el('span', { class: 'se-pill ' + est[1] }, est[0])),
        el('div', { class: 'se-meta' }, r.correo + ' · ' + Q(r.precio) + ' por foto · ' + r.ventana_horas + ' h de acceso' + (r.vence_en ? ' · vence ' + fdh(r.vence_en) : '')),
        last ? el('div', {}, el('b', {}, last.cantidad + ' fotos · ' + Q(last.total)), ' · ' + fdh(last.enviada_en)) : null,
        nueva ? el('div', { class: 'se-caja' }, el('b', {}, 'Selección confirmada: lista para pasar a galería'),
          el('div', { class: 'se-grid' }, ...nueva.items.map(i => { const f = S.fotosSel[i.id], im = el('img', { alt: i.nombre }); if (f) miniatura(f.ruta).then(u => { im.src = u; }); return el('figure', {}, im, el('figcaption', {}, '#' + num(i.numero))); })),
          el('p', { class: 'se-meta' }, 'Archivos: ' + nueva.items.map(i => i.nombre).join(', ')),
          el('div', { class: 'se-acc' }, el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { navigator.clipboard.writeText(nueva.items.map(i => i.nombre).join('\n')).then(() => ctx.toast('Nombres de archivo copiados')); } }, 'Copiar nombres de archivo'),
            ctx.galeria ? el('button', { class: 'btn btn-gold btn-sm', type: 'button', onclick: () => ctx.galeria(cli, nueva.items) }, 'Crear galería con las seleccionadas') : null,
            el('button', { class: 'btn btn-gold btn-sm', type: 'button', onclick: async () => { const x = await ctx.api('/rest/v1/se_solicitudes?id=eq.' + nueva.id, { method: 'PATCH', body: { estado: 'atendida' }, headers: { Prefer: 'return=minimal' } }); if (x.ok) { ctx.toast('Marcada como atendida'); recarga(); } } }, 'Marcar como pasada a galería'))) : null,
        el('div', { class: 'se-acc' }, el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => detalle(r) }, 'Abrir'))));
    });
    host.append(l);
  }

  function drawer(titulo) {
    const bg = el('div', { class: 'se-bg' }), dr = el('div', { class: 'se-dr', role: 'dialog', 'aria-label': titulo });
    const cerrar = () => { bg.remove(); };
    dr.append(el('h3', {}, titulo, el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: cerrar, 'aria-label': 'Cerrar' }, '✕')));
    bg.append(dr); bg.addEventListener('mousedown', e => { if (e.target === bg) cerrar(); });
    document.body.append(bg); return { dr, cerrar };
  }

  /* ---------- vista previa: marca de agua + calidad muy baja (en tu navegador) ---------- */
  let _marca = null;
  function cargarMarca() {
    return _marca || (_marca = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { _marca = null; no(new Error('No se pudo cargar el logo de la marca de agua')); }; i.src = 'faro-marca.png?v=1'; }));
  }
  async function vistaPrevia(file, o) {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, o.lado / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(bmp, 0, 0, w, h); bmp.close && bmp.close();
    /* marca de agua suave: logo al centro y "Ronda de selección" debajo */
    const logo = await cargarMarca();
    const lw = Math.min(w * 0.5, h * 0.62), lh = lw * logo.height / logo.width, fs = Math.max(11, Math.round(lw / 11));
    const cy = h / 2 - fs * 0.9;
    x.save(); x.textAlign = 'center'; x.textBaseline = 'top';
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = Math.max(6, lw / 22); x.shadowOffsetY = 1;
    x.globalAlpha = 0.5; x.drawImage(logo, w / 2 - lw / 2, cy - lh / 2, lw, lh);
    x.globalAlpha = 0.72; x.fillStyle = '#fff'; x.font = '700 ' + fs + 'px Lato,Arial,sans-serif';
    if ('letterSpacing' in x) x.letterSpacing = Math.round(fs * 0.22) + 'px';
    x.fillText('RONDA DE SELECCIÓN', w / 2, cy + lh / 2 + fs * 0.7);
    x.restore();
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', o.calidad));
    return { blob, w, h };
  }

  async function subirStorage(ruta, blob) {
    const r = await ctx.raw('/storage/v1/object/seleccion/' + ruta, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'true' }, body: blob });
    if (!r.ok) throw new Error(await ctx.errText(r));
  }

  /* agrega archivos a una ronda ya creada; devuelve cuántos subió */
  async function agregarFotos(rondaId, files, o, prog) {
    const { data0 } = {};
    const ex = await get('se_fotos?select=orden&ronda_id=eq.' + rondaId + '&order=orden.desc&limit=1');
    let n = ex[0] ? ex[0].orden : 0, hechas = 0;
    const orden = [...files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    for (const f of orden) {
      try {
        const v = await vistaPrevia(f, o), id = crypto.randomUUID(), ruta = rondaId + '/' + id + '.jpg';
        await subirStorage(ruta, v.blob);
        const r = await ctx.api('/rest/v1/se_fotos', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { id, ronda_id: rondaId, orden: ++n, nombre: f.name, ruta, ancho: v.w, alto: v.h } });
        if (!r.ok) throw new Error(await ctx.errText(r));
        hechas++;
      } catch (e) { ctx.toast('No se pudo con ' + f.name + ': ' + e.message); }
      prog && prog(hechas, orden.length);
    }
    return hechas;
  }

  function selectorFotos(estado) {
    const inp = el('input', { type: 'file', accept: 'image/*', multiple: true, style: 'display:none' });
    const cal = el('input', { type: 'range', min: 10, max: 50, value: 25, style: 'width:100%' }), calT = el('b', {}, '25 %');
    cal.oninput = () => { calT.textContent = cal.value + ' %'; estado.calidad = cal.value / 100; };
    const lado = el('input', { type: 'range', min: 600, max: 1400, step: 100, value: 1000, style: 'width:100%' }), ladoT = el('b', {}, '1000 px');
    lado.oninput = () => { ladoT.textContent = lado.value + ' px'; estado.lado = Number(lado.value); };
    estado.calidad = .25; estado.lado = 1000; estado.files = [];
    const info = el('p', { class: 'se-meta' }, 'Ninguna foto elegida');
    inp.onchange = () => { estado.files = [...inp.files]; info.textContent = estado.files.length + ' foto(s) elegidas (los originales se quedan en tu computadora)'; };
    return el('div', {},
      el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => inp.click() }, 'Elegir originales de mi computadora'), inp, info,
      el('label', {}, el('span', {}, 'Calidad de la vista previa: ', calT, ' (más baja = más protegida)'), cal),
      el('label', {}, el('span', {}, 'Tamaño del lado largo: ', ladoT), lado));
  }

  function formNueva(cli) {
    const d = drawer('Nueva ronda de selección'), est = {};
    const nom = el('input', { type: 'text', placeholder: 'Nombre de la clienta', maxlength: 120 }), cor = el('input', { type: 'email', placeholder: 'correo@ejemplo.com' });
    if (cli) { nom.value = cli.nombre || ''; cor.value = cli.correo || ''; }
    const pre = el('input', { type: 'number', value: 50, min: 0, step: '0.01' }), hrs = el('input', { type: 'number', value: 5, min: 1, max: 72 });
    const bar = el('div', { class: 'se-bar', hidden: true }, el('i')), msg = el('p', { class: 'se-meta' });
    const crear = el('button', { class: 'btn btn-gold', type: 'button' }, 'Crear ronda y preparar fotos');
    crear.onclick = async () => {
      if (!nom.value.trim() || !/.+@.+\..+/.test(cor.value)) return ctx.toast('Escribe el nombre y un correo válido');
      if (!est.files.length) return ctx.toast('Elige las fotos de la sesión');
      crear.disabled = true; bar.hidden = false;
      try {
        const id = crypto.randomUUID(), codigo = codigoNuevo();
        const r = await ctx.api('/rest/v1/se_rondas', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { id, cliente_id: cli ? cli.id : null, nombre: nom.value.trim(), correo: cor.value.trim().toLowerCase(), codigo_hash: await sha(norm(codigo) + ':' + id), precio: Number(pre.value) || 0, ventana_horas: Math.max(1, Math.min(72, Number(hrs.value) || 5)) } });
        if (!r.ok) throw new Error(await ctx.errText(r));
        const n = await agregarFotos(id, est.files, est, (h, t) => { bar.firstChild.style.width = Math.round(h / t * 100) + '%'; msg.textContent = 'Preparando ' + h + ' de ' + t + '…'; });
        S.rondas.unshift({ id, nombre: nom.value.trim(), correo: cor.value.trim().toLowerCase(), precio: Number(pre.value) || 0, ventana_horas: Number(hrs.value) || 5, estado: 'lista' });
        d.dr.textContent = ''; d.dr.append(el('h3', {}, 'Ronda lista'), entrega(nom.value.trim(), cor.value.trim().toLowerCase(), codigo, Number(pre.value) || 0, Number(hrs.value) || 5, n), el('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { d.cerrar(); recarga(); } }, 'Listo'));
      } catch (e) { ctx.toast(e.message); crear.disabled = false; }
    };
    d.dr.append(el('label', {}, 'Cliente', nom), el('label', {}, 'Correo (con el que entrará)', cor),
      el('label', {}, 'Precio por foto (Q)', pre), el('label', {}, 'Horas para elegir (desde su primer ingreso)', hrs),
      selectorFotos(est), bar, msg, crear);
  }

  function entrega(nombre, correo, codigo, precio, horas, n) {
    const texto = 'Hola ' + nombre.split(' ')[0] + ' 👋 Ya puedes elegir tus fotos adicionales (' + Q(precio) + ' c/u).\n\nEntra aquí: ' + enlaceCliente() + '\nCorreo: ' + correo + '\nCódigo: ' + codigo + '\n\nTienes ' + horas + ' horas desde que entres. Solo puedes verlas con marca de agua y no se pueden descargar; al confirmar, te entregamos las elegidas en calidad completa.';
    return el('div', {}, el('p', {}, n + ' foto(s) preparadas con marca de agua.'),
      el('div', { class: 'se-caja' }, el('div', {}, 'Enlace: ', el('b', {}, enlaceCliente())), el('div', {}, 'Correo: ', el('b', {}, correo)), el('div', {}, 'Código (solo se muestra ahora): '), el('div', { class: 'se-cod' }, codigo)),
      el('button', { class: 'btn btn-gold btn-sm', type: 'button', onclick: () => { navigator.clipboard.writeText(texto).then(() => ctx.toast('Mensaje copiado'), () => ctx.toast('No se pudo copiar')); } }, 'Copiar mensaje para WhatsApp'));
  }

  async function miniatura(ruta) {
    try { const r = await ctx.raw('/storage/v1/object/authenticated/seleccion/' + ruta); return r.ok ? URL.createObjectURL(await r.blob()) : ''; } catch (e) { return ''; }
  }

  async function detalle(r) {
    const d = drawer(r.nombre);
    const cuerpo = el('div', {}, 'Cargando…'); d.dr.append(cuerpo);
    let fotos = [], elegidas = [];
    try { [fotos, elegidas] = await Promise.all([get('se_fotos?select=id,orden,nombre,ruta&ronda_id=eq.' + r.id + '&order=orden'), get('se_elegidas?select=foto_id&ronda_id=eq.' + r.id)]); } catch (e) { cuerpo.textContent = e.message; return; }
    const sols = S.sols[r.id] || [], sel = new Set(elegidas.map(x => x.foto_id));
    const pinta = () => {
      cuerpo.textContent = '';
      cuerpo.append(el('p', { class: 'se-meta' }, r.correo + ' · ' + fotos.length + ' fotos en la ronda · ' + Q(r.precio) + ' c/u'));
      sols.forEach(s => {
        const g = el('div', { class: 'se-grid' });
        s.items.forEach(it => { const f = fotos.find(x => x.id === it.id), im = el('img', { alt: it.nombre }); if (f) miniatura(f.ruta).then(u => { im.src = u; }); g.append(el('figure', {}, im, el('figcaption', {}, '#' + num(it.numero)))); });
        cuerpo.append(el('div', { class: 'se-caja' }, el('b', {}, 'Solicitud · ' + s.cantidad + ' fotos · ' + Q(s.total)), el('div', { class: 'se-meta' }, fdh(s.enviada_en) + ' · ' + (s.estado === 'nueva' ? 'Pendiente de entregar' : 'Atendida')),
          el('p', {}, 'Números: ' + s.items.map(i => '#' + num(i.numero)).join(', ')), el('p', { class: 'se-meta' }, 'Archivos: ' + s.items.map(i => i.nombre).join(', ')), g,
          el('div', { class: 'se-acc' },
            el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { navigator.clipboard.writeText(s.items.map(i => i.nombre).join('\n')).then(() => ctx.toast('Lista de archivos copiada')); } }, 'Copiar nombres de archivo'),
            s.estado === 'nueva' ? el('button', { class: 'btn btn-gold btn-sm', type: 'button', onclick: async () => { const x = await ctx.api('/rest/v1/se_solicitudes?id=eq.' + s.id, { method: 'PATCH', body: { estado: 'atendida' }, headers: { Prefer: 'return=minimal' } }); if (x.ok) { s.estado = 'atendida'; pinta(); ctx.toast('Marcada como atendida'); } } }, 'Marcar como atendida') : null)));
      });
      const g = el('div', { class: 'se-grid' });
      fotos.forEach(f => { const im = el('img', { alt: f.nombre }); miniatura(f.ruta).then(u => { im.src = u; }); g.append(el('figure', { style: sel.has(f.id) ? 'outline:3px solid #8B1A2A' : '' }, im, el('figcaption', {}, '#' + num(f.orden)))); });
      cuerpo.append(el('b', {}, 'Fotos de la ronda'), g);
      const bar = el('div', { class: 'se-bar', hidden: true }, el('i')), mas = el('div', {}), est = {};
      cuerpo.append(el('details', {}, el('summary', {}, 'Agregar más fotos'), selectorFotos(est), bar, el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: async e => { if (!est.files.length) return ctx.toast('Elige fotos'); e.target.disabled = true; bar.hidden = false; const n = await agregarFotos(r.id, est.files, est, (h, t) => { bar.firstChild.style.width = Math.round(h / t * 100) + '%'; }); ctx.toast(n + ' foto(s) agregadas'); d.cerrar(); detalle(r); } }, 'Subir vistas previas'), mas));
      cuerpo.append(el('div', { class: 'se-acc', style: 'margin-top:1rem' },
        el('button', { class: 'btn btn-gold btn-sm', type: 'button', onclick: () => rehabilitar(r, d) }, 'Habilitar de nuevo (código nuevo)'),
        sols.length ? el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => liberar(r, fotos, sel, d) }, 'Borrar las no elegidas') : null,
        r.estado !== 'cerrada' ? el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: async () => { if (!confirm('¿Cerrar el acceso del cliente?')) return; const x = await ctx.api('/rest/v1/se_rondas?id=eq.' + r.id, { method: 'PATCH', body: { estado: 'cerrada', sesion_hash: null }, headers: { Prefer: 'return=minimal' } }); if (x.ok) { d.cerrar(); recarga(); } } }, 'Cerrar acceso') : null,
        el('button', { class: 'btn btn-red btn-sm', type: 'button', onclick: () => borrar(r, fotos, d) }, 'Eliminar ronda')));
    };
    pinta();
  }

  async function rehabilitar(r, d) {
    const codigo = codigoNuevo();
    const x = await ctx.api('/rest/v1/se_rondas?id=eq.' + r.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: { codigo_hash: await sha(norm(codigo) + ':' + r.id), estado: 'lista', abierta_en: null, vence_en: null, intentos: 0, sesion_hash: null, sesion_latido: null } });
    if (!x.ok) return ctx.toast(await ctx.errText(x));
    d.dr.textContent = ''; d.dr.append(el('h3', {}, 'Acceso habilitado de nuevo'), entrega(r.nombre, r.correo, codigo, r.precio, r.ventana_horas, '—'), el('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { d.cerrar(); recarga(); } }, 'Listo'));
  }

  /* borra por completo (no hay papelera) las vistas previas que el cliente no eligió; las elegidas se conservan */
  async function liberar(r, fotos, sel, d) {
    const pedidas = new Set([].concat(...(S.sols[r.id] || []).map(x => x.items.map(i => i.id))));
    const sobran = fotos.filter(f => !sel.has(f.id) && !pedidas.has(f.id));
    if (!sobran.length) return ctx.toast('No hay vistas previas sin elegir');
    if (!confirm('Se borrarán por completo ' + sobran.length + ' vistas previas que no se eligieron. Las elegidas se conservan. No hay papelera: no se puede deshacer.\n\nTus originales no se tocan.')) return;
    try {
      for (const f of sobran) { try { await ctx.raw('/storage/v1/object/seleccion/' + f.ruta, { method: 'DELETE' }); } catch (e) { } }
      const x = await ctx.api('/rest/v1/se_fotos?id=in.(' + sobran.map(f => f.id).join(',') + ')', { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      if (!x.ok) throw new Error(await ctx.errText(x));
      d.cerrar(); recarga(); ctx.toast(sobran.length + ' vistas previas borradas');
    } catch (e) { ctx.toast(e.message); }
  }

  async function borrar(r, fotos, d) {
    if (!confirm('¿Eliminar la ronda de ' + r.nombre + ' con sus vistas previas y solicitudes? No se puede deshacer.')) return;
    try {
      for (const f of fotos) { try { await ctx.raw('/storage/v1/object/seleccion/' + f.ruta, { method: 'DELETE' }); } catch (e) { } }
      const x = await ctx.api('/rest/v1/se_rondas?id=eq.' + r.id, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      if (!x.ok) throw new Error(await ctx.errText(x));
      d.cerrar(); recarga(); ctx.toast('Ronda eliminada');
    } catch (e) { ctx.toast(e.message); }
  }

  /* bloque dentro de la ficha del cliente: sus rondas y el botón para crear otra, vinculadas a él */
  async function bloque(h, c, cli) {
    ctx = c; css(); h.textContent = '';
    alCambiar = () => bloque(h, c, cli);
    let rs = [];
    try {
      rs = await get('se_rondas?select=id,creado,nombre,correo,precio,ventana_horas,estado,abierta_en,vence_en,enviada_en&cliente_id=eq.' + cli.id + '&order=creado.desc');
      const ids = rs.map(r => r.id);
      S.sols = {};
      if (ids.length) (await get('se_solicitudes?select=*&ronda_id=in.(' + ids.join(',') + ')&order=enviada_en.desc')).forEach(x => { (S.sols[x.ronda_id] = S.sols[x.ronda_id] || []).push(x); });
      const nid = [].concat(...Object.values(S.sols).map(a => a.filter(x => x.estado === 'nueva').map(x => x.items.map(i => i.id)))).flat();
      S.fotosSel = {};
      if (nid.length) (await get('se_fotos?select=id,ruta&id=in.(' + nid.join(',') + ')')).forEach(f => { S.fotosSel[f.id] = f; });
    } catch (e) { h.append(el('p', { class: 'se-meta' }, /se_rondas|relation|schema cache/i.test(e.message) ? 'Falta preparar la base de datos de Selección.' : e.message)); return; }
    if (!rs.length) h.append(el('p', { class: 'se-meta' }, 'Aún no hay ronda de selección para este cliente.'));
    rs.forEach(r => {
      const sols = S.sols[r.id] || [], nueva = sols.find(x => x.estado === 'nueva'), last = sols[0];
      const venc = r.estado === 'abierta' && r.vence_en && new Date(r.vence_en) < new Date();
      const est = nueva ? ['Fotos seleccionadas', 'nueva'] : r.estado === 'enviada' ? ['Enviada', ''] : venc ? ['Tiempo agotado', ''] : r.estado === 'abierta' ? ['Cliente eligiendo', 'abierta'] : r.estado === 'cerrada' ? ['Cerrada', ''] : ['Lista · sin entrar', ''];
      h.append(el('div', { class: 'se-card', style: 'margin:.4rem 0' },
        el('div', { class: 'r1' }, el('b', {}, 'Ronda · ' + fdh(r.creado)), el('span', { class: 'se-pill ' + est[1] }, est[0])),
        el('div', { class: 'se-meta' }, Q(r.precio) + ' por foto · ' + r.ventana_horas + ' h de acceso' + (r.vence_en ? ' · vence ' + fdh(r.vence_en) : '')),
        last ? el('div', {}, el('b', {}, last.cantidad + ' fotos · ' + Q(last.total)), ' · ' + fdh(last.enviada_en)) : null,
        el('div', { class: 'se-acc' }, el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => detalle(r) }, 'Abrir'))));
    });
    h.append(el('button', { class: 'btn btn-gold btn-sm', type: 'button', onclick: () => formNueva(cli) }, '+ Nueva ronda de selección'));
  }

  window.FaroSeleccion = {
    paraCliente: bloque,
    iniciar(contenedor, c) { host = contenedor; ctx = c; alCambiar = null; cargar(); },
    pendientes: async c => { try { const r = await c.api('/rest/v1/se_solicitudes?select=id&estado=eq.nueva'); return r.ok ? (await r.json()).length : 0; } catch (e) { return 0; } }
  };
})();
