// ============================================================================
// LIVRO III — HOTEL SERRA GELADA (terror de PlayStation 1 com câmera fixa) · resposta 237
// Verbo: OUVIR. Hotel de serra fechado no inverno, um caseiro, uma motoquinha que anda sozinha,
// máquinas de escrever que salvam o jogo (e alimentam o hotel), o caseiro anterior congelado na
// câmara fria, um labirinto de cerca viva e uma foto de 1958.
// Enigma: o espelho do 2º andar mostra (só no pisca da luz) uma plaquinha que a porta não tem: 217
// ao contrário. As folhas datilografadas erram uma letra cada: T-I-M-B-E-R-L-I-N-E. O hotel do filme
// pediu pra trocar o 217 do livro; o filme usou o 237. Nada disso é dito no jogo.
// ============================================================================
import './story3_serragelada.css';
import {
  RW, RH, buildTextures, texFromCanvas, createScene, bakeLighting, lightAt, makeCamera, project, screenToFloor,
  createTarget, clearTarget, copyTarget, renderScene, present, buildActor, addQuad,
} from './serragelada/ps1.js';
import { ROOMS, MAZE, roomPath, exitTo, rectCenter } from './serragelada/rooms.js';
import { logVoice } from './logVoice.js';

const FRASE = 'muito trabalho e nenhuma folga deixa o caseiro um bobo';
const ERROS = [
  'muito trabalho e nenhuma folta deixa o caseiro um bobo',
  'muito trabalho e nenhima folga deixa o caseiro um bobo',
  'muito trabalho e nemhuma folga deixa o caseiro um bobo',
  'muito trabalbo e nenhuma folga deixa o caseiro um bobo',
  'muito teabalho e nenhuma folga deixa o caseiro um bobo',
  'muito trabalho e nenhuma folga drixa o caseiro um bobo',
  'muito trabalho e nenhuma folga deixa o caseiro um bolo',
  'muiti trabalho e nenhuma folga deixa o caseiro um bobo',
  'muito tranalho e nenhuma folga deixa o caseiro um bobo',
  'muito trabalho e nenhuma folga deixa o caeeiro um bobo',
];
const FOG = { color: [7, 9, 13], near: 7, far: 24 };
// pátio de entrada do labirinto (desenho só, fora do mapa): beco, cerca baixa e faixa de pedra
const DEMO = [
  '#####################',
  '###......############',
  '######h##############',
  '#===================#',
];
const MOTO_ROUTE = ['lobby', 'salao', 'bingo', 'salao', 'cozinha', 'porao', 'lobby', 'corredor', 'lobby', 'bar'];
const GRAD_ROUTE = ['cozinha', 'salao', 'lobby', 'corredor', 'lobby', 'bar', 'lobby', 'porao'];
const PHONE_ROOMS = { lobby: 'RECEPÇÃO', bar: 'BAR', corredor: '2º ANDAR', cozinha: 'COZINHA', porao: 'PORÃO' };

