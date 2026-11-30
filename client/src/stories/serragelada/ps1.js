// ============================================================================
// Mini motor 3D estilo PlayStation 1 (Livro III — Hotel Serra Gelada)
// - render em 320x240, vértice "grudado" no pixel (o tremor do PS1), textura afim (entorta),
//   luz por vértice (gouraud), neblina, e no fim cor de 15 bits com dithering Bayer 4x4.
// - o cenário de cada câmera é renderizado UMA vez (o "pré-renderizado") com cor + profundidade;
//   a cada quadro só os bonecos são desenhados por cima, respeitando a profundidade do fundo.
// ============================================================================
export const RW = 320;
export const RH = 240;

// ------------------------------------------------------------------ vetores
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ------------------------------------------------------------------ texturas (procedurais, 64x64 ou o tamanho que vier)
function tex(w, h, fn) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = fn(x, y);
    const i = (y * w + x) * 4;
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = c[3] ?? 255;
  }
  return { w, h, data };
}
export function texFromCanvas(cv) {
  const g = cv.getContext('2d');
  const d = g.getImageData(0, 0, cv.width, cv.height).data;
  return { w: cv.width, h: cv.height, data: new Uint8ClampedArray(d) };
}
const rnd = (() => { let s = 1234567; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
const noiseTab = new Float32Array(64 * 64).map(() => rnd());
const nz = (x, y) => noiseTab[((y & 63) << 6) | (x & 63)];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

export function buildTextures() {
  const T = {};
  // taco (parquet espinha de peixe)
  T.taco = tex(64, 64, (x, y) => {
    const bx = (x >> 4); const by = (y >> 3);
    const vert = (bx + by) & 1;
    const along = vert ? y & 15 : x & 15;
    const edge = (vert ? (x & 15) === 0 : (y & 7) === 0) || along === 0;
    const base = (bx * 7 + by * 3) % 3 === 0 ? [122, 74, 40] : (bx + by) % 3 === 1 ? [138, 86, 46] : [110, 66, 36];
    const grain = 0.88 + nz(x * 3, y) * 0.2;
    return edge ? [52, 30, 18] : shade(base, grain);
  });
  // carpete de hexágonos próprio (laranja, vinho, marrom)
  T.carpete = tex(64, 64, (x, y) => {
    const s = 16; const hx = x / s; const hy = y / (s * 0.866);
    const row = Math.floor(hy); const off = row & 1 ? 0.5 : 0;
    const cx = Math.floor(hx + off); const fx = hx + off - cx - 0.5; const fy = hy - row - 0.5;
    const d = Math.max(Math.abs(fx) * 1.15 + Math.abs(fy) * 0.5, Math.abs(fy));
    const k = 0.9 + nz(x, y) * 0.15;
    if (d > 0.44) return shade([58, 30, 20], k);
    if (d > 0.3) return shade([196, 106, 42], k);
    return shade((cx + row) & 1 ? [140, 47, 27] : [196, 106, 42], k);
  });
  // papel de parede verde e dourado com friso
  T.papel = tex(64, 64, (x, y) => {
    const stripe = (x % 16) < 2;
    const dia = ((x + y) % 16 < 1) || ((x - y + 64) % 16 < 1);
    const k = 0.9 + nz(x, y) * 0.12;
    if (stripe) return shade([150, 120, 60], k);
    if (dia) return shade([96, 110, 70], k);
    return shade([52, 74, 58], k);
  });
  // lambri de madeira escura
  T.lambri = tex(64, 64, (x, y) => {
    const k = 0.85 + nz(x, y * 4) * 0.2;
    if ((x & 15) === 0) return [40, 22, 14];
    if (y === 2 || y === 61) return [150, 116, 60];
    return shade([88, 52, 30], k);
  });
  T.madeira = tex(64, 64, (x, y) => shade([92, 56, 32], 0.82 + nz(x * 2, y >> 2) * 0.3 + ((y & 15) === 0 ? -0.4 : 0)));
  T.reboco = tex(64, 64, (x, y) => shade([196, 190, 176], 0.86 + nz(x, y) * 0.16));
  T.teto = tex(64, 64, (x, y) => ((x & 31) < 1 || (y & 31) < 1) ? [120, 112, 100] : shade([168, 160, 146], 0.9 + nz(x, y) * 0.1));
  T.azulejoVerde = tex(64, 64, (x, y) => ((x & 15) === 0 || (y & 15) === 0) ? [190, 196, 186] : shade([70, 128, 104], 0.9 + nz(x >> 2, y >> 2) * 0.15));
  T.azulejoBranco = tex(64, 64, (x, y) => ((x & 15) === 0 || (y & 15) === 0) ? [120, 124, 122] : shade([214, 216, 210], 0.92 + nz(x >> 2, y >> 2) * 0.1));
  T.ladrilho = tex(64, 64, (x, y) => (((x >> 4) + (y >> 4)) & 1) ? shade([196, 192, 178], 0.9 + nz(x, y) * 0.1) : shade([60, 62, 66], 0.9 + nz(x, y) * 0.15));
  T.pedra = tex(64, 64, (x, y) => {
    const row = y >> 4; const bx = ((x + (row & 1) * 8) >> 4);
    const edge = (y & 15) === 0 || ((x + (row & 1) * 8) & 15) === 0;
    return edge ? [50, 52, 56] : shade(mix([110, 112, 116], [140, 136, 128], nz(bx, row)), 0.85 + nz(x, y) * 0.2);
  });
  T.porta = tex(64, 64, (x, y) => {
    const frame = x < 4 || x > 59 || y < 3;
    const panel = (x > 10 && x < 54) && ((y > 8 && y < 28) || (y > 34 && y < 58));
    const k = 0.85 + nz(x, y * 3) * 0.2;
    if (frame) return shade([60, 34, 20], k);
    if (panel) return shade([106, 62, 34], k);
    if (x > 50 && x < 54 && y > 30 && y < 34) return [200, 170, 80];
    return shade([84, 48, 26], k);
  });
  T.portaFria = tex(64, 64, (x, y) => {
    const dx = x - 32; const dy = y - 20;
    if (dx * dx + dy * dy < 90) return shade([190, 206, 214], 0.8 + nz(x, y) * 0.3);
    if (dx * dx + dy * dy < 120) return [60, 64, 70];
    if (x > 52 && y > 28 && y < 38) return [40, 40, 44];
    return shade([150, 156, 160], 0.85 + nz(x, y >> 3) * 0.15);
  });
  T.metal = tex(64, 64, (x, y) => shade([120, 124, 128], 0.8 + nz(x >> 1, y) * 0.3));
  T.metalEscuro = tex(64, 64, (x, y) => shade([44, 46, 50], 0.8 + nz(x, y) * 0.3));
  T.preto = tex(16, 16, () => [18, 18, 20]);
  T.latao = tex(16, 16, (x, y) => shade([200, 160, 70], 0.8 + nz(x, y) * 0.3));
  T.veludo = tex(64, 64, (x, y) => shade([120, 20, 30], 0.75 + Math.sin(x * 0.5) * 0.12 + nz(x, y) * 0.1));
  T.cortina = tex(64, 64, (x, y) => shade([110, 22, 34], 0.6 + Math.abs(Math.sin(x * 0.4)) * 0.45));
  T.lencol = tex(64, 64, (x, y) => shade([200, 196, 184], 0.85 + nz(x, y) * 0.12));
  T.vidroFrio = tex(32, 32, (x, y) => shade([150, 176, 196], 0.85 + nz(x, y) * 0.2));
  T.espelho = tex(32, 32, (x, y) => shade([126, 150, 160], 0.8 + (x + y) / 160));
  T.neve = tex(64, 64, (x, y) => shade([217, 222, 226], 0.88 + nz(x, y) * 0.14));
  T.chaves = tex(64, 64, (x, y) => {
    const bg = shade([80, 48, 28], 0.9 + nz(x, y) * 0.15);
    const gx = x % 10; const gy = y % 12;
    if (gx === 5 && gy < 3) return [200, 170, 80];
    if (gx >= 4 && gx <= 6 && gy >= 3 && gy <= 7 && ((x * 7 + y * 3) % 5 !== 0)) return [190, 160, 90];
    return bg;
  });
  T.bingo = tex(64, 64, (x, y) => {
    const gx = x % 8; const gy = y % 8;
    if (gx === 0 || gy === 0) return [30, 30, 30];
    return (((x >> 3) * 3 + (y >> 3)) % 7 === 0) ? [220, 190, 60] : [230, 226, 210];
  });
  T.caldeira = tex(64, 64, (x, y) => ((y & 15) < 2 ? [60, 40, 30] : shade([130, 60, 40], 0.75 + nz(x, y) * 0.35)));
  T.cerca = tex(64, 64, (x, y) => shade(mix([40, 70, 44], [216, 222, 226], nz(x >> 1, y >> 1) > 0.72 ? 0.8 : 0), 0.8 + nz(x, y) * 0.3));
  T.tijolo = tex(64, 64, (x, y) => { const row = y >> 3; const e = (y & 7) === 0 || ((x + (row & 1) * 8) & 15) === 0; return e ? [70, 66, 60] : shade([120, 60, 44], 0.85 + nz(x, y) * 0.2); });
  return T;
}

// ------------------------------------------------------------------ cena (lista de triângulos)
export function createScene() { return { tris: [] }; }

// quad a-b-c-d (sentido qualquer), subdividido pra luz por vértice ter degradê
export function addQuad(scene, a, b, c, d, texRef, opts = {}) {
  const u0 = opts.uv?.[0] ?? 0; const v0 = opts.uv?.[1] ?? 0;
  let u1 = opts.uv?.[2]; let v1 = opts.uv?.[3];
  const lenU = Math.hypot(...sub(b, a)); const lenV = Math.hypot(...sub(d, a));
  const rep = opts.rep ?? 1; // metros por repetição da textura
  if (u1 === undefined) u1 = opts.stretch ? 1 : lenU / rep;
  if (v1 === undefined) v1 = opts.stretch ? 1 : lenV / rep;
  const nu = opts.sub?.[0] ?? Math.max(1, Math.min(10, Math.round(lenU / 0.9)));
  const nv = opts.sub?.[1] ?? Math.max(1, Math.min(10, Math.round(lenV / 0.9)));
  const P = (s, t) => [
    a[0] + (b[0] - a[0]) * s + (d[0] - a[0]) * t + (c[0] - b[0] - d[0] + a[0]) * s * t,
    a[1] + (b[1] - a[1]) * s + (d[1] - a[1]) * t + (c[1] - b[1] - d[1] + a[1]) * s * t,
    a[2] + (b[2] - a[2]) * s + (d[2] - a[2]) * t + (c[2] - b[2] - d[2] + a[2]) * s * t,
  ];
  const n = norm(cross(sub(b, a), sub(d, a)));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const s0 = i / nu; const s1 = (i + 1) / nu; const t0 = j / nv; const t1 = (j + 1) / nv;
    const p00 = P(s0, t0); const p10 = P(s1, t0); const p11 = P(s1, t1); const p01 = P(s0, t1);
    const uv = (s, t) => [u0 + (u1 - u0) * s, v0 + (v1 - v0) * t];
    const base = { tex: texRef, n, emissive: opts.emissive || 0, tint: opts.tint || null, tag: opts.tag || null };
    scene.tris.push({ ...base, p: [p00, p10, p11], uv: [uv(s0, t0), uv(s1, t0), uv(s1, t1)] });
    scene.tris.push({ ...base, p: [p00, p11, p01], uv: [uv(s0, t0), uv(s1, t1), uv(s0, t1)] });
  }
}
// caixa (móveis): faces de fora; `skip` = lista de faces que não precisa ('bottom', 'top'...)
export function addBox(scene, min, max, texRef, opts = {}) {
  const [x0, y0, z0] = min; const [x1, y1, z1] = max;
  const sk = new Set(opts.skip || ['bottom']);
  const o = { ...opts };
  const tt = opts.topTex || texRef;
  if (!sk.has('top')) addQuad(scene, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], tt, o);
  if (!sk.has('bottom')) addQuad(scene, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], texRef, o);
  if (!sk.has('front')) addQuad(scene, [x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1], texRef, o);
  if (!sk.has('back')) addQuad(scene, [x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0], texRef, o);
  if (!sk.has('left')) addQuad(scene, [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0], texRef, o);
  if (!sk.has('right')) addQuad(scene, [x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1], texRef, o);
}

