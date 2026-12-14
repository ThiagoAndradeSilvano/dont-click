// ============================================================================
// LIVRO V — TOCA...! (gibi de terror de banca, boteco cercado de zumbi) · resposta 1945
// Sexta-feira 13 no Bar Saideira. Alguém gritou o pedido de sempre e o mundo acabou.
// Verbo: SEGURAR. Porta de aço em cabo de guerra (Espaço), arremesso de estilingue (coxinha, pedra,
// garrafa, taco), 3 entradas (porta, basculante do banheiro com o Seu Filó, janela da cozinha com a
// Tia Cida), jukebox de dedução (cada tribo se acalma com a sua música; o Juninho só no silêncio),
// bastidores entre as horas (varrer, fritar, conversar estilo RPG), apagão com isqueiro e o final:
// soltar a porta e entregar o microfone pro Marquinho, o zumbi fã que só queria ser ouvido.
// Enigma: o exagero dos "dez mil anos" (só na conversa) + a carteirinha com escrita sem tinta (luz
// rasante do isqueiro) → aniversário 28/06, Salvador → o ano dele: 1945. O nome nunca aparece.
// ============================================================================
import './story5_toca.css';
import { logVoice } from './logVoice.js';

const CW = 960;
const CH = 540;
const C = { cyan: '#2AA3C4', ink: '#141414', yellow: '#F7D23C', mag: '#D2344A', paper: '#F2E4B8', orange: '#F28A2E', night: '#0d2a36', purple: '#7a5a9a' };

const TRIBES = {
  comum: { label: 'zumbi', color: '#5a7a6a', hat: null },
  abada: { label: 'Abadá', color: '#f7d23c', hat: 'faixa', disc: 'abada' },
  chapelao: { label: 'Chapelão', color: '#a0622a', hat: 'chapeu', disc: 'chapeu' },
  florida: { label: 'Camisa Florida', color: '#d2344a', hat: 'panama', disc: 'pandeiro' },
  couro: { label: 'Couro', color: '#222', hat: 'cabelo', disc: 'jaqueta' },
  juninho: { label: 'Juninho', color: '#3a6a9a', hat: 'violao' },
  marquinho: { label: 'Marquinho', color: '#1a1a1a', hat: null },
};
const DISCS = [
  { id: 'abada', icon: '🎽', tribe: 'abada', name: 'axé' },
  { id: 'chapeu', icon: '🤠', tribe: 'chapelao', name: 'sertanejo' },
  { id: 'pandeiro', icon: '🪘', tribe: 'florida', name: 'pagode' },
  { id: 'jaqueta', icon: '🧥', tribe: 'couro', name: 'rock' },
];

const HOURS = [
  { id: '22h', label: '22H', dur: 48, strength: 0.85, mix: { comum: 5 }, basculante: false, kitchen: false, tutorial: true },
  { id: '23h', label: '23H', dur: 52, strength: 0.95, mix: { comum: 6 }, basculante: true, kitchen: true, marquinhoIntro: true },
  { id: '0h', label: 'MEIA-NOITE', dur: 52, strength: 1.0, mix: { abada: 6 }, basculante: true, kitchen: true, jukebox: true },
  { id: '2h', label: '2H', dur: 56, strength: 1.12, mix: { chapelao: 4, florida: 3, juninho: 1 }, basculante: true, kitchen: true, jukebox: true, coro: true },
  { id: '3h', label: '3H — APAGÃO', dur: 56, strength: 1.12, mix: { couro: 4, abada: 2, marquinho: 1 }, basculante: true, kitchen: true, jukebox: true, apagao: true, wallet: true },
  { id: '4h', label: '4H', dur: 60, strength: 1.25, mix: { abada: 2, chapelao: 2, florida: 2, couro: 2, juninho: 1, marquinho: 1 }, basculante: true, kitchen: true, jukebox: true, wallet: true },
  { id: '5h', label: '5H', final: true },
];

const FILO = [
  'porta que segura muito, enferruja. porta que solta um pouco, dura a noite toda.',
  'o pastel é de vento, mas a saudade é recheada.',
  'quem bebe pra esquecer paga a conta lembrando.',
  'minha sogra não é zumbi. zumbi pelo menos vai embora de manhã.',
  'freio de mão não segura coração em ladeira.',
  'a madrugada é comprida, mas o fiado é mais.',
  'cada um com sua música. quem não tem música, tem silêncio.',
  'o homem que pede música não quer música. quer que alguém escute ele.',
  'o bar fecha. a saudade faz hora extra.',
  'não é a horda que tá lá fora, meu filho. é a gente que tá aqui dentro.',
  'boteco sem fiado é igreja sem santo.',
  'coxinha congelada também é argumento.',
  'quem dança não morde. quem morde é porque não deixaram dançar.',
  'amanhece pra todo mundo. até pra quem já morreu.',
  'a vida é um show de voz e violão: ninguém escuta, mas todo mundo pede.',
];

// pontos de cena (canvas 960x540)
const DOOR = { x: 40, w: 190, top: 120, bottom: 470 };
const BASC = { x: 560, y: 92, w: 112, h: 58 };
const KITCHEN = { x: 760, y: 170, w: 150, h: 130 };
const STATIONS = [
  { id: 'porta', x: 285, label: 'porta' },
  { id: 'basculante', x: 636, label: 'basculante' },
  { id: 'cozinha', x: 735, label: 'cozinha' },
];
const FLOOR_Y = 470;
const MIC = { x: 470, y: 330 };

