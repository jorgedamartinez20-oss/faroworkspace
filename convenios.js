/* Faro Workspace · Convenios de pago (dentro de Contratos).
 * Se llena aquí, se comparte un enlace (farostudios.net/contratos?c=...) y la persona lo acepta y descarga su copia, sin cuenta.
 * Estados: Enviado → Visto → Confirmado. Tablas y funciones: sql/convenios.sql. Texto: convenio-doc.js.
 * Uso desde contratos.js:  FaroConvenios.montar(contenedor, { api, toast, errText }, { volver })
 */
(function () {
  'use strict';
  const CD = window.FaroContratoDoc, CV = window.FaroConvenioDoc;
  const SITIO = 'https://farostudios.net/contratos?c=';
  const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' });
  const fh = iso => iso ? new Date(iso).toLocaleString('es-GT', { timeZone: 'America/Guatemala', dateStyle: 'medium', timeStyle: 'short' }) : '';
  const ESTADO = { enviado: ['Enviado', 'ct-e'], visto: ['Visto', 'ct-v'], aceptado: ['Confirmado', 'ct-a'], anulado: ['Anulado', 'ct-x'] };
  const LS = 'faro_cv_rep';

  function h(tag, a, ...kids) {
    const e = document.createElement(tag);
    for (const k in (a || {})) { if (k === 'class') e.className = a[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k] === true ? '' : a[k]); }
    kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  }
  const btn = (t, fn, cls) => h('button', { type: 'button', class: 'btn ' + (cls || 'btn-ghost') + ' btn-sm', onclick: fn }, t);
  const enlace = c => SITIO + c.token;
  async function copiar(txt, ctx) { try { await navigator.clipboard.writeText(txt); ctx.toast('Enlace copiado'); } catch (e) { prompt('Copia el enlace:', txt); } }

  /* ---------- lista ---------- */
  async function lista(root, ctx, o) {
    root.replaceChildren(h('p', { class: 'muted' }, 'Cargando convenios…'));
    let rows = [];
    try {
      const r = await ctx.api('/rest/v1/doc_convenios?select=*&order=creado.desc&limit=300');
      if (!r.ok) { root.replaceChildren(h('div', { class: 'card' }, h('h2', {}, 'Convenios de pago'), h('p', {}, 'No se pudieron leer los convenios. ¿Ya corriste sql/convenios.sql en Supabase?'), btn('Volver', o.volver))); return; }
      rows = await r.json();
    } catch (e) { return; }
    const w = h('div');
    w.append(h('div', { class: 'fd-top' }, h('div', { class: 'fd-acts' }, btn('← Volver', o.volver), h('h2', { style: 'margin:0 0 0 8px;font-size:1.7rem' }, 'Convenios de pago')),
      btn('+ Nuevo convenio', () => nuevo(root, ctx, o), 'btn-gold')));
    const card = h('div', { class: 'card' });
    if (!rows.length) card.append(h('p', { class: 'muted' }, 'Todavía no has creado convenios. Pulsa «Nuevo convenio» para el de una modelo.'));
    rows.forEach(c => {
      const E = ESTADO[c.estado] || ESTADO.enviado;
      const fechas = c.estado === 'aceptado' ? 'Confirmado ' + fh(c.aceptado_en) : c.estado === 'visto' ? 'Visto ' + fh(c.visto_en) : 'Creado ' + fh(c.enviado_en);
      const acts = h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' });
      if (c.estado !== 'anulado') acts.append(btn('Copiar enlace', () => copiar(enlace(c), ctx)), btn('Abrir', () => window.open(enlace(c), '_blank')));
      if (c.estado !== 'anulado') acts.append(btn('Anular', async () => {
        if (!confirm('¿Anular el convenio ' + c.numero + '? El enlace dejará de funcionar' + (c.estado === 'aceptado' ? ' y la constancia quedará registrada como anulada' : '') + '.')) return;
        const r = await ctx.api('/rest/v1/doc_convenios?id=eq.' + c.id, { method: 'PATCH', body: { estado: 'anulado' } });
        if (!r.ok) { ctx.toast(await ctx.errText(r)); return; }
        lista(root, ctx, o);
      }));
      card.append(h('div', { class: 'ct-row' }, h('div', { class: 'nm' }, c.numero), h('div', {}, h('div', { class: 'nm' }, c.persona), h('div', { class: 'sm' }, c.titulo)),
        h('div', {}, h('span', { class: 'ct-pill ' + E[1] }, E[0])), h('div', { class: 'sm' }, fechas), acts));
    });
    w.append(card);
    root.replaceChildren(w);
  }

  /* ---------- nuevo convenio ---------- */
  async function nuevo(root, ctx, o) {
    let rep = ''; try { rep = localStorage.getItem(LS) || ''; } catch (e) { /* sin guardado */ }
    const d = Object.assign({}, CV.PARAMS, { fecha: hoy(), repFaro: rep, formaPago: 'transferencia bancaria', rol: 'Modelo' });
    const w = h('div');
    w.append(h('div', { class: 'fd-top' }, h('div', { class: 'fd-acts' }, btn('← Volver', () => lista(root, ctx, o)), h('h2', { style: 'margin:0 0 8px;font-size:1.7rem' }, 'Nuevo convenio de pago'))));
    const ed = h('div', { class: 'fd-ed' }), card = h('div', { class: 'card' }), pv = h('div', { class: 'fd-pv' });
    const pvDoc = h('div', { class: 'ct-doc cd' });
    let t = 0;
    const pinta = () => { d.total = Math.round((+d.total || 0) * 100) / 100; pvDoc.innerHTML = CD.cuerpo(CV.bloques(Object.assign({}, d, { numero: 'CV - ____' }))); };
    const refrescar = () => { clearTimeout(t); t = setTimeout(pinta, 150); };
    const fld = (k, lab, opt) => {
      opt = opt || {};
      const f = h('div', { class: 'field' + (opt.full ? ' full' : '') }, h('label', {}, lab));
      const i = opt.area ? h('textarea', { rows: opt.rows || 3 }) : h('input', { type: opt.type || 'text', inputmode: opt.im || null, placeholder: opt.ph || '' });
      i.value = d[k] == null ? '' : d[k];
      i.addEventListener('input', () => { d[k] = i.value; refrescar(); });
      f.append(i); return f;
    };
    const sec = (tt, ...k) => h('div', { class: 'fd-sec' }, h('h3', {}, tt), h('div', { class: 'ct-g', style: 'margin-top:10px' }, k));
    card.append(
      sec('Persona', fld('persona', 'Nombre de la modelo'), fld('rol', 'Participación', { ph: 'Modelo / actriz / talento' }), fld('repFaro', 'Representante de Faro (nombre completo)')),
      sec('Producción', fld('produccion', 'Producción (cliente o proyecto)', { full: true }), fld('fechaServicio', 'Fecha', { type: 'date' }), fld('horario', 'Horario', { ph: '8:00 a 14:00 h' }), fld('lugar', 'Lugar', { full: true })),
      sec('Pago a fin de mes', fld('total', 'Monto total (Q)', { im: 'decimal' }), fld('fechaPago', 'Fecha de pago', { type: 'date' }), fld('formaPago', 'Forma de pago'), fld('cuenta', 'Banco y cuenta de la modelo (opcional)', { full: true }), fld('diasGracia', 'Días hábiles para pagar tras un reclamo')),
      sec('Uso de imagen', fld('usoImagen', 'Dónde se usará', { ph: 'redes sociales, sitio web y publicidad de…', full: true }), fld('usoMeses', 'Meses de uso'), fld('territorio', 'Territorio')),
      sec('Cancelación', fld('cancHoras', 'Aviso mínimo (horas)'), fld('cancPct', '% a pagar si Faro cancela tarde')));
    const bar = h('div', { class: 'fd-bar' });
    const go = btn('Crear convenio y enlace', async () => {
      if (!String(d.persona || '').trim()) { ctx.toast('Falta el nombre de la modelo'); return; }
      if (!(+d.total > 0)) { ctx.toast('Falta el monto total'); return; }
      if (!d.fechaPago) { ctx.toast('Falta la fecha de pago'); return; }
      if (!confirm('¿Crear este convenio? Después no se puede editar el texto (si algo cambia, se anula y se crea otro).')) return;
      go.disabled = true;
      try {
        try { localStorage.setItem(LS, d.repFaro || ''); } catch (e) { /* sin guardado */ }
        const n = await ctx.api('/rest/v1/rpc/cv_siguiente_numero', { method: 'POST', body: {} });
        if (!n.ok) { ctx.toast(await ctx.errText(n)); go.disabled = false; return; }
        const numero = await n.json();
        const texto = JSON.stringify(CV.bloques(Object.assign({}, d, { numero })));
        const r = await ctx.api('/rest/v1/doc_convenios', { method: 'POST', headers: { Prefer: 'return=representation' }, body: { numero, persona: String(d.persona).trim().slice(0, 160), titulo: 'Convenio de pago · ' + (String(d.produccion || '').trim().slice(0, 80) || 'Producción'), datos: d, texto } });
        if (!r.ok) { ctx.toast(await ctx.errText(r)); go.disabled = false; return; }
        const c = (await r.json())[0];
        copiar(enlace(c), ctx);
        ctx.toast('Convenio ' + numero + ' creado · enlace copiado');
        lista(root, ctx, o);
      } catch (e) { go.disabled = false; }
    }, 'btn-gold');
    bar.append(go, btn('Cancelar', () => lista(root, ctx, o)));
    card.append(bar);
    pv.append(h('div', { class: 'muted', style: 'margin:0 0 8px;font-size:.9rem' }, 'Así lo verá la modelo. Se actualiza mientras escribes.'), pvDoc);
    ed.append(card, pv); w.append(ed);
    root.replaceChildren(w);
    pinta();
  }

  window.FaroConvenios = { montar(root, ctx, o) { lista(root, ctx, o || {}); } };
})();