// ------------------------------------------------------------------ luz (por vértice)
export function lightAt(p, n, lights, ambient) {
  let r = ambient[0]; let g = ambient[1]; let b = ambient[2];
  for (const L of lights) {
    if (L.off) continue;
    const d = sub(L.p, p); const dist = Math.hypot(d[0], d[1], d[2]);
    if (dist > L.r) continue;
    const att = (1 - dist / L.r) ** 2;
    const nd = Math.abs(dot(n, [d[0] / dist, d[1] / dist, d[2] / dist]));
    const k = att * (0.35 + 0.65 * nd) * (L.i ?? 1);
    r += L.c[0] * k; g += L.c[1] * k; b += L.c[2] * k;
  }
  return [Math.min(1.7, r), Math.min(1.7, g), Math.min(1.7, b)];
}
export function bakeLighting(scene, lights, ambient) {
  for (const t of scene.tris) {
    if (t.emissive) { t.l = [[t.emissive, t.emissive, t.emissive], [t.emissive, t.emissive, t.emissive], [t.emissive, t.emissive, t.emissive]]; continue; }
    t.l = t.p.map((p) => lightAt(p, t.n, lights, ambient));
  }
}

// ------------------------------------------------------------------ câmera
export function makeCamera(pos, look, fovDeg = 60) {
  const f = norm(sub(look, pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const focal = (RH / 2) / Math.tan((fovDeg * Math.PI) / 360);
  return { pos, f, r, u, focal };
}
// mundo → câmera (x direita, y cima, z frente)
function toCam(cam, p) { const d = sub(p, cam.pos); return [dot(d, cam.r), dot(d, cam.u), dot(d, cam.f)]; }
export function project(cam, p) {
  const c = toCam(cam, p);
  if (c[2] < 0.05) return null;
  return { x: RW / 2 + (c[0] / c[2]) * cam.focal, y: RH / 2 - (c[1] / c[2]) * cam.focal, z: c[2] };
}
// raio da tela até o chão (y = h) — pra "clicar no chão e andar"
export function screenToFloor(cam, sx, sy, h = 0) {
  const x = (sx - RW / 2) / cam.focal; const y = -(sy - RH / 2) / cam.focal;
  const dir = [cam.f[0] + cam.r[0] * x + cam.u[0] * y, cam.f[1] + cam.r[1] * x + cam.u[1] * y, cam.f[2] + cam.r[2] * x + cam.u[2] * y];
  if (Math.abs(dir[1]) < 1e-4) return null;
  const t = (h - cam.pos[1]) / dir[1];
  if (t < 0) return null;
  return [cam.pos[0] + dir[0] * t, h, cam.pos[2] + dir[2] * t];
}

// ------------------------------------------------------------------ alvo de render
export function createTarget() {
  return { color: new Uint8ClampedArray(RW * RH * 4), depth: new Float32Array(RW * RH) };
}
export function clearTarget(t, rgb = [8, 10, 14]) {
  const c = t.color;
  for (let i = 0; i < RW * RH; i++) { c[i * 4] = rgb[0]; c[i * 4 + 1] = rgb[1]; c[i * 4 + 2] = rgb[2]; c[i * 4 + 3] = 255; }
  t.depth.fill(0);
}
export function copyTarget(src, dst) { dst.color.set(src.color); dst.depth.set(src.depth); }

// recorte no plano perto (z = NEAR) em espaço de câmera
const NEAR = 0.08;
function clipNear(vs) {
  const out = [];
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i]; const b = vs[(i + 1) % vs.length];
    const ain = a.c[2] >= NEAR; const bin = b.c[2] >= NEAR;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (NEAR - a.c[2]) / (b.c[2] - a.c[2]);
      out.push({
        c: [a.c[0] + (b.c[0] - a.c[0]) * t, a.c[1] + (b.c[1] - a.c[1]) * t, NEAR],
        uv: [a.uv[0] + (b.uv[0] - a.uv[0]) * t, a.uv[1] + (b.uv[1] - a.uv[1]) * t],
        l: [a.l[0] + (b.l[0] - a.l[0]) * t, a.l[1] + (b.l[1] - a.l[1]) * t, a.l[2] + (b.l[2] - a.l[2]) * t],
      });
    }
  }
  return out;
}

