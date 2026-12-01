// A GARRA (estátua VI) — máquina de pegar pelúcia. As pelúcias lá dentro olham pra cima e cantam
// "ooooo a gaaarraaa..." quando a garra desce (homenagem; pelúcias nossas). 8 fichas.
// ←/→ (ou o joystick da tela) mexe a garra; ESPAÇO / PEGAR desce.
// A máquina é viciada: no MODO IMITAÇÃO ela finge que pega e solta lá em cima. O menu de serviço escondido abre
// com a sequência do Cérebro no joystick: ↖ → ↓ ← ↘. Lá dá pra DESLIGAR o modo imitação. Aí a garra pega de
// verdade — e o prêmio é o bonequinho de pelúcia sem rosto, no meio das outras. Acabou a ficha = perdeu.
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 320; const H = 200;
const BOX = { x: 14, y: 14, w: 212, h: 158 };
const RAIL_Y = 22; const FLOOR_Y = 150; const CHUTE = { x: 18, w: 34 };
const CODE = ['NW', 'E', 'S', 'W', 'SE'];
const DIRS = { NW: '↖', N: '↑', NE: '↗', W: '←', E: '→', SW: '↙', S: '↓', SE: '↘' };
const PLUSH = [
  { kind: 'urso', col: '#a8703a' }, { kind: 'coelho', col: '#f0a0c0' }, { kind: 'pato', col: '#f2d040' },
  { kind: 'polvo', col: '#9a6ad8' }, { kind: 'sapo', col: '#5ab85a' }, { kind: 'urso', col: '#d8c8a8' },
  { kind: 'coelho', col: '#f4f4f4' }, { kind: 'polvo', col: '#e86a4a' }, { kind: 'pato', col: '#8ac8f0' },
];

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  // pelúcias no monte; o prêmio (sem rosto) fica por cima, num lugar sorteado
  const toys = PLUSH.map((p, i) => ({ ...p, x: 66 + (i % 5) * 32 + (Math.random() - 0.5) * 8, y: FLOOR_Y + 6 - Math.floor(i / 5) * 10 + (Math.random() - 0.5) * 3 }));
  const prize = { kind: 'semrosto', col: '#a8a8a0', x: 80 + Math.random() * 120, y: FLOOR_Y - 10, prize: true };
  toys.push(prize);
  let clawX = 120; let clawY = RAIL_Y + 8; let open = 1; let phase = 'idle'; // idle → down → grab → up → carry → drop
  let held = null; let coins = 8; let imitation = true; let menu = false; let menuSel = 0; let ended = false;
  let msg = 'ficha inserida. pega uma pelúcia!'; let msgT = 3.5; let chorusT = 0; let tick = 0;
  const buf = []; const keys = new Set(); let lastDirAt = 0;
  const say = (m, s = 2.4) => { msg = m; msgT = s; };

  // ---------------------------------------------------------- som: o coro das pelúcias (arquivo do dono, se tiver)
  let coro = null;
  try { const a = new Audio('/santuario/sfx/garra_coro.mp3'); a.preload = 'auto'; a.addEventListener('canplaythrough', () => { coro = a; }, { once: true }); } catch {}
  function chorus() {
    chorusT = 2.6;
    if (coro) { try { coro.currentTime = 0; coro.volume = 0.7; coro.play().catch(() => {}); } catch {} return; }
    // vozinhas agudas de brinquedo cantando "ooooo" (sintetizado)
    [740, 880, 988].forEach((f, i) => { tone(f, f * 0.94, 1.6, { type: 'triangle', vol: 0.03, t: i * 0.05 }); tone(f * 1.5, f * 1.4, 1.6, { type: 'sine', vol: 0.012, t: i * 0.05 }); });
    [660, 784].forEach((f, i) => tone(f, f * 0.9, 1.2, { type: 'triangle', vol: 0.03, t: 1.4 + i * 0.05 }));
  }

  // ---------------------------------------------------------- joystick (8 direções) + código
  function pushDir(d) {
    buf.push(d); if (buf.length > 8) buf.shift();
    tone(500, 500, 0.03, { type: 'square', vol: 0.03 });
    if (buf.slice(-CODE.length).join() === CODE.join() && !menu && phase === 'idle') {
      menu = true; menuSel = 0; buf.length = 0;
      tone(880, 1320, 0.3, { type: 'square', vol: 0.05 }); noise(0.2, { f: 3000, type: 'highpass', vol: 0.06 });
    }
  }
  function move(dx) { if (phase === 'idle' && !menu) clawX = Math.max(BOX.x + 22, Math.min(BOX.x + BOX.w - 14, clawX + dx)); }
  function drop() {
    if (phase !== 'idle' || menu || ended) return;
    if (coins <= 0) return;
    coins -= 1; phase = 'down'; open = 1;
    tone(220, 180, 0.3, { type: 'sawtooth', vol: 0.03 });
    chorus();
  }
  const dirFromKeys = () => {
    const u = keys.has('up'); const d = keys.has('down'); const l = keys.has('left'); const r = keys.has('right');
    if (u && l) return 'NW'; if (u && r) return 'NE'; if (d && l) return 'SW'; if (d && r) return 'SE';
    if (u) return 'N'; if (d) return 'S'; if (l) return 'W'; if (r) return 'E'; return null;
  };
  // registra a direção quando as teclas "assentam" (dá tempo de apertar duas pra diagonal)
  let pendT = 0;
  S.on(window, 'keydown', (e) => {
    const k = e.key.toLowerCase();
    if (menu) {
      if (k === 'arrowup' || k === 'arrowdown' || k === 'w' || k === 's') { e.preventDefault(); menuSel = 1 - menuSel; }
      if (k === 'enter' || k === ' ') { e.preventDefault(); menuPick(); }
      if (k === 'escape') { e.preventDefault(); menu = false; }
      return;
    }
    const map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    const diag = { q: 'NW', e: 'NE', z: 'SW', c: 'SE', 7: 'NW', 9: 'NE', 1: 'SW', 3: 'SE', 8: 'N', 2: 'S', 4: 'W', 6: 'E' };
    if (map[k]) { e.preventDefault(); keys.add(map[k]); pendT = 0.09; }
    else if (diag[k]) { e.preventDefault(); pushDir(diag[k]); if (diag[k] === 'W') move(-10); if (diag[k] === 'E') move(10); }
    if (k === ' ' || k === 'enter') { e.preventDefault(); drop(); }
  });
  S.on(window, 'keyup', (e) => {
    const k = e.key.toLowerCase();
    const map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    if (map[k]) keys.delete(map[k]);
  });
  // joystick da tela: 3x3 (o meio é PEGAR)
  const PAD = { x: 240, y: 96, s: 24 };
  const PAD_DIRS = [['NW', 'N', 'NE'], ['W', null, 'E'], ['SW', 'S', 'SE']];
  S.on(cv, 'pointerdown', (e) => {
    const p = S.toGame(e);
    if (menu) {
      if (p.x > 40 && p.x < 200 && p.y > 92 && p.y < 108) { menuSel = 0; menuPick(); }
      else if (p.x > 40 && p.x < 200 && p.y > 112 && p.y < 128) { menuSel = 1; menuPick(); }
      return;
    }
    const c = Math.floor((p.x - PAD.x) / PAD.s); const r = Math.floor((p.y - PAD.y) / PAD.s);
    if (c < 0 || c > 2 || r < 0 || r > 2) return;
    const d = PAD_DIRS[r][c];
    if (!d) { drop(); return; }
    pushDir(d);
    if (d.includes('W')) move(-12); if (d.includes('E')) move(12);
  });
  function menuPick() {
    if (menuSel === 0) { imitation = !imitation; tone(imitation ? 300 : 900, imitation ? 300 : 900, 0.12, { type: 'square', vol: 0.05 }); }
    else { menu = false; if (!imitation) say('modo imitação desligado. agora é de verdade.', 3); }
  }

  // ---------------------------------------------------------- laço
  S.loop((dt, t) => {
    if (msgT > 0) msgT -= dt; if (chorusT > 0) chorusT -= dt;
    if (pendT > 0) { pendT -= dt; if (pendT <= 0) { const d = dirFromKeys(); if (d) { pushDir(d); if (d === 'W') move(-10); if (d === 'E') move(10); } } }
    // segurar ←/→ continua andando
    if (phase === 'idle' && !menu && !pendT) { if (keys.has('left') && !keys.has('up') && !keys.has('down')) move(-60 * dt); if (keys.has('right') && !keys.has('up') && !keys.has('down')) move(60 * dt); }
    if (phase === 'down') {
      clawY += 70 * dt;
      tick += dt; if (tick > 0.12) { tick = 0; tone(140, 140, 0.05, { type: 'square', vol: 0.015 }); }
      const under = toys.filter((p) => Math.abs(p.x - clawX) < 12).sort((a, b) => a.y - b.y)[0];
      const stop = under ? under.y - 14 : FLOOR_Y - 6;
      if (clawY >= stop) { clawY = stop; phase = 'grab'; tick = 0; }
    } else if (phase === 'grab') {
      open = Math.max(0, open - dt * 2.5);
      if (open <= 0) {
        const cand = toys.filter((p) => Math.abs(p.x - clawX) < (imitation ? 12 : 9)).sort((a, b) => a.y - b.y)[0];
        held = cand || null;
        phase = 'up';
        tone(300, 420, 0.4, { type: 'sawtooth', vol: 0.03 });
      }
    } else if (phase === 'up') {
      clawY -= 55 * dt;
      if (held) { held.x = clawX; held.y = clawY + 14; }
      // modo imitação: a garra "afrouxa" no alto e a pelúcia cai
      if (held && imitation && clawY < RAIL_Y + 40) {
        open = 0.6; held.vy = 0; held.fall = true; say(['a garra soltou.', 'escorregou. de novo.', 'quaaase.', 'a garra fez carinho e largou.'][(Math.random() * 4) | 0], 2.2);
        noise(0.15, { f: 1200, vol: 0.08 }); held = null;
      }
      if (clawY <= RAIL_Y + 8) { clawY = RAIL_Y + 8; phase = held ? 'carry' : 'idle'; if (!held) { open = 1; afterTry(); } }
    } else if (phase === 'carry') {
      clawX -= 60 * dt; held.x = clawX; held.y = clawY + 14;
      if (clawX <= CHUTE.x + CHUTE.w / 2) { phase = 'drop'; open = 1; held.fall = true; held.vy = 0; }
    } else if (phase === 'drop') {
      if (held && held.y > H) {
        const got = held; held = null; toys.splice(toys.indexOf(got), 1);
        if (got.prize) { say('PEGOU! o bonequinho sem rosto.', 4); [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.3, { type: 'triangle', vol: 0.07, t: i * 0.12 })); if (!ended) { ended = true; S.later(() => win(), 2600); } }
        else { say(`pegou um ${got.kind}. bonitinho. mas não era esse.`, 3); clawX = 120; phase = 'idle'; afterTry(); }
      }
    }
    // pelúcia caindo
    for (const p of toys) if (p.fall) {
      p.vy = (p.vy || 0) + 260 * dt; p.y += p.vy * dt;
      const ground = p.x < CHUTE.x + CHUTE.w ? H + 20 : FLOOR_Y + 2 - (p.prize ? 10 : 0);
      if (p.y >= ground) { p.y = ground; p.fall = false; p.vy = 0; }
    }
    draw(t);
  });
  function afterTry() {
    if (coins <= 0 && !ended) { ended = true; S.later(() => lose('ACABARAM AS FICHAS'), 1200); }
    else if (imitation && coins <= 5) say(coins <= 3 ? 'a máquina ri baixinho. tem coisa errada nela.' : 'tá muito fácil errar. será que é você?', 3);
  }

  // ---------------------------------------------------------- desenho
  function plush(p, t) {
    const x = p.x; const y = p.y; const look = phase === 'down' || chorusT > 0;
    g.fillStyle = p.col;
    if (p.kind === 'polvo') { g.beginPath(); g.arc(x, y - 6, 8, Math.PI, 0); g.fill(); for (let i = 0; i < 4; i++) g.fillRect(x - 7 + i * 4, y - 6, 2, 7 + Math.sin(t * 6 + i) * 1.5); }
    else { g.beginPath(); g.ellipse(x, y - 4, 9, 8, 0, 0, Math.PI * 2); g.fill(); }
    if (p.kind === 'urso') { g.beginPath(); g.arc(x - 6, y - 11, 3, 0, Math.PI * 2); g.arc(x + 6, y - 11, 3, 0, Math.PI * 2); g.fill(); }
    if (p.kind === 'coelho') { g.fillRect(x - 5, y - 20, 3, 10); g.fillRect(x + 2, y - 20, 3, 10); }
    if (p.kind === 'pato') { g.fillStyle = '#f08a20'; g.fillRect(x - 2, y - 4, 5, 2); }
    if (p.kind === 'sapo') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 4, y - 11, 2.5, 0, Math.PI * 2); g.arc(x + 4, y - 11, 2.5, 0, Math.PI * 2); g.fill(); }
    if (p.prize) { g.fillStyle = '#c8c8c0'; g.beginPath(); g.ellipse(x - 2, y - 7, 3, 2, 0, 0, Math.PI * 2); g.fill(); return; } // sem rosto: liso
    // olhinhos (olhando pra cima quando a garra desce)
    g.fillStyle = '#111'; const ey = look ? y - 9 : y - 6;
    g.fillRect(x - 4, ey, 2, 2); g.fillRect(x + 2, ey, 2, 2);
    if (look) { g.fillRect(x - 1, y - 3, 2, 2); } // boquinha de "ooo"
  }
  function draw(t) {
    g.fillStyle = '#1a1024'; g.fillRect(0, 0, W, H);
    // gabinete da máquina
    g.fillStyle = '#c83a8a'; g.fillRect(BOX.x - 8, BOX.y - 8, BOX.w + 16, BOX.h + 26);
    g.fillStyle = '#f0c040'; for (let i = 0; i < 18; i++) { const on = Math.floor(t * 4 + i) % 3 === 0; g.fillStyle = on ? '#fff6a0' : '#a8802a'; g.fillRect(BOX.x - 6 + i * 12.5, BOX.y - 6, 4, 4); }
    // vidro
    const glass = g.createLinearGradient(0, BOX.y, 0, BOX.y + BOX.h); glass.addColorStop(0, '#2a1a40'); glass.addColorStop(1, '#3a2a54');
    g.fillStyle = glass; g.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
    // buraco do prêmio
    g.fillStyle = '#0a0610'; g.fillRect(CHUTE.x, FLOOR_Y - 20, CHUTE.w, BOX.y + BOX.h - (FLOOR_Y - 20));
    g.fillStyle = '#e8e8f0'; g.fillRect(CHUTE.x, FLOOR_Y - 22, CHUTE.w, 3);
    // monte de pelúcias
    for (const p of [...toys].sort((a, b) => a.y - b.y)) if (p !== held) plush(p, t);
    // trilho, cabo e a garra
    g.fillStyle = '#8a8a9a'; g.fillRect(BOX.x, RAIL_Y - 4, BOX.w, 3);
    g.strokeStyle = '#ccc'; g.lineWidth = 1; g.beginPath(); g.moveTo(clawX, RAIL_Y); g.lineTo(clawX, clawY); g.stroke();
    g.fillStyle = '#d8d8e0'; g.fillRect(clawX - 6, clawY - 4, 12, 5);
    const spread = 4 + open * 6;
    g.strokeStyle = '#d8d8e0'; g.lineWidth = 2;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(clawX + s * 4, clawY + 1); g.lineTo(clawX + s * spread, clawY + 8); g.lineTo(clawX + s * (spread - 3), clawY + 13); g.stroke(); }
    g.beginPath(); g.moveTo(clawX, clawY + 1); g.lineTo(clawX, clawY + 13); g.stroke();
    if (held) plush(held, t);
    // o coro
    if (chorusT > 0) {
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = 'italic 9px monospace'; g.textAlign = 'center';
      g.fillText('ooooo... a gaaarraaaa...', 130 + Math.sin(t * 3) * 3, FLOOR_Y - 30 - (2.6 - chorusT) * 8);
    }
    // reflexo do vidro
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.beginPath(); g.moveTo(BOX.x + 20, BOX.y); g.lineTo(BOX.x + 60, BOX.y); g.lineTo(BOX.x + 20, BOX.y + BOX.h); g.lineTo(BOX.x - 20, BOX.y + BOX.h); g.fill();
    // painel: fichas, joystick e adesivo
    g.fillStyle = '#2a1a3a'; g.fillRect(234, 10, 82, 182);
    g.fillStyle = '#f0c040'; g.font = 'bold 9px monospace'; g.textAlign = 'center';
    g.fillText('GARRA', 275, 24);
    g.fillStyle = '#fff'; g.font = '8px monospace'; g.fillText(`fichas: ${coins}`, 275, 40);
    g.fillStyle = imitation ? '#5a4a6a' : '#3ab04a'; g.fillRect(244, 48, 62, 10);
    g.fillStyle = '#fff'; g.font = '7px monospace'; g.fillText(imitation ? '' : 'DE VERDADE', 275, 56);
    g.fillStyle = '#e8e2d0'; g.fillRect(242, 64, 66, 22);
    g.fillStyle = '#7a2a2a'; g.font = '6px monospace'; g.fillText('DEFEITO? CHAME', 275, 73); g.fillText('O TÉCNICO', 275, 81);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const d = PAD_DIRS[r][c]; const x = PAD.x + c * PAD.s; const y = PAD.y + r * PAD.s;
      g.fillStyle = d ? '#4a3a5a' : '#c83a3a'; g.fillRect(x + 1, y + 1, PAD.s - 2, PAD.s - 2);
      g.fillStyle = '#fff'; g.font = d ? '11px monospace' : 'bold 6px monospace';
      g.fillText(d ? DIRS[d] : 'PEGAR', x + PAD.s / 2, y + PAD.s / 2 + 4);
    }
    g.fillStyle = '#aaa'; g.font = '6px monospace'; g.fillText(buf.slice(-5).map((d) => DIRS[d]).join(' '), 275, 180);
    // mensagem
    if (msgT > 0 && msg) {
      g.font = 'bold 8px monospace'; g.textAlign = 'center';
      const w = g.measureText(msg).width + 10;
      g.fillStyle = 'rgba(0,0,0,0.75)'; g.fillRect(120 - w / 2, 30, w, 13);
      g.fillStyle = '#fff'; g.fillText(msg, 120, 40);
    }
    // menu de serviço
    if (menu) {
      g.fillStyle = 'rgba(0,0,40,0.92)'; g.fillRect(30, 50, 180, 90);
      g.strokeStyle = '#3af'; g.strokeRect(30.5, 50.5, 179, 89);
      g.fillStyle = '#3af'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText('MENU DE SERVIÇO', 120, 64);
      g.fillStyle = '#9cf'; g.font = '7px monospace'; g.fillText('a máquina finge que você pode ganhar.', 120, 80);
      const opt = (i, txt, y) => { g.fillStyle = menuSel === i ? '#ff0' : '#fff'; g.font = 'bold 8px monospace'; g.fillText(`${menuSel === i ? '▶ ' : ''}${txt}`, 120, y); };
      opt(0, `MODO IMITAÇÃO: ${imitation ? 'LIGADO' : 'DESLIGADO'}`, 102);
      opt(1, 'SAIR', 122);
      g.fillStyle = '#679'; g.font = '6px monospace'; g.fillText('↑↓ escolhe · ENTER confirma', 120, 134);
    }
  }

  if (import.meta.env.DEV) window.__garra = { get phase() { return phase; }, get coins() { return coins; }, get menu() { return menu; }, get imitation() { return imitation; }, prize, pushDir, drop, menuPick, setX(x) { clawX = x; }, get clawX() { return clawX; } };
  return () => S.dispose();
}
