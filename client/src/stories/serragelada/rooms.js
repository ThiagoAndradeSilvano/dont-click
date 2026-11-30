// ============================================================================
// Livro III — os cômodos do Hotel Serra Gelada (geometria low-poly + câmera fixa de cada um)
// Coordenadas em metros: x pra direita (leste), z pra "baixo" (sul, lado da câmera), y pra cima.
// A parede NORTE é z = 0. A câmera fica num canto alto, olhando a parede do fundo e uma lateral.
// ============================================================================
import { addQuad, addBox } from './ps1.js';

const AMBER = [1.3, 0.95, 0.5];
const COLD = [0.42, 0.55, 0.75];
const DIM = [0.13, 0.14, 0.17];

// paredes com lambri embaixo e papel em cima
function shell(S, T, r) {
  const { w, d, h } = r;
  const low = r.wainscot ?? 1.0;
  const wl = T[r.wallLow || 'lambri']; const wu = T[r.wall || 'papel'];
  addQuad(S, [0, 0, 0], [w, 0, 0], [w, 0, d], [0, 0, d], T[r.floor || 'taco'], { rep: r.floorRep || 1.2 });
  addQuad(S, [0, h, d], [w, h, d], [w, h, 0], [0, h, 0], T[r.ceil || 'teto'], { rep: 1.6 });
  const wall = (a, b, y0, y1, tx, rep) => addQuad(S, [a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], tx, { rep });
  let sides = [[[0, 0], [w, 0]], [[w, 0], [w, d]], [[0, d], [0, 0]], [[w, d], [0, d]]];
  if (r.eHole) {
    // vão aberto na parede leste (de z0 a z1, até a altura hh)
    const [z0, z1, hh] = r.eHole;
    sides = sides.filter((s) => !(s[0][0] === w && s[1][0] === w));
    sides.push([[w, 0], [w, z0]], [[w, z1], [w, d]]);
    addQuad(S, [w, h, z0], [w, h, z1], [w, hh, z1], [w, hh, z0], wu, { rep: 1.1 });
  }
  for (const [a, b] of sides) {
    if (low > 0) { wall(a, b, 0, low, wl, 1.2); wall(a, b, low, h, wu, 1.1); }
    else wall(a, b, 0, h, wu, 1.1);
  }
}
// porta numa parede: 'N' (z=0, de x0 a x1), 'E' (x=w, de z0 a z1), 'W' (x=0)
function door(S, T, r, side, a0, a1, opts = {}) {
  const hd = opts.h ?? 2.15; const tx = T[opts.tex || 'porta']; const e = 0.02;
  if (side === 'N') addQuad(S, [a0, hd, e], [a1, hd, e], [a1, 0, e], [a0, 0, e], tx, { stretch: true, sub: [1, 2] });
  if (side === 'E') addQuad(S, [r.w - e, hd, a0], [r.w - e, hd, a1], [r.w - e, 0, a1], [r.w - e, 0, a0], tx, { stretch: true, sub: [1, 2] });
  if (side === 'W') addQuad(S, [e, hd, a1], [e, hd, a0], [e, 0, a0], [e, 0, a1], tx, { stretch: true, sub: [1, 2] });
  // batente
  const fr = T.madeira; const t = 0.08;
  if (side === 'N') { addBox(S, [a0 - t, 0, 0], [a0, hd + t, 0.06], fr); addBox(S, [a1, 0, 0], [a1 + t, hd + t, 0.06], fr); addBox(S, [a0 - t, hd, 0], [a1 + t, hd + t, 0.06], fr); }
  if (side === 'E') { addBox(S, [r.w - 0.06, 0, a0 - t], [r.w, hd + t, a0], fr); addBox(S, [r.w - 0.06, 0, a1], [r.w, hd + t, a1 + t], fr); addBox(S, [r.w - 0.06, hd, a0 - t], [r.w, hd + t, a1 + t], fr); }
  if (side === 'W') { addBox(S, [0, 0, a0 - t], [0.06, hd + t, a0], fr); addBox(S, [0, 0, a1], [0.06, hd + t, a1 + t], fr); addBox(S, [0, hd, a0 - t], [0.06, hd + t, a1 + t], fr); }
}
// quadro/placa numa parede (textura esticada)
function panel(S, T, r, side, a0, a1, y0, y1, tx, opts = {}) {
  const e = opts.e ?? 0.03; const o = { stretch: true, sub: [1, 1], emissive: opts.emissive };
  const t = typeof tx === 'string' ? T[tx] : tx;
  if (side === 'N') addQuad(S, [a0, y1, e], [a1, y1, e], [a1, y0, e], [a0, y0, e], t, o);
  if (side === 'E') addQuad(S, [r.w - e, y1, a0], [r.w - e, y1, a1], [r.w - e, y0, a1], [r.w - e, y0, a0], t, o);
  if (side === 'W') addQuad(S, [e, y1, a1], [e, y1, a0], [e, y0, a0], [e, y0, a1], t, o);
}
function table(S, T, x0, z0, x1, z1, hgt = 0.76, tx = 'madeira') {
  addBox(S, [x0, hgt - 0.06, z0], [x1, hgt, z1], T[tx]);
  const l = 0.06;
  for (const [x, z] of [[x0, z0], [x1 - l, z0], [x0, z1 - l], [x1 - l, z1 - l]]) addBox(S, [x, 0, z], [x + l, hgt - 0.06, z + l], T[tx]);
}
function typewriter(S, T, x, y, z) {
  addBox(S, [x - 0.22, y, z - 0.16], [x + 0.22, y + 0.12, z + 0.16], T.metalEscuro);
  addBox(S, [x - 0.26, y + 0.12, z - 0.12], [x + 0.26, y + 0.2, z - 0.02], T.metalEscuro);
  addQuad(S, [x - 0.15, y + 0.4, z - 0.08], [x + 0.15, y + 0.4, z - 0.08], [x + 0.15, y + 0.16, z - 0.06], [x - 0.15, y + 0.16, z - 0.06], T.lencol, { stretch: true, sub: [1, 1] });
}
function phone(S, T, r, side, a, y = 1.35) {
  const e = 0.06;
  if (side === 'N') addBox(S, [a - 0.1, y - 0.14, 0], [a + 0.1, y + 0.14, e], T.preto);
  if (side === 'E') addBox(S, [r.w - e, y - 0.14, a - 0.1], [r.w, y + 0.14, a + 0.1], T.preto);
}
function chair(S, T, x, z, tx = 'veludo') {
  addBox(S, [x - 0.3, 0, z - 0.3], [x + 0.3, 0.42, z + 0.3], T[tx]);
  addBox(S, [x - 0.3, 0.42, z - 0.3], [x + 0.3, 0.95, z - 0.18], T[tx]);
}
function lamp(S, T, x, y, z) { addBox(S, [x - 0.12, y - 0.1, z - 0.12], [x + 0.12, y + 0.06, z + 0.12], T.latao, { emissive: 1.4 }); }

