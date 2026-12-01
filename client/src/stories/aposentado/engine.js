// ============================================================================
// O APOSENTADO — motor estilo DOOM (raycasting em baixa resolução)
// Tela interna 400x250 (cena 400x218 + HUD de 32px), esticada com pixel duro.
// Paredes, chão e teto com textura, luz por distância, olhar pra cima/baixo (y-shearing),
// portas que deslizam, sprites com z-buffer e acerto PIXEL-PERFEITO (cabeça = headshot).
// Toda arte nasce no código; se existir PNG em /story4/tex/<nome>.png ou /story4/spr/<nome>.png,
// ele substitui a arte procedural sozinho (o dono só joga o arquivo na pasta).
// ============================================================================

export const W = 400;
export const H = 250;
export const VIEW_H = 218;
export const TEX = 64;

// ---------------------------------------------------------------- utilidades
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
const pack = (r, g, b) => (255 << 24) | (clamp8(b) << 16) | (clamp8(g) << 8) | clamp8(r);
const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
const unR = (c) => c & 255;
const unG = (c) => (c >>> 8) & 255;
const unB = (c) => (c >>> 16) & 255;

function makeTex(fn, seed = 1) {
  const t = new Uint32Array(TEX * TEX);
  const r = rng(seed);
  for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) t[y * TEX + x] = fn(x, y, r);
  return t;
}

