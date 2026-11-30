// BOLINHA DE GUDE (estátua V) — o "triângulo" riscado no chão de terra, com 7 bolinhas dentro.
// Sua bolinha (a branca, maior) fica atrás da risca. Puxa pra trás (arrasta a partir dela, tipo estilingue),
// solta = peteleco. Bolinha que sai do triângulo é sua. 8 jogadas pra tirar todas.
// A sua joga de onde parar (se sair do campo, volta pra risca).
// O ESTRANHO: depois que tudo para, as bolinhas continuam tremendo sozinhas, de leve. A última, a olho-de-gato,
// tem um grãozinho de pólen dentro (aparece de perto quando você ganha).
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 320; const H = 200;
const TRI = [[200, 52], [255, 148], [145, 148]]; // o triângulo de giz
const R = 4.5; const RS = 6; // raio das bolinhas e da sua
const SHOTS = 8;
const COLORS = ['#3a8ad8', '#d84a3a', '#3ab85a', '#e8b830', '#9a5ad8', '#e87ab0', '#f0f0e0'];

const inTri = (x, y) => {
  const [a, b, c] = TRI;
  const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
  const d1 = s([x, y], a, b); const d2 = s([x, y], b, c); const d3 = s([x, y], c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  // bolinhas em fila dentro do triângulo; a última da lista é a olho-de-gato (o prêmio)
  const spots = [[200, 92], [188, 112], [212, 112], [176, 132], [200, 132], [224, 132], [200, 116]];
  const balls = spots.map(([x, y], i) => ({ x, y, vx: 0, vy: 0, r: R, color: COLORS[i], cat: i === spots.length - 1, out: false, jx: 0, jy: 0 }));
  const LINE_Y = 182;
  const me = { x: 70, y: LINE_Y - 6, vx: 0, vy: 0, r: RS, mine: true, jx: 0, jy: 0 };
  let shots = SHOTS; let drag = null; let moving = false; let ended = false; let captured = 0; let msg = ''; let msgT = 0; let winT = 0;
  const say = (m, s = 1.6) => { msg = m; msgT = s; };
  const all = () => [me, ...balls.filter((b) => !b.out)];

  S.on(cv, 'pointerdown', (e) => {
    if (moving || ended || winT) return;
    const p = S.toGame(e);
    if (Math.hypot(p.x - me.x, p.y - me.y) < 18) { drag = { x: p.x, y: p.y }; try { cv.setPointerCapture(e.pointerId); } catch {} }
  });
  S.on(cv, 'pointermove', (e) => { if (drag) { const p = S.toGame(e); drag.x = p.x; drag.y = p.y; } });
  S.on(window, 'pointerup', () => {
    if (!drag) return;
    const dx = me.x - drag.x; const dy = me.y - drag.y; const pull = Math.min(70, Math.hypot(dx, dy));
    drag = null;
    if (pull < 6) return;
    const k = (pull / 70) * 285 / Math.max(1, Math.hypot(dx, dy));
    me.vx = dx * k; me.vy = dy * k; moving = true; shots -= 1;
    tone(1800, 1200, 0.05, { type: 'triangle', vol: 0.06 }); noise(0.04, { f: 4000, type: 'highpass', vol: 0.06 });
  });

  S.loop((dt, t) => {
    if (msgT > 0) msgT -= dt;
    if (moving) {
      // física em passinhos: atrito na terra + batida elástica entre bolinhas
      const sub = 4; const h = dt / sub;
      for (let s = 0; s < sub; s++) {
        const list = all();
        for (const b of list) { b.x += b.vx * h; b.y += b.vy * h; const sp = Math.hypot(b.vx, b.vy); const f = Math.max(0, sp - 140 * h) / (sp || 1); b.vx *= f; b.vy *= f; }
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
          const a = list[i]; const b = list[j];
          const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy); const min = a.r + b.r;
          if (d < min && d > 0) {
            const nx = dx / d; const ny = dy / d;
            const ma = a.mine ? 1.6 : 1; const mb = b.mine ? 1.6 : 1;
            const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            if (rel > 0) {
              const imp = (2 * rel) / (ma + mb);
              a.vx -= imp * mb * nx; a.vy -= imp * mb * ny; b.vx += imp * ma * nx; b.vy += imp * ma * ny;
              tone(2600 + Math.random() * 600, 2000, 0.03, { type: 'triangle', vol: Math.min(0.08, rel / 2500) });
            }
            const over = (min - d) / 2; a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
          }
        }
        for (const b of list) { // paredes do campo
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.5; }
          if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.5; }
          if (b.y < 14 + b.r) { b.y = 14 + b.r; b.vy = Math.abs(b.vy) * 0.5; }
          if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * 0.5; }
        }
      }
      if (all().every((b) => Math.hypot(b.vx, b.vy) < 3)) {
        all().forEach((b) => { b.vx = 0; b.vy = 0; });
        moving = false;
        // quem saiu do triângulo é sua
        let got = 0;
        for (const b of balls) if (!b.out && !inTri(b.x, b.y)) { b.out = true; got += 1; captured += 1; }
        if (got) { say(got > 1 ? `pegou ${got}!` : 'pegou uma!'); [880, 1175].forEach((f, i) => tone(f, f, 0.12, { type: 'triangle', vol: 0.06, t: i * 0.08 })); }
        if (captured >= balls.length) { winT = 0.01; say('pegou todas', 3); }
        else if (shots <= 0 && !ended) { ended = true; S.later(() => lose(`ACABARAM AS JOGADAS (${captured}/7)`), 1000); }
        // a sua: se parou dentro do triângulo, tudo bem; joga de onde parou
      }
    }
    // o tremor: parado, cada bolinha treme sozinha um tiquinho (só no desenho, ela não sai do lugar)
    for (const b of all()) { b.jx = (Math.random() - 0.5) * 0.9; b.jy = (Math.random() - 0.5) * 0.9; }
    if (winT) { winT += dt; if (winT > 3.4 && !ended) { ended = true; win(); } }
    draw(t);
  });

  // ---------------------------------------------------------- desenho
  function marble(b, x, y) {
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, b.r, b.r * 0.6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = b.mine ? '#f4f4ee' : b.color; g.beginPath(); g.arc(x, y, b.r, 0, Math.PI * 2); g.fill();
    if (b.cat) { g.fillStyle = '#2a6a3a'; g.beginPath(); g.ellipse(x, y, 1.2, b.r * 0.8, 0.4, 0, Math.PI * 2); g.fill(); }
    else if (!b.mine) { g.strokeStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x, y, b.r * 0.55, 0.5, 2.6); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x - b.r * 0.5, y - b.r * 0.6, 1.5, 1.5);
  }
  function draw(t) {
    // chão de terra batida
    g.fillStyle = '#8a6a48'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7a5c3c'; for (let i = 0; i < 260; i++) g.fillRect((i * 67) % W, (i * 41) % H, 2, 1);
    g.fillStyle = '#9a7a56'; for (let i = 0; i < 90; i++) g.fillRect((i * 113) % W, (i * 29) % H, 1, 1);
    // triângulo e a risca, riscados com graveto
    g.strokeStyle = '#5a4028'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(...TRI[0]); g.lineTo(...TRI[1]); g.lineTo(...TRI[2]); g.closePath(); g.stroke();
    g.setLineDash([4, 3]); g.beginPath(); g.moveTo(20, LINE_Y); g.lineTo(120, LINE_Y); g.stroke(); g.setLineDash([]); g.lineWidth = 1;
    // bolinhas (as capturadas ficam numa fileira no canto)
    let k = 0;
    for (const b of balls) {
      if (b.out) { marble(b, 14 + k * 12, 24); k += 1; continue; }
      marble(b, b.x + (moving ? 0 : b.jx), b.y + (moving ? 0 : b.jy));
    }
    marble(me, me.x + (moving ? 0 : me.jx), me.y + (moving ? 0 : me.jy));
    // mira (estilingue)
    if (drag) {
      const dx = me.x - drag.x; const dy = me.y - drag.y; const pull = Math.min(70, Math.hypot(dx, dy)); const l = Math.hypot(dx, dy) || 1;
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(me.x, me.y); g.lineTo(me.x + (dx / l) * pull * 1.6, me.y + (dy / l) * pull * 1.6); g.stroke(); g.setLineDash([]);
      g.fillStyle = pull > 55 ? '#f05030' : pull > 30 ? '#f0c030' : '#60d060';
      g.fillRect(me.x - 12, me.y + 10, (24 * pull) / 70, 3);
    }
    // placar
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 0, W, 12);
    g.fillStyle = '#fff'; g.font = '8px monospace'; g.textAlign = 'right';
    g.fillText(`jogadas ${shots}/${SHOTS}`, W - 6, 9);
    g.textAlign = 'left'; g.fillText(`suas ${captured}/7`, 6, 9);
    if (!moving && shots === SHOTS && !drag) { g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillText('puxa a branca pra trás e solta (peteleco)', 160, 196); }
    if (msgT > 0 && msg) { g.textAlign = 'center'; g.font = 'bold 10px monospace'; g.fillStyle = '#fff'; g.fillText(msg, 160, 40); }
    // vitória: a olho-de-gato de perto, com o pólen dentro
    if (winT > 0.8) {
      const a = Math.min(1, (winT - 0.8) / 0.6);
      g.fillStyle = `rgba(0,0,0,${0.75 * a})`; g.fillRect(0, 0, W, H);
      const cx = 160; const cy = 96; const rr = 46 * a;
      const grd = g.createRadialGradient(cx - 14, cy - 16, 4, cx, cy, rr);
      grd.addColorStop(0, 'rgba(255,255,255,0.9)'); grd.addColorStop(0.4, 'rgba(160,220,200,0.55)'); grd.addColorStop(1, 'rgba(40,90,70,0.8)');
      g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(30,110,60,0.9)'; g.beginPath(); g.ellipse(cx, cy, 6 * a, rr * 0.8, 0.4, 0, Math.PI * 2); g.fill();
      // o grão de pólen, tremendo
      g.fillStyle = '#f0c830'; g.beginPath(); g.arc(cx + 10 + Math.sin(t * 13) * 1.2, cy - 6 + Math.cos(t * 17) * 1.2, 3 * a, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.font = '9px monospace'; g.textAlign = 'center'; g.globalAlpha = a;
      g.fillText('dentro da olho-de-gato, um grãozinho amarelo.', cx, 168);
      g.fillText('ele não para de tremer.', cx, 180); g.globalAlpha = 1;
    }
  }

  if (import.meta.env.DEV) window.__gude = { me, balls, get shots() { return shots; }, get moving() { return moving; }, get captured() { return captured; }, shoot(vx, vy) { me.vx = vx; me.vy = vy; moving = true; shots -= 1; }, takeAll() { balls.forEach((b) => { b.x = 20; b.y = 100; }); me.vx = 1; moving = true; } };
  return () => S.dispose();
}
