// LABIRINTO (estátua III) — mecânica de labirinto de fliperama com visual nosso: você é a SETINHA do mouse
// comendo os "cliques" do chão, fugindo de quatro POMBOS (os do clicker). O milho (pontão) deixa os pombos
// assustados e dá pra espantar eles. 3 vidas.
// FASE 01 completa → a máquina libera o seletor de fase (3 dígitos). Qualquer fase joga normal e volta pro
// seletor ("a máquina contou essa"). Só a fase que a máquina NÃO sabe contar (256: o contador de 8 bits vira)
// quebra a tela: a metade da direita vira lixo com trigramas chineses no meio. Come os cliques da metade
// boa e a máquina trava → venceu. O seletor fica liberado pra próxima tentativa (localStorage).
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const MAZE = [
  '###################',
  '#........#........#',
  '#o##.###.#.###.##o#',
  '#.................#',
  '#.##.#.#####.#.##.#',
  '#....#...#...#....#',
  '####.###.#.###.####',
  '#.......   .......#',
  '####.#.#####.#.####',
  '#........#........#',
  '#o##.###.#.###.##o#',
  '#.................#',
  '###################',
];
const COLS = 19; const ROWS = 13; const T = 12;
const W = COLS * T; const H = ROWS * T + 16; // + faixa do placar
const OY = 14;
const UNLOCK_KEY = 'sn_labirinto_seletor';
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
// na tela quebrada a máquina repete uma fileira de dois em dois (M A Q U I N A em código): pista da placa III
const HEXROW = ['4D', '41', '51', '55', '49', '4E', '41'];

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H, { crt: true });
  const { g, cv } = S;
  let unlocked = false;
  try { unlocked = localStorage.getItem(UNLOCK_KEY) === '1'; } catch {}
  let mode = unlocked ? 'select' : 'ready'; // ready → play → (dead) → clear → select → ...
  let level = 1; let sel = [0, 0, 2]; let selIdx = 0;
  let grid = []; let dotsLeft = 0; let lives = 3; let killScreen = false;
  let player; let birds = []; let fright = 0; let modeT = 0; let msg = ''; let msgT = 0; let ended = false;
  let garbage = [];
  const want = { dir: null };

  function buildLevel(n) {
    level = n; killScreen = n === 256;
    grid = MAZE.map((row) => row.split(''));
    garbage = [];
    if (killScreen) {
      // a máquina não sabe contar 256: a metade da direita vira lixo (parede) com trigramas no meio
      let hx = 0;
      for (let r = 1; r < ROWS - 1; r++) for (let c = 10; c < COLS - 1; c++) {
        grid[r][c] = '#';
        // a fileira aparece inteira e em ordem em algumas linhas (da esquerda pra direita)
        const inRow = r % 3 === 1 && c >= 11 && c < 11 + HEXROW.length;
        garbage.push({ r, c, kind: inRow ? 'hex' : 'junk', hex: inRow ? HEXROW[(c - 11) % HEXROW.length] : '', n: hx++, col: ['#f44', '#4f4', '#44f', '#ff4', '#f4f', '#4ff', '#fff'][(Math.random() * 7) | 0], ch: '#%&@$?!0123456789ABCDEF'[(Math.random() * 22) | 0] });
      }
    }
    dotsLeft = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] === '.' || grid[r][c] === 'o') dotsLeft += 1;
    resetActors();
    mode = 'ready'; modeT = 0;
  }
  function resetActors() {
    player = { c: 9, r: 11, x: 9, y: 11, dir: 'left', moving: false, sp: 5.2 };
    const speed = Math.min(5.0, 3.9 + (level === 256 ? 0 : Math.min(level, 40) * 0.03));
    const n = killScreen ? 2 : 4;
    birds = Array.from({ length: n }, (_, i) => ({ c: 8 + (i % 3), r: 7, x: 8 + (i % 3), y: 7, dir: i % 2 ? 'left' : 'right', sp: speed, release: i * 3, scared: false, eaten: 0, i }));
    fright = 0; want.dir = null;
  }
  const wall = (c, r) => r < 0 || r >= ROWS || c < 0 || c >= COLS || grid[r][c] === '#';
  const canGo = (a, d) => !wall(a.c + DIRS[d][0], a.r + DIRS[d][1]);

  // ---------------------------------------------------------- entrada
  const setDir = (d) => { want.dir = d; };
  S.on(window, 'keydown', (e) => {
    const k = e.key.toLowerCase();
    const map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    if (mode === 'select') {
      if (map[k]) { e.preventDefault(); selKey(map[k]); }
      if (k === 'enter' || k === ' ') { e.preventDefault(); chooseLevel(); }
      return;
    }
    if (map[k]) { e.preventDefault(); setDir(map[k]); if (mode === 'ready') mode = 'play'; }
    if ((k === 'enter' || k === ' ') && mode === 'ready') { e.preventDefault(); mode = 'play'; }
  });
  let sw = null;
  S.on(cv, 'pointerdown', (e) => {
    const p = S.toGame(e); sw = p;
    if (mode === 'select') { selClick(p); return; }
    if (mode === 'ready') mode = 'play';
  });
  S.on(cv, 'pointerup', (e) => {
    if (!sw || mode === 'select') return;
    const p = S.toGame(e); const dx = p.x - sw.x; const dy = p.y - sw.y;
    if (Math.hypot(dx, dy) > 8) setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    else {
      // toque curto: vai na direção do toque em relação à setinha
      const ax = p.x - (player.x * T + T / 2); const ay = p.y - (OY + player.y * T + T / 2);
      setDir(Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'right' : 'left') : (ay > 0 ? 'down' : 'up'));
    }
    sw = null;
  });

  // ---------------------------------------------------------- seletor de fase (3 dígitos)
  function selKey(d) {
    if (d === 'left') selIdx = (selIdx + 2) % 3;
    if (d === 'right') selIdx = (selIdx + 1) % 3;
    if (d === 'up') sel[selIdx] = (sel[selIdx] + 1) % 10;
    if (d === 'down') sel[selIdx] = (sel[selIdx] + 9) % 10;
    tone(600, 600, 0.04, { type: 'square', vol: 0.04 });
  }
  function selClick(p) {
    const bx = W / 2 - 30;
    for (let i = 0; i < 3; i++) {
      const x = bx + i * 22;
      if (p.x >= x - 2 && p.x <= x + 18) {
        selIdx = i;
        if (p.y >= 70 && p.y < 86) selKey('up');
        else if (p.y > 104 && p.y <= 120) selKey('down');
      }
    }
    if (p.y > 128 && p.y < 146 && Math.abs(p.x - W / 2) < 40) chooseLevel();
  }
  function chooseLevel() {
    const n = sel[0] * 100 + sel[1] * 10 + sel[2];
    if (n < 1) { say('FASE 000 NÃO EXISTE'); return; }
    noise(0.12, { f: 1600, type: 'bandpass', vol: 0.1 });
    buildLevel(n);
  }
  const say = (m, s = 2) => { msg = m; msgT = s; };

  // ---------------------------------------------------------- laço
  buildLevel(1);
  if (unlocked) mode = 'select';
  S.loop((dt, t) => {
    modeT += dt;
    if (msgT > 0) msgT -= dt;
    if (mode === 'play') {
      step(dt);
    } else if (mode === 'dead') {
      if (modeT > 1.4) { if (lives <= 0) { if (!ended) { ended = true; lose(`SEM VIDAS NA FASE ${String(level).padStart(3, '0')}`); } } else { resetActors(); mode = 'ready'; modeT = 0; } }
    } else if (mode === 'clear') {
      if (modeT > 2.2) {
        if (killScreen) { if (!ended) { ended = true; win(); } }
        else {
          if (!unlocked) { unlocked = true; try { localStorage.setItem(UNLOCK_KEY, '1'); } catch {} }
          mode = 'select'; modeT = 0;
          say(level === 1 ? 'AGORA DÁ PRA ESCOLHER A FASE' : 'A MÁQUINA CONTOU ESSA.', 3);
        }
      }
    }
    draw(t);
  });

  function moveActor(a, dt, chooser) {
    // anda entre centros de casas; na casa decide a próxima direção
    const atCenter = Math.abs(a.x - a.c) < 0.001 && Math.abs(a.y - a.r) < 0.001;
    if (atCenter) {
      const d = chooser(a);
      if (!d) { a.moving = false; return; }
      a.dir = d; a.moving = true;
      a.tc = a.c + DIRS[d][0]; a.tr = a.r + DIRS[d][1];
    }
    if (!a.moving) return;
    let rem = a.sp * dt;
    while (rem > 0 && a.moving) {
      const dx = a.tc - a.x; const dy = a.tr - a.y; const dist = Math.abs(dx) + Math.abs(dy);
      if (dist <= rem) {
        a.x = a.tc; a.y = a.tr; a.c = a.tc; a.r = a.tr; rem -= dist;
        const d = chooser(a);
        if (!d) { a.moving = false; break; }
        a.dir = d; a.tc = a.c + DIRS[d][0]; a.tr = a.r + DIRS[d][1];
      } else { a.x += Math.sign(dx) * rem; a.y += Math.sign(dy) * rem; rem = 0; }
    }
  }
  const playerChoose = (a) => {
    eat(a.c, a.r);
    if (want.dir && canGo(a, want.dir)) return want.dir;
    if (canGo(a, a.dir)) return a.dir;
    return null;
  };
  function birdChoose(b) {
    const opts = Object.keys(DIRS).filter((d) => d !== OPP[b.dir] && canGo(b, d));
    if (!opts.length) return OPP[b.dir];
    if (b.scared) return opts[(Math.random() * opts.length) | 0];
    let target;
    const pc = player.c; const pr = player.r;
    const scatter = modeT % 20 < 5;
    if (scatter) target = [[1, 1], [17, 1], [1, 11], [17, 11]][b.i];
    else if (b.i === 0) target = [pc, pr];
    else if (b.i === 1) target = [pc + DIRS[player.dir][0] * 4, pr + DIRS[player.dir][1] * 4];
    else if (b.i === 2) target = Math.hypot(pc - b.c, pr - b.r) > 6 ? [pc, pr] : [1, 11];
    else target = [(pc + 9) % 19, pr];
    opts.sort((p, q) => Math.hypot(b.c + DIRS[p][0] - target[0], b.r + DIRS[p][1] - target[1]) - Math.hypot(b.c + DIRS[q][0] - target[0], b.r + DIRS[q][1] - target[1]));
    return opts[0];
  }
  function eat(c, r) {
    const v = grid[r][c];
    if (v === '.') { grid[r][c] = ' '; dotsLeft -= 1; if ((dotsLeft & 1) === 0) tone(880, 660, 0.04, { type: 'square', vol: 0.03 }); }
    else if (v === 'o') { grid[r][c] = ' '; dotsLeft -= 1; fright = 6; birds.forEach((b) => { if (!b.eaten) { b.scared = true; b.dir = OPP[b.dir]; } }); tone(300, 900, 0.3, { type: 'triangle', vol: 0.06 }); }
    if (dotsLeft <= 0) {
      mode = 'clear'; modeT = 0;
      if (killScreen) { say('A MÁQUINA SE PERDEU NA CONTA', 3); noise(1.5, { f: 3000, type: 'highpass', vol: 0.12 }); }
      else { say(`FASE ${String(level).padStart(3, '0')} COMPLETA`, 2.2); [523, 659, 784].forEach((f, i) => tone(f, f, 0.2, { type: 'square', vol: 0.05, t: i * 0.12 })); }
    }
  }
  function step(dt) {
    moveActor(player, dt, playerChoose);
    if (fright > 0) { fright -= dt; if (fright <= 0) birds.forEach((b) => { b.scared = false; }); }
    for (const b of birds) {
      if (b.release > 0) { b.release -= dt; continue; }
      if (b.eaten > 0) { b.eaten -= dt; if (b.eaten <= 0) { Object.assign(b, { c: 9, r: 7, x: 9, y: 7, moving: false, scared: false }); } continue; }
      b.sp = b.scared ? 2.6 : Math.min(5.0, 3.9 + (killScreen ? 0 : Math.min(level, 40) * 0.03));
      moveActor(b, dt, birdChoose);
      if (Math.abs(b.x - player.x) + Math.abs(b.y - player.y) < 0.6) {
        if (b.scared) { b.eaten = 3; tone(1200, 300, 0.3, { type: 'square', vol: 0.06 }); noise(0.3, { f: 2500, type: 'bandpass', vol: 0.1 }); }
        else if (mode === 'play') { lives -= 1; mode = 'dead'; modeT = 0; tone(600, 60, 1.0, { type: 'sawtooth', vol: 0.07 }); }
      }
    }
  }

  // ---------------------------------------------------------- desenho
  function drawPlayer(x, y, dir) {
    // a setinha do mouse, apontando pra onde anda
    const ang = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir];
    g.save(); g.translate(x, y); g.rotate(ang + Math.PI * 0.75);
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, -5); g.lineTo(4, 4); g.lineTo(1, 3); g.lineTo(2, 6); g.lineTo(0, 6); g.lineTo(-1, 3); g.lineTo(-4, 4); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  function drawBird(b, x, y, t) {
    const flap = Math.sin(t * 16 + b.i) > 0;
    if (b.eaten > 0) { g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x - 1, y - 3, 2, 2); return; }
    const body = b.scared ? (fright < 2 && Math.floor(t * 6) % 2 ? '#fff' : '#6a8cff') : ['#9aa0a8', '#b0a090', '#8a9aa0', '#a8a0b0'][b.i];
    g.fillStyle = body; g.fillRect(x - 4, y - 2, 8, 5);
    g.fillStyle = b.scared ? '#ddd' : '#5a8a7a'; g.fillRect(x - 3, y - 4, 4, 3); // pescoço furta-cor
    g.fillStyle = body; g.fillRect(flap ? x - 6 : x - 5, flap ? y - 4 : y, 3, 2); g.fillRect(flap ? x + 3 : x + 2, flap ? y - 4 : y, 3, 2);
    g.fillStyle = '#e07030'; g.fillRect(x + (b.dir === 'left' ? -5 : 3), y - 3, 2, 1);
    g.fillStyle = '#000'; g.fillRect(x - 1, y - 3, 1, 1);
  }
  function draw(t) {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    // placar
    g.fillStyle = '#fff'; g.font = 'bold 8px monospace'; g.textAlign = 'left';
    g.fillText(`FASE ${String(level).padStart(3, '0')}`, 4, 10);
    g.textAlign = 'right'; g.fillText('♥'.repeat(Math.max(0, lives)), W - 4, 10);
    if (mode === 'select') { drawSelect(t); return; }
    // labirinto
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const v = grid[r][c]; const x = c * T; const y = OY + r * T;
      if (v === '#') {
        if (killScreen && c >= 10 && r > 0 && r < ROWS - 1) continue;
        g.fillStyle = '#1a2a9a'; g.fillRect(x + 1, y + 1, T - 2, T - 2);
        g.fillStyle = '#3a5aff'; g.fillRect(x + 1, y + 1, T - 2, 1);
      } else if (v === '.') { g.fillStyle = '#ffd8b0'; g.fillRect(x + T / 2 - 1, y + T / 2 - 1, 2, 2); }
      else if (v === 'o') { if (Math.floor(t * 4) % 2) { g.fillStyle = '#f0d040'; g.fillRect(x + 3, y + 3, 6, 6); g.fillStyle = '#c0a020'; g.fillRect(x + 5, y + 4, 2, 4); } }
    }
    // tela quebrada da fase 256
    if (killScreen) {
      for (const k of garbage) {
        const x = k.c * T; const y = OY + k.r * T;
        if (Math.random() < 0.02) { k.col = ['#f44', '#4f4', '#44f', '#ff4', '#f4f', '#4ff', '#fff'][(Math.random() * 7) | 0]; }
        if (k.kind === 'hex') {
          g.fillStyle = '#ffe060'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText(k.hex, x + T / 2, y + T - 3);
        } else { g.fillStyle = k.col; g.font = '9px monospace'; g.textAlign = 'center'; g.fillText(k.ch, x + T / 2, y + T - 2); }
      }
    }
    if (mode !== 'dead' || Math.floor(modeT * 8) % 2 === 0) drawPlayer(player.x * T + T / 2, OY + player.y * T + T / 2, player.dir);
    for (const b of birds) drawBird(b, b.x * T + T / 2, OY + b.y * T + T / 2, t);
    if (mode === 'ready') {
      g.fillStyle = '#ff0'; g.font = 'bold 9px monospace'; g.textAlign = 'center';
      g.fillText(level === 1 && !unlocked ? 'PRONTO?' : `FASE ${String(level).padStart(3, '0')}`, W / 2, OY + 7 * T + 9);
      g.font = '7px monospace'; g.fillStyle = '#aaa';
      g.fillText('setas / WASD / arrastar o dedo', W / 2, OY + 9 * T + 9);
    }
    if (msgT > 0 && msg) { g.fillStyle = '#fff'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText(msg, W / 2, OY + 3 * T + 9); }
  }
  function drawSelect(t) {
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 10px monospace';
    g.fillText('ESCOLHA A FASE', W / 2, 40);
    g.font = '7px monospace'; g.fillStyle = '#aaa';
    g.fillText('↑↓ muda o número · ←→ troca a casa · ENTER joga', W / 2, 54);
    const bx = W / 2 - 30;
    for (let i = 0; i < 3; i++) {
      const x = bx + i * 22;
      g.fillStyle = i === selIdx ? '#ff0' : '#888';
      g.fillRect(x + 4, 74, 8, 2); g.fillRect(x + 6, 72, 4, 2);
      g.fillRect(x + 4, 114, 8, 2); g.fillRect(x + 6, 116, 4, 2);
      g.strokeStyle = i === selIdx ? '#ff0' : '#555'; g.strokeRect(x, 80, 16, 30);
      g.fillStyle = '#fff'; g.font = 'bold 20px monospace'; g.fillText(String(sel[i]), x + 8, 102);
    }
    g.fillStyle = Math.floor(t * 3) % 2 ? '#ff0' : '#fff'; g.font = 'bold 10px monospace';
    g.fillText('▶ JOGAR', W / 2, 140);
    if (msgT > 0 && msg) { g.fillStyle = '#7f7'; g.font = 'bold 8px monospace'; g.fillText(msg, W / 2, 160); }
  }

  if (import.meta.env.DEV) window.__labirinto = { get mode() { return mode; }, get level() { return level; }, get dotsLeft() { return dotsLeft; }, clearDots() { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] === '.' || grid[r][c] === 'o') grid[r][c] = ' '; dotsLeft = 1; grid[player.r][player.c] = '.'; }, setSel(a) { sel = a; }, choose: () => chooseLevel(), die() { lives -= 1; mode = 'dead'; modeT = 0; }, get grid() { return grid; } };
  return () => S.dispose();
}