// ---------------------------------------------------------------- TEXTURAS (procedurais)
const N = (r, a) => (r() - 0.5) * a;
const TEXTURES = {
  // desmanche
  tijolo: (x, y, r) => {
    const row = Math.floor(y / 8);
    const off = row % 2 ? 8 : 0;
    const mortar = y % 8 === 0 || (x + off) % 16 === 0;
    if (mortar) return pack(70 + N(r, 12), 64 + N(r, 10), 58 + N(r, 10));
    const base = 120 + N(r, 26) + ((x + off) % 16 < 2 ? -14 : 0);
    return pack(base + 22, base * 0.52, base * 0.42);
  },
  concreto: (x, y, r) => {
    const v = 92 + N(r, 22) + (y % 32 === 0 ? -28 : 0) + (x % 32 === 0 ? -18 : 0);
    // pichação: um rabisco colorido
    const tag = Math.abs(Math.sin(x * 0.19) * 10 + 34 - y) < 2.2 && x > 6 && x < 58;
    return tag ? pack(220, 40 + N(r, 30), 120) : pack(v, v, v + 4);
  },
  portao: (x, y, r) => {
    const slat = y % 6;
    const v = slat === 0 ? 52 : slat === 1 ? 140 : 104 - slat * 6;
    return pack(v + N(r, 8), v + 4 + N(r, 8), v + 12 + N(r, 8));
  },
  oficina: (x, y, r) => {
    // parede de azulejo encardido + faixa de óleo
    if (y > 44) return pack(54 + N(r, 10), 50 + N(r, 8), 40 + N(r, 8));
    const g = x % 16 === 0 || y % 16 === 0;
    return g ? pack(80, 82, 78) : pack(170 + N(r, 18), 176 + N(r, 18), 160 + N(r, 18));
  },
  // hotel
  madeira: (x, y, r) => {
    if (y < 3 || (y > 40 && y < 43)) return pack(196, 156, 64); // friso dourado
    const plank = Math.floor(x / 16);
    const grain = Math.sin((y + plank * 13) * 0.35 + Math.sin(x * 0.4) * 2) * 10;
    const v = 92 + grain + N(r, 8) + (x % 16 === 0 ? -30 : 0);
    return pack(v, v * 0.56, v * 0.32);
  },
  papel: (x, y, r) => {
    // papel de parede art déco: leques dourados sobre verde-escuro
    const cx = (x % 16) - 8;
    const cy = (y % 16) - 14;
    const d = Math.hypot(cx, cy);
    const fan = cy < 0 && d < 9 && Math.abs(Math.atan2(cy, cx) * 6) % 1 < 0.35;
    if (fan || d < 1.5) return pack(178, 142, 66);
    return pack(26 + N(r, 6), 58 + N(r, 8), 48 + N(r, 6));
  },
  balcao: (x, y, r) => {
    if (y < 6) return pack(210, 200, 180);
    return pack(70 + N(r, 8) + (x % 8 === 0 ? -20 : 0), 36, 30);
  },
  // boate
  neon: (x, y, r) => {
    const tube1 = Math.abs(y - 20) < 2;
    const tube2 = Math.abs(y - 44) < 2;
    if (tube1) return pack(255, 60, 200);
    if (tube2) return pack(40, 230, 255);
    const glow = Math.max(0, 1 - Math.min(Math.abs(y - 20), Math.abs(y - 44)) / 8);
    return pack(14 + glow * 60 + N(r, 4), 10 + glow * 20, 26 + glow * 70);
  },
  aquario: (x, y, r) => {
    if (x < 3 || x > 60 || y < 3 || y > 60) return pack(40, 44, 52);
    const fish = (Math.abs(x - 20) < 6 && Math.abs(y - 22) < 2.5) || (Math.abs(x - 42) < 5 && Math.abs(y - 40) < 2);
    if (fish) return pack(255, 140, 30);
    const bubble = (x * 7 + y * 3) % 61 === 0;
    return bubble ? pack(200, 240, 255) : pack(10, 70 + Math.sin(y * 0.2) * 12 + N(r, 10), 130 + N(r, 16));
  },
  cortina: (x, y, r) => {
    const fold = Math.sin(x * 0.45) * 28;
    return pack(110 + fold + N(r, 6), 12, 24);
  },
  espelho: (x, y, r) => {
    const v = 40 + (x + y) % 32 * 2 + N(r, 6);
    return pack(v, v + 6, v + 16);
  },
  // iate
  casco: (x, y, r) => {
    const rivet = (x % 16 === 4 && y % 16 === 4);
    const seam = x % 32 === 0 || y % 32 === 0;
    const v = rivet ? 150 : seam ? 190 : 226 + N(r, 8);
    return pack(v, v, v + 4);
  },
  escotilha: (x, y, r) => {
    const d = Math.hypot(x - 32, y - 30);
    if (d < 12) return pack(30, 50 + N(r, 8), 90);
    if (d < 16) return pack(196, 156, 64);
    return pack(226 + N(r, 8), 226, 230);
  },
  salao: (x, y, r) => {
    // salão de baile do navio: lambri creme + dourado
    if (y % 32 < 2) return pack(196, 156, 64);
    const v = 210 + N(r, 10) - (x % 16 === 0 ? 30 : 0);
    return pack(v, v * 0.92, v * 0.78);
  },
  // comuns
  porta: (x, y, r) => {
    if (x < 3 || x > 60 || y < 3) return pack(40, 26, 18);
    const knob = Math.hypot(x - 50, y - 34) < 3;
    if (knob) return pack(210, 180, 80);
    const panel = (x > 10 && x < 54 && ((y > 8 && y < 28) || (y > 36 && y < 58)));
    const v = panel ? 86 : 104;
    return pack(v + N(r, 8), v * 0.62, v * 0.4);
  },
  saida: (x, y, r) => {
    // alavanca de saída (estilo interruptor de fim de fase)
    if (y > 14 && y < 26 && x > 10 && x < 54) return pack(30, 200, 90);
    if (Math.abs(x - 32) < 3 && y > 30 && y < 56) return pack(200, 200, 200);
    return pack(60 + N(r, 8), 64, 70);
  },
};

