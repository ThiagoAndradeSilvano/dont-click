// AMARELINHA (estátua IV) — na calçada, riscada de giz. As casas não estão numeradas de 1 a 10: alguém
// escreveu 73, 1, 2, 116, 3, 84, 4, 71, 5, 81 (a ordem de leitura de um romance que se lê pulando).
// 4 rodadas. Em cada uma:
//   1) JOGAR A PEDRA: um marcador sobe e desce pela amarelinha; clica/ESPAÇO quando ele estiver na casa
//      que acende. Fora = "a pedra caiu fora".
//   2) PULAR: num pé só, no ritmo — clica/ESPAÇO quando o ponteirinho passar na faixa verde. Errou o tempo
//      = "pisou na linha". A casa da pedra é pulada. No céu, o menino vira a pedra e lê o algarismo.
// Errou 3 vezes (pedra fora ou pisou na linha) = perdeu. Fecha as 4 rodadas = venceu.
// As 4 pedras ficam nas casas com um algarismo cada; lidas na ordem do giz dão o número (pista do enigma).
import { makeScreen } from './_tela.js';
import { tone, noise } from '../sfx.js';

const W = 320; const H = 200;
// casa 0 (embaixo) até a 9 (o céu): a menina canta "amarelinha" na língua do pê (pista da placa IV)
const LABELS = ['A', 'PA', 'MA', 'PA', 'RE', 'PE', 'LI', 'PI', 'NHA', 'PA'];
// fileiras da amarelinha: casa sozinha, par, sozinha, par, sozinha, par, céu
const ROWS = [[0], [1, 2], [3], [4, 5], [6], [7, 8], [9]];
// em que casa cai cada pedra e o algarismo dela (ordem das rodadas ≠ ordem do giz)
const ROUNDS = [{ pos: 6, digit: 'pê' }, { pos: 1, digit: 'pê' }, { pos: 8, digit: 'pê' }, { pos: 3, digit: 'pê' }];
const RH = 24; const BASE_Y = 186; const CXM = 130; const SW = 30;