// ------------------------------------------------------------------ os cômodos
export const ROOMS = {
  lobby: {
    name: 'Recepção',
    w: 12, d: 9, h: 3.4, floor: 'taco', sound: 'taco',
    cam: { pos: [0.9, 3.15, 8.6], look: [7.2, -0.9, 2.4], fov: 62 },
    ambient: [0.232, 0.232, 0.275],
    lights: [{ p: [6.6, 2.6, 2.2], c: AMBER, r: 7, i: 1.1, flick: true }, { p: [3.2, 3.0, 5.4], c: AMBER, r: 6, i: 0.8, flick: true }, { p: [0.3, 2.2, 5], c: COLD, r: 6, i: 0.7 }, { p: [10.6, 2.8, 2.6], c: AMBER, r: 5, i: 0.8, flick: true }],
    build(S, T, r) {
      shell(S, T, r);
      door(S, T, r, 'N', 0.7, 2.3, { h: 2.5 });
      panel(S, T, r, 'N', 2.8, 4.4, 1.3, 2.45, 'foto');
      panel(S, T, r, 'N', 5.7, 7.6, 1.35, 2.3, 'chaves');
      addBox(S, [5.0, 0, 0.9], [8.2, 1.05, 1.7], T.lambri, { topTex: T.madeira });
      addBox(S, [7.2, 1.05, 1.1], [7.6, 1.11, 1.45], T.lencol); // livro de hóspedes
      addBox(S, [6.2, 1.05, 1.05], [6.65, 1.13, 1.45], T.madeira); // pasta
      addBox(S, [5.45, 1.05, 1.15], [5.75, 1.17, 1.4], T.preto); // telefone
      addBox(S, [7.85, 1.05, 1.2], [7.97, 1.15, 1.32], T.latao); // sininho
      door(S, T, r, 'N', 9.0, 9.9, { h: 2.0 });
      // escada pro 2º andar, encostada na parede leste
      for (let i = 0; i < 9; i++) addBox(S, [10.4, 0, 0.3 + i * 0.45], [12, 1.8 - i * 0.2, 0.75 + i * 0.45], T.madeira, { topTex: T.carpete });
      addBox(S, [10.3, 0, 4.3], [10.4, 1.1, 4.4], T.madeira);
      door(S, T, r, 'E', 6.2, 7.4);
      table(S, T, 3.0, 4.0, 4.2, 4.8);
      typewriter(S, T, 3.6, 0.76, 4.4);
      chair(S, T, 1.0, 4.8); chair(S, T, 1.0, 6.4);
      lamp(S, T, 6.6, 3.2, 2.2); lamp(S, T, 3.2, 3.2, 5.4);
    },
    blockers: [[5.0, 0.9, 8.2, 1.7], [10.35, 0, 12, 4.3], [3.0, 4.0, 4.2, 4.8], [0.65, 4.45, 1.35, 5.15], [0.65, 6.05, 1.35, 6.75]],
    exits: [
      { rect: [0.7, 0, 2.3, 0.55], to: 'salao', spawn: [11.5, 1.1], lock: 'loide_xingado' },
      { rect: [9.0, 0, 9.9, 0.55], to: 'porao', spawn: [0.9, 1.1], lock: 'sem_chave_porao' },
      { rect: [10.4, 4.3, 12, 4.95], to: 'corredor', spawn: [2.0, 1.0] },
      { rect: [11.45, 6.2, 12, 7.4], to: 'bar', spawn: [0.75, 1.2], lock: 'loide_xingado' },
    ],
    spots: [
      { id: 'maquina1', p: [3.6, 5.2], label: 'Máquina de escrever' },
      { id: 'telefone_lobby', p: [5.6, 2.1], label: 'Telefone' },
      { id: 'livro', p: [7.4, 2.1], label: 'Livro de hóspedes' },
      { id: 'pasta', p: [6.4, 2.1], label: 'Pasta do caseiro', once: true },
      { id: 'foto', p: [3.6, 0.85], label: 'Foto na parede' },
      { id: 'chaves', p: [6.6, 2.1], label: 'Quadro de chaves' },
      { id: 'fita_lobby_a', p: [4.4, 5.2], label: 'Fita de máquina', item: 'fita' },
      { id: 'fita_lobby_b', p: [1.8, 5.6], label: 'Fita de máquina', item: 'fita' },
    ],
    phone: [5.6, 1.15, 1.3],
    spawn: [6.2, 6.6],
  },

  bar: {
    name: 'Bar',
    w: 8, d: 7, h: 3.2, floor: 'taco', sound: 'taco',
    cam: { pos: [0.4, 2.95, 6.7], look: [5.0, -0.6, 1.9], fov: 64 },
    ambient: [0.203, 0.174, 0.189],
    lights: [{ p: [4, 2.6, 1.2], c: AMBER, r: 6, i: 1.0, flick: true }, { p: [6.5, 2.4, 4.5], c: AMBER, r: 4, i: 0.5, flick: true }],
    build(S, T, r) {
      shell(S, T, r);
      door(S, T, r, 'N', 0.25, 1.15);
      panel(S, T, r, 'N', 1.8, 6.2, 1.25, 2.4, 'espelho');
      for (const y of [1.4, 1.9]) addBox(S, [1.8, y, 0], [6.2, y + 0.04, 0.3], T.vidroFrio);
      addBox(S, [1.5, 0, 1.0], [6.5, 1.1, 1.75], T.lambri, { topTex: T.madeira });
      for (const x of [2.4, 3.8, 5.2]) { addBox(S, [x - 0.18, 0, 2.05], [x + 0.18, 0.72, 2.41], T.metal, { topTex: T.veludo }); }
      phone(S, T, r, 'E', 2.0);
      door(S, T, r, 'E', 4.2, 5.2, { tex: 'portaFria' });
      lamp(S, T, 4, 3.0, 1.2);
    },
    blockers: [[1.5, 0.95, 6.5, 1.8], [2.2, 1.85, 5.4, 2.6]],
    exits: [
      { rect: [0.25, 0, 1.15, 0.55], to: 'lobby', spawn: [11.1, 6.8], lock: 'loide_xingado' },
      { rect: [7.45, 4.2, 8, 5.2], to: 'labirinto', lock: 'fundos_bar' },
    ],
    spots: [
      { id: 'loide', p: [4.0, 2.2], label: 'Seu Lóide' },
      { id: 'telefone_bar', p: [7.3, 2.0], label: 'Telefone' },
      { id: 'fita_bar', p: [6.9, 1.4], label: 'Fita de máquina', item: 'fita' },
      { id: 'esconder_bar', p: [6.9, 0.6], label: 'Esconder atrás do balcão', hide: [6.9, 0.55] },
      { id: 'portao_bar', p: [7.3, 4.7], label: 'Portão dos fundos' },
    ],
    phone: [7.95, 1.35, 2.0],
    npc: { id: 'loide', p: [4.0, 0.55], yaw: 0 },
  },

  bingo: {
    name: 'Sala do Bingo',
    w: 7, d: 6, h: 3.0, floor: 'taco', sound: 'taco',
    cam: { pos: [0.7, 2.8, 5.6], look: [4.4, -0.7, 1.6], fov: 62 },
    ambient: [0.217, 0.217, 0.232],
    lights: [{ p: [3.5, 2.5, 2.5], c: AMBER, r: 5.5, i: 1.0, flick: true }],
    build(S, T, r) {
      shell(S, T, r);
      door(S, T, r, 'N', 0.3, 1.2);
      panel(S, T, r, 'N', 2.0, 5.0, 1.2, 2.4, 'bingo');
      table(S, T, 2.6, 2.0, 4.6, 3.1);
      addBox(S, [3.4, 0.76, 2.35], [3.8, 1.12, 2.75], T.latao); // globo do bingo
      for (const [x, z] of [[2.3, 2.55], [4.9, 2.55], [3.6, 3.5]]) chair(S, T, x, z, 'madeira');
      table(S, T, 6.0, 1.0, 6.9, 2.0);
      typewriter(S, T, 6.45, 0.76, 1.5);
      lamp(S, T, 3.5, 2.85, 2.5);
    },
    blockers: [[2.55, 1.95, 4.65, 3.15], [6.0, 1.0, 7, 2.0], [2.0, 2.25, 2.6, 2.85], [4.6, 2.25, 5.2, 2.85], [3.3, 3.2, 3.9, 3.8]],
    exits: [{ rect: [0.3, 0, 1.2, 0.55], to: 'salao', spawn: [13.1, 2.4] }],
    spots: [
      { id: 'tias', p: [3.6, 1.6], label: 'As tias' },
      { id: 'maquina2', p: [5.6, 1.5], label: 'Máquina de escrever' },
      { id: 'fita_bingo', p: [6.4, 2.6], label: 'Fita de máquina', item: 'fita' },
    ],
    npc: { id: 'tias', p: [2.3, 2.55], yaw: Math.PI / 2 },
  },

  salao: {
    name: 'Salão de Baile',
    w: 14, d: 10, h: 4.2, floor: 'taco', sound: 'taco', floorRep: 1.6,
    cam: { pos: [1.0, 3.7, 9.5], look: [8.0, -0.8, 3.0], fov: 62 },
    ambient: [0.145, 0.16, 0.203],
    lights: [{ p: [0.3, 2.6, 6], c: COLD, r: 9, i: 0.9 }, { p: [7, 3.5, 8], c: COLD, r: 8, i: 0.5 }],
    litLights: [{ p: [4.5, 3.4, 4.5], c: AMBER, r: 9, i: 1.2, flick: true }, { p: [9.5, 3.4, 4.5], c: AMBER, r: 9, i: 1.2, flick: true }],
    build(S, T, r, flags) {
      shell(S, T, { ...r, wainscot: 1.2 });
      for (const [a, b] of [[0.5, 3.6]]) addQuad(S, [a, 3.9, 0.12], [b, 3.9, 0.12], [b, 0, 0.12], [a, 0, 0.12], T.cortina, { rep: 1 });
      addBox(S, [5, 0, 0], [9, 0.5, 1.6], T.madeira);
      for (const x of [5.8, 7.0, 8.2]) chair(S, T, x, 0.9, 'madeira');
      door(S, T, r, 'N', 10.6, 12.4, { h: 2.6 });
      door(S, T, r, 'E', 1.8, 3.0);
      door(S, T, r, 'E', 6.2, 7.4);
      const lit = flags?.baile;
      for (const x of [4.5, 9.5]) {
        addBox(S, [x - 0.04, 3.6, 4.46], [x + 0.04, 4.2, 4.54], T.metal);
        addBox(S, [x - 0.5, 3.3, 4.0], [x + 0.5, 3.6, 5.0], T.latao, { emissive: lit ? 1.6 : 0 });
      }
      if (lit) for (let i = 0; i < 7; i++) addQuad(S, [1 + i * 2, 4.1, 0.1], [2 + i * 2, 3.6, 0.1 + i * 1.3], [2.05 + i * 2, 3.55, 0.15 + i * 1.3], [1.05 + i * 2, 4.05, 0.15], T.latao, { stretch: true, sub: [1, 1], emissive: 0.8 });
    },
    blockers: [[5, 0, 9, 1.6]],
    exits: [
      { rect: [10.6, 0, 12.4, 0.55], to: 'lobby', spawn: [1.5, 1.0], lock: 'loide_xingado' },
      { rect: [13.45, 1.8, 14, 3.0], to: 'bingo', spawn: [0.75, 1.15], lock: 'tias_xingadas' },
      { rect: [13.45, 6.2, 14, 7.4], to: 'cozinha', spawn: [0.75, 1.15] },
    ],
    spots: [{ id: 'esconder_cortina', p: [2.0, 0.75], label: 'Esconder na cortina', hide: [2.0, 0.3] }],
  },

  cozinha: {
    name: 'Cozinha',
    w: 9, d: 7, h: 3.0, floor: 'ladrilho', sound: 'ladrilho', wall: 'azulejoBranco', wallLow: 'azulejoBranco', wainscot: 0,
    cam: { pos: [0.7, 2.8, 6.6], look: [5.8, -0.8, 2.0], fov: 62 },
    ambient: [0.217, 0.232, 0.261],
    lights: [{ p: [4.5, 2.8, 3], c: [0.9, 0.95, 1.0], r: 7, i: 0.9, flick: true }],
    build(S, T, r) {
      shell(S, T, r);
      door(S, T, r, 'N', 0.2, 1.2);
      addBox(S, [1.6, 0, 0], [6.2, 0.92, 0.75], T.metal);
      addBox(S, [3.0, 0.92, 0.1], [4.0, 1.0, 0.6], T.metalEscuro);
      addBox(S, [2.4, 0, 3.0], [5.6, 0.92, 3.9], T.metal);
      phone(S, T, r, 'N', 7.4);
      door(S, T, r, 'E', 1.2, 2.6, { tex: 'portaFria', h: 2.3 });
      door(S, T, r, 'E', 4.4, 5.4, { h: 2.0 });
    },
    blockers: [[1.6, 0, 6.2, 0.8], [2.4, 2.95, 5.6, 3.95]],
    exits: [
      { rect: [0.2, 0, 1.2, 0.55], to: 'salao', spawn: [13.1, 6.8] },
      { rect: [8.45, 4.4, 9, 5.4], to: 'porao', spawn: [7.3, 5.7], lock: 'sem_chave_porao' },
    ],
    spots: [
      { id: 'vigia', p: [8.2, 1.9], label: 'Vigia da câmara fria' },
      { id: 'telefone_cozinha', p: [7.4, 0.9], label: 'Telefone' },
    ],
    phone: [7.4, 1.35, 0.05],
    vigia: [8.98, 1.75, 1.9],
  },

  corredor: {
    name: '2º andar',
    w: 4, d: 14, h: 3.0, floor: 'carpete', sound: 'carpete', floorRep: 1.0, eHole: [7.0, 8.2, 2.4],
    cam: { pos: [3.6, 2.5, 7.6], look: [1.0, 0.2, 0.8], fov: 64 },
    cams: [
      { region: [0, 0, 6, 6.4], pos: [3.6, 2.5, 7.6], look: [1.0, 0.2, 0.8], fov: 64 },
      { region: [0, 6.4, 6, 10.2], pos: [0.45, 2.2, 8.6], look: [5.6, 0.9, 6.4], fov: 66 },
      { region: [0, 10.2, 6, 14], pos: [3.4, 2.5, 7.4], look: [1.6, 0.2, 13.6], fov: 64 },
    ],
    ambient: [0.16, 0.145, 0.174],
    lights: [
      { p: [2, 2.7, 3], c: AMBER, r: 5, i: 0.9, flick: true },
      { p: [2, 2.7, 10], c: AMBER, r: 5, i: 0.9, flick: true },
      { p: [5.0, 2.4, 7.6], c: [0.95, 1, 0.9], r: 3.5, i: 1.4, keep: true }, // lâmpada do banheiro (nunca apaga)
    ],
    build(S, T, r) {
      shell(S, T, r);
      door(S, T, r, 'N', 1.4, 2.6);
      door(S, T, r, 'W', 2.0, 3.2);
      door(S, T, r, 'W', 7.0, 8.2); // a porta sem número
      addBox(S, [0, 1.75, 7.45], [0.05, 1.98, 7.75], T.latao); // moldura vazia
      addBox(S, [0.05, 1.79, 7.49], [0.06, 1.94, 7.71], T.preto);
      door(S, T, r, 'W', 10.5, 11.7);
      // banheiro aberto em frente (vão na parede leste) com espelho sobre a pia
      const bx0 = 4; const bx1 = 5.8; const z0 = 7.0; const z1 = 8.2;
      addQuad(S, [bx0, 0.001, z0], [bx1, 0.001, z0], [bx1, 0.001, z1], [bx0, 0.001, z1], T.azulejoVerde, { rep: 0.6 });
      addQuad(S, [bx1, 2.4, z0], [bx1, 2.4, z1], [bx1, 0, z1], [bx1, 0, z0], T.azulejoVerde, { rep: 0.6 });
      addQuad(S, [bx0, 2.4, z0], [bx1, 2.4, z0], [bx1, 0, z0], [bx0, 0, z0], T.azulejoVerde, { rep: 0.6 });
      addQuad(S, [bx1, 2.4, z1], [bx0, 2.4, z1], [bx0, 0, z1], [bx1, 0, z1], T.azulejoVerde, { rep: 0.6 });
      addQuad(S, [bx0, 2.4, z1], [bx1, 2.4, z1], [bx1, 2.4, z0], [bx0, 2.4, z0], T.reboco, { rep: 1 });
      addQuad(S, [bx1 - 0.02, 2.15, z0 + 0.15], [bx1 - 0.02, 2.15, z1 - 0.15], [bx1 - 0.02, 1.15, z1 - 0.15], [bx1 - 0.02, 1.15, z0 + 0.15], T.espelho, { stretch: true, sub: [1, 1] });
      addBox(S, [bx1 - 0.45, 0.75, z0 + 0.3], [bx1, 0.9, z1 - 0.3], T.lencol);
      addBox(S, [bx1 - 0.15, 0, z0 + 0.5], [bx1, 0.75, z1 - 0.5], T.lencol);
      // a parede leste com o vão do banheiro
      phone(S, T, r, 'E', 10.6);
      lamp(S, T, 2, 2.95, 3); lamp(S, T, 2, 2.95, 10);
    },
    blockers: [],
    walk: [[0, 0, 4, 14], [3.7, 7.05, 5.2, 8.15]],
    exits: [
      { rect: [1.4, 0, 2.6, 0.5], to: 'lobby', spawn: [11.1, 5.2] },
      { rect: [0, 2.0, 0.5, 3.2], to: 'quarto', spawn: [2.65, 1.0] },
      { rect: [4.9, 7.05, 5.2, 8.15], to: 'banheiro', spawn: [1.5, 2.3] },
    ],
    spots: [
      { id: 'porta_sem_numero', p: [0.6, 7.6], label: 'Porta' },
      { id: 'porta_trancada', p: [0.6, 11.1], label: 'Porta' },
      { id: 'telefone_corredor', p: [3.4, 10.6], label: 'Telefone' },
      { id: 'fita_corredor', p: [3.2, 12.6], label: 'Fita de máquina', item: 'fita' },
      { id: 'bonecas', p: [2.0, 13.0], label: 'Duas bonecas' },
    ],
    phone: [3.95, 1.35, 10.6],
    mirror: { corners: [[5.78, 2.15, 7.15], [5.78, 2.15, 8.05], [5.78, 1.15, 8.05], [5.78, 1.15, 7.15]] },
  },

  banheiro: {
    name: 'Banheiro',
    w: 3, d: 3, h: 2.6, floor: 'azulejoVerde', sound: 'ladrilho', wall: 'azulejoVerde', wallLow: 'azulejoVerde', wainscot: 0, floorRep: 0.6,
    cam: { pos: [0.35, 2.2, 2.75], look: [2.0, 0.6, 0.6], fov: 66 },
    ambient: [0.232, 0.246, 0.232],
    lights: [{ p: [1.5, 2.4, 1.5], c: [0.95, 1, 0.88], r: 4, i: 1.2, flick: true }],
    build(S, T, r) {
      shell(S, T, r);
      addBox(S, [0.2, 0, 0.1], [2.2, 0.55, 0.85], T.lencol);
      addQuad(S, [0.2, 2.2, 0.9], [2.2, 2.2, 0.9], [2.2, 0.55, 0.9], [0.2, 0.55, 0.9], T.lencol, { rep: 0.5, tint: [0.75, 0.95, 0.85] });
      addQuad(S, [2.98, 1.9, 1.3], [2.98, 1.9, 2.1], [2.98, 1.2, 2.1], [2.98, 1.2, 1.3], T.espelho, { stretch: true, sub: [1, 1] });
      addBox(S, [2.5, 0.75, 1.35], [3, 0.9, 2.05], T.lencol);
      lamp(S, T, 1.5, 2.5, 1.5);
    },
    blockers: [[0.2, 0, 2.2, 0.95], [2.5, 1.3, 3, 2.1]],
    exits: [{ rect: [0.9, 2.6, 2.1, 3], to: 'corredor', spawn: [3.5, 7.6], lock: 'banheiro_trancado' }],
    spots: [
      { id: 'espelho_banheiro', p: [2.3, 1.7], label: 'Espelho' },
      { id: 'fechadura', p: [1.5, 2.45], label: 'Fechadura da porta' },
      { id: 'cortina', p: [1.2, 1.3], label: 'Cortina do box' },
    ],
  },

  quarto: {
    name: 'Quarto do caseiro',
    w: 6, d: 5, h: 2.8, floor: 'taco', sound: 'carpete', wall: 'reboco', wallLow: 'madeira',
    cam: { pos: [0.5, 2.6, 4.6], look: [4.0, -0.7, 1.2], fov: 62 },
    ambient: [0.203, 0.203, 0.246],
    lights: [{ p: [3.0, 2.5, 2.3], c: AMBER, r: 5, i: 0.8, flick: true }, { p: [4.6, 1.8, 0.2], c: COLD, r: 4, i: 0.9 }],
    build(S, T, r) {
      shell(S, T, r);
      door(S, T, r, 'N', 2.2, 3.1);
      addBox(S, [3.5, 0, 0.1], [5.8, 0.5, 1.2], T.metal, { topTex: T.lencol });
      addBox(S, [3.5, 0.5, 0.1], [3.6, 1.1, 1.2], T.metal);
      panel(S, T, r, 'N', 4.2, 5.2, 1.3, 2.1, 'neve', { emissive: 0.9 });
      table(S, T, 0.6, 0.1, 2.0, 0.8);
      addBox(S, [0.9, 0.76, 0.25], [1.3, 0.8, 0.6], T.lencol); // diário
      addBox(S, [5.4, 0, 2.6], [6, 2.0, 3.8], T.madeira); // armário
      addQuad(S, [5.98, 2.1, 1.0], [5.98, 2.1, 1.9], [5.98, 0.9, 1.9], [5.98, 0.9, 1.0], T.reboco, { stretch: true, sub: [1, 1], tint: [0.55, 0.55, 0.55] }); // marca de machado
      lamp(S, T, 3.0, 2.75, 2.3);
    },
    blockers: [[3.5, 0, 5.8, 1.25], [0.6, 0.1, 2.0, 0.85], [5.35, 2.55, 6, 3.85]],
    exits: [{ rect: [2.2, 0, 3.1, 0.5], to: 'corredor', spawn: [0.75, 2.6] }],
    spots: [
      { id: 'diario', p: [1.2, 1.3], label: 'Diário' },
      { id: 'chave_porao', p: [1.8, 1.3], label: 'Chave', item: 'chave_porao' },
      { id: 'fita_quarto', p: [4.6, 1.6], label: 'Fita de máquina', item: 'fita' },
      { id: 'esconder_armario', p: [5.0, 3.2], label: 'Esconder no armário', hide: [5.7, 3.2] },
    ],
  },

  porao: {
    name: 'Porão',
    w: 8, d: 7, h: 2.6, floor: 'ladrilho', sound: 'ladrilho', wall: 'pedra', wallLow: 'pedra', wainscot: 0,
    cam: { pos: [0.6, 2.45, 6.6], look: [5.4, -0.6, 2.0], fov: 62 },
    ambient: [0.174, 0.145, 0.145],
    lights: [{ p: [5.2, 1.6, 1.2], c: [1.2, 0.45, 0.25], r: 5, i: 1.0, keep: true }, { p: [3, 2.4, 3.5], c: AMBER, r: 5, i: 0.7, flick: true }],
    build(S, T, r) {
      shell(S, T, r);
      door(S, T, r, 'N', 0.4, 1.4, { h: 2.0 });
      addBox(S, [4.0, 0, 0.1], [6.5, 1.9, 1.3], T.caldeira);
      addBox(S, [5.0, 1.2, 1.3], [5.3, 1.5, 1.34], T.vidroFrio, { emissive: 1.2, tint: [1.4, 0.5, 0.4] }); // manômetro
      for (const x of [4.3, 6.2]) addBox(S, [x, 1.9, 0.5], [x + 0.14, 2.6, 0.64], T.metal);
      addBox(S, [6.95, 1.0, 0], [7.85, 2.0, 0.06], T.madeira, { tint: [0.7, 0.7, 0.75] }); // alçapão
      addBox(S, [6.9, 0, 0.05], [7.9, 1.0, 0.9], T.pedra); // degraus
      table(S, T, 7.0, 2.8, 7.95, 4.4, 0.9);
      typewriter(S, T, 7.45, 0.9, 3.6);
      phone(S, T, r, 'E', 1.6);
      door(S, T, r, 'E', 5.2, 6.2, { h: 2.0 });
    },
    blockers: [[4.0, 0, 6.5, 1.35], [7.0, 2.8, 8, 4.4], [6.9, 0, 7.9, 0.95]],
    exits: [
      { rect: [0.4, 0, 1.4, 0.55], to: 'lobby', spawn: [9.45, 1.1] },
      { rect: [7.45, 5.2, 8, 6.2], to: 'cozinha', spawn: [8.3, 4.9] },
      { rect: [6.9, 0.95, 7.9, 1.4], to: 'labirinto', lock: 'alcapao' },
    ],
    spots: [
      { id: 'maquina3', p: [6.6, 3.6], label: 'Máquina de escrever' },
      { id: 'telefone_porao', p: [7.3, 1.6], label: 'Telefone' },
      { id: 'caldeira', p: [5.2, 1.8], label: 'Caldeira' },
      { id: 'fita_porao', p: [2.2, 1.0], label: 'Fita de máquina', item: 'fita' },
    ],
    phone: [7.95, 1.35, 1.6],
  },
};