const FLOORS = {
  cimento: (x, y, r) => {
    const v = 74 + N(r, 18) + (x % 32 === 0 || y % 32 === 0 ? -16 : 0);
    const oil = Math.hypot(x - 40, y - 22) < 9;
    return oil ? pack(30, 30, 34) : pack(v, v, v);
  },
  carpete: (x, y, r) => {
    const diamond = (Math.abs((x % 16) - 8) + Math.abs((y % 16) - 8)) < 3;
    return diamond ? pack(196, 156, 64) : pack(122 + N(r, 10), 18, 28);
  },
  pista: (x, y, r) => {
    const cell = (Math.floor(x / 16) + Math.floor(y / 16)) % 2;
    return cell ? pack(30, 16, 60) : pack(16, 10, 26);
  },
  deque: (x, y, r) => {
    const plank = y % 10 === 0;
    const v = 150 + Math.sin(x * 0.3 + y) * 8 + N(r, 10);
    return plank ? pack(70, 48, 30) : pack(v, v * 0.66, v * 0.42);
  },
  marmore: (x, y, r) => {
    const vein = Math.abs(Math.sin(x * 0.12 + y * 0.07) * 20 - (y % 20)) < 1.2;
    const v = vein ? 150 : 222 + N(r, 8);
    return pack(v, v, v - 6);
  },
};
const CEILS = {
  escuro: (x, y, r) => pack(30 + N(r, 8), 30 + N(r, 8), 32 + N(r, 8)),
  hotel: (x, y, r) => {
    // teto de caixotões de madeira escura com uma luminária pequena no meio de cada um
    const lamp = Math.hypot((x % 32) - 16, (y % 32) - 16) < 2.5;
    const beam = x % 32 < 3 || y % 32 < 3;
    if (lamp) return pack(255, 232, 170);
    if (beam) return pack(30, 18, 12);
    return pack(52 + N(r, 4), 32 + N(r, 3), 22);
  },
  boate: (x, y, r) => ((x * 13 + y * 7) % 97 === 0 ? pack(255, 255, 255) : pack(8, 6, 14)),
  navio: (x, y, r) => (y % 16 === 0 ? pack(180, 150, 80) : pack(200 + N(r, 6), 196, 186)),
};

// texturas que brilham sozinhas (não escurecem com a distância)
export const EMISSIVE = new Set(['neon', 'aquario', 'saida']);

export function buildTextures() {
  const out = { wall: {}, floor: {}, ceil: {} };
  let seed = 3;
  for (const [k, fn] of Object.entries(TEXTURES)) out.wall[k] = makeTex(fn, seed++);
  for (const [k, fn] of Object.entries(FLOORS)) out.floor[k] = makeTex(fn, seed++);
  for (const [k, fn] of Object.entries(CEILS)) out.ceil[k] = makeTex(fn, seed++);
  // PNG do dono por cima (64x64), se existir
  const tryPng = (group, name) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = TEX;
        c.height = TEX;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0, TEX, TEX);
        const d = g.getImageData(0, 0, TEX, TEX).data;
        const t = new Uint32Array(TEX * TEX);
        for (let i = 0; i < TEX * TEX; i++) t[i] = pack(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
        out[group][name] = t;
      } catch {}
    };
    img.src = `/story4/tex/${name}.png`;
  };
  Object.keys(TEXTURES).forEach((k) => tryPng('wall', k));
  Object.keys(FLOORS).forEach((k) => tryPng('floor', k));
  return out;
}

// ---------------------------------------------------------------- SPRITES (pixel art no código)
// Cada sprite é um quadro 64x64 desenhado com retângulos; vira {w,h,data:Uint32Array} (0 = transparente)
function spriteFromDraw(draw, w = 64, h = 64) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const R = (x, y, ww, hh, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, ww, hh);
  };
  draw(R, g);
  const d = g.getImageData(0, 0, w, h).data;
  const data = new Uint32Array(w * h);
  for (let i = 0; i < w * h; i++) data[i] = d[i * 4 + 3] > 128 ? pack(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) : 0;
  return { w, h, data };
}

// capanga de terno (variantes: pistola, escopeta, blindado, chefe)
const THUG = {
  pistola: { suit: '#1b1d22', shirt: '#d8d8d8', tie: '#7a1010', skin: '#c99872', hair: '#1a1410', gun: '#222' },
  escopeta: { suit: '#3a2a1c', shirt: '#b8a88a', tie: '#222', skin: '#a57656', hair: '#2a1a10', gun: '#3a2616' },
  blindado: { suit: '#262c22', shirt: '#3c4434', tie: '#3c4434', skin: '#b8865e', hair: '#111', gun: '#111', helmet: '#2e3328', vest: '#4a5240' },
  chefe: { suit: '#efe9da', shirt: '#2a2a2a', tie: '#c8a040', skin: '#d4a684', hair: '#bfbfbf', gun: '#c8a040' },
  hotel: { suit: '#141414', shirt: '#eee', tie: '#c8a040', skin: '#c49270', hair: '#333', gun: '#222', helmet: '#141414' },
};

