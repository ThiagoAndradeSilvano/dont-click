// O cenário do santuário: uma gruta sagrada, lá embaixo da mina.
// Uma abertura no teto deixa entrar luz dourada-esverdeada; do fundo cai uma cachoeira fina num lago redondo
// em volta do altar; musgo nas pedras, cipós pendurados balançando, samambaias na frente, vaga-lumes, gotas
// pingando do teto e fazendo ondinha na água. Tudo desenhado no código (com camada parada em cache).
// Se o dono mandar a pintura (/santuario/salao.webp), ela vira o fundo e o código só anima por cima
// (luz, vaga-lumes, gotas). /santuario/frente.png (transparente) entra na frente das estátuas? Não: na frente
// do cenário, atrás das estátuas — a moldura de folhas fica no canvas de cima (sn-fg).
import { RING } from './ring.js';

export function createScenery(bgCanvas, fgCanvas, host, getState) {
  const g = bgCanvas.getContext('2d');
  const f = fgCanvas.getContext('2d');
  let W = 0; let H = 0; let k = 1;
  let staticLayer = null;
  let paint = null; let paintFront = null;
  const imP = new Image(); imP.onload = () => { paint = imP; staticLayer = null; host.classList.add('has-art'); };
  let dryLayer = null; imP.src = '/santuario/salao.webp';
  const imF = new Image(); imF.onload = () => { paintFront = imF; }; imF.src = '/santuario/frente.png';

  // ---- elementos que mexem
  const seed = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const vines = Array.from({ length: 13 }, (_, i) => ({ x: (i + 0.5) / 13 + (seed(i) - 0.5) * 0.05, len: 0.12 + seed(i + 9) * 0.26, ph: seed(i + 3) * 6, leaves: 5 + Math.floor(seed(i + 5) * 6) }));
  const flies = Array.from({ length: 26 }, (_, i) => ({ x: seed(i + 40), y: 0.25 + seed(i + 70) * 0.55, ph: seed(i + 90) * 6, sp: 0.2 + seed(i + 11) * 0.5 }));
  const dust = Array.from({ length: 50 }, (_, i) => ({ x: seed(i + 200), y: seed(i + 300), v: 0.004 + seed(i + 400) * 0.01, r: seed(i + 500) * 1.4 + 0.3, p: seed(i) * 6 }));
  const ripples = []; // { x, y, t } em fração do lago
  let dripT = 1.2;
  const POOL = { x: 0.5, y: 0.745, rx: 0.17, ry: 0.06 };
  // a Junção mexe aqui: a cachoeira seca (fall 1→0) e o lago escoa mostrando a escada branca (drain 0→1)
  const fx = { fall: 1, fallTo: 1, drain: 0, drainTo: 0 };
  const FALL = { x: 0.5, top: 0.16, w: 0.034 };

  function resize() {
    const r = host.getBoundingClientRect();
    k = Math.min(2, window.devicePixelRatio || 1) * 0.75;
    const w = Math.max(2, Math.round(r.width * k)); const h = Math.max(2, Math.round(r.height * k));
    if (w === W && h === H) return;
    W = w; H = h;
    bgCanvas.width = W; bgCanvas.height = H; fgCanvas.width = W; fgCanvas.height = H;
    staticLayer = null;
  }

  // ---------------------------------------------------------- camada parada (pedra, musgo, chão, beira do lago)
  function buildStatic() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const s = c.getContext('2d');
    if (paint) {
      const sc = Math.max(W / paint.width, H / paint.height);
      const ox = (W - paint.width * sc) / 2; const oy = (H - paint.height * sc) / 2;
      s.drawImage(paint, ox, oy, paint.width * sc, paint.height * sc);
      staticLayer = c;
      // a mesma pintura sem a cachoeira: a faixa da água recebe a pedra que fica logo do lado, com borda macia
      const d = document.createElement('canvas'); d.width = W; d.height = H;
      const dc = d.getContext('2d');
      const fx0 = ox + paint.width * sc * 0.5; const sw = paint.width * sc * 0.034;
      const y0 = oy + paint.height * sc * 0.13; const y1 = oy + paint.height * sc * 0.705;
      const strip = document.createElement('canvas'); strip.width = Math.ceil(sw * 2); strip.height = Math.ceil(y1 - y0);
      const sc2 = strip.getContext('2d');
      sc2.drawImage(c, fx0 - sw * 3.2, y0, sw * 2, y1 - y0, 0, 0, sw * 2, y1 - y0);
      sc2.globalCompositeOperation = 'destination-in';
      const mg = sc2.createLinearGradient(0, 0, sw * 2, 0);
      mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(0.3, 'rgba(0,0,0,1)'); mg.addColorStop(0.7, 'rgba(0,0,0,1)'); mg.addColorStop(1, 'rgba(0,0,0,0)');
      sc2.fillStyle = mg; sc2.fillRect(0, 0, sw * 2, y1 - y0);
      const vg = sc2.createLinearGradient(0, 0, 0, y1 - y0);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.06, 'rgba(0,0,0,1)'); vg.addColorStop(0.9, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)');
      sc2.fillStyle = vg; sc2.fillRect(0, 0, sw * 2, y1 - y0);
      dc.drawImage(strip, fx0 - sw, y0);
      dryLayer = d;
      return;
    }
    // céu da gruta: verde muito escuro, mais claro perto da abertura
    const bg = s.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#071512'); bg.addColorStop(0.5, '#0c1d18'); bg.addColorStop(1, '#0a120e');
    s.fillStyle = bg; s.fillRect(0, 0, W, H);
    const glow = s.createRadialGradient(W * 0.5, 0, 10, W * 0.5, H * 0.1, W * 0.55);
    glow.addColorStop(0, 'rgba(210,235,170,0.35)'); glow.addColorStop(1, 'rgba(210,235,170,0)');
    s.fillStyle = glow; s.fillRect(0, 0, W, H);
    // paredes de rocha: arcos grandes nos lados e no fundo
    const rock = (pts, col) => { s.fillStyle = col; s.beginPath(); pts.forEach(([x, y], i) => (i ? s.lineTo(x * W, y * H) : s.moveTo(x * W, y * H))); s.closePath(); s.fill(); };
    rock([[0, 0], [0.36, 0], [0.33, 0.06], [0.2, 0.1], [0.12, 0.3], [0.08, 0.62], [0, 0.7]], '#0f1a15');
    rock([[1, 0], [0.64, 0], [0.67, 0.06], [0.8, 0.1], [0.88, 0.3], [0.92, 0.62], [1, 0.7]], '#0f1a15');
    // a parede do fundo com a fenda da cachoeira
    rock([[0.12, 0.3], [0.2, 0.12], [0.4, 0.07], [0.6, 0.07], [0.8, 0.12], [0.88, 0.3], [0.92, 0.62], [0.08, 0.62]], '#13211b');
    // blocos/estrias na pedra
    s.strokeStyle = 'rgba(160,190,150,0.06)'; s.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      const x = seed(i + 600) * W; const y = (0.1 + seed(i + 700) * 0.5) * H; const l = (0.03 + seed(i + 800) * 0.08) * W;
      s.beginPath(); s.moveTo(x, y); s.quadraticCurveTo(x + l / 2, y + (seed(i) - 0.5) * 8 * k, x + l, y + (seed(i + 1) - 0.5) * 6 * k); s.stroke();
    }
    // fenda iluminada atrás da cachoeira
    const crack = s.createLinearGradient(W * (FALL.x - 0.05), 0, W * (FALL.x + 0.05), 0);
    crack.addColorStop(0, 'rgba(0,0,0,0)'); crack.addColorStop(0.5, 'rgba(120,200,170,0.22)'); crack.addColorStop(1, 'rgba(0,0,0,0)');
    s.fillStyle = crack; s.fillRect(W * (FALL.x - 0.05), H * FALL.top, W * 0.1, H * (POOL.y - FALL.top));
    // musgo: manchas verdes em degradê pelas pedras (mais embaixo, mais musgo)
    for (let i = 0; i < 120; i++) {
      const x = seed(i + 1000) * W; const y = (0.15 + Math.pow(seed(i + 1100), 0.6) * 0.55) * H; const r = (6 + seed(i + 1200) * 26) * k;
      const m = s.createRadialGradient(x, y, 0, x, y, r);
      const gC = seed(i + 1300) < 0.5 ? '90,150,70' : '60,120,60';
      m.addColorStop(0, `rgba(${gC},${0.22 + seed(i) * 0.2})`); m.addColorStop(1, `rgba(${gC},0)`);
      s.fillStyle = m; s.beginPath(); s.arc(x, y, r, 0, Math.PI * 2); s.fill();
    }
    // chão: pedra com anel gravado, musgo nas juntas, grama nas bordas
    const floor = s.createLinearGradient(0, H * 0.6, 0, H);
    floor.addColorStop(0, '#1a231c'); floor.addColorStop(1, '#0e140f');
    s.fillStyle = floor; s.beginPath(); s.moveTo(0, H * 0.7); s.lineTo(W * 0.08, H * 0.62); s.lineTo(W * 0.92, H * 0.62); s.lineTo(W, H * 0.7); s.lineTo(W, H); s.lineTo(0, H); s.closePath(); s.fill();
    s.strokeStyle = 'rgba(190,200,160,0.12)'; s.lineWidth = 1.5 * k;
    for (const m of [1.85, 1.45]) { s.beginPath(); s.ellipse(W * POOL.x, H * POOL.y, W * POOL.rx * m, H * POOL.ry * m, 0, 0, Math.PI * 2); s.stroke(); }
    for (let i = 0; i < 24; i++) { // lajes radiais
      const a = (i / 24) * Math.PI * 2;
      s.beginPath(); s.moveTo(W * POOL.x + Math.cos(a) * W * POOL.rx * 1.45, H * POOL.y + Math.sin(a) * H * POOL.ry * 1.45);
      s.lineTo(W * POOL.x + Math.cos(a) * W * POOL.rx * 1.85, H * POOL.y + Math.sin(a) * H * POOL.ry * 1.85); s.stroke();
    }
    for (let i = 0; i < 70; i++) { // tufos de grama e musgo no chão
      const x = seed(i + 1500) * W; const y = (0.64 + seed(i + 1600) * 0.34) * H;
      const near = Math.hypot((x / W - POOL.x) / POOL.rx, (y / H - POOL.y) / POOL.ry);
      if (near < 1.3) continue;
      s.strokeStyle = `rgba(${70 + seed(i) * 50},${130 + seed(i + 2) * 70},${60 + seed(i + 4) * 30},0.7)`; s.lineWidth = 1 * k;
      for (let j = 0; j < 5; j++) { s.beginPath(); s.moveTo(x + j * 2 * k, y); s.quadraticCurveTo(x + j * 2 * k + (seed(i + j) - 0.5) * 6 * k, y - 6 * k, x + j * 2 * k + (seed(i + j + 7) - 0.5) * 10 * k, y - (8 + seed(i + j + 3) * 8) * k); s.stroke(); }
    }
    // beira do lago: pedras arredondadas com musgo
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2; const rr = 1.06 + seed(i + 1800) * 0.08;
      const x = W * POOL.x + Math.cos(a) * W * POOL.rx * rr; const y = H * POOL.y + Math.sin(a) * H * POOL.ry * rr;
      const sz = (5 + seed(i + 1900) * 6) * k;
      s.fillStyle = '#2a332c'; s.beginPath(); s.ellipse(x, y, sz * 1.3, sz * 0.7, 0, 0, Math.PI * 2); s.fill();
      s.fillStyle = 'rgba(100,160,80,0.55)'; s.beginPath(); s.ellipse(x - sz * 0.2, y - sz * 0.3, sz * 0.8, sz * 0.35, 0, 0, Math.PI * 2); s.fill();
    }
    staticLayer = c;
  }

  // ---------------------------------------------------------- desenho a cada quadro
  function draw(t, dt) {
    resize();
    if (!staticLayer) buildStatic();
    const S = getState();
    fx.fall += Math.sign(fx.fallTo - fx.fall) * Math.min(Math.abs(fx.fallTo - fx.fall), dt / 3);
    fx.drain += Math.sign(fx.drainTo - fx.drain) * Math.min(Math.abs(fx.drainTo - fx.drain), dt / 4);
    g.drawImage(staticLayer, 0, 0);
    if (paint && dryLayer && fx.fall < 1) { g.globalAlpha = 1 - fx.fall; g.drawImage(dryLayer, 0, 0); g.globalAlpha = 1; }
    // luz entrando pela abertura do teto, respirando
    const breath = 0.75 + Math.sin(t * 0.6) * 0.25;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const x0 = W * (0.44 + i * 0.06); const spread = W * (0.1 + i * 0.03);
      const lg = g.createLinearGradient(0, 0, 0, H * 0.85);
      lg.addColorStop(0, `rgba(230,240,180,${0.1 * breath})`); lg.addColorStop(1, 'rgba(230,240,180,0)');
      g.fillStyle = lg; g.beginPath(); g.moveTo(x0 - W * 0.02, 0); g.lineTo(x0 + W * 0.02, 0); g.lineTo(x0 + spread, H * 0.85); g.lineTo(x0 - spread * 0.6, H * 0.85); g.fill();
    }
    // feixe em cada estátua acesa (a atual pulsa)
    if (S) S.statues.forEach((st, i) => {
      const lit = S.solved.includes(st.n) || st.n === S.statue;
      if (!lit) return;
      const x = (RING[i].x / 100) * W;
      const a = st.n === S.statue ? 0.09 + Math.sin(t * 1.4) * 0.03 : 0.045;
      const lg = g.createLinearGradient(x, 0, x, H);
      lg.addColorStop(0, `rgba(255,226,170,${a * 1.6})`); lg.addColorStop(1, 'rgba(255,226,170,0)');
      g.fillStyle = lg; g.beginPath(); g.moveTo(x - W * 0.015, 0); g.lineTo(x + W * 0.015, 0); g.lineTo(x + W * 0.07, H * 0.86); g.lineTo(x - W * 0.07, H * 0.86); g.fill();
    });
    g.restore();
    if (!paint) { if (fx.fall > 0.01) drawFall(t); if (fx.drain < 0.99) drawPool(t, dt); }
    else if (fx.drain < 0.5) drawPoolRipplesOnly(t, dt);
    if (fx.drain > 0.01) drawStairs(t);
    // vaga-lumes
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const fl of flies) {
      const x = (fl.x + Math.sin(t * fl.sp + fl.ph) * 0.03) * W; const y = (fl.y + Math.cos(t * fl.sp * 1.3 + fl.ph) * 0.03) * H;
      const on = 0.4 + 0.6 * Math.max(0, Math.sin(t * 1.7 + fl.ph * 3));
      const rg = g.createRadialGradient(x, y, 0, x, y, 6 * k);
      rg.addColorStop(0, `rgba(210,255,120,${0.9 * on})`); rg.addColorStop(1, 'rgba(210,255,120,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, 6 * k, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    for (const p of dust) {
      p.y -= p.v * dt * 4; p.x += Math.sin(t * 0.5 + p.p) * 0.0003;
      if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      g.fillStyle = `rgba(230,240,200,${0.12 + 0.1 * Math.sin(t + p.p)})`;
      g.beginPath(); g.arc(p.x * W, p.y * H, p.r * k, 0, Math.PI * 2); g.fill();
    }
    drawFront(t);
  }

  function drawFall(t) {
    g.save(); g.globalAlpha = Math.min(1, fx.fall * 1.4);
    const x = W * FALL.x; const w = W * FALL.w * (0.15 + 0.85 * fx.fall); const top = H * FALL.top; const bot = H * (POOL.y - POOL.ry * 0.3);
    const wg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    wg.addColorStop(0, 'rgba(150,220,210,0.15)'); wg.addColorStop(0.5, 'rgba(210,250,240,0.55)'); wg.addColorStop(1, 'rgba(150,220,210,0.15)');
    g.fillStyle = wg; g.beginPath(); g.moveTo(x - w * 0.3, top); g.lineTo(x + w * 0.3, top); g.lineTo(x + w * 0.55, bot); g.lineTo(x - w * 0.55, bot); g.fill();
    // fios de água descendo
    g.strokeStyle = 'rgba(240,255,250,0.5)'; g.lineWidth = Math.max(1, k * 0.9);
    for (let i = 0; i < 9; i++) {
      const xx = x + (i / 8 - 0.5) * w * 0.9;
      const off = ((t * 0.9 + i * 0.37) % 1) * (bot - top);
      g.beginPath(); g.moveTo(xx, top + off); g.lineTo(xx + (i % 2 ? 0.5 : -0.5) * k, Math.min(bot, top + off + (bot - top) * 0.18)); g.stroke();
    }
    // espuma e névoa onde cai
    for (let i = 0; i < 14; i++) {
      const a = t * 2 + i;
      const fx = x + Math.sin(a * 1.7) * w * 0.9; const fy = bot + Math.cos(a) * 3 * k;
      g.fillStyle = `rgba(235,255,250,${0.25 + 0.2 * Math.sin(a * 3)})`;
      g.beginPath(); g.ellipse(fx, fy, (4 + (i % 3) * 2) * k, 2 * k, 0, 0, Math.PI * 2); g.fill();
    }
    const mist = g.createRadialGradient(x, bot, 0, x, bot, w * 3);
    mist.addColorStop(0, 'rgba(220,250,240,0.25)'); mist.addColorStop(1, 'rgba(220,250,240,0)');
    g.fillStyle = mist; g.beginPath(); g.arc(x, bot, w * 3, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function drawPool(t, dt) {
    const cx = W * POOL.x; const cy = H * POOL.y; const rx = W * POOL.rx; const ry = H * POOL.ry;
    if (fx.drain > 0.01) drawBasin();
    const shrink = 1 - fx.drain * 0.9;
    g.save();
    g.globalAlpha = 1 - fx.drain;
    g.beginPath(); g.ellipse(cx, cy, rx * shrink, ry * shrink, 0, 0, Math.PI * 2); g.clip();
    const wg = g.createLinearGradient(0, cy - ry, 0, cy + ry);
    wg.addColorStop(0, '#1c4a46'); wg.addColorStop(0.5, '#123a3a'); wg.addColorStop(1, '#0b2626');
    g.fillStyle = wg; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    // reflexo da luz do teto e da cachoeira
    const rf = g.createRadialGradient(cx, cy - ry * 0.3, 0, cx, cy - ry * 0.3, rx * 0.8);
    rf.addColorStop(0, 'rgba(200,240,200,0.28)'); rf.addColorStop(1, 'rgba(200,240,200,0)');
    g.fillStyle = rf; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    // brilho da água (cáusticas): linhas onduladas que andam
    g.strokeStyle = 'rgba(190,255,240,0.22)'; g.lineWidth = Math.max(1, k * 0.8);
    for (let i = 0; i < 7; i++) {
      const yy = cy - ry + ((i + 0.5) / 7) * ry * 2;
      g.beginPath();
      for (let x = cx - rx; x <= cx + rx; x += 4 * k) {
        const y = yy + Math.sin(x / (14 * k) + t * 1.8 + i) * 1.4 * k;
        if (x === cx - rx) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.setLineDash([6 * k, 10 * k]); g.lineDashOffset = -t * 12 * k; g.stroke();
    }
    g.setLineDash([]);
    drawRipples(cx, cy, rx, ry, t, dt);
    // vitórias-régias
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + 0.4; const px = cx + Math.cos(a) * rx * 0.7 + Math.sin(t * 0.3 + i) * 2 * k; const py = cy + Math.sin(a) * ry * 0.6;
      g.fillStyle = '#3f7a3a'; g.beginPath(); g.ellipse(px, py, 7 * k, 3 * k, 0, 0.3, Math.PI * 2 - 0.1); g.lineTo(px, py); g.fill();
      if (i % 2 === 0) { g.fillStyle = '#f0d8e8'; g.beginPath(); g.arc(px + 2 * k, py - 1 * k, 1.8 * k, 0, Math.PI * 2); g.fill(); }
    }
    g.restore();
    g.strokeStyle = 'rgba(200,240,220,0.25)'; g.lineWidth = 1 * k;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  }
  // o fundo do lago sem água: pedra molhada, musgo escorrido
  function drawBasin() {
    const cx = W * POOL.x; const cy = H * POOL.y; const rx = W * POOL.rx; const ry = H * POOL.ry;
    g.save();
    g.globalAlpha = Math.min(1, fx.drain * 2);
    const bg = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
    bg.addColorStop(0, '#191c17'); bg.addColorStop(0.7, '#262a22'); bg.addColorStop(1, '#353a2e');
    g.fillStyle = bg; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(95,143,69,0.5)'; g.lineWidth = 2 * k;
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; g.beginPath(); g.ellipse(cx, cy, rx * (0.86 - (i % 3) * 0.04), ry * (0.86 - (i % 3) * 0.04), 0, a, a + 0.35); g.stroke(); }
    g.restore();
  }
  // a escada de mármore branco no meio do lago seco, limpa demais pra uma gruta, com luz fria lá embaixo
  function drawStairs(t) {
    if (paint) drawBasin();
    const cx = W * POOL.x; const cy = H * POOL.y; const ry = H * POOL.ry;
    const a = Math.max(0, Math.min(1, (fx.drain - 0.35) / 0.65));
    if (a <= 0) return;
    // a boca no chão do lago: trapézio (perto = embaixo, mais largo); os degraus descem se afastando
    const ow = W * 0.085; const oh = ry * 1.7;
    const top = cy - oh * 0.55; const bot = top + oh;
    const nearW = ow; const farW = ow * 0.78;
    g.save(); g.globalAlpha = a;
    const quad = (x1, y1, x2, y2, x3, y3, x4, y4, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); };
    quad(cx - farW / 2, top, cx + farW / 2, top, cx + nearW / 2, bot, cx - nearW / 2, bot, '#0a0c0e');
    // degraus: de perto (embaixo, claro, largo) pra longe (em cima, menor, mais fundo)
    const n = 7;
    const stepsW = (q) => nearW * (1 - q) + farW * 0.62 * q;
    for (let i = 0; i < n; i++) {
      const q0 = i / n; const q1 = (i + 1) / n;
      const y0 = bot - q0 * oh * 0.92; const y1 = bot - q1 * oh * 0.92;
      const w0 = stepsW(q0) * 0.86; const w1 = stepsW(q1) * 0.86;
      const shade = 238 - i * 20;
      // pisada (o plano de cima do degrau) e o espelho (a frente, mais escura)
      const ym = y0 - (y0 - y1) * 0.45;
      quad(cx - w0 / 2, y0, cx + w0 / 2, y0, cx + w0 / 2, ym, cx - w0 / 2, ym, `rgb(${shade - 40},${shade - 36},${shade - 30})`);
      quad(cx - w0 / 2, ym, cx + w0 / 2, ym, cx + w1 / 2, y1, cx - w1 / 2, y1, `rgb(${shade},${shade + 2},${Math.min(255, shade + 8)})`);
    }
    // paredes laterais de mármore
    quad(cx - farW / 2, top, cx - stepsW(1) * 0.43, top + oh * 0.08, cx - nearW * 0.43, bot, cx - nearW / 2, bot, '#d9dde2');
    quad(cx + farW / 2, top, cx + stepsW(1) * 0.43, top + oh * 0.08, cx + nearW * 0.43, bot, cx + nearW / 2, bot, '#c3c8ce');
    // luz fluorescente fria vindo do fundo, zumbindo (pisca de vez em quando)
    const flick = Math.sin(t * 37) > 0.97 ? 0.55 : 1;
    const lg = g.createRadialGradient(cx, top + oh * 0.08, 0, cx, top + oh * 0.08, ow * 0.7);
    lg.addColorStop(0, `rgba(235,245,255,${0.85 * flick})`); lg.addColorStop(1, 'rgba(235,245,255,0)');
    g.fillStyle = lg; g.fillRect(cx - ow, top - oh * 0.3, ow * 2, oh);
    g.strokeStyle = 'rgba(245,248,252,0.9)'; g.lineWidth = 1.2 * k;
    g.beginPath(); g.moveTo(cx - farW / 2, top); g.lineTo(cx + farW / 2, top); g.lineTo(cx + nearW / 2, bot); g.lineTo(cx - nearW / 2, bot); g.closePath(); g.stroke();
    // névoa fria saindo
    const mg = g.createRadialGradient(cx, top, 0, cx, top, ow * 1.6);
    mg.addColorStop(0, `rgba(220,235,250,${0.16 + 0.05 * Math.sin(t * 1.3)})`); mg.addColorStop(1, 'rgba(220,235,250,0)');
    g.fillStyle = mg; g.beginPath(); g.arc(cx, top, ow * 1.6, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function drawRipples(cx, cy, rx, ry, t, dt) {
    dripT -= dt;
    if (dripT <= 0) { dripT = 0.9 + Math.random() * 2.2; ripples.push({ x: (Math.random() - 0.5) * 1.5, y: (Math.random() - 0.5) * 1.4, t: 0 }); }
    if (Math.random() < dt * 3) ripples.push({ x: 0, y: -0.75, t: 0, small: true }); // onde a cachoeira bate
    for (const r of ripples) r.t += dt;
    while (ripples.length && ripples[0].t > 2.2) ripples.shift();
    g.lineWidth = Math.max(1, k * 0.8);
    for (const r of ripples) {
      const a = 1 - r.t / 2.2;
      g.strokeStyle = `rgba(220,255,245,${0.45 * a})`;
      const rr = (r.small ? 6 : 10) * k + r.t * (r.small ? 10 : 22) * k;
      g.beginPath(); g.ellipse(cx + r.x * rx * 0.6, cy + r.y * ry * 0.6, rr, rr * (ry / rx) * 1.4, 0, 0, Math.PI * 2); g.stroke();
    }
  }
  function drawPoolRipplesOnly(t, dt) {
    drawRipples(W * POOL.x, H * POOL.y, W * POOL.rx, H * POOL.ry, t, dt);
  }

  // ---------------------------------------------------------- frente (canvas por cima das estátuas): cipós e samambaias
  function drawFront(t) {
    f.clearRect(0, 0, W, H);
    if (paintFront) {
      const sc = Math.max(W / paintFront.width, H / paintFront.height);
      f.drawImage(paintFront, (W - paintFront.width * sc) / 2, (H - paintFront.height * sc) / 2, paintFront.width * sc, paintFront.height * sc);
    } else {
      // cipós pendurados do teto, balançando
      for (const v of vines) {
        const x0 = v.x * W; const len = v.len * H;
        const sway = Math.sin(t * 0.7 + v.ph) * 6 * k;
        f.strokeStyle = '#1f3a22'; f.lineWidth = 1.6 * k;
        f.beginPath(); f.moveTo(x0, 0); f.quadraticCurveTo(x0 + sway * 0.4, len * 0.5, x0 + sway, len); f.stroke();
        for (let j = 1; j <= v.leaves; j++) {
          const q = j / (v.leaves + 1); const lx = x0 + sway * q * q; const ly = len * q;
          f.fillStyle = j % 2 ? '#2f6a32' : '#3f8a3a';
          f.beginPath(); f.ellipse(lx + (j % 2 ? 3 : -3) * k, ly, 3.2 * k, 1.6 * k, j % 2 ? 0.6 : -0.6, 0, Math.PI * 2); f.fill();
        }
      }
      // samambaias nos cantos de baixo
      const fern = (bx, by, dir, scale, ph) => {
        for (let i = 0; i < 6; i++) {
          const ang = -Math.PI / 2 + dir * (0.25 + i * 0.22) + Math.sin(t * 0.8 + ph + i) * 0.05;
          const L = (70 + i * 8) * k * scale;
          const ex = bx + Math.cos(ang) * L; const ey = by + Math.sin(ang) * L;
          f.strokeStyle = '#173a1c'; f.lineWidth = 1.5 * k;
          f.beginPath(); f.moveTo(bx, by); f.quadraticCurveTo((bx + ex) / 2 + dir * 10 * k, (by + ey) / 2 - 10 * k, ex, ey); f.stroke();
          for (let j = 1; j < 12; j++) {
            const q = j / 12; const px = bx + (ex - bx) * q + dir * Math.sin(q * Math.PI) * 10 * k; const py = by + (ey - by) * q - Math.sin(q * Math.PI) * 10 * k;
            const lf = (1 - q) * 7 * k * scale + 1.5 * k;
            f.fillStyle = j % 2 ? '#1e5a26' : '#24682c';
            f.beginPath(); f.ellipse(px, py, lf, lf * 0.35, ang + Math.PI / 2, 0, Math.PI * 2); f.fill();
          }
        }
      };
      fern(0, H, 1, 0.75, 0); fern(W, H, -1, 0.75, 1);
    }
    // vinheta
    const vig = f.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.6)');
    f.fillStyle = vig; f.fillRect(0, 0, W, H);
  }

  return { draw, fx };
}
