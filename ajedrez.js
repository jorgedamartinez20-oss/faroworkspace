/* Faro Workspace · Ajedrez (solo el director)
 * Jugar por voz con un tablero físico: tú dices la jugada, el asistente la anota, piensa y te dicta la suya.
 * Incluye reloj, niveles, estilos, análisis de partidas, aperturas y acertijos. La partida se guarda en este aparato.
 * Uso desde admin.html:  FaroAjedrez.iniciar(contenedor, { toast })
 * Piezas: ajedrez/chess.min.js (reglas, chess.js BSD) · ajedrez/motor.js + .wasm (Stockfish 18, GPL-3) · voz.js · datos.js · acertijos.js
 */
(function () {
  'use strict';
  const V = '20261230a';
  const el = (t, a, ...k) => {
    const e = document.createElement(t);
    for (const n in (a || {})) { const v = a[n]; if (v == null || v === false) continue; if (n === 'class') e.className = v; else if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else e.setAttribute(n, v === true ? '' : v); }
    k.flat(9).forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  };
  const GLIFO = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  const TIEMPOS = [['Sin reloj', 0, 0], ['5 min', 300, 0], ['10 min', 600, 0], ['15 + 10', 900, 10], ['30 min', 1800, 0]];
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('faro_ajd_' + k)) || d; } catch (e) { return d; } };
  const poner = (k, v) => { try { localStorage.setItem('faro_ajd_' + k, JSON.stringify(v)); } catch (e) {} };

  let raiz, ctx, Chess, D, Voz, cargando;
  let P, juego, vista = 'jugar', sel = null, pensando = false, turnoId = 0, ultimo = null, marca = 0, avisoTxt = '';
  let rec = null, micro = false, hablando = false, candado = null;
  let H = leer('historial', []), AN = null, AP = null, AC = null;

  const css = `
  .aj{display:grid;gap:13px}.aj .aj-top{display:flex;gap:8px;flex-wrap:wrap}
  .aj-cols{display:grid;gap:21px;align-items:start}@media(min-width:900px){.aj-cols{grid-template-columns:minmax(0,1.618fr) minmax(0,1fr)}}
  .aj-tab{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);aspect-ratio:1;width:100%;max-width:610px;margin:0 auto;border-radius:13px;overflow:hidden;box-shadow:var(--shadow);container-type:inline-size}
  .aj-c{position:relative;border:0;padding:0;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;background:#EDE6D6;cursor:pointer;line-height:1;font-size:9.4cqw;font-family:'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols2',serif}
  .aj-c.o{background:#8E7A55}.aj-c.u{box-shadow:inset 0 0 0 100px rgba(226,190,70,.42)}.aj-c.s{box-shadow:inset 0 0 0 3px #8B1A2A}
  .aj-c.d::after{content:'';position:absolute;width:26%;height:26%;border-radius:50%;background:rgba(139,26,42,.45)}
  .aj-w{color:#FFFDF6;text-shadow:0 0 1px #000,0 0 1px #000,0 1px 3px rgba(0,0,0,.6)}.aj-b{color:#1E1E21}
  .aj-co{position:absolute;font:700 2.1cqw var(--body);color:rgba(37,37,40,.7);left:2px;top:2px}.aj-co.f{left:auto;top:auto;right:3px;bottom:2px}
  .aj-reloj{display:flex;justify-content:space-between;gap:8px;max-width:610px;margin:0 auto;width:100%}
  .aj-reloj>div{flex:1;border:1.5px solid var(--line);border-radius:13px;padding:8px 13px;background:var(--surface);display:flex;justify-content:space-between;align-items:center;gap:8px}
  .aj-reloj>div.on{border-color:var(--oro);box-shadow:0 0 0 2px var(--oro)}.aj-reloj b{font-size:1.45rem;font-variant-numeric:tabular-nums}
  .aj-dice{font-size:1.15rem;text-align:center;padding:13px;border-radius:13px;background:var(--soft);min-height:3.2em}
  .aj-fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.aj-fila label{flex:1;min-width:130px;display:grid;gap:4px;font-size:.85rem;color:var(--muted)}
  .aj select,.aj input[type=text]{width:100%;padding:9px 12px;border-radius:11px;border:1px solid var(--line);background:var(--input);color:var(--text);font:inherit}
  .aj-mic{width:100%;justify-content:center;font-size:1.1rem!important;padding:14px!important}
  .aj-jug{display:grid;grid-template-columns:auto 1fr 1fr;gap:2px 13px;max-height:233px;overflow:auto;font-variant-numeric:tabular-nums}
  .aj-jug button,.aj-lista button{border:0;background:none;color:var(--text);font:inherit;text-align:left;cursor:pointer;padding:3px 6px;border-radius:8px}
  .aj-jug button:hover,.aj-lista button:hover{background:var(--hov)}
  .aj-lista{display:grid;gap:8px}.aj-lista>button{border:1px solid var(--line);padding:13px;background:var(--surface);border-radius:13px}
  .aj-lista>button.on{border-color:var(--oro);box-shadow:0 0 0 2px var(--oro)}.aj-lista small{display:block;color:var(--muted)}
  .aj-m{display:inline-block;min-width:1.6em;text-align:center;border-radius:6px;font-weight:700;margin-left:4px}.aj-m.g{background:#D95A6A;color:#fff}.aj-m.e{background:#E2BE46;color:#252528}.aj-m.i{background:var(--arena);color:var(--arena-t)}
  `;

  function script(src) {
    return new Promise((ok, mal) => {
      const s = document.createElement('script'); s.src = 'ajedrez/' + src + '?v=' + V;
      s.onload = ok; s.onerror = () => { s.remove(); mal(new Error(src)); }; document.head.append(s);
    });
  }
  function cargar() {
    if (!cargando) cargando = script('chess.min.js').then(() => Promise.all(['datos.js', 'voz.js', 'acertijos.js', 'motor-cliente.js'].map(script)))
      .then(() => { Chess = window.FaroChessLib.Chess; D = window.FaroAjedrezDatos; Voz = window.FaroAjedrezVoz; })
      .catch(e => { cargando = null; throw e; });
    return cargando;
  }

  /* ---------- partida ---------- */
  function nueva(opc) {
    const o = Object.assign({ nivel: P ? P.nivel : 3, estilo: P ? P.estilo : 'motor', tiempo: P ? P.tiempo : 0, color: P ? P.color : 'w' }, opc);
    const t = TIEMPOS[o.tiempo][1];
    P = { nivel: o.nivel, estilo: o.estilo, tiempo: o.tiempo, color: o.color, jugadas: o.jugadas || [], rel: { w: t, b: t }, fin: null, pausa: true, id: Date.now() };
    turnoId++; pensando = false; sel = null; ultimo = null; marca = 0;
    reconstruir(); guardar();
  }
  function reconstruir() {
    juego = new Chess(); ultimo = null;
    for (const s of P.jugadas) ultimo = juego.move(s);
  }
  const guardar = () => poner('partida', P);
  const nombreEstilo = () => D.estilos.find(e => e.id === P.estilo) || D.estilos[0];
  const miTurno = () => juego.turn() === P.color;

  function descontar() {
    if (!P || !marca) return;
    const ahora = Date.now(), c = juego.turn();
    if (TIEMPOS[P.tiempo][1]) P.rel[c] = Math.max(0, P.rel[c] - (ahora - marca) / 1000);
    marca = ahora;
  }
  function correr(si) {
    descontar();
    P.pausa = !si; marca = si && !P.fin ? Date.now() : 0;
    guardar();
  }
  function terminar(texto, resultado) {
    descontar(); marca = 0; P.fin = texto; turnoId++; pensando = false;
    H = [{ id: P.id, fecha: new Date().toISOString(), jugadas: P.jugadas.slice(), color: P.color, nivel: P.nivel, estilo: P.estilo, resultado }].concat(H.filter(x => x.id !== P.id)).slice(0, 30);
    poner('historial', H); guardar(); decir(texto); pintar();
  }
  function revisarFin() {
    if (juego.isCheckmate()) { const gane = juego.turn() !== P.color; terminar(gane ? 'Jaque mate. Ganaste.' : 'Jaque mate. Gané yo.', gane ? 'Ganaste' : 'Perdiste'); return true; }
    if (juego.isDraw()) { terminar('Tablas.', 'Tablas'); return true; }
    return false;
  }
  function aplicar(mov) {
    descontar();
    const color = juego.turn(), m = juego.move(mov);
    if (TIEMPOS[P.tiempo][1]) P.rel[color] += TIEMPOS[P.tiempo][2];
    P.jugadas.push(m.san); ultimo = m; sel = null; P.pausa = false; marca = Date.now(); guardar();
    return m;
  }
  function jugarMio(mov) {
    if (P.fin) return decir('La partida ya terminó. Toca nueva partida.');
    if (pensando || !miTurno()) return decir('Espera, es mi turno.');
    const m = aplicar(mov);
    aviso('Anotado: ' + Voz.san(m.san));
    pintar();
    if (!revisarFin()) responder();
  }
  async function responder() {
    if (P.fin || miTurno() || pensando) return;
    const id = ++turnoId; pensando = true; pintar();
    try {
      const mov = await window.FaroMotor.elegir(Chess, juego.fen(), D.niveles[P.nivel], nombreEstilo());
      if (id !== turnoId || P.fin || P.pausa) { if (id === turnoId) { pensando = false; pintar(); } return; }
      pensando = false;
      const m = aplicar(mov), frase = Voz.decir(m);
      aviso('Juego ' + Voz.san(m.san) + ': ' + frase + '.');
      pintar();
      if (!revisarFin()) decir(frase);
    } catch (e) {
      if (id !== turnoId) return;
      pensando = false; aviso(e.message + '. Toca “Que juegue” para reintentar.'); pintar();
    }
  }
  function deshacer() {
    if (!P.jugadas.length) return;
    turnoId++; pensando = false;
    do { P.jugadas.pop(); reconstruir(); } while (P.jugadas.length && !miTurno());
    P.fin = null; sel = null; marca = P.pausa ? 0 : Date.now(); guardar();
    aviso('Deshecho. Regresa las piezas en tu tablero.'); decir('Deshecho.'); pintar();
    if (!miTurno()) responder();
  }
  function posiciones() {
    const lado = c => juego.board().flat().filter(p => p && p.color === c)
      .sort((a, b) => 'kqrbnp'.indexOf(a.type) - 'kqrbnp'.indexOf(b.type))
      .map(p => Voz.NOMBRE[p.type] + ' ' + Voz.casilla(p.square)).join(', ');
    const mias = P.color === 'w' ? 'b' : 'w';
    decir('Mis piezas: ' + lado(mias) + '. Tus piezas: ' + lado(P.color) + '.');
  }
  const mmss = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------- voz ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function aviso(t) { avisoTxt = t; const d = raiz && raiz.querySelector('.aj-dice'); if (d) d.textContent = t; }
  function decir(t) {
    aviso(t);
    if (!window.speechSynthesis) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t); u.lang = 'es-US'; u.rate = 1;
      hablando = true; if (rec) try { rec.abort(); } catch (e) {}
      const fin = () => { if (!hablando) return; hablando = false; clearTimeout(decir.t); setTimeout(escuchar, 250); };
      u.onend = fin; u.onerror = fin; clearTimeout(decir.t); decir.t = setTimeout(fin, 2500 + t.length * 90);
      speechSynthesis.speak(u);
    } catch (e) { hablando = false; }
  }
  function escuchar() {
    if (!micro || hablando || rec || !SR) return;
    const r = new SR(); r.lang = 'es-US'; r.continuous = false; r.interimResults = false; r.maxAlternatives = 5;
    r.onresult = e => { const a = e.results[e.results.length - 1]; if (!hablando) oido([...a].map(x => x.transcript)); };
    r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') { micro = false; aviso('No tengo permiso del micrófono o este navegador no lo permite. Puedes tocar las piezas o escribir la jugada.'); pintar(); } };
    r.onend = () => { if (rec === r) rec = null; setTimeout(escuchar, 300); };
    rec = r;
    try { r.start(); } catch (e) { rec = null; setTimeout(escuchar, 800); }
  }
  function alternarMicro() {
    micro = !micro;
    if (micro) { if (!P.fin) correr(true); despierto(); decir(miTurno() ? 'Te escucho.' : 'Voy.'); if (!miTurno()) responder(); }
    else { if (rec) try { rec.abort(); } catch (e) {} if (window.speechSynthesis) speechSynthesis.cancel(); hablando = false; aviso('Micrófono apagado.'); }
    pintar();
  }
  async function despierto() { try { if (navigator.wakeLock && !candado) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { candado = null; }); } } catch (e) {} }
  /* de las alternativas del reconocimiento se toma la primera que sea una jugada legal o una orden */
  function oido(alternativas) {
    let dudosa = null;
    for (const t of alternativas) {
      const r = Voz.entender(t, juego);
      if (!r) continue;
      if (r.cmd) return orden(r.cmd);
      if (r.jugadas.length === 1) return jugarMio(r.jugadas[0].san);
      if (!dudosa || (r.jugadas.length > 1 && !dudosa.r.jugadas.length)) dudosa = { r, t };
    }
    if (!dudosa) return aviso('Oí “' + alternativas[0] + '”. No es una jugada.');
    if (dudosa.r.jugadas.length > 1) return decir('¿Cuál? ' + dudosa.r.jugadas.map(Voz.decir).join(', o ') + '.');
    decir('Esa jugada no es legal. Oí: ' + dudosa.t);
  }
  function orden(c) {
    if (c === 'repetir') return decir(ultimo ? Voz.decir(ultimo) : 'Todavía no hay jugadas.');
    if (c === 'deshacer') return deshacer();
    if (c === 'posiciones') return posiciones();
    if (c === 'tiempo') { descontar(); return decir(TIEMPOS[P.tiempo][1] ? 'Te quedan ' + mmss(P.rel[P.color]).replace(':', ' minutos con ') + ' segundos.' : 'Esta partida no tiene reloj.'); }
    if (c === 'pausa') { correr(false); pintar(); return decir('Reloj en pausa.'); }
    if (c === 'seguir') { correr(true); pintar(); decir('Seguimos.'); if (!miTurno()) responder(); return; }
    if (c === 'rendirse' && !P.fin) return terminar('Partida terminada. Gané por abandono.', 'Perdiste');
  }

  /* ---------- tablero ---------- */
  function tablero(g, o) {
    o = o || {};
    const t = el('div', { class: 'aj-tab', role: 'grid', 'aria-label': 'Tablero de ajedrez' });
    const cols = o.girar ? 'hgfedcba' : 'abcdefgh', filas = o.girar ? '12345678' : '87654321';
    const dest = o.sel ? g.moves({ square: o.sel, verbose: true }).map(m => m.to) : [];
    for (const f of filas) for (const c of cols) {
      const s = c + f, p = g.get(s);
      const oscura = (c.charCodeAt(0) - 97 + +f) % 2 === 1;
      t.append(el('button', { type: 'button', class: 'aj-c' + (oscura ? ' o' : '') + (o.ultimo && (o.ultimo.from === s || o.ultimo.to === s) ? ' u' : '') + (o.sel === s ? ' s' : '') + (dest.includes(s) ? ' d' : ''), 'aria-label': s + (p ? ' ' + Voz.NOMBRE[p.type] + (p.color === 'w' ? ' blanco' : ' negro') : ''), onclick: o.tocar ? () => o.tocar(s) : null },
        p ? el('span', { class: 'aj-' + p.color }, GLIFO[p.type] + '\uFE0E') : null,
        c === cols[0] ? el('span', { class: 'aj-co' }, f) : null, f === filas[7] ? el('span', { class: 'aj-co f' }, c) : null));
    }
    return t;
  }
  /* seleccionar y mover tocando; devuelve la jugada completa o null */
  function tocarEn(g, s) {
    if (sel) {
      const m = g.moves({ square: sel, verbose: true }).filter(x => x.to === s);
      if (m.length) { sel = null; return m.find(x => !x.promotion || x.promotion === 'q') || m[0]; }
    }
    const p = g.get(s);
    sel = p && p.color === g.turn() && sel !== s ? s : null;
    return null;
  }

  /* ---------- vistas ---------- */
  const selector = (lab, ops, val, cambio) => {
    const s = el('select', { onchange: e => cambio(e.target.value) }, ops.map(([v, n]) => el('option', { value: v }, n)));
    s.value = String(val);
    return el('label', null, lab, s);
  };
  const boton = (t, f, cl) => el('button', { type: 'button', class: 'btn btn-sm ' + (cl || 'btn-ghost'), onclick: f }, t);
  function pgnLista(jugadas, ver, marcas) {
    const l = el('div', { class: 'aj-jug' });
    for (let i = 0; i < jugadas.length; i += 2) {
      l.append(el('span', { class: 'muted' }, (i / 2 + 1) + '.'));
      for (const j of [i, i + 1]) l.append(jugadas[j] ? el('button', { type: 'button', onclick: () => ver && ver(j + 1) }, Voz.san(jugadas[j]), marcas && marcas[j] ? el('span', { class: 'aj-m ' + marcas[j][0] }, marcas[j][1]) : null) : el('span'));
    }
    return l;
  }
  function vJugar() {
    const yo = P.color, el2 = yo === 'w' ? 'b' : 'w', conReloj = TIEMPOS[P.tiempo][1];
    const reloj = c => el('div', { class: !P.fin && !P.pausa && juego.turn() === c ? 'on' : '' }, el('span', null, c === yo ? 'Tú' : nombreEstilo().n === 'Equilibrado' ? 'Asistente' : 'Estilo ' + nombreEstilo().n, el('small', { class: 'muted' }, c === 'w' ? ' · blancas' : ' · negras')), el('b', { 'data-reloj': c }, conReloj ? mmss(P.rel[c]) : '—'));
    const entrada = el('input', { type: 'text', placeholder: 'O escribe tu jugada: caballo f3', autocomplete: 'off', onkeydown: e => { if (e.key === 'Enter' && e.target.value.trim()) { const v = e.target.value; e.target.value = ''; oido([v]); } } });
    const reinicia = o => { if (P.jugadas.length && !P.fin && !confirm('Se descarta la partida actual. ¿Empezar otra?')) return pintar(); nueva(o); aviso(P.color === 'w' ? 'Partida nueva. Empiezas tú.' : 'Partida nueva. Empiezo yo: activa la voz o toca “Que juegue”.'); pintar(); };
    return el('div', { class: 'aj-cols' },
      el('div', { class: 'aj' }, el('div', { class: 'aj-reloj' }, reloj(el2), reloj(yo)),
        tablero(juego, { girar: yo === 'b', sel, ultimo, tocar: s => { if (P.fin || pensando || !miTurno()) return; const m = tocarEn(juego, s); if (m) jugarMio(m.san); else pintar(); } }),
        el('div', { class: 'aj-dice', 'aria-live': 'polite' }, pensando ? 'Pensando…' : avisoTxt || P.fin || 'Activa la voz y di tu jugada.')),
      el('div', { class: 'aj' },
        el('div', { class: 'card aj' },
          SR ? boton(micro ? '● Escuchando · tocar para apagar' : '🎙 Jugar por voz', alternarMicro, 'btn-gold aj-mic') : el('p', { class: 'muted' }, 'Este navegador no reconoce voz. Ábrelo en Safari o Chrome; mientras, toca las piezas o escribe.'),
          entrada,
          el('div', { class: 'aj-fila' }, boton('Repetir', () => orden('repetir')), boton('Posiciones', posiciones), boton('Deshacer', deshacer),
            !P.fin && P.jugadas.length ? boton(P.pausa ? 'Continuar' : 'Pausa', () => orden(P.pausa ? 'seguir' : 'pausa')) : null,
            !P.fin && !miTurno() && !pensando ? boton('Que juegue', () => { correr(true); responder(); }) : null,
            !P.fin && P.jugadas.length ? boton('Rendirme', () => { if (confirm('¿Abandonar la partida?')) orden('rendirse'); }) : null,
            P.fin ? boton('Analizar', () => { vista = 'analisis'; analizarPartida(H[0]); }, 'btn-gold') : null)),
        el('div', { class: 'card aj' },
          el('div', { class: 'aj-fila' },
            selector('Dificultad', D.niveles.map((n, i) => [i, (i + 1) + ' · ' + n.n]), P.nivel, v => { P.nivel = +v; guardar(); }),
            selector('Estilo de juego', D.estilos.map(e => [e.id, e.n]), P.estilo, v => { P.estilo = v; guardar(); pintar(); })),
          el('small', { class: 'muted' }, nombreEstilo().t + (P.estilo === 'motor' ? '' : ' Es una inspiración en su estilo, no una copia de su juego.')),
          el('div', { class: 'aj-fila' },
            selector('Reloj', TIEMPOS.map((t, i) => [i, t[0]]), P.tiempo, v => reinicia({ tiempo: +v })),
            selector('Tú juegas con', [['w', 'Blancas'], ['b', 'Negras']], P.color, v => reinicia({ color: v }))),
          boton('Nueva partida', () => reinicia(), 'btn-gold')),
        P.jugadas.length ? el('div', { class: 'card' }, pgnLista(P.jugadas)) : null));
  }

  /* ---------- análisis ---------- */
  async function analizarPartida(x) {
    if (!x || !x.jugadas.length) { AN = null; return pintar(); }
    const a = AN = { x, hecho: 0, pos: x.jugadas.length, marcas: {}, mejor: {}, ev: [] };
    pintar();
    try {
      const g = new Chess(), movs = [], fens = [g.fen()];
      for (const s of x.jugadas) { movs.push(g.move(s)); fens.push(g.fen()); }
      for (let i = 0; i < fens.length; i++) {
        const p = new Chess(fens[i]);
        if (p.isGameOver()) a.ev[i] = { cp: p.isCheckmate() ? -10000 : 0 };
        else { const l = (await window.FaroMotor.analizar(fens[i], 12, 1))[0]; a.ev[i] = l; }
        if (AN !== a) return;
        if (i) {
          const j = i - 1, antes = a.ev[j], tope = v => Math.max(-1000, Math.min(1000, v));
          const perdida = tope(antes.cp) + tope(a.ev[i].cp);
          if (movs[j].lan !== antes.uci) {
            a.marcas[j] = perdida >= 200 ? ['g', '??'] : perdida >= 100 ? ['e', '?'] : perdida >= 50 ? ['i', '?!'] : null;
            const q = new Chess(fens[j]); a.mejor[j] = q.move({ from: antes.uci.slice(0, 2), to: antes.uci.slice(2, 4), promotion: antes.uci[4] }).san;
          }
        }
        a.hecho = i / (fens.length - 1);
        if (vista === 'analisis') pintar();
      }
      a.listo = true;
    } catch (e) { a.error = e.message; }
    if (AN === a && vista === 'analisis') pintar();
  }
  function vAnalisis() {
    const lista = el('div', { class: 'aj-lista' }, H.map(x => el('button', { type: 'button', class: AN && AN.x.id === x.id ? 'on' : '', onclick: () => analizarPartida(x) },
      x.resultado + ' · nivel ' + (x.nivel + 1), el('small', null, new Date(x.fecha).toLocaleString('es-GT', { dateStyle: 'medium', timeStyle: 'short' }) + ' · ' + Math.ceil(x.jugadas.length / 2) + ' jugadas'))));
    if (!AN) return el('div', { class: 'aj' }, H.length ? el('p', { class: 'muted' }, 'Elige una partida terminada para revisarla.') : el('p', { class: 'muted' }, 'Aquí aparecerán tus partidas cuando termines la primera.'), lista);
    const g = new Chess(); let u = null;
    for (const s of AN.x.jugadas.slice(0, AN.pos)) u = g.move(s);
    const j = AN.pos - 1, ir = n => { AN.pos = Math.max(0, Math.min(AN.x.jugadas.length, n)); pintar(); };
    const mios = Object.keys(AN.marcas).filter(k => AN.marcas[k] && (k % 2 === 0) === (AN.x.color === 'w')).map(k => AN.marcas[k][0]);
    const cuenta = c => mios.filter(m => m === c).length;
    let nota = 'Toca una jugada para verla.';
    if (j >= 0) {
      const mk = AN.marcas[j];
      nota = Voz.san(AN.x.jugadas[j]) + (mk ? ({ g: ' fue un error grave', e: ' fue un error', i: ' fue imprecisa' })[mk[0]] + '. Mejor era ' + Voz.san(AN.mejor[j]) + '.' : AN.mejor[j] ? ' está bien. El motor prefería ' + Voz.san(AN.mejor[j]) + '.' : AN.listo ? ' fue la mejor jugada.' : '');
    }
    return el('div', { class: 'aj-cols' },
      el('div', { class: 'aj' }, tablero(g, { girar: AN.x.color === 'b', ultimo: u }), el('div', { class: 'aj-fila' }, boton('⏮', () => ir(0)), boton('◀ Atrás', () => ir(AN.pos - 1)), boton('Siguiente ▶', () => ir(AN.pos + 1)), boton('⏭', () => ir(1e4))), el('div', { class: 'aj-dice' }, nota)),
      el('div', { class: 'aj' },
        el('div', { class: 'card aj' }, el('b', null, AN.error ? 'No se pudo analizar: ' + AN.error : AN.listo ? 'Tus jugadas: ' + cuenta('g') + ' errores graves (??), ' + cuenta('e') + ' errores (?), ' + cuenta('i') + ' imprecisiones (?!)' : 'Analizando… ' + Math.round(AN.hecho * 100) + ' %'), pgnLista(AN.x.jugadas, ir, AN.marcas)),
        lista));
  }

  /* ---------- aperturas ---------- */
  function vAperturas() {
    const lista = el('div', { class: 'aj-lista' }, D.aperturas.map((a, i) => el('button', { type: 'button', class: AP && AP.i === i ? 'on' : '', onclick: () => { AP = { i, pos: 0 }; pintar(); raiz.scrollIntoView(); } }, a.n + ' · ' + a.c, el('small', null, a.t))));
    if (!AP) return lista;
    const a = D.aperturas[AP.i], g = new Chess(); let u = null;
    for (const s of a.m.slice(0, AP.pos)) u = g.move(s);
    const ir = n => { AP.pos = Math.max(0, Math.min(a.m.length, n)); if (n > 0 && AP.pos === n) { const q = new Chess(); let m; for (const s of a.m.slice(0, n)) m = q.move(s); decir(Voz.decir(m)); } pintar(); };
    return el('div', { class: 'aj-cols' },
      el('div', { class: 'aj' }, tablero(g, { girar: a.c === 'Negras', ultimo: u }),
        el('div', { class: 'aj-fila' }, boton('⏮', () => ir(0)), boton('◀ Atrás', () => ir(AP.pos - 1)), boton('Siguiente ▶', () => ir(AP.pos + 1), 'btn-gold'),
          boton('Seguir jugando desde aquí', () => { if (P.jugadas.length && !P.fin && !confirm('Se descarta la partida actual. ¿Continuar?')) return; nueva({ color: a.c === 'Negras' ? 'b' : 'w', jugadas: a.m.slice(0, AP.pos) }); vista = 'jugar'; aviso('Pon las piezas como en este tablero y activa la voz.'); pintar(); })),
        el('div', { class: 'card' }, el('b', null, a.n), el('p', { class: 'muted' }, a.t), pgnLista(a.m, ir))),
      lista);
  }

  /* ---------- acertijos ---------- */
  function abrirAcertijo(i) {
    const L = window.FaroAjedrezPuzzles; i = (i + L.length) % L.length;
    AC = { i, g: new Chess(L[i].fen), paso: 0, msg: '', u: null, listo: false, pista: false }; sel = null; poner('acertijo', i); pintar();
  }
  function intentar(s) {
    if (AC.listo || AC.espera) return;
    const m = tocarEn(AC.g, s); if (!m) return pintar();
    const Z = window.FaroAjedrezPuzzles[AC.i];
    const q = new Chess(AC.g.fen()); q.move(m.san);
    if (m.lan !== Z.sol[AC.paso] && !q.isCheckmate()) { AC.msg = 'Esa no. Intenta otra.'; return pintar(); }
    AC.u = AC.g.move(m.san); AC.paso++; AC.pista = false;
    if (AC.g.isCheckmate()) { AC.listo = true; AC.msg = '¡Jaque mate! Resuelto.'; const r = leer('resueltos', []); if (!r.includes(AC.i)) poner('resueltos', r.concat(AC.i)); return pintar(); }
    AC.msg = 'Bien. Sigue.'; AC.espera = true; pintar();
    const a = AC;
    setTimeout(() => { const u = Z.sol[a.paso]; a.u = a.g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); a.paso++; a.espera = false; if (AC === a && vista === 'acertijos') pintar(); }, 600);
  }
  function vAcertijos() {
    const L = window.FaroAjedrezPuzzles;
    if (!AC) { const i = leer('acertijo', 0) % L.length; AC = { i, g: new Chess(L[i].fen), paso: 0, msg: '', u: null }; }
    const Z = L[AC.i], mueven = Z.fen.split(' ')[1], r = leer('resueltos', []);
    return el('div', { class: 'aj-cols' },
      el('div', { class: 'aj' }, tablero(AC.g, { girar: mueven === 'b', sel, ultimo: AC.u, tocar: intentar }), el('div', { class: 'aj-dice' }, AC.msg || 'Juegan las ' + (mueven === 'w' ? 'blancas' : 'negras') + ': mate en ' + Z.m + '.')),
      el('div', { class: 'card aj' }, el('b', null, 'Acertijo ' + (AC.i + 1) + ' de ' + L.length + ' · mate en ' + Z.m), el('span', { class: 'muted' }, 'Resueltos: ' + r.length + (r.includes(AC.i) ? ' · este ya lo resolviste' : '')),
        el('div', { class: 'aj-fila' }, boton('◀ Anterior', () => abrirAcertijo(AC.i - 1)), boton('Siguiente ▶', () => abrirAcertijo(AC.i + 1), 'btn-gold'), boton('Reiniciar', () => abrirAcertijo(AC.i)),
          boton('Pista', () => { if (AC.listo || AC.espera) return; sel = Z.sol[AC.paso].slice(0, 2); AC.msg = 'Mueve la pieza marcada.'; pintar(); }))));
  }

  function pintar() {
    if (!raiz) return;
    const vistas = [['jugar', 'Jugar'], ['analisis', 'Análisis'], ['aperturas', 'Aperturas'], ['acertijos', 'Acertijos']];
    const top = el('div', { class: 'seg' }, vistas.map(([v, n]) => el('button', { type: 'button', 'aria-pressed': String(vista === v), onclick: () => { if (vista === 'jugar' && v !== 'jugar') salir(); vista = v; sel = null; pintar(); } }, n)));
    const cuerpo = vista === 'jugar' ? vJugar() : vista === 'analisis' ? vAnalisis() : vista === 'aperturas' ? vAperturas() : vAcertijos();
    const y = window.scrollY;
    raiz.replaceChildren(el('div', { class: 'aj' }, el('div', null, top), cuerpo));
    window.scrollTo(0, y);
  }
  /* al salir de la pestaña: se apaga el micrófono y se pausa el reloj */
  function salir() {
    micro = false; hablando = false; if (rec) try { rec.abort(); } catch (e) {}
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (candado) candado.release().catch(() => {});
    if (P && !P.pausa) correr(false);
    if (pensando) { turnoId++; pensando = false; }
  }
  const visible = () => raiz && raiz.getClientRects().length > 0;
  let ticks = 0;
  setInterval(() => {
    if (!P) return;
    if (!visible()) { if (micro || !P.pausa) salir(); return; }
    if (P.pausa || P.fin || !marca || !TIEMPOS[P.tiempo][1]) return;
    descontar();
    for (const b of raiz.querySelectorAll('[data-reloj]')) b.textContent = mmss(P.rel[b.dataset.reloj]);
    const c = juego.turn();
    if (P.rel[c] <= 0) terminar(c === P.color ? 'Se te acabó el tiempo.' : 'Se me acabó el tiempo. Ganaste.', c === P.color ? 'Perdiste' : 'Ganaste');
    else if (++ticks % 20 === 0) guardar();
  }, 250);
  document.addEventListener('visibilitychange', () => { if (!P) return; if (document.hidden) { salir(); pintar(); } });
  window.addEventListener('pagehide', () => { if (P) salir(); });

  async function iniciar(cont, c) {
    ctx = c; raiz = cont;
    if (!document.getElementById('aj-css')) document.head.append(el('style', { id: 'aj-css' }, css));
    if (!cargando || !Chess) cont.replaceChildren(el('p', { class: 'muted' }, 'Cargando el ajedrez…'));
    try { await cargar(); } catch (e) { return cont.replaceChildren(el('p', { class: 'muted' }, 'No se pudo cargar el ajedrez. Revisa tu conexión y vuelve a abrir la pestaña.')); }
    if (!P) {
      const g = leer('partida', null);
      try { if (!g) throw 0; P = g; P.pausa = true; reconstruir(); if (!P.fin && P.jugadas.length) avisoTxt = 'Partida guardada. Activa la voz o toca “Continuar”.'; }
      catch (e) { P = null; nueva(); }
    }
    pintar();
    window.FaroMotor.arrancar().catch(() => { if (ctx.toast) ctx.toast('No se pudo cargar el motor de ajedrez'); });
  }
  window.FaroAjedrez = { iniciar };
})();
