/* Faro Workspace · "Pregúntale a Faro": asistente que solo responde (supabase/functions/asistente), con historial. */
(function () {
  const css = `#as-btn{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(70px + env(safe-area-inset-bottom));z-index:79;height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--oro);background:var(--surface);color:var(--text);display:flex;align-items:center;gap:8px;cursor:pointer;font:inherit;font-size:.9rem;box-shadow:0 6px 18px rgba(0,0,0,.22)}
#as-btn[hidden],#as-panel[hidden]{display:none}
#as-panel{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));z-index:81;width:min(400px,calc(100vw - 28px));height:min(580px,80dvh);display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--line);border-radius:16px;box-shadow:0 20px 48px rgba(0,0,0,.3);overflow:hidden}
.as-head{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 14px;border-bottom:1px solid var(--line);background:var(--soft)}
.as-head b{flex:1}
.as-head button{border:0;background:none;color:var(--muted);cursor:pointer;font:inherit;font-size:.82rem;padding:4px 8px}
.as-msgs{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.as-m{max-width:88%;padding:10px 13px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.45;font-size:.95rem}
.as-m.yo{align-self:flex-end;background:var(--borgona);color:#fff;border-bottom-right-radius:4px}
.as-m.faro{align-self:flex-start;background:var(--soft);border:1px solid var(--line);border-bottom-left-radius:4px}
.as-m small{display:block;opacity:.65;font-size:.72rem;margin-top:4px}
.as-chips{display:flex;flex-wrap:wrap;gap:8px}
.as-chips button{border:1px solid var(--line);background:var(--surface);color:var(--text);border-radius:999px;padding:8px 12px;cursor:pointer;font:inherit;font-size:.86rem}
.as-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line)}
.as-form input{flex:1;min-width:0}`;
  const SUG = ['¿Cuánto espacio me queda?', '¿Cuál es el balance de Music Pro?', '¿Cuánta comisión me toca este mes?', '¿Qué galerías vencen pronto?'];
  let btn, panel, msgs, inp, ocupado = false;
  const hora = t => new Date(t || Date.now()).toLocaleString('es-GT', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Guatemala' });
  function burbuja(rol, texto, creado) {
    const d = el('div', { class: 'as-m ' + rol }, texto, creado === null ? null : el('small', {}, hora(creado)));
    msgs.append(d); msgs.scrollTop = msgs.scrollHeight; return d;
  }
  const chips = () => msgs.append(el('div', { class: 'as-chips' }, ...SUG.map(s => el('button', { type: 'button', onclick: () => enviar(s) }, s))));
  async function historial() {
    msgs.textContent = '';
    try {
      const r = await api('/rest/v1/as_mensajes?select=rol,texto,creado&order=id.desc&limit=100');
      const l = r.ok ? (await r.json()).reverse() : [];
      l.forEach(m => burbuja(m.rol, m.texto, m.creado));
      if (!l.length) burbuja('faro', 'Pregúntame por tus galerías, Music Pro, tu espacio, agenda o dónde está algo. Solo respondo: no cambio nada.', null);
    } catch (e) { burbuja('faro', 'No pude cargar el historial.', null); }
    chips(); msgs.scrollTop = msgs.scrollHeight;
  }
  async function enviar(texto) {
    texto = String(texto || '').trim(); if (!texto || ocupado) return;
    ocupado = true; inp.value = '';
    msgs.querySelectorAll('.as-chips').forEach(x => x.remove());
    burbuja('yo', texto);
    const espera = burbuja('faro', 'Revisando…', null);
    try {
      const r = await api('/functions/v1/asistente', { method: 'POST', body: { pregunta: texto } });
      const j = await r.json(); espera.remove();
      burbuja('faro', j.respuesta || j.error || 'No pude responder.', j.respuesta ? undefined : null);
    } catch (e) { espera.textContent = 'No pude conectar. Intenta otra vez.'; }
    ocupado = false;
  }
  function abrir(on) {
    panel.hidden = !on; btn.hidden = on;
    if (on) { historial(); inp.focus(); }
  }
  async function borrar() {
    if (ocupado || !confirm('¿Borrar todo el historial del asistente? No se puede deshacer.')) return;
    const r = await api('/rest/v1/as_mensajes?id=gt.0', { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    if (r.ok) historial(); else toast('No se pudo borrar');
  }
  function iniciar() {
    const app = document.getElementById('v-app'); if (!app) return;
    document.head.append(el('style', {}, css));
    btn = el('button', { id: 'as-btn', type: 'button', hidden: '', onclick: () => abrir(true) }, '✦ Pregúntale a Faro');
    msgs = el('div', { class: 'as-msgs', 'aria-live': 'polite' });
    inp = el('input', { placeholder: 'Escribe tu pregunta…', 'aria-label': 'Tu pregunta', maxlength: '1500' });
    const form = el('form', { class: 'as-form' }, inp, el('button', { class: 'btn btn-gold', type: 'submit' }, 'Enviar'));
    form.addEventListener('submit', e => { e.preventDefault(); enviar(inp.value); });
    panel = el('div', { id: 'as-panel', role: 'dialog', 'aria-label': 'Pregúntale a Faro', hidden: '' },
      el('div', { class: 'as-head' }, el('b', {}, '✦ Pregúntale a Faro'), el('button', { type: 'button', onclick: borrar }, 'Borrar historial'), el('button', { type: 'button', 'aria-label': 'Cerrar', onclick: () => abrir(false) }, '✕')), msgs, form);
    document.body.append(btn, panel);
    /* solo para el director y con la sesión abierta */
    const ver = () => {
      const ok = !app.hidden && ME.owner;
      if (!ok) { panel.hidden = true; btn.hidden = true; msgs.textContent = ''; } else if (panel.hidden) btn.hidden = false;
    };
    new MutationObserver(ver).observe(app, { attributes: true, attributeFilter: ['hidden'] }); ver();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