// desenha a cena no alvo. opts.fog = { color:[r,g,b], near, far }
export function renderScene(target, scene, cam, opts = {}) {
  const fog = opts.fog || null;
  for (const t of scene.tris) {
    const vs = [0, 1, 2].map((k) => ({ c: toCam(cam, t.p[k]), uv: t.uv[k], l: t.l ? t.l[k] : [1, 1, 1] }));
    let poly = vs;
    if (vs[0].c[2] < NEAR || vs[1].c[2] < NEAR || vs[2].c[2] < NEAR) {
      if (vs[0].c[2] < NEAR && vs[1].c[2] < NEAR && vs[2].c[2] < NEAR) continue;
      poly = clipNear(vs);
      if (poly.length < 3) continue;
    }
    const sv = poly.map((v) => ({
      x: Math.round(RW / 2 + (v.c[0] / v.c[2]) * cam.focal), // grudado no pixel: o tremor do PS1
      y: Math.round(RH / 2 - (v.c[1] / v.c[2]) * cam.focal),
      zi: 1 / v.c[2], u: v.uv[0], v: v.uv[1], l: v.l,
    }));
    for (let k = 1; k < sv.length - 1; k++) rasterTri(target, sv[0], sv[k], sv[k + 1], t, fog, opts);
  }
}

