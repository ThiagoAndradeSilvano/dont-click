// LUTA (estátua V) — luta 1×1 de fliperama (mecânica clássica, personagens nossos): você (18 anos, jaqueta
// jeans) contra o DONO DO FLIPERAMA (bigode, regata, avental de fichas).
// ←/→ anda (andar pra trás = defende), ↑ pula, Z/J soco, X/K chute, ↓ ↘ → + soco = joga uma ficha (ou C/L).
// No toque: botões na tela. Barra de vida pros dois; nocaute de um lado ou do outro.
// OS ESPECIAIS DELE: quando a vida dele passa de certos pontos, ele para, levanta os dois braços com
// bandeirinhas numa posição (e o joystick do canto mostra as duas direções) e depois ataca. As 5 poses, em
// ordem, são letras do alfabeto de bandeirinhas: S, O, B, R, E (pista da placa V: uma foto SOBRE a outra).
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 320; const H = 200; const FLOOR = 172;
// direção em ângulo (0 = pra direita, sentido horário na tela): ↓ ↙ ← ↖ ↑ ↗ → ↘
const DIR = { S: Math.PI / 2, SW: (3 * Math.PI) / 4, W: Math.PI, NW: (-3 * Math.PI) / 4, N: -Math.PI / 2, NE: -Math.PI / 4, E: 0, SE: Math.PI / 4 };
const ARROW = { S: '↓', SW: '↙', W: '←', NW: '↖', N: '↑', NE: '↗', E: '→', SE: '↘' };
// as 5 poses (vistas de frente, como quem olha pra ele): B R O W N
const POSES = [['W', 'SE'], ['W', 'NW'], ['S', 'W'], ['W', 'E'], ['S', 'NE']];
const THRESH = [86, 69, 52, 35, 18];

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  const P = { x: 90, y: FLOOR, vx: 0, vy: 0, hp: 100, face: 1, st: 'idle', t: 0, hitT: 0, block: false, cd: 0, special: 0 };
  const B = { x: 230, y: FLOOR, vx: 0, vy: 0, hp: 100, face: -1, st: 'idle', t: 0, hitT: 0, block: false, blockT: 0, think: 1, pose: null, poseT: 0, nextSpecial: 0 };
  const shots = []; // fichas e ondas
  const keys = new Set(); const buf = [];
  let ended = false; let koT = 0; let intro = 1.6; let msg = ''; let msgT = 0; let shake = 0; let time = 0;
  const say = (m, s = 1.4) => { msg = m; msgT = s; };

  // ---------------------------------------------------------- entrada
  const press = (a) => {
    if (ended || intro > 0 || P.st === 'hurt') return;
    if (a === 'jump' && P.y >= FLOOR) { P.vy = -250; tone(300, 500, 0.08, { type: 'square', vol: 0.03 }); }
    if ((a === 'soco' || a === 'chute') && P.st !== 'atk') {
      // meia-lua (↓ ↘ →) nos últimos 0,6s + soco = ficha
      const now = time;
      const seq = buf.filter((b) => now - b.t < 0.6).map((b) => b.d);
      const fwd = P.face > 0 ? 'R' : 'L';
      const i1 = seq.indexOf('D'); const i2 = seq.indexOf(`D${fwd}`, i1); const i3 = seq.indexOf(fwd, i2);
      if (a === 'soco' && i1 >= 0 && i2 > i1 && i3 > i2) { a = 'especial'; buf.length = 0; }
    }
    if (a === 'especial') {
      if (P.cd > 0 || P.st === 'atk') return;
      P.st = 'atk'; P.atk = 'ficha'; P.t = 0; P.cd = 2.4;
      shots.push({ x: P.x + P.face * 16, y: P.y - 34, vx: P.face * 170, owner: 'P', dmg: 8, kind: 'ficha' });
      tone(900, 1400, 0.15, { type: 'triangle', vol: 0.06 });
      return;
    }
    if (a === 'soco' || a === 'chute') { if (P.st === 'atk') return; P.st = 'atk'; P.atk = a; P.t = 0; P.hitDone = false; if (Math.abs(B.x - P.x) < 50 && !B.pose && B.st === 'idle' && Math.random() < 0.42) B.blockT = 0.45; noise(0.05, { f: 2500, type: 'bandpass', vol: 0.06 }); }
  };
  const dirKey = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down' };
  const actKey = { z: 'soco', j: 'soco', x: 'chute', k: 'chute', c: 'especial', l: 'especial' };
  S.on(window, 'keydown', (e) => {
    const k = e.key.toLowerCase();
    if (dirKey[k]) {
      e.preventDefault(); keys.add(dirKey[k]);
      if (dirKey[k] === 'up') press('jump');
      const d = keys.has('down') ? (keys.has('right') ? 'DR' : keys.has('left') ? 'DL' : 'D') : keys.has('right') ? 'R' : keys.has('left') ? 'L' : null;
      if (d) buf.push({ d, t: time });
      if (buf.length > 12) buf.shift();
    }
    if (actKey[k]) { e.preventDefault(); press(actKey[k]); }
  });
  S.on(window, 'keyup', (e) => {
    const k = e.key.toLowerCase();
    if (dirKey[k]) { keys.delete(dirKey[k]); const d = keys.has('down') ? (keys.has('right') ? 'DR' : keys.has('left') ? 'DL' : 'D') : keys.has('right') ? 'R' : keys.has('left') ? 'L' : null; if (d) buf.push({ d, t: time }); }
  });
  // botões de toque
  const BTN = [
    { id: 'left', x: 6, l: '◀', hold: true }, { id: 'right', x: 34, l: '▶', hold: true }, { id: 'jump', x: 62, l: '⤒' },
    { id: 'soco', x: 222, l: '👊' }, { id: 'chute', x: 254, l: '🦶' }, { id: 'especial', x: 286, l: '🪙' },
  ];
  const touchHold = new Map();
  S.on(cv, 'pointerdown', (e) => {
    const p = S.toGame(e);
    const b = BTN.find((q) => p.x >= q.x && p.x <= q.x + 28 && p.y >= 176 && p.y <= 198);
    if (!b) return;
    if (b.hold) { keys.add(b.id); touchHold.set(e.pointerId, b.id); } else press(b.id);
  });
  S.on(window, 'pointerup', (e) => { const id = touchHold.get(e.pointerId); if (id) { keys.delete(id); touchHold.delete(e.pointerId); } });

  // ---------------------------------------------------------- golpes
  const reach = (atk) => (atk === 'soco' ? 30 : 38);
  const atkTime = (atk) => (atk === 'soco' ? 0.28 : 0.42);
  const hitWindow = (atk, t) => (atk === 'soco' ? t > 0.08 && t < 0.18 : t > 0.16 && t < 0.28);
  function hit(target, dmg, from) {
    if (target.block && Math.sign(from.x - target.x) === target.face) dmg = 1; // defendeu de frente
    target.hp = Math.max(0, target.hp - dmg);
    target.hitT = 0.25; shake = dmg > 2 ? 0.18 : 0.05;
    target.vx = Math.sign(target.x - from.x) * (dmg > 2 ? 90 : 40);
    if (dmg > 2) { target.st = 'hurt'; target.t = 0; noise(0.12, { f: 900, vol: 0.25 }); tone(140, 80, 0.12, { type: 'square', vol: 0.08 }); }
    else tone(1200, 1200, 0.04, { type: 'square', vol: 0.05 });
  }

  // ---------------------------------------------------------- IA do dono do fliperama
  function bossAI(dt) {
    if (B.pose) {
      B.poseT -= dt;
      if (B.poseT <= 0) {
        // depois da pose: ou dá uma rasteira correndo (pula!) ou solta uma onda (defende ou pula)
        const kind = B.nextSpecial % 2 === 0 ? 'onda' : 'rasteira';
        if (kind === 'onda') { shots.push({ x: B.x + B.face * 18, y: FLOOR - 14, vx: B.face * 140, owner: 'B', dmg: 12, kind: 'onda' }); tone(200, 600, 0.4, { type: 'sawtooth', vol: 0.06 }); }
        else { B.st = 'rasteira'; B.t = 0; B.vx = B.face * 230; tone(150, 90, 0.4, { type: 'sawtooth', vol: 0.07 }); }
        B.pose = null; B.nextSpecial += 1;
      }
      return;
    }
    if (B.st === 'rasteira') {
      B.t += dt;
      if (Math.abs(B.x - P.x) < 22 && P.y >= FLOOR - 2 && !B.hitDone) { B.hitDone = true; hit(P, 11, B); }
      if (B.t > 0.6) { B.st = 'idle'; B.vx = 0; B.hitDone = false; }
      return;
    }
    // especial quando a vida passa de um dos pontos
    if (B.nextSpecial < POSES.length && B.hp <= THRESH[B.nextSpecial] && B.st !== 'hurt') {
      B.pose = POSES[B.nextSpecial]; B.poseT = 1.6; B.st = 'idle'; B.vx = 0;
      say('ELE LEVANTOU AS BANDEIRINHAS', 1.4);
      tone(660, 660, 0.12, { type: 'square', vol: 0.05 }); tone(880, 880, 0.12, { type: 'square', vol: 0.05, t: 0.14 });
      return;
    }
    if (B.st === 'atk' || B.st === 'hurt') return;
    B.think -= dt;
    const dist = Math.abs(B.x - P.x);
    if (B.blockT > 0) { B.blockT -= dt; B.block = true; } else B.block = false;
    if (B.think <= 0) {
      B.think = 0.25 + Math.random() * 0.4;
      if (dist > 40) B.vx = B.face * 80;
      else if (Math.random() < 0.75) { B.vx = 0; B.st = 'atk'; B.atk = Math.random() < 0.6 ? 'soco' : 'chute'; B.t = 0; B.hitDone = false; }
      else { B.vx = -B.face * 60; if (Math.random() < 0.5) B.blockT = 0.5; }
    }
  }

  // ---------------------------------------------------------- laço
  S.loop((dt, t) => {
    time += dt;
    if (msgT > 0) msgT -= dt;
    if (shake > 0) shake -= dt;
    if (intro > 0) { intro -= dt; if (intro <= 0) say('LUTA!', 1); }
    if (!ended && intro <= 0) {
      P.cd = Math.max(0, P.cd - dt);
      // jogador
      P.face = B.x > P.x ? 1 : -1; B.face = -P.face;
      const back = P.face > 0 ? 'left' : 'right'; const fwd = P.face > 0 ? 'right' : 'left';
      P.block = keys.has(back) && P.y >= FLOOR && P.st !== 'atk';
      if (P.st !== 'hurt' && P.st !== 'atk') P.vx = keys.has(fwd) ? P.face * 85 : keys.has(back) ? -P.face * 60 : 0;
      if (P.st === 'atk') {
        P.t += dt;
        if (P.atk !== 'ficha' && hitWindow(P.atk, P.t) && !P.hitDone && Math.abs(B.x - P.x) < reach(P.atk) && !B.pose) { P.hitDone = true; hit(B, P.atk === 'soco' ? 4 : 6, P); }
        if (P.t > (P.atk === 'ficha' ? 0.3 : atkTime(P.atk))) P.st = 'idle';
      }
      if (P.st === 'hurt') { P.t += dt; if (P.t > 0.3) P.st = 'idle'; }
      bossAI(dt);
      if (B.st === 'atk') {
        B.t += dt;
        if (hitWindow(B.atk, B.t) && !B.hitDone && Math.abs(B.x - P.x) < reach(B.atk)) { B.hitDone = true; hit(P, B.atk === 'soco' ? 5 : 8, B); }
        if (B.t > atkTime(B.atk) + 0.15) B.st = 'idle';
      }
      if (B.st === 'hurt') { B.t += dt; if (B.t > 0.3) B.st = 'idle'; }
      // física
      for (const f of [P, B]) {
        f.vy += 700 * dt; f.y += f.vy * dt; if (f.y >= FLOOR) { f.y = FLOOR; f.vy = 0; }
        f.x += f.vx * dt; if (f.st === 'hurt') f.vx *= 0.9;
        f.x = Math.max(16, Math.min(W - 16, f.x));
        f.hitT = Math.max(0, f.hitT - dt);
      }
      if (Math.abs(P.x - B.x) < 20) { const push = (20 - Math.abs(P.x - B.x)) / 2; P.x -= P.face * push; B.x += P.face * push; }
      // projéteis
      for (const s of shots) s.x += s.vx * dt;
      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i];
        const tgt = s.owner === 'P' ? B : P;
        const yHit = s.kind === 'onda' ? tgt.y >= FLOOR - 20 : true;
        if (Math.abs(s.x - tgt.x) < 14 && yHit && !(s.owner === 'P' && B.pose)) { shots.splice(i, 1); hit(tgt, s.dmg, { x: s.x - s.vx * 0.05 }); continue; }
        if (s.x < -20 || s.x > W + 20) shots.splice(i, 1);
      }
      if (P.hp <= 0 || B.hp <= 0) {
        ended = true; koT = 0;
        say(B.hp <= 0 ? 'NOCAUTE! VOCÊ VENCEU' : 'NOCAUTE', 3);
        noise(1, { f: 300, vol: 0.3 });
        S.later(() => (B.hp <= 0 ? win() : lose('NOCAUTE')), 2600);
      }
    }
    draw(t);
  });

  // ---------------------------------------------------------- desenho
  function arm(x, y, ang, len, col, flag) {
    const ex = x + Math.cos(ang) * len; const ey = y + Math.sin(ang) * len;
    g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    if (flag) {
      g.lineWidth = 1; g.strokeStyle = '#ddd'; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.cos(ang) * 10, ey + Math.sin(ang) * 10); g.stroke();
      const fx = ex + Math.cos(ang) * 10; const fy = ey + Math.sin(ang) * 10;
      g.fillStyle = '#e8c020'; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(ang + 1.9) * 9, fy + Math.sin(ang + 1.9) * 9); g.lineTo(ex + Math.cos(ang) * 4 + Math.cos(ang + 1.6) * 8, ey + Math.sin(ang) * 4 + Math.sin(ang + 1.6) * 8); g.fill();
      g.fillStyle = '#d02020'; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(ang + 1.9) * 9, fy + Math.sin(ang + 1.9) * 9); g.lineTo(fx + Math.cos(ang + 1.2) * 6, fy + Math.sin(ang + 1.2) * 6); g.fill();
    }
    g.lineWidth = 1;
  }
  function fighter(f, isBoss, t) {
    const x = f.x; const y = f.y; const fc = f.face;
    const flash = f.hitT > 0 && Math.floor(t * 30) % 2;
    const skin = isBoss ? '#b07850' : '#d8a070';
    const top = isBoss ? '#f0f0f0' : '#3a5a9a';
    const legs = isBoss ? '#3a3a3a' : '#2a3a6a';
    const lean = f.st === 'atk' ? fc * 4 : 0;
    const crouch = f.st === 'rasteira' ? 18 : 0;
    // pernas
    g.fillStyle = flash ? '#fff' : legs;
    if (f.st === 'rasteira') { g.fillRect(x - 14, y - 10, 28, 8); }
    else {
      const step = f.vx !== 0 && f.y >= FLOOR ? Math.sin(t * 14) * 3 : 0;
      g.fillRect(x - 7 + step, y - 24, 5, 24); g.fillRect(x + 2 - step, y - 24, 5, 24);
      if (f.st === 'atk' && f.atk === 'chute') { g.fillRect(x + (fc > 0 ? 4 : -32), y - 30, 28, 5); }
    }
    // tronco
    g.fillStyle = flash ? '#fff' : top;
    g.fillRect(x - 9 + lean, y - 48 + crouch, 18, 24 - crouch * 0.4);
    if (isBoss) { g.fillStyle = '#c84a30'; g.fillRect(x - 8 + lean, y - 34 + crouch, 16, 9); g.fillStyle = '#e8c040'; g.fillRect(x - 5 + lean, y - 32 + crouch, 2, 2); g.fillRect(x + 1 + lean, y - 30 + crouch, 2, 2); }
    else { g.fillStyle = '#9ab0d8'; g.fillRect(x - 9 + lean, y - 48 + crouch, 3, 24 - crouch * 0.4); }
    // cabeça
    g.fillStyle = flash ? '#fff' : skin;
    g.fillRect(x - 6 + lean, y - 60 + crouch, 12, 12);
    g.fillStyle = '#2a1a10';
    if (isBoss) { g.fillRect(x - 6 + lean, y - 61 + crouch, 12, 3); g.fillRect(x - 5 + lean + fc * 2, y - 52 + crouch, 8, 2); }
    else { g.fillRect(x - 7 + lean, y - 62 + crouch, 14, 5); }
    g.fillStyle = '#000'; g.fillRect(x + fc * 2 + lean, y - 56 + crouch, 2, 2);
    // braços
    const sx = x + lean; const sy = y - 46 + crouch;
    if (isBoss && f.pose) {
      // a pose de bandeirinha, vista de frente (direção como quem olha pra ele)
      arm(sx - 7, sy, DIR[f.pose[0]], 18, skin, true);
      arm(sx + 7, sy, DIR[f.pose[1]], 18, skin, true);
    } else if (f.st === 'atk' && f.atk === 'soco') {
      arm(sx + fc * 6, sy + 2, fc > 0 ? 0 : Math.PI, f.t > 0.06 && f.t < 0.2 ? 24 : 12, skin);
    } else if (f.block) {
      arm(sx + fc * 6, sy + 2, fc > 0 ? -1.2 : -1.9, 14, skin);
    } else {
      arm(sx + fc * 6, sy + 2, fc > 0 ? 0.6 : Math.PI - 0.6, 14, skin);
      arm(sx - fc * 6, sy + 2, fc > 0 ? 1.8 : Math.PI - 1.8, 12, skin);
    }
  }
  function draw(t) {
    const ox = shake > 0 ? (Math.random() - 0.5) * 4 : 0;
    g.save(); g.translate(ox, 0);
    // o salão do fliperama: máquinas no fundo, piso quadriculado, neon
    g.fillStyle = '#140c20'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) {
      const x = 8 + i * 40;
      g.fillStyle = '#241a3a'; g.fillRect(x, 64, 30, 80);
      g.fillStyle = ['#3af', '#f3a', '#fd3', '#3f9'][i % 4]; g.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3 + i); g.fillRect(x + 4, 72, 22, 18); g.globalAlpha = 1;
      g.fillStyle = '#0a0612'; g.fillRect(x + 6, 100, 18, 6);
    }
    g.fillStyle = '#ff40a0'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.globalAlpha = 0.7 + 0.3 * Math.sin(t * 2);
    g.fillText('FLIPER DO BAIRRO', W / 2, 52); g.globalAlpha = 1;
    for (let x = 0; x < W; x += 16) for (let y = FLOOR; y < H; y += 8) { g.fillStyle = ((x / 16 + (y - FLOOR) / 8) % 2) ? '#2a2236' : '#1e182a'; g.fillRect(x, y, 16, 8); }
    for (const s of shots) {
      if (s.kind === 'ficha') { g.fillStyle = '#e8c040'; g.beginPath(); g.arc(s.x, s.y, 4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#a08020'; g.fillRect(s.x - 1, s.y - 1, 2, 2); }
      else { g.fillStyle = 'rgba(120,220,255,0.8)'; g.beginPath(); g.ellipse(s.x, s.y, 10, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(s.x - 2, s.y - 2, 4, 4); }
    }
    fighter(B, true, t);
    fighter(P, false, t);
    g.restore();
    // vidas
    const bar = (x, hp, right) => {
      g.fillStyle = '#400'; g.fillRect(x, 8, 130, 8);
      g.fillStyle = hp > 30 ? '#f0d040' : '#f04030';
      const w = (130 * hp) / 100;
      g.fillRect(right ? x + 130 - w : x, 8, w, 8);
      g.strokeStyle = '#fff'; g.strokeRect(x - 0.5, 7.5, 131, 9);
    };
    bar(10, P.hp, false); bar(W - 140, B.hp, true);
    g.fillStyle = '#fff'; g.font = '7px monospace'; g.textAlign = 'left'; g.fillText('VOCÊ', 10, 25);
    g.textAlign = 'right'; g.fillText('O DONO DO FLIPERAMA', W - 10, 25);
    // joystick do canto: mostra a pose dele
    if (B.pose) {
      // o quadro da pose: ele de frente, grande, com as duas bandeirinhas (e as direções do joystick embaixo)
      const bx = W / 2 - 40; const by = 30;
      g.fillStyle = '#0a0612'; g.fillRect(bx, by, 80, 92);
      g.strokeStyle = '#ff40a0'; g.strokeRect(bx + 0.5, by + 0.5, 79, 91);
      const cx = W / 2; const sy = by + 40;
      g.fillStyle = '#f0f0f0'; g.fillRect(cx - 7, sy - 2, 14, 22); // regata
      g.fillStyle = '#3a3a3a'; g.fillRect(cx - 6, sy + 20, 5, 20); g.fillRect(cx + 1, sy + 20, 5, 20);
      g.fillStyle = '#b07850'; g.fillRect(cx - 5, sy - 14, 10, 11);
      g.fillStyle = '#2a1a10'; g.fillRect(cx - 5, sy - 15, 10, 3); g.fillRect(cx - 4, sy - 7, 8, 2);
      arm(cx - 7, sy + 1, DIR[B.pose[0]], 20, '#b07850', true);
      arm(cx + 7, sy + 1, DIR[B.pose[1]], 20, '#b07850', true);
      g.fillStyle = '#fff'; g.font = 'bold 12px monospace'; g.textAlign = 'center';
      g.fillText(`${ARROW[B.pose[0]]}  ${ARROW[B.pose[1]]}`, cx, by + 88);
    }
    // botões de toque
    for (const b of BTN) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(b.x, 178, 28, 20); g.fillStyle = '#fff'; g.font = '10px monospace'; g.textAlign = 'center'; g.fillText(b.l, b.x + 14, 192); }
    if (P.cd > 0) { g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(286, 178, 28, 20 * (P.cd / 2.4)); }
    if (intro > 0) { g.fillStyle = '#fff'; g.font = 'bold 14px monospace'; g.textAlign = 'center'; g.fillText('ROUND 1', W / 2, 100); g.font = '7px monospace'; g.fillText('←→ anda (pra trás defende) · ↑ pula · Z soco · X chute · ↓↘→+Z ficha', W / 2, 116); }
    if (msgT > 0 && msg) { g.fillStyle = '#fff'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText(msg, W / 2, B.pose ? 134 : 104); }
  }

  if (import.meta.env.DEV) window.__luta = { P, B, press, keys, get ended() { return ended; } };
  return () => S.dispose();
}
