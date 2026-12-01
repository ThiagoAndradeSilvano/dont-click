// JOGO DA VELHA DE GIZ (estátua VI) — riscado na calçada, contra "o Cérebro", um menino de óculos que diz
// que ganhou de todo mundo numa exposição em Toronto. Ele joga perfeito: começa sempre e nunca perde.
// Pra vencer: EMPATAR 3 vezes ("empate também é perder pra mim"). Se ele ganhar uma, perdeu.
// No fim ele conta o segredo: "eu sempre começo assim" — a sequência de lances dele em setas (a pista da garra).
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 320; const H = 200;
const GX = 110; const GY = 30; const CELL = 46;
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const ARROWS = ['↖', '→', '↓', '←', '↘'];

const winner = (b) => { for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'empate' : null; };
// minimax: o Cérebro (O) nunca perde
function best(b, me) {
  const w = winner(b);
  if (w === 'O') return { s: 10 }; if (w === 'X') return { s: -10 }; if (w === 'empate') return { s: 0 };
  const moves = [];
  for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = me; const r = best(b, me === 'O' ? 'X' : 'O'); b[i] = null; moves.push({ i, s: r.s }); }
  const target = me === 'O' ? Math.max(...moves.map((m) => m.s)) : Math.min(...moves.map((m) => m.s));
  const opts = moves.filter((m) => m.s === target);
  return opts[(Math.random() * opts.length) | 0];
}

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  let board = Array(9).fill(null); let turn = 'O'; let draws = 0; let ended = false;
  let talk = 'Me chamam de Cérebro. Já ganhei de todo mundo numa exposição em Toronto. Eu começo.';
  let talkT = 4; let thinkT = 1.2; let roundEnd = 0; let lineAnim = null; let reveal = 0;
  const strokes = []; // pra animar o giz

  const say = (t, s = 3) => { talk = t; talkT = s; };
  function place(i, who) {
    board[i] = who; strokes.push({ i, who, t: 0 });
    noise(0.12, { f: 2600, type: 'bandpass', vol: 0.12, q: 2 }); tone(who === 'X' ? 600 : 420, who === 'X' ? 560 : 380, 0.06, { type: 'triangle', vol: 0.04 });
    const w = winner(board);
    if (w) endRound(w);
    else turn = who === 'X' ? 'O' : 'X';
    if (!w && turn === 'O') thinkT = 0.7 + Math.random() * 0.5;
  }
  function endRound(w) {
    turn = null;
    if (w === 'O') {
      lineAnim = LINES.find(([a, c, d]) => board[a] === 'O' && board[c] === 'O' && board[d] === 'O');
      say('Eu disse. Ninguém ganha do Cérebro.', 3);
      tone(300, 150, 0.4, { type: 'sawtooth', vol: 0.06 });
      if (!ended) { ended = true; S.later(() => lose(`O CÉREBRO GANHOU (empates: ${draws}/3)`), 1800); }
      return;
    }
    draws += 1;
    [523, 659].forEach((f, k) => tone(f, f, 0.15, { type: 'triangle', vol: 0.06, t: k * 0.1 }));
    if (draws >= 3) {
      say('...Três empates. Empate também é perder pra mim. Tá. Vou te contar um segredo.', 4);
      reveal = 0.01;
      return;
    }
    say(draws === 1 ? 'Empate. Hmpf. De novo.' : 'Outro empate?! Ninguém em Toronto empatou duas vezes.', 2.6);
    roundEnd = 2;
  }
  S.on(cv, 'pointerdown', (e) => {
    if (turn !== 'X' || ended) return;
    const p = S.toGame(e);
    const c = Math.floor((p.x - GX) / CELL); const r = Math.floor((p.y - GY) / CELL);
    if (c < 0 || c > 2 || r < 0 || r > 2) return;
    const i = r * 3 + c;
    if (board[i]) return;
    place(i, 'X');
  });
  // teclado: 1-9 como no teclado numérico (7 8 9 em cima)
  S.on(window, 'keydown', (e) => {
    const n = Number(e.key);
    if (turn !== 'X' || ended || !(n >= 1 && n <= 9)) return;
    const map = { 7: 0, 8: 1, 9: 2, 4: 3, 5: 4, 6: 5, 1: 6, 2: 7, 3: 8 };
    const i = map[n]; if (!board[i]) { e.preventDefault(); place(i, 'X'); }
  });

  S.loop((dt, t) => {
    if (talkT > 0) talkT -= dt;
    for (const s of strokes) s.t = Math.min(1, s.t + dt * 4);
    if (turn === 'O' && !ended) {
      thinkT -= dt;
      if (thinkT <= 0) place(best([...board], 'O').i, 'O');
    }
    if (roundEnd > 0) { roundEnd -= dt; if (roundEnd <= 0) { board = Array(9).fill(null); strokes.length = 0; turn = 'O'; thinkT = 1; } }
    if (reveal) { reveal += dt; if (reveal > 7.5 && !ended) { ended = true; win(); } }
    draw(t);
  });

  // ---------------------------------------------------------- desenho
  function chalkLine(x1, y1, x2, y2, col, k = 1) {
    g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x1 + 1, y1 + 1); g.lineTo(x1 + 1 + (x2 - x1) * k, y1 + 1 + (y2 - y1) * k); g.stroke();
  }
  function draw(t) {
    // calçada
    g.fillStyle = '#7e7c76'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#74726c'; for (let y = 0; y < H; y += 20) for (let x = (y / 20) % 2 ? 0 : 20; x < W; x += 40) g.fillRect(x, y, 20, 20);
    // grade de giz
    for (let k = 1; k < 3; k++) { chalkLine(GX + k * CELL, GY + 2, GX + k * CELL, GY + 3 * CELL - 2, '#f2f0e8'); chalkLine(GX + 2, GY + k * CELL, GX + 3 * CELL - 2, GY + k * CELL, '#f2f0e8'); }
    for (const s of strokes) {
      const cx = GX + (s.i % 3) * CELL + CELL / 2; const cy = GY + Math.floor(s.i / 3) * CELL + CELL / 2; const r = 14;
      if (s.who === 'X') { chalkLine(cx - r, cy - r, cx + r, cy + r, '#f2f0e8', Math.min(1, s.t * 2)); if (s.t > 0.5) chalkLine(cx + r, cy - r, cx - r, cy + r, '#f2f0e8', (s.t - 0.5) * 2); }
      else { g.strokeStyle = '#f0a0c8'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.t); g.stroke(); }
    }
    if (lineAnim) { const p = (i) => [GX + (i % 3) * CELL + CELL / 2, GY + Math.floor(i / 3) * CELL + CELL / 2]; const [a, , d] = lineAnim; chalkLine(...p(a), ...p(d), '#f05080'); }
    // o Cérebro (menino de óculos, cabeção) sentado no meio-fio
    const bx = 276; const by = 120;
    g.fillStyle = '#3a5a9a'; g.fillRect(bx - 12, by, 24, 26);
    g.fillStyle = '#c8946a'; g.beginPath(); g.arc(bx, by - 12, 15, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(bx, by - 18, 15, Math.PI, 0); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 2; g.strokeRect(bx - 11, by - 15, 8, 6); g.strokeRect(bx + 3, by - 15, 8, 6); g.beginPath(); g.moveTo(bx - 3, by - 12); g.lineTo(bx + 3, by - 12); g.stroke();
    g.fillStyle = '#111'; g.fillRect(bx - 8, by - 13, 2, 2); g.fillRect(bx + 6, by - 13, 2, 2);
    g.fillStyle = '#7a2a2a'; g.fillRect(bx - 4, by - 4, 8, 2);
    g.fillStyle = '#e8e2d0'; g.fillRect(bx - 16, by + 8, 6, 3); // giz na mão
    // placar de empates
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 0, W, 12);
    g.fillStyle = '#fff'; g.font = '8px monospace'; g.textAlign = 'left'; g.fillText(`empates: ${draws}/3`, 6, 9);
    g.textAlign = 'right'; g.fillText(turn === 'X' ? 'sua vez (clique ou 1-9)' : turn === 'O' ? 'o Cérebro tá pensando...' : '', W - 6, 9);
    // fala
    if (talkT > 0 || reveal) {
      // balão na coluna da esquerda (a grade fica no meio, o menino na direita)
      g.font = '8px monospace'; g.textAlign = 'left';
      const lines = wrap(reveal ? (reveal < 3 ? talk : 'Eu sempre começo assim. Ninguém nunca percebe:') : talk, 19);
      const bh = 8 + lines.length * 10;
      g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(4, 20, 100, bh);
      g.beginPath(); g.moveTo(104, 26); g.lineTo(110, 30); g.lineTo(104, 34); g.fill();
      g.fillStyle = '#1a1a1a'; lines.forEach((l, i) => g.fillText(l, 8, 30 + i * 10));
    }
    // a sequência dele, riscada no chão
    if (reveal > 3) {
      const n = Math.min(ARROWS.length, Math.floor((reveal - 3) / 0.6) + 1);
      g.fillStyle = '#f0a0c8'; g.font = 'bold 20px monospace'; g.textAlign = 'center';
      for (let i = 0; i < n; i++) g.fillText(ARROWS[i], GX + 1.5 * CELL + (i - 2) * 22, 190);
    }
  }
  function wrap(text, n) {
    const out = []; let cur = '';
    for (const w of text.split(' ')) { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  if (import.meta.env.DEV) window.__velha = { get board() { return board; }, get turn() { return turn; }, get draws() { return draws; }, play: (i) => { if (turn === 'X' && !board[i]) place(i, 'X'); }, best: () => best([...board], 'X') };
  return () => S.dispose();
}