function rowOf(pos) { return ROWS.findIndex((r) => r.includes(pos)); }
function squareRect(pos) {
  const ri = rowOf(pos); const row = ROWS[ri];
  const y = BASE_Y - (ri + 1) * RH;
  if (pos === 9) return { x: CXM - SW, y: y - 6, w: SW * 2, h: RH + 6, ri };
  if (row.length === 1) return { x: CXM - SW / 2, y, w: SW, h: RH, ri };
  const left = row[0] === pos;
  return { x: left ? CXM - SW : CXM, y, w: SW, h: RH, ri };
}

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  let round = 0; let phase = 'aim'; // aim → hop → read → (próxima)
  let misses = 0; let ended = false;
  let aimT = 0; let hopRow = -1; let needle = 0; let needleDir = 1; let readT = 0;
  const stones = []; // { pos, digit, revealed }
  let msg = ''; let msgT = 0; let kidJump = 0;
  const say = (m, s = 1.6) => { msg = m; msgT = s; };
  const miss = (why) => {
    misses += 1; say(`${why}! (${misses}/3)`); noise(0.3, { f: 300, vol: 0.25 });
    if (misses >= 3 && !ended) { ended = true; S.later(() => lose('PISOU NA LINHA 3 VEZES'), 1000); }
  };
  // marcador da mira: anda pelas casas 0..9 e volta
  const aimPos = () => { const cyc = 18; const k = Math.floor((aimT * (3.5 + round * 0.6)) % cyc); return k < 10 ? k : 18 - k; };

  function press() {
    if (ended) return;
    if (phase === 'aim') {
      const p = aimPos(); const target = ROUNDS[round].pos;
      if (p === target) {
        stones.push({ ...ROUNDS[round], revealed: false });
        tone(300, 220, 0.12, { type: 'triangle', vol: 0.08 }); noise(0.08, { f: 1800, vol: 0.1 });
        phase = 'hop'; hopRow = -1; needle = 0; needleDir = 1;
        say('agora pula, no ritmo', 1.4);
      } else miss('a pedra caiu fora');
    } else if (phase === 'hop') {
      if (needle > 0.4 && needle < 0.62) {
        // pula pra próxima fileira (a da pedra é pulada se a pedra estiver sozinha nela)
        hopRow += 1;
        const stoneRow = rowOf(ROUNDS[round].pos);
        if (hopRow === stoneRow && ROWS[stoneRow].length === 1) hopRow += 1;
        kidJump = 0.25;
        tone(500 + hopRow * 40, 500 + hopRow * 40, 0.06, { type: 'square', vol: 0.05 });
        needle = 0; needleDir = 1;
        if (hopRow >= ROWS.length - 1) { phase = 'read'; readT = 0; }
      } else { miss('pisou na linha'); needle = 0; needleDir = 1; }
    }
  }
  S.on(cv, 'pointerdown', () => press());
  S.on(window, 'keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); } });

  S.loop((dt, t) => {
    if (msgT > 0) msgT -= dt;
    if (kidJump > 0) kidJump -= dt;
    if (!ended) {
      if (phase === 'aim') aimT += dt;
      if (phase === 'hop') {
        const sp = 0.9 + round * 0.18;
        needle += needleDir * sp * dt;
        if (needle >= 1) { needle = 1; needleDir = -1; }
        if (needle <= 0) { needle = 0; needleDir = 1; }
      }
      if (phase === 'read') {
        readT += dt;
        if (readT > 0.6 && !stones[round].revealed) {
          stones[round].revealed = true;
          tone(784, 784, 0.25, { type: 'triangle', vol: 0.07 });
          say(`na pedra tá escrito ${stones[round].digit}`, 2);
        }
        if (readT > 2.4) {
          round += 1;
          if (round >= ROUNDS.length) { ended = true; say('acabou a amarelinha', 3); [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.25, { type: 'triangle', vol: 0.07, t: i * 0.1 })); S.later(() => win(), 2600); }
          else { phase = 'aim'; aimT = 0; hopRow = -1; say(`rodada ${round + 1}: joga a pedra na casa que acendeu`, 2); }
        }
      }
    }
    draw(t);
  });

  // ---------------------------------------------------------- desenho
  function draw(t) {
    // calçada
    g.fillStyle = '#8c8a84'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7e7c76'; for (let y = 0; y < H; y += 20) for (let x = (y / 20) % 2 ? 0 : 20; x < W; x += 40) g.fillRect(x, y, 20, 20);
    g.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 140; i++) g.fillRect((i * 53) % W, (i * 97) % H, 1, 1);
    // amarelinha de giz
    g.strokeStyle = '#f4f2ea'; g.lineWidth = 1.5; g.font = 'bold 9px monospace'; g.textAlign = 'center';
    for (let pos = 0; pos < 10; pos++) {
      const r = squareRect(pos);
      const lit = phase === 'aim' && ROUNDS[round] && ROUNDS[round].pos === pos;
      if (lit) { g.fillStyle = `rgba(255,240,120,${0.25 + 0.2 * Math.sin(t * 6)})`; g.fillRect(r.x, r.y, r.w, r.h); }
      if (phase === 'aim' && aimPos() === pos) { g.fillStyle = 'rgba(80,160,255,0.35)'; g.fillRect(r.x, r.y, r.w, r.h); }
      if (pos === 9) { g.beginPath(); g.moveTo(r.x, r.y + r.h); g.lineTo(r.x, r.y + 10); g.quadraticCurveTo(CXM, r.y - 10, r.x + r.w, r.y + 10); g.lineTo(r.x + r.w, r.y + r.h); g.stroke(); }
      else g.strokeRect(r.x, r.y, r.w, r.h);
      g.fillStyle = '#f4f2ea'; g.fillText(String(LABELS[pos]), r.x + r.w / 2, r.y + r.h / 2 + 3);
    }
    // pedras (com o algarismo quando já lido)
    for (const s of stones) {
      const r = squareRect(s.pos);
      const x = r.x + r.w - 7; const y = r.y + r.h - 6;
      g.fillStyle = '#5a5248'; g.beginPath(); g.ellipse(x, y, 5, 3.5, 0, 0, Math.PI * 2); g.fill();
      if (s.revealed) { g.fillStyle = '#ffe680'; g.font = 'bold 7px monospace'; g.fillText(String(s.digit), x, y + 2.5); }
    }
    // menino
    const ri = Math.max(-1, Math.min(ROWS.length - 1, hopRow));
    const ky = ri < 0 ? BASE_Y + 6 : BASE_Y - (ri + 1) * RH + RH / 2 + 6;
    const jump = kidJump > 0 ? Math.sin((kidJump / 0.25) * Math.PI) * 8 : 0;
    const kx = CXM;
    g.fillStyle = '#c8946a'; g.beginPath(); g.arc(kx, ky - 16 - jump, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8b030'; g.fillRect(kx - 4, ky - 12 - jump, 8, 8);
    g.fillStyle = '#3a4a8a'; g.fillRect(kx - 3, ky - 4 - jump, 2, 7); g.fillRect(kx + 1, ky - 4 - jump, 2, 4); // um pé só
    // painel da direita: rodada, erros e o ritmo
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(200, 10, 112, 92);
    g.fillStyle = '#fff'; g.font = '8px monospace'; g.textAlign = 'left';
    g.fillText(`rodada ${Math.min(round + 1, 4)}/4`, 206, 22);
    g.fillText(`erros ${misses}/3`, 206, 34);
    g.fillText(phase === 'aim' ? 'JOGA A PEDRA' : phase === 'hop' ? 'PULA NO RITMO' : 'NO CÉU', 206, 50);
    g.font = '7px monospace'; g.fillStyle = '#ccc';
    g.fillText(phase === 'aim' ? 'clique/ESPAÇO quando o' : phase === 'hop' ? 'clique/ESPAÇO quando o' : '', 206, 62);
    g.fillText(phase === 'aim' ? 'azul tiver na casa acesa' : phase === 'hop' ? 'ponteiro tiver no verde' : '', 206, 71);
    if (phase === 'hop') {
      g.fillStyle = '#333'; g.fillRect(208, 82, 96, 10);
      g.fillStyle = '#3ab04a'; g.fillRect(208 + 96 * 0.4, 82, 96 * 0.22, 10);
      g.fillStyle = '#fff'; g.fillRect(208 + 96 * needle - 1, 79, 2, 16);
    }
    if (msgT > 0 && msg) {
      g.textAlign = 'center'; g.font = 'bold 9px monospace';
      const w = g.measureText(msg).width + 12;
      g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(256 - w / 2, 118, w, 15);
      g.fillStyle = '#fff'; g.fillText(msg, 256, 128);
    }
  }

  if (import.meta.env.DEV) window.__amarelinha = { get phase() { return phase; }, get round() { return round; }, get misses() { return misses; }, get needle() { return needle; }, aimPos, press, setNeedle(v) { needle = v; }, stones };
  return () => S.dispose();
}
