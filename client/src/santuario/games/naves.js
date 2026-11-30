// NAVES (estátua II) — nave embaixo atirando pra cima; os inimigos entram em formação dando voltas,
// ficam balançando no alto e mergulham em você (mecânica de fliperama clássico; bichos e arte nossos:
// mariposas, besouros e a mariposa-rainha). 3 vidas. Ao cair, cada inimigo solta uma moedinha com um sol.
// ONDA 3 — "a conta do céu": sete naves-lanterna em fila. O placar CÉU lê a fila como número binário
// (nave no céu = 1, a da esquerda vale mais). Cai uma moeda de 100: deixe o céu valendo 100.
// Derrubou uma que tinha que ficar → a conta não fecha e a fila volta inteira.
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 256; const H = 192;
const PY = 176;
const TARGET = 100; // 1100100

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H, { crt: true });
  const { g, cv } = S;
  let px = W / 2; let pointerX = null; const keys = new Set();
  let firing = false; let fireCd = 0;
  let lives = 3; let invuln = 0; let dead = 0;
  let wave = 0; let waveT = 0; let banner = ''; let bannerT = 0;
  let enemies = []; const shots = []; const ebul = []; const coins = []; const sparks = [];
  let diveCd = 2; let sway = 0;
  let ended = false;
  // onda 3
  let lanterns = []; let resetT = 0; let doneT = 0;

  S.on(cv, 'pointermove', (e) => { pointerX = S.toGame(e).x; });
  S.on(cv, 'pointerdown', (e) => { pointerX = S.toGame(e).x; firing = true; try { cv.setPointerCapture(e.pointerId); } catch {} });
  S.on(window, 'pointerup', () => { firing = false; });
  S.on(window, 'keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['a', 'd', 'arrowleft', 'arrowright'].includes(k)) { keys.add(k); pointerX = null; e.preventDefault(); }
    if (k === ' ' || k === 'enter') { firing = true; e.preventDefault(); }
  });
  S.on(window, 'keyup', (e) => { const k = e.key.toLowerCase(); keys.delete(k); if (k === ' ' || k === 'enter') firing = false; });

  const say = (t, s = 2) => { banner = t; bannerT = s; };
  const pew = () => tone(1200, 500, 0.08, { type: 'square', vol: 0.035 });
  const boom = (big) => { noise(big ? 0.5 : 0.2, { f: big ? 400 : 1400, vol: big ? 0.35 : 0.15 }); };

  // ---------------------------------------------------------- ondas
  function slotsFor(n) {
    const list = [];
    if (n === 1) {
      for (let c = 0; c < 2; c++) list.push({ type: 'rainha', sx: 104 + c * 48, sy: 26 });
      for (let c = 0; c < 4; c++) list.push({ type: 'besouro', sx: 74 + c * 36, sy: 44 });
      for (let c = 0; c < 6; c++) list.push({ type: 'mariposa', sx: 48 + c * 32, sy: 62 });
    } else {
      for (let c = 0; c < 4; c++) list.push({ type: 'rainha', sx: 74 + c * 36, sy: 24 });
      for (let c = 0; c < 6; c++) list.push({ type: 'besouro', sx: 48 + c * 32, sy: 42 });
      for (let c = 0; c < 6; c++) list.push({ type: 'mariposa', sx: 48 + c * 32, sy: 60 });
    }
    return list;
  }
  function startWave(n) {
    wave = n; waveT = 0;
    if (n <= 2) {
      enemies = slotsFor(n).map((s, i) => {
        const fromLeft = i % 2 === 0;
        return { ...s, x: fromLeft ? -12 : W + 12, y: -10, hp: s.type === 'rainha' ? 2 : 1, st: 'wait', t: -(Math.floor(i / 4) * 1.1 + (i % 4) * 0.18), from: fromLeft ? -1 : 1 };
      });
      diveCd = n === 1 ? 2.6 : 1.6;
      say(n === 1 ? 'ONDA 1' : 'ONDA 2', 1.6);
    } else {
      enemies = [];
      lanterns = Array.from({ length: 7 }, (_, i) => ({ i, x: 40 + i * 29, y: 56, alive: true, cd: 2 + Math.random() * 4 }));
      say('ONDA 3 — A CONTA DO CÉU', 2.6);
      coins.push({ x: W / 2, y: -10, vy: 30, big: true, life: 99 });
    }
  }
  startWave(1);

  function pathPos(e, k) {
    // entrada: desce em curva do lado e chega na vaga da formação
    const x0 = e.from < 0 ? -12 : W + 12;
    const cx = W / 2 + e.from * -60; const cy = 120;
    const tx = e.sx + Math.sin(sway) * 8; const ty = e.sy;
    const a = 1 - k;
    return { x: a * a * x0 + 2 * a * k * cx + k * k * tx, y: a * a * -10 + 2 * a * k * cy + k * k * ty };
  }

  S.loop((dt, t) => {
    sway += dt * 1.2;
    // jogador
    if (pointerX != null) px += (pointerX - px) * Math.min(1, dt * 14);
    if (keys.has('a') || keys.has('arrowleft')) px -= 150 * dt;
    if (keys.has('d') || keys.has('arrowright')) px += 150 * dt;
    px = Math.max(10, Math.min(W - 10, px));
    if (invuln > 0) invuln -= dt;
    if (dead > 0) { dead -= dt; if (dead <= 0) invuln = 1.6; }
    fireCd -= dt;
    if (firing && fireCd <= 0 && dead <= 0 && shots.length < 2) { shots.push({ x: px, y: PY - 8 }); fireCd = 0.28; pew(); }
    for (const s of shots) s.y -= 270 * dt;
    for (let i = shots.length - 1; i >= 0; i--) if (shots[i].y < -6) shots.splice(i, 1);

    waveT += dt;
    if (wave <= 2) updateFormation(dt);
    else updateLanterns(dt);

    // tiros inimigos
    for (const b of ebul) { b.x += b.vx * dt; b.y += b.vy * dt; }
    for (let i = ebul.length - 1; i >= 0; i--) {
      const b = ebul[i];
      if (b.y > H + 4) { ebul.splice(i, 1); continue; }
      if (dead <= 0 && invuln <= 0 && Math.abs(b.x - px) < 5 && Math.abs(b.y - PY) < 6) { ebul.splice(i, 1); hitPlayer(); }
    }
    for (const c of coins) { c.y += c.vy * dt; c.life -= dt; if (c.big && c.y > 100) { c.y = 100 + Math.sin(sway * 2) * 2; c.vy = 0; } } // a moeda de 100 fica boiando no meio
    for (let i = coins.length - 1; i >= 0; i--) if (coins[i].y > H + 8 || coins[i].life <= 0) coins.splice(i, 1);
    for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
    for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].l <= 0) sparks.splice(i, 1);
    if (bannerT > 0) bannerT -= dt;
    draw(t);
  });

  function updateFormation(dt) {
    let alive = 0;
    for (const e of enemies) {
      if (e.st === 'gone') continue;
      alive += 1;
      e.t += dt;
      if (e.st === 'wait') { if (e.t >= 0) { e.st = 'enter'; e.t = 0; } continue; }
      if (e.st === 'enter') {
        const k = Math.min(1, e.t / 1.7);
        const p = pathPos(e, k); e.x = p.x; e.y = p.y;
        if (k >= 1) e.st = 'slot';
      } else if (e.st === 'slot') {
        e.x = e.sx + Math.sin(sway) * 8; e.y = e.sy + Math.sin(sway * 2 + e.sx) * 1.5;
      } else if (e.st === 'dive') {
        e.y += (wave === 1 ? 78 : 100) * dt;
        e.x += Math.sin(e.t * 3.2) * 70 * dt + Math.sign(px - e.x) * 22 * dt;
        if (!e.shot && e.y > 80) { e.shot = true; const dx = px - e.x; const dy = PY - e.y; const l = Math.hypot(dx, dy) || 1; ebul.push({ x: e.x, y: e.y, vx: (dx / l) * 95, vy: (dy / l) * 95 }); }
        if (dead <= 0 && invuln <= 0 && Math.abs(e.x - px) < 9 && Math.abs(e.y - PY) < 8) { killEnemy(e, false); hitPlayer(); continue; }
        if (e.y > H + 12) { e.st = 'enter'; e.t = 0; e.from = e.x < W / 2 ? -1 : 1; }
      }
      // levou tiro
      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i];
        if (Math.abs(s.x - e.x) < 8 && Math.abs(s.y - e.y) < 7) {
          shots.splice(i, 1); e.hp -= 1;
          if (e.hp <= 0) killEnemy(e, true); else tone(300, 200, 0.08, { type: 'square', vol: 0.05 });
          break;
        }
      }
    }
    // mergulhos
    diveCd -= dt;
    if (diveCd <= 0) {
      const slotted = enemies.filter((e) => e.st === 'slot');
      if (slotted.length) { const e = slotted[(Math.random() * slotted.length) | 0]; e.st = 'dive'; e.t = 0; e.shot = false; tone(500, 900, 0.3, { type: 'sawtooth', vol: 0.03 }); }
      diveCd = (wave === 1 ? 2.2 : 1.3) + Math.random() * 1.2;
    }
    if (alive === 0 && waveT > 2) startWave(wave + 1);
  }
  function killEnemy(e, byShot) {
    e.st = 'gone'; boom(false);
    for (let i = 0; i < 8; i++) sparks.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, l: 0.4 });
    if (byShot) coins.push({ x: e.x, y: e.y, vy: 40, life: 4 });
  }
  function hitPlayer() {
    lives -= 1; dead = 1.3; boom(true);
    for (let i = 0; i < 16; i++) sparks.push({ x: px, y: PY, vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 140, l: 0.7 });
    if (lives <= 0 && !ended) { ended = true; S.later(() => lose(`ABATIDO NA ONDA ${wave}`), 900); }
  }

  const skyValue = () => lanterns.reduce((v, l) => v * 2 + (l.alive ? 1 : 0), 0);
  function updateLanterns(dt) {
    if (doneT > 0) {
      doneT += dt;
      for (const l of lanterns) if (l.alive) l.y -= 20 * dt;
      if (doneT > 2.6 && !ended) { ended = true; win(); }
      return;
    }
    if (resetT > 0) {
      resetT -= dt;
      if (resetT <= 0) { lanterns.forEach((l) => { l.alive = true; }); say('a fila voltou inteira', 1.6); tone(200, 400, 0.4, { type: 'triangle', vol: 0.06 }); }
      return;
    }
    for (const l of lanterns) {
      if (!l.alive) continue;
      l.x = 40 + l.i * 29 + Math.sin(sway) * 4;
      l.cd -= dt;
      if (l.cd <= 0) { ebul.push({ x: l.x, y: l.y + 6, vx: 0, vy: 70 }); l.cd = 3.5 + Math.random() * 4; }
      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i];
        if (Math.abs(s.x - l.x) < 8 && Math.abs(s.y - l.y) < 8) {
          shots.splice(i, 1); l.alive = false; boom(false);
          for (let j = 0; j < 8; j++) sparks.push({ x: l.x, y: l.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, l: 0.4 });
          const v = skyValue();
          // derrubou uma que precisava ficar: a conta não fecha mais
          if ((v & TARGET) !== TARGET) { say('A CONTA NÃO FECHA', 1.8); resetT = 1.8; tone(300, 120, 0.5, { type: 'sawtooth', vol: 0.06 }); }
          else if (v === TARGET) { doneT = 0.01; say('O CÉU VALE 100', 2.6); [523, 659, 784, 1047, 1319].forEach((f, k) => tone(f, f, 0.3, { type: 'triangle', vol: 0.07, t: k * 0.1 })); for (let k = 0; k < 14; k++) coins.push({ x: 20 + Math.random() * (W - 40), y: -10 - Math.random() * 60, vy: 50 + Math.random() * 30, life: 6 }); }
          break;
        }
      }
    }
  }

  // ---------------------------------------------------------- desenho
  function bug(x, y, type, t, hp) {
    const flap = Math.sin(t * 14 + x) > 0 ? 1 : 0;
    if (type === 'mariposa') {
      g.fillStyle = '#c9b8f0'; g.fillRect(x - 6, y - 3 + flap, 4, 5); g.fillRect(x + 2, y - 3 + flap, 4, 5);
      g.fillStyle = '#7a5ad0'; g.fillRect(x - 1, y - 4, 2, 8);
    } else if (type === 'besouro') {
      g.fillStyle = '#f0a040'; g.fillRect(x - 5, y - 4, 10, 7);
      g.fillStyle = '#b05020'; g.fillRect(x - 1, y - 4, 2, 7);
      g.fillStyle = '#ffe080'; g.fillRect(x - 7, y - 2 + flap, 2, 4); g.fillRect(x + 5, y - 2 + flap, 2, 4);
    } else {
      g.fillStyle = hp > 1 ? '#40d0a0' : '#d04080';
      g.fillRect(x - 8, y - 4 + flap, 6, 7); g.fillRect(x + 2, y - 4 + flap, 6, 7);
      g.fillStyle = '#fff'; g.fillRect(x - 2, y - 5, 4, 9);
      g.fillStyle = '#f0e040'; g.fillRect(x - 1, y - 7, 2, 2);
    }
  }
  function coin(c) {
    g.fillStyle = '#e8c040'; g.beginPath(); g.arc(c.x, c.y, c.big ? 9 : 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d03030'; g.beginPath(); g.arc(c.x, c.y, c.big ? 4 : 1.3, 0, Math.PI * 2); g.fill();
    if (c.big) { g.fillStyle = '#5a3a00'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('100', c.x, c.y + 15); }
  }
  function draw(t) {
    g.fillStyle = '#02020a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const y = (i * 53 + t * 30 * (1 + (i % 3))) % H; g.fillStyle = i % 5 ? '#3a3a60' : '#8080c0'; g.fillRect((i * 97) % W, y, 1, 1); }
    if (wave <= 2) { for (const e of enemies) if (e.st !== 'gone' && e.st !== 'wait') bug(e.x, e.y, e.type, t, e.hp); }
    else {
      for (const l of lanterns) {
        if (!l.alive) { g.strokeStyle = 'rgba(255,255,255,0.15)'; g.strokeRect(l.x - 5, l.y - 5, 10, 10); continue; }
        g.fillStyle = doneT > 0 ? '#ffe070' : '#f08030'; g.fillRect(l.x - 6, l.y - 5, 12, 10);
        g.fillStyle = '#fff6c0'; g.fillRect(l.x - 2, l.y - 2, 4, 4);
        g.fillStyle = '#6a3010'; g.fillRect(l.x - 6, l.y - 7, 12, 2);
      }
      g.fillStyle = '#fff'; g.font = 'bold 11px monospace'; g.textAlign = 'center';
      g.fillText(`CÉU: ${skyValue()}`, W / 2, 24);
      g.font = '7px monospace'; g.fillStyle = '#aaa';
      g.fillText('nave no céu = 1 · a da esquerda vale mais', W / 2, 34);
    }
    for (const c of coins) coin(c);
    g.fillStyle = '#fff'; for (const s of shots) g.fillRect(s.x - 0.5, s.y - 4, 1.5, 5);
    g.fillStyle = '#ff6060'; for (const b of ebul) g.fillRect(b.x - 1, b.y - 2, 2, 4);
    for (const p of sparks) { g.fillStyle = `rgba(255,${180 + Math.random() * 70},80,${p.l * 2})`; g.fillRect(p.x, p.y, 2, 2); }
    // nave
    if (dead <= 0 && (invuln <= 0 || Math.floor(t * 12) % 2)) {
      g.fillStyle = '#e0e8ff'; g.fillRect(px - 1, PY - 8, 2, 4); g.fillRect(px - 4, PY - 4, 8, 6); g.fillRect(px - 7, PY, 14, 3);
      g.fillStyle = '#ff5040'; g.fillRect(px - 7, PY + 1, 2, 2); g.fillRect(px + 5, PY + 1, 2, 2);
    }
    // HUD
    g.fillStyle = '#e0e8ff';
    for (let i = 0; i < lives; i++) g.fillRect(6 + i * 9, H - 6, 6, 3);
    g.font = '7px monospace'; g.textAlign = 'right'; g.fillStyle = '#888'; g.fillText(`onda ${wave}/3`, W - 4, H - 3);
    if (bannerT > 0 && banner) { g.fillStyle = '#fff'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.fillText(banner, W / 2, H / 2 + 20); }
  }

  if (import.meta.env.DEV) window.__naves = { get wave() { return wave; }, get lanterns() { return lanterns; }, get enemies() { return enemies; }, killAll() { enemies.forEach((e) => { e.st = 'gone'; }); waveT = 9; }, shootLantern(i) { shots.push({ x: lanterns[i].x, y: lanterns[i].y }); }, hit() { invuln = 0; hitPlayer(); } };
  return () => S.dispose();
}
