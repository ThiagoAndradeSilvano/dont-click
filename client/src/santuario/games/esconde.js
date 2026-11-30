// ESCONDE-ESCONDE (estátua I) — no quintal da casa da vó, fim de tarde.
// 1) Você conta de olho fechado (tela escura). Quatro crianças correm, uma de cada vez, cada uma com o seu
//    som — e dá pra ouvir pra que lado cada uma foi (estéreo). A ORDEM em que elas correm é a pista.
// 2) Você abre o olho e tem 90 segundos pra achar as 4. Elas dão risadinha de vez em quando, do lado onde
//    estão (mais alto quando o ponteiro chega perto), e o esconderijo mexe um pouquinho. Olhar no lugar errado
//    custa 3 segundos. Achou as 4: venceu. Acabou o tempo: "um, dois, três, salve todos".
import { makeScreen } from './_tela.js';
import { ptone, giggle, runSteps, pnoise, KID_TONES } from '../sfx.js';

const W = 320; const H = 200;
const ORDER = ['verde', 'vermelho', 'amarelo', 'azul']; // a ordem em que correm (a mesma da pista)
const SHIRT = { verde: '#3fae4a', vermelho: '#d23a32', amarelo: '#f2c230', azul: '#2f6fd0' };
const SPOTS = [
  { id: 'lencol', nome: 'atrás do lençol', r: [30, 58, 50, 56] },
  { id: 'arvore', nome: 'atrás da mangueira', r: [138, 58, 22, 74] },
  { id: 'porta', nome: 'no banheiro de fora', r: [196, 52, 24, 44] },
  { id: 'casinha', nome: 'na casinha do cachorro', r: [248, 102, 40, 30] },
  { id: 'moita', nome: 'na moita', r: [286, 80, 34, 34] },
  { id: 'tanque', nome: 'atrás do tanque', r: [6, 126, 40, 28] },
  { id: 'tambor', nome: 'atrás do tambor', r: [98, 118, 22, 34] },
  { id: 'carro', nome: 'atrás do carro velho', r: [168, 148, 80, 42] },
  { id: 'caixas', nome: 'atrás dos engradados', r: [52, 158, 42, 36] },
  { id: 'lenha', nome: 'atrás da lenha', r: [102, 94, 34, 22] },
];
const cxOf = (s) => s.r[0] + s.r[2] / 2;
const panOf = (s) => (cxOf(s) / W) * 2 - 1;

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  // sorteia onde cada criança se esconde
  const pool = [...SPOTS].sort(() => Math.random() - 0.5);
  const kids = ORDER.map((cor, i) => ({ cor, spot: pool[i], found: false, wave: 0 }));
  let phase = 'count'; // count → go → search → end
  let tCount = 0; let timeLeft = 90; let found = 0;
  const checked = new Set();
  const shake = {}; // spotId → tempo restante de balanço
  let msg = ''; let msgT = 0;
  let pointer = { x: W / 2, y: H / 2 };
  let giggleT = 2.5;
  let ended = false;

  // ---------------------------------------------------------- contando: as 4 correm, uma de cada vez
  ORDER.forEach((cor, i) => {
    const kid = kids[i];
    S.later(() => {
      runSteps(0, panOf(kid.spot), 8, 0.12);
      S.later(() => ptone(KID_TONES[cor], KID_TONES[cor], 0.5, { type: 'triangle', vol: 0.13, pan: panOf(kid.spot) }), 1150);
    }, 1400 + i * 2100);
  });

  S.on(cv, 'pointermove', (e) => { pointer = S.toGame(e); });
  S.on(cv, 'pointerdown', (e) => {
    pointer = S.toGame(e);
    if (phase !== 'search') return;
    const spot = SPOTS.find((s) => pointer.x >= s.r[0] && pointer.x <= s.r[0] + s.r[2] && pointer.y >= s.r[1] && pointer.y <= s.r[1] + s.r[3]);
    if (!spot) return;
    const kid = kids.find((k) => k.spot.id === spot.id && !k.found);
    if (kid) {
      kid.found = true; found += 1; kid.wave = 0;
      ptone(KID_TONES[kid.cor], KID_TONES[kid.cor] * 1.5, 0.35, { type: 'triangle', vol: 0.14, pan: panOf(spot) });
      giggle(panOf(spot), 0.08);
      say(`Achou! (${kid.cor}, ${spot.nome})`);
      if (found >= 4) { phase = 'end'; say('Achei todo mundo!'); S.later(() => { if (!ended) { ended = true; win(); } }, 1500); }
      return;
    }
    if (checked.has(spot.id) || kids.some((k) => k.found && k.spot.id === spot.id)) { say(`Já olhou ${spot.nome}.`); return; }
    checked.add(spot.id);
    timeLeft = Math.max(0, timeLeft - 3);
    shake[spot.id] = 0.35;
    pnoise(0.25, { f: 900, type: 'bandpass', vol: 0.12, pan: panOf(spot) });
    say(`Nada ${spot.nome}. (−3s)`);
  });
  const say = (m) => { msg = m; msgT = 2.2; };

  S.loop((dt, t) => {
    if (phase === 'count') {
      tCount += dt;
      if (tCount >= 10) { phase = 'go'; tCount = 0; ptone(523, 784, 0.3, { type: 'square', vol: 0.06 }); }
    } else if (phase === 'go') {
      tCount += dt;
      if (tCount >= 1.1) phase = 'search';
    } else if (phase === 'search') {
      timeLeft -= dt;
      // risadinha de quem ainda tá escondido, do lado certo (mais alta com o ponteiro perto)
      giggleT -= dt;
      if (giggleT <= 0) {
        const hidden = kids.filter((k) => !k.found);
        if (hidden.length) {
          const k = hidden[(Math.random() * hidden.length) | 0];
          const d = Math.hypot(pointer.x - cxOf(k.spot), pointer.y - (k.spot.r[1] + k.spot.r[3] / 2));
          giggle(panOf(k.spot), 0.03 + Math.max(0, 1 - d / 90) * 0.07);
          shake[k.spot.id] = 0.45;
        }
        giggleT = 2.2 + Math.random() * 2;
      }
      if (timeLeft <= 0 && !ended) {
        ended = true; phase = 'end'; say('"Um, dois, três, salve todos!"');
        ORDER.forEach((c, i) => ptone(KID_TONES[c], KID_TONES[c] * 1.3, 0.2, { type: 'triangle', vol: 0.1, t: i * 0.12 }));
        S.later(() => lose(`ACHOU ${found} DE 4`), 1600);
      }
    }
    for (const k of Object.keys(shake)) shake[k] = Math.max(0, shake[k] - dt);
    if (msgT > 0) msgT -= dt;
    draw(t);
  });

  // ---------------------------------------------------------- desenho do quintal
  function sh(id, t) { return shake[id] > 0 ? Math.sin(t * 60) * 1.5 : 0; }
  function draw(t) {
    // céu de fim de tarde
    const sky = g.createLinearGradient(0, 0, 0, 44);
    sky.addColorStop(0, '#f0a060'); sky.addColorStop(1, '#f8d38a');
    g.fillStyle = sky; g.fillRect(0, 0, W, 44);
    // muro de chapisco
    g.fillStyle = '#c9b48c'; g.fillRect(0, 40, W, 56);
    g.fillStyle = 'rgba(120,100,70,0.35)';
    for (let i = 0; i < 160; i++) g.fillRect((i * 37) % W, 42 + ((i * 53) % 52), 1, 1);
    g.fillStyle = '#a8946c'; g.fillRect(0, 40, W, 3);
    // chão: grama com terra
    g.fillStyle = '#5f8a3a'; g.fillRect(0, 96, W, H - 96);
    g.fillStyle = '#7a6a44';
    g.beginPath(); g.ellipse(160, 150, 90, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4f7a30';
    for (let i = 0; i < 90; i++) g.fillRect((i * 29) % W, 100 + ((i * 41) % 96), 2, 1);
    // porta do banheiro de fora
    let o = sh('porta', t);
    g.fillStyle = '#6a4a2a'; g.fillRect(196 + o, 52, 24, 44);
    g.fillStyle = '#4a3018'; g.fillRect(198 + o, 54, 20, 40);
    g.fillStyle = '#d8b040'; g.fillRect(214 + o, 74, 2, 2);
    // mangueira
    o = sh('arvore', t);
    g.fillStyle = '#5a3a1e'; g.fillRect(142 + o, 60, 14, 72);
    g.fillStyle = '#2f5e26'; g.beginPath(); g.arc(149 + o * 0.5, 44, 36, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3d7430'; g.beginPath(); g.arc(136, 36, 18, 0, Math.PI * 2); g.arc(164, 40, 16, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8b030'; [[132, 50], [158, 54], [146, 30]].forEach(([x, y]) => g.fillRect(x, y, 3, 4));
    // varal com lençol
    o = sh('lencol', t);
    g.strokeStyle = '#555'; g.lineWidth = 1; g.beginPath(); g.moveTo(18, 56); g.lineTo(112, 58); g.stroke();
    g.fillStyle = '#f4f0e6'; g.beginPath(); g.moveTo(30, 57); g.lineTo(80, 58);
    g.lineTo(80 + o, 110); g.quadraticCurveTo(55, 114 + o, 30 + o, 110); g.closePath(); g.fill();
    g.fillStyle = '#d8d2c4'; g.fillRect(44 + o, 60, 1, 48); g.fillRect(62 + o, 60, 1, 48);
    g.fillStyle = '#c04040'; g.fillRect(32, 55, 2, 4); g.fillRect(77, 56, 2, 4);
    // lenha
    o = sh('lenha', t);
    g.fillStyle = '#7a5230';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) { g.beginPath(); g.arc(108 + c * 8 + r * 4 + o, 110 - r * 7, 4, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#c8a070'; for (let c = 0; c < 4; c++) g.fillRect(107 + c * 8 + o, 109, 2, 2);
    // casinha do cachorro
    o = sh('casinha', t);
    g.fillStyle = '#b88850'; g.fillRect(250 + o, 112, 36, 20);
    g.fillStyle = '#b23a2a'; g.beginPath(); g.moveTo(246 + o, 113); g.lineTo(268 + o, 100); g.lineTo(290 + o, 113); g.fill();
    g.fillStyle = '#2a1a0e'; g.beginPath(); g.arc(268 + o, 132, 8, Math.PI, 0); g.fill();
    // moita
    o = sh('moita', t);
    g.fillStyle = '#2e6a2a'; g.beginPath(); g.arc(296 + o, 102, 14, 0, Math.PI * 2); g.arc(310 + o, 96, 13, 0, Math.PI * 2); g.arc(304 + o, 86, 10, 0, Math.PI * 2); g.fill();
    // tanque
    o = sh('tanque', t);
    g.fillStyle = '#9a9a92'; g.fillRect(8 + o, 128, 36, 12); g.fillRect(12 + o, 140, 4, 14); g.fillRect(36 + o, 140, 4, 14);
    g.fillStyle = '#7a7a72'; g.fillRect(10 + o, 129, 32, 3);
    // tambor azul
    o = sh('tambor', t);
    g.fillStyle = '#2a58a8'; g.fillRect(100 + o, 120, 18, 30);
    g.fillStyle = '#1e4486'; g.fillRect(100 + o, 128, 18, 2); g.fillRect(100 + o, 140, 18, 2);
    g.fillStyle = '#3a6ac0'; g.beginPath(); g.ellipse(109 + o, 120, 9, 3, 0, 0, Math.PI * 2); g.fill();
    // engradados
    o = sh('caixas', t);
    g.fillStyle = '#c84a30'; g.fillRect(54 + o, 172, 20, 18); g.fillRect(72 + o, 172, 20, 18); g.fillRect(62 + o, 158, 20, 15);
    g.fillStyle = '#902a18'; [[54, 180], [72, 180], [62, 165]].forEach(([x, y]) => g.fillRect(x + o, y, 20, 2));
    // carro velho redondo (sem marca)
    o = sh('carro', t);
    g.fillStyle = '#d8c89a'; g.beginPath(); g.ellipse(208 + o, 172, 40, 16, 0, Math.PI, 0); g.fill();
    g.fillRect(168 + o, 172, 80, 10);
    g.fillStyle = '#9cc0d8'; g.fillRect(186 + o, 160, 18, 9); g.fillRect(210 + o, 160, 18, 9);
    g.fillStyle = '#222'; g.beginPath(); g.arc(184 + o, 184, 7, 0, Math.PI * 2); g.arc(232 + o, 184, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8a7a5a'; g.fillRect(170 + o, 178, 6, 3);
    // crianças achadas, acenando
    for (const k of kids) {
      if (!k.found) continue;
      k.wave += 0.1;
      const x = cxOf(k.spot); const y = k.spot.r[1] + k.spot.r[3];
      g.fillStyle = '#6a4a30'; g.fillRect(x - 3, y - 6, 2, 6); g.fillRect(x + 1, y - 6, 2, 6);
      g.fillStyle = SHIRT[k.cor]; g.fillRect(x - 5, y - 16, 10, 10);
      g.fillRect(x + 5, y - 16 - Math.abs(Math.sin(t * 8)) * 5, 3, 7);
      g.fillStyle = '#c8946a'; g.beginPath(); g.arc(x, y - 20, 4.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2a1a10'; g.fillRect(x - 4, y - 25, 8, 3);
    }
    // ponteiro: lupa de mão
    if (phase === 'search') {
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1;
      g.beginPath(); g.arc(pointer.x, pointer.y, 7, 0, Math.PI * 2); g.stroke();
    }
    // HUD
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 0, W, 13);
    g.fillStyle = '#fff'; g.font = '9px monospace'; g.textAlign = 'left';
    if (phase === 'search' || phase === 'end') {
      g.fillText(`tempo ${Math.max(0, Math.ceil(timeLeft))}s`, 6, 9);
      g.textAlign = 'right'; g.fillText(`achou ${found}/4`, W - 6, 9);
    }
    if (msgT > 0 && msg) {
      g.textAlign = 'center'; g.font = '10px monospace';
      const w = g.measureText(msg).width + 12;
      g.fillStyle = 'rgba(0,0,0,0.65)'; g.fillRect(W / 2 - w / 2, H - 24, w, 15);
      g.fillStyle = '#fff'; g.fillText(msg, W / 2, H - 13);
    }
    // olho fechado contando
    if (phase === 'count' || phase === 'go') {
      const open = phase === 'go' ? Math.min(1, tCount / 0.8) : 0;
      g.fillStyle = '#000';
      g.fillRect(0, 0, W, (H / 2) * (1 - open));
      g.fillRect(0, H / 2 + (H / 2) * open, W, H / 2);
      if (phase === 'count') {
        const n = Math.min(10, Math.floor(tCount) + 1);
        g.fillStyle = 'rgba(255,255,255,0.85)'; g.textAlign = 'center';
        g.font = 'bold 34px monospace'; g.fillText(String(n), W / 2, H / 2 + 4);
        g.font = '9px monospace'; g.fillStyle = 'rgba(255,255,255,0.5)';
        g.fillText('contando de olho fechado... (escuta pra onde elas correm)', W / 2, H / 2 + 26);
      } else {
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 18px monospace';
        g.fillText('LÁ VOU EU!', W / 2, H / 2 + 6);
      }
    }
  }

  if (import.meta.env.DEV) window.__esconde = { kids, SPOTS, get phase() { return phase; }, get timeLeft() { return timeLeft; } };
  return () => S.dispose();
}
