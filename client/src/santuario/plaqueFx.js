// Efeitos de tempo real das placas do santuário (nenhum deles se resolve com um print só).
//   trail — a bolinha do tênis anda pela telinha; o caminho dela escreve uma palavra em letra de mão,
//           mas o rastro some em pouco mais de um segundo (estátua I)
//   storm — relâmpago e trovão: o trovão chega N segundos depois do clarão (estátua II)
//   hop   — sílabas pulando de casa em casa numa amarelinha de giz (estátua IV)
// startPlaqueFx(fx, mount, { shake }) → stop()
import { noise, tone } from './sfx.js';

const TAU = Math.PI * 2;
function arc(cx, cy, r, a0, a1, steps = 28) {
  const pts = [];
  for (let i = 0; i <= steps; i++) { const a = a0 + ((a1 - a0) * i) / steps; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return pts;
}
// letras de mão em traço único, caixa 1×1 (y pra baixo; 0.46 = altura do x, 1 = linha de base, 0 = haste)
const GLYPH = {
  d: () => [[...arc(0.45, 0.73, 0.27, 0, -TAU), [0.72, 0.0], [0.72, 1.0]]],
  o: () => [arc(0.5, 0.73, 0.27, -Math.PI / 2, -Math.PI / 2 - TAU)],
  r: () => [[[0.3, 1.0], [0.3, 0.46], [0.3, 0.64], ...arc(0.55, 0.7, 0.25, Math.PI, Math.PI * 1.62, 10), [0.78, 0.5]]],
  m: () => [[[0.12, 1.0], [0.12, 0.46], [0.12, 0.62], ...arc(0.29, 0.62, 0.17, Math.PI, TAU, 12), [0.46, 1.0], [0.46, 0.62], ...arc(0.63, 0.62, 0.17, Math.PI, TAU, 12), [0.8, 1.0]]],
  e: () => [[[0.25, 0.73], [0.75, 0.73], ...arc(0.5, 0.73, 0.25, 0, -5.55, 30)]],
};

function makeCanvas(mount, w, h, cls) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h; cv.className = `sn-fx ${cls}`;
  mount.appendChild(cv);
  return [cv, cv.getContext('2d')];
}

