/* Faro Workspace · Ajedrez · habla con Stockfish (motor.js, en un Worker) y elige la jugada según nivel y estilo. */
(function () {
  'use strict';
  let w = null, listo = null, oyente = null, cola = Promise.resolve();
  function arrancar() {
    if (listo) return listo;
    listo = new Promise((ok, mal) => {
      const t = setTimeout(() => fallo(new Error('El motor no respondió')), 45000);
      function fallo(e) { clearTimeout(t); if (w) w.terminate(); w = null; listo = null; mal(e); }
      try { w = new Worker('ajedrez/motor.js'); } catch (e) { return fallo(e); }
      w.onerror = () => fallo(new Error('No se pudo cargar el motor'));
      w.onmessage = e => { const l = String(e.data); if (l === 'uciok') { clearTimeout(t); ok(); } else if (oyente) oyente(l); };
      w.postMessage('uci');
    });
    return listo;
  }
  /* analiza una posición; devuelve las líneas ordenadas [{uci, cp}] desde el punto de vista de quien mueve */
  function analizar(fen, depth, multipv) {
    const tarea = cola.then(arrancar).then(() => new Promise((ok, mal) => {
      const lineas = [];
      const t = setTimeout(() => { oyente = null; w.terminate(); w = null; listo = null; mal(new Error('El motor tardó demasiado')); }, 60000);
      oyente = l => {
        const m = l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (\S+)/);
        if (m) lineas[m[1] - 1] = { uci: m[4], cp: m[2] === 'mate' ? (+m[3] > 0 ? 10000 - +m[3] : -10000 - +m[3]) : +m[3] };
        else if (l.startsWith('bestmove')) { clearTimeout(t); oyente = null; ok(lineas.filter(Boolean)); }
      };
      w.postMessage('setoption name MultiPV value ' + multipv);
      w.postMessage('position fen ' + fen);
      w.postMessage('go depth ' + depth + ' movetime 6000');
    }));
    cola = tarea.catch(() => {});
    return tarea;
  }
  const aObj = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  const dist = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(+a[1] - +b[1]));
  async function elegir(Chess, fen, nivel, estilo) {
    const juego = new Chess(fen), legales = juego.moves({ verbose: true });
    if (Math.random() < nivel.azar) return aObj(legales[Math.random() * legales.length | 0].lan);
    const conEstilo = estilo.ag || estilo.so;
    const lineas = await analizar(fen, nivel.d, conEstilo ? Math.max(nivel.mp, 5) : nivel.mp);
    if (!lineas.length) return aObj(legales[0].lan);
    const mejor = lineas[0].cp;
    if (mejor > 9000 && nivel.d >= 3) return aObj(lineas[0].uci);
    const ventana = nivel.v + (estilo.ag * 70 + estilo.so * 25) * (nivel.d < 17 ? 1 : .6);
    const reyRival = (juego.board().flat().find(p => p && p.type === 'k' && p.color !== juego.turn()) || {}).square;
    const puntos = l => {
      const m = legales.find(x => x.lan === l.uci); if (!m) return -1e9;
      let p = l.cp - mejor + (Math.random() - .5) * nivel.v;
      if (conEstilo) {
        const jaque = /[+#]/.test(m.san), acerca = reyRival ? dist(m.from, reyRival) - dist(m.to, reyRival) : 0;
        p += estilo.ag * ((m.captured ? 25 : 0) + (jaque ? 45 : 0) + acerca * 18);
        p += estilo.so * ((m.captured && m.captured === m.piece ? 35 : 0) + (/[kq]/.test(m.flags) ? 45 : 0) - (acerca > 1 ? 20 : 0) - (m.piece === 'p' && !m.captured ? 8 : 0));
      }
      return p;
    };
    const cand = lineas.filter(l => l.cp >= mejor - ventana).map(l => [puntos(l), l]).sort((a, b) => b[0] - a[0]);
    return aObj((cand[0] ? cand[0][1] : lineas[0]).uci);
  }
  window.FaroMotor = { arrancar, analizar, elegir };
})();