function drawThug(R, c, frame) {
  const walk = frame === 'walk1' ? 1 : frame === 'walk2' ? -1 : 0;
  if (frame === 'dead') {
    // caído no chão
    R(10, 54, 44, 6, c.suit);
    R(6, 55, 8, 5, c.skin);
    R(4, 54, 6, 3, c.hair);
    R(30, 52, 10, 2, '#7a0a0a');
    R(14, 58, 30, 3, '#5a0808');
    return;
  }
  if (frame === 'die') {
    R(14, 30, 30, 26, c.suit);
    R(18, 18, 14, 12, c.skin);
    R(16, 14, 18, 6, c.helmet || c.hair);
    R(22, 26, 6, 4, '#7a0a0a');
    R(12, 56, 14, 4, c.suit);
    R(34, 56, 14, 4, c.suit);
    return;
  }
  // pernas
  R(22 + walk * 2, 44, 8, 18, c.suit);
  R(34 - walk * 2, 44, 8, 18, c.suit);
  R(21 + walk * 2, 60, 10, 3, '#0c0c0c');
  R(33 - walk * 2, 60, 10, 3, '#0c0c0c');
  // tronco
  R(18, 20, 28, 26, c.suit);
  R(29, 20, 6, 14, c.shirt);
  R(31, 21, 2, 12, c.tie);
  if (c.vest) R(20, 24, 24, 16, c.vest);
  // braços (mirando quando aim/fire)
  const aiming = frame === 'aim' || frame === 'fire';
  if (aiming) {
    R(14, 24, 6, 10, c.suit);
    R(44, 24, 6, 10, c.suit);
    R(24, 30, 16, 5, c.suit);
    R(28, 28, 10, 6, c.skin);
    R(30, 24, 6, 6, c.gun);
    if (frame === 'fire') {
      R(28, 16, 10, 8, '#fff3a0');
      R(30, 12, 6, 4, '#ffcf40');
    }
  } else {
    R(12, 22 + walk, 7, 20, c.suit);
    R(45, 22 - walk, 7, 20, c.suit);
    R(12, 41 + walk, 7, 5, c.skin);
    R(45, 41 - walk, 7, 5, c.skin);
    R(46, 44 - walk, 5, 7, c.gun);
  }
  // cabeça (linhas 4..19 = zona de headshot)
  R(24, 6, 16, 15, c.skin);
  R(23, 4, 18, 6, c.helmet || c.hair);
  if (c.helmet) R(22, 8, 20, 4, c.helmet);
  R(27, 12, 3, 2, '#111');
  R(34, 12, 3, 2, '#111');
  R(29, 17, 6, 1, '#6a3b2a');
  if (frame === 'pain') {
    R(26, 10, 12, 3, '#7a0a0a');
    R(20, 26, 6, 4, '#7a0a0a');
  }
}

function drawCaramelo(R, sitting = true) {
  const fur = '#c8842e';
  const dark = '#8a541a';
  if (sitting) {
    R(22, 40, 22, 18, fur);
    R(20, 56, 8, 6, fur);
    R(38, 56, 8, 6, fur);
    R(26, 24, 18, 16, fur);
    R(24, 20, 6, 8, dark);
    R(40, 20, 6, 8, dark);
    R(30, 32, 10, 6, '#e8c08a');
    R(33, 33, 4, 3, '#111');
    R(29, 28, 3, 2, '#111');
    R(38, 28, 3, 2, '#111');
    R(28, 40, 14, 3, '#b3261e'); // coleira vermelha
    R(33, 43, 4, 4, '#e8c040'); // plaquinha
    R(12, 50, 12, 4, fur); // rabo
  } else {
    R(14, 40, 34, 14, fur);
    R(16, 54, 5, 8, fur);
    R(42, 54, 5, 8, fur);
    R(40, 28, 16, 14, fur);
    R(52, 34, 6, 5, '#e8c08a');
    R(43, 26, 5, 6, dark);
    R(46, 32, 3, 2, '#111');
    R(42, 42, 12, 3, '#b3261e');
    R(4, 38, 12, 4, fur);
  }
}