export function runStory5Toca({ app, setOperatorRemark, resetIdleChillTimer, finishStory, returnToCave, caveState, registerCleanup  }) {
  registerCleanup?.(() => { dispose(); });
  document.body.className = 'story-mode-5t';
  document.title = 'naoclique // toca...!';
  if (resetIdleChillTimer) resetIdleChillTimer();
  if (!document.getElementById('toca-font')) {
    const lk = document.createElement('link');
    lk.id = 'toca-font';
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap';
    document.head.appendChild(lk);
  }

  app.innerHTML = `
    <div class="tc-shell">
      <div class="operator-feed story-main-log">
        <span class="operator-tag">log</span>
        <span id="operator-msg"></span>
      </div>
      <div class="tc-top">
        <button type="button" class="story-back-btn" id="tc-back">← Voltar para a Caverna</button>
        <div class="tc-title">TOCA...! <span>Nº 13 · edição extra</span></div>
        <div class="tc-hour" id="tc-hour">22H</div>
      </div>
      <div class="tc-stage-wrap" id="tc-wrap">
        <div class="tc-stage" id="tc-stage">
          <canvas id="tc-canvas" width="${CW}" height="${CH}"></canvas>
          <div class="tc-dots"></div>
          <div class="tc-fx" id="tc-fx"></div>
          <div class="tc-balloons" id="tc-balloons"></div>
          <div class="tc-panel-layer" id="tc-panels"></div>
          <div class="tc-modal" id="tc-modal"></div>
        </div>
      </div>
      <div class="tc-bottom">
        <div class="tc-recordatorio"><span class="tc-rec-tag">SEU FILÓ</span><span id="tc-rec"></span></div>
        <div class="tc-hud">
          <div class="tc-force"><span>FORÇA</span><div class="tc-bar"><i id="tc-force"></i></div></div>
          <div class="tc-ammo" id="tc-ammo"></div>
        </div>
        <div class="tc-juke" id="tc-juke"></div>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);
  const canvas = $('tc-canvas');
  const ctx = canvas.getContext('2d');
  let alive = true;

  // arte do GPT (story5/): cenário, personagens, quadrinhos e capa. Sem a imagem, o desenho do código fica.
  const IMG = {};
  const ART = [
    ['bar', 'bar.webp'], ['balcao', 'balcao.png'], ['capa', 'capa.webp'], ['horda', 'chars/horda.png'],
    ['n_segura', 'chars/nonato_segura.png'], ['n_joga', 'chars/nonato_joga.png'], ['n_cansado', 'chars/nonato_cansado.png'],
    ['cida', 'chars/cida.png'], ['cida_brava', 'chars/cida_brava.png'], ['filo', 'chars/filo.png'],
    ['z_comum', 'chars/zumbi_comum.png'], ['z_cai', 'chars/zumbi_comum_cai.png'], ['z_abada', 'chars/zumbi_abada.png'],
    ['z_chapelao', 'chars/zumbi_chapelao.png'], ['z_florida', 'chars/zumbi_florida.png'], ['z_couro', 'chars/zumbi_couro.png'],
    ['z_juninho', 'chars/juninho.png'], ['z_marquinho', 'chars/marquinho.png'],
    ...['violao', 'tocaaa', 'krak', 'clang', 'gerador', 'coro', 'ronco', 'amanhecer', 'joinha'].map((n) => [`p_${n}`, `paineis/${n}.webp`]),
  ];
  ART.forEach(([key, file]) => {
    const im = new Image();
    im.onload = () => { IMG[key] = im; };
    im.src = `/story5/${file}`;
  });
  // desenha um personagem pintado com o pé em (x, y), altura h; flip vira pro outro lado
  function sprite(key, x, y, h, { flip = false, rot = 0 } = {}) {
    const im = IMG[key];
    if (!im) return false;
    const w = h * (im.width / im.height);
    ctx.save(); ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    if (rot) ctx.rotate(rot);
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
    return true;
  }

  // ------------------------------------------------------------------ ÁUDIO (sintetizado)
  let actx = null;
  let master = null;
  let musicBus = null;
  function audio() {
    if (actx) { if (actx.state === 'suspended') actx.resume(); return actx; }
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    master = actx.createGain();
    master.gain.value = 0.8;
    master.connect(actx.destination);
    musicBus = actx.createGain();
    musicBus.gain.value = 0.35;
    musicBus.connect(master);
    return actx;
  }
  function noise(dur, { f = 1200, type = 'lowpass', vol = 0.3, t = 0, q = 0.7, bus } = {}) {
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + t;
    const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(); s.buffer = b;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(fl); fl.connect(g); g.connect(bus || master); s.start(t0);
  }
  function tone(f0, f1, dur, { type = 'sine', vol = 0.25, t = 0, bus } = {}) {
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + t;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g); g.connect(bus || master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const SFX = {
    clang: () => { tone(420, 380, 0.5, { type: 'square', vol: 0.12 }); tone(630, 600, 0.4, { type: 'triangle', vol: 0.1 }); noise(0.2, { f: 3000, vol: 0.15 }); },
    rangido: () => tone(90, 60, 0.4, { type: 'sawtooth', vol: 0.08 }),
    tum: () => { tone(160, 60, 0.15, { vol: 0.45 }); noise(0.06, { f: 800, vol: 0.2 }); },
    vidro: () => { noise(0.35, { f: 5000, type: 'highpass', vol: 0.35 }); tone(2400, 1800, 0.2, { type: 'triangle', vol: 0.08 }); },
    ficha: () => { tone(1400, 1400, 0.06, { type: 'triangle', vol: 0.15 }); tone(1800, 1800, 0.12, { type: 'triangle', vol: 0.12, t: 0.06 }); },
    oleo: () => noise(0.6, { f: 4000, type: 'highpass', vol: 0.12 }),
    grrr: () => { tone(110, 80, 0.4, { type: 'sawtooth', vol: 0.16 }); noise(0.3, { f: 400, vol: 0.12 }); },
    gemido: () => tone(140 + Math.random() * 40, 90, 0.7, { type: 'sawtooth', vol: 0.06 }),
    pop: () => tone(500, 900, 0.08, { type: 'square', vol: 0.06 }),
    vassoura: () => noise(0.15, { f: 2500, type: 'bandpass', vol: 0.1 }),
    isqueiro: () => { noise(0.05, { f: 6000, type: 'highpass', vol: 0.2 }); noise(0.3, { f: 900, vol: 0.06, t: 0.04 }); },
    gerador: () => { tone(80, 30, 1.6, { type: 'sawtooth', vol: 0.2 }); noise(1.2, { f: 300, vol: 0.2 }); },
    rasgo: () => noise(0.5, { f: 2200, type: 'bandpass', vol: 0.35, q: 2 }),
  };
  // músicas ORIGINAIS de cada tribo (sintetizadas, nada que lembre música existente)
  const JUKE_MUSIC = {
    abada: { bpm: 132, kick: [0, 4, 8, 12], snare: [4, 12], perc: [2, 6, 10, 14, 3, 11], bass: [48, 0, 55, 48, 0, 52, 0, 55, 45, 0, 52, 45, 0, 50, 0, 52], lead: [72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 77, 0, 81, 0, 79, 0], wave: 'square' },
    chapeu: { bpm: 96, kick: [0, 8], snare: [4, 12], perc: [], bass: [43, 0, 0, 0, 50, 0, 0, 0, 48, 0, 0, 0, 47, 0, 0, 0], lead: [67, 0, 69, 71, 0, 71, 69, 67, 64, 0, 66, 67, 0, 69, 67, 66], wave: 'triangle' },
    pandeiro: { bpm: 100, kick: [0, 6, 8, 14], snare: [], perc: [1, 2, 3, 5, 7, 9, 10, 11, 13, 15], bass: [41, 0, 0, 48, 0, 0, 46, 0, 41, 0, 0, 48, 0, 0, 45, 0], lead: [65, 0, 69, 72, 0, 69, 0, 70, 67, 0, 70, 74, 0, 70, 0, 72], wave: 'sawtooth' },
    jaqueta: { bpm: 138, kick: [0, 3, 8, 11], snare: [4, 12], perc: [0, 2, 4, 6, 8, 10, 12, 14], bass: [40, 40, 40, 40, 43, 43, 45, 45, 40, 40, 40, 40, 38, 38, 36, 36], lead: [64, 0, 0, 67, 0, 0, 69, 0, 64, 0, 0, 62, 0, 0, 60, 0], wave: 'square' },
  };
  let jukeSeq = null;
  function playJuke(id) {
    stopJuke();
    const c = audio(); const P = JUKE_MUSIC[id];
    if (!c || !P) return;
    const step = 60 / P.bpm / 4;
    let next = c.currentTime + 0.05; let i = 0;
    const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
    jukeSeq = { t: null, id };
    const tick = () => {
      if (!alive || !jukeSeq || jukeSeq.id !== id) return;
      while (next < c.currentTime + 0.2) {
        const s = i % 16; const dt = next - c.currentTime;
        if (P.kick.includes(s)) tone(120, 45, 0.16, { vol: 0.5, t: dt, bus: musicBus });
        if (P.snare.includes(s)) noise(0.1, { f: 1800, vol: 0.22, t: dt, bus: musicBus });
        if (P.perc.includes(s)) noise(0.03, { f: 6500, type: 'highpass', vol: 0.1, t: dt, bus: musicBus });
        if (P.bass[s]) tone(midi(P.bass[s]), midi(P.bass[s]), step * 1.6, { type: 'triangle', vol: 0.16, t: dt, bus: musicBus });
        if (P.lead[s]) tone(midi(P.lead[s]), midi(P.lead[s]), step * 1.4, { type: P.wave, vol: 0.05, t: dt, bus: musicBus });
        next += step; i += 1;
      }
      jukeSeq.t = setTimeout(tick, 50);
    };
    tick();
  }
  function stopJuke() { if (jukeSeq?.t) clearTimeout(jukeSeq.t); jukeSeq = null; }
  // o "lalaiá" do Marquinho (melodia original, sem letra)
  function marquinhoCanta() {
    const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const mel = [62, 64, 65, 67, 65, 64, 62, 0, 60, 62, 64, 62, 60, 57, 0, 62, 64, 65, 69, 67, 65, 64, 62];
    mel.forEach((n, k) => { if (n) { tone(midi(n), midi(n), 0.42, { type: 'sine', vol: 0.12, t: k * 0.38 }); tone(midi(n) * 2, midi(n) * 2, 0.3, { type: 'sine', vol: 0.02, t: k * 0.38 }); } });
  }

  // ------------------------------------------------------------------ ESTADO
  const S = {
    hourIdx: 0,
    phase: 'cover', // cover | wave | backstage | final | end
    t: 0, // tempo da hora
    h: 0, // altura da porta 0..1
    stamina: 1,
    holding: false,
    station: 0,
    nx: STATIONS[0].x,
    inside: [], // zumbis que entraram
    proj: [], // projéteis
    winZ: null, // zumbi no basculante
    kitZ: null, // zumbi na janela da cozinha
    winTimer: 6,
    kitTimer: 8,
    enterTimer: 0,
    pulse: 1,
    pulseT: 0,
    pulsePush: true,
    outsideStun: 0,
    outsideStunMul: 1,
    music: null,
    musicT: 0,
    fichas: 3,
    ammo: { coxinha: 10, pedra: 0, garrafa: 3, taco: 1 },
    sel: 'coxinha',
    banquinho: 3,
    calco: 0,
    throws: 0,
    openTime: 0,
    fails: {},
    easy: false,
    // ajudantes e consequências
    pastel: 6,
    cidaOut: 0,
    filoDose: false,
    filoUseless: false,
    filoIdx: 0,
    juninhoMul: 1,
    juninhoExtra: 0,
    marqCalm: false,
    marqFewer: false,
    bascBroken: false,
    hitMarq: false,
    // enigma
    dezMil: false,
    wallet: false,
    walletLow: 0,
    carteirinha: false,
    coverage: new Set(),
    // apagão
    dark: false,
    darkT: 0,
    lighterGas: 25,
    // final
    micHeld: false,
    finalT: 0,
    sunrise: 0,
    marqSang: false,
    // bastidor
    bsT: 30,
    bsPaused: false,
    sweepDist: 0,
    fichasFound: 0,
    fry: null,
    cidaElogio: false,
    cidaPastelUsed: false,
    loggedEntry: false,
  };
  const H = () => HOURS[S.hourIdx];

  // ------------------------------------------------------------------ TEXTOS (recordatório, balões, onomatopeia)
  let recSeq = 0;
  async function rec(text) {
    const my = ++recSeq;
    const el = $('tc-rec'); if (!el) return;
    el.textContent = '';
    for (const ch of text) {
      if (!alive || my !== recSeq) return;
      el.textContent += ch;
      await new Promise((r) => setTimeout(r, 14));
    }
  }
  function balloon(x, y, text, ms = 3200, cls = '') {
    const b = document.createElement('div');
    b.className = `tc-balloon ${cls}`;
    b.style.left = `${(x / CW) * 100}%`;
    b.style.top = `${(y / CH) * 100}%`;
    b.textContent = text;
    $('tc-balloons').appendChild(b);
    setTimeout(() => b.remove(), ms);
  }
  function onoma(x, y, text, color = C.yellow) {
    const o = document.createElement('div');
    o.className = 'tc-onoma';
    o.style.left = `${(x / CW) * 100}%`;
    o.style.top = `${(y / CH) * 100}%`;
    o.style.color = color;
    o.style.setProperty('--r', `${(Math.random() - 0.5) * 16}deg`);
    o.textContent = text;
    $('tc-fx').appendChild(o);
    setTimeout(() => o.remove(), 900);
  }

  // ------------------------------------------------------------------ DESENHO (estilo gibi: tinta grossa, cor chapada)
  function line(w = 4) { ctx.lineWidth = w; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
  function shape(fill, draw, w = 4) { ctx.beginPath(); draw(); ctx.fillStyle = fill; ctx.fill(); line(w); ctx.stroke(); }
  function rect(x, y, w, h, fill, lw = 4) { shape(fill, () => ctx.rect(x, y, w, h), lw); }
  function circle(x, y, r, fill, lw = 4) { shape(fill, () => ctx.arc(x, y, r, 0, Math.PI * 2), lw); }

  function drawBar() {
    if (IMG.bar) {
      // arte pintada do dono: só as partes vivas por cima (ponteiros, jukebox, microfone)
      ctx.drawImage(IMG.bar, 0, 0, CW, CH);
      if (S.dark) { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(0, 0, CW, CH); }
      const ang = (S.hourIdx / 7) * Math.PI * 2 - Math.PI / 2;
      line(4); ctx.beginPath(); ctx.moveTo(470, 160); ctx.lineTo(470 + Math.cos(ang) * 20, 160 + Math.sin(ang) * 20); ctx.moveTo(470, 160); ctx.lineTo(470 + Math.cos(S.t * 0.3) * 27, 160 + Math.sin(S.t * 0.3) * 27); ctx.stroke();
      if (S.music) { ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(S.t * 8) * 0.2; ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(328, 330, 30, Math.PI, 0); ctx.fill(); ctx.restore(); }
      if (S.phase === 'final' && !S.micHeld) { ctx.save(); ctx.globalAlpha = 0.4 + Math.sin(S.t * 4) * 0.3; circle(MIC.x, MIC.y, 22, 'rgba(247,210,60,0.4)', 0); ctx.restore(); }
      if (S.micHeld && S.phase === 'final') { ctx.save(); ctx.setLineDash([5, 6]); line(2); ctx.beginPath(); ctx.moveTo(MIC.x, 430); ctx.quadraticCurveTo(320, 500, S.nx, FLOOR_Y - 60); ctx.stroke(); ctx.restore(); }
      return;
    }
    // parede de fundo noturna
    const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    g.addColorStop(0, '#163846'); g.addColorStop(1, '#245a6c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, FLOOR_Y);
    // azulejo meia parede
    for (let x = 230; x < CW; x += 30) for (let y = 300; y < FLOOR_Y; y += 30) { ctx.fillStyle = (x / 30 + y / 30) % 2 ? '#2f7a8c' : '#3a8a9c'; ctx.fillRect(x, y, 29, 29); }
    ctx.fillStyle = '#1f5a6a'; ctx.fillRect(230, 296, CW - 230, 6);
    // chão de ladrilho
    for (let x = 0; x < CW; x += 40) for (let y = FLOOR_Y; y < CH; y += 20) { ctx.fillStyle = ((x / 40) | 0) % 2 === ((y / 20) | 0) % 2 ? '#c9b98a' : '#8a7a5a'; ctx.fillRect(x, y, 40, 20); }
    line(3); ctx.beginPath(); ctx.moveTo(0, FLOOR_Y); ctx.lineTo(CW, FLOOR_Y); ctx.stroke();
    // varal de lâmpadas
    line(2); ctx.beginPath(); ctx.moveTo(240, 18); ctx.quadraticCurveTo(600, 58, CW, 20); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const x = 270 + i * 76; const y = 18 + Math.sin((i / 8) * Math.PI) * 20 + 10;
      const on = !S.dark && (Math.sin(S.t * 3 + i * 1.7) > -0.92);
      if (on) { ctx.fillStyle = 'rgba(247,210,60,0.18)'; ctx.beginPath(); ctx.arc(x, y + 6, 18, 0, Math.PI * 2); ctx.fill(); }
      circle(x, y + 6, 6, on ? '#ffe680' : '#4a4a3a', 2);
    }
    // letreiro SAIDEIRA em neon
    ctx.save();
    ctx.font = 'bold 42px Bangers, Impact, sans-serif';
    ctx.shadowColor = C.mag; ctx.shadowBlur = S.dark ? 0 : 18;
    ctx.fillStyle = S.dark ? '#3a1a22' : C.mag;
    ctx.fillText('SAIDEIRA', 292, 84);
    ctx.restore();
    // cartazes
    const poster = (x, y, w, h, bg, rot, lines) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      rect(0, 0, w, h, bg, 3);
      ctx.fillStyle = C.ink; ctx.font = 'bold 13px "Comic Neue", sans-serif';
      lines.forEach((l, i) => ctx.fillText(l, 6, 18 + i * 15));
      ctx.restore();
    };
    poster(250, 120, 96, 52, C.paper, -0.05, ['FIADO SÓ', 'AMANHÃ']);
    poster(250, 186, 96, 66, C.yellow, 0.04, ['VOZ E', 'VIOLÃO', 'C/ JUNINHO']);
    poster(690, 96, 58, 40, '#fff', 0.06, ['PASTEL', 'R$ 5']);
    // relógio de parede de gibi
    circle(470, 160, 34, C.paper, 4);
    const ang = (S.hourIdx / 7) * Math.PI * 2 - Math.PI / 2;
    line(4); ctx.beginPath(); ctx.moveTo(470, 160); ctx.lineTo(470 + Math.cos(ang) * 20, 160 + Math.sin(ang) * 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(470, 160); ctx.lineTo(470 + Math.cos(S.t * 0.3) * 27, 160 + Math.sin(S.t * 0.3) * 27); ctx.stroke();
    // basculante do banheiro
    rect(BASC.x - 6, BASC.y - 6, BASC.w + 12, BASC.h + 12, '#5a5a5a');
    rect(BASC.x, BASC.y, BASC.w, BASC.h, S.bascBroken ? '#1a1a1a' : '#9ad0e0');
    if (!S.bascBroken) { line(2); ctx.beginPath(); ctx.moveTo(BASC.x, BASC.y + BASC.h / 2); ctx.lineTo(BASC.x + BASC.w, BASC.y + BASC.h / 2); ctx.stroke(); }
    else { line(3); ctx.beginPath(); ctx.moveTo(BASC.x, BASC.y); ctx.lineTo(BASC.x + BASC.w, BASC.y + BASC.h); ctx.moveTo(BASC.x + BASC.w, BASC.y); ctx.lineTo(BASC.x, BASC.y + BASC.h); ctx.stroke(); }
    ctx.fillStyle = C.paper; ctx.font = 'bold 12px "Comic Neue", sans-serif'; ctx.fillText('BANHEIRO ➜', BASC.x + 18, BASC.y + BASC.h + 22);
    // janela da cozinha (passa-prato)
    rect(KITCHEN.x - 6, KITCHEN.y - 6, KITCHEN.w + 12, KITCHEN.h + 12, '#6a4a2a');
    rect(KITCHEN.x, KITCHEN.y, KITCHEN.w, KITCHEN.h, '#0f2a30');
    // palquinho + banquinho + microfone
    rect(380, 430, 180, 40, '#6a3a20');
    rect(500, 380, 40, 8, '#8a5a30'); rect(506, 388, 6, 42, '#8a5a30'); rect(528, 388, 6, 42, '#8a5a30');
    shape('#a0622a', () => ctx.ellipse(410, 410, 14, 22, -0.4, 0, Math.PI * 2), 3); // violão do Juninho largado
    line(4); ctx.beginPath(); ctx.moveTo(MIC.x, MIC.y + 10); ctx.lineTo(MIC.x, 430); ctx.stroke();
    circle(MIC.x, MIC.y, 9, S.phase === 'final' && !S.micHeld ? C.yellow : '#333', 3);
    if (S.phase === 'final' && !S.micHeld) { ctx.save(); ctx.globalAlpha = 0.4 + Math.sin(S.t * 4) * 0.3; circle(MIC.x, MIC.y, 22, 'rgba(247,210,60,0.4)', 0); ctx.restore(); }
    if (S.micHeld && S.phase === 'final') { ctx.save(); ctx.setLineDash([5, 6]); line(2); ctx.beginPath(); ctx.moveTo(MIC.x, 430); ctx.quadraticCurveTo(320, 500, S.nx, FLOOR_Y - 60); ctx.stroke(); ctx.restore(); }
    // jukebox
    rect(290, 300, 76, 170, '#3a1a2a');
    shape(S.music ? C.yellow : '#5a3a2a', () => ctx.arc(328, 330, 30, Math.PI, 0), 4);
    if (S.music) { ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(S.t * 8) * 0.3; ctx.fillStyle = C.yellow; ctx.font = 'bold 22px sans-serif'; ctx.fillText('♪', 340 + Math.sin(S.t * 3) * 8, 290 - ((S.t * 30) % 30)); ctx.restore(); }
    for (let i = 0; i < 4; i++) rect(298 + i * 17, 380, 13, 22, S.music === DISCS[i].id ? C.yellow : S.hourIdx >= 2 ? C.cyan : '#3a4a52', 2);
    ctx.fillStyle = C.paper; ctx.font = 'bold 13px Bangers, sans-serif'; ctx.fillText(`FICHAS ${S.fichas}`, 298, 430);
    // mesa de plástico amarela e um engradado
    const table = (x) => {
      rect(x - 34, FLOOR_Y - 56, 68, 8, C.yellow, 3);
      line(3); ctx.beginPath(); ctx.moveTo(x - 26, FLOOR_Y - 48); ctx.lineTo(x - 30, FLOOR_Y); ctx.moveTo(x + 26, FLOOR_Y - 48); ctx.lineTo(x + 30, FLOOR_Y); ctx.stroke();
      rect(x - 8, FLOOR_Y - 76, 9, 20, '#2a7a3a', 2); rect(x + 10, FLOOR_Y - 70, 8, 14, 'rgba(240,240,200,0.8)', 2);
    };
    table(668);
    rect(248, FLOOR_Y - 34, 34, 34, C.mag, 3); rect(252, FLOOR_Y - 60, 34, 26, C.mag, 3);
  }
  function drawCounter() {
    if (IMG.balcao) {
      // camada da frente pintada (balcão + geladeira), por cima da Tia Cida
      ctx.drawImage(IMG.balcao, 0, 0, CW, CH);
      for (let i = 0; i < Math.min(6, S.pastel); i++) shape(C.orange, () => ctx.ellipse(775 + i * 15, 381, 7, 5, 0, 0, Math.PI * 2), 2);
      return;
    }
    // geladeira de cerveja
    rect(890, 196, 62, 274, '#d8d8d0', 4);
    rect(896, 206, 50, 90, '#9ad0e0', 3);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) rect(900 + j * 11, 214 + i * 26, 8, 20, '#c8a040', 1);
    rect(896, 304, 50, 20, C.mag, 2);
    // balcão + estufa de pastel (na frente da Tia Cida)
    rect(700, 400, 190, 70, '#7a3a20');
    rect(696, 394, 198, 10, '#a0522a', 3);
    rect(760, 356, 110, 40, 'rgba(240,230,200,0.6)', 3);
    for (let i = 0; i < Math.min(6, S.pastel); i++) shape(C.orange, () => ctx.ellipse(775 + i * 15, 381, 7, 5, 0, 0, Math.PI * 2), 2);
  }

  // porta de aço de enrolar (sobe pela altura h) + rua por baixo
  function drawDoor() {
    const gap = S.h * (DOOR.bottom - DOOR.top);
    const panelBottom = DOOR.bottom - gap;
    // rua escura atrás da fresta
    const st = ctx.createLinearGradient(0, DOOR.top, 0, DOOR.bottom);
    st.addColorStop(0, '#081a22'); st.addColorStop(1, '#1a3a44');
    ctx.fillStyle = st;
    ctx.fillRect(DOOR.x, DOOR.top, DOOR.w, DOOR.bottom - DOOR.top);
    // a horda do lado de fora (aparece conforme a porta sobe)
    if (S.phase === 'wave' || S.phase === 'final' || S.phase === 'cutscene') {
      const mix = Object.entries(S.final ? { marquinho: 1 } : H()?.mix || {});
      ctx.save(); ctx.beginPath(); ctx.rect(DOOR.x, DOOR.top, DOOR.w, DOOR.bottom - DOOR.top); ctx.clip();
      if (IMG.horda && !S.final) {
        const hw = DOOR.w * 1.9; const hh = hw * (IMG.horda.height / IMG.horda.width);
        ctx.save(); ctx.filter = 'brightness(0.55)';
        ctx.drawImage(IMG.horda, DOOR.x + DOOR.w / 2 - hw / 2 + Math.sin(S.t * 1.3) * 6, DOOR.bottom - hh + 18 + Math.sin(S.t * 5) * 2, hw, hh);
        ctx.restore();
      }
      let k = 0;
      for (const [tribe, n] of mix) {
        for (let i = 0; i < n && k < 8; i++, k++) {
          const x = S.final ? DOOR.x + DOOR.w / 2 : DOOR.x + 18 + ((k * 53) % (DOOR.w - 20));
          const bob = Math.sin(S.t * 6 + k) * (isCalm(tribe) ? 4 : 1.5);
          drawZombie(x, DOOR.bottom + 4 + (k % 2) * 6 + bob, tribe, 1.35);
        }
      }
      ctx.restore();
      // mãos roxas passando por baixo da porta
      if (gap > 12) {
        const count = Math.min(5, mix.reduce((a, [, n]) => a + n, 0));
        for (let k = 0; k < count; k++) {
          const x = S.final ? DOOR.x + DOOR.w / 2 - 6 : DOOR.x + 24 + k * 34; const reach = 10 + Math.sin(S.t * 5 + k * 2) * 6;
          rect(x, panelBottom - 4, 12, reach + 10, '#9a7aba', 2);
          circle(x + 6, panelBottom + reach + 8, 7, '#9a7aba', 2);
        }
      }
    }
    // a porta (chapa corrugada)
    ctx.fillStyle = '#8a9aa2';
    ctx.fillRect(DOOR.x, DOOR.top, DOOR.w, panelBottom - DOOR.top);
    ctx.fillStyle = '#9aaab2';
    for (let y = DOOR.top + 2; y < panelBottom - 4; y += 12) ctx.fillRect(DOOR.x, y, DOOR.w, 4);
    line(2);
    for (let y = DOOR.top + 8; y < panelBottom; y += 12) { ctx.beginPath(); ctx.moveTo(DOOR.x, y); ctx.lineTo(DOOR.x + DOOR.w, y); ctx.stroke(); }
    // amassado de quem bate lá fora
    if (S.pulsePush && S.phase === 'wave') { ctx.fillStyle = 'rgba(20,20,20,0.18)'; ctx.beginPath(); ctx.ellipse(DOOR.x + 90 + Math.sin(S.t) * 40, panelBottom - 40, 22, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    line(5); ctx.strokeRect(DOOR.x, DOOR.top, DOOR.w, DOOR.bottom - DOOR.top);
    rect(DOOR.x + DOOR.w / 2 - 22, panelBottom - 14, 44, 10, '#4a4a4a', 3); // alça
    // calço (banquinho) embaixo da porta
    if (S.calco > 0) { rect(DOOR.x + 70, panelBottom, 50, Math.max(10, gap), '#8a5a30', 3); }
    // trilho
    rect(DOOR.x - 10, DOOR.top - 20, DOOR.w + 20, 22, '#4a5a62', 4);
    // a fresta boa pra arremesso
    if (S.phase === 'wave' && S.h >= 0.15 && S.h <= 0.4) { ctx.save(); ctx.font = 'bold 22px Bangers, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.fillStyle = C.yellow; ctx.strokeText('FRESTA! JOGA!', DOOR.x + 30, panelBottom - 24); ctx.fillText('FRESTA! JOGA!', DOOR.x + 30, panelBottom - 24); ctx.restore(); }
  }
  function isCalm(tribe) {
    if (tribe === 'juninho') return !S.music;
    if (tribe === 'marquinho') return S.marqCalm;
    return S.music && TRIBES[tribe].disc === S.music;
  }

  function drawZombie(x, y, tribe, scale = 1, extra = {}) {
    // zumbi comum acertado: cai estatelado no chão até levantar (zumbi_comum_cai.png)
    if (extra.stun && tribe === 'comum' && sprite('z_cai', x, y + 4, 150 * scale, { flip: extra.flip })) {
      ctx.save(); ctx.fillStyle = C.yellow; ctx.font = 'bold 18px Bangers, sans-serif'; ctx.fillText('★ ✦ ★', x - 26 * scale, y - 70 * scale + Math.sin(S.t * 9) * 3); ctx.restore();
      return;
    }
    if (sprite(`z_${tribe}`, x, y, (tribe === 'comum' ? 168 : 140) * scale, { flip: extra.flip, rot: extra.stun ? Math.sin(S.t * 20) * 0.08 : 0 })) {
      if (extra.stun) { ctx.save(); ctx.fillStyle = C.yellow; ctx.font = 'bold 18px Bangers, sans-serif'; ctx.fillText('★ ✦ ★', x - 26 * scale, y - 120 * scale + Math.sin(S.t * 9) * 3); ctx.restore(); }
      return;
    }
    const col = TRIBES[tribe]?.color || '#5a7a6a';
    const skin = '#8a6aa8';
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    if (extra.stun) ctx.rotate(Math.sin(S.t * 20) * 0.08);
    rect(-16, -70, 32, 46, col, 4);
    rect(-14, -24, 12, 24, '#2a2a3a', 3); rect(2, -24, 12, 24, '#2a2a3a', 3);
    circle(0, -84, 16, skin, 4);
    circle(-6, -86, 3, extra.stun ? C.yellow : '#fff', 2); circle(6, -86, 3, extra.stun ? C.yellow : '#fff', 2);
    line(3); ctx.beginPath(); ctx.moveTo(-6, -76); ctx.lineTo(6, -76); ctx.stroke();
    rect(-30, -64, 14, 10, skin, 3); rect(16, -64, 14, 10, skin, 3); // braços pra frente
    const hat = TRIBES[tribe]?.hat;
    if (hat === 'faixa') rect(-16, -98, 32, 6, C.yellow, 3);
    if (hat === 'chapeu') { shape('#a0622a', () => ctx.ellipse(0, -98, 28, 7, 0, 0, Math.PI * 2), 3); rect(-12, -116, 24, 18, '#a0622a', 3); }
    if (hat === 'panama') { shape(C.paper, () => ctx.ellipse(0, -98, 22, 5, 0, 0, Math.PI * 2), 3); rect(-10, -110, 20, 12, C.paper, 3); }
    if (hat === 'cabelo') { rect(-18, -100, 36, 30, '#111', 0); }
    if (hat === 'violao') { shape('#a0622a', () => ctx.ellipse(20, -46, 12, 18, 0.3, 0, Math.PI * 2), 3); }
    if (tribe === 'marquinho') {
      shape('#1a1a1a', () => ctx.ellipse(0, -46, 24, 26, 0, 0, Math.PI * 2), 4);
      ctx.fillStyle = '#ddd'; ctx.font = 'bold 7px sans-serif'; ctx.fillText('ELE NÃO', -14, -50); ctx.fillText('MORREU', -13, -41);
    }
    ctx.restore();
  }

  function drawCida() {
    // Tia Cida atrás do balcão
    if (S.hourIdx >= 1 && S.cidaOut <= 0) {
      const x = 812; const y = 404;
      if (sprite(S.kitZ ? 'cida_brava' : 'cida', x + 4, 414, 224)) return; // só o tronco aparece na janelinha, o balcão pintado cobre o resto
      rect(x - 22, y - 70, 44, 70, C.paper, 4); // avental
      circle(x, y - 86, 18, '#c99872', 4);
      shape('#eee', () => ctx.ellipse(x, y - 100, 20, 8, 0, 0, Math.PI * 2), 3); // touca
      rect(x + 22, y - 60, 30, 6, '#999', 3); // escumadeira
    }
  }
  function drawPeople() {
    // Seu Filó embaixo do basculante
    if (S.hourIdx >= 1) {
      const x = 586; const y = FLOOR_Y - 20;
      if (sprite('filo', x, FLOOR_Y, 150)) { if (S.filoDose) { ctx.fillStyle = C.yellow; ctx.font = 'bold 14px Bangers'; ctx.fillText('HIC!', x + 22, FLOOR_Y - 140); } }
      else {
      rect(x - 14, y - 60, 28, 60, '#6a7a5a', 4);
      circle(x, y - 74, 14, '#d0a07a', 4);
      shape('#e8d080', () => ctx.ellipse(x, y - 84, 22, 6, 0, 0, Math.PI * 2), 3);
      rect(x + 14, y - 44, 10, 14, 'rgba(240,240,200,0.7)', 2); // copo americano
      rect(x - 20, y, 40, 20, '#8a5a30', 3); // caixote
      if (S.filoDose) { ctx.fillStyle = C.yellow; ctx.font = 'bold 14px Bangers'; ctx.fillText('HIC!', x + 18, y - 80); }
      }
    }
    // Nonato
    const x = S.nx; const y = FLOOR_Y;
    const holdLean = S.holding && S.station === 0 ? -10 : 0;
    const pose = S.holding && S.station === 0 ? 'n_segura' : performance.now() - (S.throwAt || 0) < 450 ? 'n_joga' : 'n_cansado';
    if (IMG[pose]) sprite(pose, x + holdLean, y, pose === 'n_segura' ? 168 : 152);
    else {
    ctx.save(); ctx.translate(x + holdLean, y);
    rect(-20, -84, 40, 58, '#f2f2f2', 4); // regata
    rect(-18, -62, 36, 38, C.paper, 3); // avental
    rect(-16, -26, 13, 26, '#2a3a5a', 3); rect(3, -26, 13, 26, '#2a3a5a', 3);
    circle(0, -100, 18, '#c99872', 4);
    rect(-10, -96, 20, 5, '#3a2a1a', 2); // bigode
    if (S.holding && S.station === 0) { rect(-46, -92, 28, 10, '#c99872', 3); }
    else rect(-32, -80, 12, 30, '#c99872', 3);
    rect(20, -80, 12, 30, '#c99872', 3);
    ctx.restore();
    }
    // marcação das estações
    STATIONS.forEach((st, i) => {
      if (i === 1 && !H()?.basculante && S.phase !== 'backstage') return;
      if (i === 2 && !H()?.kitchen && S.phase !== 'backstage') return;
      ctx.save(); ctx.globalAlpha = i === S.station ? 0.9 : 0.35;
      shape(i === S.station ? C.yellow : C.paper, () => ctx.ellipse(st.x, FLOOR_Y + 14, 30, 7, 0, 0, Math.PI * 2), 2);
      ctx.restore();
    });
  }

  function drawWindows() {
    // zumbi no basculante (cara presa no vidro)
    if (S.winZ) {
      const p = Math.min(1, S.winZ.t / 3);
      ctx.save(); ctx.beginPath(); ctx.rect(BASC.x, BASC.y, BASC.w, BASC.h); ctx.clip();
      drawZombie(BASC.x + 56, BASC.y + 110 - p * 30, S.winZ.tribe, 0.9);
      ctx.restore();
    } else if (S.hourIdx >= 1 && S.phase !== 'final') {
      // o Marquinho espiando, calmo
      ctx.save(); ctx.beginPath(); ctx.rect(BASC.x, BASC.y, BASC.w, BASC.h); ctx.clip();
      if (!(H()?.mix?.marquinho)) drawZombie(BASC.x + 56, BASC.y + 120, 'marquinho', 0.9);
      ctx.restore();
    }
    if (S.kitZ) {
      const p = Math.min(1, S.kitZ.t / 3);
      ctx.save(); ctx.beginPath(); ctx.rect(KITCHEN.x, KITCHEN.y, KITCHEN.w, KITCHEN.h); ctx.clip();
      drawZombie(KITCHEN.x + 75, KITCHEN.y + 170 - p * 40, S.kitZ.tribe, 1);
      ctx.restore();
    }
  }

  function drawProjectiles() {
    for (const p of S.proj) {
      if (p.kind === 'garrafa') rect(p.x - 4, p.y - 12, 8, 24, '#2a7a3a', 3);
      else if (p.kind === 'taco') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); rect(-40, -3, 80, 6, '#c8a060', 3); ctx.restore(); }
      else circle(p.x, p.y, p.kind === 'pedra' ? 9 : 8, p.kind === 'pedra' ? '#5a3a1a' : C.orange, 3);
    }
    // arco tracejado nos 3 primeiros arremessos
    if (aim && S.throws < 3) {
      const v = aimVelocity();
      ctx.save(); ctx.setLineDash([6, 8]); line(2); ctx.strokeStyle = C.yellow; ctx.beginPath();
      let x = aim.sx; let y = aim.sy; let vx = v.x; let vy = v.y;
      ctx.moveTo(x, y);
      for (let i = 0; i < 40; i++) { vx *= 1; vy += 900 * 0.03; x += vx * 0.03; y += vy * 0.03; ctx.lineTo(x, y); if (y > CH) break; }
      ctx.stroke(); ctx.restore();
    }
  }

  function drawDarkness() {
    if (!S.dark) return;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.fillRect(0, 0, CW, CH);
    ctx.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    hole(800, 330, 110); // isqueiro da Tia Cida
    hole(S.nx + (S.station === 0 ? -120 : 40), FLOOR_Y - 120, 150); // lanterna do celular do Nonato
    ctx.restore();
    ctx.fillStyle = 'rgba(242,138,46,0.18)';
    ctx.beginPath(); ctx.arc(800, 330, 60, 0, Math.PI * 2); ctx.fill();
  }

  function drawInside() {
    for (const z of S.inside) drawZombie(z.x, FLOOR_Y, z.tribe, 1, { stun: z.stun > 0, flip: z.x < 480 });
  }

  function draw() {
    ctx.clearRect(0, 0, CW, CH);
    drawBar();
    drawWindows();
    drawCida();
    drawCounter();
    drawDoor();
    drawPeople();
    drawInside();
    drawProjectiles();
    if (S.phase === 'final' && S.sunrise > 0) { ctx.fillStyle = `rgba(247,210,60,${S.sunrise * 0.35})`; ctx.fillRect(0, 0, CW, CH); }
    drawDarkness();
  }

  // ------------------------------------------------------------------ HUD (força, munição, jukebox)
  function renderHud() {
    $('tc-force').style.width = `${S.stamina * 100}%`;
    $('tc-force').classList.toggle('low', S.stamina < 0.25);
    $('tc-hour').textContent = S.phase === 'backstage' ? `BASTIDOR · ${Math.ceil(S.bsT)}s` : H()?.label || '';
    const AM = [
      ['coxinha', '🥟', S.ammo.coxinha],
      ['pedra', '🪨', S.ammo.pedra],
      ['garrafa', '🍾', S.ammo.garrafa],
      ['taco', '🎱', S.ammo.taco],
    ];
    const extra = `<button type="button" class="tc-am bq" data-act="calco" ${S.banquinho <= 0 ? 'disabled' : ''}>🪑 calço ${S.banquinho}</button>${S.wallet ? '<button type="button" class="tc-am bq" data-act="carteira">👛 carteira</button>' : ''}`;
    const html = AM.map(([id, ic, n]) => `<button type="button" class="tc-am ${S.sel === id ? 'on' : ''}" data-am="${id}" ${n <= 0 ? 'disabled' : ''}>${ic} ${n}</button>`).join('') + extra;
    const el = $('tc-ammo');
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
    const showJuke = S.hourIdx >= 2;
    const jh = showJuke
      ? `<div class="tc-juke-h">JUKEBOX · ${S.fichas} ficha${S.fichas === 1 ? '' : 's'}</div><div class="tc-juke-row">${DISCS.map((d) => `<button type="button" class="tc-disc ${S.music === d.id ? 'on' : ''}" data-disc="${d.id}" ${S.fichas <= 0 && S.music !== d.id ? 'disabled' : ''}>${d.icon}</button>`).join('')}<button type="button" class="tc-disc off ${!S.music ? 'on' : ''}" data-disc="off">⏻</button></div>`
      : '<div class="tc-juke-h dim">jukebox apagada</div>';
    const je = $('tc-juke');
    if (je.dataset.html !== jh) { je.innerHTML = jh; je.dataset.html = jh; }
  }
  $('tc-ammo').addEventListener('click', (e) => {
    const b = e.target.closest('[data-am],[data-act]'); if (!b) return;
    if (b.dataset.am) S.sel = b.dataset.am;
    if (b.dataset.act === 'calco') useCalco();
    if (b.dataset.act === 'carteira') openLighter(true);
  });
  $('tc-juke').addEventListener('click', (e) => {
    const b = e.target.closest('[data-disc]'); if (!b) return;
    audio();
    const id = b.dataset.disc;
    if (id === 'off') { S.music = null; stopJuke(); return; }
    if (S.music === id) return;
    if (S.fichas <= 0) return;
    S.fichas -= 1; S.music = id; S.musicT = 20; SFX.ficha(); playJuke(id);
    // reação: tribo certa dança, as outras rosnam
    if (S.phase === 'wave') {
      const mix = H().mix || {};
      for (const t of Object.keys(mix)) {
        if (t === 'juninho') onoma(DOOR.x + 120, DOOR.bottom - 60, 'GRRR!', C.mag);
        else if (!isCalm(t)) onoma(DOOR.x + 60 + Math.random() * 80, DOOR.bottom - 40, 'GRRR!', C.mag);
      }
      if (mix.marquinho) balloon(DOOR.x + 90, DOOR.top + 60, 'NÃO É ESSA!', 2200);
    }
  });

  // ------------------------------------------------------------------ PORTA, HORDA, ENTRADAS
  function hordeForce(dt) {
    const h = H();
    const mix = h.mix || {};
    let total = 0; let weight = 0;
    for (const [t, n0] of Object.entries(mix)) {
      const n = S.marqFewer && t !== 'marquinho' ? n0 * 0.7 : n0;
      total += n;
      let w = 1;
      if (t === 'juninho') w = S.music ? 1.5 * S.juninhoMul : 0;
      else if (t === 'marquinho') w = S.marqCalm ? 0 : S.wallet ? 0.5 : 1;
      else if (S.music) w = TRIBES[t].disc === S.music ? 0 : 1.5;
      weight += n * w;
    }
    // pulsos: empurra 2-4s, descansa 1-1,5s
    S.pulseT -= dt;
    if (S.pulseT <= 0) {
      S.pulsePush = !S.pulsePush;
      S.pulseT = S.pulsePush ? 2 + Math.random() * 2 : 1 + Math.random() * 0.5;
      S.pulse = S.pulsePush ? 0.8 + Math.random() * 0.6 + S.juninhoExtra : 0.15;
      if (S.pulsePush && Math.random() < 0.5) { SFX.gemido(); onoma(DOOR.x + 40 + Math.random() * 100, DOOR.bottom - 30, Math.random() < 0.5 ? 'BAM!' : 'TUM!', C.paper); }
    }
    const easyMul = S.easy ? 0.75 : 1;
    return h.strength * (weight / Math.max(1, total)) * S.pulse * (S.outsideStun > 0 ? S.outsideStunMul : 1) * easyMul;
  }

  function updateWave(dt) {
    const h = H();
    S.t += dt;
    // força: segurar gasta (8s), soltar recupera 2x mais rápido
    const atDoor = S.station === 0;
    const holdingNow = S.holding && atDoor && S.stamina > 0;
    if (holdingNow) S.stamina = Math.max(0, S.stamina - dt / 8);
    else S.stamina = Math.min(1, S.stamina + dt / 4);
    S.outsideStun = Math.max(0, S.outsideStun - dt);
    S.calco = Math.max(0, S.calco - dt);
    const F = hordeForce(dt);
    const hold = (holdingNow ? 1 : 0) + (S.calco > 0 ? 1 : 0);
    let dh = (F - hold) * 0.22 * dt;
    if (F < 0.2 && !holdingNow) dh -= 0.04 * dt; // ninguém empurrando: a porta desce sozinha um pouco
    S.h = Math.max(0, Math.min(1, S.h + dh));
    if (holdingNow && Math.random() < dt * 0.8) SFX.rangido();
    // fresta grande: zumbi passa por baixo
    if (S.h > 0.4) {
      S.enterTimer -= dt;
      if (S.enterTimer <= 0) { S.enterTimer = 2.4; addInside(pickTribe(), DOOR.x + DOOR.w + 20); }
    } else S.enterTimer = 1.2;
    // porta toda aberta 3s = página rasga
    S.openTime = S.h > 0.97 ? S.openTime + dt : 0;
    if (S.openTime > 3) return fail();
    // carteira do Marquinho escorrega pela fresta (3h e 4h)
    if (h.wallet && !S.wallet && (h.mix.marquinho || 0) > 0) {
      if (S.h > 0.15 && S.h < 0.3) S.walletLow += dt; else S.walletLow = Math.max(0, S.walletLow - dt * 0.5);
      if (S.walletLow > 1) {
        S.wallet = true;
        onoma(DOOR.x + DOOR.w + 20, DOOR.bottom - 20, 'PLOFT', C.yellow);
        balloon(DOOR.x + 100, DOOR.top + 40, 'deixa eu entrar... deixa eu pedir...', 3200);
        rec('caiu uma carteira de couro pela fresta. gasta, plastificada, cheia de figurinha.');
        if (Math.random() < 0.5) addInside(pickTribe(), DOOR.x + DOOR.w + 10); // mão roxa entra junto
      }
    }
    // basculante
    if (h.basculante) {
      S.winTimer -= dt;
      if (!S.winZ && S.winTimer <= 0 && !S.marqCalm) { S.winZ = { t: 0, tribe: pickTribe(true) }; }
      if (S.winZ) {
        S.winZ.t += dt;
        const filoHolds = S.filoDose && !S.filoUseless;
        if (filoHolds && S.winZ.t > 1.2) { balloon(640, 180, 'sai daqui, que o bar tá fechado!', 1800); onoma(BASC.x + 50, BASC.y + 30, 'POW!'); S.winZ = null; S.winTimer = 7; }
        else if (S.winZ && S.winZ.t > 3) { addInside(S.winZ.tribe, 600); if (S.bascBroken) addInside(pickTribe(), 620); S.winZ = null; S.winTimer = S.bascBroken ? 5 : 7.5; }
      }
    }
    // cozinha
    if (h.kitchen) {
      S.kitTimer -= dt;
      S.cidaOut = Math.max(0, S.cidaOut - dt);
      if (!S.kitZ && S.kitTimer <= 0) S.kitZ = { t: 0, tribe: pickTribe() };
      if (S.kitZ) {
        S.kitZ.t += dt;
        if (S.cidaOut <= 0 && S.pastel > 0 && S.kitZ.t > 1.4) {
          S.pastel -= 1; SFX.oleo(); onoma(KITCHEN.x + 70, KITCHEN.y + 40, 'FSSHH!', C.orange);
          if (Math.random() < 0.4) balloon(820, 230, ['zumbi ou não, ninguém sai daqui sem pagar o pastel.', 'eu já enfrentei fiscal da vigilância. isso aí é criança.'][(Math.random() * 2) | 0], 2200);
          S.kitZ = null; S.kitTimer = 8;
        } else if (S.kitZ.t > 3.2) { addInside(S.kitZ.tribe, 740); S.kitZ = null; S.kitTimer = 9; }
      }
    }
    // zumbis dentro andam pro meio
    for (const z of S.inside) {
      z.stun = Math.max(0, z.stun - dt);
      if (z.stun <= 0) z.x += Math.sign(480 - z.x) * 30 * dt;
    }
    if (S.inside.length >= 3) return fail();
    // música acaba
    if (S.music) { S.musicT -= dt; if (S.musicT <= 0) { S.music = null; stopJuke(); } }
    // apagão (luz cai em intervalos)
    if (h.apagao) {
      S.darkT -= dt;
      if (S.darkT <= 0) { S.dark = !S.dark; S.darkT = S.dark ? 5 : 8; }
    }
    if (S.t >= h.dur) endWave();
  }
  function pickTribe(forWindow = false) {
    const mix = H().mix || { comum: 1 };
    const pool = [];
    for (const [t, n] of Object.entries(mix)) if (t !== 'marquinho' && t !== 'juninho') for (let i = 0; i < n; i++) pool.push(t);
    if (!pool.length) pool.push('comum');
    return pool[(Math.random() * pool.length) | 0] || 'comum';
  }
  function addInside(tribe, x) {
    S.inside.push({ tribe, x, hp: 3, stun: 0.6 });
    onoma(x, FLOOR_Y - 120, 'NHAC!', C.mag);
    SFX.grrr();
  }
  function hitInside(z, dmg, stun = 1.2) {
    z.hp -= dmg;
    z.stun = stun;
    SFX.tum();
    if (z.hp <= 0) {
      onoma(z.x, FLOOR_Y - 140, 'KRAK!', C.yellow);
      S.inside = S.inside.filter((q) => q !== z);
    }
  }
  function useCalco() {
    if (S.banquinho <= 0 || S.phase !== 'wave') return;
    S.banquinho -= 1; S.calco = 6; SFX.tum(); onoma(DOOR.x + 90, DOOR.bottom - 30, 'TOC!', C.paper);
  }

  // ------------------------------------------------------------------ ARREMESSO (estilingue e clique-mira-clique)
  let aim = null; // { sx, sy, px, py, mode }
  function aimVelocity() {
    if (!aim) return { x: 0, y: 0 };
    if (aim.mode === 'drag') {
      const dx = aim.sx - aim.px; const dy = aim.sy - aim.py;
      const m = Math.min(1, Math.hypot(dx, dy) / 160);
      const a = Math.atan2(dy, dx);
      return { x: Math.cos(a) * m * 1100, y: Math.sin(a) * m * 1100 };
    }
    // mira de clique: arco baixo que cai exatamente no ponto clicado (balística com g = 900)
    const dx = aim.px - aim.sx; const dy = aim.py - aim.sy;
    const v = 820; const g = 900;
    const X = Math.abs(dx); const Y = -dy; // y pra cima
    const disc = v ** 4 - g * (g * X * X + 2 * Y * v * v);
    const ang = disc >= 0 ? Math.atan((v * v - Math.sqrt(disc)) / (g * Math.max(1, X))) : Math.PI / 4;
    return { x: Math.sign(dx || -1) * Math.cos(ang) * v, y: -Math.sin(ang) * v };
  }
  function throwNow() {
    if (!aim) return;
    const kind = S.sel;
    if (S.ammo[kind] <= 0) { aim = null; return; }
    S.ammo[kind] -= 1;
    const v = aimVelocity();
    S.proj.push({ kind, x: aim.sx, y: aim.sy, vx: v.x, vy: v.y, rot: 0, pierce: kind === 'taco' ? 2 : 1 });
    S.throws += 1;
    S.throwAt = performance.now();
    aim = null;
    if (Math.random() < 0.3) balloon(S.nx, FLOOR_Y - 150, 'TOMA!', 900);
    if (kind === 'garrafa') { setTimeout(() => alive && balloon(830, 230, 'GARRAFA É DINHEIRO, NONATO!', 1800), 300); S.garrafaPenalty = (S.garrafaPenalty || 0) + 1; }
  }
  function updateProjectiles(dt) {
    const gap = S.h * (DOOR.bottom - DOOR.top);
    for (const p of S.proj) {
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 10;
      // zumbis lá dentro
      for (const z of S.inside) {
        if (Math.abs(p.x - z.x) < 26 && p.y > FLOOR_Y - 110 && p.y < FLOOR_Y) {
          hitInside(z, p.kind === 'garrafa' ? 3 : p.kind === 'taco' ? 3 : 1, p.kind === 'pedra' ? 4 : 2);
          if (p.kind === 'garrafa') { SFX.vidro(); onoma(z.x, FLOOR_Y - 90, 'CRASH!', C.cyan); }
          p.pierce -= 1; if (p.pierce <= 0) { p.dead = true; break; }
        }
      }
      if (p.dead) continue;
      // porta: fresta entre 0,15 e 0,4 acerta em cheio quem empurra lá fora; fresta pequena = CLANG
      if (p.x < DOOR.x + DOOR.w && p.x > DOOR.x && p.vx < 0) {
        const panelBottom = DOOR.bottom - gap;
        if (p.y > panelBottom && p.y < DOOR.bottom && S.h >= 0.15) {
          const wide = S.h > 0.4;
          const mul = p.kind === 'coxinha' ? 0.45 : 0.2;
          S.outsideStun = wide ? 1.2 : p.kind === 'pedra' ? 4 : p.kind === 'coxinha' ? 2 : 3;
          S.outsideStunMul = mul;
          onoma(DOOR.x + 90, DOOR.bottom - 40, p.kind === 'garrafa' ? 'CRASH!' : 'TUM!', C.yellow);
          SFX.tum();
          if ((H()?.mix?.marquinho || 0) > 0) S.hitMarq = true;
          p.dead = true;
        } else if (p.y > DOOR.top && p.y < DOOR.bottom && p.x < DOOR.x + DOOR.w * 0.45) {
          onoma(DOOR.x + 110, p.y, 'CLANG!', C.paper);
          SFX.clang();
          p.vx = -p.vx * 0.3; p.x = DOOR.x + DOOR.w + 2;
        }
      }
      if (p.y > CH + 40 || p.x < -40 || p.x > CW + 40) p.dead = true;
    }
    S.proj = S.proj.filter((p) => !p.dead);
  }

  // ------------------------------------------------------------------ ENTRADA (mouse, teclado, toque)
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * CW, y: ((e.clientY - r.top) / r.height) * CH };
  };
  canvas.addEventListener('pointerdown', (e) => {
    audio();
    const p = toCanvas(e);
    if (S.phase === 'final') return finalClick(p);
    if (S.phase === 'backstage') return backstagePointerDown(p, e);
    if (S.phase !== 'wave') return;
    // clicar num zumbi lá dentro = taco
    for (const z of S.inside) if (Math.abs(p.x - z.x) < 26 && p.y > FLOOR_Y - 110 && p.y < FLOOR_Y) { hitInside(z, 1, 0.8); onoma(z.x, FLOOR_Y - 100, 'PAF!', C.paper); return; }
    // zumbi no basculante / cozinha com o Nonato lá: empurra de volta
    if (S.winZ && S.station === 1 && p.x > BASC.x - 10 && p.x < BASC.x + BASC.w + 10 && p.y < BASC.y + BASC.h + 20) { S.winZ = null; S.winTimer = 6; onoma(BASC.x + 50, BASC.y + 20, 'POW!'); SFX.tum(); return; }
    if (S.kitZ && S.station === 2 && p.x > KITCHEN.x && p.y < KITCHEN.y + KITCHEN.h + 20) { S.kitZ = null; S.kitTimer = 7; onoma(KITCHEN.x + 70, KITCHEN.y + 30, 'POW!'); SFX.tum(); return; }
    // estilingue: começa no Nonato
    if (Math.abs(p.x - S.nx) < 40 && p.y > FLOOR_Y - 130) {
      if (aim && aim.mode === 'click') { throwNow(); return; }
      aim = { sx: S.nx, sy: FLOOR_Y - 90, px: p.x, py: p.y, mode: 'drag', down: true };
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      return;
    }
    if (aim && aim.mode === 'click') { aim.px = p.x; aim.py = p.y; throwNow(); return; }
    // clique direto na porta = arremesso mirado ali (o Nonato tem que estar na porta)
    if (S.station === 0 && p.x > DOOR.x && p.x < DOOR.x + DOOR.w && p.y > DOOR.top && p.y < DOOR.bottom + 10) {
      aim = { sx: S.nx, sy: FLOOR_Y - 90, px: p.x, py: p.y, mode: 'click' };
      throwNow();
      return;
    }
    // clicar numa estação leva o Nonato até ela
    STATIONS.forEach((st, i) => { if (Math.abs(p.x - st.x) < 60 && p.y > FLOOR_Y - 140) goStation(i); });
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!aim) return;
    const p = toCanvas(e);
    aim.px = p.x; aim.py = p.y;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (S.phase === 'backstage') return backstagePointerUp();
    if (!aim || aim.mode !== 'drag') return;
    const p = toCanvas(e);
    if (Math.hypot(aim.sx - p.x, aim.sy - p.y) < 25) { aim.mode = 'click'; return; } // clique sem arrastar: vira mira
    throwNow();
  });
  canvas.addEventListener('pointermove', (e) => { if (S.phase === 'backstage') backstagePointerMove(toCanvas(e)); });
  function goStation(i) {
    if (i === 1 && !H()?.basculante && S.phase === 'wave') return;
    if (i === 2 && !H()?.kitchen && S.phase === 'wave') return;
    S.station = i;
  }
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); if (!e.repeat) { audio(); S.holding = true; } }
    if (S.phase !== 'wave' && S.phase !== 'final') return;
    if (k === 'a' || k === 'arrowleft') goStation(Math.max(0, S.station - 1));
    if (k === 'd' || k === 'arrowright') goStation(Math.min(2, S.station + 1));
    if (k === '1') S.sel = 'coxinha';
    if (k === '2') S.sel = 'pedra';
    if (k === '3') S.sel = 'garrafa';
    if (k === '4') S.sel = 'taco';
    if (k === 'c') useCalco();
  };
  const onKeyUp = (e) => { if (e.key === ' ') S.holding = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  const onBlur = () => { S.holding = false; };
  window.addEventListener('blur', onBlur);
  // botão SEGURAR na tela (celular e quem prefere mouse)
  const holdBtn = document.createElement('button');
  holdBtn.type = 'button';
  holdBtn.className = 'tc-hold';
  holdBtn.textContent = 'SEGURAR';
  $('tc-stage').appendChild(holdBtn);
  holdBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); audio(); S.holding = true; try { holdBtn.setPointerCapture(e.pointerId); } catch {} });
  holdBtn.addEventListener('pointerup', () => { S.holding = false; });
  holdBtn.addEventListener('pointercancel', () => { S.holding = false; });

  // ------------------------------------------------------------------ MODAL (capa, quadros, conversa, bastidor, carteirinha)
  function modal(html, cls = '') {
    const m = $('tc-modal');
    m.className = `tc-modal on ${cls}`;
    m.innerHTML = html;
    return m;
  }
  function closeModal() { const m = $('tc-modal'); m.className = 'tc-modal'; m.innerHTML = ''; }
  function panels(list, ms = 3200) {
    // a tela quebra em quadros de HQ (o mesmo canvas, recortes diferentes)
    return new Promise((resolve) => {
      const layer = $('tc-panels');
      layer.innerHTML = `<div class="tc-page">${list.map((p, i) => `<div class="tc-q q${i}" style="--d:${i * 0.18}s">${p.img || p.paint ? `<canvas width="960" height="540"></canvas>` : ''}<div class="tc-q-txt">${p.text}</div></div>`).join('')}</div>`;
      layer.classList.add('on');
      const withCanvas = list.filter((p) => p.img || p.paint);
      layer.querySelectorAll('canvas').forEach((cv, i) => {
        const p = withCanvas[i];
        const g = cv.getContext('2d');
        g.scale(2, 2);
        if (p.img === 'crop') g.drawImage(canvas, p.sx, p.sy, p.sw, p.sh, 0, 0, 480, 270);
        if (typeof p.paint === 'function') p.paint(g);
      });
      setTimeout(() => { layer.classList.remove('on'); layer.innerHTML = ''; resolve(); }, ms);
    });
  }

  function showCover() {
    S.phase = 'cover';
    modal(`
      <div class="tc-cover">
        <img class="tc-cover-photo" src="/story5/capa.webp" alt="TOCA...! Nº 13" />
        <div class="tc-cover-mast">TOCA...!</div>
        <div class="tc-cover-strip"><span>EDIÇÃO EXTRA</span><span>Nº 13</span><span>Cr$ 15,00</span></div>
        <div class="tc-cover-art"><div class="tc-cover-hands">🖐️🖐️🖐️🎤🖐️🖐️</div><div class="tc-cover-bar">SAIDEIRA</div></div>
        <div class="tc-cover-blurb">"ELES NÃO QUEREM SEU CÉREBRO. QUEREM UM PEDIDO!"</div>
        <button type="button" class="tc-btn" id="tc-open">ABRIR A REVISTINHA</button>
        <div class="tc-help">ESPAÇO (ou o botão SEGURAR) segura a porta · arraste a partir do Nonato pra arremessar (ou clique nele e depois no alvo) · A/D ou clique troca de entrada · C calça a porta com o banquinho · 1-4 munição</div>
      </div>`, 'cover');
    // a capa pintada substitui a capa montada no código (se a imagem não vier, fica a antiga)
    const photo = document.querySelector('.tc-cover-photo');
    const usePhoto = () => photo.closest('.tc-cover')?.classList.add('has-photo');
    if (photo.complete && photo.naturalWidth) usePhoto(); else { photo.onload = usePhoto; photo.onerror = () => photo.remove(); }
    $('tc-open').addEventListener('click', async () => {
      audio();
      closeModal();
      await panels([
        { text: 'SEXTA-FEIRA 13. VOZ E VIOLÃO. O JUNINHO TOCAVA A MESMA MÚSICA PELA QUARTA VEZ.', paint: (g) => paintPanel(g, 'violao') },
        { text: 'LÁ DO FUNDO, ALGUÉM LEVANTOU O COPO: "TOCAAA—"', paint: (g) => paintPanel(g, 'grito') },
        { text: 'KRAK. O CARA DO FUNDO ERA ZUMBI.', paint: (g) => paintPanel(g, 'krak') },
        { text: 'CLANG! O NONATO PUXOU A PORTA DE AÇO.', paint: (g) => paintPanel(g, 'clang') },
      ], 5200);
      if (!S.loggedEntry) {
        S.loggedEntry = true;
        logVoice(setOperatorRemark, 'story5_entrada', { priority: 'urgent' });
      }
      startHour(0);
    });
  }
  // o quadro pintado do GPT (paineis/*.webp); sem ele, o quadro desenhado no código
  const PANEL_FILE = { violao: 'violao', grito: 'tocaaa', krak: 'krak', clang: 'clang', gerador: 'gerador', coro: 'coro', ronco: 'ronco', amanhecer: 'amanhecer', joinha: 'joinha' };
  function paintPhoto(g, kind) {
    const im = IMG[`p_${PANEL_FILE[kind]}`];
    if (!im) return false;
    g.drawImage(im, 0, 0, 480, 270);
    return true;
  }
  function paintPanel(g, kind) {
    if (paintPhoto(g, kind)) return;
    if (kind === 'gerador') kind = 'clang';
    if (kind === 'coro') kind = 'grito';
    if (kind === 'ronco') kind = 'krak';
    g.fillStyle = kind === 'krak' ? C.mag : kind === 'clang' ? '#8a9aa2' : C.cyan;
    g.fillRect(0, 0, 480, 270);
    g.lineWidth = 6; g.strokeStyle = C.ink;
    g.fillStyle = C.ink;
    g.font = 'bold 70px Bangers, Impact, sans-serif';
    const words = { violao: '♪ ♪ ♪', grito: 'TOCAAA—', krak: 'KRAK!', clang: 'CLANG!' };
    g.fillStyle = C.yellow; g.strokeText(words[kind], 40, 170); g.fillText(words[kind], 40, 170);
  }

  function startHour(i) {
    S.hourIdx = i;
    const h = H();
    if (h.final) return startFinal();
    S.phase = 'wave';
    S.t = 0; S.h = 0; S.stamina = 1; S.inside = []; S.proj = []; S.winZ = null; S.kitZ = null;
    S.winTimer = 5; S.kitTimer = 7; S.openTime = 0; S.dark = false; S.darkT = 8; S.walletLow = 0;
    S.music = null; stopJuke();
    // consequências da conversa valem só pra esta hora
    S.filoUseless = S.filoUseless && S.filoUselessHour === i;
    if (h.jukebox && i === 2) { S.fichas = Math.max(S.fichas, 3); rec('a jukebox acendeu sozinha. tinha três fichas no tampo. cada um com sua música...'); }
    if (h.tutorial) {
      rec(FILO[0]);
      setTimeout(() => alive && balloon(830, 230, 'SEGURA NO ESPAÇO, NONATO! SOLTA UM POUCO QUE TU TÁ ROXO!', 3800), 1200);
    }
    if (h.marquinhoIntro) {
      setTimeout(() => { if (!alive) return; onoma(BASC.x + 40, BASC.y, 'CRÉÉÉC'); balloon(BASC.x + 20, BASC.y + 80, 'boa noite! tá aberto?', 2800); }, 1500);
    }
    if (h.apagao) {
      SFX.gerador();
      panels([{ text: 'NO QUINTAL, O GERADOR TOSSIU... E MORREU.', paint: (g) => paintPanel(g, 'gerador') }], 2600);
      rec('apagou. o isqueiro da tia cida e a lanterna do celular. só.');
    }
    if (h.coro) return coro();
  }
  async function coro() {
    S.phase = 'cutscene';
    await panels([
      { text: 'A HORDA INTEIRA PAROU.', img: 'crop', sx: 0, sy: 100, sw: 480, sh: 270 },
      { text: 'RESPIROU FUNDO...', img: 'crop', sx: 40, sy: 300, sw: 240, sh: 135 },
      { text: '"TOOOOOCAAAAA—"', paint: (g) => paintPanel(g, 'coro') },
      { text: '...E O RONCO COLETIVO CORTOU A PALAVRA.', paint: (g) => paintPanel(g, 'ronco') },
    ], 5600);
    setTimeout(() => alive && logVoice(setOperatorRemark, 'story5_coro', { priority: 'action', key: true }), 650);
    S.phase = 'wave';
  }
  function fail() {
    S.phase = 'cutscene';
    SFX.rasgo();
    stopJuke();
    const id = H().id;
    S.fails[id] = (S.fails[id] || 0) + 1;
    const m = modal(`
      <div class="tc-tear">
        <div class="tc-tear-l"></div><div class="tc-tear-r"></div>
        <div class="tc-tear-box">
          <h2>A PÁGINA RASGOU!</h2>
          <p>${S.inside.length >= 3 ? 'três zumbis dentro do Saideira.' : 'a porta ficou aberta tempo demais.'}</p>
          ${S.fails[id] >= 2 && !S.easy ? '<p class="tc-filo-offer">SEU FILÓ: "não tem vergonha em ler devagar, meu filho." <button type="button" class="tc-btn small" id="tc-easy">modo leitura (horda 25% mais fraca)</button></p>' : ''}
          <button type="button" class="tc-btn" id="tc-retry">LER A HORA DE NOVO</button>
        </div>
      </div>`, 'tear');
    m.querySelector('#tc-easy')?.addEventListener('click', (e) => { S.easy = true; e.target.textContent = 'modo leitura ligado'; e.target.disabled = true; });
    m.querySelector('#tc-retry').addEventListener('click', () => { closeModal(); startHour(S.hourIdx); });
  }
  function endWave() {
    stopJuke(); S.music = null; S.dark = false;
    S.phase = 'backstage';
    // consequências que valiam só pra hora que passou
    S.filoDose = false; S.marqCalm = false; S.marqFewer = false; S.juninhoMul = 1; S.juninhoExtra = 0; S.cidaOut = 0;
    S.hitMarqLast = S.hitMarq; S.hitMarq = false;
    S.bsT = 30; S.fichasFound = 0; S.sweepDist = 0; S.banquinho = 3; S.cidaPastelUsed = false;
    if (S.garrafaPenalty) { S.garrafaPenalty = 0; S.fryPenalty = true; }
    if (S.hourIdx === 2) rec('UMA HORA DEPOIS...');
    else if (S.hourIdx === 4 && S.wallet) rec('no breu, uma carteira de couro no balcão. o isqueiro da tia cida ainda tem gás.');
    else rec(FILO[Math.min(FILO.length - 1, 2 + S.hourIdx)]);
    openBackstage();
  }

  // ------------------------------------------------------------------ BASTIDOR (30s): varrer, fritar, conversar, espiar
  function openBackstage() {
    const next = HOURS[S.hourIdx + 1];
    const talkBtns = [
      ['cida', 'Tia Cida'],
      ['filo', 'Seu Filó'],
      ['juninho', 'Juninho (pela fresta)'],
      ...(S.hourIdx >= 1 ? [['marquinho', 'Marquinho (basculante)']] : []),
    ];
    const m = modal(`
      <div class="tc-bs">
        <div class="tc-bs-h">BASTIDOR — <span id="tc-bs-t">30</span>s até ${next?.label || 'o amanhecer'}</div>
        <div class="tc-bs-row">
          <button type="button" class="tc-btn small" data-bs="varrer">🧹 varrer</button>
          <button type="button" class="tc-btn small" data-bs="fritar">🍳 fritar coxinha</button>
          <button type="button" class="tc-btn small" data-bs="espiar">👀 espiar a fresta</button>
          ${S.wallet ? '<button type="button" class="tc-btn small" data-bs="carteira">🔥 acender o isqueiro na carteira</button>' : ''}
        </div>
        <div class="tc-bs-row talk">${talkBtns.map(([id, l]) => `<button type="button" class="tc-btn small ghost" data-talk="${id}">💬 ${l}</button>`).join('')}</div>
        <div class="tc-bs-area" id="tc-bs-area"><i>varrer: arraste no chão do bar. fritar: tire quando dourar.</i></div>
        <button type="button" class="tc-btn" id="tc-bs-go">PRÓXIMA HORA ▶</button>
      </div>`, 'backstage');
    m.querySelectorAll('[data-bs]').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.bs;
      if (a === 'varrer') {
        S.sweeping = true;
        m.classList.add('peek');
        $('tc-bs-area').innerHTML = '<i>arraste em círculos no chão do bar.</i> <button type="button" class="tc-btn small ghost" id="tc-stop-sweep">✋ parar</button>';
        $('tc-stop-sweep').addEventListener('click', () => { S.sweeping = false; m.classList.remove('peek'); $('tc-bs-area').innerHTML = `<i>${S.fichasFound ? `achou ${S.fichasFound} ficha${S.fichasFound > 1 ? 's' : ''} embaixo das mesas.` : 'só tampinha e guardanapo.'}</i>`; });
      }
      if (a === 'fritar') startFry();
      if (a === 'espiar') peek();
      if (a === 'carteira') openLighter(false);
    }));
    m.querySelectorAll('[data-talk]').forEach((b) => b.addEventListener('click', () => openTalk(b.dataset.talk)));
    m.querySelector('#tc-bs-go').addEventListener('click', () => leaveBackstage());
  }
  function leaveBackstage() {
    S.sweeping = false; S.fry = null;
    closeModal();
    startHour(S.hourIdx + 1);
  }
  function updateBackstage(dt) {
    if (!S.bsPaused) S.bsT -= dt;
    const el = $('tc-bs-t'); if (el) el.textContent = Math.max(0, Math.ceil(S.bsT));
    if (S.fry) {
      S.fry.p += dt / 5;
      const bar = $('tc-fry-bar');
      if (bar) { bar.style.setProperty('--p', Math.min(1, S.fry.p)); bar.dataset.c = S.fry.p < 0.55 ? 'crua' : S.fry.p < 0.82 ? 'dourada' : 'pedra'; }
      if (S.fry.p > 1.15) { S.fry = null; $('tc-bs-area').innerHTML = '<i>queimou até virar carvão. nem pedra serve.</i>'; }
    }
    if (S.bsT <= 0 && !S.bsPaused) leaveBackstage();
  }
  let sweepLast = null;
  function backstagePointerDown(p) { if (S.sweeping && p.y > FLOOR_Y - 20) sweepLast = p; }
  function backstagePointerMove(p) {
    if (!S.sweeping || !sweepLast) return;
    const d = Math.hypot(p.x - sweepLast.x, p.y - sweepLast.y);
    S.sweepDist += d; sweepLast = p;
    if (Math.random() < 0.15) SFX.vassoura();
    if (S.sweepDist > 700) {
      S.sweepDist = 0;
      onoma(p.x, p.y - 30, 'SHH-SHH', C.paper);
      if (S.fichasFound < 2 && Math.random() < 0.55) { S.fichasFound += 1; S.fichas += 1; SFX.ficha(); onoma(p.x, p.y - 60, 'FICHA!', C.yellow); }
    }
  }
  function backstagePointerUp() { sweepLast = null; }
  function startFry() {
    S.fry = { p: 0 };
    SFX.oleo();
    $('tc-bs-area').innerHTML = `<div class="tc-fry"><div class="tc-fry-bar" id="tc-fry-bar"></div><button type="button" class="tc-btn small" id="tc-fry-out">TIRAR</button></div>`;
    $('tc-fry-out').addEventListener('click', () => {
      if (!S.fry) return;
      const p = S.fry.p; S.fry = null;
      const bonus = S.cidaElogio ? 2 : 0; S.cidaElogio = false;
      const pen = S.fryPenalty ? 1 : 0; S.fryPenalty = false;
      let msg = '';
      if (p < 0.55) msg = 'crua. a tia cida olhou feio.';
      else if (p < 0.82) { S.ammo.coxinha += Math.max(1, 3 + bonus - pen); msg = `douradinha! +${Math.max(1, 3 + bonus - pen)} coxinhas.`; }
      else { S.ammo.pedra += 2; msg = 'passou do ponto... virou coxinha de pedra. +2 (e é melhor ainda).'; }
      $('tc-bs-area').innerHTML = `<i>${msg}</i>`;
    });
  }
  function peek() {
    const next = HOURS[S.hourIdx + 1];
    if (!next || next.final) { $('tc-bs-area').innerHTML = '<i>lá fora, o céu começa a clarear.</i>'; return; }
    const sil = Object.entries(next.mix).map(([t, n]) => `<span class="tc-sil t-${t}" title="${TRIBES[t].label}">${'▲'.repeat(Math.min(n, 4))}</span>`).join('');
    $('tc-bs-area').innerHTML = `<div class="tc-peek">pela fresta, silhuetas na rua: ${sil}</div>`;
  }

  // ---- conversa RPG (pausa o relógio do bastidor) ----
  const TALKS = {
    cida: {
      name: 'TIA CIDA',
      hello: 'fala logo que o óleo tá quente.',
      opts: [
        { l: 'Pedir um pastel', r: () => { if (S.cidaPastelUsed) return 'já comeu um, Nonato. vai virar o pastel.'; S.cidaPastelUsed = true; S.stamina = 1; S.pastel += 2; return 'cinco conto, Nonato. tu é o dono, mas paga. ...toma, que tu tá roxo.'; } },
        { l: 'Elogiar o pastel', r: () => { S.cidaElogio = true; return 'finalmente alguém com paladar nesse bar.'; } },
        { l: 'Pedir pra ela fugir pelos fundos', r: () => 'e deixar o óleo sozinho? nunca.' },
        { l: 'Reclamar do preço', r: () => { S.cidaOut = 20; return 'então frita tu.'; } },
        { l: 'Xingar', r: () => { S.cidaOut = 60; return '(a escumadeira batendo no balcão. ela não olha pra você.)'; } },
      ],
    },
    filo: {
      name: 'SEU FILÓ',
      hello: 'senta aí, meu filho. a noite é longa e o fiado é mais.',
      opts: [
        { l: 'Pedir conselho', r: () => { const f = FILO[S.filoIdx % FILO.length]; S.filoIdx += 1; return f; } },
        { l: 'Dar uma dose', r: () => { S.filoDose = true; return 'à saúde dos que já foram. ...deixa que o basculante é comigo.'; } },
        { l: 'Tirar a garrafa dele', r: () => { S.filoDose = false; S.filoUseless = true; S.filoUselessHour = S.hourIdx + 1; return 'sóbrio eu não seguro nem minha vida.'; } },
        { l: 'Xingar', r: () => 'xingamento é que nem buzina: alivia quem aperta e ninguém escuta.' },
      ],
    },
    juninho: {
      name: 'JUNINHO (pela fresta)',
      hello: 'aceita... pedido...?',
      opts: [
        { l: 'Perguntar se ele tá bem', r: () => 'música... de máquina... tirou... meu... emprego...' },
        { l: 'Pedir desculpa pela gorjeta de ontem', r: () => { S.juninhoMul = 0.5; return '...dois... reais...'; } },
        { l: 'Provocar ("tu tocava mal")', r: () => { S.juninhoExtra = 0.3; return '(ele bate na porta com o violão. BLONG.)'; } },
        { l: 'Xingar', r: () => '(ele senta encostado na porta e chora. ...quatro vezes... eu toquei quatro vezes...)' },
      ],
    },
    marquinho: {
      name: 'MARQUINHO (pelo basculante)',
      hello: 'toda sexta eu peço. toda sexta ninguém toca.',
      opts: [
        { l: 'Perguntar do ídolo', r: () => { S.dezMil = true; return 'o homem era tudo, Nonato. tudo. o homem nasceu faz dez mil anos, sabia? dez mil. eu tava lá. ...mentira, eu nasci em noventa e um.'; } },
        { l: 'Oferecer cerveja', r: () => { S.marqCalm = true; return '...gelada. ele também gostava de gelada. acho.'; } },
        { l: 'Cantar errado de propósito', r: () => { S.marqFewer = true; return '(o Nonato assobia qualquer coisa.) ...não é assim... não é assim que vai...'; } },
        { l: 'Provocar ("teu ídolo era chato")', r: () => { S.bascBroken = true; return 'fala mal dele de novo. FALA. (CRAQUE. a moldura do basculante voou.)'; } },
        { l: 'Xingar', r: () => 'pode xingar EU. ele não.' },
      ],
    },
  };
  function openTalk(who) {
    const T = TALKS[who];
    S.bsPaused = true;
    const back = $('tc-modal').innerHTML;
    if (who === 'marquinho' && S.hitMarqLast) {
      showTalk(T, 'cê me tacou coxinha, Nonato.', [], back);
      return;
    }
    showTalk(T, T.hello, T.opts, back);
  }
  function showTalk(T, line, opts, back) {
    const m = modal(`
      <div class="tc-talk">
        <div class="tc-talk-name">${T.name}</div>
        <div class="tc-talk-line">"${line}"</div>
        <div class="tc-talk-opts">${opts.map((o, i) => `<button type="button" class="tc-btn small ghost" data-o="${i}">${o.l}</button>`).join('')}<button type="button" class="tc-btn small" data-o="bye">voltar</button></div>
      </div>`, 'talk');
    m.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.o === 'bye') { S.bsPaused = false; openBackstage(); return; }
      const reply = opts[Number(b.dataset.o)].r();
      showTalk(T, reply, opts, back);
    }));
  }

  // ------------------------------------------------------------------ ISQUEIRO NA CARTEIRINHA (luz rasante lê o sulco sem tinta)
  function openLighter(infinite) {
    S.bsPaused = true;
    const m = modal(`
      <div class="tc-lighter">
        <div class="tc-talk-name">CARTEIRINHA DO FÃ-CLUBE — VERSO</div>
        <canvas id="tc-card" width="480" height="300"></canvas>
        <div class="tc-lighter-gas">gás: <b id="tc-gas">${infinite ? '∞' : Math.ceil(S.lighterGas)}</b> · segure o clique pra acender e passe a chama baixinho</div>
        <button type="button" class="tc-btn small" id="tc-lighter-close">guardar a carteira</button>
      </div>`, 'lighter');
    const cv = m.querySelector('#tc-card');
    const g = cv.getContext('2d');
    // mapa de altura: o texto escrito "sem tinta" (só o sulco) + borrão
    const hm = document.createElement('canvas'); hm.width = 480; hm.height = 300;
    const hg = hm.getContext('2d');
    hg.fillStyle = '#000'; hg.fillRect(0, 0, 480, 300);
    hg.fillStyle = '#fff'; hg.font = 'italic 34px "Comic Neue", cursive';
    hg.fillText('festa do aniversário dele:', 30, 80);
    hg.font = 'italic 46px "Comic Neue", cursive';
    hg.fillText('28 de junho', 60, 150);
    hg.fillText('Salvador / BA', 60, 210);
    hg.font = 'italic 28px "Comic Neue", cursive';
    hg.fillText('levar bolo', 250, 265);
    hg.filter = 'blur(1.4px)'; hg.drawImage(hm, 0, 0); hg.filter = 'none';
    const hd = hg.getImageData(0, 0, 480, 300).data;
    const height = new Float32Array(480 * 300);
    for (let i = 0; i < 480 * 300; i++) height[i] = hd[i * 4] / 255;
    // textura de fibra (ruído alto) pra luz chapada não mostrar nada
    const fiber = new Float32Array(480 * 300);
    for (let i = 0; i < fiber.length; i++) fiber[i] = Math.random() * 0.12;
    const out = g.createImageData(480, 300);
    let light = null;
    const textCells = new Set();
    for (let y = 0; y < 300; y += 6) for (let x = 0; x < 480; x += 6) if (height[y * 480 + x] > 0.3) textCells.add(`${(x / 30) | 0},${(y / 30) | 0}`);
    const lit = new Set();
    const paint = () => {
      const d = out.data;
      for (let y = 1; y < 299; y++) {
        for (let x = 1; x < 479; x++) {
          const i = y * 480 + x;
          let v = 18;
          if (light) {
            const dx = light.x - x; const dy = light.y - y;
            const dist = Math.hypot(dx, dy);
            if (dist < 110) {
              // normal do sulco: o texto é afundado (altura negativa)
              const nx = (height[i + 1] - height[i - 1]) * 2.2 + (fiber[i + 1] - fiber[i - 1]);
              const ny = (height[i + 480] - height[i - 480]) * 2.2 + (fiber[i + 480] - fiber[i - 480]);
              const lx = dx / (dist + 1); const ly = dy / (dist + 1);
              const shadeV = 0.55 + (nx * lx + ny * ly) * 1.6; // luz baixa e rasante
              const fall = 1 - dist / 110;
              v = 18 + Math.max(0, Math.min(1, shadeV)) * 230 * fall;
            }
          }
          d[i * 4] = v * 1.05; d[i * 4 + 1] = v * 0.86; d[i * 4 + 2] = v * 0.6; d[i * 4 + 3] = 255;
        }
      }
      g.putImageData(out, 0, 0);
      if (light) { g.fillStyle = 'rgba(242,138,46,0.9)'; g.beginPath(); g.ellipse(light.x, light.y - 8, 5, 10, 0, 0, Math.PI * 2); g.fill(); }
    };
    paint();
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 480, y: ((e.clientY - r.top) / r.height) * 300 }; };
    let on = false;
    cv.addEventListener('pointerdown', (e) => { if (!infinite && S.lighterGas <= 0) return; on = true; light = pos(e); SFX.isqueiro(); try { cv.setPointerCapture(e.pointerId); } catch {} paint(); });
    cv.addEventListener('pointermove', (e) => {
      if (!on) return;
      light = pos(e);
      const cell = `${(light.x / 30) | 0},${(light.y / 30) | 0}`;
      for (const c of textCells) { const [cx, cy] = c.split(',').map(Number); if (Math.hypot(cx * 30 + 15 - light.x, cy * 30 + 15 - light.y) < 70) lit.add(c); }
      if (!S.carteirinha && lit.size >= textCells.size * 0.7) {
        S.carteirinha = true;
        onoma(240, 40, '!', C.yellow);
      }
      void cell;
      paint();
    });
    const off = () => { on = false; light = null; paint(); };
    cv.addEventListener('pointerup', off);
    cv.addEventListener('pointercancel', off);
    const gasTimer = setInterval(() => {
      if (!alive || !document.getElementById('tc-card')) { clearInterval(gasTimer); return; }
      if (on && !infinite) { S.lighterGas = Math.max(0, S.lighterGas - 0.1); $('tc-gas').textContent = Math.ceil(S.lighterGas); if (S.lighterGas <= 0) off(); }
    }, 100);
    m.querySelector('#tc-lighter-close').addEventListener('click', () => {
      clearInterval(gasTimer);
      S.bsPaused = false;
      if (S.phase === 'backstage') openBackstage(); else closeModal();
    });
  }

  // ------------------------------------------------------------------ FINAL (5h): soltar a porta e entregar o microfone
  function startFinal() {
    S.phase = 'final';
    S.final = true;
    S.t = 0; S.finalT = 0; S.h = Math.min(S.h, 0.05); S.inside = []; S.winZ = null; S.kitZ = null; S.dark = false;
    stopJuke();
    rec('E ENTÃO, SILÊNCIO.');
    balloon(DOOR.x + 60, DOOR.top + 40, '...', 2000);
  }
  function updateFinal(dt) {
    S.t += dt; S.finalT += dt;
    S.sunrise = Math.min(1, S.sunrise + dt * 0.05);
    const holdingNow = S.holding && S.station === 0;
    if (holdingNow) S.stamina = Math.max(0, S.stamina - dt / 8); else S.stamina = Math.min(1, S.stamina + dt / 4);
    // sem segurar, a porta sobe um palmo e aparece a mão aberta do Marquinho, pedindo
    if (!holdingNow && S.h < 0.3) S.h = Math.min(0.3, S.h + dt * 0.08);
    if (holdingNow) S.h = Math.max(0, S.h - dt * 0.1);
    if (holdingNow && S.finalT > 20 && !S.filoHint) { S.filoHint = true; rec('solta, Nonato. ninguém aguenta segurar pra sempre.'); }
    if (S.finalT > 40 && S.h < 0.3) S.h = Math.min(0.3, S.h + dt * 0.1);
  }
  function finalClick(p) {
    if (S.marqSang) return;
    // pegar o microfone
    if (!S.micHeld && Math.hypot(p.x - MIC.x, p.y - MIC.y) < 40) { S.micHeld = true; SFX.pop(); balloon(MIC.x, MIC.y - 40, '(o fio do microfone ainda dá até a porta)', 2400); return; }
    // entregar na mão que aparece embaixo da porta
    if (S.micHeld && S.h >= 0.2 && p.x < DOOR.x + DOOR.w + 30 && p.y > DOOR.bottom - S.h * (DOOR.bottom - DOOR.top) - 20) {
      S.marqSang = true;
      endingSequence();
    }
  }
  async function endingSequence() {
    balloon(DOOR.x + 80, DOOR.top + 40, 'eu não quero entrar pra morder, Nonato. eu quero entrar pra pedir.', 3600);
    await new Promise((r) => setTimeout(r, 3600));
    marquinhoCanta();
    rec('ele fechou os olhos e cantarolou. sem letra. lá fora, a horda fez coro baixinho.');
    await new Promise((r) => setTimeout(r, 4200));
    if (!S.wallet) {
      S.wallet = true;
      balloon(DOOR.x + 80, DOOR.top + 40, 'guarda pra mim. eu volto sexta que vem.', 3000);
      rec('ele empurrou uma carteira de couro pela fresta. plastificada. gasta.');
      await new Promise((r) => setTimeout(r, 3000));
    }
    await panels([
      { text: 'NO NASCER DO SOL, FORAM EMBORA EM FILA. CALMOS.', paint: (g) => { if (paintPhoto(g, 'amanhecer')) return; g.fillStyle = C.yellow; g.fillRect(0, 0, 480, 270); for (let i = 0; i < 9; i++) { g.fillStyle = C.ink; g.fillRect(40 + i * 46, 170 - i * 6, 18, 50 - i * 3); } } },
      { text: 'O JUNINHO, POR ÚLTIMO, OLHOU PRA TRÁS E FEZ JOINHA.', paint: (g) => { if (paintPhoto(g, 'joinha')) return; g.fillStyle = C.cyan; g.fillRect(0, 0, 480, 270); g.font = 'bold 120px sans-serif'; g.fillText('👍', 170, 190); } },
    ], 4800);
    S.phase = 'end';
    const m = modal(`
      <div class="tc-cover end">
        <div class="tc-cover-mast small">CONTINUA...</div>
        <p class="tc-end-txt">Nonato, Tia Cida e Seu Filó, sentados no meio-fio da Rua Treze. O sol já tinha nascido pra todo mundo. Até pra quem já morreu.</p>
        <p class="tc-end-txt small">...NA PRÓXIMA SEXTA.</p>
        <p class="tc-end-txt small">${S.carteirinha ? 'a carteirinha tá no bolso do avental.' : 'no bolso do avental, a carteira do Marquinho. o verso parece em branco... mas não é.'}</p>
        <div class="tc-end-row">
          ${S.wallet ? '<button type="button" class="tc-btn small ghost" id="tc-end-card">🔥 acender o isqueiro na carteira</button>' : ''}
          <button type="button" class="tc-btn" id="tc-end-book">📕 FECHAR O GIBI</button>
        </div>
      </div>`, 'cover');
    m.querySelector('#tc-end-card')?.addEventListener('click', () => openLighter(true));
    m.querySelector('#tc-end-book').addEventListener('click', async () => { dispose(); await finishStory(); });
    setTimeout(() => alive && logVoice(setOperatorRemark, 'story5_fim', { priority: 'action', key: true }), 2000);
  }

  // ------------------------------------------------------------------ LAÇO
  let last = performance.now();
  function frame(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (S.phase === 'wave') { updateWave(dt); updateProjectiles(dt); }
    else if (S.phase === 'backstage') updateBackstage(dt);
    else if (S.phase === 'final') updateFinal(dt);
    // o Nonato anda até a estação escolhida
    S.nx += (STATIONS[S.station].x - S.nx) * Math.min(1, dt * 8);
    draw();
    renderHud();
    requestAnimationFrame(frame);
  }
  function dispose() {
    alive = false;
    stopJuke();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    try { actx?.close(); } catch {}
  }
  $('tc-back').addEventListener('click', () => { dispose(); returnToCave(caveState); });

  if (import.meta.env.DEV) {
    window.__s5 = {
      S,
      goto(i) { closeModal(); $('tc-panels').innerHTML = ''; startHour(i); },
      backstage() { endWave(); },
      final() { closeModal(); startFinal(); },
      step(sec, hold = false) { S.holding = hold; const n = Math.round(sec * 60); for (let i = 0; i < n; i++) { if (S.phase === 'wave') { updateWave(1 / 60); updateProjectiles(1 / 60); } else if (S.phase === 'final') updateFinal(1 / 60); else if (S.phase === 'backstage') updateBackstage(1 / 60); } },
      lighter: () => openLighter(true),
      draw: () => { draw(); renderHud(); },
    };
  }

  showCover();
  requestAnimationFrame(frame);
}
