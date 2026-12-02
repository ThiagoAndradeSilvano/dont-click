// BLOQUINHOS (estátua IV) — peças de 4 blocos caindo (mecânica clássica de fliperama), mas cada bloco é uma
// das formas de criança do trote (quadrado, círculo, triângulo, estrela, losango, coração, retângulo).
// ←/→ anda, ↑ gira, ↓ desce mais rápido, ESPAÇO solta de vez. No toque: botões embaixo da tela.
// Cada linha fechada deixa uma palavra que não é daqui no quadro do lado (cirílico). 5 linhas = venceu.
// Chegou no teto = perdeu.
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 240; const H = 180;
const COLS = 10; const ROWS = 18; const C = 9;
const BX = 18; const BY = 8;
const GOAL = 5;
// cada linha fechada deixa duas sílabas iguais no ar: a língua do pê (pista da placa IV)
const WORDS = ['BLO-PO', 'CO-PO', 'CA-PA', 'I-PI', 'U-PU'];
const PIECES = {
  I: { cells: [[0, 1], [1, 1], [2, 1], [3, 1]], shape: 'ret', color: '#8fd3f4' },
  O: { cells: [[1, 0], [2, 0], [1, 1], [2, 1]], shape: 'quad', color: '#f6d365' },
  T: { cells: [[1, 0], [0, 1], [1, 1], [2, 1]], shape: 'tri', color: '#c3a6ff' },
  S: { cells: [[1, 0], [2, 0], [0, 1], [1, 1]], shape: 'estrela', color: '#ffb347' },
  Z: { cells: [[0, 0], [1, 0], [1, 1], [2, 1]], shape: 'circ', color: '#ff7b7b' },
  J: { cells: [[0, 0], [0, 1], [1, 1], [2, 1]], shape: 'losango', color: '#7bdcb5' },
  L: { cells: [[2, 0], [0, 1], [1, 1], [2, 1]], shape: 'coracao', color: '#ff9ad5' },
};
const KEYS = Object.keys(PIECES);

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  const board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let bag = []; const nextKey = () => { if (!bag.length) bag = [...KEYS].sort(() => Math.random() - 0.5); return bag.pop(); };
  let cur = null; let next = nextKey();
  let fallT = 0; let lockT = 0; let lines = 0; let ended = false; let flash = []; let flashT = 0; let started = false;
  const shown = [];

  function spawn() {
    const k = next; next = nextKey();
    cur = { k, cells: PIECES[k].cells.map((c) => [...c]), x: 3, y: 0 };
    if (collide(cur.cells, cur.x, cur.y)) { ended = true; noise(0.8, { f: 200, vol: 0.3 }); S.later(() => lose(`CHEGOU NO TETO (${lines}/${GOAL})`), 900); }
  }
  const collide = (cells, x, y) => cells.some(([cx, cy]) => { const bx = x + cx; const by = y + cy; return bx < 0 || bx >= COLS || by >= ROWS || (by >= 0 && board[by][bx]); });
  function rotate() {
    if (cur.k === 'O') return;
    const size = cur.k === 'I' ? 4 : 3;
    const rot = cur.cells.map(([x, y]) => [size - 1 - y, x]);
    for (const kick of [0, -1, 1, -2, 2]) if (!collide(rot, cur.x + kick, cur.y)) { cur.cells = rot; cur.x += kick; lockT = 0; tone(700, 700, 0.03, { type: 'square', vol: 0.03 }); return; }
  }
  function move(dx) { if (!collide(cur.cells, cur.x + dx, cur.y)) { cur.x += dx; lockT = 0; tone(420, 420, 0.02, { type: 'square', vol: 0.02 }); } }
  function drop(hard) {
    if (hard) { while (!collide(cur.cells, cur.x, cur.y + 1)) cur.y += 1; lock(); return; }
    if (!collide(cur.cells, cur.x, cur.y + 1)) { cur.y += 1; fallT = 0; } else lockT = 1;
  }
  function lock() {
    for (const [cx, cy] of cur.cells) { const by = cur.y + cy; if (by >= 0) board[by][cur.x + cx] = cur.k; }
    tone(200, 160, 0.06, { type: 'square', vol: 0.04 });
    const full = []; for (let r = 0; r < ROWS; r++) if (board[r].every(Boolean)) full.push(r);
    if (full.length) {
      flash = full; flashT = 0.35;
      for (const r of full) { board.splice(r, 1); board.unshift(Array(COLS).fill(null)); }
      for (let i = 0; i < full.length && lines < GOAL; i++) { shown.push(WORDS[lines]); lines += 1; }
      [523, 659, 784].forEach((f, i) => tone(f, f, 0.15, { type: 'triangle', vol: 0.06, t: i * 0.07 }));
      if (lines >= GOAL) { ended = true; cur = null; S.later(() => win(), 2200); return; }
    }
    spawn();
  }

  const act = (a) => {
    if (ended) return;
    if (!started) { started = true; spawn(); return; }
    if (!cur) return;
    if (a === 'left') move(-1); else if (a === 'right') move(1); else if (a === 'rot') rotate(); else if (a === 'down') drop(false); else if (a === 'hard') drop(true);
  };
  S.on(window, 'keydown', (e) => {
    const k = e.key.toLowerCase();
    const map = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'rot', w: 'rot', x: 'rot', arrowdown: 'down', s: 'down', ' ': 'hard', enter: 'hard' };
    if (!started && !ended && k.length <= 10) { e.preventDefault(); act('start'); return; }
    if (map[k]) { e.preventDefault(); act(map[k]); }
  });
  // botões de toque (desenhados no canvas, embaixo do quadro do lado)
  const BTN = [{ a: 'left', x: 120, l: '◀' }, { a: 'rot', x: 148, l: '⟳' }, { a: 'right', x: 176, l: '▶' }, { a: 'hard', x: 204, l: '▼' }];
  S.on(cv, 'pointerdown', (e) => {
    const p = S.toGame(e);
    if (!started) { act('start'); return; }
    const b = BTN.find((q) => p.x >= q.x && p.x <= q.x + 24 && p.y >= 150 && p.y <= 172);
    if (b) act(b.a);
  });

  S.loop((dt, t) => {
    if (flashT > 0) flashT -= dt;
    if (started && cur && !ended) {
      const speed = Math.max(0.28, 0.75 - lines * 0.08);
      fallT += dt;
      if (fallT >= speed) { fallT = 0; if (!collide(cur.cells, cur.x, cur.y + 1)) cur.y += 1; }
      if (collide(cur.cells, cur.x, cur.y + 1)) { lockT += dt; if (lockT > 0.45) { lockT = 0; lock(); } } else lockT = 0;
    }
    draw(t);
  });

  // ---------------------------------------------------------- desenho
  function cellShape(x, y, k, ghost) {
    const P = PIECES[k]; const cx = x + C / 2; const cy = y + C / 2;
    g.fillStyle = ghost ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.25)'; g.fillRect(x, y, C, C);
    if (ghost) return;
    g.fillStyle = P.color;
    g.beginPath();
    switch (P.shape) {
      case 'quad': g.rect(x + 1, y + 1, C - 2, C - 2); break;
      case 'ret': g.rect(x + 1, y + 2, C - 2, C - 4); break;
      case 'circ': g.arc(cx, cy, 3.8, 0, Math.PI * 2); break;
      case 'tri': g.moveTo(cx, y + 1); g.lineTo(x + C - 1, y + C - 1); g.lineTo(x + 1, y + C - 1); break;
      case 'losango': g.moveTo(cx, y + 0.5); g.lineTo(x + C - 0.5, cy); g.lineTo(cx, y + C - 0.5); g.lineTo(x + 0.5, cy); break;
      case 'coracao': g.arc(cx - 2, cy - 1, 2.2, 0, Math.PI * 2); g.arc(cx + 2, cy - 1, 2.2, 0, Math.PI * 2); g.moveTo(x + 1, cy); g.lineTo(cx, y + C - 1); g.lineTo(x + C - 1, cy); break;
      case 'estrela': for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? 1.8 : 4.3; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } break;
      default: g.rect(x + 1, y + 1, C - 2, C - 2);
    }
    g.fill();
  }
  function draw(t) {
    // quarto de criança: parede listrada
    g.fillStyle = '#2b2540'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#322b4c'; for (let x = 0; x < W; x += 12) g.fillRect(x, 0, 6, H);
    // quadro
    g.fillStyle = '#0d0b18'; g.fillRect(BX - 2, BY - 2, COLS * C + 4, ROWS * C + 4);
    g.strokeStyle = '#8a7ad0'; g.strokeRect(BX - 2.5, BY - 2.5, COLS * C + 5, ROWS * C + 5);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (board[r][c]) cellShape(BX + c * C, BY + r * C, board[r][c]);
    if (cur) {
      // sombra de onde vai cair
      let gy = cur.y; while (!collide(cur.cells, cur.x, gy + 1)) gy += 1;
      for (const [cx, cy] of cur.cells) cellShape(BX + (cur.x + cx) * C, BY + (gy + cy) * C, cur.k, true);
      for (const [cx, cy] of cur.cells) if (cur.y + cy >= 0) cellShape(BX + (cur.x + cx) * C, BY + (cur.y + cy) * C, cur.k);
    }
    if (flashT > 0) { g.fillStyle = `rgba(255,255,255,${flashT * 2})`; g.fillRect(BX, BY, COLS * C, ROWS * C); }
    // painel: próxima peça + as palavras que as linhas deixaram
    g.fillStyle = '#d8d0ff'; g.font = '8px monospace'; g.textAlign = 'left';
    g.fillText('PRÓXIMA', 122, 16);
    for (const [cx, cy] of PIECES[next].cells) cellShape(124 + cx * C, 22 + cy * C, next);
    g.fillText(`LINHAS ${lines}/${GOAL}`, 122, 52);
    g.fillStyle = '#f4ecd8'; g.fillRect(120, 58, 112, 84);
    g.fillStyle = '#c8b898'; for (let y = 68; y < 142; y += 10) g.fillRect(122, y, 108, 1);
    g.fillStyle = '#3a2a6a'; g.font = 'bold 10px serif';
    shown.forEach((w, i) => g.fillText(w, 126, 67 + i * 14));
    if (!shown.length) { g.fillStyle = '#9a8a6a'; g.font = '7px monospace'; g.fillText('(cada linha fechada', 125, 80); g.fillText(' deixa uma coisa aqui)', 125, 90); }
    // botões de toque
    for (const b of BTN) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(b.x, 150, 24, 22); g.fillStyle = '#fff'; g.font = '11px monospace'; g.textAlign = 'center'; g.fillText(b.l, b.x + 12, 165); }
    if (!started) {
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(BX, 60, COLS * C, 50);
      g.fillStyle = '#fff'; g.font = 'bold 8px monospace'; g.textAlign = 'center';
      g.fillText(Math.floor(t * 2) % 2 ? 'APERTA QUALQUER' : 'TECLA PRA COMEÇAR', BX + (COLS * C) / 2, 80);
      g.font = '6px monospace'; g.fillText('← → anda · ↑ gira', BX + (COLS * C) / 2, 94); g.fillText('↓ desce · ESPAÇO solta', BX + (COLS * C) / 2, 102);
    }
  }

  if (import.meta.env.DEV) window.__blocos = { board, get lines() { return lines; }, get cur() { return cur; }, act, fillRows(n) { for (let r = ROWS - n; r < ROWS; r++) for (let c = 0; c < COLS; c++) board[r][c] = c === 0 ? null : 'O'; } };
  return () => S.dispose();
}
