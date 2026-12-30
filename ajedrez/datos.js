/* Faro Workspace · Ajedrez · niveles, estilos y aperturas. */
window.FaroAjedrezDatos = {
  /* d = profundidad, n = jugadas que considera, v = cuánto puede alejarse de la mejor (centipeones), azar = jugadas al azar */
  niveles: [
    { n: 'Principiante', d: 1, mp: 12, v: 500, azar: .25 }, { n: 'Muy fácil', d: 2, mp: 10, v: 320, azar: .12 },
    { n: 'Fácil', d: 3, mp: 8, v: 220, azar: .05 }, { n: 'Intermedio', d: 5, mp: 6, v: 130, azar: 0 },
    { n: 'Club', d: 7, mp: 5, v: 80, azar: 0 }, { n: 'Avanzado', d: 10, mp: 4, v: 45, azar: 0 },
    { n: 'Experto', d: 13, mp: 3, v: 25, azar: 0 }, { n: 'Máximo', d: 17, mp: 1, v: 0, azar: 0 }
  ],
  /* ag = gusto por capturas, jaques y avanzar hacia tu rey (0 a 1) · so = gusto por la solidez y los cambios */
  estilos: [
    { id: 'motor', n: 'Equilibrado', ag: 0, so: 0, t: 'Sin preferencias.' },
    { id: 'tal', n: 'Tal', ag: 1, so: 0, t: 'Muy agresivo: ataca y arriesga material.' },
    { id: 'kasparov', n: 'Kasparov', ag: .8, so: 0, t: 'Iniciativa constante y presión.' },
    { id: 'fischer', n: 'Fischer', ag: .55, so: .1, t: 'Directo y preciso.' },
    { id: 'carlsen', n: 'Carlsen', ag: .25, so: .4, t: 'Paciente: aprieta poco a poco.' },
    { id: 'capablanca', n: 'Capablanca', ag: .1, so: .7, t: 'Simple: cambia piezas y gana finales.' },
    { id: 'karpov', n: 'Karpov', ag: .05, so: .85, t: 'Posicional: limita tus piezas.' },
    { id: 'petrosian', n: 'Petrosian', ag: 0, so: 1, t: 'Muy defensivo y prudente.' }
  ],
  aperturas: [
    ['Italiana', 'Blancas', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6', 'Desarrolla rápido y apunta a f7.'],
    ['Ruy López (Española)', 'Blancas', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7', 'Presiona el caballo que defiende e5.'],
    ['Escocesa', 'Blancas', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6', 'Abre el centro pronto.'],
    ['Cuatro caballos', 'Blancas', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O', 'Sólida y fácil de aprender.'],
    ['Gambito de dama', 'Blancas', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O', 'Ofrece el peón c para ganar el centro.'],
    ['Sistema Londres', 'Blancas', 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6', 'El mismo esquema contra casi todo.'],
    ['Inglesa', 'Blancas', 'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5', 'Controla el centro desde el flanco.'],
    ['Defensa Siciliana', 'Negras', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'Contraataque contra 1. e4 (variante Najdorf).'],
    ['Defensa Francesa', 'Negras', 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5', 'Cede espacio y golpea el centro.'],
    ['Caro-Kann', 'Negras', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6', 'Muy firme contra 1. e4.'],
    ['Escandinava', 'Negras', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6', 'Rompe el centro en la primera jugada.'],
    ['India de rey', 'Negras', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O', 'Deja el centro y luego lo ataca.'],
    ['Eslava', 'Negras', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5', 'Defensa firme contra el gambito de dama.'],
    ['Nimzo-India', 'Negras', 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5', 'Clava el caballo y disputa e4.']
  ].map(a => ({ n: a[0], c: a[1], m: a[2].split(' '), t: a[3] }))
};