export function buildSprites() {
  const S = {};
  for (const [variant, c] of Object.entries(THUG)) {
    for (const fr of ['idle', 'walk1', 'walk2', 'aim', 'fire', 'pain', 'die', 'dead']) {
      S[`${variant}_${fr}`] = spriteFromDraw((R) => drawThug(R, c, fr));
    }
  }
  S.cao_sentado = spriteFromDraw((R) => drawCaramelo(R, true));
  S.cao_andando = spriteFromDraw((R) => drawCaramelo(R, false));
  // itens
  S.municao = spriteFromDraw((R) => { R(20, 46, 24, 14, '#4a5a2a'); R(20, 46, 24, 3, '#6a7a3a'); R(26, 51, 12, 5, '#c8a040'); });
  S.cartuchos = spriteFromDraw((R) => { for (let i = 0; i < 4; i++) { R(20 + i * 7, 44, 5, 16, '#b3261e'); R(20 + i * 7, 56, 5, 4, '#c8a040'); } });
  S.colete = spriteFromDraw((R) => { R(20, 34, 24, 26, '#2a2f26'); R(24, 30, 6, 6, '#2a2f26'); R(34, 30, 6, 6, '#2a2f26'); R(22, 40, 20, 4, '#4a5240'); R(22, 48, 20, 4, '#4a5240'); });
  S.kit = spriteFromDraw((R) => { R(18, 42, 28, 18, '#e8e8e8'); R(18, 42, 28, 3, '#bbb'); R(29, 45, 6, 13, '#1f8a4c'); R(24, 49, 16, 5, '#1f8a4c'); });
  S.moeda = spriteFromDraw((R) => { R(26, 44, 12, 14, '#c8a040'); R(28, 46, 8, 10, '#f0d070'); R(30, 48, 4, 6, '#b08a2a'); });
  S.escopeta_item = spriteFromDraw((R) => { R(6, 50, 50, 5, '#3a2616'); R(40, 49, 18, 7, '#5a3a20'); R(18, 53, 10, 4, '#111'); });
  S.fuzil_item = spriteFromDraw((R) => { R(6, 50, 52, 4, '#151515'); R(44, 48, 14, 8, '#222'); R(24, 54, 6, 7, '#111'); R(14, 47, 12, 3, '#333'); });
  S.livro = spriteFromDraw((R) => { R(20, 34, 26, 30, '#5a1a1a'); R(22, 36, 22, 26, '#7a2a2a'); R(28, 44, 10, 10, '#c8a040'); R(20, 34, 26, 2, '#c8a040'); });
  // decoração
  S.barril = spriteFromDraw((R) => { R(18, 28, 28, 34, '#3a5a8a'); R(18, 34, 28, 3, '#22344f'); R(18, 52, 28, 3, '#22344f'); R(22, 28, 20, 3, '#5a7aaa'); });
  S.planta = spriteFromDraw((R) => { R(24, 50, 16, 12, '#7a4a2a'); for (let i = 0; i < 7; i++) R(18 + i * 4, 20 + (i % 3) * 6, 5, 32 - (i % 3) * 6, i % 2 ? '#2f6a2a' : '#3f8a36'); });
  S.luminaria = spriteFromDraw((R) => { R(30, 20, 4, 42, '#2a2a2a'); R(22, 10, 20, 12, '#f0d890'); R(24, 60, 16, 3, '#2a2a2a'); });
  S.mesa = spriteFromDraw((R) => { R(10, 40, 44, 5, '#5a3a20'); R(14, 45, 4, 17, '#3a2410'); R(46, 45, 4, 17, '#3a2410'); R(24, 34, 6, 6, '#c8c8c8'); R(34, 32, 4, 8, '#2a6a2a'); });
  S.opala = spriteFromDraw((R) => {
    R(4, 34, 56, 20, '#151515');
    R(10, 24, 44, 12, '#151515');
    R(14, 26, 36, 8, '#2a3a4a');
    R(4, 40, 10, 5, '#b3261e');
    R(50, 40, 10, 5, '#b3261e');
    R(24, 46, 16, 5, '#888');
    R(6, 54, 12, 8, '#0a0a0a');
    R(46, 54, 12, 8, '#0a0a0a');
  });
  S.dj = spriteFromDraw((R) => { R(6, 38, 52, 24, '#1a1a1a'); R(10, 42, 14, 10, '#333'); R(40, 42, 14, 10, '#333'); R(14, 45, 6, 4, '#ff3cc8'); R(44, 45, 6, 4, '#28e6ff'); R(24, 20, 16, 18, '#2a1a3a'); R(28, 12, 8, 9, '#a57656'); });
  S.boia = spriteFromDraw((R, g) => { g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(32, 40, 14, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(26, 34, 12, 12); R(18, 38, 6, 5, '#b3261e'); R(40, 38, 6, 5, '#b3261e'); R(30, 26, 5, 6, '#b3261e'); });
  S.musico = spriteFromDraw((R) => { R(22, 30, 20, 24, '#111'); R(26, 18, 12, 12, '#c49270'); R(24, 16, 16, 4, '#222'); R(40, 30, 14, 24, '#7a4a20'); R(44, 34, 6, 16, '#a06a30'); R(24, 54, 6, 8, '#111'); R(34, 54, 6, 8, '#111'); });
  // gente do hotel (não atira)
  S.gerente = spriteFromDraw((R) => drawThug(R, { suit: '#151515', shirt: '#f2f2f2', tie: '#c8a040', skin: '#8a5a3a', hair: '#d8d8d8', gun: '#151515' }, 'idle'));
  S.sommelier = spriteFromDraw((R) => drawThug(R, { suit: '#2a1a2a', shirt: '#f2f2f2', tie: '#7a1030', skin: '#d0a07a', hair: '#3a2a1a', gun: '#2a1a2a' }, 'idle'));
  S.alfaiate = spriteFromDraw((R) => drawThug(R, { suit: '#5a4a3a', shirt: '#eee', tie: '#222', skin: '#c49270', hair: '#888', gun: '#5a4a3a' }, 'idle'));
  S.ze = spriteFromDraw((R) => drawThug(R, { suit: '#5a4a2a', shirt: '#c8b88a', tie: '#5a4a2a', skin: '#b07a50', hair: '#222', gun: '#5a4a2a' }, 'pain'));

  // PNG do dono por cima (64x64 com fundo transparente), se existir
  Object.keys(S).forEach((name) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = false;
        g.drawImage(img, 0, 0, 64, 64);
        const d = g.getImageData(0, 0, 64, 64).data;
        const data = new Uint32Array(64 * 64);
        for (let i = 0; i < 64 * 64; i++) data[i] = d[i * 4 + 3] > 128 ? pack(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) : 0;
        S[name] = { w: 64, h: 64, data };
      } catch {}
    };
    img.src = `/story4/spr/${name}.png`;
  });
  return S;
}