export function startPlaqueFx(fx, mount, { shake } = {}) {
  if (!fx) return () => {};
  let alive = true; let raf = 0; const timers = [];
  const later = (fn, ms) => { const id = setTimeout(() => alive && fn(), ms); timers.push(id); };
  const stop = () => { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); };

  // ------------------------------------------------------------------ I: a bolinha que escreve
  if (fx.type === 'trail') {
    const W = 480; const H = 190;
    const [, g] = makeCanvas(mount, W, H, 'sn-fx-trail');
    // monta o caminho: [{x, y, pen}]
    const path = [];
    const lw = 72; const lh = 120; const x0 = (W - fx.word.length * lw) / 2; const y0 = 34;
    // o 1º ponto de cada traço é a bolinha indo até ali sem escrever (pena levantada)
    [...fx.word].forEach((ch, i) => {
      (GLYPH[ch]?.() || []).forEach((stroke) => {
        stroke.forEach(([u, v], k) => path.push({ x: x0 + i * lw + u * lw * 0.86, y: y0 + v * lh, pen: k !== 0 }));
      });
    });
    // velocidade constante: distância acumulada
    let dist = 0; const seg = [0];
    for (let i = 1; i < path.length; i++) { dist += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y); seg.push(dist); }
    const SPEED = 150; const LOOP = dist / SPEED + 2.2;
    const TAIL = SPEED * 1.3; // o rastro só mostra o último 1,3 s de caminho
    const t0 = performance.now();
    const at = (d) => {
      let i = 1; while (i < seg.length && seg[i] < d) i++;
      if (i >= seg.length) return { ...path[path.length - 1], pen: false };
      const k = (d - seg[i - 1]) / Math.max(0.001, seg[i] - seg[i - 1]);
      return { x: path[i - 1].x + (path[i].x - path[i - 1].x) * k, y: path[i - 1].y + (path[i].y - path[i - 1].y) * k, pen: path[i].pen };
    };
    const draw = (now) => {
      if (!alive) return;
      raf = requestAnimationFrame(draw);
      const t = ((now - t0) / 1000) % LOOP;
      const d = Math.min(dist, t * SPEED);
      const p = at(d);
      // telinha de fósforo verde
      g.fillStyle = '#04140a'; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(80,255,140,0.05)'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
      g.fillStyle = '#3cff8a'; g.fillRect(8, H / 2 - 22, 5, 44); g.fillRect(W - 13, H / 2 - 22, 5, 44); // raquetes paradas
      g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 3;
      // o rastro sai direto do caminho (não depende de quantos quadros por segundo a tela consegue)
      if (t * SPEED < dist + TAIL) {
        const from = Math.max(0, d - TAIL);
        let prev = at(from);
        for (let s = from + 4; s <= d; s += 4) {
          const q = at(s);
          if (q.pen) {
            const a = 1 - (d - s) / TAIL;
            g.strokeStyle = `rgba(60,255,138,${(a * 0.85).toFixed(3)})`;
            g.beginPath(); g.moveTo(prev.x, prev.y); g.lineTo(q.x, q.y); g.stroke();
          }
          prev = q;
        }
      }
      g.fillStyle = '#c8ffd8'; g.shadowColor = '#3cff8a'; g.shadowBlur = 10;
      g.fillRect(p.x - 4, p.y - 4, 8, 8); g.shadowBlur = 0;
    };
    raf = requestAnimationFrame(draw);
    return stop;
  }

  // ------------------------------------------------------------------ II: a tempestade
  if (fx.type === 'storm') {
    const W = 480; const H = 170;
    const [, g] = makeCanvas(mount, W, H, 'sn-fx-storm');
    let flash = 0; let rumble = 0; let calm = false;
    const draw = () => {
      if (!alive) return;
      raf = requestAnimationFrame(draw);
      flash = Math.max(0, flash - 0.06); rumble = Math.max(0, rumble - 0.02);
      // a janela de casa à noite, chovendo (entre ciclos a chuva estia e as estrelas aparecem)
      g.fillStyle = flash > 0.05 ? `rgba(${200 + 55 * flash},${210 + 45 * flash},255,1)` : calm ? '#071120' : '#0a1424';
      g.fillRect(0, 0, W, H);
      if (calm && flash < 0.05) {
        g.fillStyle = 'rgba(235,240,255,0.75)';
        [[64, 28], [132, 46], [204, 22], [310, 34], [388, 25], [430, 52]].forEach(([sx, sy]) => g.fillRect(sx, sy, 2, 2));
        g.beginPath(); g.arc(412, 34, 10, 0, TAU); g.fillStyle = 'rgba(245,242,220,0.22)'; g.fill();
      }
      if (flash < 0.05) {
        g.fillStyle = '#060b16'; for (let i = 0; i < 9; i++) g.fillRect(i * 56, H - 40 - (i % 3) * 18, 50, 60);
      }
      if (!calm) {
        g.strokeStyle = 'rgba(160,180,220,0.35)'; g.lineWidth = 1; g.beginPath();
        const t = performance.now() / 1000;
        for (let i = 0; i < 70; i++) { const x = (i * 71 + t * 60) % W; const y = (i * 37 + t * 420) % H; g.moveTo(x, y); g.lineTo(x - 3, y + 10); }
        g.stroke();
      }
      // a cruz da janela
      g.fillStyle = '#2a2018'; g.fillRect(W / 2 - 4, 0, 8, H); g.fillRect(0, H / 2 - 4, W, 8);
      g.strokeStyle = '#2a2018'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
      if (rumble > 0) { g.fillStyle = `rgba(0,0,0,${rumble * 0.25})`; g.fillRect(0, 0, W, H); }
    };
    raf = requestAnimationFrame(draw);
    const waits = fx.waits || [];
    const run = (i) => {
      if (i >= waits.length) {
        // fim das 8 letras: a chuva para, um sino distante bate duas vezes e a tempestade recomeça do zero
        calm = true;
        tone(523.25, 520, 1.4, { type: 'sine', vol: 0.035 });
        later(() => tone(392.0, 390, 1.6, { type: 'sine', vol: 0.03 }), 900);
        later(() => { calm = false; later(() => run(0), 2200); }, 4500);
        return;
      }
      flash = 1; noise(0.25, { f: 3000, type: 'highpass', vol: 0.08 });
      later(() => { flash = 0.8; }, 110);
      later(() => {
        rumble = 1; shake?.();
        noise(1.6, { f: 140, type: 'lowpass', vol: 0.5 }); noise(1.1, { f: 320, type: 'lowpass', vol: 0.22, t: 0.08 });
        later(() => run(i + 1), 2300);
      }, waits[i] * 1000);
    };
    later(() => run(0), 2600);
    return stop;
  }

  // ------------------------------------------------------------------ IV: a amarelinha
  if (fx.type === 'hop') {
    const W = 260; const H = 420; // 6 fileiras de casas + o céu em cima
    const [, g] = makeCanvas(mount, W, H, 'sn-fx-hop');
    // casas de baixo pra cima: 1, 2, 3, (4 5), 6, (7 8), céu
    const B = 54; const cx = W / 2;
    const boxes = [];
    const rowY = (r) => H - 20 - (r + 1) * B;
    boxes.push({ x: cx - B / 2, y: rowY(0) }); boxes.push({ x: cx - B / 2, y: rowY(1) }); boxes.push({ x: cx - B / 2, y: rowY(2) });
    boxes.push({ x: cx - B, y: rowY(3) }); boxes.push({ x: cx, y: rowY(3) });
    boxes.push({ x: cx - B / 2, y: rowY(4) });
    boxes.push({ x: cx - B, y: rowY(5) }); boxes.push({ x: cx, y: rowY(5) });
    let cur = -1; let curAt = 0;
    const syl = fx.syl || [];
    const hop = (i) => {
      if (i >= syl.length) { cur = -1; later(() => hop(0), 3200); return; }
      cur = i; curAt = performance.now();
      tone(330 + i * 18, 300 + i * 18, 0.08, { type: 'triangle', vol: 0.05 }); noise(0.06, { f: 900, vol: 0.06 });
      later(() => hop(i + 1), 950);
    };
    const draw = (now) => {
      if (!alive) return;
      raf = requestAnimationFrame(draw);
      g.fillStyle = '#5a554d'; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 160; i++) g.fillRect((i * 97) % W, (i * 53) % H, 2, 2);
      g.strokeStyle = 'rgba(240,236,226,0.85)'; g.lineWidth = 3;
      boxes.forEach((b) => g.strokeRect(b.x + 2, b.y + 2, B - 4, B - 4));
      g.beginPath(); g.arc(cx, rowY(5) + 2, B, Math.PI, TAU); g.stroke(); // o céu
      if (cur >= 0) {
        const b = boxes[cur]; const a = Math.max(0, 1 - (now - curAt) / 900);
        g.fillStyle = `rgba(255,236,170,${0.25 * a})`; g.fillRect(b.x + 4, b.y + 4, B - 8, B - 8);
        g.fillStyle = `rgba(250,248,240,${Math.min(1, a * 1.6)})`;
        g.font = 'bold 18px "Cinzel", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(syl[cur], b.x + B / 2, b.y + B / 2);
      }
    };
    raf = requestAnimationFrame(draw);
    later(() => hop(0), 1800);
    return stop;
  }
  return stop;
}