function rasterTri(T, a, b, c, tri, fog, opts) {
  const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  if (area === 0) return;
  const minX = Math.max(0, Math.min(a.x, b.x, c.x)); const maxX = Math.min(RW - 1, Math.max(a.x, b.x, c.x));
  const minY = Math.max(0, Math.min(a.y, b.y, c.y)); const maxY = Math.min(RH - 1, Math.max(a.y, b.y, c.y));
  if (minX > maxX || minY > maxY) return;
  const inv = 1 / area;
  const tx = tri.tex; const tw = tx.w; const th = tx.h; const td = tx.data;
  const tint = tri.tint; const shadowMode = opts.shadow || tri.shadow;
  const col = T.color; const dep = T.depth;
  const fr = fog ? fog.color[0] : 0; const fg = fog ? fog.color[1] : 0; const fb = fog ? fog.color[2] : 0;
  const fnear = fog ? fog.near : 0; const ffar = fog ? fog.far : 1;
  for (let y = minY; y <= maxY; y++) {
    const py = y + 0.5;
    for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5;
      let w0 = ((b.x - px) * (c.y - py) - (b.y - py) * (c.x - px)) * inv;
      let w1 = ((c.x - px) * (a.y - py) - (c.y - py) * (a.x - px)) * inv;
      const w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const zi = w0 * a.zi + w1 * b.zi + w2 * c.zi;
      const idx = y * RW + x;
      if (zi <= dep[idx]) continue;
      const o = idx * 4;
      if (shadowMode) { col[o] *= 0.55; col[o + 1] *= 0.55; col[o + 2] *= 0.6; continue; }
      // textura AFIM (sem correção de perspectiva) — a textura entorta igual PS1
      const u = w0 * a.u + w1 * b.u + w2 * c.u; const v = w0 * a.v + w1 * b.v + w2 * c.v;
      let tu = Math.floor(u * tw) % tw; if (tu < 0) tu += tw;
      let tv = Math.floor(v * th) % th; if (tv < 0) tv += th;
      const ti = (tv * tw + tu) * 4;
      if (td[ti + 3] < 128) continue; // transparente (recorte)
      const lr = w0 * a.l[0] + w1 * b.l[0] + w2 * c.l[0];
      const lg = w0 * a.l[1] + w1 * b.l[1] + w2 * c.l[1];
      const lb = w0 * a.l[2] + w1 * b.l[2] + w2 * c.l[2];
      let r = td[ti] * lr; let g = td[ti + 1] * lg; let bb = td[ti + 2] * lb;
      if (tint) { r *= tint[0]; g *= tint[1]; bb *= tint[2]; }
      if (fog) {
        const z = 1 / zi;
        const k = Math.min(1, Math.max(0, (z - fnear) / (ffar - fnear)));
        r += (fr - r) * k; g += (fg - g) * k; bb += (fb - bb) * k;
      }
      col[o] = r; col[o + 1] = g; col[o + 2] = bb;
      if (!opts.noDepthWrite) dep[idx] = zi;
    }
  }
}

