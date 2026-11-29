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

export function runStory3SerraGelada({ app, setOperatorRemark, resetIdleChillTimer, finishStory, returnToCave, caveState }) {
  document.body.className = 'story-mode-3sg';
  document.title = 'naoclique // livro III';
  if (resetIdleChillTimer) resetIdleChillTimer();
  if (!document.getElementById('sg-font')) {
    const lk = document.createElement('link');
    lk.id = 'sg-font';
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Special+Elite&family=Alfa+Slab+One&display=swap';
    document.head.appendChild(lk);
  }

  app.innerHTML = `
    <div class="sg-shell">
      <div class="operator-feed story-main-log">
        <span class="operator-tag">log</span>
        <span id="operator-msg"></span>
      </div>
      <div class="sg-top">
        <button type="button" class="story-back-btn" id="sg-back">← Voltar para a Caverna</button>
        <div class="sg-title">HOTEL SERRA GELADA</div>
        <div class="sg-hud"><span id="sg-fitas">🎞️ 0</span><span id="sg-folhas">📄 —</span><button type="button" class="sg-hud-btn" id="sg-pasta-btn">PASTA (Tab)</button></div>
      </div>
      <div class="sg-main">
        <div class="sg-side left" id="sg-side-pasta"></div>
        <div class="sg-wrap" id="sg-wrap">
          <div class="sg-screen" id="sg-screen">
            <canvas id="sg-canvas" width="${RW}" height="${RH}"></canvas>
            <canvas id="sg-over"></canvas>
            <div class="sg-caption" id="sg-caption"></div>
            <div class="sg-fade" id="sg-fade"></div>
            <div class="sg-modal" id="sg-modal"></div>
            <div class="sg-touch" id="sg-touch">
              <button type="button" class="sg-tb" id="sg-t-use">✋</button>
              <button type="button" class="sg-tb" id="sg-t-run">CORRER</button>
              <button type="button" class="sg-tb maze" id="sg-t-back">DE COSTAS</button>
              <button type="button" class="sg-tb maze" id="sg-t-jump">PULAR</button>
            </div>
          </div>
        </div>
        <div class="sg-side right"><div class="sg-snow"></div></div>
      </div>
      <div class="sg-switch">
        <div class="sg-iolanda-photo"><span>IOLANDA</span></div>
        <div class="sg-switch-body">
          <div class="sg-pins" id="sg-pins">${Object.entries(PHONE_ROOMS).map(([k, l]) => `<div class="sg-pin" data-ramal="${k}"><i></i><span>${l}</span></div>`).join('')}</div>
          <div class="sg-line" id="sg-line"><span class="sg-line-tag">CENTRAL DE CAXIAS</span><span id="sg-line-txt">— linha muda —</span></div>
        </div>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);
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
  };
  function drawPhoto(withZe) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 64;
    const g = cv.getContext('2d');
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
    telefone: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) tone(i % 2 ? 940 : 760, i % 2 ? 940 : 760, 0.04, { type: 'square', vol: 0.05, t: k * 0.6 + i * 0.035 }); },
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

  // ------------------------------------------------------------------ BONECOS
  const ZE = [
    { box: [[-0.17, 0, -0.09], [-0.03, 0.82, 0.09]], pivot: [0, 0.82, 0], rot: 'legL', tex: C.calca },
    { box: [[0.03, 0, -0.09], [0.17, 0.82, 0.09]], pivot: [0, 0.82, 0], rot: 'legR', tex: C.calca },
    { box: [[-0.23, 0.8, -0.14], [0.23, 1.44, 0.14]], tex: C.casaco },
    { box: [[-0.33, 0.84, -0.07], [-0.23, 1.42, 0.07]], pivot: [0, 1.38, 0], rot: 'armL', tex: C.casaco },
    { box: [[0.23, 0.84, -0.07], [0.33, 1.42, 0.07]], pivot: [0, 1.38, 0], rot: 'armR', tex: C.casaco },
    { box: [[-0.12, 1.44, -0.12], [0.12, 1.68, 0.12]], tex: C.pele },
    { box: [[-0.13, 1.6, -0.13], [0.13, 1.78, 0.13]], tex: C.gorro },
  ];
  const GRADIM = [
    { box: [[-0.19, 0, -0.1], [-0.03, 0.9, 0.1]], pivot: [0, 0.9, 0], rot: 'legL', tex: C.macacao },
    { box: [[0.03, 0, -0.1], [0.19, 0.9, 0.1]], pivot: [0, 0.9, 0], rot: 'legR', tex: C.macacao },
    { box: [[-0.26, 0.88, -0.15], [0.26, 1.56, 0.15]], tex: C.macacao },
    { box: [[-0.37, 0.92, -0.08], [-0.26, 1.54, 0.08]], pivot: [0, 1.5, 0], rot: 'armL', tex: C.macacao },
    { box: [[0.26, 0.92, -0.08], [0.37, 1.54, 0.08]], pivot: [0, 1.5, 0], rot: 'armR', tex: C.macacao },
    { box: [[0.29, 0.55, -0.03], [0.34, 1.0, 0.03]], pivot: [0, 1.5, 0], rot: 'armR', tex: C.cabo },
    { box: [[0.28, 0.55, 0.03], [0.35, 0.74, 0.26]], pivot: [0, 1.5, 0], rot: 'armR', tex: C.lamina },
    { box: [[-0.13, 1.56, -0.13], [0.13, 1.84, 0.13]], tex: C.pele },
  ];
  const LOIDE = [
    { box: [[-0.16, 0, -0.09], [0.16, 0.85, 0.09]], tex: C.preto },
    { box: [[-0.22, 0.85, -0.13], [0.22, 1.45, 0.13]], tex: C.branco },
    { box: [[-0.06, 1.36, 0.13], [0.06, 1.42, 0.15]], tex: C.preto },
    { box: [[-0.11, 1.45, -0.11], [0.11, 1.69, 0.11]], tex: C.pele },
    { box: [[-0.12, 1.62, -0.12], [0.12, 1.73, 0.12]], tex: C.preto },
  ];
  const TIA = [
    { box: [[-0.2, 0, -0.18], [0.2, 0.75, 0.18]], tex: C.saia },
    { box: [[-0.21, 0.75, -0.13], [0.21, 1.3, 0.13]], tex: C.trico },
    { box: [[-0.11, 1.3, -0.11], [0.11, 1.52, 0.11]], tex: C.pele },
    { box: [[-0.12, 1.47, -0.13], [0.12, 1.6, 0.08]], tex: C.cabeloBranco },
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
  const walkPose = (ph, k = 1) => ({ legL: Math.sin(ph) * 0.6 * k, legR: -Math.sin(ph) * 0.6 * k, armL: -Math.sin(ph) * 0.45 * k, armR: Math.sin(ph) * 0.45 * k });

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
  let lineSeq = 0;
  async function iolanda(text, ramal) {
    const my = ++lineSeq;
    document.querySelectorAll('.sg-pin').forEach((p) => p.classList.toggle('on', p.dataset.ramal === ramal));
    $('sg-pins').classList.add('plug');
    const el = $('sg-line-txt'); el.textContent = '';
    SFX.chiado();
    for (const ch of text) {
      if (!alive || my !== lineSeq) return;
      el.textContent += ch;
      if (Math.random() < 0.06) SFX.chiado();
      await new Promise((r) => setTimeout(r, 22));
    }
    setTimeout(() => { if (my === lineSeq && alive) { $('sg-pins').classList.remove('plug'); document.querySelectorAll('.sg-pin').forEach((p) => p.classList.remove('on')); } }, 6000);
  }
  // ligação da central pelo ramal mais perto (se a linha não estiver muda)
  function call(id, text) {
    if (G.calls.has(id)) return;
    if (G.time < G.lineMuteUntil) return;
    G.calls.add(id);
    const ramal = PHONE_ROOMS[G.room] ? G.room : 'lobby';
    SFX.telefone();
    setTimeout(() => alive && iolanda(text, ramal), 1300);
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
    if (!G.flags.pasta) { caption('você ainda não pegou a pasta do caseiro.'); return; }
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
    const el = $('sg-side-pasta');
    const slots = Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `<div class="sg-mini ${G.folhas.find((f) => f.n === n) ? 'on' : ''}">${String(n).padStart(2, '0')}</div>`).join('');
    const html = G.flags.pasta ? `<div class="sg-side-h">PASTA</div>${slots}` : '';
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
    $('sg-fitas').textContent = `🎞️ ${G.fitas}`;
    $('sg-folhas').textContent = G.flags.pasta ? `📄 ${Math.min(10, G.folhas.filter((f) => f.n <= 10).length)}/10` : '📄 —';
  }
  $('sg-side-pasta').addEventListener('click', () => { if (G.mode === 'hotel') openPasta(); });
  $('sg-pasta-btn').addEventListener('click', () => { if (G.mode === 'hotel') openPasta(); else if (G.mode === 'modal' && $('sg-modal').classList.contains('pasta')) closeModal(); });

  // ------------------------------------------------------------------ SALVAR (a máquina de escrever)
  function snapshot() {
    return { room: G.room, px: G.px, pz: G.pz, yaw: G.yaw, fitas: G.fitas, taken: new Set(G.taken), flags: { ...G.flags }, time: G.time };
  }
  async function typewriterSave(which) {
    if (G.fitas <= 0) { caption('a máquina tá sem fita.'); return; }
    G.fitas -= 1; G.saves += 1;
    const printed = G.folhas.filter((f) => f.n >= 6 && f.n <= 10).length;
    const n = printed < 5 ? 6 + printed : 11;
    const f = n === 11 ? { n: 11 } : { n, err: (Math.random() * 12) | 0 };
    if (!G.folhas.find((x) => x.n === n)) G.folhas.push(f);
    if (G.folhas.filter((x) => x.n <= 10).length >= 10) G.flags.folhas_10 = true;
    const m = modal(`<div class="sg-typing"><div class="sg-paper" id="sg-paper">${sheetHtml(f)}</div></div>`, 'typing');
    const lines = m.querySelectorAll('.sg-sheet-l');
    lines.forEach((l) => { l.style.visibility = 'hidden'; });
    for (let i = 0; i < lines.length; i++) {
      if (!alive) return;
      lines[i].style.visibility = 'visible';
      for (let k = 0; k < 5; k++) setTimeout(() => SFX.tecla(), k * 38);
      await new Promise((r) => setTimeout(r, 170));
      if (i % 4 === 3) SFX.sino();
    }
    SFX.folha();
    await new Promise((r) => setTimeout(r, 900));
    closeModal();
    G.lastSave = snapshot();
    caption(n === 11 ? 'a máquina datilografou uma linha só.' : `FOLHA ${String(n).padStart(2, '0')} foi pra pasta.`);
    void which;
    afterSave();
  }
  function afterSave() {
    if (G.saves === 2 && !G.flags.baile) {
      G.flags.baile = true;
      startWaltz();
      setTimeout(() => alive && setOperatorRemark('quem ligou a vitrola. eu não liguei vitrola nenhuma.', { priority: 'action' }), 1800);
      call('baile', 'tem gente dançando aí? eu tô ouvindo orquestra pela linha. aí não tem orquestra.');
    }
    if (awake()) G.grad.speedMul = Math.min(0.24, (G.grad.speedMul || 0) + 0.08);
    if (G.saves >= 3 - (G.flags.gradim_provocado ? 1 : 0) && !awake()) setTimeout(() => alive && wakeGradim(), 2500);
  }

  // ------------------------------------------------------------------ GRADIM
  function initGradim() { G.grad = { state: 'dormindo', room: 'cozinha', x: 8.2, z: 1.9, yaw: -Math.PI / 2, ph: 0, routeIdx: 0, speedMul: 0, stepT: 0, followExit: null, search: 0, target: null }; }
  function wakeGradim() {
    if (awake() || G.mode === 'maze' || G.mode === 'end') return;
    SFX.camara();
    G.grad.state = 'patrulha';
    G.grad.room = 'cozinha'; G.grad.x = 7.9; G.grad.z = 1.9;
    if (G.room === 'cozinha') caption('a porta da câmara fria abriu.', 3200);
    else caption('lá embaixo, uma porta pesada abriu.', 3200);
    G.flags.acordou = true;
    setTimeout(() => alive && setOperatorRemark(['mano.', 'MANO.', 'por que tem um cara de machado.', 'quem botou um cara de machado aí.'], { priority: 'action', key: true }), 650);
  }
  function gradSpeed(chase) { return (chase ? 1.75 : 1.25) * (1 + (G.grad.speedMul || 0)); }
  function gradGoto(room) { G.grad.target = room; }
  function updateGradim(dt) {
    const g = G.grad;
    if (!g || g.state === 'dormindo') return;
    const sameRoom = g.room === G.room;
    const seesPlayer = sameRoom && !G.hidden;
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
    if (d > 0.05) {
      const ok = moveIn(g.room, g, (dx / d) * sp, (dz / d) * sp);
      if (!ok) { g.x += (dx / d) * sp; g.z += (dz / d) * sp; } // atravessa quina (ele conhece o hotel)
      g.yaw = Math.atan2(dx, dz); g.ph += dt * 8;
    }
    // chegou na porta: troca de cômodo
    const via = g.followExit || (g.state === 'patrulha' ? g.goingVia : null);
    if (via && inRect(g.x, g.z, via.rect, 0.15) && ROOMS[via.to]) {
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
    if (sameRoom && !G.hidden && Math.hypot(G.px - g.x, G.pz - g.z) < 0.55) caught();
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
    const fade = $('sg-fade');
    fade.className = 'sg-fade white on';
    fade.innerHTML = '<div class="sg-fade-txt" id="sg-fade-txt"></div>';
    await new Promise((r) => setTimeout(r, 1400));
    const t = 'a casa guardou seu lugar.';
    for (const ch of t) { if (!alive) return; $('sg-fade-txt').textContent += ch; SFX.tecla(); await new Promise((r) => setTimeout(r, 70)); }
    await new Promise((r) => setTimeout(r, 1800));
    restore();
    fade.className = 'sg-fade';
    fade.innerHTML = '';
    G.mode = 'hotel';
  }
  function restore() {
    const s = G.lastSave || G.actStart;
    G.room = s.room; G.px = s.px; G.pz = s.pz; G.yaw = s.yaw; G.fitas = s.fitas; G.taken = new Set(s.taken);
    const keep = { folhas_10: G.flags.folhas_10, espelho_712: G.flags.espelho_712, baile: G.flags.baile, acordou: G.flags.acordou };
    G.flags = { ...s.flags, ...keep };
    G.hidden = null;
    if (awake()) {
      // ele volta pra longe: o cômodo mais distante do jogador
      let far = 'cozinha'; let best = -1;
      for (const id of Object.keys(ROOMS)) { if (id === 'banheiro') continue; const l = roomPath(id, G.room).length; if (l > best) { best = l; far = id; } }
      G.grad.room = far; const r = ROOMS[far]; [G.grad.x, G.grad.z] = nearestFree(far, r.w / 2, r.d / 2); G.grad.state = 'patrulha'; G.grad.followExit = null;
    }
  }

  // ------------------------------------------------------------------ TROCA DE CÔMODO
  function lockMsg(lock) {
    if (!lock) return null;
    const F = G.flags;
    if (lock === 'loide_xingado' && F.loide_xingado) return 'trancada. do outro lado, o barulho de chave girando.';
    if (lock === 'tias_xingadas' && F.tias_xingadas) return 'trancada. lá dentro, duas vozes rindo junto.';
    if (lock === 'sem_chave_porao' && !F.chave_porao) return 'trancada. a fechadura do porão é das antigas.';
    if (lock === 'fundos_bar' && !F.chave_fundos) return 'o portão dos fundos tá trancado com cadeado.';
    if (lock === 'fundos_bar' && !awake()) return 'a neve trancou o portão por fora. ainda não.';
    if (lock === 'alcapao' && !awake()) return 'o alçapão não cede. a neve tá pesada lá em cima.';
    if (lock === 'banheiro_trancado' && G.time < G.bathroomLockUntil) return 'a porta do banheiro não abre.';
    return null;
  }
  let pushBack = 0;
  function tryExits() {
    for (const e of R().exits) {
      if (!inRect(G.px, G.pz, e.rect)) continue;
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
  function enterRoom(id, spawn, from) {
    SFX.porta();
    const fade = $('sg-fade');
    fade.className = 'sg-fade black on quick';
    setTimeout(() => { if (alive) fade.className = 'sg-fade'; }, 260);
    G.room = id;
    [G.px, G.pz] = nearestFree(id, spawn[0], spawn[1]);
    const r = ROOMS[id];
    G.yaw = Math.atan2(r.w / 2 - G.px, r.d / 2 - G.pz);
    G.hidden = null; walkTo = null; lockedDir = null;
    onEnter(id, from);
  }
  function onEnter(id) {
    if (G.moto && G.moto.room === id) startFlick(2);
    if (id === 'corredor' && !G.corridorFirst) {
      G.corridorFirst = 1;
      call('moto', 'bah, essa motoquinha de novo. escuta o chão, guri. o chão conta.');
      // a motoquinha passa em até 15s (roteirizado)
      setTimeout(() => { if (alive && G.mode !== 'maze') { G.moto.wait = 0; G.moto.idx = MOTO_ROUTE.indexOf('corredor'); nextMotoRoom('corredor', 'lobby'); } }, 6000);
    }
    if (id === 'banheiro') {
      G.bathroomLockUntil = G.time + 12 + Math.random() * 12;
      setTimeout(() => { if (alive && G.room === 'banheiro') { SFX.porta(); caption('a porta bateu sozinha.'); } }, 700);
    }
    if (id === 'porao' && awake()) call('fundos', 'guri, sai pelos fundos. não olha o salão.');
    if (id === 'salao' && G.flags.baile) caption('o salão está aceso. ninguém dançando.', 3000);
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
    if (G.hidden) { G.hidden = null; caption('você sai do esconderijo.'); return; }
    if (s.hide) { G.hidden = s; caption('você se esconde. (E pra sair)'); return; }
    if (s.item === 'fita') { G.taken.add(s.id); G.fitas += 1; caption('uma fita de máquina de escrever. ainda tem tinta.'); SFX.folha(); return; }
    if (s.item === 'chave_porao') { G.taken.add(s.id); F.chave_porao = true; caption('uma chave de ferro pesada, com uma etiqueta: PORÃO.'); return; }
    const id = s.id;
    if (id.startsWith('maquina')) return typewriterSave(id);
    if (id.startsWith('telefone')) return phoneMenu();
    if (id === 'pasta') { G.taken.add('pasta'); F.pasta = true; G.folhas.push({ n: 1, err: 3 }, { n: 2, err: 7 }, { n: 3, err: 1 }, { n: 4, err: 10 }, { n: 5, err: 5 }); caption('a pasta do caseiro anterior. dez divisórias de latão, cinco vazias. (Tab abre)', 3600); setTimeout(() => alive && call('primeira', 'central, Iolanda falando. tá me ouvindo, guri? pois então. não dá corda pra essa máquina de escrever.'), 2500); return; }
    if (id === 'livro') return guestBook();
    if (id === 'foto') return photoZoom(false);
    if (id === 'chaves') { caption('o quadro de chaves. todas no lugar. um gancho sem número, vazio.'); return; }
    if (id === 'loide') return talkLoide();
    if (id === 'tias') return talkTias();
    if (id === 'vigia') return talkVigia();
    if (id === 'porta_sem_numero') { caption('a porta não abre. a moldura do número tá vazia.'); SFX.trancada(); return; }
    if (id === 'porta_trancada') { caption('trancada.'); SFX.trancada(); return; }
    if (id === 'espelho_banheiro') return mirrorGlimpse();
    if (id === 'cortina') { caption('você não abre.'); return; }
    if (id === 'diario') return diary();
    if (id === 'caldeira') { caption('a caldeira ronca. o ponteiro tá no vermelho faz tempo.'); return; }
    if (id === 'portao_bar') { caption(lockMsg('fundos_bar') || 'o portão dos fundos. dá pro jardim.'); return; }
  }
  function phoneMenu() {
    if (G.time < G.lineMuteUntil) { caption('a linha tá muda.'); return; }
    SFX.chiado();
    const ramal = G.room;
    iolanda('central, Iolanda falando.', ramal);
    talk('CENTRAL — DONA IOLANDA', '"central, Iolanda falando."', ['Pedir socorro', 'Perguntar do hotel', 'Perguntar quem é ela', 'Xingar e bater o fone'], (i) => {
      const lines = [
        'a serra tá fechada, guri. até setembro. eu fico na linha.',
        'teve baile, teve orquestra, e a central recebeu uma ligação daí às onze e cinquenta e nove. ninguém falou nada. só música.',
        'telefonista, ué. alguém tem que ligar as pessoas.',
      ];
      if (i === 3) { G.lineMuteUntil = G.time + 120; closeModal(); caption('você bate o fone no gancho. a linha ficou muda.'); SFX.trancada(); return; }
      iolanda(lines[i], ramal);
      $('sg-modal').querySelector('.sg-talk-line').textContent = `"${lines[i]}"`;
    });
  }
  function talkLoide() {
    const F = G.flags;
    talk('SEU LÓIDE, O BARMAN', '"o senhor demorou, seu Zé. a casa guardou seu lugar."', ['Aceitar a bebida', 'Recusar', 'Pedir fiado', 'Perguntar do Gradim', 'Provocar ("tu é garçom de defunto?")', 'Xingar'], (i) => {
      const line = $('sg-modal').querySelector('.sg-talk-line');
      if (i === 0) { if (!F.bebeu) { F.bebeu = true; F.chave_fundos = true; startWaltz(); musicGain.gain.value = Math.max(musicGain.gain.value, 0.25); } line.textContent = '"à casa." (ele empurra o copo e, junto, uma chave pequena: PORTÃO DOS FUNDOS.)'; }
      if (i === 1) line.textContent = '"o senhor que sabe."';
      if (i === 2) { F.fiado = true; line.textContent = '"pode deixar, eu anoto." (ele escreve alguma coisa num caderno e sorri.)'; }
      if (i === 3) line.textContent = '"trabalhador. trabalhador DEMAIS."';
      if (i === 4) { F.loide_sumiu = true; closeModal(); startFlick(1); caption('o sorriso dele aumentou. a luz piscou. o bar tá vazio.', 3400); }
      if (i === 5) { F.loide_xingado = true; closeModal(); startFlick(1); caption('o rosto dele não mudou. só as luzes. o bar e o salão trancaram.', 3600); }
    });
  }
  function talkTias() {
    const F = G.flags;
    const eco = F.tias_eco;
    talk('DALVA E DIRCE', eco ? '"vem jogar com a gente, moço." ... "vem jogar com a gente, moço."' : '"vem jogar com a gente, moço. pra sempre. pra sempre."', ['Jogar uma rodada', 'Perguntar do quarto do 2º andar', 'Provocar ("vocês são duas ou é uma com eco?")', 'Xingar'], (i) => {
      const line = $('sg-modal').querySelector('.sg-talk-line');
      if (i === 0) { closeModal(); bingo(); }
      if (i === 1) line.textContent = '"a gente não sobe lá. a gente desce de lá."';
      if (i === 2) { F.tias_eco = true; line.textContent = '"..." (uma fala, a outra repete um segundo depois. pra sempre.)'; }
      if (i === 3) { F.tias_xingadas = true; closeModal(); caption('as duas se viraram ao mesmo tempo. a sala do bingo trancou com você do lado de fora.', 3600); enterRoom('salao', [13.1, 2.4], 'bingo'); }
    });
    // o número que não tem na cartela (só som + legenda)
    setTimeout(() => {
      if (!alive) return;
      for (const [k, f] of [[0, 392], [1, 330], [2, 494]]) { tone(f, f * 0.98, 0.35, { type: 'triangle', vol: 0.06, t: k * 0.5 }); tone(f * 1.01, f, 0.35, { type: 'triangle', vol: 0.05, t: k * 0.5 + 0.015 }); }
      caption('[as duas cantam um número que não tem na cartela]', 2600);
    }, 1500);
  }
  function bingo() {
    let t = 20; let marked = new Set(); const called = [];
    const card = () => Array.from({ length: 9 }, () => 1 + ((Math.random() * 75) | 0));
    let nums = card();
    const m = modal(`<div class="sg-bingo"><div class="sg-talk-name">BINGO DAS TIAS — <span id="sg-bt">20</span>s</div><div class="sg-bingo-called" id="sg-bc"></div><div class="sg-bingo-card" id="sg-bcard"></div></div>`, 'bingo');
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
        m.querySelector('.sg-bingo').innerHTML = '<div class="sg-talk-line">"ai, que pena, moço. quase. toma, de lembrança." (um dedal de prata.)</div><button type="button" class="sg-opt" id="sg-bok">ok</button>';
        $('sg-bok').addEventListener('click', closeModal);
      }
    }, 1000);
  }
  function talkVigia() {
    if (awake()) { caption('a câmara fria tá aberta. e vazia.'); return; }
    SFX.vigia();
    talk('PELA VIGIA EMBAÇADA', '"eu só vim consertar a caldeira, rapaz. só isso."', ['Perguntar', 'Pedir conselho', 'Mentir ("o gerente mandou te soltar")', 'Provocar ("tu não deu conta do serviço")'], (i) => {
      const line = $('sg-modal').querySelector('.sg-talk-line');
      if (i === 0) line.textContent = '"a máquina pede folha. eu dei folha. ela pediu mais. ...a gente sempre foi o caseiro. tu só chegou atrasado."';
      if (i === 1) line.textContent = '"o labirinto não perdoa quem anda pra frente."';
      if (i === 2) line.textContent = '(ele ri. a risada fica no vidro.)';
      if (i === 3) { G.flags.gradim_provocado = true; line.textContent = '(ele abre os olhos.)'; if (G.saves >= 2) setTimeout(() => alive && wakeGradim(), 1500); }
    });
  }
  function guestBook() {
    const rows = [
      ['Família Bertolini', 'quarto 12', '27/12/1958'],
      ['Sr. e Sra. Fagundes', 'quarto 21', '28/12/1958'],
      ['Dalva e Dirce Moura', 'quarto 14', '29/12/1958'],
      ['Orquestra Serrana (7)', 'anexo', '30/12/1958'],
      ['Gradim', 'quarto do caseiro', '—'],
    ];
    if (G.flags.fiado) rows.push(['J. ......', 'quarto do caseiro', '31/12/1958']);
    modal(`<div class="sg-sheet book"><div class="sg-sheet-h">LIVRO DE HÓSPEDES</div>${rows.map((r) => `<div class="sg-book-row"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span></div>`).join('')}<button type="button" class="sg-opt ghost" id="sg-x">fechar</button></div>`, 'paper');
    $('sg-x').addEventListener('click', closeModal);
  }
  function diary() {
    modal(`<div class="sg-sheet diary"><div class="sg-sheet-h">diário do Gradim</div>
      <div class="sg-hand">dia 3 — a caldeira tá boa. o salão é que não dorme.</div>
      <div class="sg-hand">dia 9 — a máquina pediu folha. eu dei folha.</div>
      <div class="sg-hand">dia 14 — a máquina pediu mais.</div>
      <div class="sg-hand">dia ?? — tem uma porta no 2º andar que não tem número. no espelho tem.</div>
      <button type="button" class="sg-opt ghost" id="sg-x">fechar</button></div>`, 'paper');
    $('sg-x').addEventListener('click', closeModal);
  }
  function photoZoom(withZe) {
    const cv = drawPhoto(withZe);
    const m = modal(`<div class="sg-photo ${withZe ? 'final' : ''}"><canvas width="128" height="64"></canvas>${withZe ? '' : '<button type="button" class="sg-opt ghost" id="sg-x">fechar</button>'}</div>`, 'photo');
    m.querySelector('canvas').getContext('2d').drawImage(cv, 0, 0);
    if (!withZe) { $('sg-x').addEventListener('click', closeModal); caption('Baile de Inverno, 31.12.1958. na primeira fila, um espaço vazio.', 3200); }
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
    setTimeout(() => { if (alive) { closeModal(); caption('no espelho, de relance: um homem cansado de gorro. você.', 3000); } }, 1300);
  }

  // ------------------------------------------------------------------ ENTRADA DE CONTROLE
  const keys = new Set();
  let lockedDir = null; let lastSig = ''; let lastCamKey = '';
  let walkTo = null; let walkSpot = null;
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    if (k === 'tab') { e.preventDefault(); if (G.mode === 'hotel') openPasta(); else if (G.mode === 'modal' && $('sg-modal').classList.contains('pasta')) closeModal(); return; }
    if (k === 'escape' && G.mode === 'modal' && !$('sg-modal').classList.contains('typing')) { closeModal(); return; }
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
    if (dir) {
      const sp = (G.running ? 3.0 : 1.8) * dt;
      const ok = moveIn(G.room, { get x() { return G.px; }, set x(v) { G.px = v; }, get z() { return G.pz; }, set z(v) { G.pz = v; } }, dir[0] * sp, dir[1] * sp);
      if (!ok && walkTo) walkTo = null;
      G.yaw = Math.atan2(dir[0], dir[1]);
      G.phase += dt * (G.running ? 12 : 8);
      G.moving = true;
      G.stepT = (G.stepT || 0) - dt;
      if (G.stepT <= 0) { G.stepT = G.running ? 0.28 : 0.42; SFX.passo(); }
    } else G.moving = false;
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
    if (G.room === 'bar' && !G.flags.loide_sumiu && !G.flags.loide_xingado && r.npc) drawActor(LOIDE, {}, r.npc.p[0], r.npc.p[1], 0, lights);
    if (G.room === 'salao' && G.flags.baile && !G.flags.loide_sumiu && !G.flags.loide_xingado) drawActor(LOIDE, {}, 7.5, 3.4, Math.PI * 0.8, lights);
    if (G.room === 'bingo' && !G.flags.tias_xingadas) { drawActor(TIA, {}, 2.3, 2.55, Math.PI / 2, lights); drawActor(TIA, {}, 4.9, 2.55, -Math.PI / 2, lights); }
    // motoquinha
    if (G.moto && G.moto.room === G.room && G.moto.wait <= 0) drawActor(MOTO, {}, G.moto.x, G.moto.z, G.moto.yaw, lights);
    // Gradim
    const g = G.grad;
    if (g && g.state !== 'dormindo' && g.room === G.room) drawActor(GRADIM, walkPose(g.ph, 0.8), g.x, g.z, g.yaw, lights, 1, [0.82, 0.9, 1.08]);
    // o caseiro (você)
    if (!G.hidden) drawActor(ZE, G.moving ? walkPose(G.phase, G.running ? 1.2 : 1) : {}, G.px, G.pz, G.yaw, lights);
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
    if (G.mode !== 'hotel' && G.mode !== 'modal') return;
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
          const txt = `E · ${s.label}`;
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
    caption('o jardim de inverno. cerca viva até onde a lanterna alcança.', 3200);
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
      if (M.gState !== 'congelado') { caption('o portão não abre. tem alguém vindo.'); SFX.trancada(); return; }
      if (!M.open) { M.open = true; caption('o portão cedeu.'); SFX.porta(); setTimeout(() => alive && startEnd(), 1600); }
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
    const fade = $('sg-fade'); fade.className = 'sg-fade white on'; fade.innerHTML = '<div class="sg-fade-txt">a casa guardou seu lugar.</div>';
    setTimeout(() => {
      if (!alive) return;
      fade.className = 'sg-fade'; fade.innerHTML = '';
      Object.assign(M, { x: M.start[0], y: M.start[1], prints: [], gx: M.start[0], gy: M.start[1], gState: 'espera', gT: 6, gIdx: 0, sniff: null });
      G.mode = 'maze';
    }, 3200);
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
    if (M.gState === 'espera') { M.gT -= dt; if (M.gT <= 0) { M.gState = 'trilha'; M.gIdx = 0; caption('passos pesados na neve, atrás de você.', 2600); } }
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
                caption('os passos pararam. ele sentou no fim da trilha.', 3200);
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

  // ------------------------------------------------------------------ ABERTURA E FINAL
  async function intro() {
    G.mode = 'intro';
    const scenes = [
      { draw: drawFacade, text: 'Serra gaúcha. Inverno. A estrada vai fechar.', ms: 3400 },
      { draw: drawMirrorCar, text: '(no retrovisor da Rural, o rosto do caseiro novo)', ms: 3000 },
      { draw: drawFacade, text: 'SEU ULMAR: "o caseiro anterior teve um probleminha. nada de mais."', ms: 3600 },
      { draw: drawFacade, text: 'SEU ULMAR: "caldeira ligada, porta fechada, e não mexe no salão. o salão cuida de si."', ms: 4000 },
      { draw: drawFacade, text: 'SEU ULMAR: "telefone não pega, mas a central às vezes liga. atende, que é educação."', ms: 4000, taillights: true },
    ];
    const skip = document.createElement('button');
    skip.className = 'sg-skip'; skip.textContent = 'pular ›';
    $('sg-screen').appendChild(skip);
    let skipped = false;
    skip.addEventListener('click', () => { skipped = true; });
    setTimeout(() => alive && setOperatorRemark(['hotel de serra.', 'NEVE.', 'no brasil.', 'tá. isso eu também não fiz.', 'não fiz e pronto.'], { priority: 'urgent' }), 1800);
    for (const sc of scenes) {
      if (skipped || !alive) break;
      caption(sc.text, sc.ms);
      const t0 = performance.now();
      while (performance.now() - t0 < sc.ms && !skipped && alive) {
        sc.draw((performance.now() - t0) / 1000, sc.taillights);
        await new Promise((r) => requestAnimationFrame(r));
      }
    }
    skip.remove();
    if (!alive) return;
    G.mode = 'hotel';
    G.actStart = snapshot();
    caption('a recepção. a pasta do caseiro anterior tá no balcão.', 3200);
  }
  function drawFacade(t, tail) {
    const g = mg;
    g.fillStyle = '#1a2230'; g.fillRect(0, 0, RW, RH);
    g.fillStyle = '#2a3440'; g.fillRect(0, 150, RW, 90);
    // hotel
    g.fillStyle = '#10161d'; g.fillRect(60, 60, 200, 100);
    g.beginPath(); g.moveTo(50, 62); g.lineTo(160, 22); g.lineTo(270, 62); g.fill();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { const lit = r === 2 && c === 3; g.fillStyle = lit ? '#e8b060' : '#1e2630'; g.fillRect(74 + c * 23, 74 + r * 28, 10, 14); }
    g.fillStyle = '#d9dee2'; g.fillRect(0, 158, RW, 82);
    if (tail) { const k = Math.min(1, t / 3.5); g.fillStyle = '#c02020'; g.fillRect(150 + k * 120, 200 - k * 30, 4, 3); g.fillRect(166 + k * 120, 200 - k * 30, 4, 3); }
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const f of snowFlakes) { f.y += f.s * 2.2; f.x -= f.s * 1.5; if (f.y > RH) { f.y = -2; f.x = Math.random() * RW + 60; } g.fillRect(f.x, f.y, 2, 2); }
    const d = g.getImageData(0, 0, RW, RH).data; frame.color.set(d); present(frame, img); ctx.putImageData(img, 0, 0);
    octx.clearRect(0, 0, over.width, over.height);
  }
  function drawMirrorCar() {
    const g = mg;
    g.fillStyle = '#0c0e12'; g.fillRect(0, 0, RW, RH);
    g.fillStyle = '#3a3e44'; g.fillRect(90, 60, 140, 60);
    g.fillStyle = '#5a7480'; g.fillRect(96, 66, 128, 48);
    g.fillStyle = '#ce9e7e'; g.fillRect(140, 76, 40, 38);
    g.fillStyle = '#787c80'; g.fillRect(136, 66, 48, 16);
    g.fillStyle = '#2a1a14'; g.fillRect(150, 90, 6, 4); g.fillRect(164, 90, 6, 4); g.fillRect(152, 104, 16, 2);
    g.fillStyle = 'rgba(255,255,255,0.7)'; for (const f of snowFlakes) { f.y += f.s * 3; if (f.y > RH) f.y = -2; g.fillRect(f.x, f.y, 1, 2); }
    const d = g.getImageData(0, 0, RW, RH).data; frame.color.set(d); present(frame, img); ctx.putImageData(img, 0, 0);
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
    setOperatorRemark(['tá.', 'eu não vou mais em hotel. nunca.', 'nem em motel.'], { priority: 'action', key: true });
    const box = document.createElement('div');
    box.className = 'sg-endbox';
    box.innerHTML = `<div class="sg-end-txt">Baile de Inverno — Hotel Serra Gelada — 31.12.1958.<br>Na primeira fila, sorrindo, de gorro: o caseiro.</div>
      <div class="sg-end-txt small">${G.flags.folhas_10 ? 'a pasta tá completa. dez folhas, a mesma frase, nenhuma igual.' : 'a pasta ficou pela metade.'}</div>
      <button type="button" class="sg-opt" id="sg-end-book">📕 FECHAR O LIVRO</button>`;
    m.appendChild(box);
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
    if (G.mode === 'hotel') {
      G.time += dt;
      updatePlayer(dt);
      updateMoto(dt);
      updateGradim(dt);
      if (!awake() && G.time >= 540) wakeGradim();
      if (musicGain && G.flags.baile && actx) {
        const near = G.room === 'salao' ? 0.9 : roomPath('salao', G.room).length === 2 ? 0.3 : G.flags.bebeu ? 0.15 : 0;
        musicGain.gain.value += (near - musicGain.gain.value) * Math.min(1, dt * 2);
      }
      renderHotel(dt);
    } else if (G.mode === 'modal' || G.mode === 'endview') {
      if (G.mode === 'endview') { renderHotel(dt); return; }
      if (G.prevMode === 'hotel') renderHotel(dt);
    } else if (G.mode === 'maze') { updateMaze(dt); renderMaze(dt); }
    else if (G.mode === 'mazecaught') renderMaze(dt);
    else if (G.mode === 'caught') renderHotel(dt);
    renderSide();
  }
  function dispose() {
    alive = false;
    clearTimeout(waltzT);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    try { actx?.close(); } catch {}
  }
  $('sg-back').addEventListener('click', () => { dispose(); returnToCave(caveState); });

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
