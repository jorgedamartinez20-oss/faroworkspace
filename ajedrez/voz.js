/* Faro Workspace · Ajedrez · entiende jugadas dichas en español y las redacta para leerlas en voz alta. */
(function (g) {
  'use strict';
  const PIEZA = { peon: 'p', caballo: 'n', alfil: 'b', torre: 'r', dama: 'q', reina: 'q', rey: 'k' };
  const NOMBRE = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
  const LETRA = { a: 'a', b: 'b', c: 'c', d: 'd', e: 'e', f: 'efe', g: 'ge', h: 'hache' };
  const NUM = { uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8 };
  const limpiar = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\b(uno|una|dos|tres|cuatro|cinco|seis|siete|ocho)\b/g, m => NUM[m])
    .replace(/\b(be|ve|uve)\s*(?=[1-8]\b)/g, 'b').replace(/\b(ce|se|si)\s*(?=[1-8]\b)/g, 'c').replace(/\bde\s*(?=[1-8]\b)/g, 'd')
    .replace(/\b(efe|ef)\s*(?=[1-8]\b)/g, 'f').replace(/\b(ge|je)\s*(?=[1-8]\b)/g, 'g').replace(/\b(hache|ache)\s*(?=[1-8]\b)/g, 'h')
    .replace(/\bah\s*(?=[1-8]\b)/g, 'a').replace(/\s+/g, ' ').trim();

  /* devuelve {cmd} | {jugadas:[...]} (0 = no legal, 1 = clara, varias = ambigua) | null */
  function entender(texto, juego) {
    const t = limpiar(texto);
    if (!t) return null;
    if (/\b(repite|repetir|repiteme|que jugaste|cual fue)\b/.test(t)) return { cmd: 'repetir' };
    if (/\b(deshacer|deshaz|regresa|retrocede)\b/.test(t)) return { cmd: 'deshacer' };
    if (/\b(posiciones|donde estan|mis piezas|tus piezas)\b/.test(t)) return { cmd: 'posiciones' };
    if (/\b(cuanto tiempo|reloj|tiempo)\b/.test(t)) return { cmd: 'tiempo' };
    if (/\b(pausa|pausar)\b/.test(t)) return { cmd: 'pausa' };
    if (/\b(continuar|continua|seguimos|reanudar)\b/.test(t)) return { cmd: 'seguir' };
    if (/\b(me rindo|rendirme|abandono)\b/.test(t)) return { cmd: 'rendirse' };
    const legales = juego.moves({ verbose: true });
    if (/enroque|enrocar|enroco/.test(t)) {
      const largo = /largo|dama/.test(t), corto = /corto|rey/.test(t);
      return { jugadas: legales.filter(m => largo ? m.flags.includes('q') : corto ? m.flags.includes('k') : /[kq]/.test(m.flags)) };
    }
    const casillas = [...t.matchAll(/([a-h])\s?([1-8])(?![0-9])/g)].map(m => m[1] + m[2]);
    const piezas = [...t.matchAll(/\b(peon|caballo|alfil|torre|dama|reina|rey)\b/g)].map(m => PIEZA[m[1]]);
    const captura = /\b(captur\w*|toma|come|por|x)\b/.test(t);
    if (!casillas.length && !(captura && piezas.length)) return null;
    let c = legales;
    const corona = casillas.length > 0 && /[18]$/.test(casillas[casillas.length - 1]) && (/\b(corona\w*|cambio|promueve|promocion)\b/.test(t) || (piezas.length > 1 && piezas[0] === 'p'));
    let pieza = piezas[0];
    if (corona && casillas.length) { c = c.filter(m => m.piece === 'p'); pieza = null; const p = piezas.filter(x => x !== 'p' && x !== 'k').pop(); c = c.filter(m => !m.promotion || m.promotion === (p || 'q')); }
    else c = c.filter(m => !m.promotion || m.promotion === 'q');
    if (casillas.length >= 2) c = c.filter(m => m.from === casillas[0] && m.to === casillas[casillas.length - 1]);
    else {
      if (pieza) c = c.filter(m => m.piece === pieza);
      if (casillas.length) {
        c = c.filter(m => m.to === casillas[0]);
        if (!pieza) { const peones = c.filter(m => m.piece === 'p'); if (peones.length) c = peones; }
      } else if (captura) { c = c.filter(m => m.captured); if (piezas[1]) c = c.filter(m => m.captured === piezas[1]); }
    }
    if (captura && c.some(m => m.captured)) c = c.filter(m => m.captured);
    return { jugadas: c };
  }
  const casilla = s => LETRA[s[0]] + ' ' + s[1];
  function decir(m) {
    let t;
    if (m.flags.includes('k')) t = 'enroque corto';
    else if (m.flags.includes('q')) t = 'enroque largo';
    else t = NOMBRE[m.piece] + ' de ' + casilla(m.from) + (m.captured ? ' captura ' + NOMBRE[m.captured] + ' en ' : ' a ') + casilla(m.to);
    if (m.promotion) t += ', corona ' + NOMBRE[m.promotion];
    if (/#/.test(m.san)) t += ', jaque mate'; else if (/\+/.test(m.san)) t += ', jaque';
    return t;
  }
  /* notación en español para mostrar: R rey, D dama, T torre, A alfil, C caballo */
  const san = s => s.replace(/[KQRBN]/g, x => ({ K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' })[x]);
  g.FaroAjedrezVoz = { entender, decir, casilla, san, NOMBRE };
})(typeof window !== 'undefined' ? window : globalThis);