// ------------------------------------------------------------------ saída: 15 bits + Bayer 4x4
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.5) * 8);
export function present(target, imageData) {
  const s = target.color; const d = imageData.data;
  for (let y = 0; y < RH; y++) {
    for (let x = 0; x < RW; x++) {
      const i = (y * RW + x) * 4;
      const o = BAYER[((y & 3) << 2) | (x & 3)];
      d[i] = (Math.max(0, Math.min(255, s[i] + o)) >> 3) << 3;
      d[i + 1] = (Math.max(0, Math.min(255, s[i + 1] + o)) >> 3) << 3;
      d[i + 2] = (Math.max(0, Math.min(255, s[i + 2] + o)) >> 3) << 3;
      d[i + 3] = 255;
    }
  }
}

// ------------------------------------------------------------------ bonecos low-poly (montados de caixas, andar sem esqueleto)
// parte = { box:[min,max] em coordenadas locais, pivot:[x,y,z], tex, rot:'legL'|... }
function rotX(p, piv, a) { const s = Math.sin(a); const c = Math.cos(a); const y = p[1] - piv[1]; const z = p[2] - piv[2]; return [p[0], piv[1] + y * c - z * s, piv[2] + y * s + z * c]; }
function rotY(p, a) { const s = Math.sin(a); const c = Math.cos(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }
// part.rots = [[chaveDaPose, pivô], ...] do filho pro pai (ex.: joelho e depois quadril), pra perna dobrar de verdade
export function buildActor(parts, pose, pos, yaw, scale = 1) {
  const sc = createScene();
  const bob = pose.bob || 0; const lean = pose.lean || 0;
  for (const part of parts) {
    const local = createScene();
    addBox(local, part.box[0], part.box[1], part.tex, { skip: part.skip || ['bottom'], sub: [1, 1], stretch: true, tint: part.tint });
    const rots = part.rots || (part.rot ? [[part.rot, part.pivot]] : []);
    const upper = part.upper;
    for (const t of local.tris) {
      t.p = t.p.map((p) => {
        let q = p;
        for (const [key, piv] of rots) { const a = pose[key] || 0; if (a) q = rotX(q, piv, a); }
        if (upper && lean) q = rotX(q, [0, 0.85, 0], lean); // tronco inclina pra frente quando corre
        q = [q[0], q[1] + (part.foot ? 0 : bob), q[2]];
        q = rotY([q[0] * scale, q[1] * scale, q[2] * scale], yaw);
        return [q[0] + pos[0], q[1] + pos[1], q[2] + pos[2]];
      });
      t.n = norm(cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0])));
      sc.tris.push(t);
    }
  }
  return sc;
}
export function litActor(scene, lights, ambient) { bakeLighting(scene, lights, ambient); return scene; }