// ---------------------------------------------------------------- RENDER
// world: { map (string[]), walls (char→tex), floorTex, ceilTex, fog:[r,g,b], light, doors: Map(key→open 0..1) }
// cam: { x, y, dirX, dirY, planeX, planeY, pitch, bob }
// sprites: [{ x, y, spr, scale?, solid?, z? }]
export function createRenderer(canvas) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, VIEW_H);
  const buf = new Uint32Array(img.data.buffer);
  const zbuf = new Float32Array(W);
  return { ctx, img, buf, zbuf };
}

function shade(c, k, fog) {
  // k = 1 claro … 0 escuro (mistura com a cor da neblina)
  const r = unR(c) * k + fog[0] * (1 - k);
  const g = unG(c) * k + fog[1] * (1 - k);
  const b = unB(c) * k + fog[2] * (1 - k);
  return (255 << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
}

export function isSolidCell(world, mx, my) {
  const row = world.map[my];
  if (!row) return true;
  const ch = row[mx];
  if (ch === undefined) return true;
  if (ch === 'D') return (world.doors.get(`${mx},${my}`) || 0) < 0.75;
  return !!world.walls[ch];
}

export function render(R, world, cam, sprites, tex, spr, flash = 0) {
  const { buf, zbuf } = R;
  const fog = world.fog;
  const light = world.light * (1 + flash * 0.6);
  const horizon = (VIEW_H >> 1) + (cam.pitch | 0) + (cam.bob | 0);
  const fogDist = world.fogDist || 9;

  // ---- chão e teto (floor casting) ----
  const ftex = tex.floor[world.floorTex];
  const ctex = tex.ceil[world.ceilTex];
  // piso diferente em faixas do mapa (ex.: saguão de mármore no hotel): { tex, y0, y1 } em linhas do mapa
  const zones = (world.floorZones || []).map((z) => ({ ...z, t: tex.floor[z.tex] })).filter((z) => z.t);
  const rdx0 = cam.dirX - cam.planeX;
  const rdy0 = cam.dirY - cam.planeY;
  const rdx1 = cam.dirX + cam.planeX;
  const rdy1 = cam.dirY + cam.planeY;
  const halfH = VIEW_H * 0.5;
  for (let y = 0; y < VIEW_H; y++) {
    const isFloor = y > horizon;
    const p = isFloor ? y - horizon : horizon - y;
    if (p === 0) {
      for (let x = 0; x < W; x++) buf[y * W + x] = pack(fog[0], fog[1], fog[2]);
      continue;
    }
    const rowDist = halfH / p;
    const stepX = (rowDist * (rdx1 - rdx0)) / W;
    const stepY = (rowDist * (rdy1 - rdy0)) / W;
    let fx = cam.x + rowDist * rdx0;
    let fy = cam.y + rowDist * rdy0;
    const k = Math.max(0, Math.min(1, light * (1 - rowDist / fogDist)));
    const t = isFloor ? ftex : ctex;
    const water = isFloor && world.water ? world.water : 0;
    for (let x = 0; x < W; x++) {
      const tx = ((fx * TEX) | 0) & (TEX - 1);
      const ty = ((fy * TEX) | 0) & (TEX - 1);
      let tt = t;
      if (isFloor && zones.length) { const fyi = fy | 0; for (const z of zones) if (fyi >= z.y0 && fyi < z.y1) { tt = z.t; break; } }
      let c = tt[ty * TEX + tx];
      if (water > 0) {
        // água subindo no navio: o chão vai ficando azul
        const wr = unR(c) * (1 - water) + 20 * water;
        const wg = unG(c) * (1 - water) + 60 * water;
        const wb = unB(c) * (1 - water) + 110 * water;
        c = pack(wr, wg, wb + Math.sin(fx * 3 + fy * 2 + world.time * 3) * 18 * water);
      }
      buf[y * W + x] = shade(c, k, fog);
      fx += stepX;
      fy += stepY;
    }
  }

  // ---- paredes (DDA) ----
  for (let x = 0; x < W; x++) {
    const camX = (2 * x) / W - 1;
    const rdx = cam.dirX + cam.planeX * camX;
    const rdy = cam.dirY + cam.planeY * camX;
    let mx = cam.x | 0;
    let my = cam.y | 0;
    const ddx = Math.abs(1 / rdx);
    const ddy = Math.abs(1 / rdy);
    let sx;
    let sy;
    let sdx;
    let sdy;
    if (rdx < 0) { sx = -1; sdx = (cam.x - mx) * ddx; } else { sx = 1; sdx = (mx + 1 - cam.x) * ddx; }
    if (rdy < 0) { sy = -1; sdy = (cam.y - my) * ddy; } else { sy = 1; sdy = (my + 1 - cam.y) * ddy; }
    let side = 0;
    let ch = null;
    let doorOpen = 0;
    for (let i = 0; i < 64; i++) {
      if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; }
      const row = world.map[my];
      if (!row) { ch = '#'; break; }
      const c = row[mx];
      if (c === 'D') {
        doorOpen = world.doors.get(`${mx},${my}`) || 0;
        // porta deslizando: o raio passa pela parte já aberta
        const pd = side === 0 ? sdx - ddx : sdy - ddy;
        let wx = side === 0 ? cam.y + pd * rdy : cam.x + pd * rdx;
        wx -= Math.floor(wx);
        if (wx < doorOpen) continue;
        ch = 'D';
        break;
      }
      if (c && world.walls[c]) { ch = c; break; }
    }
    const perp = side === 0 ? sdx - ddx : sdy - ddy;
    zbuf[x] = perp;
    const lineH = (VIEW_H / perp) | 0;
    let ds = ((-lineH) >> 1) + horizon;
    let de = (lineH >> 1) + horizon;
    let wallX = side === 0 ? cam.y + perp * rdy : cam.x + perp * rdx;
    wallX -= Math.floor(wallX);
    if (ch === 'D') wallX -= doorOpen;
    let texX = (wallX * TEX) | 0;
    if ((side === 0 && rdx > 0) || (side === 1 && rdy < 0)) texX = TEX - texX - 1;
    texX &= TEX - 1;
    const tname = ch === 'D' ? 'porta' : world.walls[ch] || 'concreto';
    const t = tex.wall[tname] || tex.wall.concreto;
    const emissive = EMISSIVE.has(tname);
    let k = emissive ? 1 : Math.max(0, Math.min(1, light * (1 - perp / fogDist) * (side ? 0.78 : 1)));
    const step = TEX / lineH;
    let texPos = (ds - horizon + lineH / 2) * step;
    if (ds < 0) { texPos += -ds * step; ds = 0; }
    if (de > VIEW_H) de = VIEW_H;
    for (let y = ds; y < de; y++) {
      const ty = (texPos | 0) & (TEX - 1);
      texPos += step;
      buf[y * W + x] = shade(t[ty * TEX + texX], k, fog);
    }
  }

  // ---- sprites (ordenados de trás pra frente) ----
  const inv = 1 / (cam.planeX * cam.dirY - cam.dirX * cam.planeY);
  const list = [];
  for (const s of sprites) {
    const dx = s.x - cam.x;
    const dy = s.y - cam.y;
    const tX = inv * (cam.dirY * dx - cam.dirX * dy);
    const tY = inv * (-cam.planeY * dx + cam.planeX * dy);
    if (tY <= 0.12) continue;
    list.push({ s, tX, tY });
  }
  list.sort((a, b) => b.tY - a.tY);
  const hits = [];
  for (const { s, tX, tY } of list) {
    const sp = spr[s.spr];
    if (!sp) continue;
    const scale = s.scale || 1;
    const screenX = ((W / 2) * (1 + tX / tY)) | 0;
    const sh = Math.abs((VIEW_H / tY) * scale) | 0;
    const sw = sh;
    // pé no chão: o sprite encosta na linha do chão daquele ponto
    const floorY = horizon + ((VIEW_H / tY) >> 1);
    const top = floorY - sh;
    let x0 = screenX - (sw >> 1);
    const x1 = Math.min(W, x0 + sw);
    const k = s.emissive ? 1 : Math.max(0, Math.min(1, light * (1 - tY / fogDist) + (s.lit || 0)));
    for (let x = Math.max(0, x0); x < x1; x++) {
      if (tY >= zbuf[x]) continue;
      const tx = (((x - x0) * sp.w) / sw) | 0;
      for (let y = Math.max(0, top); y < Math.min(VIEW_H, top + sh); y++) {
        const ty = (((y - top) * sp.h) / sh) | 0;
        const c = sp.data[ty * sp.w + tx];
        if (c) buf[y * W + x] = shade(c, k, fog);
      }
    }
    hits.push({ s, tY, x0, sw, top, sh });
  }
  R.ctx.putImageData(R.img, 0, 0);
  return { horizon, hits };
}

// Tiro: o que está na mira (coluna central, linha central)? Acerto pixel-perfeito no quadro do sprite.
// Devolve { s, head, dist } ou null. offX/offY = espalhamento do chumbo da escopeta (em pixels de tela).
export function traceShot(frameInfo, spr, R, offX = 0, offY = 0) {
  const cx = (W >> 1) + offX;
  const cy = (VIEW_H >> 1) + offY;
  if (cx < 0 || cx >= W) return null;
  let best = null;
  for (const h of frameInfo.hits) {
    if (!h.s.shootable) continue;
    if (cx < h.x0 || cx >= h.x0 + h.sw) continue;
    if (cy < h.top || cy >= h.top + h.sh) continue;
    if (h.tY >= R.zbuf[cx]) continue;
    const sp = spr[h.s.spr];
    const tx = (((cx - h.x0) * sp.w) / h.sw) | 0;
    const ty = (((cy - h.top) * sp.h) / h.sh) | 0;
    if (!sp.data[ty * sp.w + tx]) continue;
    if (!best || h.tY < best.dist) best = { s: h.s, head: ty <= 19, dist: h.tY };
  }
  return best;
}