export function runStory3SerraGelada({ app, setOperatorRemark, resetIdleChillTimer, finishStory, returnToCave, caveState, registerCleanup  }) {
  registerCleanup?.(() => { persist(); dispose(); });
  document.body.className = 'story-mode-3sg';
  document.title = 'naoclique // hotel serra gelada';
  if (resetIdleChillTimer) resetIdleChillTimer();
  if (!document.getElementById('sg-font')) {
    const lk = document.createElement('link');
    lk.id = 'sg-font';
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Special+Elite&family=Alfa+Slab+One&family=Anton&family=Mrs+Saint+Delafield&display=swap';
    document.head.appendChild(lk);
  }

  app.innerHTML = `
    <div class="sg-shell">
      <div class="operator-feed story-main-log sg-fadeable" id="sg-logfeed">
        <span class="operator-tag">log</span>
        <span id="operator-msg"></span>
      </div>
      <div class="sg-main">
        <div class="sg-wrap" id="sg-wrap">
          <div class="sg-screen" id="sg-screen">
            <canvas id="sg-canvas" width="${RW}" height="${RH}"></canvas>
            <canvas id="sg-over"></canvas>
            <div class="sg-hudbar sg-fadeable" id="sg-hudbar">
              <button type="button" class="sg-menu-btn" id="sg-back">◂ CAVERNA</button>
              <div class="sg-fear" id="sg-fear" data-lvl="0"><span class="sg-fear-heart">♥</span><span class="sg-fear-txt" id="sg-fear-txt">calmo</span><i><b id="sg-fear-bar"></b></i></div>
              <div class="sg-hud"><span id="sg-fitas">FITAS 0</span><span id="sg-folhas">FOLHAS —</span><button type="button" class="sg-menu-btn" id="sg-pasta-btn">PASTA <small>Tab</small></button></div>
            </div>
            <div class="sg-caption" id="sg-caption"></div>
            <div class="sg-fade" id="sg-fade"></div>
            <div class="sg-intro" id="sg-intro"></div>
            <div class="sg-modal" id="sg-modal"></div>
            <div class="sg-touch" id="sg-touch">
              <button type="button" class="sg-tb" id="sg-t-use">✋</button>
              <button type="button" class="sg-tb" id="sg-t-run">CORRER</button>
              <button type="button" class="sg-tb maze" id="sg-t-back">DE COSTAS</button>
              <button type="button" class="sg-tb maze" id="sg-t-jump">PULAR</button>
            </div>
          </div>
        </div>
        <div class="sg-switch sg-fadeable" id="sg-switch">
          <div class="sg-switch-head">
            <div class="sg-iolanda-photo" id="sg-iolanda-photo"><span>IOLANDA</span></div>
            <div class="sg-switch-title">CENTRAL DE CAXIAS<small>mesa telefônica · 1958</small></div>
          </div>
          <div class="sg-pins" id="sg-pins">${Object.entries(PHONE_ROOMS).map(([k, l]) => `<div class="sg-pin" data-ramal="${k}"><i></i><span>${l}</span></div>`).join('')}</div>
          <div class="sg-line" id="sg-line"><span id="sg-line-txt">— linha livre —</span></div>
          <div class="sg-phone-opts" id="sg-phone-opts"></div>
        </div>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);
  // a tela fica sempre no meio da página; a mesa telefônica vai pro espaço livre da direita se couber, senão desce
  const mainEl = app.querySelector('.sg-main');
  const layoutSwitch = () => {
    const w = mainEl.clientWidth; const h = mainEl.clientHeight;
    const screenFull = Math.min(w, h * 4 / 3);
    const gap = (w - screenFull) / 2;
    const side = gap >= 170;
    mainEl.classList.toggle('side', side);
    if (side) {
      const sw = Math.min(300, gap - 18);
      mainEl.classList.toggle('narrow', sw < 210);
      mainEl.style.setProperty('--sg-sw-w', `${sw}px`);
      mainEl.style.setProperty('--sg-sw-right', `${Math.max(0, (gap - sw) / 2 - 4)}px`);
    }
    const scr = app.querySelector('.sg-screen');
    if (scr) mainEl.style.setProperty('--sg-screen-w', `${scr.offsetWidth}px`);
  };
  const ro = new ResizeObserver(() => layoutSwitch());
  ro.observe(mainEl);
  ro.observe(app.querySelector('.sg-screen'));
  requestAnimationFrame(layoutSwitch);
  const canvas = $('sg-canvas');
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(RW, RH);
  const over = $('sg-over');
  const octx = over.getContext('2d');
  let alive = true;

  // ------------------------------------------------------------------ TEXTURAS (+ a foto de 1958, feita no código)
  const T = buildTextures();
  const solid = (r, g, b) => ({ w: 2, h: 2, data: new Uint8ClampedArray([r, g, b, 255, r, g, b, 255, r, g, b, 255, r, g, b, 255]) });
  const C = {
    casaco: solid(104, 66, 40), calca: solid(52, 44, 40), pele: solid(206, 160, 126), gorro: solid(120, 124, 128),
    macacao: solid(70, 84, 100), branco: solid(220, 216, 204), preto: solid(24, 22, 24), cabeloBranco: solid(200, 200, 196),
    trico: solid(186, 160, 120), saia: solid(90, 84, 92), vermelho: solid(190, 30, 30), amarelo: solid(230, 190, 40),
    lamina: solid(170, 176, 184), cabo: solid(110, 74, 40), sombra: solid(0, 0, 0),
    vestidoAzul: solid(150, 180, 210), cabeloCast: solid(110, 70, 40),
  };
  // imagens do dono (opcionais): foto de 1958 com/sem o caseiro, retrato da Iolanda, texturas 64x64
  const EXT = {};
  const loadImg = (key, src, onload) => { const im = new Image(); im.onload = () => { EXT[key] = im; if (onload) onload(im); }; im.src = src; };
  loadImg('foto_sem', '/story3/foto_sem.png', () => { T.foto = texFromCanvas(drawPhoto(false)); bgCache?.clear(); });
  loadImg('foto_com', '/story3/foto_com.png');
  loadImg('iolanda', '/story3/iolanda.png', (im) => { const el = document.getElementById('sg-iolanda-photo'); if (el) { el.style.backgroundImage = `url(${im.src})`; el.querySelector('span')?.remove(); } });
  ['taco', 'carpete', 'papel', 'lambri', 'madeira', 'reboco', 'teto', 'azulejoVerde', 'azulejoBranco', 'ladrilho', 'pedra', 'porta', 'portaFria', 'caldeira', 'chaves', 'bingo', 'cortina', 'veludo'].forEach((n) => {
    loadImg(`tex_${n}`, `/story3/tex/${n}.png`, (im) => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 64, 64);
      T[n] = texFromCanvas(c); bgCache?.clear();
    });
  });
  function drawPhoto(withZe) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 64;
    const g = cv.getContext('2d');
    const ext = EXT[withZe ? 'foto_com' : 'foto_sem'];
    if (ext) { cv.width = 256; cv.height = 128; g.fillStyle = '#e8e2d2'; g.fillRect(0, 0, 256, 128); g.drawImage(ext, 6, 6, 244, 104); g.fillStyle = '#2a2620'; g.font = '10px serif'; g.fillText('Baile de Inverno — 31.12.1958', 60, 122); return cv; }
    g.fillStyle = '#e8e2d2'; g.fillRect(0, 0, 128, 64);
    g.fillStyle = '#3a3630'; g.fillRect(4, 4, 120, 48);
    // 3 fileiras de gente de festa
    const person = (x, y, s, shade, hat) => {
      g.fillStyle = shade; g.beginPath(); g.moveTo(x - 5 * s, y + 14 * s); g.lineTo(x - 4 * s, y + 4 * s); g.lineTo(x + 4 * s, y + 4 * s); g.lineTo(x + 5 * s, y + 14 * s); g.fill();
      g.fillStyle = '#b8b0a0'; g.beginPath(); g.arc(x, y, 3.2 * s, 0, Math.PI * 2); g.fill();
      if (hat) { g.fillStyle = '#5a5a5a'; g.fillRect(x - 3.4 * s, y - 4 * s, 6.8 * s, 3 * s); }
      g.fillStyle = '#ddd'; g.fillRect(x - 0.6 * s, y + 5 * s, 1.2 * s, 4 * s);
    };
    for (let i = 0; i < 11; i++) person(12 + i * 10.4, 12, 0.8, '#1e1c1a', false);
    for (let i = 0; i < 10; i++) person(16 + i * 10.6, 22, 0.9, '#262320', false);
    for (let i = 0; i < 9; i++) {
      if (i === 4 && !withZe) continue;
      person(18 + i * 11.4, 34, 1.0, i === 4 ? '#3a2e24' : '#2a2724', i === 4 && withZe);
    }
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (let k = 0; k < 400; k++) g.fillRect((k * 37) % 128, (k * 53) % 52, 1, 1);
    g.fillStyle = '#2a2620'; g.font = '6px serif'; g.fillText('Baile de Inverno — 31.12.1958', 22, 60);
    return cv;
  }
  T.foto = texFromCanvas(drawPhoto(false));

  // ------------------------------------------------------------------ ÁUDIO
  let actx = null; let master = null; let musicGain = null; let windGain = null;
  function audio() {
    if (actx) { if (actx.state === 'suspended') actx.resume(); return actx; }
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    master = actx.createGain(); master.gain.value = 0.85; master.connect(actx.destination);
    // vento lá fora (sempre)
    const b = actx.createBuffer(1, actx.sampleRate * 3, actx.sampleRate);
    const d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { last = last * 0.985 + (Math.random() * 2 - 1) * 0.015; d[i] = last * 6; }
    const src = actx.createBufferSource(); src.buffer = b; src.loop = true;
    const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
    windGain = actx.createGain(); windGain.gain.value = 0.18;
    src.connect(f); f.connect(windGain); windGain.connect(master); src.start();
    musicGain = actx.createGain(); musicGain.gain.value = 0;
    const vit = actx.createBiquadFilter(); vit.type = 'bandpass'; vit.frequency.value = 1300; vit.Q.value = 0.6;
    musicGain.connect(vit); vit.connect(master);
    return actx;
  }
  function tone(f0, f1, dur, { type = 'sine', vol = 0.2, t = 0, pan = 0, bus } = {}) {
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + t;
    const o = c.createOscillator(); const g = c.createGain(); const p = c.createStereoPanner();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    p.pan.value = Math.max(-1, Math.min(1, pan));
    o.connect(g); g.connect(p); p.connect(bus || master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, { f = 1200, type = 'lowpass', vol = 0.2, t = 0, q = 0.7, pan = 0, bus } = {}) {
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + t;
    const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(); s.buffer = b;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = c.createGain(); g.gain.value = vol; const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
    s.connect(fl); fl.connect(g); g.connect(p); p.connect(bus || master); s.start(t0);
  }
  const SFX = {
    tecla: () => { noise(0.03, { f: 3000, type: 'bandpass', vol: 0.25, q: 3 }); tone(180, 90, 0.04, { type: 'square', vol: 0.05 }); },
    sino: () => tone(2400, 2400, 0.6, { type: 'sine', vol: 0.12 }),
    folha: () => noise(0.35, { f: 2500, type: 'bandpass', vol: 0.15, q: 1.5 }),
    telefone: (v = 1) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) tone(i % 2 ? 940 : 760, i % 2 ? 940 : 760, 0.04, { type: 'square', vol: 0.05 * v, t: k * 0.6 + i * 0.035 }); },
    porta: () => { tone(120, 70, 0.3, { type: 'sawtooth', vol: 0.06 }); noise(0.15, { f: 500, vol: 0.12, t: 0.2 }); },
    trancada: () => { noise(0.08, { f: 900, vol: 0.2 }); noise(0.08, { f: 700, vol: 0.18, t: 0.12 }); },
    buzina: (pan) => { tone(520, 470, 0.22, { type: 'sawtooth', vol: 0.14, pan }); tone(520, 470, 0.22, { type: 'sawtooth', vol: 0.14, t: 0.3, pan }); },
    rodaTaco: (vol, pan) => noise(0.03, { f: 1800, type: 'bandpass', vol: vol * 0.5, q: 4, pan }),
    rodaLadrilho: (vol, pan) => noise(0.09, { f: 4500, type: 'highpass', vol: vol * 0.25, pan }),
    passoPesado: (vol, pan) => { tone(80, 50, 0.12, { vol: vol * 0.5, pan }); noise(0.08, { f: 400, vol: vol * 0.25, pan }); },
    arrasto: (vol, pan) => noise(0.4, { f: 2200, type: 'bandpass', vol: vol * 0.08, q: 6, pan }),
    passo: () => noise(0.05, { f: 700, vol: 0.05 }),
    passoNeve: () => noise(0.08, { f: 1400, type: 'bandpass', vol: 0.08, q: 0.8 }),
    estalo: () => tone(1800, 1200, 0.05, { type: 'triangle', vol: 0.08 }),
    pego: () => { noise(2.2, { f: 6000, type: 'highpass', vol: 0.3 }); tone(60, 30, 2, { type: 'sawtooth', vol: 0.15 }); },
    chiado: () => noise(0.25, { f: 1800, type: 'bandpass', vol: 0.05, q: 0.7 }),
    vigia: () => tone(300, 200, 0.6, { type: 'sine', vol: 0.05 }),
    camara: () => { noise(1.2, { f: 300, vol: 0.3 }); tone(90, 40, 1.4, { type: 'sawtooth', vol: 0.12 }); },
  };
  // valsa original da vitrola (3/4)
  let waltzT = null;
  function startWaltz() {
    const c = audio(); if (!c || waltzT) return;
    const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const prog = [[50, 62, 66, 69], [45, 61, 64, 67], [47, 62, 66, 71], [43, 59, 62, 67]];
    const mel = [74, 0, 73, 71, 0, 69, 67, 0, 69, 71, 73, 74];
    let beat = 0; let next = c.currentTime + 0.1; const bt = 0.42;
    const tick = () => {
      if (!alive) return;
      while (next < c.currentTime + 0.3) {
        const bar = Math.floor(beat / 3) % 4; const b3 = beat % 3; const ch = prog[bar]; const dt = next - c.currentTime;
        if (b3 === 0) tone(midi(ch[0]), midi(ch[0]), 0.38, { type: 'triangle', vol: 0.2, t: dt, bus: musicGain });
        else for (const n of ch.slice(1)) tone(midi(n), midi(n), 0.2, { type: 'triangle', vol: 0.05, t: dt, bus: musicGain });
        const m = mel[beat % 12]; if (m) tone(midi(m), midi(m), 0.36, { type: 'sine', vol: 0.09, t: dt, bus: musicGain });
        next += bt; beat += 1;
      }
      waltzT = setTimeout(tick, 80);
    };
    tick();
  }

  // ------------------------------------------------------------------ ESTADO
  const G = {
    mode: 'intro',
    room: 'lobby', camIdx: 0, px: 6.2, pz: 6.6, yaw: Math.PI, phase: 0, moving: false, running: false,
    hidden: null,
    flags: {},
    fitas: 0, saves: 0,
    folhas: [], // { n, err } impressas (01..05 vêm na pasta)
    taken: new Set(),
    time: 0,
    flick: 0, flickDark: false, flickNext: 0,
    mirrorSeen: 0,
    moto: null,
    grad: null,
    lastSave: null,
    captionT: 0,
    calls: new Set(),
    lineMuteUntil: 0,
    maze: null,
    bathroomLockUntil: 0,
    corridorFirst: 0,
  };
  const R = () => ROOMS[G.room];
  const awake = () => G.grad && G.grad.state !== 'dormindo';

  // ------------------------------------------------------------------ FUNDO PRÉ-RENDERIZADO (aceso / apagado por câmera)
  const bgCache = new Map();
  function camsOf(id) { const r = ROOMS[id]; return r.cams || [{ region: [0, 0, r.w, r.d], ...r.cam }]; }
  function roomLights(id, dark) {
    const r = ROOMS[id];
    let L = [...r.lights, ...(G.flags.baile && r.litLights ? r.litLights : [])];
    if (dark) L = L.map((l) => (l.flick ? { ...l, off: true } : l));
    return { L, amb: dark ? r.ambient.map((x) => x * 0.35) : r.ambient };
  }
  function getBg(id, camIdx) {
    const key = `${id}|${camIdx}|${G.flags.baile ? 1 : 0}`;
    if (bgCache.has(key)) return bgCache.get(key);
    const r = ROOMS[id]; const c = camsOf(id)[camIdx];
    const S = createScene(); r.build(S, T, r, G.flags);
    const cam = makeCamera(c.pos, c.look, c.fov);
    const out = { cam };
    for (const dark of [false, true]) {
      const { L, amb } = roomLights(id, dark);
      bakeLighting(S, L, amb);
      const tg = createTarget(); clearTarget(tg, FOG.color);
      renderScene(tg, S, cam, { fog: FOG });
      out[dark ? 'dark' : 'lit'] = tg;
    }
    bgCache.set(key, out);
    return out;
  }
  function pickCam() {
    const cams = camsOf(G.room);
    for (let i = 0; i < cams.length; i++) { const g = cams[i].region; if (G.px >= g[0] && G.px <= g[2] && G.pz >= g[1] && G.pz <= g[3]) return i; }
    return 0;
  }
  const frame = createTarget();

  // ------------------------------------------------------------------ BONECOS (coxa e canela separadas: o joelho dobra no passo)
  function human(t, extra = []) {
    const L = (x0, x1) => x0; void L;
    const leg = (s) => {
      const x0 = s < 0 ? -0.165 : 0.035; const x1 = s < 0 ? -0.035 : 0.165;
      const hip = [[s < 0 ? 'legL' : 'legR', [0, 0.86, 0]]];
      const knee = [[s < 0 ? 'kneeL' : 'kneeR', [0, 0.47, 0]], ...hip];
      return [
        { box: [[x0, 0.45, -0.085], [x1, 0.9, 0.085]], rots: hip, tex: t.leg },
        { box: [[x0 + 0.005, 0.06, -0.08], [x1 - 0.005, 0.48, 0.08]], rots: knee, tex: t.leg },
        { box: [[x0 - 0.005, 0, -0.09], [x1 + 0.005, 0.07, 0.17]], rots: knee, tex: t.shoe || C.preto },
      ];
    };
    const arm = (s) => {
      const xa = s < 0 ? -0.33 : 0.23; const xb = s < 0 ? -0.23 : 0.33;
      const sh = [[s < 0 ? 'armL' : 'armR', [0, 1.38, 0]]];
      const el = [[s < 0 ? 'elbowL' : 'elbowR', [0, 1.13, 0]], ...sh];
      return [
        { box: [[xa, 1.12, -0.07], [xb, 1.42, 0.07]], rots: sh, tex: t.arm, upper: true },
        { box: [[xa + 0.005, 0.86, -0.065], [xb - 0.005, 1.14, 0.065]], rots: el, tex: t.arm, upper: true },
        { box: [[xa + 0.01, 0.78, -0.05], [xb - 0.01, 0.87, 0.05]], rots: el, tex: t.hand || C.pele, upper: true },
      ];
    };
    return [
      ...leg(-1), ...leg(1),
      { box: [[-0.19, 0.8, -0.12], [0.19, 0.93, 0.12]], tex: t.leg },
      { box: [[-0.23, 0.9, -0.14], [0.23, 1.44, 0.14]], tex: t.torso, upper: true },
      ...arm(-1), ...arm(1),
      { box: [[-0.12, 1.44, -0.12], [0.12, 1.68, 0.12]], tex: C.pele, upper: true },
      { box: [[-0.075, 1.555, 0.12], [-0.035, 1.585, 0.126]], tex: C.preto, upper: true },
      { box: [[0.035, 1.555, 0.12], [0.075, 1.585, 0.126]], tex: C.preto, upper: true },
      ...(t.hat ? [{ box: [[-0.13, 1.6, -0.13], [0.13, t.hatTop || 1.78, 0.13]], tex: t.hat, upper: true }] : []),
      ...extra.map((e) => ({ upper: true, ...e })),
    ];
  }
  const ZE = human({ leg: C.calca, torso: C.casaco, arm: C.casaco, hat: C.gorro }, [
    { box: [[-0.24, 1.36, -0.15], [0.24, 1.46, 0.15]], tex: C.gorro }, // cachecol
  ]);
  const elR = [['elbowR', [0, 1.13, 0]], ['armR', [0, 1.38, 0]]];
  const GRADIM = human({ leg: C.macacao, torso: C.macacao, arm: C.macacao, hat: C.cabeloBranco, hatTop: 1.66 }, [
    { box: [[0.255, 0.42, -0.025], [0.305, 0.98, 0.025]], rots: elR, tex: C.cabo },
    { box: [[0.25, 0.42, 0.025], [0.31, 0.6, 0.24]], rots: elR, tex: C.lamina },
  ]);
  const LOIDE = human({ leg: C.preto, torso: C.branco, arm: C.branco, hat: C.preto, hatTop: 1.7 }, [
    { box: [[-0.06, 1.36, 0.14], [0.06, 1.42, 0.16]], tex: C.preto },
  ]);
  const TIA = [
    { box: [[-0.2, 0, -0.18], [0.2, 0.75, 0.18]], tex: C.saia },
    { box: [[-0.21, 0.75, -0.13], [0.21, 1.3, 0.13]], tex: C.trico },
    { box: [[-0.11, 1.3, -0.11], [0.11, 1.52, 0.11]], tex: C.pele },
    { box: [[-0.12, 1.47, -0.13], [0.12, 1.6, 0.08]], tex: C.cabeloBranco },
  ];
  const DOLL = [
    { box: [[-0.16, 0, -0.12], [0.16, 0.34, 0.12]], tex: C.vestidoAzul },
    { box: [[-0.12, 0.3, -0.08], [0.12, 0.52, 0.08]], tex: C.vestidoAzul },
    { box: [[-0.2, 0.32, -0.04], [-0.12, 0.48, 0.04]], tex: C.pele },
    { box: [[0.12, 0.32, -0.04], [0.2, 0.48, 0.04]], tex: C.pele },
    { box: [[-0.1, 0.52, -0.1], [0.1, 0.72, 0.1]], tex: C.pele },
    { box: [[-0.11, 0.62, -0.12], [0.11, 0.76, 0.06]], tex: C.cabeloCast },
    { box: [[-0.06, 0.74, -0.02], [0.06, 0.8, 0.04]], tex: C.branco },
    { box: [[-0.06, 0.6, 0.1], [-0.02, 0.63, 0.105]], tex: C.preto },
    { box: [[0.02, 0.6, 0.1], [0.06, 0.63, 0.105]], tex: C.preto },
  ];
  const MOTO = [
    { box: [[-0.12, 0.18, -0.28], [0.12, 0.34, 0.16]], tex: C.vermelho },
    { box: [[-0.1, 0.34, -0.24], [0.1, 0.4, -0.06]], tex: C.amarelo },
    { box: [[-0.03, 0, 0.16], [0.03, 0.28, 0.4]], tex: C.amarelo },
    { box: [[-0.2, 0.34, 0.24], [0.2, 0.38, 0.28]], tex: C.amarelo },
    { box: [[0, 0.28, 0.22], [0.04, 0.5, 0.26]], tex: C.vermelho },
    { box: [[-0.26, 0, -0.32], [-0.2, 0.18, -0.16]], tex: C.preto },
    { box: [[0.2, 0, -0.32], [0.26, 0.18, -0.16]], tex: C.preto },
  ];
  function drawActor(parts, pose, x, z, yaw, lights, scale = 1, tint = null) {
    const sc = buildActor(parts, pose, [x, 0, z], yaw, scale);
    if (tint) for (const t of sc.tris) t.tint = tint;
    bakeLighting(sc, lights.L, lights.amb.map((a) => a + 0.24));
    // sombra redonda no chão
    const sh = createScene();
    const s = 0.34 * scale;
    addQuad(sh, [x - s, 0.01, z - s], [x + s, 0.01, z - s], [x + s, 0.01, z + s], [x - s, 0.01, z + s], C.sombra, { stretch: true, sub: [1, 1] });
    renderScene(frame, sh, curCam, { shadow: true, noDepthWrite: true });
    renderScene(frame, sc, curCam, { fog: FOG });
  }
  // ciclo de caminhada: perna que avança dobra o joelho, braço oposto, corpo sobe no meio do passo
  function walkPose(ph, amt = 1, run = false) {
    if (amt <= 0.01) return idlePose();
    const k = run ? 1.35 : 1; const s = Math.sin(ph); const c = Math.cos(ph);
    return {
      legL: -s * 0.5 * k * amt, legR: s * 0.5 * k * amt,
      kneeL: (0.06 + Math.max(0, c) * 0.85 * k) * amt, kneeR: (0.06 + Math.max(0, -c) * 0.85 * k) * amt,
      armL: s * 0.42 * k * amt, armR: -s * 0.42 * k * amt,
      elbowL: -(0.15 + Math.max(0, -s) * 0.45 * k) * amt, elbowR: -(0.15 + Math.max(0, s) * 0.45 * k) * amt,
      bob: (Math.abs(c) * 0.035 - 0.012) * k * amt, lean: (run ? 0.16 : 0.04) * amt,
    };
  }
  function idlePose() { const b = Math.sin(performance.now() / 700) * 0.006; return { bob: b, elbowL: -0.12, elbowR: -0.12, kneeL: 0.03, kneeR: 0.03, armL: 0.04, armR: 0.04 }; }

  // ------------------------------------------------------------------ COLISÃO
  const RAD = 0.22;
  function canWalk(id, x, z) {
    const r = ROOMS[id];
    if (r.walk) {
      if (!r.walk.some((w) => x >= w[0] + RAD * 0.5 && x <= w[2] - RAD * 0.5 && z >= w[1] + RAD * 0.5 && z <= w[3] - RAD * 0.5)) return false;
    } else if (x < RAD || x > r.w - RAD || z < RAD || z > r.d - RAD) return false;
    for (const b of r.blockers || []) if (x > b[0] - RAD && x < b[2] + RAD && z > b[1] - RAD && z < b[3] + RAD) return false;
    return true;
  }
  function moveIn(id, o, dx, dz) {
    let moved = false;
    if (canWalk(id, o.x + dx, o.z)) { o.x += dx; moved = true; }
    if (canWalk(id, o.x, o.z + dz)) { o.z += dz; moved = true; }
    return moved;
  }
  const inRect = (x, z, r, pad = 0) => x >= r[0] - pad && x <= r[2] + pad && z >= r[1] - pad && z <= r[3] + pad;
  function nearestFree(id, x, z) {
    if (canWalk(id, x, z)) return [x, z];
    for (let rr = 0.1; rr < 2; rr += 0.1) for (let a = 0; a < 12; a++) { const nx = x + Math.cos(a / 2) * rr; const nz = z + Math.sin(a / 2) * rr; if (canWalk(id, nx, nz)) return [nx, nz]; }
    return [x, z];
  }

  // ------------------------------------------------------------------ TEXTO (legenda no estilo RE, linha da Iolanda)
  let capTimer = null;
  function caption(text, ms = 2600) {
    const el = $('sg-caption');
    el.textContent = text; el.classList.add('on');
    clearTimeout(capTimer);
    capTimer = setTimeout(() => el.classList.remove('on'), ms);
  }
  // ------------------------------------------------------------------ TELEFONE: a mesa da Central de Caxias É o telefone
  // O telefone toca (a mesa acende), você vai até um aparelho e atende com E. A conversa inteira acontece na mesa,
  // não na tela do jogo. Assunto novo aparece conforme a história anda; o que já foi perguntado fica no fim da lista.
  const CALLS = {
    primeira: [
      'Central de Caxias, boa noite. Aqui é a Iolanda.',
      'Então é tu o caseiro novo. O Ulmar avisou que vinha alguém.',
      'Olha, o telefone daí não liga pra lugar nenhum. Só pra mim. Precisou, é só tirar do gancho.',
      'E aquela máquina de escrever da recepção... usa com juízo, guri. O seu Gradim usava todo santo dia.',
    ],
    moto: [
      'Iolanda de novo. Tu subiu pro segundo andar, né? Dá pra ouvir o carpete pela linha.',
      'Presta atenção numa coisa. Tem um barulhinho de rodinha andando por esse hotel.',
      'No assoalho dá pra ouvir de longe. No carpete, não dá. Quando a luz piscar, é porque ela tá passando perto.',
    ],
    baile: [
      'Guri? Tem alguém tocando música aí?',
      'Eu tô ouvindo orquestra pela linha. Valsa. E gente rindo.',
      'Esse hotel tá fechado desde o réveillon de cinquenta e oito. Não tem orquestra nenhuma aí. Não vai até o salão.',
    ],
    fundos: [
      'Tu tá no porão? Que bom. Tem um alçapão aí que dá pro jardim.',
      'Sai pelos fundos, guri. E não passa pelo salão de jeito nenhum.',
    ],
  };
  const GREET = ['Central de Caxias, Iolanda falando.', 'Iolanda. Pode falar, guri.', 'Tô aqui, guri. Fala.'];
  const TOPICS = [
    { id: 'socorro', label: 'Pedir socorro', lines: [
      'A serra tá fechada, guri. Caiu barreira dos dois lados da estrada.',
      'A máquina da prefeitura só sobe em setembro. Até lá é tu e o hotel.',
      'Mas eu fico na linha. Dia e noite. Não tenho mais nada pra fazer mesmo.',
    ] },
    { id: 'hotel', label: 'Perguntar do hotel', lines: [
      'O Serra Gelada era o hotel mais bonito da serra. Vinha gente de Porto Alegre só pro baile de réveillon.',
      'Em cinquenta e oito teve festa, orquestra, champanhe. À meia-noite, a central recebeu uma ligação daí.',
      'Ninguém falou nada. Só música. Eu fiquei ouvindo até o dia clarear. No dia seguinte, o hotel fechou.',
    ] },
    { id: 'quem', label: 'Perguntar quem é ela', lines: [
      'Eu? Telefonista, ué. Faz trinta anos que eu ligo as pessoas umas nas outras.',
      'Já soube da vida da serra inteira por esse fio. Hoje em dia é só tu e o chiado.',
    ] },
    { id: 'gradim', label: 'Perguntar do caseiro anterior', when: () => G.flags.pasta, lines: [
      'O seu Gradim. Homem bom, de pouca conversa. Ligava toda noite pra perguntar as horas.',
      'Um dia ele perguntou que dia era. Eu disse. Ele riu e falou que não, que era dia trinta e um.',
      'Depois disso parou de ligar.',
    ] },
    { id: 'rodinha', label: 'Perguntar do barulho de rodinha', when: () => G.corridorFirst || G.flags.ouviuMoto, lines: [
      'Aquilo é a motoquinha do guri do antigo gerente. Vermelha e amarela.',
      'O guri não tá mais aí. A motoquinha ficou.',
      'Se ela buzinar perto de ti, sai de perto. Aquela buzina chama gente.',
    ] },
    { id: 'tias', label: 'Perguntar das senhoras do bingo', when: () => G.flags.viuTias, lines: [
      'Duas senhoras iguaizinhas? As irmãs Moura. Elas vieram pro baile de cinquenta e oito.',
      'Já eram velhinhas naquela época, guri.',
      'Não aceita nada que elas te derem. ...Se já aceitou, guarda e não pensa mais nisso.',
    ] },
    { id: 'salao', label: 'Contar que o salão acendeu', when: () => G.flags.baile, lines: [
      'Acendeu sozinho?',
      'Eu vou repetir, guri: não vai pro salão. O que tá dançando ali não é gente.',
    ] },
    { id: 'sair', label: 'Perguntar como sair daqui', when: () => awake(), lines: [
      'Pelos fundos. Tem o portão do bar, se tu tiver a chave, e o alçapão do porão.',
      'Lá fora é o jardim de inverno. A cerca viva virou labirinto.',
      'Pisa leve, guri. Neve guarda pegada.',
    ] },
  ];
  G.phone = { ring: null, ringT: 0, ringNext: 0, missed: [], asked: new Set(), live: false };
  const swLine = () => $('sg-line-txt');
  function plugPin(ramal, on = true) {
    document.querySelectorAll('.sg-pin').forEach((p) => p.classList.toggle('on', on && p.dataset.ramal === ramal));
    $('sg-pins').classList.toggle('plug', on);
  }
  let lineSeq = 0;
  async function typeLine(text) {
    const my = ++lineSeq;
    const el = swLine(); el.textContent = '';
    SFX.chiado();
    let skip = false;
    const sk = () => { skip = true; };
    $('sg-line').addEventListener('click', sk, { once: true });
    for (const ch of text) {
      if (!alive || my !== lineSeq) return false;
      if (skip) { el.textContent = text; break; }
      el.textContent += ch;
      if (Math.random() < 0.05) SFX.chiado();
      await new Promise((r) => setTimeout(r, 30));
    }
    $('sg-line').removeEventListener('click', sk);
    return true;
  }
  // fala uma sequência de frases na mesa, dando tempo de ler cada uma (clique na mesa pula)
  async function phoneLines(lines, { interactive = true } = {}) {
    for (const l of lines) {
      if (!alive || (interactive && !G.phone.live)) return;
      const ok = await typeLine(l);
      if (!ok) return;
      await new Promise((r) => {
        const t = setTimeout(r, 900 + l.length * 32);
        $('sg-line').addEventListener('click', () => { clearTimeout(t); r(); }, { once: true });
      });
    }
  }
  // a linha toca: a mesa acende e o telefone de onde você está chama (ou toca longe, se o cômodo não tem aparelho)
  function ring(id) {
    if (G.calls.has(id)) return;
    G.calls.add(id);
    if (G.time < G.lineMuteUntil || G.mode === 'maze') { G.phone.missed.push(id); return; }
    G.phone.ring = id; G.phone.ringT = 26; G.phone.ringNext = 0;
    $('sg-switch').classList.add('ringing');
    swLine().textContent = '— chamando —';
    caption(PHONE_ROOMS[G.room] ? 'O telefone daqui tá tocando.' : 'Em algum canto do hotel, um telefone tocando.', 3200);
  }
  function updatePhone(dt) {
    const P = G.phone;
    if (!P.ring) return;
    P.ringT -= dt; P.ringNext -= dt;
    if (P.ringNext <= 0) { P.ringNext = 2.6; SFX.telefone(PHONE_ROOMS[G.room] ? 1 : 0.35); }
    if (P.ringT <= 0) {
      P.missed.push(P.ring); P.ring = null;
      $('sg-switch').classList.remove('ringing');
      swLine().textContent = '— chamada perdida. tira um fone do gancho pra falar com a central —';
    }
  }
  async function phoneAnswer() {
    const P = G.phone;
    if (G.time < G.lineMuteUntil) { caption('Você tira o fone do gancho. Silêncio. A linha tá muda.'); return; }
    G.mode = 'phone'; P.live = true; keys.clear(); walkTo = null;
    $('sg-switch').classList.remove('ringing');
    $('sg-switch').classList.add('live');
    plugPin(G.room);
    caption('Você tira o fone do gancho. (a conversa é na mesa da Central)', 2600);
    let first;
    if (P.ring) { first = CALLS[P.ring]; P.ring = null; }
    else if (P.missed.length) { const id = P.missed.shift(); first = ['Ah, agora tu atende. Eu liguei faz pouco.', ...CALLS[id]]; }
    else first = [GREET[(Math.random() * GREET.length) | 0]];
    await phoneLines(first);
    if (P.live) showTopics();
  }
  function showTopics() {
    const box = $('sg-phone-opts');
    if (!box || !G.phone.live) return;
    // assunto novo vem primeiro; o que já foi perguntado continua aí (apagadinho) pra ouvir de novo
    const avail = TOPICS.filter((t) => !t.when || t.when());
    const fresh = avail.filter((t) => !G.phone.asked.has(t.id)); const seen = avail.filter((t) => G.phone.asked.has(t.id));
    const opts = [...fresh.map((t) => ({ id: t.id, label: t.label })), ...seen.map((t) => ({ id: t.id, label: t.label, seen: true })), { id: 'xingar', label: 'Xingar e bater o fone' }, { id: 'tchau', label: 'Desligar' }];
    box.innerHTML = opts.map((o, i) => `<button type="button" class="sg-popt ${o.id === 'tchau' ? 'ghost' : ''} ${o.seen ? 'seen' : ''}" data-t="${o.id}"><b>${i + 1}</b> ${o.label}${o.seen ? ' <small>(de novo)</small>' : ''}</button>`).join('');
    box.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => pickTopic(b.dataset.t)));
  }
  async function pickTopic(id) {
    const box = $('sg-phone-opts');
    if (box) box.innerHTML = '';
    if (id === 'tchau') { await typeLine(['Tá bom. Qualquer coisa, tira do gancho.', 'Vai com Deus, guri.'][(Math.random() * 2) | 0]); return hangUp(1200); }
    if (id === 'xingar') {
      G.lineMuteUntil = G.time + 120;
      await typeLine('...');
      SFX.trancada();
      caption('Você xingou e bateu o fone no gancho. A linha ficou muda.', 3200);
      return hangUp(400);
    }
    const t = TOPICS.find((x) => x.id === id);
    if (!t) return;
    const again = G.phone.asked.has(id);
    G.phone.asked.add(id);
    await phoneLines(again ? [['De novo? Tá bom, guri, presta atenção.', 'Tu não anota nada, né? Escuta.', 'Pela segunda vez, então.'][(Math.random() * 3) | 0], ...t.lines] : t.lines);
    if (G.phone.live) showTopics();
  }
  function hangUp(delay = 0) {
    setTimeout(() => {
      if (!alive) return;
      G.phone.live = false;
      $('sg-switch').classList.remove('live');
      const box = $('sg-phone-opts'); if (box) box.innerHTML = '';
      plugPin(null, false);
      swLine().textContent = '— linha livre —';
      if (G.mode === 'phone') G.mode = 'hotel';
    }, delay);
  }
  // quando é urgente ela entra na linha sozinha, sem você atender (o jogo continua)
  async function breakIn(lines) {
    plugPin(PHONE_ROOMS[G.room] ? G.room : 'lobby');
    $('sg-switch').classList.add('urgent');
    SFX.telefone(1);
    await new Promise((r) => setTimeout(r, 900));
    await phoneLines(lines, { interactive: false });
    $('sg-switch').classList.remove('urgent');
    if (!G.phone.live) plugPin(null, false);
  }

  // ------------------------------------------------------------------ MODAIS
  function modal(html, cls = '') {
    const m = $('sg-modal');
    m.className = `sg-modal on ${cls}`;
    m.innerHTML = html;
    G.prevMode = G.mode === 'modal' ? G.prevMode : G.mode;
    G.mode = 'modal';
    return m;
  }
  function closeModal() {
    const m = $('sg-modal'); m.className = 'sg-modal'; m.innerHTML = '';
    if (G.mode === 'modal') G.mode = G.prevMode || 'hotel';
  }
  function talk(name, line, opts, onPick) {
    const m = modal(`
      <div class="sg-talk">
        <div class="sg-talk-name">${name}</div>
        <div class="sg-talk-line">${line}</div>
        <div class="sg-talk-opts">${opts.map((o, i) => `<button type="button" class="sg-opt" data-i="${i}">${o}</button>`).join('')}<button type="button" class="sg-opt ghost" data-i="x">sair</button></div>
      </div>`, 'talk');
    m.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.i === 'x') { closeModal(); return; }
      onPick(Number(b.dataset.i));
    }));
  }

  // ---- folhas datilografadas ----
  function sheetHtml(f) {
    if (f.n === 11) return `<div class="sg-sheet"><div class="sg-sheet-h">FOLHA 11</div><div class="sg-sheet-l">a casa guardou seu lugar.</div></div>`;
    const lines = [];
    for (let i = 0; i < 12; i++) lines.push(i === f.err ? `<div class="sg-sheet-l weak">${ERROS[f.n - 1]}</div>` : `<div class="sg-sheet-l">${FRASE}</div>`);
    return `<div class="sg-sheet"><div class="sg-sheet-h">FOLHA ${String(f.n).padStart(2, '0')}</div>${lines.join('')}</div>`;
  }
  function openPasta(tab = null) {
    if (!G.flags.pasta) { caption('Você ainda não pegou a pasta do caseiro. Ela tá no balcão da recepção.'); return; }
    const has = (n) => G.folhas.find((f) => f.n === n);
    const first = tab ?? (G.folhas.length ? G.folhas[G.folhas.length - 1].n : 'mapa');
    const m = modal(`
      <div class="sg-pasta">
        <div class="sg-pasta-tabs">
          ${Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `<button type="button" class="sg-ptab ${has(n) ? '' : 'empty'}" data-n="${n}" ${has(n) ? '' : 'disabled'}>${String(n).padStart(2, '0')}</button>`).join('')}
          ${has(11) ? '<button type="button" class="sg-ptab extra" data-n="11">11</button>' : ''}
          <button type="button" class="sg-ptab map" data-n="mapa">MAPA</button>
        </div>
        <div class="sg-pasta-page" id="sg-ppage"></div>
        <button type="button" class="sg-opt ghost sg-pasta-close" id="sg-pclose">fechar (Tab)</button>
      </div>`, 'pasta');
    const show = (n) => {
      m.querySelectorAll('.sg-ptab').forEach((b) => b.classList.toggle('sel', b.dataset.n === String(n)));
      $('sg-ppage').innerHTML = n === 'mapa' ? mapHtml() : sheetHtml(has(Number(n)));
    };
    m.querySelectorAll('.sg-ptab:not([disabled])').forEach((b) => b.addEventListener('click', () => show(b.dataset.n === 'mapa' ? 'mapa' : Number(b.dataset.n))));
    $('sg-pclose').addEventListener('click', closeModal);
    show(first);
  }
  function mapHtml() {
    return `<div class="sg-sheet map">
      <div class="sg-sheet-h">mapa do Gradim</div>
      <pre class="sg-map">
   [ 2º ANDAR ]  quarto · banheiro · porta sem número
        |  escada
 [SALÃO]---[RECEPÇÃO]---[BAR]--- portão dos fundos
   |    \\        |
 [BINGO] [COZINHA]--[PORÃO]--- alçapão
              (câmara fria)
      </pre>
      <div class="sg-map-note">pasta pela metade o hotel não perdoa</div>
      <div class="sg-map-note small">o labirinto não perdoa quem anda pra frente</div>
    </div>`;
  }
  function renderSide() {
    const ft = `FITAS ${G.fitas}`; const fl = G.flags.pasta ? `FOLHAS ${String(Math.min(10, G.folhas.filter((f) => f.n <= 10).length)).padStart(2, '0')}/10` : 'FOLHAS —';
    if ($('sg-fitas').textContent !== ft) $('sg-fitas').textContent = ft;
    if ($('sg-folhas').textContent !== fl) $('sg-folhas').textContent = fl;
  }
  $('sg-pasta-btn').addEventListener('click', () => { if (G.mode === 'hotel') openPasta(); else if (G.mode === 'modal' && $('sg-modal').classList.contains('pasta')) closeModal(); });

  // ------------------------------------------------------------------ SALVAR (a máquina de escrever)
  function snapshot() {
    return { room: G.room, px: G.px, pz: G.pz, yaw: G.yaw, fitas: G.fitas, taken: new Set(G.taken), flags: { ...G.flags }, time: G.time };
  }
  // a máquina: primeiro você decide (registrar ou sair); a folha sai devagar, tecla por tecla, e só fecha quando você guardar
  function typewriterMenu(which) {
    if (G.fitas <= 0) {
      talk('MÁQUINA DE ESCREVER', 'Uma máquina de escrever velha, com uma folha em branco presa no rolo. A fita acabou. Deve ter fita espalhada pelo hotel.', [], () => {});
      return;
    }
    talk('MÁQUINA DE ESCREVER', `Uma máquina de escrever velha, com uma folha em branco presa no rolo. Registrar o serviço guarda o seu progresso, mas gasta uma fita. (fitas: ${G.fitas})`, ['Registrar o serviço (gasta 1 fita)', 'Abrir a pasta'], (i) => {
      if (i === 0) { closeModal(); typewriterSave(which); }
      if (i === 1) { closeModal(); openPasta(); }
    });
  }
  async function typewriterSave(which) {
    if (G.fitas <= 0) return;
    G.fitas -= 1; G.saves += 1;
    const printed = G.folhas.filter((f) => f.n >= 6 && f.n <= 10).length;
    const n = printed < 5 ? 6 + printed : 11;
    const f = n === 11 ? { n: 11 } : { n, err: (Math.random() * 12) | 0 };
    if (!G.folhas.find((x) => x.n === n)) G.folhas.push(f);
    if (G.folhas.filter((x) => x.n <= 10).length >= 10) G.flags.folhas_10 = true;
    G.lastSave = snapshot();
    persist();
    const m = modal(`<div class="sg-typing"><div class="sg-paper" id="sg-paper">${sheetHtml(f)}</div><div class="sg-type-bar"><button type="button" class="sg-opt ghost" id="sg-type-skip">pular ▸▸</button><button type="button" class="sg-opt" id="sg-type-done" hidden>▸ guardar a folha na pasta</button></div></div>`, 'typing');
    const lines = [...m.querySelectorAll('.sg-sheet-h, .sg-sheet-l')];
    const texts = lines.map((l) => l.textContent);
    lines.forEach((l) => { l.textContent = ''; });
    let skip = false;
    $('sg-type-skip').addEventListener('click', () => { skip = true; });
    for (let i = 0; i < lines.length; i++) {
      if (!alive) return;
      const t = texts[i];
      for (let c = 0; c < t.length; c++) {
        if (skip) break;
        lines[i].textContent += t[c];
        if (t[c] !== ' ') SFX.tecla();
        await new Promise((r) => setTimeout(r, i === 0 ? 90 : 30 + Math.random() * 14));
      }
      lines[i].textContent = t;
      if (!skip) { SFX.sino(); await new Promise((r) => setTimeout(r, 420)); }
    }
    SFX.folha();
    $('sg-type-skip').hidden = true;
    const done = $('sg-type-done'); done.hidden = false;
    await new Promise((r) => {
      const kd = (e) => { if (e.key === 'Enter' || e.key === 'Escape' || e.key.toLowerCase() === 'e') { window.removeEventListener('keydown', kd); r(); } };
      window.addEventListener('keydown', kd);
      done.addEventListener('click', () => { window.removeEventListener('keydown', kd); r(); });
    });
    closeModal();
    caption(n === 11 ? 'A máquina bateu uma linha só. Não foi você que escreveu.' : `A FOLHA ${String(n).padStart(2, '0')} foi pra pasta.`, 3200);
    void which;
    afterSave();
  }
  function afterSave() {
    if (G.saves === 2 && !G.flags.baile) {
      G.flags.baile = true;
      startWaltz();
      setTimeout(() => alive && logVoice(setOperatorRemark, 'story3_baile', { priority: 'action', key: true }), 1800);
      ring('baile');
    }
    if (awake()) G.grad.speedMul = Math.min(0.24, (G.grad.speedMul || 0) + 0.08);
    if (G.saves >= 3 - (G.flags.gradim_provocado ? 1 : 0) && !awake()) setTimeout(() => alive && wakeGradim(), 2500);
  }

  // ------------------------------------------------------------------ GRADIM
  function initGradim() { G.grad = { state: 'dormindo', room: 'cozinha', x: 8.2, z: 1.9, yaw: -Math.PI / 2, ph: 0, routeIdx: 0, speedMul: 0, stepT: 0, followExit: null, search: 0, target: null }; }
  function wakeGradim() {
    if (awake() || G.mode === 'maze' || G.mode === 'end') return;
    SFX.camara();
    G.grad.state = 'acordando'; G.grad.wakeT = 10;
    G.grad.room = 'cozinha'; G.grad.x = 8.45; G.grad.z = 1.9; G.grad.yaw = -Math.PI / 2;
    startFlick(1.2);
    if (G.room === 'cozinha') caption('A porta da câmara fria abriu. Tem alguém saindo lá de dentro. SAI DAÍ.', 4200);
    else caption('Lá embaixo, uma porta pesada se abriu. Alguém acordou.', 4200);
    // a Iolanda entra na linha sozinha, mesmo com a linha muda: é sério
    setTimeout(() => alive && breakIn(['GURI. Escuta. A câmara fria abriu.', 'Tem alguém andando no hotel. Passo pesado, arrastando alguma coisa.', 'Se ele te vir, corre. Ou te esconde: atrás do balcão do bar, na cortina do salão, dentro do armário do quarto.']), 1200);
    G.flags.acordou = true;
    setTimeout(() => alive && logVoice(setOperatorRemark, 'story3_gradim', { priority: 'action', key: true }), 650);
  }
  function gradSpeed(chase) { return (chase ? 1.75 : 1.25) * (1 + (G.grad.speedMul || 0)); }
  function gradGoto(room) { G.grad.target = room; }
  function placeGradimFar(grace) {
    const g = G.grad;
    let far = 'cozinha'; let best = -1;
    for (const id of Object.keys(ROOMS)) { if (id === 'banheiro') continue; const l = roomPath(id, G.room).length; if (l > best) { best = l; far = id; } }
    g.room = far; const r = ROOMS[far]; [g.x, g.z] = nearestFree(far, r.w / 2, r.d / 2);
    g.state = 'patrulha'; g.followExit = null; g.goingVia = null; g.target = null; g.grace = grace;
  }
  function updateGradim(dt) {
    const g = G.grad;
    if (!g || g.state === 'dormindo') return;
    // acabou de acordar: fica parado na porta da câmara fria e depois sai arrastando o pé
    if (g.state === 'acordando') {
      g.wakeT -= dt;
      if (g.wakeT < 5) { const k = 0.35 * dt; const x0 = g.x; g.x = Math.max(7.3, g.x - k); g.ph += ((x0 - g.x) / 0.75) * Math.PI; g.moveAmt = x0 !== g.x ? 0.6 : 0; }
      if (g.wakeT <= 0) { g.state = 'patrulha'; g.grace = G.room === 'cozinha' ? 4 : 12; }
      return;
    }
    g.grace = Math.max(0, (g.grace || 0) - dt);
    const sameRoom = g.room === G.room;
    const seesPlayer = sameRoom && !G.hidden && g.grace <= 0;
    if (seesPlayer && !G.flags.dicaFuga) { G.flags.dicaFuga = true; caption('Ele te viu. CORRE (Shift) ou se esconde (E): balcão do bar, cortina do salão, armário do quarto.', 5200); }
    let tx = null; let tz = null; let chase = false;
    if (seesPlayer) {
      g.state = 'caca'; chase = true; tx = G.px; tz = G.pz; g.search = 0; g.followExit = null;
    } else if (g.state === 'caca' && sameRoom && G.hidden) {
      g.state = 'procura'; g.search = 4;
    } else if (g.state === 'caca' && !sameRoom) {
      // o jogador saiu: o Gradim vai pela mesma porta
      if (!g.followExit) g.followExit = exitTo(g.room, G.room) || null;
      if (!g.followExit) g.state = 'patrulha';
    }
    if (g.state === 'procura') {
      g.search -= dt;
      if (!g.wander || Math.hypot(g.wander[0] - g.x, g.wander[1] - g.z) < 0.3) { const r = ROOMS[g.room]; g.wander = nearestFree(g.room, 1 + Math.random() * (r.w - 2), 1 + Math.random() * (r.d - 2)); }
      tx = g.wander[0]; tz = g.wander[1];
      if (g.search <= 0) { g.state = 'patrulha'; g.wander = null; }
    }
    if (g.followExit) { const c = rectCenter(g.followExit.rect); tx = c[0]; tz = c[1]; chase = true; }
    if (g.state === 'patrulha' && !g.followExit) {
      if (!g.target || g.target === g.room) { g.routeIdx = (g.routeIdx + 1) % GRAD_ROUTE.length; g.target = GRAD_ROUTE[g.routeIdx]; if (g.target === g.room) g.target = GRAD_ROUTE[(g.routeIdx + 1) % GRAD_ROUTE.length]; }
      const path = roomPath(g.room, g.target);
      const ex = exitTo(g.room, path[1] || g.target);
      if (ex) { const c = rectCenter(ex.rect); tx = c[0]; tz = c[1]; g.goingVia = ex; }
    }
    if (tx === null) return;
    const dx = tx - g.x; const dz = tz - g.z; const d = Math.hypot(dx, dz);
    const sp = gradSpeed(chase) * dt;
    const gx0 = g.x; const gz0 = g.z;
    if (d > 0.05) {
      const ok = moveIn(g.room, g, (dx / d) * sp, (dz / d) * sp);
      if (!ok) { g.x += (dx / d) * sp; g.z += (dz / d) * sp; } // atravessa quina (ele conhece o hotel)
      const want = Math.atan2(dx, dz); let dy = want - g.yaw; dy = ((dy + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      g.yaw += dy * Math.min(1, dt * 10);
    }
    const gm = Math.hypot(g.x - gx0, g.z - gz0);
    g.ph += (gm / (chase ? 0.95 : 0.75)) * Math.PI;
    g.moveAmt = (g.moveAmt || 0) + ((gm > 0.0005 ? 1 : 0) - (g.moveAmt || 0)) * Math.min(1, dt * 8);
    // chegou na porta: troca de cômodo
    const via = g.followExit || (g.state === 'patrulha' ? g.goingVia : null);
    if (via && inRect(g.x, g.z, via.rect, 0.15) && ROOMS[via.to] && !(g.grace > 0 && via.to === G.room && !g.followExit)) {
      const delay = g.followExit ? 1.2 : 0;
      g.changeT = (g.changeT || 0) + dt;
      if (g.changeT >= delay) {
        g.changeT = 0;
        g.room = via.to;
        const [sx, sz] = via.spawn; g.x = sx; g.z = sz;
        g.followExit = null; g.goingVia = null;
        if (g.room === G.room) { SFX.porta(); if (G.hidden) { g.state = 'procura'; g.search = 4; } }
      }
    }
    if (sameRoom && !G.hidden && g.grace <= 0 && Math.hypot(G.px - g.x, G.pz - g.z) < 0.55) caught();
    // passos (ouvir!)
    g.stepT -= dt;
    if (g.stepT <= 0) {
      g.stepT = chase ? 0.42 : 0.6;
      const near = sameRoom ? 1 : (roomPath(g.room, G.room).length === 2 ? 0.35 : 0);
      if (near > 0) {
        const pan = sameRoom ? panFor(g.x, g.z) : 0;
        SFX.passoPesado(near, pan);
        if (Math.random() < 0.3) SFX.arrasto(near, pan);
      }
    }
  }
  function panFor(x, z) { const p = project(curCam, [x, 1, z]); return p ? (p.x / RW) * 2 - 1 : 0; }

  // ------------------------------------------------------------------ MOTOQUINHA
  function initMoto() { G.moto = { idx: (Math.random() * MOTO_ROUTE.length) | 0, room: null, pts: [], seg: 0, x: 0, z: 0, yaw: 0, wait: 3, inRoomT: 0, rollT: 0 }; nextMotoRoom(); }
  function nextMotoRoom(forceRoom, from) {
    const m = G.moto;
    const prev = from || MOTO_ROUTE[m.idx];
    let room = forceRoom;
    if (!room) { m.idx = (m.idx + 1) % MOTO_ROUTE.length; room = MOTO_ROUTE[m.idx]; }
    const next = MOTO_ROUTE[(MOTO_ROUTE.indexOf(room, m.idx) + 1) % MOTO_ROUTE.length] || 'lobby';
    const inEx = exitTo(prev, room); const outEx = exitTo(room, next) || exitTo(room, prev);
    const r = ROOMS[room];
    const start = inEx ? inEx.spawn : [r.w / 2, r.d / 2];
    const end = outEx ? rectCenter(outEx.rect) : start;
    const mid = room === 'corredor' ? [2.6, 7.6] : nearestFree(room, r.w * (0.3 + Math.random() * 0.4), r.d * (0.3 + Math.random() * 0.4));
    m.room = room; m.pts = [start, mid, end]; m.seg = 0; m.x = start[0]; m.z = start[1]; m.inRoomT = 0; m.honked = false;
    if (room === G.room) startFlick(2);
  }
  function updateMoto(dt) {
    const m = G.moto; if (!m) return;
    if (m.wait > 0) { m.wait -= dt; return; }
    const tgt = m.pts[m.seg + 1];
    if (!tgt) { m.wait = 1.5 + Math.random() * 3; nextMotoRoom(); return; }
    const dx = tgt[0] - m.x; const dz = tgt[1] - m.z; const d = Math.hypot(dx, dz);
    const sp = 1.25 * dt;
    if (d < sp) { m.x = tgt[0]; m.z = tgt[1]; m.seg += 1; if (m.seg === 1) m.pause = 1.2; }
    else if (m.pause > 0) m.pause -= dt;
    else { m.x += (dx / d) * sp; m.z += (dz / d) * sp; m.yaw = Math.atan2(dx, dz); }
    // som pelo piso (no carpete quase não se ouve)
    m.rollT -= dt;
    const same = m.room === G.room;
    const adj = !same && roomPath(m.room, G.room).length === 2;
    if (m.rollT <= 0 && (same || adj)) {
      const floor = ROOMS[m.room].sound;
      const vol = same ? Math.max(0.15, 1 - Math.hypot(m.x - G.px, m.z - G.pz) / 12) : 0.25;
      const pan = same ? panFor(m.x, m.z) : 0;
      G.flags.ouviuMoto = true;
      if (floor === 'taco') { SFX.rodaTaco(vol, pan); m.rollT = 0.17; }
      else if (floor === 'ladrilho') { SFX.rodaLadrilho(vol, pan); m.rollT = 0.12; }
      else m.rollT = 0.3;
    }
    if (same) {
      m.inRoomT += dt;
      // no corredor, passou na frente do espelho: pisca de novo
      if (m.room === 'corredor' && Math.abs(m.z - 7.6) < 0.4 && !m.mirrorFlick) { m.mirrorFlick = true; startFlick(2.2); }
      if (m.inRoomT > 3 && !m.honked && !G.hidden) {
        m.honked = true;
        SFX.buzina(panFor(m.x, m.z));
        if (awake() && G.grad.state !== 'caca') gradGoto(G.room);
      }
    } else m.mirrorFlick = false;
  }
  function startFlick(sec) { G.flick = Math.max(G.flick, sec); }

  // ------------------------------------------------------------------ PEGO
  async function caught() {
    if (G.mode !== 'hotel') return;
    G.mode = 'caught';
    SFX.pego();
    const back = G.lastSave ? 'Você volta pro último registro que fez na máquina de escrever.' : 'Você ainda não registrou nada na máquina de escrever, então volta pra recepção.';
    await deathScreen('O Gradim te pegou.', `${back} Dica: quando ouvir passo pesado, corre (Shift) ou se esconde (E) no balcão do bar, na cortina do salão ou no armário do quarto.`);
    if (!alive) return;
    restore();
    G.mode = 'hotel';
  }
  // ------------------------------------------------------------------ MEDO (o batimento do caseiro = o perigo do momento)
  G.fear = 0;
  let beatT = 0;
  function updateFear(dt) {
    let target = 0.05;
    const g = G.grad;
    if (G.mode === 'maze' || G.mode === 'mazecaught') {
      const M = G.maze;
      if (M && M.gState !== 'espera' && M.gState !== 'congelado') { const d = Math.hypot(M.x - M.gx, M.y - M.gy); target = Math.max(0.3, Math.min(0.95, 1 - d / 12)); }
    } else {
      if (g && g.state === 'acordando') target = Math.max(target, 0.55);
      else if (awake()) {
        if (g.room === G.room) target = Math.max(target, G.hidden ? 0.6 : g.state === 'caca' ? 0.92 : 0.72);
        else if (roomPath(g.room, G.room).length === 2) target = Math.max(target, 0.35);
        else target = Math.max(target, 0.15);
      }
      if (G.moto && G.moto.room === G.room && G.moto.wait <= 0) target = Math.max(target, 0.3);
      if (G.flickDark) target = Math.max(target, 0.25);
      if (G.room === 'banheiro' && G.bath && !G.bath.open) target = Math.max(target, 0.15 + G.bath.fear * 0.85);
    }
    G.fear += (target - G.fear) * Math.min(1, dt * (target > G.fear ? 1.6 : 0.35));
    // batimento que dá pra ouvir quando o medo passa da metade
    const bpm = 68 + G.fear * 112;
    beatT -= dt;
    if (G.fear > 0.45 && beatT <= 0) { beatT = 60 / bpm; tone(62, 40, 0.12, { type: 'sine', vol: 0.08 + G.fear * 0.14 }); tone(55, 36, 0.12, { type: 'sine', vol: 0.06 + G.fear * 0.1, t: 0.16 }); }
    const el = $('sg-fear');
    if (el) {
      const lvl = G.fear < 0.25 ? 'calmo' : G.fear < 0.5 ? 'inquieto' : G.fear < 0.75 ? 'com medo' : 'APAVORADO';
      const txt = `${lvl} · ${Math.round(bpm)} bpm`;
      if ($('sg-fear-txt').textContent !== txt) $('sg-fear-txt').textContent = txt;
      $('sg-fear-bar').style.width = `${Math.round(G.fear * 100)}%`;
      el.style.setProperty('--beat', `${(60 / bpm).toFixed(2)}s`);
      el.dataset.lvl = lvl === 'calmo' ? '0' : lvl === 'inquieto' ? '1' : lvl === 'com medo' ? '2' : '3';
    }
    $('sg-screen').style.setProperty('--fear', G.fear.toFixed(3));
  }

  // ------------------------------------------------------------------ BANHEIRO: a porta tranca sozinha e só abre na gazua
  // Quanto mais você demora, mais o medo sobe: música mais alta, luz piscando, parede sangrando, tela turva.
  // Medo no máximo = morre de susto.
  const BATH_LIMIT = 50;
  function enterBath() {
    G.bath = { t: 0, fear: 0, open: false, sweet: -70 + Math.random() * 140, pickA: 0, turn: 0, strain: 0, picks: 0, drips: [], flickT: 6 };
    setTimeout(() => { if (alive && G.room === 'banheiro') { SFX.porta(); SFX.trancada(); caption('A porta bateu atrás de você. A maçaneta não gira.', 3400); } }, 700);
    setTimeout(() => { if (alive && G.room === 'banheiro' && G.bath && !G.bath.open) caption('Tem um grampo de cabelo em cima da pia. A fechadura é velha.', 3600); }, 4600);
    startSuspense();
  }
  function leaveBath() {
    stopSuspense(1.5);
    $('sg-screen').classList.remove('bath');
  }
  function updateBath(dt) {
    if (!G.bath && G.room === 'banheiro' && G.mode === 'hotel') enterBath(); // continuou o jogo trancado no banheiro
    const B = G.bath;
    if (!B || B.open || G.room !== 'banheiro') return;
    B.t += dt;
    B.fear = Math.min(1, B.t / BATH_LIMIT);
    $('sg-screen').classList.add('bath');
    // a música sobe com o medo
    if (suspense && actx) suspense.out.gain.setTargetAtTime(0.25 + B.fear * 1.1, actx.currentTime, 0.4);
    // a luz começa a piscar cada vez mais
    B.flickT -= dt;
    if (B.fear > 0.25 && B.flickT <= 0) { startFlick(0.4 + B.fear * 1.4); B.flickT = 6 - B.fear * 5; }
    // a parede sangra: escorridos que nascem no alto e descem
    if (B.fear > 0.3 && B.drips.length < 10 + B.fear * 26 && Math.random() < dt * (0.6 + B.fear * 3)) B.drips.push({ x: Math.random(), y: 0, v: 0.02 + Math.random() * 0.05, w: 2 + Math.random() * 4 });
    for (const d of B.drips) d.y = Math.min(1.1, d.y + d.v * dt * (0.5 + B.fear));
    if (B.t >= BATH_LIMIT) bathDeath();
  }
  function drawBathFx(sx, sy) {
    const B = G.bath;
    if (!B || G.room !== 'banheiro' || B.open) return;
    const W = over.width; const H = over.height;
    octx.save();
    // a parede sangrando: uma mancha no alto, um fio que afina descendo e a gota pesada na ponta
    for (const d of B.drips) {
      const x = d.x * W; const len = d.y * H * 0.92; const w = d.w * sx * 0.35;
      octx.fillStyle = 'rgba(70,0,0,0.75)';
      octx.beginPath(); octx.ellipse(x, 0, w * 3.2, w * 2.4 + len * 0.03, 0, 0, Math.PI * 2); octx.fill();
      const gr = octx.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(80,0,0,0.85)'); gr.addColorStop(1, 'rgba(130,8,8,0.55)');
      octx.fillStyle = gr;
      octx.beginPath(); octx.moveTo(x - w, 0); octx.quadraticCurveTo(x - w * 0.2, len * 0.5, x - w * 0.35, len); octx.lineTo(x + w * 0.35, len); octx.quadraticCurveTo(x + w * 0.2, len * 0.5, x + w, 0); octx.fill();
      octx.fillStyle = 'rgba(140,10,10,0.8)';
      octx.beginPath(); octx.ellipse(x, len, w * 0.8, w * 1.2, 0, 0, Math.PI * 2); octx.fill();
    }
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.8);
    v.addColorStop(0, 'rgba(60,0,0,0)'); v.addColorStop(1, `rgba(70,0,0,${0.15 + B.fear * 0.6})`);
    octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    octx.restore();
    void sy;
  }
  // a gazua: posicione o grampo (mouse ou ←/→) e segure pra girar o miolo; perto do ponto certo ele gira mais
  function openLockpick() {
    const B = G.bath;
    if (!B || B.open) return;
    const m = modal(`<div class="sg-lock"><div class="sg-talk-name">FECHADURA VELHA</div><canvas id="sg-lockcv" width="320" height="320"></canvas><div class="sg-lock-help">mexa o mouse (ou ← →) pra posicionar o grampo · segure o clique (ou ESPAÇO) pra girar · quanto mais perto do ponto certo, mais o miolo gira · Esc solta</div></div>`, 'lock');
    G.mode = 'lock';
    const cv = m.querySelector('#sg-lockcv'); const g = cv.getContext('2d');
    let holding = false; let last = performance.now(); let tick = 0;
    const setA = (e) => { const r = cv.getBoundingClientRect(); const k = (e.clientX - r.left) / r.width; B.pickA = Math.max(-90, Math.min(90, (k - 0.5) * 200)); };
    cv.addEventListener('pointermove', setA);
    cv.addEventListener('pointerdown', (e) => { setA(e); holding = true; try { cv.setPointerCapture(e.pointerId); } catch {} });
    cv.addEventListener('pointerup', () => { holding = false; });
    const kd = (e) => { const k = e.key.toLowerCase(); if (k === ' ') { e.preventDefault(); holding = true; } if (k === 'arrowleft' || k === 'a') B.pickA = Math.max(-90, B.pickA - 4); if (k === 'arrowright' || k === 'd') B.pickA = Math.min(90, B.pickA + 4); if (k === 'escape') close(); };
    const ku = (e) => { if (e.key === ' ') holding = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    function close() { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); if (G.mode === 'lock') { closeModal(); G.mode = 'hotel'; } }
    const loop = () => {
      if (!alive || G.mode !== 'lock' || !document.getElementById('sg-lockcv')) { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); return; }
      const now = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const tol = 7;
      const off = Math.abs(B.pickA - B.sweet);
      const allowed = off <= tol ? 90 : Math.max(0, 90 * (1 - (off - tol) / 45));
      if (holding) {
        if (B.turn < allowed) { B.turn = Math.min(allowed, B.turn + 110 * dt); tick += dt; if (tick > 0.08) { tick = 0; SFX.tecla(); } }
        else if (allowed < 90) {
          B.strain += dt;
          if (B.strain > 1.3) { B.strain = 0; B.turn = 0; B.picks += 1; noise(0.08, { f: 4000, type: 'highpass', vol: 0.3 }); caption('O grampo entortou. Tem outro na pia.', 2200); }
        }
        if (B.turn >= 89.5) { solved(); return; }
      } else { B.turn = Math.max(0, B.turn - 180 * dt); B.strain = Math.max(0, B.strain - dt * 2); }
      // desenho: miolo da fechadura + grampo
      const W = cv.width; const cx = W / 2; const cy = W / 2;
      g.clearRect(0, 0, W, W);
      g.fillStyle = '#2a2622'; g.beginPath(); g.arc(cx, cy, 130, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8a7a5a'; g.beginPath(); g.arc(cx, cy, 118, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(cx, cy); g.rotate((B.turn * Math.PI) / 180 + (B.strain > 0 ? (Math.random() - 0.5) * 0.04 : 0));
      g.fillStyle = '#b8a070'; g.beginPath(); g.arc(0, 0, 80, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1a1614'; g.beginPath(); g.arc(0, -18, 16, 0, Math.PI * 2); g.fill(); g.fillRect(-7, -18, 14, 46);
      g.restore();
      // o grampo entra por baixo do buraco e mexe pros lados
      g.save(); g.translate(cx, cy + 4); g.rotate((B.pickA * Math.PI) / 180 + Math.PI + (B.strain > 0 ? (Math.random() - 0.5) * 0.06 : 0));
      g.strokeStyle = '#d8d8dc'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -150); g.stroke();
      g.restore();
      g.fillStyle = '#e8dcc0'; g.font = '14px "Special Elite", monospace'; g.textAlign = 'center';
      g.fillText(B.picks ? `grampos entortados: ${B.picks}` : 'grampo de cabelo', cx, W - 10);
      requestAnimationFrame(loop);
    };
    function solved() {
      B.open = true;
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      noise(0.1, { f: 600, vol: 0.4 }); tone(220, 160, 0.15, { type: 'square', vol: 0.08 });
      closeModal(); G.mode = 'hotel';
      leaveBath();
      caption('Clac. A fechadura cedeu. A porta tá aberta.', 3000);
    }
    loop();
  }
  async function bathDeath() {
    if (G.mode === 'dying') return;
    G.mode = 'dying';
    const m = $('sg-modal'); m.className = 'sg-modal'; m.innerHTML = '';
    // o susto: um rosto no espelho, grito e o coração parando
    const js = document.createElement('div');
    js.className = 'sg-jump';
    js.innerHTML = '<canvas width="160" height="120"></canvas>';
    $('sg-screen').appendChild(js);
    const g = js.querySelector('canvas').getContext('2d');
    g.fillStyle = '#0a0606'; g.fillRect(0, 0, 160, 120);
    g.fillStyle = '#c8bcb0'; g.beginPath(); g.ellipse(80, 62, 40, 52, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(64, 50, 9, 12, 0, 0, Math.PI * 2); g.ellipse(96, 50, 9, 12, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(80, 92, 13, 18, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#6a0000'; g.fillRect(62, 60, 3, 22); g.fillRect(95, 60, 3, 26);
    stopSuspense(0.05);
    noise(0.9, { f: 2600, type: 'bandpass', vol: 0.9, q: 0.6 }); tone(900, 300, 0.9, { type: 'sawtooth', vol: 0.3 }); tone(1300, 500, 0.8, { type: 'square', vol: 0.12 });
    await new Promise((r) => setTimeout(r, 750));
    js.remove();
    // infarto: batimento disparado e a linha reta
    for (let i = 0; i < 6; i++) tone(70, 40, 0.1, { type: 'sine', vol: 0.3, t: i * 0.18 });
    tone(880, 880, 1.6, { type: 'sine', vol: 0.06, t: 1.2 });
    await new Promise((r) => setTimeout(r, 1300));
    const back = G.lastSave ? 'Você volta pro último registro na máquina de escrever.' : 'Você ainda não registrou nada: volta pro começo, na recepção.';
    await deathScreen('Morreu de susto, trancado no banheiro.', back);
    if (!alive) return;
    restore();
    G.fear = 0.2;
    G.mode = 'hotel';
    logVoice(setOperatorRemark, 'story3_banheiro', { priority: 'action', key: true });
  }

  // ------------------------------------------------------------------ TELA DE MORTE (estilo "se fudeu")
  async function deathScreen(cause, where) {
    const scr = $('sg-screen');
    scr.classList.add('wasted');
    noise(1.4, { f: 180, type: 'lowpass', vol: 0.4 }); tone(70, 30, 1.6, { type: 'sine', vol: 0.35 });
    await new Promise((r) => setTimeout(r, 1500));
    if (!alive) return;
    const fade = $('sg-fade');
    fade.className = 'sg-fade wasted-on on';
    fade.innerHTML = `<div class="sg-wasted"><div class="sg-wasted-t">SE FUDEU</div><div class="sg-wasted-c">${cause}</div><div class="sg-wasted-w">${where}</div><button type="button" class="sg-tmenu" id="sg-dead-go">▸ continuar</button></div>`;
    tone(55, 50, 0.6, { type: 'sine', vol: 0.4 }); noise(0.3, { f: 120, type: 'lowpass', vol: 0.5 });
    await new Promise((resolve) => {
      const done = () => { window.removeEventListener('keydown', kd); resolve(); };
      const kd = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'e') { e.preventDefault(); done(); } };
      setTimeout(() => { window.addEventListener('keydown', kd); $('sg-dead-go')?.addEventListener('click', done); }, 900);
    });
    scr.classList.remove('wasted', 'bath');
    fade.className = 'sg-fade';
    fade.innerHTML = '';
  }
  function restore() {
    const s = G.lastSave || G.actStart;
    G.room = s.room; G.px = s.px; G.pz = s.pz; G.yaw = s.yaw; G.fitas = s.fitas; G.taken = new Set(s.taken);
    const keep = { folhas_10: G.flags.folhas_10, espelho_712: G.flags.espelho_712, baile: G.flags.baile, acordou: G.flags.acordou };
    G.flags = { ...s.flags, ...keep };
    G.hidden = null;
    if (awake()) {
      // ele volta pra longe: o cômodo mais distante do jogador
      placeGradimFar(15);
    }
  }

  // ------------------------------------------------------------------ TROCA DE CÔMODO
  function lockMsg(lock) {
    if (!lock) return null;
    const F = G.flags;
    if (lock === 'loide_xingado' && F.loide_xingado) return 'Trancada. Do outro lado, alguém girando a chave.';
    if (lock === 'tias_xingadas' && F.tias_xingadas) return 'Trancada. Lá dentro, duas risadas iguais.';
    if (lock === 'sem_chave_porao' && !F.chave_porao) return 'Trancada. Fechadura antiga, de chave grande.';
    if (lock === 'fundos_bar' && !F.chave_fundos) return 'O portão dos fundos tá preso com um cadeado.';
    if (lock === 'fundos_bar' && !awake()) return 'A neve acumulou do lado de fora. O portão não cede. Ainda não.';
    if (lock === 'alcapao' && !awake()) return 'O alçapão não cede. Tem neve demais em cima.';
    if (lock === 'banheiro_trancado' && G.bath && !G.bath.open) return 'A porta tá trancada. (E na fechadura pra tentar abrir)';
    return null;
  }
  let pushBack = 0;
  function tryExits() {
    for (const e of R().exits) {
      if (!inRect(G.px, G.pz, e.rect)) continue;
      if (e.to === G.backTo && G.time < G.backUntil) continue; // acabou de passar por ela: espera 1,5s pra voltar
      const msg = lockMsg(e.lock);
      if (msg) {
        if (pushBack <= 0) { caption(msg); SFX.trancada(); pushBack = 1.2; }
        // empurra de volta pra dentro
        const c = rectCenter(e.rect); const dx = G.px - c[0]; const dz = G.pz - c[1];
        const r = R(); const cx = r.w / 2 - c[0]; const cz = r.d / 2 - c[1]; const l = Math.hypot(cx, cz) || 1;
        G.px += (cx / l) * 0.25; G.pz += (cz / l) * 0.25; void dx; void dz;
        [G.px, G.pz] = nearestFree(G.room, G.px, G.pz);
        walkTo = null;
        return;
      }
      if (e.to === 'labirinto') { startMaze(); return; }
      enterRoom(e.to, e.spawn, G.room);
      return;
    }
  }
  // troca de cômodo seca, sem animação; a porta de onde você veio só deixa voltar depois de 1,5s
  const BACK_DELAY = 1.5;
  function enterRoom(id, spawn, from) {
    SFX.porta();
    const fade = $('sg-fade');
    fade.className = 'sg-fade black on quick';
    setTimeout(() => { if (alive) fade.className = 'sg-fade'; }, 260);
    if (from === 'banheiro') leaveBath();
    G.room = id;
    [G.px, G.pz] = nearestFree(id, spawn[0], spawn[1]);
    const r = ROOMS[id];
    G.yaw = Math.atan2(r.w / 2 - G.px, r.d / 2 - G.pz);
    G.hidden = null; walkTo = null; lockedDir = null;
    G.backTo = from; G.backUntil = G.time + BACK_DELAY;
    onEnter(id, from);
  }
  function onEnter(id) {
    if (G.moto && G.moto.room === id) startFlick(2);
    if (id === 'corredor' && !G.corridorFirst) {
      G.corridorFirst = 1;
      ring('moto');
      // a motoquinha passa em até 15s (roteirizado)
      setTimeout(() => { if (alive && G.mode !== 'maze') { G.moto.wait = 0; G.moto.idx = MOTO_ROUTE.indexOf('corredor'); nextMotoRoom('corredor', 'lobby'); } }, 6000);
    }
    if (id === 'banheiro') enterBath();
    if (id === 'porao' && awake()) ring('fundos');
    if (id === 'salao' && G.flags.baile) caption('As luzes do salão estão acesas. A pista tá vazia, mas a valsa continua.', 3400);
  }

  // ------------------------------------------------------------------ INTERAÇÕES
  function spotsHere() {
    return (R().spots || []).filter((s) => !(s.item && G.taken.has(s.id)) && !(s.once && G.taken.has(s.id)) && !(s.id === 'loide' && (G.flags.loide_sumiu || G.flags.loide_xingado)));
  }
  function nearestSpot() {
    let best = null; let bd = 0.95;
    for (const s of spotsHere()) { const d = Math.hypot(s.p[0] - G.px, s.p[1] - G.pz); if (d < bd) { bd = d; best = s; } }
    return best;
  }
  function interact(s) {
    if (!s) return;
    const F = G.flags;
    if (G.hidden) { G.hidden = null; caption('Você sai do esconderijo, devagar.'); return; }
    if (s.hide) { G.hidden = s; caption('Você se esconde e prende a respiração. (E pra sair)'); return; }
    if (s.item === 'fita') { G.taken.add(s.id); G.fitas += 1; caption('Uma fita de máquina de escrever, ainda na embalagem.'); SFX.folha(); return; }
    if (s.item === 'chave_porao') { G.taken.add(s.id); F.chave_porao = true; caption('Uma chave de ferro, pesada, presa num cordão. Na etiqueta: PORÃO.'); return; }
    const id = s.id;
    if (id.startsWith('maquina')) return typewriterMenu(id);
    if (id.startsWith('telefone')) return phoneAnswer();
    if (id === 'fechadura') return openLockpick();
    if (id === 'bonecas') return dolls();
    if (id === 'pasta') { G.taken.add('pasta'); F.pasta = true; G.folhas.push({ n: 1, err: 3 }, { n: 2, err: 7 }, { n: 3, err: 1 }, { n: 4, err: 10 }, { n: 5, err: 5 }); caption('A pasta do caseiro anterior: dez divisórias de latão, só cinco com folha. Na capa, a lápis, um "G". (Tab abre)', 4200); setTimeout(() => alive && ring('primeira'), 5000); return; }
    if (id === 'livro') return guestBook();
    if (id === 'foto') return photoZoom(false);
    if (id === 'chaves') { caption('O quadro de chaves. Todas no lugar. Só um gancho tá vazio, e esse não tem número embaixo.'); return; }
    if (id === 'loide') return talkLoide();
    if (id === 'tias') return talkTias();
    if (id === 'vigia') return talkVigia();
    if (id === 'porta_sem_numero') { caption('Não abre. Arrancaram a plaquinha do número e só sobrou a moldura de latão.'); SFX.trancada(); return; }
    if (id === 'porta_trancada') { caption('Trancada.'); SFX.trancada(); return; }
    if (id === 'espelho_banheiro') return mirrorGlimpse();
    if (id === 'cortina') { caption('A cortina do box tá fechada. Você decide que não precisa saber o que tem atrás.', 3200); return; }
    if (id === 'diario') return diary();
    if (id === 'caldeira') { caption('A caldeira ronca baixinho. O ponteiro tá no vermelho faz tempo, e ela não explode. Ainda.', 3400); return; }
    if (id === 'portao_bar') { caption(lockMsg('fundos_bar') || 'O portão dos fundos. Dá pro jardim de inverno.'); return; }
  }
  function talkLoide() {
    const F = G.flags;
    const opts = [
      { l: 'Aceitar uma bebida', r: () => { if (!F.bebeu) { F.bebeu = true; F.chave_fundos = true; startWaltz(); musicGain.gain.value = Math.max(musicGain.gain.value, 0.25); return '"À casa." Ele empurra o copo pelo balcão. Embaixo do copo tem uma chave pequena, com etiqueta: PORTÃO DOS FUNDOS.'; } return '"Mais uma? Por conta da casa, sempre."'; } },
      { l: 'Recusar', r: () => '"Como o senhor preferir. Tempo a gente tem."' },
      { l: 'Pedir pra anotar na conta', r: () => { F.fiado = true; return '"Mas é claro. Fica tudo anotado." Ele escreve alguma coisa num caderno de capa preta e sorri pra você.'; } },
      { l: 'Perguntar do caseiro anterior', r: () => '"O seu Gradim? Trabalhador. Trabalhador demais. Nunca tirou uma folga."' },
      { l: 'Perguntar quem mais tá no hotel', r: () => '"Só os de sempre, meu senhor. Os de sempre nunca vão embora."' },
      { l: 'Provocar ("tu é garçom de defunto?")', r: () => { F.loide_sumiu = true; closeModal(); startFlick(1); caption('O sorriso dele cresceu. A luz piscou. O bar tá vazio.', 3400); return null; } },
      { l: 'Xingar', r: () => { F.loide_xingado = true; closeModal(); startFlick(1); caption('O rosto dele não mudou. Só as luzes. Você ouviu as portas do bar e do salão trancando.', 3800); return null; } },
    ];
    talk('SEU LÓIDE, O BARMAN', '"Boa noite, seu Zé. Que bom que o senhor chegou. A casa estava guardando o seu lugar."', opts.map((o) => o.l), (i) => {
      const r = opts[i].r();
      if (r) $('sg-modal').querySelector('.sg-talk-line').textContent = r;
    });
  }
  function talkTias() {
    const F = G.flags;
    F.viuTias = true;
    const eco = F.tias_eco;
    const hello = eco ? '"Vem jogar com a gente, moço." ... ... "Vem jogar com a gente, moço."' : 'DALVA: "Moço! Vem jogar com a gente." DIRCE: "Vem jogar com a gente, moço."';
    const opts = [
      { l: 'Jogar uma rodada', r: () => { closeModal(); bingo(); return null; } },
      { l: 'Perguntar quem são elas', r: () => 'DALVA: "Eu sou a Dalva." DIRCE: "E eu sou a Dirce." DALVA: "A gente veio pro baile." DIRCE: "E ficou."' },
      { l: 'Perguntar do segundo andar', r: () => 'DALVA: "A gente não sobe lá, moço." DIRCE: "A gente desce de lá."' },
      { l: 'Provocar ("vocês são duas ou é uma com eco?")', r: () => { F.tias_eco = true; return '(Elas param de falar juntas. Uma fala. A outra repete, um segundo depois.)'; } },
      { l: 'Xingar', r: () => { F.tias_xingadas = true; closeModal(); caption('As duas viraram a cabeça ao mesmo tempo. Quando você piscou, já estava do lado de fora, com a porta trancada.', 4200); enterRoom('salao', [13.1, 2.4], 'bingo'); return null; } },
    ];
    talk('DALVA E DIRCE', hello, opts.map((o) => o.l), (i) => {
      const r = opts[i].r();
      if (r) $('sg-modal').querySelector('.sg-talk-line').textContent = r;
    });
    // o número que não tem na cartela (só som + legenda)
    setTimeout(() => {
      if (!alive) return;
      for (const [k, f] of [[0, 392], [1, 330], [2, 494]]) { tone(f, f * 0.98, 0.35, { type: 'triangle', vol: 0.06, t: k * 0.5 }); tone(f * 1.01, f, 0.35, { type: 'triangle', vol: 0.05, t: k * 0.5 + 0.015 }); }
      caption('[as duas cantam, juntas, um número que não existe na cartela]', 2800);
    }, 1500);
  }
  function bingo() {
    let t = 20; let marked = new Set(); const called = [];
    const card = () => Array.from({ length: 9 }, () => 1 + ((Math.random() * 75) | 0));
    let nums = card();
    const m = modal(`<div class="sg-bingo"><div class="sg-talk-name">BINGO DAS IRMÃS MOURA — <span id="sg-bt">20</span>s</div><div class="sg-bingo-called" id="sg-bc"></div><div class="sg-bingo-card" id="sg-bcard"></div></div>`, 'bingo');
    const draw = () => {
      $('sg-bcard').innerHTML = nums.map((n, i) => `<button type="button" class="sg-bnum ${marked.has(i) ? 'on' : ''}" data-i="${i}">${n}</button>`).join('');
      $('sg-bcard').querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { marked.add(Number(b.dataset.i)); draw(); }));
      $('sg-bc').textContent = called.join(' · ');
    };
    draw();
    // a cartela muda quando você olha pra outra coisa
    m.querySelector('#sg-bcard').addEventListener('pointerleave', () => { nums = card(); marked = new Set([...marked].filter(() => Math.random() < 0.3)); draw(); });
    const iv = setInterval(() => {
      if (!alive || !document.getElementById('sg-bt')) { clearInterval(iv); return; }
      t -= 1; $('sg-bt').textContent = t;
      if (t % 2 === 0) { const n = Math.random() < 0.5 ? nums[(Math.random() * 9) | 0] : 1 + ((Math.random() * 75) | 0); called.push(n); SFX.tecla(); draw(); }
      if (t <= 0) {
        clearInterval(iv);
        G.flags.dedal = true;
        m.querySelector('.sg-bingo').innerHTML = '<div class="sg-talk-line">DALVA: "Ai, que pena, moço. Quase." DIRCE: "Quase." A Dalva põe um dedal de prata na sua mão. "Pra próxima rodada."</div><button type="button" class="sg-opt" id="sg-bok">ok</button>';
        $('sg-bok').addEventListener('click', closeModal);
      }
    }, 1000);
  }
  function talkVigia() {
    if (awake()) { caption('A porta da câmara fria tá escancarada. Lá dentro, só gelo e uma cadeira vazia.'); return; }
    SFX.vigia();
    const opts = [
      { l: 'Perguntar quem é ele', r: () => '"Gradim. Caseiro." (Uma pausa comprida.) "A gente sempre foi o caseiro, rapaz. Tu só chegou atrasado."' },
      { l: 'Perguntar o que aconteceu', r: () => '"A máquina pedia folha. Eu dava folha. Uma por dia. Aí ela começou a pedir mais."' },
      { l: 'Pedir um conselho', r: () => '"No jardim, não anda pra frente. Quem anda pra frente deixa rastro."' },
      { l: 'Mentir ("o gerente mandou te soltar")', r: () => '(Ele ri. A risada embaça o vidro por dentro.)' },
      { l: 'Provocar ("tu não deu conta do serviço")', r: () => { G.flags.gradim_provocado = true; if (G.saves >= 2) setTimeout(() => alive && wakeGradim(), 1500); return '(Ele abre os olhos.)'; } },
    ];
    talk('PELA VIGIA EMBAÇADA', '"Rapaz... eu só vim consertar a caldeira. Só isso."', opts.map((o) => o.l), (i) => {
      $('sg-modal').querySelector('.sg-talk-line').textContent = opts[i].r();
    });
  }
  function dolls() {
    const n = G.dollN || 0;
    G.dollN = n + 1;
    if (n === 0) caption('Duas bonecas de pano iguaizinhas, sentadas lado a lado no fim do corredor. Vestidinho azul, laço no cabelo. Parecem esperar alguém.', 4600);
    else if (n === 1) {
      [72, 76, 79, 76, 72].forEach((m, i) => tone(440 * Math.pow(2, (m - 69) / 12), 440 * Math.pow(2, (m - 69) / 12), 0.3, { type: 'sine', vol: 0.05, t: i * 0.28 }));
      caption('Uma delas tem uma cordinha nas costas. Você puxa. "Vem brincar com a gente... pra sempre... pra sem—" A pilha acabou.', 5200);
    } else if (n === 2) caption('Na etiqueta do pé: "GÊMEAS DE PANO. Vendidas só em par. Não separe as irmãs."', 4200);
    else if (n === 3) { G.dollsTurned = true; caption('Você vira as duas de cara pra parede. Pronto. Bem melhor assim.', 3600); }
    else caption(G.dollsTurned ? 'Elas continuam de cara pra parede. Por enquanto.' : 'Elas estão de frente pra você de novo. Você decide não perguntar.', 3600);
  }
  function guestBook() {
    const rows = [
      ['Família Bertolini', 'quarto 12', '27/12/1958'],
      ['Sr. e Sra. Fagundes', 'quarto 21', '28/12/1958'],
      ['Dalva e Dirce Moura', 'quarto 14', '29/12/1958'],
      ['Orquestra Serrana (7 músicos)', 'anexo', '30/12/1958'],
      ['Gradim', 'quarto do caseiro', '—'],
    ];
    if (G.flags.fiado) rows.push(['J. ......', 'quarto do caseiro', '31/12/1958']);
    modal(`<div class="sg-sheet book"><div class="sg-sheet-h">LIVRO DE HÓSPEDES</div>${rows.map((r) => `<div class="sg-book-row"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span></div>`).join('')}<div class="sg-hand">(depois de 31/12/1958, as páginas estão em branco.)</div><button type="button" class="sg-opt ghost" id="sg-x">fechar</button></div>`, 'paper');
    $('sg-x').addEventListener('click', closeModal);
  }
  function diary() {
    modal(`<div class="sg-sheet diary"><div class="sg-sheet-h">diário do Gradim</div>
      <div class="sg-hand">dia 2 — caldeira boa, lenha pra um mês. o salão faz barulho de noite. deve ser o vento.</div>
      <div class="sg-hand">dia 5 — achei o livro de hóspedes. o último réveillon foi em 58. depois disso, nada.</div>
      <div class="sg-hand">dia 9 — bati uma folha na máquina da recepção, só pra testar. no outro dia tinha outra embaixo da minha. a mesma frase.</div>
      <div class="sg-hand">dia 14 — ela pede folha. eu dou.</div>
      <div class="sg-hand">dia ?? — a porta do 2º andar não tem número. no espelho do banheiro, tem.</div>
      <div class="sg-hand">dia ?? — já tá quase na hora do baile.</div>
      <button type="button" class="sg-opt ghost" id="sg-x">fechar</button></div>`, 'paper');
    $('sg-x').addEventListener('click', closeModal);
  }
  function photoZoom(withZe) {
    const cv = drawPhoto(withZe);
    const m = modal(`<div class="sg-photo ${withZe ? 'final' : ''}"><canvas width="128" height="64"></canvas>${withZe ? '' : '<button type="button" class="sg-opt ghost" id="sg-x">fechar</button>'}</div>`, 'photo');
    const pc = m.querySelector('canvas'); pc.width = cv.width; pc.height = cv.height; pc.getContext('2d').drawImage(cv, 0, 0);
    if (!withZe) { $('sg-x').addEventListener('click', closeModal); caption('Baile de Inverno, 31.12.1958. Na primeira fila, um espaço vazio, como se faltasse alguém.', 3600); }
    return m;
  }
  function mirrorGlimpse() {
    const m = modal('<div class="sg-glimpse"><canvas width="160" height="120"></canvas></div>', 'glimpse');
    const g = m.querySelector('canvas').getContext('2d');
    g.fillStyle = '#5a7a80'; g.fillRect(0, 0, 160, 120);
    g.fillStyle = '#cea07e'; g.fillRect(56, 34, 48, 54);
    g.fillStyle = '#787c80'; g.fillRect(52, 18, 56, 24);
    g.fillStyle = '#2a1a14'; g.fillRect(66, 56, 8, 5); g.fillRect(86, 56, 8, 5); g.fillRect(70, 74, 20, 3);
    g.fillStyle = '#684228'; g.fillRect(40, 88, 80, 32);
    setTimeout(() => { if (alive) { closeModal(); caption('No espelho, por um segundo: um homem cansado, de gorro. Você.', 3200); } }, 1300);
  }

  // ------------------------------------------------------------------ ENTRADA DE CONTROLE
  const keys = new Set();
  let lockedDir = null; let lastSig = ''; let lastCamKey = '';
  let walkTo = null; let walkSpot = null;
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    if (k === 'tab') { e.preventDefault(); if (G.mode === 'hotel') openPasta(); else if (G.mode === 'modal' && $('sg-modal').classList.contains('pasta')) closeModal(); return; }
    if (k === 'escape' && G.mode === 'modal' && !$('sg-modal').classList.contains('typing')) { closeModal(); return; }
    if (G.mode === 'phone') {
      if (k === 'escape') { pickTopic('tchau'); return; }
      if (/^[1-9]$/.test(k)) { const b = document.querySelectorAll('#sg-phone-opts [data-t]')[Number(k) - 1]; if (b) b.click(); return; }
    }
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    audio();
    keys.add(k);
    if (G.mode === 'hotel' && (k === 'e' || k === 'enter')) interact(G.hidden || nearestSpot());
    if (G.mode === 'maze' && k === ' ') mazeJump();
    if (G.mode === 'maze' && (k === 'e' || k === 'enter')) mazeUse();
  };
  const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
  const onBlur = () => keys.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  const toScreen = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * RW, y: ((e.clientY - r.top) / r.height) * RH }; };
  let lastTap = 0;
  over.addEventListener('pointerdown', (e) => {
    audio();
    const p = toScreen(e);
    const now = performance.now(); const dbl = now - lastTap < 300; lastTap = now;
    if (G.mode === 'maze') { mazeTap(p, dbl); return; }
    if (G.mode !== 'hotel') return;
    // clicou perto de algo usável: vai até lá e usa
    for (const s of spotsHere()) { const q = project(curCam, [s.p[0], 0.4, s.p[1]]); if (q && Math.hypot(q.x - p.x, q.y - p.y) < 16) { walkTo = s.p.slice(); walkSpot = s; G.running = dbl; return; } }
    const f = screenToFloor(curCam, p.x, p.y, 0);
    if (f) { walkTo = [f[0], f[2]]; walkSpot = null; G.runTap = dbl; }
  });
  $('sg-t-use').addEventListener('click', () => { if (G.mode === 'hotel') interact(G.hidden || nearestSpot()); else if (G.mode === 'maze') mazeUse(); });
  $('sg-t-run').addEventListener('pointerdown', () => keys.add('shift'));
  $('sg-t-run').addEventListener('pointerup', () => keys.delete('shift'));
  $('sg-t-back').addEventListener('pointerdown', () => keys.add('c'));
  $('sg-t-back').addEventListener('pointerup', () => keys.delete('c'));
  $('sg-t-jump').addEventListener('click', () => mazeJump());
  if (matchMedia('(pointer: coarse)').matches) $('sg-touch').classList.add('on');

  // ------------------------------------------------------------------ MOVIMENTO NO HOTEL (relativo à câmera; a direção segura no corte)
  let curCam = null;
  function updatePlayer(dt) {
    if (G.hidden) { G.moving = false; return; }
    let ix = 0; let iy = 0;
    if (keys.has('w') || keys.has('arrowup')) iy += 1;
    if (keys.has('s') || keys.has('arrowdown')) iy -= 1;
    if (keys.has('d') || keys.has('arrowright')) ix += 1;
    if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
    const sig = `${ix},${iy}`;
    const camKey = `${G.room}|${G.camIdx}`;
    let dir = null;
    if (ix || iy) {
      walkTo = null;
      // regra do RE remake: se a câmera cortou com a tecla apertada, a direção antiga continua valendo
      if (sig !== lastSig || !lockedDir) {
        const fx = curCam.f[0]; const fz = curCam.f[2]; const fl = Math.hypot(fx, fz) || 1;
        const rx = curCam.r[0]; const rz = curCam.r[2]; const rl = Math.hypot(rx, rz) || 1;
        const dx = (rx / rl) * ix + (fx / fl) * iy; const dz = (rz / rl) * ix + (fz / fl) * iy;
        const l = Math.hypot(dx, dz) || 1;
        lockedDir = [dx / l, dz / l];
      }
      dir = lockedDir;
    } else if (walkTo) {
      const dx = walkTo[0] - G.px; const dz = walkTo[1] - G.pz; const d = Math.hypot(dx, dz);
      if (d < (walkSpot ? 0.7 : 0.12)) { walkTo = null; if (walkSpot) { const s = walkSpot; walkSpot = null; interact(s); } G.runTap = false; }
      else dir = [dx / d, dz / d];
      lockedDir = null;
    } else lockedDir = null;
    lastSig = sig; lastCamKey = camKey;
    G.running = keys.has('shift') || (!!walkTo && G.runTap);
    // aceleração suave (sem "patinar" no começo nem parar seco)
    const target = dir ? (G.running ? 3.0 : 1.8) : 0;
    G.vel = (G.vel || 0) + (target - (G.vel || 0)) * Math.min(1, dt * (target > (G.vel || 0) ? 9 : 14));
    if (dir) G.lastDir = dir;
    const md = G.lastDir;
    let moved = 0;
    if (md && G.vel > 0.02) {
      const sp = G.vel * dt;
      const ox = G.px; const oz = G.pz;
      moveIn(G.room, { get x() { return G.px; }, set x(v) { G.px = v; }, get z() { return G.pz; }, set z(v) { G.pz = v; } }, md[0] * sp, md[1] * sp);
      moved = Math.hypot(G.px - ox, G.pz - oz);
      // de cara na parede (ou raspando nela devagar): para de andar em vez de ficar marchando no lugar
      if (moved < sp * 0.4) { G.px = ox; G.pz = oz; moved = 0; G.vel *= 0.3; if (walkTo) walkTo = null; }
    }
    if (dir) {
      // vira suave pro lado que vai
      const want = Math.atan2(dir[0], dir[1]);
      let d = want - G.yaw; d = ((d + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      G.yaw += d * Math.min(1, dt * 14);
    }
    // a perna acompanha a distância de verdade (um passo = 0,7 m), então o pé não escorrega
    G.phase += (moved / (G.running ? 0.95 : 0.7)) * Math.PI;
    G.moveAmt = (G.moveAmt || 0) + ((moved > 0.0005 ? 1 : 0) - (G.moveAmt || 0)) * Math.min(1, dt * 10);
    G.moving = moved > 0.0005;
    if (G.moving) {
      const stepNow = Math.floor(G.phase / Math.PI);
      if (stepNow !== G.lastStep) { G.lastStep = stepNow; SFX.passo(); }
    }
    pushBack -= dt;
    tryExits();
  }

  // ------------------------------------------------------------------ DESENHO DO HOTEL
  function renderHotel(dt) {
    G.camIdx = pickCam();
    const bg = getBg(G.room, G.camIdx);
    curCam = bg.cam;
    // pisca da luz
    let dark = false;
    if (G.flick > 0) {
      G.flick -= dt; G.flickNext -= dt;
      if (G.flickNext <= 0) { G.flickDark = Math.random() < 0.72; G.flickNext = 0.05 + Math.random() * 0.14; }
      dark = G.flickDark;
      if (G.flick <= 0) G.flickDark = false;
    }
    copyTarget(dark ? bg.dark : bg.lit, frame);
    const lights = roomLights(G.room, dark);
    // NPCs
    const r = R();
    if (G.room === 'bar' && !G.flags.loide_sumiu && !G.flags.loide_xingado && r.npc) drawActor(LOIDE, { ...idlePose(), armL: -0.5, armR: -0.5, elbowL: -0.9, elbowR: -0.9 }, r.npc.p[0], r.npc.p[1], 0, lights);
    if (G.room === 'salao' && G.flags.baile && !G.flags.loide_sumiu && !G.flags.loide_xingado) drawActor(LOIDE, { ...idlePose(), armR: -0.9, elbowR: -0.6 }, 7.5, 3.4, Math.PI * 0.8, lights);
    if (G.room === 'bingo' && !G.flags.tias_xingadas) { drawActor(TIA, {}, 2.3, 2.55, Math.PI / 2, lights); drawActor(TIA, {}, 4.9, 2.55, -Math.PI / 2, lights); }
    // as duas bonecas no fim do corredor (se você vira elas pra parede, quando você volta elas estão de frente de novo)
    if (G.room === 'corredor') {
      if (G.dollsTurned && G.camIdx !== 2) G.dollsTurned = false;
      const yaw = G.dollsTurned ? 0 : Math.PI;
      drawActor(DOLL, {}, 1.6, 13.55, yaw, lights, 0.9); drawActor(DOLL, {}, 2.4, 13.55, yaw, lights, 0.9);
    }
    // motoquinha
    if (G.moto && G.moto.room === G.room && G.moto.wait <= 0) drawActor(MOTO, {}, G.moto.x, G.moto.z, G.moto.yaw, lights);
    // Gradim
    const g = G.grad;
    if (g && g.state !== 'dormindo' && g.room === G.room) drawActor(GRADIM, walkPose(g.ph, g.moveAmt || 0, g.state === 'caca'), g.x, g.z, g.yaw, lights, 1.05, [0.82, 0.9, 1.08]);
    // o caseiro (você)
    if (!G.hidden) drawActor(ZE, walkPose(G.phase, G.moveAmt || 0, G.running), G.px, G.pz, G.yaw, lights);
    present(frame, img);
    ctx.putImageData(img, 0, 0);
    drawOverlay(dark);
  }
  function sizeOverlay() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr); const h = Math.round(r.height * dpr);
    if (over.width !== w || over.height !== h) { over.width = w; over.height = h; }
    return { sx: w / RW, sy: h / RH };
  }
  function drawOverlay(dark) {
    const { sx, sy } = sizeOverlay();
    octx.clearRect(0, 0, over.width, over.height);
    if (!['hotel', 'modal', 'lock', 'phone', 'dying'].includes(G.mode)) return;
    drawBathFx(sx, sy);
    // o espelho do 2º andar: só no pisca, só da câmera do meio
    const r = R();
    if (G.room === 'corredor' && G.camIdx === 1 && dark && r.mirror) {
      const pts = r.mirror.corners.map((c) => project(curCam, c));
      if (pts.every(Boolean)) {
        const xs = pts.map((p) => p.x * sx); const ys = pts.map((p) => p.y * sy);
        const x0 = Math.min(...xs); const x1 = Math.max(...xs); const y0 = Math.min(...ys); const y1 = Math.max(...ys);
        const w = x1 - x0; const h = y1 - y0;
        octx.save();
        octx.fillStyle = 'rgba(120,150,160,0.35)'; octx.fillRect(x0, y0, w, h);
        // a plaquinha que a porta de verdade não tem, refletida
        const pw = w * 0.8; const ph = h * 0.36; const px = x0 + (w - pw) / 2; const py = y0 + h * 0.26;
        octx.fillStyle = '#b8902e'; octx.fillRect(px, py, pw, ph);
        octx.strokeStyle = '#4a3a10'; octx.lineWidth = Math.max(1, w * 0.02); octx.strokeRect(px, py, pw, ph);
        octx.translate(px + pw / 2, py + ph / 2); octx.scale(-1, 1);
        octx.fillStyle = '#2a1e08'; octx.font = `${Math.round(ph * 0.82)}px "Alfa Slab One", Georgia, serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
        octx.fillText('217', 0, ph * 0.04);
        octx.restore();
        G.mirrorSeen += 1 / 60;
        if (G.mirrorSeen >= 1 && !G.flags.espelho_712) G.flags.espelho_712 = true;
      }
    }
    // a vigia da câmara fria (o Gradim sentado, congelado)
    if (G.room === 'cozinha' && r.vigia && !awake()) {
      const p = project(curCam, r.vigia);
      if (p) { const rad = 7 * sx; octx.save(); octx.beginPath(); octx.arc(p.x * sx, p.y * sy, rad, 0, Math.PI * 2); octx.clip(); octx.fillStyle = 'rgba(200,215,225,0.6)'; octx.fillRect(p.x * sx - rad, p.y * sy - rad, rad * 2, rad * 2); octx.fillStyle = 'rgba(70,84,100,0.7)'; octx.beginPath(); octx.arc(p.x * sx, p.y * sy + rad * 0.2, rad * 0.45, 0, Math.PI * 2); octx.fill(); octx.restore(); }
    }
    // dica do que dá pra usar
    if (G.mode === 'hotel') {
      const s = G.hidden ? null : nearestSpot();
      if (s) {
        const p = project(curCam, [s.p[0], 1.2, s.p[1]]);
        if (p) {
          const txt = `E · ${s.id.startsWith('telefone') && G.phone.ring ? 'Atender o telefone' : s.label}`;
          octx.font = `${Math.round(7 * sy)}px "Special Elite", monospace`;
          const tw = octx.measureText(txt).width;
          const x = Math.min(over.width - tw - 8, Math.max(4, p.x * sx - tw / 2)); const y = Math.max(14 * sy, p.y * sy);
          octx.fillStyle = 'rgba(0,0,0,0.7)'; octx.fillRect(x - 4, y - 8 * sy, tw + 8, 10 * sy);
          octx.fillStyle = '#e8dcc0'; octx.fillText(txt, x, y);
        }
        $('sg-t-use').classList.add('show');
      } else $('sg-t-use').classList.toggle('show', !!G.hidden);
    }
  }

  // ------------------------------------------------------------------ LABIRINTO (de cima, com dithering)
  const mz = document.createElement('canvas'); mz.width = RW; mz.height = RH;
  const mg = mz.getContext('2d', { willReadFrequently: true });
  const CELL = 16;
  const cellAt = (x, y) => (MAZE[Math.floor(y)] || '')[Math.floor(x)] || '#';
  const solidCell = (c) => c === '#' || c === 'h';
  function mazeFree(x, y) {
    const r = 0.28;
    for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (solidCell(cellAt(x + ox, y + oy))) return false;
    return true;
  }
  function startMaze() {
    G.mode = 'maze';
    const fade = $('sg-fade'); fade.className = 'sg-fade black on'; setTimeout(() => { if (alive) fade.className = 'sg-fade'; }, 600);
    if (windGain) windGain.gain.value = 0.4;
    if (musicGain) musicGain.gain.value = 0;
    $('sg-touch').classList.add('maze-on');
    let ex = 1; let ey = 1;
    MAZE.forEach((row, y) => { const x = row.indexOf('E'); if (x >= 0) { ex = x; ey = y; } });
    G.maze = { x: ex + 0.5, y: ey + 0.5, face: [0, 1], prints: [], gx: ex + 0.5, gy: ey + 0.5, gState: 'espera', gT: 6, gIdx: 0, gPh: 0, distAcc: 0, jump: 0, gateT: 0, open: false, start: [ex + 0.5, ey + 0.5], t: 0 };
    caption('O jardim de inverno. Cerca viva até onde a vista alcança.', 3400);
  }
  function mazeTap(p, dbl) {
    const M = G.maze; if (!M) return;
    const camX = M.x * CELL - RW / 2; const camY = M.y * CELL - RH / 2;
    M.tapTo = [(p.x + camX) / CELL, (p.y + camY) / CELL]; M.tapRun = dbl;
  }
  function mazeJump() {
    const M = G.maze; if (!M || M.jump > 0) return;
    // pulo de lado por cima da cerca baixa (h)
    const dirs = [M.face, [M.face[1], -M.face[0]], [-M.face[1], M.face[0]], [0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const d of dirs) {
      const ax = Math.round(d[0]); const ay = Math.round(d[1]);
      if (!ax && !ay) continue;
      const cx = Math.floor(M.x) + ax; const cy = Math.floor(M.y) + ay;
      if (cellAt(cx, cy) === 'h' && !solidCell(cellAt(cx + ax, cy + ay))) {
        M.jump = 0.45; M.jFrom = [M.x, M.y]; M.jTo = [cx + ax + 0.5, cy + ay + 0.5];
        noise(0.2, { f: 900, vol: 0.12 });
        return;
      }
    }
  }
  function mazeUse() {
    const M = G.maze; if (!M) return;
    if (cellAt(M.x + 1, M.y) === 'G' || cellAt(M.x, M.y) === 'G' || Math.hypot(M.x - 20.5, M.y - 19.5) < 1.6) {
      if (M.gState !== 'congelado') { caption('O portão não abre. E tem alguém vindo.'); SFX.trancada(); return; }
      if (!M.open) { M.open = true; caption('O portão cedeu.'); SFX.porta(); setTimeout(() => alive && startEnd(), 1600); }
    }
  }
  function deadEndDepth(cx, cy) {
    // quantos passos até uma bifurcação, contando só células abertas
    const open = (x, y) => !solidCell(cellAt(x, y));
    const nbs = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => open(a, b));
    if (nbs(cx, cy).length !== 1) return 0;
    let px = cx; let py = cy; let [x, y] = nbs(cx, cy)[0]; let depth = 1;
    while (depth < 30) { const n = nbs(x, y).filter(([a, b]) => !(a === px && b === py)); if (n.length !== 1) break; px = x; py = y; [x, y] = n[0]; depth += 1; }
    return depth;
  }
  function mazeCatch() {
    const M = G.maze;
    SFX.pego();
    G.mode = 'mazecaught';
    deathScreen('Ele seguiu as suas pegadas na neve.', 'Você volta pra entrada do labirinto. Ele anda em cima das suas pegadas, uma por uma, até onde elas acabam.').then(() => {
      if (!alive) return;
      Object.assign(M, { x: M.start[0], y: M.start[1], prints: [], gx: M.start[0], gy: M.start[1], gState: 'espera', gT: 6, gIdx: 0, sniff: null });
      G.mode = 'maze';
    });
  }
  function updateMaze(dt) {
    const M = G.maze;
    M.t += dt;
    // jogador
    if (M.jump > 0) {
      M.jump -= dt;
      const k = 1 - Math.max(0, M.jump) / 0.45;
      M.x = M.jFrom[0] + (M.jTo[0] - M.jFrom[0]) * k; M.y = M.jFrom[1] + (M.jTo[1] - M.jFrom[1]) * k;
      if (M.jump <= 0) { M.x = M.jTo[0]; M.y = M.jTo[1]; }
    } else {
      let ix = 0; let iy = 0;
      if (keys.has('w') || keys.has('arrowup')) iy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) iy += 1;
      if (keys.has('d') || keys.has('arrowright')) ix += 1;
      if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
      if (!ix && !iy && M.tapTo) { const dx = M.tapTo[0] - M.x; const dy = M.tapTo[1] - M.y; const d = Math.hypot(dx, dy); if (d < 0.15) M.tapTo = null; else { ix = dx / d; iy = dy / d; } }
      const back = keys.has('c');
      const run = !back && (keys.has('shift') || (M.tapTo && M.tapRun));
      if (ix || iy) {
        const l = Math.hypot(ix, iy); ix /= l; iy /= l;
        if (!back) M.face = [ix, iy];
        const sp = (back ? 1.1 : run ? 3.5 : 2.3) * dt;
        const ox = M.x; const oy = M.y;
        if (mazeFree(M.x + ix * sp, M.y)) M.x += ix * sp;
        if (mazeFree(M.x, M.y + iy * sp)) M.y += iy * sp;
        const moved = Math.hypot(M.x - ox, M.y - oy);
        M.distAcc += moved;
        if (M.distAcc > 0.45) {
          M.distAcc = 0;
          const onStone = cellAt(M.x, M.y) === '=';
          let fits = null;
          if (back) for (let i = M.prints.length - 1; i >= 0; i--) { const p = M.prints[i]; if (Math.hypot(p.x - M.x, p.y - M.y) < 0.38) { fits = p; break; } }
          if (fits) { fits.glow = 0.6; SFX.estalo(); }
          else if (!onStone) { M.prints.push({ x: M.x, y: M.y, a: Math.atan2(M.face[1], M.face[0]), t: M.t, back }); SFX.passoNeve(); }
        }
      }
    }
    // a neve cobre pegada velha (~90s)
    M.prints = M.prints.filter((p) => M.t - p.t < 90);
    // o Gradim segue a lista de pegadas, ponto por ponto
    if (M.gState === 'espera') { M.gT -= dt; if (M.gT <= 0) { M.gState = 'trilha'; M.gIdx = 0; caption('Passos pesados na neve, atrás de você.', 2800); } }
    else if (M.gState === 'trilha' || M.gState === 'fareja') {
      const sp = (M.gState === 'trilha' ? 2.55 : 2.2) * dt;
      M.gPh += dt * 8;
      let tx; let ty;
      if (M.gState === 'trilha') {
        const P = M.prints;
        // primeira pegada ainda não alcançada
        if (M.gIdx >= P.length) M.gIdx = Math.max(0, P.length - 1);
        const cur = P[M.gIdx];
        if (!cur) { M.gState = 'fareja'; }
        else {
          tx = cur.x; ty = cur.y;
          if (Math.hypot(cur.x - M.gx, cur.y - M.gy) < 0.25) {
            const nxt = P[M.gIdx + 1];
            if (nxt && Math.hypot(nxt.x - cur.x, nxt.y - cur.y) < 1.6) M.gIdx += 1;
            else {
              // a trilha acabou aqui. num beco fundo, ele acha que você tá ali: senta e espera.
              const far = Math.hypot(M.x - M.gx, M.y - M.gy) > 2.5;
              if (far && deadEndDepth(Math.floor(cur.x), Math.floor(cur.y)) >= 3) {
                M.gState = 'congelado'; M.frozenT = 0;
                caption('Os passos pararam. Ele sentou no fim da trilha, e a neve começou a cobrir.', 3600);
                SFX.vigia();
              } else M.gState = 'fareja';
            }
          }
        }
      }
      if (M.gState === 'fareja') {
        // vai atrás do jogador pelo caminho (ele pula cerca baixa também)
        const path = mazePath([Math.floor(M.gx), Math.floor(M.gy)], [Math.floor(M.x), Math.floor(M.y)]);
        const n = path[1] || path[0];
        tx = n[0] + 0.5; ty = n[1] + 0.5;
        // reencontrou pegada nova perto: volta pra trilha
        const P = M.prints;
        for (let i = P.length - 1; i > M.gIdx; i--) if (Math.hypot(P[i].x - M.gx, P[i].y - M.gy) < 0.9) { M.gIdx = i; M.gState = 'trilha'; break; }
      }
      if (tx !== undefined) {
        const dx = tx - M.gx; const dy = ty - M.gy; const d = Math.hypot(dx, dy);
        if (d > 0.01) { const k = Math.min(sp, d) / d; M.gx += dx * k; M.gy += dy * k; M.gFace = Math.atan2(dy, dx); }
      }
      M.gStep = (M.gStep || 0) - dt;
      if (M.gStep <= 0) { M.gStep = 0.42; const d = Math.hypot(M.x - M.gx, M.y - M.gy); SFX.passoPesado(Math.max(0.1, 1 - d / 10), Math.max(-1, Math.min(1, (M.gx - M.x) / 6))); }
      if (Math.hypot(M.x - M.gx, M.y - M.gy) < 0.5) mazeCatch();
    } else if (M.gState === 'congelado') M.frozenT += dt;
  }
  function mazePath(a, b) {
    const key = (p) => p[0] + ',' + p[1];
    const prev = new Map([[key(a), null]]); const q = [a];
    while (q.length) {
      const c = q.shift();
      if (c[0] === b[0] && c[1] === b[1]) { const path = [c]; let k = prev.get(key(c)); while (k) { path.unshift(k); k = prev.get(key(k)); } return path; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let n = [c[0] + dx, c[1] + dy];
        const ch = cellAt(n[0], n[1]);
        if (ch === 'h') { const j = [n[0] + dx, n[1] + dy]; if (!solidCell(cellAt(j[0], j[1]))) n = j; else continue; } else if (solidCell(ch)) continue;
        if (!prev.has(key(n))) { prev.set(key(n), c); q.push(n); }
      }
    }
    return [a];
  }
  const snowFlakes = Array.from({ length: 70 }, () => ({ x: Math.random() * RW, y: Math.random() * RH, s: 0.5 + Math.random() }));
  function renderMaze(dt) {
    const M = G.maze;
    const camX = Math.round(M.x * CELL - RW / 2); const camY = Math.round(M.y * CELL - RH / 2);
    const g = mg;
    g.fillStyle = '#c8ced4'; g.fillRect(0, 0, RW, RH);
    const c0 = Math.floor(camX / CELL) - 1; const r0 = Math.floor(camY / CELL) - 1;
    for (let y = r0; y < r0 + RH / CELL + 3; y++) for (let x = c0; x < c0 + RW / CELL + 3; x++) {
      const ch = y < 0 ? ((DEMO[y + 4] || '')[x] || '#') : y >= MAZE.length || x < 0 || x >= MAZE[0].length ? '#' : cellAt(x, y);
      const sx = x * CELL - camX; const sy = y * CELL - camY;
      if (ch === '=') { g.fillStyle = '#7c8088'; g.fillRect(sx, sy, CELL, CELL); g.fillStyle = '#5c6068'; g.fillRect(sx, sy + CELL - 2, CELL, 2); g.fillRect(sx + CELL - 2, sy, 2, CELL); }
      else if (ch === 'G') { g.fillStyle = '#3a3a3e'; g.fillRect(sx, sy, CELL, CELL); g.fillStyle = M.open ? '#c8ced4' : '#5a5a62'; for (let i = 2; i < CELL; i += 4) g.fillRect(sx + i, sy, 2, CELL); }
      else if (ch === '#' || ch === 'h') {
        const low = ch === 'h';
        g.fillStyle = low ? '#3e6a46' : '#1e3a24'; g.fillRect(sx, sy, CELL, CELL);
        g.fillStyle = low ? '#5a8a60' : '#2c4e32'; g.fillRect(sx + 1, sy + 1, CELL - 2, CELL - (low ? 6 : 4));
        g.fillStyle = '#e4e8ec'; g.fillRect(sx + 1, sy + 1, CELL - 2, low ? 3 : 5);
      } else {
        g.fillStyle = (x + y) & 1 ? '#d2d8de' : '#ccd2d8'; g.fillRect(sx, sy, CELL, CELL);
      }
    }
    // a trilha velha do próprio Gradim na entrada (ensina sem texto): entra num beco, volta pisando nas mesmas pegadas e pula pra pedra
    // (fica fora do labirinto, em cima: é só pra olhar)
    const foot = (x, y, a, alpha) => { g.save(); g.translate(x * CELL - camX, y * CELL - camY); g.rotate(a + Math.PI / 2); g.fillStyle = `rgba(80,90,104,${alpha})`; g.beginPath(); g.ellipse(-2.5, 0, 1.8, 3, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(2.5, 1.5, 1.8, 3, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
    for (let x = 8.6; x >= 3.6; x -= 0.5) foot(x, -2.5, Math.PI, 0.32); // entrou até o fundo do beco
    for (let x = 3.7; x <= 6.4; x += 0.5) foot(x + 0.06, -2.46, Math.PI, 0.5); // voltou de costas pisando nas mesmas
    foot(6.5, -0.5, Math.PI / 2, 0.4); // pulou de lado pra pedra
    // pegadas
    for (const p of M.prints) {
      const age = (M.t - p.t) / 90;
      g.save(); g.translate(p.x * CELL - camX, p.y * CELL - camY); g.rotate(p.a + Math.PI / 2);
      g.fillStyle = p.glow > 0 ? `rgba(200,230,255,${0.9})` : `rgba(70,78,90,${0.75 * (1 - age)})`;
      g.beginPath(); g.ellipse(-2.5, 0, 1.8, 3, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(2.5, 1.5, 1.8, 3, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      if (p.glow > 0) p.glow -= dt;
    }
    // o Gradim
    if (M.gState !== 'espera') {
      const gx = M.gx * CELL - camX; const gy = M.gy * CELL - camY;
      g.save(); g.translate(gx, gy);
      if (M.gState === 'congelado') {
        g.fillStyle = '#5a6a7a'; g.beginPath(); g.arc(0, 0, 6, 0, Math.PI * 2); g.fill();
        g.fillStyle = `rgba(228,232,236,${Math.min(0.9, M.frozenT / 8)})`; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill();
      } else {
        g.rotate((M.gFace || 0) + Math.PI / 2);
        g.fillStyle = '#46546a'; g.fillRect(-6, -4, 12, 8);
        g.fillStyle = '#ce9e7e'; g.beginPath(); g.arc(0, 0, 3.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#aab0b8'; g.fillRect(6, -2 + Math.sin(M.gPh) * 2, 6, 3);
      }
      g.restore();
    }
    // você
    {
      const px = M.x * CELL - camX; const py = M.y * CELL - camY;
      const lift = M.jump > 0 ? Math.sin((1 - M.jump / 0.45) * Math.PI) * 6 : 0;
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(px, py + 2, 5, 3, 0, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(px, py - lift); g.rotate(Math.atan2(M.face[1], M.face[0]) + Math.PI / 2);
      g.fillStyle = '#684228'; g.fillRect(-5, -3, 10, 7);
      g.fillStyle = '#787c80'; g.beginPath(); g.arc(0, 0, 3.4, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    // neve caindo + escuro nas bordas
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (const f of snowFlakes) { f.y += f.s * 30 * dt; f.x += Math.sin(M.t + f.s * 9) * 8 * dt; if (f.y > RH) { f.y = -2; f.x = Math.random() * RW; } g.fillRect(f.x, f.y, f.s > 1 ? 2 : 1, f.s > 1 ? 2 : 1); }
    const vg = g.createRadialGradient(RW / 2, RH / 2, 40, RW / 2, RH / 2, 190);
    vg.addColorStop(0, 'rgba(10,14,20,0)'); vg.addColorStop(1, 'rgba(10,14,20,0.85)');
    g.fillStyle = vg; g.fillRect(0, 0, RW, RH);
    const d = g.getImageData(0, 0, RW, RH).data;
    frame.color.set(d);
    present(frame, img);
    ctx.putImageData(img, 0, 0);
    const { sx, sy } = sizeOverlay();
    octx.clearRect(0, 0, over.width, over.height);
    if (Math.hypot(M.x - 20.5, M.y - 19.5) < 1.8) {
      octx.font = `${Math.round(8 * sy)}px "Special Elite", monospace`; octx.fillStyle = '#e8dcc0';
      octx.fillText('E · Portão', (RW / 2 - 18) * sx, (RH / 2 - 14) * sy);
    }
  }

  // ------------------------------------------------------------------ SAVE (voltar pra caverna não perde nada)
  const SAVE_KEY = 'naoclique_livro3_save_v1';
  const serSnap = (s) => (s ? { ...s, taken: [...s.taken], flags: { ...s.flags } } : null);
  const deSnap = (s) => (s ? { ...s, taken: new Set(s.taken || []), flags: { ...(s.flags || {}) } } : null);
  function persist() {
    if (!G.started || G.mode === 'end' || G.mode === 'endview') return;
    try {
      const g = G.grad || {};
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 1, where: G.mode === 'maze' || G.mode === 'mazecaught' ? 'maze' : 'hotel',
        room: G.room, px: G.px, pz: G.pz, yaw: G.yaw, fitas: G.fitas, saves: G.saves, folhas: G.folhas, taken: [...G.taken],
        flags: G.flags, time: G.time, activeTime: G.activeTime || 0, calls: [...G.calls], lineMuteUntil: G.lineMuteUntil, corridorFirst: G.corridorFirst, mirrorSeen: G.mirrorSeen,
        lastSave: serSnap(G.lastSave), actStart: serSnap(G.actStart),
        grad: { state: g.state, room: g.room, x: g.x, z: g.z, speedMul: g.speedMul, routeIdx: g.routeIdx },
        motoIdx: G.moto?.idx || 0,
      }));
    } catch {}
  }
  function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return s && s.v === 1 ? s : null; } catch { return null; } }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch {} }
  function applySave(s) {
    Object.assign(G, { room: s.room, px: s.px, pz: s.pz, yaw: s.yaw, fitas: s.fitas, saves: s.saves, folhas: s.folhas || [], taken: new Set(s.taken || []), flags: s.flags || {}, time: s.time || 0, lineMuteUntil: s.lineMuteUntil || 0, corridorFirst: s.corridorFirst || 0, mirrorSeen: s.mirrorSeen || 0 });
    G.calls = new Set(s.calls || []);
    G.lastSave = deSnap(s.lastSave); G.actStart = deSnap(s.actStart) || snapshot();
    G.activeTime = s.activeTime ?? Math.min(s.time || 0, 300);
    if (s.grad?.state) Object.assign(G.grad, s.grad);
    if (G.grad.state === 'acordando') { G.grad.state = 'patrulha'; }
    if (G.grad.state !== 'dormindo') placeGradimFar(20);
    if (G.moto) { G.moto.idx = s.motoIdx || 0; G.moto.wait = 4; }
    bgCache.clear();
    return s.where;
  }
  const saveTimer = setInterval(() => { if (alive && G.mode === 'hotel') persist(); }, 10000);
  const onUnload = () => persist();
  window.addEventListener('beforeunload', onUnload);

  // ------------------------------------------------------------------ MÚSICA DE SUSPENSE (abertura e regulamento)
  let suspense = null;
  function startSuspense() {
    const c = audio(); if (!c || suspense) return;
    const out = c.createGain(); out.gain.setValueAtTime(0, c.currentTime); out.gain.linearRampToValueAtTime(0.55, c.currentTime + 3); out.connect(master);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240; lp.connect(out);
    const srcs = [[55, 'sawtooth', 0.07], [55.7, 'sawtooth', 0.07], [82.4, 'triangle', 0.05], [41.2, 'sine', 0.12]].map(([f, type, v]) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; const g = c.createGain(); g.gain.value = v; o.connect(g); g.connect(lp); o.start(); return o; });
    const lfo = c.createOscillator(); lfo.frequency.value = 0.06; const lg = c.createGain(); lg.gain.value = 140; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); srcs.push(lfo);
    const dl = c.createDelay(); dl.delayTime.value = 0.46; const fb = c.createGain(); fb.gain.value = 0.5; dl.connect(fb); fb.connect(dl); dl.connect(out);
    const notes = [69, 72, 76, 75, 71, 69, 64, 75, 74, 70];
    let i = 0;
    suspense = { out, srcs, t: null };
    const tick = () => {
      if (!alive || !suspense) return;
      const n = notes[i % notes.length]; i += 1;
      const f = 440 * Math.pow(2, (n - 69) / 12);
      tone(f, f, 2.2, { type: 'sine', vol: 0.07, bus: out }); tone(f, f, 2.2, { type: 'sine', vol: 0.05, bus: dl });
      tone(f / 2, f / 2, 2.6, { type: 'triangle', vol: 0.03, bus: out });
      if (i % 5 === 0) tone(f * 4, f * 4, 1.2, { type: 'sine', vol: 0.012, t: 0.4, bus: dl }); // caixinha de música lá longe
      suspense.t = setTimeout(tick, 1700 + Math.random() * 1500);
    };
    tick();
  }
  function stopSuspense(fade = 2.5) {
    if (!suspense || !actx) return;
    const s = suspense; suspense = null; clearTimeout(s.t);
    s.out.gain.cancelScheduledValues(actx.currentTime);
    s.out.gain.setValueAtTime(s.out.gain.value, actx.currentTime);
    s.out.gain.linearRampToValueAtTime(0, actx.currentTime + fade);
    setTimeout(() => s.srcs.forEach((o) => { try { o.stop(); } catch {} }), fade * 1000 + 300);
  }

  // ------------------------------------------------------------------ CENAS DA ABERTURA (desenho do código; se o dono mandar a imagem, ela entra por baixo da neve)
  const INTRO_IMG = {};
  ['fachada', 'retrovisor', 'ulmar', 'partida', 'porta'].forEach((n) => { const im = new Image(); im.onload = () => { INTRO_IMG[n] = im; }; im.src = `/story3/intro/${n}.webp`; });
  function sceneOut(snowK = 1) {
    const g = mg;
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const f of snowFlakes) { f.y += f.s * 1.6 * snowK; f.x -= f.s * 1.1 * snowK; if (f.y > RH) { f.y = -2; f.x = Math.random() * RW + 60; } if (f.x < -4) f.x += RW + 40; g.fillRect(f.x, f.y, f.s > 1 ? 2 : 1, f.s > 1 ? 2 : 1); }
    const d = g.getImageData(0, 0, RW, RH).data; frame.color.set(d); present(frame, img); ctx.putImageData(img, 0, 0);
    octx.clearRect(0, 0, over.width, over.height);
  }
  function drawImgScene(name) { const im = INTRO_IMG[name]; if (!im) return false; const k = Math.max(RW / im.width, RH / im.height); mg.drawImage(im, (RW - im.width * k) / 2, (RH - im.height * k) / 2, im.width * k, im.height * k); return true; }
  function drawFacade(t, tail) {
    const g = mg;
    if (!drawImgScene(tail ? 'partida' : 'fachada')) {
      const sky = g.createLinearGradient(0, 0, 0, 160); sky.addColorStop(0, '#0e141e'); sky.addColorStop(1, '#2a3440'); g.fillStyle = sky; g.fillRect(0, 0, RW, RH);
      g.fillStyle = '#18202a'; g.beginPath(); g.moveTo(0, 120); g.lineTo(70, 70); g.lineTo(140, 110); g.lineTo(220, 60); g.lineTo(320, 120); g.lineTo(320, 160); g.lineTo(0, 160); g.fill();
      g.fillStyle = '#10161d'; g.fillRect(60, 64, 200, 96);
      g.beginPath(); g.moveTo(48, 66); g.lineTo(160, 24); g.lineTo(272, 66); g.fill();
      g.fillStyle = '#d9dee2'; g.beginPath(); g.moveTo(48, 66); g.lineTo(160, 24); g.lineTo(272, 66); g.lineTo(262, 66); g.lineTo(160, 30); g.lineTo(58, 66); g.fill();
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { const lit = r === 2 && c === 3; g.fillStyle = lit ? (Math.sin(t * 7) > -0.95 ? '#e8b060' : '#6a5030') : '#1e2630'; g.fillRect(74 + c * 23, 76 + r * 26, 10, 14); }
      g.fillStyle = '#d9dee2'; g.fillRect(0, 158, RW, 82);
      g.fillStyle = '#b8c0c8'; g.fillRect(150, 160, 20, 80);
    }
    if (tail) { const k = Math.min(1, t / 4); g.fillStyle = '#e02020'; g.fillRect(150 + k * 110, 210 - k * 44, 5, 3); g.fillRect(170 + k * 110, 210 - k * 44, 5, 3); g.fillStyle = 'rgba(255,40,40,0.15)'; g.beginPath(); g.arc(162 + k * 110, 212 - k * 44, 14 - k * 8, 0, Math.PI * 2); g.fill(); }
    sceneOut();
  }
  function drawMirrorCar(t) {
    const g = mg;
    if (!drawImgScene('retrovisor')) {
      g.fillStyle = '#0c0e12'; g.fillRect(0, 0, RW, RH);
      g.fillStyle = 'rgba(200,210,220,0.06)'; for (let i = 0; i < 6; i++) g.fillRect(0, 150 + i * 14, RW, 2);
      g.fillStyle = '#2a2e34'; g.fillRect(84, 58, 152, 70); g.fillStyle = '#4a5460'; g.fillRect(88, 62, 144, 62);
      const sway = Math.sin(t * 1.3) * 2;
      g.fillStyle = '#5a7480'; g.fillRect(92, 66, 136, 54);
      g.fillStyle = '#ce9e7e'; g.fillRect(140 + sway, 78, 40, 42);
      g.fillStyle = '#787c80'; g.fillRect(136 + sway, 68, 48, 16);
      g.fillStyle = '#2a1a14'; g.fillRect(150 + sway, 94, 6, 3); g.fillRect(164 + sway, 94, 6, 3); g.fillRect(152 + sway, 108, 16, 2);
      g.fillStyle = '#684228'; g.fillRect(132 + sway, 116, 56, 6);
      g.fillStyle = '#1a1a1a'; g.fillRect(156, 128, 8, 30);
    }
    sceneOut(0.6);
  }
  function drawUlmar(t) {
    const g = mg;
    if (!drawImgScene('ulmar')) {
      g.fillStyle = '#0e1218'; g.fillRect(0, 0, RW, RH);
      g.fillStyle = '#5a5040'; g.fillRect(20, 60, 280, 150);
      g.fillStyle = '#d8d0b8'; g.fillRect(20, 150, 280, 8);
      g.fillStyle = '#1a2230'; g.fillRect(60, 74, 200, 74);
      g.fillStyle = '#2a2420'; g.fillRect(126, 100, 70, 48);
      g.fillStyle = '#b88a6a'; g.fillRect(140, 82, 40, 34);
      g.fillStyle = '#20180f'; g.fillRect(132, 74, 56, 12); g.fillRect(126, 84, 68, 4);
      g.fillStyle = '#3a2a1a'; g.fillRect(148, 106, 24, 4);
      g.fillStyle = '#1a1a1a'; g.fillRect(148, 96, 5, 3); g.fillRect(166, 96, 5, 3);
      const fog = (Math.sin(t * 1.6) + 1) / 2; g.fillStyle = `rgba(230,235,240,${0.15 + fog * 0.2})`; g.beginPath(); g.ellipse(196 + fog * 20, 112, 14 + fog * 10, 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e8b060'; g.fillRect(250, 120, 6, 4);
    }
    sceneOut(0.8);
  }
  function drawDoor(t) {
    const g = mg;
    if (!drawImgScene('porta')) {
      g.fillStyle = '#120c08'; g.fillRect(0, 0, RW, RH);
      g.fillStyle = '#2a1a10'; g.fillRect(0, 0, RW, 150);
      for (let x = 0; x < RW; x += 24) { g.fillStyle = '#20140c'; g.fillRect(x, 0, 2, 150); }
      g.fillStyle = '#3a2416'; g.fillRect(40, 150, 240, 12);
      g.fillStyle = '#e8e2d2'; g.fillRect(40, 146, 240, 5);
      g.fillStyle = '#f4f0e6'; g.beginPath(); g.ellipse(160, 147, 16, 4, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c8c0b0'; g.fillRect(138, 144, 2, 6); g.fillRect(182, 144, 2, 6);
      const fl = 0.8 + Math.sin(t * 9) * 0.1 + Math.random() * 0.08;
      g.fillStyle = '#e8e0c8'; g.fillRect(158, 124, 4, 18); g.fillStyle = `rgba(255,190,90,${fl})`; g.beginPath(); g.ellipse(160, 120, 2.5, 5, 0, 0, Math.PI * 2); g.fill();
      const lg = g.createRadialGradient(160, 125, 4, 160, 125, 110); lg.addColorStop(0, `rgba(232,176,96,${0.35 * fl})`); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(0, 0, RW, RH);
      g.fillStyle = '#2a1a10'; g.fillRect(150, 162, 20, 40); g.fillRect(146, 132, 28, 6);
    }
    sceneOut(0);
  }

  // ------------------------------------------------------------------ ABERTURA: título → história (você passa) → regulamento → jogo
  const introEl = () => $('sg-intro');
  const isAdvKey = (e) => ['enter', ' ', 'e'].includes(e.key.toLowerCase());
  function waitAdvance(el) {
    return new Promise((resolve) => {
      const done = () => { window.removeEventListener('keydown', onK); el.removeEventListener('click', onC); resolve(); };
      const onK = (e) => { if (isAdvKey(e)) { e.preventDefault(); done(); } };
      const onC = () => done();
      setTimeout(() => { window.addEventListener('keydown', onK); el.addEventListener('click', onC); }, 250);
    });
  }
  async function typeText(el, text, speed = 26) {
    let skip = false;
    const lay = introEl();
    const sk = () => { skip = true; };
    const kd = (e) => { if (isAdvKey(e)) { e.preventDefault(); skip = true; } };
    lay.addEventListener('click', sk);
    window.addEventListener('keydown', kd);
    el.textContent = '';
    for (let i = 0; i < text.length; i++) {
      if (!alive) break;
      if (skip) { el.textContent = text; break; }
      el.textContent += text[i];
      if (text[i] !== ' ' && i % 2 === 0) SFX.tecla();
      await new Promise((r) => setTimeout(r, speed));
    }
    lay.removeEventListener('click', sk);
    window.removeEventListener('keydown', kd);
  }
  const titleLetters = (t) => [...t].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  async function intro() {
    G.mode = 'intro';
    G.introScene = (t) => drawFacade(t, false); G.introT0 = performance.now();
    audio();
    startSuspense();
    const save = loadSave();
    const lay = introEl();
    lay.className = 'sg-intro on';
    lay.innerHTML = `
      <div class="sg-title-screen">
        <div class="sg-title-pre">uma história de inverno</div>
        <h1 class="sg-title-main"><span class="l1">${titleLetters('HOTEL')}</span><span class="l2">${titleLetters('SERRA GELADA')}</span></h1>
        <div class="sg-title-sub">— 1958 —</div>
        <div class="sg-title-menu">${save
          ? '<button type="button" class="sg-tmenu" data-m="cont">▸ CONTINUAR</button><button type="button" class="sg-tmenu" data-m="novo">NOVO JOGO</button>'
          : '<button type="button" class="sg-tmenu blink" data-m="novo">▸ CLIQUE OU APERTE ENTER</button>'}</div>
        <button type="button" class="sg-title-back">◂ voltar pra caverna</button>
      </div>`;
    lay.querySelector('.sg-title-back').addEventListener('click', (e) => { e.stopPropagation(); dispose(); returnToCave(caveState); });
    const choice = await new Promise((resolve) => {
      let kd = null;
      const pick = (m) => { if (kd) window.removeEventListener('keydown', kd); audio(); resolve(m); };
      lay.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); pick(b.dataset.m); }));
      kd = (e) => { if (e.key === 'Enter') pick(save ? 'cont' : 'novo'); };
      setTimeout(() => window.addEventListener('keydown', kd), 900);
    });
    if (!alive) return;
    lay.querySelector('.sg-title-screen').classList.add('out');
    await new Promise((r) => setTimeout(r, 700));
    if (choice === 'cont' && save) {
      const where = applySave(save);
      stopSuspense(2);
      beginPlay(true, where);
      return;
    }
    clearSave();
    await storyPages();
    if (!alive) return;
    await regulamento();
    if (!alive) return;
    stopSuspense(3);
    beginPlay(false);
  }
  async function storyPages() {
    const lay = introEl();
    const pages = [
      { scene: (t) => drawFacade(t, false), kicker: 'SERRA GAÚCHA · JULHO', text: 'A previsão diz nevasca. A estrada da serra fecha amanhã cedo e só abre de novo em setembro.' },
      { scene: drawMirrorCar, kicker: 'VOCÊ', text: 'Zé. Caseiro. Aceitou o único emprego que ninguém mais quis: cuidar sozinho, o inverno inteiro, de um hotel fechado.' },
      { scene: drawUlmar, kicker: 'SEU ULMAR, O GERENTE', text: '"o caseiro anterior teve um probleminha. nada de mais."', voice: true },
      { scene: drawUlmar, kicker: 'SEU ULMAR, O GERENTE', text: '"caldeira ligada, porta fechada, e não mexe no salão. o salão cuida de si."', voice: true },
      { scene: drawUlmar, kicker: 'SEU ULMAR, O GERENTE', text: '"telefone não pega. mas a central às vezes liga. atende, que é educação."', voice: true },
      { scene: (t) => drawFacade(t, true), kicker: '', text: 'A Rural sumiu na curva. Em dois minutos a neve apagou a marca do pneu.' },
      { scene: drawDoor, kicker: 'HOTEL SERRA GELADA', text: 'Lá dentro, tudo vazio. Mesmo assim, alguém tinha posto a mesa do jantar. Pra um.' },
    ];
    for (let i = 0; i < pages.length; i++) {
      if (!alive) return;
      const p = pages[i];
      G.introScene = p.scene; G.introT0 = performance.now();
      lay.innerHTML = `<div class="sg-story"><div class="sg-story-box ${p.voice ? 'voice' : ''}"><div class="sg-story-kicker">${p.kicker}</div><div class="sg-story-text" id="sg-story-text"></div><div class="sg-story-next">${i + 1}/${pages.length} · clique ou ENTER ▸</div></div><button type="button" class="sg-story-skip" id="sg-story-skip">pular história ▸▸</button></div>`;
      let skipAll = false;
      $('sg-story-skip').addEventListener('click', () => { skipAll = true; });
      await typeText($('sg-story-text'), p.text);
      if (skipAll) break;
      await waitAdvance(lay);
      if (skipAll) break;
    }
  }
  async function regulamento() {
    const lay = introEl();
    G.introScene = drawDoor; G.introT0 = performance.now();
    const itens = [
      ['ANDAR', 'W A S D ou as setas. A direção segue a câmera. SHIFT corre. Clicar no chão também anda.'],
      ['USAR', 'Chegue perto e aperte E (ou clique na coisa).'],
      ['REGISTRAR O SERVIÇO', 'Na máquina de escrever. Cada registro gasta uma fita. É assim que o progresso fica guardado. Há fitas pelo hotel.'],
      ['A PASTA', 'TAB abre a pasta do caseiro. As folhas ficam nela. O anterior deixou cinco.'],
      ['O TELEFONE', 'A Central de Caxias liga quando quer. Atenda.'],
      ['ESCUTAR O CHÃO', 'O que anda de rodinha faz barulho no taco. No carpete, não faz.'],
      ['ESCONDER-SE', 'Se alguma coisa vier atrás: balcão do bar, cortina do salão, armário do quarto.'],
      ['O SALÃO', 'Não mexa no salão.'],
    ];
    lay.innerHTML = `<div class="sg-reg"><div class="sg-reg-sheet"><div class="sg-reg-h">REGULAMENTO DO CASEIRO<small>pregado atrás do balcão da recepção</small></div><ol class="sg-reg-list" id="sg-reg-list"></ol><div class="sg-reg-hand" id="sg-reg-hand"></div><div class="sg-reg-foot" id="sg-reg-foot">clique ou ENTER ▸</div></div></div>`;
    const list = $('sg-reg-list');
    for (const [h, t] of itens) {
      if (!alive) return;
      const li = document.createElement('li');
      li.innerHTML = `<b>${h}.</b> <span></span>`;
      list.appendChild(li);
      requestAnimationFrame(() => li.classList.add('in'));
      await typeText(li.querySelector('span'), t, 14);
      await waitAdvance(lay);
    }
    const hand = $('sg-reg-hand');
    hand.textContent = 'a máquina pede folha. não dá corda pra ela. — G.';
    hand.classList.add('in');
    noise(0.6, { f: 2600, type: 'bandpass', vol: 0.12 });
    $('sg-reg-foot').innerHTML = '<button type="button" class="sg-tmenu" id="sg-assina">✍ ASSINAR E ENTRAR</button>';
    await new Promise((r) => {
      const kd = (e) => { if (e.key === 'Enter') { window.removeEventListener('keydown', kd); r(); } };
      setTimeout(() => window.addEventListener('keydown', kd), 400);
      $('sg-assina').addEventListener('click', (e) => { e.stopPropagation(); window.removeEventListener('keydown', kd); r(); });
    });
    await signContract();
  }
  // o Zé assina: a caneta escreve o nome de verdade, risca o floreio, pinga o ponto, o carimbo bate e o log acorda
  async function signContract() {
    const foot = $('sg-reg-foot');
    foot.className = 'sg-sign';
    foot.innerHTML = `
      <div class="sg-sign-line"><span>caseiro:</span></div>
      <svg class="sg-sign-svg" viewBox="0 0 420 120" preserveAspectRatio="xMidYMid meet" aria-label="José">
        <defs><clipPath id="sg-sign-clip"><rect id="sg-sign-rect" x="0" y="0" width="0" height="120"></rect></clipPath></defs>
        <text id="sg-sign-txt" x="60" y="82" clip-path="url(#sg-sign-clip)">José</text>
        <path id="sg-sign-flour" d="M78 96 C 150 108, 250 74, 352 86 C 372 88, 340 104, 296 100" />
        <circle id="sg-sign-dot" cx="372" cy="66" r="0" />
      </svg>
      <div class="sg-pen" id="sg-pen"><svg viewBox="0 0 40 120"><path d="M20 120 L13 92 L27 92 Z" fill="#c8b070"/><rect x="11" y="18" width="18" height="76" rx="6" fill="#1c1c22"/><rect x="11" y="40" width="18" height="5" fill="#c8b070"/><rect x="18" y="2" width="4" height="40" rx="2" fill="#c8b070"/></svg></div>
      <div class="sg-stamp" id="sg-stamp">CONTRATADO<small>até setembro</small></div>`;
    const txt = $('sg-sign-txt'); const rect = $('sg-sign-rect'); const pen = $('sg-pen'); const svg = foot.querySelector('.sg-sign-svg');
    try { await Promise.race([document.fonts.load('80px "Mrs Saint Delafield"'), new Promise((r) => setTimeout(r, 900))]); } catch {}
    if (!alive) return;
    let w = 260; try { w = txt.getComputedTextLength() || w; } catch {}
    const x0 = 60; const x1 = x0 + w + 10;
    // ponto do desenho (coordenadas do svg) → posição na tela, pra ponta da caneta cair exatamente na tinta
    const putPen = (x, y) => {
      const m = svg.getScreenCTM(); if (!m) return;
      const pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
      const q = pt.matrixTransform(m); const fr = foot.getBoundingClientRect();
      pen.style.transform = `translate(${(q.x - fr.left).toFixed(1)}px, ${(q.y - fr.top).toFixed(1)}px) rotate(28deg)`;
    };
    pen.classList.add('on');
    // a caneta escreve devagar no começo e solta a mão no fim (como quem assina sempre igual)
    await new Promise((resolve) => {
      const t0 = performance.now(); const dur = 1700; let lastScratch = 0;
      const step = (now) => {
        if (!alive) return resolve();
        const k = Math.min(1, (now - t0) / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const x = x0 + (x1 - x0) * e;
        rect.setAttribute('width', String(x));
        putPen(x, 46 + Math.sin(now / 38) * 14 + Math.sin(now / 91) * 6);
        if (now - lastScratch > 60) { lastScratch = now; noise(0.05, { f: 2400 + Math.random() * 1800, type: 'bandpass', vol: 0.07, q: 2 }); }
        if (k < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    if (!alive) return;
    rect.setAttribute('width', '420');
    // floreio embaixo do nome
    const fl = $('sg-sign-flour'); const len = fl.getTotalLength ? fl.getTotalLength() : 320;
    fl.style.strokeDasharray = `${len}`; fl.style.strokeDashoffset = `${len}`;
    fl.style.opacity = '1';
    const fT0 = performance.now();
    await new Promise((resolve) => {
      const step = (now) => {
        if (!alive) return resolve();
        const k = Math.min(1, (now - fT0) / 520);
        fl.style.strokeDashoffset = `${len * (1 - k)}`;
        const pt = fl.getPointAtLength ? fl.getPointAtLength(len * k) : { x: 78 + 270 * k, y: 92 };
        putPen(pt.x, pt.y - 34);
        if (k < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    noise(0.35, { f: 3200, type: 'bandpass', vol: 0.08, q: 1.5 });
    // o pingo final
    putPen(372, 30);
    await new Promise((r) => setTimeout(r, 220));
    $('sg-sign-dot').setAttribute('r', '4.5');
    tone(1400, 900, 0.05, { type: 'sine', vol: 0.05 });
    await new Promise((r) => setTimeout(r, 260));
    pen.classList.add('lift');
    await new Promise((r) => setTimeout(r, 420));
    if (!alive) return;
    // carimbo: bate, a folha treme
    const st = $('sg-stamp'); st.classList.add('hit');
    setTimeout(() => {
      if (!alive) return;
      tone(90, 40, 0.25, { type: 'sine', vol: 0.45 }); noise(0.18, { f: 400, type: 'lowpass', vol: 0.5 });
      foot.closest('.sg-reg-sheet')?.classList.add('thud');
    }, 230);
    await new Promise((r) => setTimeout(r, 900));
    if (!alive) return;
    // o log acorda junto com a assinatura
    $('sg-logfeed').classList.add('sg-in');
    G.entryVoiced = true;
    logVoice(setOperatorRemark, 'story3_entrada', { priority: 'urgent' });
    await new Promise((r) => setTimeout(r, 4200));
  }
  // entra no jogo em etapas: a tela, depois a barra, a mesa telefônica e por último o log
  async function beginPlay(resumed, where) {
    const lay = introEl();
    lay.classList.add('out');
    const fade = $('sg-fade'); fade.className = 'sg-fade black on';
    await new Promise((r) => setTimeout(r, 700));
    if (!alive) return;
    lay.className = 'sg-intro'; lay.innerHTML = '';
    G.introScene = null;
    G.started = true;
    if (!resumed) G.actStart = snapshot();
    G.mode = 'hotel';
    if (G.flags.baile) startWaltz();
    fade.className = 'sg-fade';
    if (where === 'maze') startMaze();
    await new Promise((r) => setTimeout(r, 1100));
    $('sg-hudbar').classList.add('sg-in');
    await new Promise((r) => setTimeout(r, 700));
    $('sg-switch').classList.add('sg-in');
    await new Promise((r) => setTimeout(r, 900));
    if (!alive) return;
    $('sg-logfeed').classList.add('sg-in');
    if (resumed) {
      caption('Você continua de onde parou.', 2600);
      logVoice(setOperatorRemark, 'story3_volta', { priority: 'urgent' });
    } else {
      if (!G.entryVoiced) logVoice(setOperatorRemark, 'story3_entrada', { priority: 'urgent' });
      setTimeout(() => alive && caption('A recepção. Em cima do balcão, a pasta do caseiro anterior.', 3600), 2600);
    }
  }
  async function startEnd() {
    G.mode = 'end';
    if (windGain) windGain.gain.value = 0.1;
    $('sg-touch').classList.remove('maze-on');
    G.room = 'lobby'; G.px = 6.2; G.pz = 6.6; G.hidden = true; // lobby vazio e quieto
    if (G.moto) { G.moto.room = null; G.moto.wait = 9999; }
    if (G.grad) G.grad.state = 'dormindo';
    G.flick = 0;
    const fade = $('sg-fade'); fade.className = 'sg-fade black on';
    await new Promise((r) => setTimeout(r, 1200));
    fade.className = 'sg-fade';
    G.mode = 'endview';
    await new Promise((r) => setTimeout(r, 2600));
    // a foto da parede, de perto. na primeira fila, onde tinha um espaço: ele.
    const m = photoZoom(true);
    m.querySelector('.sg-photo').classList.add('zoom');
    await new Promise((r) => setTimeout(r, 4200));
    await new Promise((r) => setTimeout(r, 2000));
    logVoice(setOperatorRemark, 'story3_fim', { priority: 'action', key: true });
    const box = document.createElement('div');
    box.className = 'sg-endbox';
    box.innerHTML = `<div class="sg-end-txt">Baile de Inverno — Hotel Serra Gelada — 31.12.1958.<br>Na primeira fila, sorrindo, de gorro: o caseiro.</div>
      <div class="sg-end-txt small">${G.flags.folhas_10 ? 'a pasta tá completa. dez folhas, a mesma frase, nenhuma igual.' : 'a pasta ficou pela metade.'}</div>
      <button type="button" class="sg-opt" id="sg-end-book">📕 FECHAR O LIVRO</button>`;
    m.appendChild(box);
    clearSave();
    $('sg-end-book').addEventListener('click', async () => { dispose(); await finishStory(); });
  }

  // ------------------------------------------------------------------ LAÇO
  let last = performance.now();
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt);
    requestAnimationFrame(loop);
  }
  function step(dt) {
    if (!curCam) curCam = getBg(G.room, pickCam()).cam;
    if (G.mode === 'intro') { if (G.introScene) G.introScene((performance.now() - (G.introT0 || 0)) / 1000); return; }
    if (G.mode === 'hotel' || G.mode === 'lock') {
      G.time += dt;
      if (G.mode === 'hotel') updatePlayer(dt);
      updateMoto(dt);
      updateGradim(dt);
      updatePhone(dt);
      updateBath(dt);
      if (!document.hidden && (keys.size || G.moving || walkTo)) G.lastActive = G.time;
      if (!document.hidden && G.time - (G.lastActive ?? -99) < 20) G.activeTime = (G.activeTime || 0) + dt;
      if (!awake() && G.flags.pasta && (G.activeTime || 0) >= 540) wakeGradim();
      if (musicGain && G.flags.baile && actx) {
        const near = G.room === 'salao' ? 0.9 : roomPath('salao', G.room).length === 2 ? 0.3 : G.flags.bebeu ? 0.15 : 0;
        musicGain.gain.value += (near - musicGain.gain.value) * Math.min(1, dt * 2);
      }
      renderHotel(dt);
      updateFear(dt);
    } else if (G.mode === 'phone' || G.mode === 'dying') {
      renderHotel(dt);
      updateFear(dt);
    } else if (G.mode === 'modal' || G.mode === 'endview') {
      if (G.mode === 'endview') { renderHotel(dt); return; }
      if (G.prevMode === 'hotel') renderHotel(dt);
    } else if (G.mode === 'maze') { updateMaze(dt); renderMaze(dt); updateFear(dt); }
    else if (G.mode === 'mazecaught') renderMaze(dt);
    else if (G.mode === 'caught') renderHotel(dt);
    renderSide();
  }
  function dispose() {
    alive = false;
    ro.disconnect();
    clearTimeout(waltzT);
    clearInterval(saveTimer);
    stopSuspense(0.3);
    window.removeEventListener('beforeunload', onUnload);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    try { actx?.close(); } catch {}
  }
  $('sg-back').addEventListener('click', () => { persist(); dispose(); returnToCave(caveState); });

  if (import.meta.env.DEV) {
    window.__s3 = {
      G,
      goto(room, x, z) { closeModal(); G.mode = 'hotel'; const r = ROOMS[room]; enterRoom(room, [x ?? r.w / 2, z ?? r.d / 2]); },
      wake: () => wakeGradim(),
      give() { G.flags.pasta = true; G.taken.add('pasta'); if (!G.folhas.length) G.folhas.push({ n: 1, err: 3 }, { n: 2, err: 7 }, { n: 3, err: 1 }, { n: 4, err: 10 }, { n: 5, err: 5 }); G.fitas = 7; G.flags.chave_porao = true; },
      save: () => typewriterSave('dev'),
      flick: (s = 2) => startFlick(s),
      maze: () => { closeModal(); startMaze(); },
      end: () => startEnd(),
      step(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) step(1 / 60); },
      keys,
      tp(x, z) { G.px = x; G.pz = z; },
    };
  }

  initMoto();
  initGradim();
  requestAnimationFrame(loop);
  intro();
}