// o mapa (quem liga em quem), pra motoquinha e o Gradim andarem entre cômodos
export function neighbors(id) {
  return (ROOMS[id]?.exits || []).filter((e) => ROOMS[e.to]).map((e) => e.to);
}
export function exitTo(from, to) { return (ROOMS[from]?.exits || []).find((e) => e.to === to); }
export function rectCenter(r) { return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; }
export function roomPath(from, to) {
  if (from === to) return [from];
  const prev = { [from]: null }; const q = [from];
  while (q.length) {
    const c = q.shift();
    for (const n of neighbors(c)) if (!(n in prev)) { prev[n] = c; if (n === to) { const path = [n]; let k = c; while (k) { path.unshift(k); k = prev[k]; } return path; } q.push(n); }
  }
  return [from];
}

// labirinto de cerca viva: # cerca alta, h cerca baixa (dá pra pular de lado), = pedra (não marca pegada)
export const MAZE = [
  '#####################',
  '#E....#.......#.....#',
  '#.###.#.#####.#.###.#',
  '#.#...#.#...#...#...#',
  '#.#.###.#.#.#####.###',
  '#.#.....#.#.......#.#',
  '#.#######.#######.#.#',
  '#.........#.....#...#',
  '#####.#####.###.###.#',
  '#.....#.....#.#.....#',
  '#.###.#.#####.#####.#',
  '#...#...#.........#.#',
  '###.#####.#######.#.#',
  '#.......#.#.....#...#',
  '#.#####.#.#.###.#####',
  '#.....#...#...#.....#',
  '#####.#######.#####.#',
  '#.........#.........#',
  '####h################',
  '#==================.G',
  '#####################',
];
