// PEGA-VARETAS (estátua III) — a mesa da cozinha, um monte de varetas coloridas caídas umas por cima das outras.
// Clica numa vareta e ARRASTA ela devagar pra fora (uns 40 pontos de distância). Se ela tiver outra vareta por
// cima, ou se você puxar rápido demais, o monte mexe: perdeu uma vez. 3 vezes = perdeu.
// Por baixo de tudo tem 6 varetas de madeira da própria mesa, deitadas em fila, umas inteiras e umas
// quebradas no meio. Tirou todas as coloridas: sobram só as 6, e elas são a pista (um hexagrama).
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 320; const H = 200;
const HEX = [1, 1, 0, 1, 0, 0]; // de baixo pra cima: 1 = inteira, 0 = quebrada (o mesmo da pista no servidor)
const COLORS = ['#d23a32', '#2f9a44', '#2f6fd0', '#e8b820', '#1a1a1a'];
const PULL = 40; // quanto tem que arrastar pra fora
const MAX_SPEED = 170; // rápido demais = a mão tremeu

const segDist = (a, b) => {
  // menor distância entre dois segmentos (a.x1,a.y1)-(a.x2,a.y2) e b
  const d = (px, py, s) => {
    const vx = s.x2 - s.x1; const vy = s.y2 - s.y1; const l = vx * vx + vy * vy || 1;
    const k = Math.max(0, Math.min(1, ((px - s.x1) * vx + (py - s.y1) * vy) / l));
    return Math.hypot(px - (s.x1 + k * vx), py - (s.y1 + k * vy));
  };
  const cross = (s, q) => {
    const o = (ax, ay, bx, by, cx, cy) => Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
    return o(s.x1, s.y1, s.x2, s.y2, q.x1, q.y1) !== o(s.x1, s.y1, s.x2, s.y2, q.x2, q.y2) && o(q.x1, q.y1, q.x2, q.y2, s.x1, s.y1) !== o(q.x1, q.y1, q.x2, q.y2, s.x2, s.y2);
  };
  if (cross(a, b)) return 0;
  return Math.min(d(a.x1, a.y1, b), d(a.x2, a.y2, b), d(b.x1, b.y1, a), d(b.x2, b.y2, a));
};

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  // as 6 varetas da mesa (embaixo de tudo), em fila: a de baixo é a 1ª
  const base = HEX.map((bit, i) => {
    const y = 150 - i * 16;
    return { x1: 104, y1: y, x2: 216, y2: y, bit, z: -1, base: true };
  });
  // as coloridas, jogadas por cima (z maior = mais em cima)
  let sticks = [];
  for (let i = 0; i < 15; i++) {
    const cx = 110 + Math.random() * 100; const cy = 70 + Math.random() * 90;
    const a = Math.random() * Math.PI; const L = 70 + Math.random() * 30;
    sticks.push({ x1: cx - Math.cos(a) * L / 2, y1: cy - Math.sin(a) * L / 2, x2: cx + Math.cos(a) * L / 2, y2: cy + Math.sin(a) * L / 2, color: COLORS[i % COLORS.length], z: i });
  }
  let elapsed = 0;
  let slips = 0; let held = null; let ended = false; let msg = ''; let msgT = 0; let shakeT = 0; let doneT = 0;

  const onTop = (s) => sticks.filter((o) => o !== s && o.z > s.z && segDist(s, o) < 3.2);
  const pick = (p) => {
    // a vareta mais de cima perto do ponteiro
    let best = null; let bd = 5;
    for (const s of sticks) {
      const d = segDist(s, { x1: p.x, y1: p.y, x2: p.x + 0.01, y2: p.y });
      if (d < bd || (d < 5 && best && s.z > best.z)) { best = s; bd = d; }
    }
    return best;
  };
  const say = (m, s = 1.8) => { msg = m; msgT = s; };
  function slip(why) {
    slips += 1; shakeT = 0.5; held = null;
    noise(0.35, { f: 2200, type: 'bandpass', vol: 0.18 });
    for (const s of sticks) { const dx = (Math.random() - 0.5) * 3; const dy = (Math.random() - 0.5) * 3; s.x1 += dx; s.x2 += dx; s.y1 += dy; s.y2 += dy; }
    say(`${why} — mexeu! (${slips}/3)`);
    if (slips >= 3 && !ended) { ended = true; S.later(() => lose('MEXEU 3 VEZES'), 900); }
  }

  S.on(cv, 'pointerdown', (e) => {
    if (ended || doneT) return;
    const p = S.toGame(e);
    const s = pick(p);
    if (!s) return;
    try { cv.setPointerCapture(e.pointerId); } catch {}
    if (onTop(s).length) { slip('tinha vareta por cima'); return; }
    held = { s, start: p, last: p, lastT: performance.now(), x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2 };
    tone(500, 520, 0.05, { type: 'triangle', vol: 0.04 });
  });
  let hover = null;
  S.on(cv, 'pointermove', (e) => {
    if (!held) { hover = ended || doneT ? null : pick(S.toGame(e)); return; }
    const p = S.toGame(e);
    const now = performance.now();
    const dt = Math.max(1, now - held.lastT) / 1000;
    const sp = Math.hypot(p.x - held.last.x, p.y - held.last.y) / dt;
    held.last = p; held.lastT = now;
    if (sp > MAX_SPEED && Math.hypot(p.x - held.start.x, p.y - held.start.y) > 4) { slip('puxou rápido demais'); return; }
    const dx = p.x - held.start.x; const dy = p.y - held.start.y;
    Object.assign(held.s, { x1: held.x1 + dx, y1: held.y1 + dy, x2: held.x2 + dx, y2: held.y2 + dy });
    if (Math.random() < 0.15) noise(0.03, { f: 3000, type: 'highpass', vol: 0.03 });
    if (Math.hypot(dx, dy) >= PULL) {
      sticks = sticks.filter((o) => o !== held.s);
      held = null;
      tone(660, 990, 0.12, { type: 'triangle', vol: 0.06 });
      if (!sticks.length) { doneT = 0.01; say('sobrou só a mesa', 3); [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.3, { type: 'triangle', vol: 0.06, t: i * 0.12 })); }
      else say(`tirou uma! faltam ${sticks.length}`, 1.2);
    }
  });
  S.on(window, 'pointerup', () => {
    if (!held) return;
    // soltou no meio: a vareta volta pro lugar (sem penalidade)
    Object.assign(held.s, { x1: held.x1, y1: held.y1, x2: held.x2, y2: held.y2 });
    held = null;
  });

  S.loop((dt, t) => {
    elapsed += dt;
    if (msgT > 0) msgT -= dt;
    if (shakeT > 0) shakeT -= dt;
    if (doneT) { doneT += dt; if (doneT > 3 && !ended) { ended = true; win(); } }
    draw(t);
  });

  function stick(s, hi) {
    const ang = Math.atan2(s.y2 - s.y1, s.x2 - s.x1); const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    g.save(); g.translate(s.x1, s.y1); g.rotate(ang);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(1, 1, L, 3);
    g.fillStyle = s.color; g.fillRect(0, -1, L, 3);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(2, -1, L - 4, 1);
    g.fillStyle = '#e8dcc0'; g.fillRect(0, -1, 3, 3); g.fillRect(L - 3, -1, 3, 3);
    if (hi) { g.strokeStyle = '#fff'; g.strokeRect(-1, -2, L + 2, 5); }
    g.restore();
  }
  function draw(t) {
    const ox = shakeT > 0 ? Math.sin(t * 80) * 1.5 : 0;
    g.save(); g.translate(ox, 0);
    // mesa de madeira com toalha xadrez na ponta
    g.fillStyle = '#8a5a32'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7a4e2a'; for (let y = 6; y < H; y += 14) g.fillRect(0, y, W, 1);
    g.fillStyle = 'rgba(200,40,40,0.25)';
    for (let x = 0; x < 60; x += 10) for (let y = 0; y < H; y += 10) if (((x + y) / 10) % 2 === 0) g.fillRect(x, y, 10, 10);
    // as 6 varetas da mesa (madeira crua), inteiras ou quebradas no meio
    for (const b of base) {
      g.fillStyle = '#d8b07a';
      if (b.bit) g.fillRect(b.x1, b.y1 - 2, b.x2 - b.x1, 4);
      else { g.fillRect(b.x1, b.y1 - 2, 48, 4); g.fillRect(b.x2 - 48, b.y1 - 2, 48, 4); }
      g.fillStyle = '#a8804a'; g.fillRect(b.x1, b.y1 + 1, b.x2 - b.x1, 1);
    }
    for (const s of [...sticks].sort((a, b) => a.z - b.z)) stick(s, (held && held.s === s) || (!held && hover === s));
    g.restore();
    // placar
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, 0, W, 12);
    g.fillStyle = '#fff'; g.font = '8px monospace'; g.textAlign = 'left';
    g.fillText(`varetas: ${sticks.length}`, 5, 9);
    g.textAlign = 'right'; g.fillText(`mexeu: ${slips}/3`, W - 5, 9);
    if (elapsed < 7 && !doneT) { g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = '8px monospace'; g.fillText('clica numa vareta sem nada por cima e arrasta devagar pra fora', W / 2, H - 6); }
    if (msgT > 0 && msg) {
      g.textAlign = 'center'; g.font = 'bold 9px monospace';
      const w = g.measureText(msg).width + 12;
      g.fillStyle = 'rgba(0,0,0,0.65)'; g.fillRect(W / 2 - w / 2, 18, w, 14);
      g.fillStyle = '#fff'; g.fillText(msg, W / 2, 28);
    }
  }

  if (import.meta.env.DEV) window.__varetas = { get sticks() { return sticks; }, onTop, get slips() { return slips; } };
  return () => S.dispose();
}
