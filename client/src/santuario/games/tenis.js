// TÊNIS DE BAR (estátua I) — duas raquetes e uma bolinha numa TV de fliperama de bar, em fósforo verde.
// Você é a raquete da esquerda (mouse/dedo arrastando, ou W/S/↑/↓). Ganha quem fizer 5.
// Venceu: a máquina "quebra de tanto dar certo" — a tela pisca, cai ficha pra todo lado e aparece a caixa
// de leite entupida de fichas (a pista vem no cartão do santuário depois).
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 320; const H = 200;
const PH = 30; const PW = 4;
const PX = 14; const CX = W - 18;
const GOAL = 5;
const FG = '#b8ffb0'; const DIM = 'rgba(184,255,176,0.35)';

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H, { crt: true });
  const { g, cv } = S;
  let mode = 'attract'; // attract → serve → play → point → break
  let py = H / 2; let cy = H / 2;
  let ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, sp: 0 };
  let score = [0, 0];
  let serveDir = -1; let pause = 0; let rally = 0;
  let cpuErr = 0; let cpuSpeed = 118;
  const keys = new Set();
  let usingKeys = false;
  let breakT = 0; const coins = [];
  let ended = false;

  S.on(cv, 'pointermove', (e) => { py = S.toGame(e).y; usingKeys = false; });
  S.on(cv, 'pointerdown', (e) => { py = S.toGame(e).y; if (mode === 'attract') begin(); try { cv.setPointerCapture(e.pointerId); } catch {} });
  S.on(window, 'keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['w', 's', 'arrowup', 'arrowdown'].includes(k)) { keys.add(k); usingKeys = true; e.preventDefault(); }
    if ((k === 'enter' || k === ' ') && mode === 'attract') { e.preventDefault(); begin(); }
  });
  S.on(window, 'keyup', (e) => keys.delete(e.key.toLowerCase()));

  const blip = (f) => tone(f, f, 0.06, { type: 'square', vol: 0.06 });
  function begin() { mode = 'serve'; pause = 0.9; noise(0.12, { f: 1800, type: 'bandpass', vol: 0.1 }); tone(620, 620, 0.08, { type: 'square', vol: 0.05 }); }
  function serve() {
    ball = { x: W / 2, y: 40 + Math.random() * (H - 80), vx: 0, vy: 0, sp: 128 };
    const ang = (Math.random() - 0.5) * 0.9;
    ball.vx = Math.cos(ang) * ball.sp * serveDir;
    ball.vy = Math.sin(ang) * ball.sp;
    rally = 0;
    cpuErr = (Math.random() - 0.5) * 16;
    mode = 'play';
  }
  function point(who) { // 0 = você, 1 = máquina
    score[who] += 1;
    serveDir = who === 0 ? 1 : -1; // saca pra quem perdeu o ponto
    tone(who === 0 ? 880 : 220, who === 0 ? 1320 : 110, 0.25, { type: 'square', vol: 0.06 });
    if (score[0] >= GOAL) { mode = 'break'; breakT = 0; return; }
    if (score[1] >= GOAL) { ended = true; S.later(() => lose(`PERDEU DE ${score[1]} A ${score[0]}`), 700); mode = 'over'; return; }
    mode = 'serve'; pause = 1.0;
  }
  function hit(isPlayer, paddleY) {
    const off = Math.max(-1, Math.min(1, (ball.y - paddleY) / (PH / 2)));
    rally += 1;
    ball.sp = Math.min(285, ball.sp * 1.07 + 3);
    const ang = off * 1.0; // até ~57° de inclinação na ponta da raquete
    ball.vx = Math.cos(ang) * ball.sp * (isPlayer ? 1 : -1);
    ball.vy = Math.sin(ang) * ball.sp;
    blip(isPlayer ? 440 : 330);
    if (!isPlayer) cpuErr = (Math.random() - 0.5) * (10 + rally * 2.2); // a máquina erra mais quanto mais longa a troca
  }

  S.loop((dt, t) => {
    // jogador
    if (usingKeys) {
      if (keys.has('w') || keys.has('arrowup')) py -= 230 * dt;
      if (keys.has('s') || keys.has('arrowdown')) py += 230 * dt;
    }
    py = Math.max(PH / 2 + 4, Math.min(H - PH / 2 - 4, py));
    if (mode === 'serve') { pause -= dt; if (pause <= 0) serve(); }
    if (mode === 'play') {
      // máquina: segue a bola com atraso e erro, mais lenta que a bola rápida
      const target = ball.vx > 0 ? ball.y + cpuErr : H / 2;
      const d = target - cy;
      const mv = Math.sign(d) * Math.min(Math.abs(d), cpuSpeed * dt * (ball.vx > 0 ? 1 : 0.5));
      cy = Math.max(PH / 2 + 4, Math.min(H - PH / 2 - 4, cy + mv));
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.y < 6) { ball.y = 6; ball.vy = Math.abs(ball.vy); blip(220); }
      if (ball.y > H - 6) { ball.y = H - 6; ball.vy = -Math.abs(ball.vy); blip(220); }
      if (ball.vx < 0 && ball.x <= PX + PW + 2 && ball.x >= PX - 2 && Math.abs(ball.y - py) <= PH / 2 + 2) { ball.x = PX + PW + 2; hit(true, py); }
      if (ball.vx > 0 && ball.x >= CX - 2 && ball.x <= CX + PW + 2 && Math.abs(ball.y - cy) <= PH / 2 + 2) { ball.x = CX - 2; hit(false, cy); }
      if (ball.x < -8) point(1);
      else if (ball.x > W + 8) point(0);
    }

    // ---------------------------------------------------------- desenho
    g.fillStyle = '#031006'; g.fillRect(0, 0, W, H);
    if (mode === 'break') { drawBreak(dt, t); return; }
    g.fillStyle = DIM;
    for (let y = 4; y < H; y += 12) g.fillRect(W / 2 - 1, y, 2, 6);
    g.fillStyle = FG;
    g.font = 'bold 28px monospace'; g.textAlign = 'center';
    g.fillText(String(score[0]), W / 2 - 40, 34); g.fillText(String(score[1]), W / 2 + 40, 34);
    g.fillRect(PX, py - PH / 2, PW, PH);
    g.fillRect(CX, cy - PH / 2, PW, PH);
    if (mode === 'play') g.fillRect(ball.x - 2, ball.y - 2, 4, 4);
    if (mode === 'attract') {
      g.font = '12px monospace';
      if (Math.floor(t * 2) % 2 === 0) g.fillText('FICHA INSERIDA', W / 2, H / 2 - 6);
      g.fillText('clique ou ENTER pra sacar', W / 2, H / 2 + 12);
      g.fillStyle = DIM; g.font = '10px monospace';
      g.fillText('mouse, dedo, W/S ou setas  ·  quem fizer 5 ganha', W / 2, H - 14);
    }
  });

  // a máquina quebra de tanto dar certo: imagem rasga, fichas caem, caixa de leite entupida
  function drawBreak(dt, t) {
    breakT += dt;
    if (breakT < 1.2) {
      for (let i = 0; i < 18; i++) {
        g.fillStyle = Math.random() < 0.5 ? FG : DIM;
        const y = Math.random() * H; g.fillRect(Math.random() * W * 0.3, y, W * (0.3 + Math.random() * 0.7), 1 + Math.random() * 3);
      }
      if (Math.random() < 0.2) noise(0.06, { f: 3000, type: 'highpass', vol: 0.08 });
      g.fillStyle = FG; g.font = 'bold 26px monospace'; g.textAlign = 'center';
      if (Math.floor(t * 8) % 2) g.fillText('QUEBRADA', W / 2 + (Math.random() - 0.5) * 6, H / 2);
      return;
    }
    if (coins.length === 0) {
      for (let i = 0; i < 46; i++) coins.push({ x: W / 2 + (Math.random() - 0.5) * 30, y: 70, vx: (Math.random() - 0.5) * 140, vy: -40 - Math.random() * 90, r: 3 + Math.random() * 1.5 });
      for (let i = 0; i < 14; i++) tone(1800 + Math.random() * 900, 1400, 0.08, { type: 'triangle', vol: 0.05, t: i * 0.07 });
    }
    // caixa de leite (fundo da máquina aberto)
    g.fillStyle = '#0b2010'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8e8dc'; g.fillRect(W / 2 - 26, 92, 52, 70);
    g.fillStyle = '#c8c8bc'; g.beginPath(); g.moveTo(W / 2 - 26, 92); g.lineTo(W / 2, 74); g.lineTo(W / 2 + 26, 92); g.fill();
    g.fillStyle = '#3a6ab8'; g.fillRect(W / 2 - 26, 112, 52, 14);
    g.fillStyle = '#fff'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText('LEITE', W / 2, 122);
    g.fillStyle = '#d8b040';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(W / 2 - 18 + (i % 5) * 9, 96 - Math.floor(i / 5) * 5, 4, 0, Math.PI * 2); g.fill(); }
    for (const c of coins) {
      c.vy += 260 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.y > H - 8) { c.y = H - 8; c.vy *= -0.3; c.vx *= 0.7; }
      g.fillStyle = '#e0c050'; g.beginPath(); g.arc(c.x, c.y, c.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#a08020'; g.fillRect(c.x - 1, c.y - 1, 2, 2);
    }
    g.fillStyle = FG; g.font = '11px monospace';
    g.fillText('a caixa de fichas encheu.', W / 2, 30);
    g.fillText('tem um bilhete colado nela.', W / 2, 46);
    if (breakT > 4.2 && !ended) { ended = true; win(); }
  }

  if (import.meta.env.DEV) window.__tenis = { get ball() { return ball; }, get score() { return score; }, set py(v) { py = v; }, setScore(a, b) { score = [a, b]; } };
  return () => S.dispose();
}
