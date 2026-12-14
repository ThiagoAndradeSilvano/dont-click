// ============================================================================
// LIVRO VI — TÁ CHEGANDO? (corrida de cartucho 16 bits + paradas no posto em foto de filme) · resposta 101
// 30 de dezembro, 4 da manhã. A perua bege da família, o Júnior com carta de três semanas no volante,
// o pai que conhece um atalho e nunca pergunta. A estrada volta pro mesmo posto, volta após volta.
// Verbo: REPARAR. Rádio AM que precisa de sintonia, a máquina da mãe (24 poses), a família no painel,
// a moça de branco da estrada, e o chefão: o orgulho do pai, derrubado com fotos.
// Enigma: o rádio lê a previsão "na altura de" cidades do litoral de norte pra sul; o pai jura que a
// estrada "começa lá em Touros"; os marcos mostram só o estado (o número da BR tá coberto).
// BR-101 → 101. Nada disso é dito no jogo.
// ============================================================================
import './story6_tachegando.css';
import { logVoice } from './logVoice.js';

const W = 320;
const H = 180;
const SEG = 200;
const ROADW = 2000;
const CAMH = 1000;
const DRAW = 150;
const CAMDEPTH = 1 / Math.tan((100 / 2) * (Math.PI / 180));
const PLAYERZ = CAMH * CAMDEPTH;
const MAXSPEED = 12000; // 120 km/h
const DATA_FOTO = "30 12 '94";

// as cidades da previsão (sempre de norte pra sul, a lista inteira relida a cada volta)
const CIDADES = [['Natal', 'João Pessoa'], ['Recife', 'Maceió'], ['Aracaju', 'Vitória'], ['Rio de Janeiro', 'Joinville', 'Florianópolis']];
const CLIMA = { Natal: 'céu limpo, vento leste', 'João Pessoa': 'sol entre nuvens', Recife: 'pancada de chuva no fim da tarde', Maceió: 'mar calmo', Aracaju: 'calor', Vitória: 'nublado', 'Rio de Janeiro': 'abafado, sujeito a trovoada', Joinville: 'garoa', Florianópolis: 'vento sul, mar agitado' };
// marcos de km na estrada (só o estado e o km; o número da BR tá coberto)
const MARCOS_ESTRADA = [[], [['PB', 12], ['PE', 33]], [['AL', 70], ['SE', 41]], [['ES', 150], ['RJ', 77]], [['SC', 98]]];
const MARCOS_POSTO = [['PE', 47], ['AL', 112], ['SE', 88], ['RJ', 201]];
const FREQ = [1020, 680, 1340, 860, 1180];
const PALETTES = [
  { sky: ['#1b1440', '#3a2a6a', '#c2457a', '#f29b4b'], grass: ['#2e6a3a', '#286034'], road: ['#4a4a55', '#44444e'], rumble: ['#c83030', '#e8e8e8'], lane: '#e8e8e8', sea: '#3a6aa8', hill: '#24503a', fog: null, name: 'madrugada' },
  { sky: ['#2b1b4a', '#c2457a', '#f29b4b', '#ffd27a'], grass: ['#3a8a44', '#348040'], road: ['#4a4a55', '#3c3c46'], rumble: ['#c83030', '#f0f0f0'], lane: '#f0f0f0', sea: '#4fa3d9', hill: '#1f6b3a', fog: null, name: 'tarde' },
  { sky: ['#4a5260', '#5a6470', '#78828e', '#8a949e'], grass: ['#2e6a3a', '#2a6036'], road: ['#3a3e48', '#34383f'], rumble: ['#a83030', '#c8c8c8'], lane: '#c8c8c8', sea: '#5a7a98', hill: '#2a4a38', fog: null, name: 'chuva', rain: true },
  { sky: ['#06081a', '#0e1030', '#141844', '#1a1e50'], grass: ['#1a3a22', '#16341e'], road: ['#2a2a34', '#26262e'], rumble: ['#6a2020', '#9a9a9a'], lane: '#e8c860', sea: '#1a2a4a', hill: '#10241a', fog: null, name: 'noite', night: true },
  { sky: ['#1e1438', '#2e1c48', '#4a2a5a', '#6a3a6a'], grass: ['#2a4a3a', '#264434'], road: ['#3a3444', '#34303e'], rumble: ['#8a3050', '#c8b8d8'], lane: '#d8c8e8', sea: '#3a3a6a', hill: '#22303a', fog: '#4a2a5a', name: 'madrugada roxa' },
];

export function runStory6TaChegando({ app, setOperatorRemark, resetIdleChillTimer, finishStory, returnToCave, caveState, registerCleanup  }) {
  registerCleanup?.(() => { dispose(); });
  document.body.className = 'story-mode-6tc';
  document.title = 'naoclique // tá chegando?';
  if (resetIdleChillTimer) resetIdleChillTimer();
  if (!document.getElementById('tc6-font')) {
    const lk = document.createElement('link');
    lk.id = 'tc6-font';
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap';
    document.head.appendChild(lk);
  }

  app.innerHTML = `
    <div class="t6-shell">
      <div class="operator-feed story-main-log">
        <span class="operator-tag">log</span>
        <span id="operator-msg"></span>
      </div>
      <div class="t6-top">
        <button type="button" class="story-back-btn" id="t6-back">← Voltar para a Caverna</button>
        <div class="t6-title">TÁ CHEGANDO?</div>
        <div class="t6-hud"><span id="t6-film">🎞️ 24</span><button type="button" class="t6-hud-btn" id="t6-album-btn">ÁLBUM</button></div>
      </div>
      <div class="t6-wrap" id="t6-wrap">
        <div class="t6-stage" id="t6-stage">
          <canvas id="t6-road" width="${W}" height="${H}"></canvas>
          <canvas id="t6-pano" width="640" height="360"></canvas>
          <canvas id="t6-grain" width="160" height="90"></canvas>
          <div class="t6-speed" id="t6-speed"></div>
          <div class="t6-caption" id="t6-caption"></div>
          <div class="t6-hot" id="t6-hot"></div>
          <div class="t6-flash" id="t6-flash"></div>
          <div class="t6-modal" id="t6-modal"></div>
          <div class="t6-touch" id="t6-touch">
            <button type="button" class="t6-tb" id="t6-t-brake">FREIO</button>
            <button type="button" class="t6-tb" id="t6-t-photo">📷</button>
          </div>
          <button type="button" class="t6-photo-btn" id="t6-photo">📷 Mãe, tira foto! <small>(F)</small></button>
        </div>
      </div>
      <div class="t6-panel">
        <div class="t6-radio">
          <div class="t6-radio-face">
            <div class="t6-radio-disp" id="t6-radio-disp">— chiado —</div>
            <div class="t6-dial" id="t6-dial"><div class="t6-dial-scale">${[540, 700, 900, 1100, 1300, 1500].map((f) => `<span style="left:${((f - 530) / 1070) * 100}%">${f}</span>`).join('')}</div><div class="t6-needle" id="t6-needle"></div></div>
          </div>
          <div class="t6-freq" id="t6-freq">AM 530</div>
        </div>
        <div class="t6-family" id="t6-family"></div>
        <div class="t6-isopor" id="t6-isopor"></div>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);
  const road = $('t6-road');
  const rx = road.getContext('2d');
  const pano = $('t6-pano');
  const px = pano.getContext('2d');
  let alive = true;

  // ------------------------------------------------------------------ ÁUDIO (chiptune original, motor, rádio AM)
  let actx = null; let master = null; let musicBus = null; let engine = null; let radioNoise = null; let radioVoice = null;
  function audio() {
    if (actx) { if (actx.state === 'suspended') actx.resume(); return actx; }
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    master = actx.createGain(); master.gain.value = 0.8; master.connect(actx.destination);
    musicBus = actx.createGain(); musicBus.gain.value = 0.22; musicBus.connect(master);
    // motor
    const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 50;
    const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300;
    const g = actx.createGain(); g.gain.value = 0;
    o.connect(f); f.connect(g); g.connect(master); o.start();
    engine = { o, g };
    // rádio: chiado (ruído + passa-banda + zumbido de 60 Hz)
    const b = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ns = actx.createBufferSource(); ns.buffer = b; ns.loop = true;
    const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 0.5;
    const ng = actx.createGain(); ng.gain.value = 0;
    ns.connect(bp); bp.connect(ng); ng.connect(master); ns.start();
    const hum = actx.createOscillator(); hum.frequency.value = 60; const hg = actx.createGain(); hg.gain.value = 0; hum.connect(hg); hg.connect(master); hum.start();
    radioNoise = { ng, hg };
    // "voz" do locutor (abafada, sem palavra: só o tom de quem fala no rádio)
    const vo = actx.createOscillator(); vo.type = 'sawtooth'; vo.frequency.value = 110;
    const vf = actx.createBiquadFilter(); vf.type = 'bandpass'; vf.frequency.value = 700; vf.Q.value = 2;
    const vg = actx.createGain(); vg.gain.value = 0;
    vo.connect(vf); vf.connect(vg); vg.connect(master); vo.start();
    radioVoice = { vo, vf, vg };
    return actx;
  }
  function tone(f0, f1, dur, { type = 'square', vol = 0.1, t = 0, bus, pan = 0 } = {}) {
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + t;
    const o = c.createOscillator(); const g = c.createGain(); const p = c.createStereoPanner();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    p.pan.value = Math.max(-1, Math.min(1, pan));
    o.connect(g); g.connect(p); p.connect(bus || master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, { f = 1500, type = 'lowpass', vol = 0.2, t = 0, bus, pan = 0 } = {}) {
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + t;
    const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(); s.buffer = b;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f;
    const g = c.createGain(); g.gain.value = vol; const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
    s.connect(fl); fl.connect(g); g.connect(p); p.connect(bus || master); s.start(t0);
  }
  const SFX = {
    flash: () => { tone(3000, 3000, 0.05, { type: 'square', vol: 0.05 }); noise(0.15, { f: 5000, type: 'highpass', vol: 0.2, t: 0.03 }); tone(2400, 4000, 0.4, { type: 'sine', vol: 0.03, t: 0.05 }); },
    avanca: () => { noise(0.25, { f: 1200, type: 'bandpass', vol: 0.1 }); },
    batida: () => { noise(0.3, { f: 400, vol: 0.4 }); tone(120, 50, 0.3, { vol: 0.2 }); },
    latido: (pan = 0) => { tone(520, 340, 0.08, { type: 'sawtooth', vol: 0.12, pan }); tone(560, 360, 0.08, { type: 'sawtooth', vol: 0.12, t: 0.14, pan }); },
    isopor: () => noise(0.2, { f: 800, vol: 0.12 }),
    moeda: () => { tone(1800, 1800, 0.06, { type: 'triangle', vol: 0.1 }); tone(2400, 2400, 0.12, { type: 'triangle', vol: 0.08, t: 0.06 }); },
    porta: () => { noise(0.12, { f: 600, vol: 0.2 }); tone(200, 120, 0.12, { vol: 0.1, t: 0.1 }); },
    acerto: () => { tone(660, 660, 0.1, { vol: 0.1 }); tone(880, 880, 0.18, { vol: 0.1, t: 0.1 }); },
    erro: () => tone(220, 160, 0.3, { type: 'sawtooth', vol: 0.08 }),
  };
  const TRACKS = {
    dia: { bpm: 140, bass: [45, 0, 45, 52, 0, 45, 50, 0, 43, 0, 43, 50, 0, 43, 47, 0], lead: [69, 0, 72, 0, 76, 74, 72, 0, 67, 0, 71, 0, 74, 72, 71, 69], drum: [1, 0, 2, 0, 1, 1, 2, 0, 1, 0, 2, 0, 1, 1, 2, 2] },
    chuva: { bpm: 112, bass: [41, 0, 0, 48, 0, 0, 46, 0, 43, 0, 0, 50, 0, 0, 48, 0], lead: [65, 0, 0, 68, 0, 70, 68, 0, 67, 0, 0, 63, 0, 65, 0, 0], drum: [1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 1, 0, 2, 0, 0, 0] },
    noite: { bpm: 96, bass: [38, 0, 0, 0, 45, 0, 0, 0, 41, 0, 0, 0, 40, 0, 0, 0], lead: [62, 0, 65, 0, 69, 0, 0, 68, 0, 0, 65, 0, 64, 0, 0, 0], drum: [1, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0, 0, 0, 0, 2, 0] },
    sol: { bpm: 120, bass: [48, 0, 55, 0, 53, 0, 55, 0, 45, 0, 52, 0, 50, 0, 52, 0], lead: [72, 76, 79, 0, 77, 76, 74, 0, 72, 74, 76, 79, 81, 0, 79, 0], drum: [1, 0, 2, 0, 1, 0, 2, 1, 1, 0, 2, 0, 1, 0, 2, 2] },
  };
  let musicT = null; let musicId = null;
  function playMusic(id) {
    if (musicId === id) return;
    stopMusic(); musicId = id;
    const c = audio(); if (!c) return;
    const P = TRACKS[id]; const st = 60 / P.bpm / 4; let next = c.currentTime + 0.05; let i = 0;
    const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const tick = () => {
      if (!alive || musicId !== id) return;
      while (next < c.currentTime + 0.25) {
        const s = i % 16; const dt = next - c.currentTime;
        if (P.bass[s]) tone(midi(P.bass[s]), midi(P.bass[s]), st * 1.8, { type: 'triangle', vol: 0.2, t: dt, bus: musicBus });
        if (P.lead[s]) tone(midi(P.lead[s]), midi(P.lead[s]), st * 1.5, { type: 'square', vol: 0.06, t: dt, bus: musicBus });
        if (P.drum[s] === 1) tone(150, 50, 0.1, { type: 'sine', vol: 0.3, t: dt, bus: musicBus });
        if (P.drum[s] === 2) noise(0.06, { f: 6000, type: 'highpass', vol: 0.12, t: dt, bus: musicBus });
        next += st; i += 1;
      }
      musicT = setTimeout(tick, 60);
    };
    tick();
  }
  function stopMusic() { clearTimeout(musicT); musicId = null; }

  // ------------------------------------------------------------------ SPRITES EM PIXEL (feitos no código)
  function spr(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw(g); return c; }
  // fonte de pixel 3x5 (marcos e placas nítidos na foto)
  const GL = {
    P: '111101111100100', B: '110101110101110', E: '111100110100111', A: '010101111101101', L: '100100100100111', S: '111100111001111',
    R: '110101110101101', J: '001001001101111', C: '111100100100111', T: '111010010010010', D: '110101101101110', O: '111101101101111',
    I: '111010010010111', K: '101110100110101', M: '101111111101101', G: '111100101101111', N: '110101101101101', U: '101101101101111',
    0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111',
    6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111', ' ': '000000000000000',
  };
  function pixText(g, text, x, y, sc, color) {
    g.fillStyle = color;
    let cx = x;
    for (const ch of String(text).toUpperCase()) {
      const b = GL[ch] || GL[' '];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (b[r * 3 + c] === '1') g.fillRect(cx + c * sc, y + r * sc, sc, sc);
      cx += 4 * sc;
    }
  }
  const SPR = {
    coqueiro: spr(34, 56, (g) => {
      g.fillStyle = '#7a5030'; for (let y = 18; y < 56; y++) g.fillRect(16 + Math.round(Math.sin(y / 9) * 3), y, 4, 1);
      g.fillStyle = '#1f6b3a';
      for (const [dx, dy] of [[-15, 6], [14, 6], [-12, -2], [12, -2], [-4, -8], [6, -8]]) { g.beginPath(); g.moveTo(18, 18); g.quadraticCurveTo(18 + dx * 0.6, 10 + dy, 18 + dx, 20 + dy * 0.2); g.lineTo(18 + dx * 0.9, 22 + dy * 0.2); g.closePath(); g.fill(); }
      g.fillStyle = '#2a8a4a'; g.fillRect(14, 14, 8, 4);
      g.fillStyle = '#5a3a1a'; g.fillRect(16, 18, 3, 3); g.fillRect(20, 19, 3, 3);
    }),
    placaPastel: spr(70, 44, (g) => {
      g.fillStyle = '#5a5a5a'; g.fillRect(14, 28, 4, 16); g.fillRect(52, 28, 4, 16);
      g.fillStyle = '#f2f2e8'; g.fillRect(0, 0, 70, 30); g.fillStyle = '#c83030'; g.fillRect(0, 0, 70, 3); g.fillRect(0, 27, 70, 3);
      pixText(g, 'PASTEL', 3, 6, 1, '#c83030'); pixText(g, 'DO TIO', 34, 6, 1, '#c83030');
      pixText(g, '2 KM', 15, 14, 2, '#1a1a1a');
    }),
    caminhao: spr(44, 46, (g) => {
      g.fillStyle = '#2a5aa8'; g.fillRect(2, 0, 40, 36); g.fillStyle = '#1e4688'; g.fillRect(21, 0, 2, 36);
      g.fillStyle = '#8a8a8a'; g.fillRect(2, 36, 40, 3); g.fillStyle = '#1a1a1a'; g.fillRect(4, 39, 8, 7); g.fillRect(32, 39, 8, 7);
      g.fillStyle = '#e83030'; g.fillRect(2, 32, 4, 3); g.fillRect(38, 32, 4, 3);
      g.fillStyle = '#e8c860'; g.fillRect(14, 30, 16, 4);
    }),
    caminhao2: spr(44, 46, (g) => {
      g.fillStyle = '#a83a2a'; g.fillRect(2, 0, 40, 36); g.fillStyle = '#7a2a1e'; g.fillRect(2, 12, 40, 2); g.fillRect(2, 24, 40, 2);
      g.fillStyle = '#8a8a8a'; g.fillRect(2, 36, 40, 3); g.fillStyle = '#1a1a1a'; g.fillRect(4, 39, 8, 7); g.fillRect(32, 39, 8, 7);
      g.fillStyle = '#e83030'; g.fillRect(2, 32, 4, 3); g.fillRect(38, 32, 4, 3);
    }),
    placaVerde: spr(44, 40, (g) => { g.fillStyle = '#5a5a5a'; g.fillRect(20, 22, 4, 18); g.fillStyle = '#1a7a3a'; g.fillRect(0, 0, 44, 24); g.fillStyle = '#f0f0f0'; g.fillRect(2, 2, 40, 1); g.fillRect(2, 21, 40, 1); }),
    pedagio: spr(96, 56, (g) => {
      g.fillStyle = '#d8d8d0'; g.fillRect(0, 0, 96, 10); g.fillStyle = '#c83030'; g.fillRect(0, 8, 96, 3);
      for (const x of [6, 40, 74]) { g.fillStyle = '#e8e2c8'; g.fillRect(x, 16, 16, 30); g.fillStyle = '#5a8aa8'; g.fillRect(x + 3, 20, 10, 8); g.fillStyle = '#8a8a8a'; g.fillRect(x + 2, 10, 2, 46); }
      g.fillStyle = '#1a1a1a'; g.font = 'bold 7px monospace'; g.fillText('PEDÁGIO', 30, 7);
    }),
    moca: spr(14, 30, (g) => {
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(4, 2, 6, 5); g.fillRect(2, 1, 10, 3);
      g.fillStyle = '#e8c8a8'; g.fillRect(5, 4, 4, 4);
      g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(4, 9); g.lineTo(10, 9); g.lineTo(13, 30); g.lineTo(1, 30); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(0, 4, 3, 20);
    }),
    guarda: spr(16, 10, (g) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 2, 16, 3); g.fillStyle = '#8a8a8a'; g.fillRect(2, 0, 2, 10); g.fillRect(12, 0, 2, 10); }),
  };
  // ------------------------------------------------------------------ ARTE DO DONO (story6/px e story6/foto)
  // Quando a imagem chega, ela entra no lugar do desenho do código. Os sprites da estrada são trocados no
  // próprio canvas (a pista guarda a referência), com tamanho "lógico" (lw/lh) pra manter a escala do jogo.
  const IMG6 = {};
  const PORTRAIT_FILE = {
    pai: (m) => (['bravo', 'teimoso', 'gritando'].includes(m) ? 'pai_irritado' : ['quebrado', 'triste', 'assustado', 'enjoado'].includes(m) ? 'pai_assustado' : 'pai_neutro'),
    mae: (m) => (['bravo', 'teimoso', 'gritando'].includes(m) ? 'mae_irritada' : ['quebrado', 'triste', 'enjoado', 'preocupada'].includes(m) ? 'mae_preocupada' : 'mae_neutra'),
    kel: (m) => (['bravo', 'teimoso', 'gritando'].includes(m) ? 'kel_irritada' : ['quebrado', 'triste', 'enjoado', 'assustada'].includes(m) ? 'kel_assustada' : 'kel_neutra'),
    dudu: (m) => (['enjoado', 'triste', 'quebrado'].includes(m) ? 'dudu_enjoado' : ['gritando', 'feliz', 'animado'].includes(m) ? 'dudu_animado' : 'dudu_neutro'),
    pipoca: (m) => (['latindo', 'gritando'].includes(m) ? 'pipoca_latindo' : ['bravo', 'alerta', 'teimoso'].includes(m) ? 'pipoca_alerta' : 'pipoca_neutra'),
    rosinha: (m) => (['triste', 'quebrado', 'sombria'].includes(m) ? 'rosinha_sombria' : ['feliz', 'sorriso'].includes(m) ? 'rosinha_sorriso' : 'rosinha_neutra'),
  };
  function cropAlpha(img) {
    const t = document.createElement('canvas'); t.width = img.width; t.height = img.height;
    const tg = t.getContext('2d'); tg.drawImage(img, 0, 0);
    const d = tg.getImageData(0, 0, t.width, t.height).data;
    let x0 = t.width; let y0 = t.height; let x1 = -1; let y1 = -1;
    for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) if (d[(y * t.width + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return t;
    const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
    c.getContext('2d').drawImage(t, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    return c;
  }
  function fitLogical(c, { lw, lh }) {
    c.lw = lw ?? (lh * c.width) / c.height;
    c.lh = lh ?? (lw * c.height) / c.width;
    return c;
  }
  function upgradeSprite(canvas, img, opts, filter) {
    const c = cropAlpha(img);
    canvas.width = c.width; canvas.height = c.height;
    const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
    if (filter) g.filter = filter;
    g.drawImage(c, 0, 0);
    fitLogical(canvas, opts);
  }
  // cobre um retângulo com a foto (sem esticar)
  function coverCanvas(img, w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const sc = Math.max(w / img.width, h / img.height);
    c.getContext('2d').drawImage(img, (w - img.width * sc) / 2, (h - img.height * sc) / 2, img.width * sc, img.height * sc);
    return c;
  }
  const SPR_IMG = {
    coqueiro: [['coqueiro', { lh: 56 }]], caminhao: [['caminhao', { lh: 46 }], ['caminhao2', { lh: 46 }, 'hue-rotate(160deg) saturate(1.2)']],
    placa_verde: [['placaVerde', { lh: 40 }]], outdoor_pastel: [['placaPastel', { lh: 44 }]], pedagio: [['pedagio', { lw: 96 }]],
    moca: [['moca', { lh: 30 }]], guarda_corpo: [['guarda', { lw: 16 }]],
  };
  const PX_FILES = ['coqueiro', 'caminhao', 'placa_verde', 'outdoor_pastel', 'pedagio', 'moca', 'guarda_corpo', 'marco', 'perua', 'perua_d1', 'perua_d2', 'perua_d3', 'perua_d4',
    'pai_neutro', 'pai_irritado', 'pai_assustado', 'mae_neutra', 'mae_irritada', 'mae_preocupada', 'kel_neutra', 'kel_irritada', 'kel_assustada',
    'dudu_neutro', 'dudu_enjoado', 'dudu_animado', 'pipoca_neutra', 'pipoca_alerta', 'pipoca_latindo', 'rosinha_neutra', 'rosinha_sorriso', 'rosinha_sombria'];
  const FOTO_FILES = ['posto_tarde', 'posto_noite', 'abertura', 'final', 'tio', 'caminhoneiro', 'moca_longe', 'moca_acenando', 'moca_janela', 'flor', 'convite_1974'];
  const peruaCache = {};
  function loadArt() {
    for (const n of PX_FILES) {
      const im = new Image();
      im.onload = () => {
        if (!alive) return;
        IMG6[n] = im;
        for (const [key, opts, filter] of SPR_IMG[n] || []) upgradeSprite(SPR[key], im, opts, filter);
        if (n.startsWith('perua')) { for (const k in peruaCache) delete peruaCache[k]; G.peruaSpr = null; for (const k in panoCache) delete panoCache[k]; }
        if (n === 'marco') segments.forEach((sg) => sg.sprites.forEach((sp) => { if (sp.marco) sp.s = marcoSprite(sp.marco, sp.km); }));
        const fam = document.getElementById('t6-family'); if (fam) { fam.dataset.sig = ''; renderFamily(); }
      };
      im.src = `/story6/px/${n}.png`;
    }
    for (const n of FOTO_FILES) {
      const im = new Image();
      im.onload = () => { if (!alive) return; IMG6[n] = im; if (n.startsWith('posto')) for (const k in panoCache) delete panoCache[k]; };
      im.src = `/story6/foto/${n}.webp`;
    }
  }
  function marcoSprite(uf, km) {
    if (IMG6.marco) {
      // o marco de concreto da arte, com o estado e o km escritos por cima (a faixa preta é onde o número da estrada ficaria)
      const c = cropAlpha(IMG6.marco);
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      const sc = Math.max(1, Math.round(c.width / 14));
      const txt = (t, y, s2) => { const w = String(t).length * 4 * s2 - s2; pixText(g, t, Math.round((c.width - w) / 2), y, s2, '#1a1a1a'); };
      txt(uf, Math.round(c.height * 0.4), sc);
      txt(km, Math.round(c.height * 0.62), Math.max(1, Math.round(sc * 0.6)));
      return fitLogical(c, { lh: 34 });
    }

    return spr(20, 34, (g) => {
      g.fillStyle = '#f0f0ea'; g.fillRect(2, 0, 16, 34); g.fillStyle = '#c8c8c0'; g.fillRect(16, 0, 2, 34);
      // onde ficaria o número da estrada: lama e um adesivo do pastel
      g.fillStyle = '#7a5a3a'; g.fillRect(2, 2, 16, 8); g.fillStyle = '#e8c830'; g.fillRect(4, 3, 12, 5); g.fillStyle = '#c83030'; g.fillRect(6, 4, 8, 3);
      pixText(g, uf, 4, 13, 2, '#1a1a1a');
      pixText(g, km, String(km).length > 2 ? 4 : 6, 26, 1, '#1a1a1a');
    });
  }
  function peruaSprite(desgaste) {
    const file = desgaste <= 0 ? 'perua' : `perua_d${Math.min(4, desgaste)}`;
    if (IMG6[file]) { if (!peruaCache[file]) peruaCache[file] = fitLogical(cropAlpha(IMG6[file]), { lw: 72 }); return peruaCache[file]; }
    return spr(72, 50, (g) => {
      // bagageiro com mala, guarda-sol e a bicicleta amarrada atrás
      g.fillStyle = '#5a3a2a'; g.fillRect(14, 2, 44, 6); g.fillStyle = '#c83030'; g.fillRect(40, 0, 3, 8); g.fillStyle = '#f0d030'; g.fillRect(30, 0, 22, 2);
      g.fillStyle = '#d8c8a0'; g.fillRect(6, 10, 60, 26); g.fillStyle = '#c8b890'; g.fillRect(6, 30, 60, 6);
      g.fillStyle = '#5a7a8a'; g.fillRect(12, 12, 48, 12); g.fillStyle = '#2a3a4a'; g.fillRect(14, 14, 44, 8);
      g.fillStyle = '#e83030'; g.fillRect(6, 26, 8, 5); g.fillRect(58, 26, 8, 5);
      g.fillStyle = '#8a8a8a'; g.fillRect(4, 36, 64, 4);
      g.fillStyle = '#1a1a1a'; g.fillRect(8, 40, 12, 10); g.fillRect(52, 40, 12, 10);
      g.strokeStyle = '#3a3a3a'; g.lineWidth = 1; g.beginPath(); g.arc(36, 30, 6, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(30, 30); g.lineTo(42, 30); g.stroke();
      g.fillStyle = '#f0f0e0'; g.fillRect(28, 32, 16, 4); g.fillStyle = '#1a1a1a'; g.font = '4px monospace'; g.fillText('PRAIA', 29, 35);
      if (desgaste >= 1) { g.fillStyle = '#8a4a1a'; g.fillRect(8, 30, 6, 4); g.fillRect(50, 12, 4, 3); g.fillRect(60, 32, 5, 3); }
      if (desgaste >= 2) { g.fillStyle = 'rgba(160,150,120,0.6)'; g.fillRect(6, 10, 60, 20); g.fillStyle = '#7a3a10'; g.fillRect(20, 31, 10, 4); }
      if (desgaste >= 3) { g.fillStyle = '#8a8a8a'; g.fillRect(4, 38, 30, 3); g.fillStyle = '#4a1a1a'; g.fillRect(58, 26, 8, 5); g.fillStyle = '#1a1a1a'; g.fillRect(60, 28, 2, 2); }
      if (desgaste >= 4) { g.fillStyle = '#6a3a1a'; for (let i = 0; i < 9; i++) g.fillRect(8 + i * 6, 12 + ((i * 7) % 18), 3, 2); }
    });
  }

  // ------------------------------------------------------------------ RETRATOS 32x32 (o painel do carro)
  function portrait(who, mood = 'normal') {
    return spr(32, 32, (g) => {
      const bg = { pai: '#c8a070', mae: '#d89aa8', kel: '#8aa8d8', dudu: '#a8d88a', pipoca: '#e8c878', rosinha: '#e8e8f4' }[who];
      g.fillStyle = bg; g.fillRect(0, 0, 32, 32);
      const skin = '#e0b088';
      if (who === 'pipoca') {
        g.fillStyle = '#c88a3a'; g.fillRect(8, 10, 16, 16); g.fillRect(5, 6, 6, 9); g.fillRect(21, 6, 6, 9);
        g.fillStyle = '#e8b870'; g.fillRect(12, 18, 8, 8);
        g.fillStyle = '#1a1a1a'; if (mood === 'dormindo') { g.fillRect(11, 15, 3, 1); g.fillRect(18, 15, 3, 1); } else { g.fillRect(11, 14, 2, 2); g.fillRect(19, 14, 2, 2); }
        g.fillRect(15, 20, 3, 2); if (mood === 'latindo') { g.fillStyle = '#c83030'; g.fillRect(14, 23, 5, 3); }
        return;
      }
      g.fillStyle = skin; g.fillRect(9, 8, 14, 15);
      g.fillRect(8, 23, 16, 9);
      const hair = { pai: '#3a2a1a', mae: '#5a2a1a', kel: '#1a1a1a', dudu: '#6a4a2a', rosinha: '#3a2a1a' }[who];
      g.fillStyle = hair;
      if (who === 'mae') { g.fillRect(5, 3, 22, 9); g.fillRect(5, 10, 4, 10); g.fillRect(23, 10, 4, 10); g.fillStyle = '#e8e8e8'; g.fillRect(7, 6, 18, 3); }
      else if (who === 'kel') { g.fillRect(8, 5, 16, 6); g.fillRect(8, 10, 3, 12); g.fillRect(21, 10, 3, 12); g.fillStyle = '#3a3a3a'; g.fillRect(6, 12, 3, 6); g.fillRect(23, 12, 3, 6); g.fillRect(8, 5, 16, 1); }
      else if (who === 'dudu') { g.fillStyle = '#c83030'; g.fillRect(8, 4, 16, 6); g.fillRect(16, 8, 12, 2); }
      else if (who === 'rosinha') { g.fillRect(9, 5, 14, 5); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(5, 3, 22, 4); g.fillRect(5, 6, 4, 20); g.fillRect(23, 6, 4, 20); }
      else g.fillRect(9, 5, 14, 4);
      g.fillStyle = '#1a1a1a';
      const eyesClosed = mood === 'dormindo';
      if (eyesClosed) { g.fillRect(12, 14, 3, 1); g.fillRect(18, 14, 3, 1); } else { g.fillRect(12, 13, 2, 2); g.fillRect(18, 13, 2, 2); }
      if (who === 'pai') { g.fillStyle = '#3a2a1a'; g.fillRect(11, 18, 10, 2); }
      g.fillStyle = mood === 'bravo' || mood === 'teimoso' || mood === 'gritando' ? '#8a1a1a' : '#8a4a3a';
      if (mood === 'gritando') g.fillRect(13, 19, 6, 3); else if (mood === 'quebrado' || mood === 'triste' || mood === 'enjoado') g.fillRect(13, 21, 6, 1); else g.fillRect(13, 20, 6, 1);
      if (mood === 'enjoado') { g.fillStyle = 'rgba(120,200,120,0.5)'; g.fillRect(9, 8, 14, 15); }
      const shirt = { pai: '#f0f0e8', mae: '#d84a6a', kel: '#3a3a8a', dudu: '#f0c030', rosinha: '#f4f4f4' }[who];
      g.fillStyle = shirt; g.fillRect(7, 25, 18, 7);
      if (who === 'pai') { g.fillStyle = skin; g.fillRect(14, 25, 4, 4); }
    });
  }

  // ------------------------------------------------------------------ ESTADO
  const G = {
    mode: 'intro',
    lap: 0, // 0 = saída + pedágio; 1..4 = o loop
    posto: 0,
    pos: 0, speed: 0, x: 0,
    film: 24, filmBought: false,
    album: [],
    flags: {},
    pride: 0, sulks: 0, maeAjuda: false,
    radio: { f: 820, station: FREQ[0], confiscado: false, heard: new Set(), line: null, lineT: 0, queue: [], clarity: 0, windowOpen: false },
    crisis: null, crisisLast: null, crisisCooldown: 25,
    isopor: { aberto: false, bolacha: 3, guarana: 2, farofa: 2, sanduiche: 3 },
    family: { pai: 'normal', mae: 'normal', kel: 'normal', dudu: 'normal', pipoca: 'normal' },
    rosinha: 'fora', // fora | bordo | recusou
    kelCount: true, kelMal: 0, pilha: false, duduSleep: 0, duduAsk: 1, troco: 12,
    moca: { p: 0, offT: 0, ang: 250 },
    lookAng: 20,
    t: 0,
  };
  const pal = () => PALETTES[Math.min(G.lap, PALETTES.length - 1)];

  // ------------------------------------------------------------------ PISTA (o mesmo traçado, volta após volta)
  let segments = [];
  let trackLength = 0;
  function easeInOut(a, b, p) { return a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + 0.5); }
  function addRoad(enter, hold, leave, curve, hill) {
    const startY = segments.length ? segments[segments.length - 1].p2.world.y : 0;
    const endY = startY + hill * SEG;
    const total = enter + hold + leave;
    for (let n = 0; n < total; n++) {
      const c = n < enter ? easeInOut(0, curve, n / enter) : n < enter + hold ? curve : easeInOut(curve, 0, (n - enter - hold) / leave);
      const y = easeInOut(startY, endY, n / total);
      const i = segments.length;
      const prevY = segments.length ? segments[segments.length - 1].p2.world.y : 0;
      segments.push({ index: i, p1: { world: { y: prevY, z: i * SEG }, camera: {}, screen: {} }, p2: { world: { y, z: (i + 1) * SEG }, camera: {}, screen: {} }, curve: c, sprites: [], cars: [] });
    }
  }
  function buildTrack(lap) {
    segments = [];
    if (lap === 0) {
      addRoad(20, 60, 20, 0, 0);
      addRoad(30, 60, 30, 2, 10);
      addRoad(20, 80, 20, 0, -10);
      addRoad(30, 40, 30, -2, 0);
      addRoad(20, 160, 20, 0, 0); // reta do pedágio
      addRoad(30, 50, 30, 3, 15);
      addRoad(20, 90, 20, 0, -15);
      addRoad(30, 120, 30, -2, 10);
      addRoad(20, 200, 20, 0, -10);
    } else {
      for (let rep = 0; rep < 2; rep++) {
      addRoad(20, 90, 20, 0, 0);
      addRoad(40, 80, 40, 3, 20);
      addRoad(20, 120, 20, 0, 0);
      addRoad(40, 60, 40, -4, -20);
      addRoad(20, 140, 20, 0, 10);
      addRoad(40, 80, 40, 2, -10);
      addRoad(30, 60, 30, -3, 0);
      addRoad(20, 160, 20, 0, 0);
      addRoad(40, 70, 40, 4, 25);
      addRoad(30, 120, 30, 0, -25);
      addRoad(40, 60, 40, -2, 0);
      addRoad(20, 160, 20, 0, 0);
      }
    }
    trackLength = segments.length * SEG;
    // cenário (o mesmo em toda volta: é um loop)
    for (let i = 10; i < segments.length - 10; i++) {
      if (i % 14 === 0) segments[i].sprites.push({ s: SPR.coqueiro, off: -1.5 - (i % 3) * 0.35 });
      if (i % 19 === 7) segments[i].sprites.push({ s: SPR.coqueiro, off: 1.45 + (i % 4) * 0.3 });
      if (Math.abs(segments[i].curve) > 1 && i % 6 === 0) segments[i].sprites.push({ s: SPR.guarda, off: segments[i].curve > 0 ? -1.12 : 1.12, big: 1.6 });
    }
    const L = segments.length;
    if (lap === 0) {
      segments[Math.floor(L * 0.55)].sprites.push({ s: SPR.pedagio, off: 0, toll: true, big: 3.2 });
      segments[Math.floor(L * 0.8)].sprites.push({ s: SPR.placaVerde, off: 1.4, tag: 'atalho' });
    }
    // a placa do pastel sempre dizendo 2 km
    for (const f of lap === 0 ? [0.92] : [0.15, 0.4, 0.65, 0.88]) segments[Math.floor(L * f)].sprites.push({ s: SPR.placaPastel, off: -1.5, tag: 'placa_pastel' });
    // marcos de km
    (MARCOS_ESTRADA[lap] || []).forEach(([uf, km], k) => {
      const i = Math.floor(L * (0.22 + k * 0.38));
      segments[i].sprites.push({ s: marcoSprite(uf, km), off: 1.2, tag: `marco_${uf}`, marco: uf, km, big: 0.55 });
    });
    // o caminhão que a Kel conta (sempre no mesmo lugar)
    if (lap >= 1) {
      cars = [{ z: L * SEG * 0.18, off: -0.5, speed: 6500, s: SPR.caminhao, tag: 'caminhao' }, { z: L * SEG * 0.6, off: 0.45, speed: 7000, s: SPR.caminhao2, tag: 'caminhao' }];
    } else cars = [{ z: L * SEG * 0.3, off: 0.45, speed: 6000, s: SPR.caminhao2, tag: 'caminhao' }];
    // a moça de pé na beira da estrada (volta 3, se recusou a carona)
    if (lap === 3 && G.rosinha !== 'bordo') for (const f of [0.35, 0.7]) segments[Math.floor(L * f)].sprites.push({ s: SPR.moca, off: 1.3, tag: 'moca', moca: true });
    // a entrada do posto no fim da volta
    segments[L - 30].sprites.push({ s: SPR.placaPastel, off: 1.5, tag: 'placa_pastel' });
  }
  let cars = [];
  const findSegment = (z) => segments[Math.floor(z / SEG) % segments.length];

  // ------------------------------------------------------------------ DESENHO DA ESTRADA (pseudo-3D de cartucho)
  function project(p, camX, camY, camZ) {
    p.camera.x = -camX; p.camera.y = (p.world.y || 0) - camY; p.camera.z = (p.world.z || 0) - camZ;
    p.screen.scale = CAMDEPTH / p.camera.z;
    p.screen.x = Math.round(W / 2 + p.screen.scale * p.camera.x * W / 2);
    p.screen.y = Math.round(H / 2 - p.screen.scale * p.camera.y * H / 2);
    p.screen.w = Math.round(p.screen.scale * ROADW * W / 2);
  }
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  let visibleSprites = [];
  function renderRoad() {
    const P = pal();
    const g = rx;
    // céu em faixas
    const bands = P.sky;
    for (let i = 0; i < bands.length; i++) { g.fillStyle = bands[i]; g.fillRect(0, (i * H * 0.55) / bands.length, W, H * 0.55 / bands.length + 1); }
    if (P.night) { g.fillStyle = '#e8e8f0'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % W, (i * 37) % 60, 1, 1); }
    // parallax: mar, morros
    const baseSeg = findSegment(G.pos);
    const par = (G.skyOff || 0);
    g.fillStyle = P.sea;
    const seaOn = Math.sin(G.pos / 60000) > -0.2;
    if (seaOn) g.fillRect(0, H * 0.5, W, 8);
    g.fillStyle = P.hill;
    for (let i = -1; i < 6; i++) { const x = ((i * 80 + par * 0.5) % (W + 80)) - 40; g.beginPath(); g.ellipse(x, H * 0.56, 60, 16, 0, Math.PI, 0); g.fill(); }
    g.fillStyle = P.grass[0]; g.fillRect(0, H * 0.555, W, H);
    const basePercent = (G.pos % SEG) / SEG;
    const playerSeg = findSegment(G.pos + PLAYERZ);
    const playerPercent = ((G.pos + PLAYERZ) % SEG) / SEG;
    const playerY = playerSeg.p1.world.y + (playerSeg.p2.world.y - playerSeg.p1.world.y) * playerPercent;
    let maxy = H; let x = 0; let dx = -(baseSeg.curve * basePercent);
    for (let n = 0; n < DRAW; n++) {
      const s = segments[(baseSeg.index + n) % segments.length];
      const looped = s.index < baseSeg.index;
      project(s.p1, G.x * ROADW - x, playerY + CAMH, G.pos - (looped ? trackLength : 0));
      project(s.p2, G.x * ROADW - x - dx, playerY + CAMH, G.pos - (looped ? trackLength : 0));
      x += dx; dx += s.curve;
      s.clip = maxy;
      if (s.p1.camera.z <= CAMDEPTH || s.p2.screen.y >= s.p1.screen.y || s.p2.screen.y >= maxy) continue;
      const alt = Math.floor(s.index / 3) % 2;
      const p1 = s.p1.screen; const p2 = s.p2.screen;
      g.fillStyle = P.grass[alt]; g.fillRect(0, p2.y, W, p1.y - p2.y);
      const r1 = p1.w / 10; const r2 = p2.w / 10;
      poly(g, p1.x - p1.w - r1, p1.y, p1.x - p1.w, p1.y, p2.x - p2.w, p2.y, p2.x - p2.w - r2, p2.y, P.rumble[alt]);
      poly(g, p1.x + p1.w + r1, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x + p2.w + r2, p2.y, P.rumble[alt]);
      poly(g, p1.x - p1.w, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x - p2.w, p2.y, P.road[alt]);
      if (alt === 0) { const l1 = p1.w / 40; const l2 = p2.w / 40; poly(g, p1.x - l1, p1.y, p1.x + l1, p1.y, p2.x + l2, p2.y, p2.x - l2, p2.y, P.lane); }
      if (P.rain && alt === 1) { g.fillStyle = 'rgba(200,210,230,0.08)'; g.fillRect(p2.x - p2.w, p2.y, p2.w * 2, Math.max(1, p1.y - p2.y)); }
      maxy = p1.y;
    }
    // sprites e carros, de trás pra frente
    visibleSprites = [];
    for (let n = DRAW - 1; n > 0; n--) {
      const s = segments[(baseSeg.index + n) % segments.length];
      if (!s.p1.screen.scale || s.p1.camera.z <= CAMDEPTH) continue;
      for (const sp of s.sprites) drawSprite(g, sp.s, s.p1.screen.scale, s.p1.screen.x + (s.p1.screen.scale * sp.off * ROADW * W / 2), s.p1.screen.y, sp.off < 0 ? -1 : 0, -1, s.clip, sp.big || 1, sp);
      for (const c of s.cars) drawSprite(g, c.s, s.p1.screen.scale, s.p1.screen.x + (s.p1.screen.scale * c.off * ROADW * W / 2), s.p1.screen.y, -0.5, -1, s.clip, 1.2, c);
    }
    // a perua (você)
    const bounce = (Math.random() - 0.5) * (G.speed / MAXSPEED) * 1.5;
    if (!G.peruaSpr || G.peruaD !== G.lap) { G.peruaSpr = peruaSprite(Math.max(0, G.lap - 1)); G.peruaD = G.lap; }
    const pw = G.peruaSpr.lw ? 62 : 72; const ph = G.peruaSpr.lw ? (G.peruaSpr.lh / G.peruaSpr.lw) * 62 : 50; // a arte é mais alta: um pouco menor pra não tapar a estrada
    g.save(); g.translate(W / 2, H - 8 + bounce); g.rotate(G.steer * 0.04); g.imageSmoothingEnabled = false; g.drawImage(G.peruaSpr, -pw / 2, -ph, pw, ph); g.restore();
    // clima
    if (P.rain) { g.strokeStyle = 'rgba(200,210,230,0.5)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 60; i++) { const rx0 = (i * 53 + G.t * 300) % (W + 40) - 20; const ry0 = (i * 31 + G.t * 500) % H; g.moveTo(rx0, ry0); g.lineTo(rx0 - 3, ry0 + 6); } g.stroke(); }
    if (P.fog) { for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(74,42,90,${0.18 + i * 0.05})`; g.fillRect(0, H * 0.5 + i * 6 + Math.sin(G.t + i) * 2, W, 5); } }
    if (P.night) {
      g.save();
      g.fillStyle = 'rgba(0,0,8,0.78)';
      g.beginPath(); g.rect(0, 0, W, H);
      g.moveTo(W / 2 - 34, H - 30); g.lineTo(W / 2 - 110, H * 0.58); g.lineTo(W / 2 + 110, H * 0.58); g.lineTo(W / 2 + 34, H - 30); g.closePath();
      g.fill('evenodd');
      g.restore();
      g.fillStyle = 'rgba(255,240,180,0.08)'; g.beginPath(); g.moveTo(W / 2 - 34, H - 30); g.lineTo(W / 2 - 110, H * 0.58); g.lineTo(W / 2 + 110, H * 0.58); g.lineTo(W / 2 + 34, H - 30); g.fill();
      g.fillStyle = '#ff3020'; g.fillRect(W / 2 - 30, H - 32, 6, 4); g.fillRect(W / 2 + 24, H - 32, 6, 4);
    }
  }
  function drawSprite(g, sp, scale, destX, destY, offX, offY, clipY, big, meta) {
    // 1 pixel do sprite = 30 unidades do mundo (a pista tem 4000 de largura, a câmera 1000 de altura)
    const k = 30 * big * scale * W / 2;
    const dw = (sp.lw || sp.width) * k;
    const dh = (sp.lh || sp.height) * k;
    const dx = destX + dw * offX; const dy = destY + dh * offY;
    const clipH = clipY ? Math.max(0, dy + dh - clipY) : 0;
    if (clipH >= dh || dw < 1) return;
    g.drawImage(sp, 0, 0, sp.width, sp.height - (sp.height * clipH / dh), dx, dy, dw, dh - clipH);
    if (meta) visibleSprites.push({ meta, x: dx, y: dy, w: dw, h: dh });
  }

  // ------------------------------------------------------------------ DIREÇÃO
  const keys = new Set();
  function updateRoad(dt) {
    G.t += dt;
    const accel = keys.has('arrowup') || keys.has('w') || G.touchAuto;
    const brake = keys.has('arrowdown') || keys.has('s') || G.touchBrake;
    const left = keys.has('arrowleft') || keys.has('a'); const right = keys.has('arrowright') || keys.has('d');
    const sp = G.speed / MAXSPEED;
    G.steer = (right ? 1 : 0) - (left ? 1 : 0);
    if (G.touchSteer !== undefined && G.touchSteer !== null) G.steer = Math.max(-1, Math.min(1, (G.touchSteer - G.x) * 3));
    G.x += G.steer * dt * 2 * Math.max(0.2, sp);
    const seg = findSegment(G.pos + PLAYERZ);
    G.x -= dt * 2 * sp * seg.curve * 0.3; // força centrífuga
    G.skyOff = (G.skyOff || 0) - seg.curve * sp * dt * 30;
    if (accel) G.speed += MAXSPEED / 5 * dt; else if (brake) G.speed -= MAXSPEED * dt; else G.speed -= MAXSPEED / 6 * dt;
    if ((G.x < -1 || G.x > 1) && G.speed > MAXSPEED / 4) G.speed -= MAXSPEED / 2 * dt; // acostamento de terra
    G.x = Math.max(-2, Math.min(2, G.x));
    G.speed = Math.max(0, Math.min(MAXSPEED, G.speed));
    if (G.tollStop > 0) { G.tollStop -= dt; G.speed = Math.max(0, G.speed - MAXSPEED * 2 * dt); }
    G.pos += G.speed * dt;
    // carros
    for (const c of cars) {
      const old = findSegment(c.z); c.z = (c.z + c.speed * dt) % trackLength; const nw = findSegment(c.z);
      if (old !== nw) { old.cars = old.cars.filter((q) => q !== c); nw.cars.push(c); }
      if (!nw.cars.includes(c)) nw.cars.push(c);
    }
    // batida no caminhão: nunca é game over
    const ps = findSegment(G.pos + PLAYERZ);
    for (const c of ps.cars) {
      if (G.speed > c.speed && Math.abs(G.x - c.off) < 0.55 && !G.hitCool) {
        G.speed = c.speed * 0.4; G.hitCool = 2; SFX.batida(); shake();
        say('mae', 'JÚNIOR!');
        const it = ['bolacha', 'guarana', 'farofa', 'sanduiche'].filter((k) => G.isopor[k] > 0);
        if (G.isopor.aberto && it.length) { const k = it[(Math.random() * it.length) | 0]; G.isopor[k] -= 1; caption('o isopor tombou. perdeu um.'); renderIsopor(); }
      }
    }
    G.hitCool = Math.max(0, (G.hitCool || 0) - dt);
    // pedágio (volta 0)
    if (G.lap === 0 && !G.flags.pedagio) {
      const tollSeg = segments.find((s) => s.sprites.some((q) => q.toll));
      if (tollSeg && G.pos + PLAYERZ > tollSeg.index * SEG - 600) { G.flags.pedagio = true; G.tollStop = 3; atToll(); }
    }
    // motor
    if (engine && actx) { engine.o.frequency.value = 45 + sp * 110; engine.g.gain.value = 0.03 + sp * 0.04; }
    // fim da volta: chega no posto
    if (G.pos >= trackLength - PLAYERZ * 2) endLap();
    // a família, o rádio, as crises
    updateFamily(dt);
  }
  function shake() { const s = $('t6-stage'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); }

  // ------------------------------------------------------------------ RÁDIO AM (sintonia ao vivo, a estação deriva)
  function radioLines(lap) {
    const L = [];
    if (lap === 0) {
      L.push({ text: 'Rádio Maré Mansa, AM, sua companheira de estrada. são quatro e dez da manhã, e o mar tá esperando vocês.' });
      L.push({ text: 'pra você que tá dirigindo sozinho nessa madrugada: você não tá sozinho. a gente também não sabe onde fica a praia.' });
      return L;
    }
    L.push({ text: 'Rádio Maré Mansa. previsão pra quem tá na estrada:' });
    const all = CIDADES.slice(0, lap).flat();
    for (const c of all) L.push({ text: `na altura de ${c}, ${CLIMA[c]}.`, city: c });
    L.push({ text: lap < 4 ? `a Maré Mansa muda de lugar na próxima: agora em ${FREQ[lap + 1]}.` : 'boa viagem, ouvinte. a praia tá logo ali. fica sempre logo ali.' });
    return L;
  }
  function startRadio(lap) {
    const R = G.radio;
    R.station = FREQ[Math.min(lap, FREQ.length - 1)];
    R.queue = radioLines(lap);
    R.line = null; R.delay = lap === 0 ? 4 : 9;
  }
  function updateRadio(dt) {
    const R = G.radio;
    const drift = Math.sin(G.t * 0.21) * 9 + Math.sin(G.t * 0.07) * 6;
    const st = R.station + drift;
    const width = R.windowOpen ? 24 : 36;
    R.clarity = R.confiscado ? 0 : Math.max(0, 1 - Math.abs(R.f - st) / width);
    if (actx && radioNoise) {
      const live = G.mode === 'road' || G.mode === 'boss';
      radioNoise.ng.gain.value = live && !R.confiscado ? (1 - R.clarity) * 0.06 + (R.windowOpen ? 0.03 : 0) : 0;
      radioNoise.hg.gain.value = live && !R.confiscado ? (1 - R.clarity) * 0.015 : 0;
      radioVoice.vg.gain.value = live && R.line && !R.confiscado ? R.clarity * 0.025 * (0.5 + Math.abs(Math.sin(G.t * 9))) : 0;
      radioVoice.vo.frequency.value = 95 + Math.sin(G.t * 3.1) * 18 + Math.sin(G.t * 7.3) * 9;
    }
    // locutor lendo
    if (!R.line) {
      R.delay -= dt;
      if (R.delay <= 0 && R.queue.length) { R.line = R.queue.shift(); R.lineT = 0; R.lineMin = 1; R.dur = 1.2 + R.line.text.length * 0.055; }
    } else {
      R.lineT += dt; R.lineMin = Math.min(R.lineMin, R.clarity);
      if (R.lineT >= R.dur) {
        // cidade só conta se ficou sintonizado (>= 0,8) até o fim do trecho
        if (R.line.city && R.lineMin >= 0.8) { R.heard.add(R.line.city); if (R.heard.size >= 6) G.flags.radio_cidades = true; }
        R.line = null; R.delay = 0.8;
      }
    }
    // mostrador: texto embaralhado conforme a clareza
    const disp = $('t6-radio-disp');
    let txt = R.confiscado ? '— a mãe confiscou o rádio —' : R.line ? R.line.text.slice(0, Math.ceil((R.lineT / R.dur) * R.line.text.length) + 1) : (R.clarity > 0.5 ? '...' : '— chiado —');
    if (!R.confiscado && R.line) {
      const noiseK = 1 - R.clarity;
      txt = [...txt].map((ch) => (ch !== ' ' && Math.random() < noiseK * 0.9 ? '▒░#%@'[(Math.random() * 5) | 0] : ch)).join('');
    }
    if (disp.textContent !== txt) disp.textContent = txt;
    $('t6-freq').textContent = `AM ${Math.round(R.f)}`;
    $('t6-needle').style.left = `${((R.f - 530) / 1070) * 100}%`;
    $('t6-radio-disp').style.opacity = R.confiscado ? 0.5 : 0.45 + R.clarity * 0.55;
  }
  // dial arrastável
  (() => {
    const dial = $('t6-dial');
    let drag = false;
    const set = (e) => { const r = dial.getBoundingClientRect(); const k = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); G.radio.f = 530 + k * 1070; };
    dial.addEventListener('pointerdown', (e) => { audio(); drag = true; try { dial.setPointerCapture(e.pointerId); } catch {} set(e); });
    dial.addEventListener('pointermove', (e) => { if (drag) set(e); });
    dial.addEventListener('pointerup', () => { drag = false; });
    dial.addEventListener('wheel', (e) => { e.preventDefault(); G.radio.f = Math.max(530, Math.min(1600, G.radio.f - Math.sign(e.deltaY) * 6)); }, { passive: false });
  })();

  // ------------------------------------------------------------------ A FAMÍLIA (painel: retratos, balões, isopor, conversas, crises)
  const FAM = [['pai', 'Pai Valdir'], ['mae', 'Mãe Neide'], ['kel', 'Kel'], ['dudu', 'Dudu'], ['pipoca', 'Pipoca']];
  // o humor que aparece no retrato: o do jogo; quando tá "normal", o momento da viagem decide a cara
  function shownMood(who) {
    const m = G.family[who] || 'normal';
    if (who === 'rosinha') return G.mode === 'sunrise' || G.mode === 'end' ? 'sorriso' : G.lap >= 4 ? 'sombria' : 'normal';
    if (m !== 'normal') return m;
    if (who === 'mae' && G.crisis && G.crisis.who !== 'mae') return 'preocupada'; // alguém tá em crise: a mãe já fica de olho
    if (who === 'kel' && (G.lap >= 3 || (G.mode === 'posto' && G.posto >= 3 && G.rosinha !== 'bordo'))) return 'assustada'; // de noite / a moça por perto
    if (who === 'dudu' && (G.lap === 0 || G.mode === 'sunrise' || G.mode === 'end')) return 'animado'; // saindo de casa e chegando na praia
    if (who === 'pipoca' && G.mode === 'posto' && G.rosinha !== 'bordo') return 'alerta'; // ela sente a moça
    return m;
  }
  function renderFamily() {
    const el = $('t6-family');
    const list = [...FAM, ...(G.rosinha === 'bordo' ? [['rosinha', 'Rosinha']] : [])];
    const sig = list.map(([k]) => k + shownMood(k)).join('|') + (G.mode === 'boss' ? G.pride : '');
    if (el.dataset.sig === sig) return;
    el.dataset.sig = sig;
    el.innerHTML = list.map(([k, n]) => `<div class="t6-fam" data-who="${k}"><div class="t6-bal" id="t6-bal-${k}"></div>${k === 'pai' && G.mode === 'boss' ? `<div class="t6-pride"><span>ORGULHO</span><i style="width:${Math.max(0, Math.min(100, (G.pride / (G.prideMax || 1)) * 100))}%"></i></div>` : ''}<canvas width="64" height="64"></canvas><span>${n}</span></div>`).join('');
    el.querySelectorAll('.t6-fam').forEach((f) => {
      paintBalloon(f.dataset.who);
      const pg = f.querySelector('canvas').getContext('2d'); pg.imageSmoothingEnabled = false;
      const mood = shownMood(f.dataset.who);
      const art = IMG6[PORTRAIT_FILE[f.dataset.who]?.(mood)];
      pg.drawImage(art || portrait(f.dataset.who, mood), 0, 0, 64, 64);
      f.addEventListener('click', () => onPortrait(f.dataset.who));
    });
  }
  const BAL = {};
  function say(who, text, ms = 3400) {
    BAL[who] = { text, until: performance.now() + ms };
    paintBalloon(who);
  }
  function paintBalloon(who) {
    const b = $(`t6-bal-${who}`); const v = BAL[who];
    if (!b) return;
    const on = v && performance.now() < v.until;
    b.textContent = on ? v.text : '';
    b.classList.toggle('on', !!on);
    clearTimeout(b._t);
    if (on) b._t = setTimeout(() => paintBalloon(who), v.until - performance.now() + 20);
  }
  let capT = null;
  function caption(t, ms = 2800) { const c = $('t6-caption'); c.textContent = t; c.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), ms); }
  // isopor
  const ITENS = { bolacha: '🍘 bolacha', guarana: '🥤 guaraná', farofa: '🥡 farofa', sanduiche: '🥪 sanduíche' };
  let held = null;
  function renderIsopor() {
    const el = $('t6-isopor');
    if (!G.isopor.aberto) { el.innerHTML = '<div class="t6-lid">ISOPOR<br><small>só depois do pedágio</small></div>'; return; }
    el.innerHTML = `<div class="t6-iso-h">ISOPOR</div>${Object.entries(ITENS).map(([k, l]) => `<button type="button" class="t6-item ${held === k ? 'held' : ''}" data-it="${k}" ${G.isopor[k] <= 0 ? 'disabled' : ''}>${l} ×${G.isopor[k]}</button>`).join('')}`;
    el.querySelectorAll('[data-it]').forEach((b) => b.addEventListener('click', () => { held = held === b.dataset.it ? null : b.dataset.it; renderIsopor(); if (held) caption('agora clica em quem vai receber.', 1800); }));
  }
  function giveItem(who, it) {
    if (G.isopor[it] <= 0) return;
    G.isopor[it] -= 1; SFX.isopor(); held = null; renderIsopor();
    const c = G.crisis;
    if (c && c.who === who && c.fix.includes(it)) return resolveCrisis(true);
    const r = { pai: 'brigado, filho. de olho na estrada.', mae: 'eu que trouxe, Júnior.', kel: 'hm. valeu.', dudu: 'nhac.', pipoca: '(nhac. rabinho abanando.)', rosinha: 'que gentil, moço.' };
    say(who, r[who] || 'valeu.');
  }
  function onPortrait(who) {
    audio();
    if (G.mode === 'boss') return;
    if (held) return giveItem(who, held);
    openTalk(who);
  }

  // ---- crises (só nas retas, nunca durante a previsão, nunca a mesma em voltas seguidas) ----
  const CRISES = {
    enjoo: { who: 'dudu', text: 'manhê... tô enjoado...', fix: ['bolacha'], phrase: 'Abre a janela, Dudu', mood: 'enjoado' },
    briga: { who: 'kel', text: 'MÃE, O DUDU TÁ ME CHUTANDO!', fix: ['guarana'], phrase: 'Dudu, conta os coqueiros', mood: 'gritando' },
    pipoca: { who: 'pipoca', text: '(a Pipoca chora e arranha a porta)', fix: ['farofa'], phrase: null, mood: 'latindo' },
    direita: { who: 'pai', text: 'pega a direita. a OUTRA direita.', fix: [], phrase: null, mood: 'teimoso' },
  };
  function updateFamily(dt) {
    G.crisisCooldown -= dt;
    const seg = findSegment(G.pos + PLAYERZ);
    const straight = Math.abs(seg.curve) < 0.5;
    if (!G.crisis && G.crisisCooldown <= 0 && straight && !G.radio.line && G.lap >= 1 && G.isopor.aberto) {
      let pool = Object.keys(CRISES).filter((k) => !(G.crisesThisLap || []).includes(k) && k !== G.crisisLast);
      if (G.rosinha === 'bordo') pool = pool.filter((k) => k !== 'enjoo');
      if (G.pilha) pool = pool.filter((k) => k !== 'briga');
      if (G.duduSleep > 0) pool = pool.filter((k) => k !== 'enjoo' && k !== 'briga');
      if (pool.length) {
        const k = pool[(Math.random() * pool.length) | 0];
        G.crisis = { key: k, ...CRISES[k], t: 15 };
        (G.crisesThisLap = G.crisesThisLap || []).push(k);
        G.family[CRISES[k].who] = CRISES[k].mood;
        say(CRISES[k].who, CRISES[k].text, 15000);
        if (k === 'pipoca') SFX.latido();
        if (k === 'direita') G.crisis.startX = G.x;
      }
      G.crisisCooldown = 30 + Math.random() * 15;
    }
    if (G.crisis) {
      const c = G.crisis;
      c.t -= dt;
      const b = $(`t6-bal-${c.who}`); if (b) b.style.setProperty('--t', `${Math.max(0, c.t / 15) * 100}%`);
      if (c.key === 'direita' && G.x > c.startX + 0.6) { say('pai', 'isso. ...viu? é a mesma coisa.'); return resolveCrisis(true, true); }
      if (c.t <= 0) resolveCrisis(false);
    }
    // o Dudu pergunta se tá chegando
    G.duduT = (G.duduT || 25) - dt;
    if (G.duduSleep > 0) G.duduSleep -= dt;
    if (G.duduT <= 0 && !G.crisis && G.duduSleep <= 0) {
      G.duduT = 32 / G.duduAsk + Math.random() * 10;
      const v = ['tá chegando?', 'TÁ CHEGANDO?', 'tá chegaaando?', '(sussurrando) tá chegando?', 'pai... tá chegando?', 'já chegou?', 'falta muito?'];
      say('dudu', v[(Math.random() * v.length) | 0]);
      G.duduAsking = 6;
    }
    if (G.duduAsking > 0) G.duduAsking -= dt;
    // a Kel conta as coisas
    if (G.kelCount && G.kelMal <= 0 && !G.pilha && G.lap >= 2 && !G.kelSaid) { G.kelSaid = G.lap; setTimeout(() => alive && say('kel', G.lap === 2 ? 'pai, a gente passou por esse caminhão três vezes. eu contei. eu tô sem pilha, eu tenho tempo.' : 'a placa do pastel tá dizendo dois quilômetros faz duas horas.', 5000), 14000); }
    renderFamily();
  }
  function resolveCrisis(ok, quiet) {
    const c = G.crisis; G.crisis = null; G.crisisLast = c.key;
    G.family[c.who] = 'normal';
    if (BAL[c.who]) BAL[c.who].until = 0; paintBalloon(c.who);
    if (ok) { if (!quiet) { SFX.acerto(); say(c.who, { dudu: 'brigado, Júnior...', kel: '...tá. trégua.', pipoca: '(ela deita e suspira)', pai: 'é isso.' }[c.who] || 'ufa.'); } return; }
    // ignorou: consequência mecânica
    if (c.key === 'enjoo') { say('mae', 'ai, Dudu! abre essa janela, Júnior!'); G.radio.windowOpen = true; caption('a janela ficou aberta. o vento entra no rádio.'); }
    if (c.key === 'briga') { G.kelMal = 1; say('kel', 'tô de mal. não conto mais nada.'); }
    if (c.key === 'pipoca') { G.flags.pipocaRouca = true; say('pipoca', '(late sem parar)'); }
    if (c.key === 'direita') { G.sulks += 1; G.pride += 1; G.family.pai = 'teimoso'; say('pai', 'não quer obedecer, não obedece. ...hmpf.'); }
  }

  // ---- conversas (RPG com consequência) ----
  function openTalk(who) {
    const T = TALK[who]; if (!T) return;
    const opts = T.opts().filter(Boolean);
    const m = $('t6-modal');
    m.className = 't6-modal on talk';
    m.innerHTML = `<div class="t6-talk"><div class="t6-talk-name">${T.name}</div><div class="t6-talk-opts">${opts.map((o, i) => `<button type="button" class="t6-opt" data-i="${i}">${o.l}</button>`).join('')}<button type="button" class="t6-opt ghost" data-i="x">deixa</button></div></div>`;
    m.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
      m.className = 't6-modal'; m.innerHTML = '';
      if (b.dataset.i === 'x') return;
      opts[Number(b.dataset.i)].r();
    }));
  }
  function confiscate() { G.radio.confiscado = true; caption('a mãe confiscou o rádio até o próximo posto.'); }
  const TALK = {
    pai: { name: 'PAI VALDIR', opts: () => [
      { l: 'Perguntar o caminho', r: () => say('pai', 'confia no teu pai.') },
      { l: 'Provocar ("cê sabe mesmo o caminho?")', r: () => { say('pai', 'se eu sei? essa estrada começa lá em Touros, Júnior! eu conheço cada buraco dela!', 5200); setTimeout(() => { G.flags.pai_touros = true; }, 4000); } },
      { l: 'Pedir uma história', r: () => { say('pai', 'em setenta e quatro, uma noiva pegou essa estrada pra casar na praia. nunca chegou. dizem que ainda pede carona.', 6000); G.flags.lenda = true; } },
      { l: 'Sugerir parar e perguntar', r: () => { say('pai', 'perguntar é pra quem não sabe.'); G.pride += 1; } },
      { l: 'Xingar ("pai, cê é teimoso pra caralho")', r: () => { say('mae', 'RESPEITA TEU PAI!'); G.family.mae = 'bravo'; confiscate(); } },
    ] },
    mae: { name: 'MÃE NEIDE', opts: () => [
      { l: 'Pedir comida', r: () => { if (!G.isopor.aberto) say('mae', 'NINGUÉM abre esse isopor antes do pedágio!'); else say('mae', 'pega aí no isopor. sem sujar o banco.'); } },
      { l: 'Perguntar se o pai sabe o caminho', r: () => say('mae', 'teu pai sabe tudo. menos pedir informação.') },
      { l: 'Pedir pra ela convencer o pai', r: () => { say('mae', 'Valdir, pergunta pro moço. só pergunta.'); setTimeout(() => alive && say('pai', '(finge que não ouviu)'), 1500); G.maeAjuda = true; } },
      { l: 'Pedir foto ("mãe, tira foto!")', r: () => takePhoto() },
      { l: 'Xingar', r: () => { say('mae', 'Júnior, eu troquei tua fralda.'); G.isopor.fechadoAte = G.lap + 1; G.isopor.aberto = false; renderIsopor(); } },
    ] },
    kel: { name: 'KEL', opts: () => [
      { l: 'Perguntar o que ela acha', r: () => say('kel', G.pilha ? '(ela tá ouvindo fita. não ouviu.)' : G.kelMal > 0 ? 'tô de mal.' : `o caminhão azul: ${G.lap + 1} vezes. o posto: ${G.lap} vezes. o pastel: dois quilômetros, sempre.`, 5000) },
      G.temPilha ? { l: 'Dar a pilha (comprada no posto)', r: () => { G.pilha = true; G.temPilha = false; say('kel', '...brigada. (põe o fone e some do mundo)'); } } : null,
      { l: 'Provocar ("tu é muito chata")', r: () => { if (!G.crisis) { G.crisis = { key: 'briga', ...CRISES.briga, t: 15 }; G.family.kel = 'gritando'; say('kel', CRISES.briga.text, 15000); } } },
      { l: 'Pedir desculpa', r: () => { G.kelMal = 0; say('kel', 'tá. mas eu tô contando.'); } },
      { l: 'Xingar', r: () => { say('kel', 'vou contar pra mãe.'); confiscate(); } },
    ] },
    dudu: { name: 'DUDU', opts: () => [
      { l: '"tá chegando" (mentira)', r: () => { say('dudu', 'EBA!'); G.duduAsk = Math.min(3, G.duduAsk * 2); } },
      { l: '"não sei"', r: () => { say('dudu', 'buáááá...', 5000); setTimeout(() => { G.family.dudu = 'dormindo'; G.duduSleep = 80; }, 5000); } },
      { l: '"conta os coqueiros"', r: () => { const n = 3 + ((Math.random() * 9) | 0); say('dudu', `um... dois... três... ${n}! ${n} coqueiro!`); G.duduSleep = 70; if (G.crisis?.key === 'briga') resolveCrisis(true); } },
      G.crisis?.key === 'enjoo' ? { l: 'Abre a janela, Dudu', r: () => resolveCrisis(true) } : null,
    ] },
    pipoca: { name: 'PIPOCA', opts: () => [{ l: 'Fazer carinho', r: () => say('pipoca', '(lambida)') }] },
    rosinha: { name: 'ROSINHA, A MOÇA DE BRANCO', opts: () => [
      { l: 'Perguntar pra onde ela vai', r: () => say('rosinha', 'a festa. na praia. o Toninho tá me esperando no altar.', 5000) },
      { l: '"a senhora tá morta?"', r: () => say('rosinha', 'eu não tô morta, moço. eu tô atrasada. é diferente.', 5000) },
      { l: 'Provocar ("noiva que foge, é?")', r: () => { say('rosinha', '...', 2000); setTimeout(() => { G.rosinha = 'recusou'; G.moca.p = 0.6; renderFamily(); caption('o banco do meio tá vazio de novo.'); }, 2200); } },
    ] },
  };

  // ------------------------------------------------------------------ A MÁQUINA DA MÃE (foto de filme, data laranja, álbum com etiquetas)
  function seg7(g, text, x, y, h) {
    // dígitos de 7 segmentos (laranja de data de câmera)
    const S = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', "'": 'f', ' ': '' };
    const w = h * 0.5; const t = Math.max(1, h * 0.12);
    g.save(); g.fillStyle = '#ff8a1a'; g.shadowColor = '#ff6a00'; g.shadowBlur = h * 0.3;
    let cx = x;
    for (const ch of text) {
      const on = S[ch] ?? '';
      const segs = { a: [0, 0, w, t], b: [w - t, 0, t, h / 2], c: [w - t, h / 2, t, h / 2], d: [0, h - t, w, t], e: [0, h / 2, t, h / 2], f: [0, 0, t, h / 2], g: [0, h / 2 - t / 2, w, t] };
      for (const s of on) { const [a, b, c, d] = segs[s]; g.fillRect(cx + a, y + b, c, d); }
      cx += ch === ' ' ? w * 0.8 : ch === "'" ? w * 0.5 : w + t * 1.6;
    }
    g.restore();
  }
  function filmFilter(src, { blur = 0, night = false, date = DATA_FOTO } = {}) {
    const out = document.createElement('canvas'); out.width = 240; out.height = 135;
    const g = out.getContext('2d');
    g.imageSmoothingEnabled = true;
    if (blur > 0) { g.globalAlpha = 0.25; for (let i = -4; i <= 4; i++) g.drawImage(src, i * blur * 2.2, 0, 240, 135); g.globalAlpha = 1; }
    else g.drawImage(src, 0, 0, 240, 135);
    // curva quente, grão, vinheta, flash estourado de noite
    const id = g.getImageData(0, 0, 240, 135); const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * 26;
      d[i] = Math.min(255, d[i] * 1.08 + 12 + n); d[i + 1] = Math.min(255, d[i + 1] * 1.0 + 4 + n); d[i + 2] = Math.min(255, d[i + 2] * 0.86 + n);
    }
    g.putImageData(id, 0, 0);
    if (night) { const fl = g.createRadialGradient(120, 70, 5, 120, 70, 120); fl.addColorStop(0, 'rgba(255,250,230,0.55)'); fl.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = fl; g.fillRect(0, 0, 240, 135); }
    const vg = g.createRadialGradient(120, 68, 50, 120, 68, 150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,10,0,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, 240, 135);
    seg7(g, date, 168, 118, 11);
    return out;
  }
  function takePhoto() {
    audio();
    if (G.mode !== 'road' && G.mode !== 'posto') return;
    if (G.film <= 0) { say('mae', 'acabou o filme, Júnior.'); return; }
    if (G.mode === 'road') {
      const seg = findSegment(G.pos + PLAYERZ);
      if (Math.abs(seg.curve) > 0.5) { say('mae', 'na curva não, Júnior! segura esse volante!'); return; }
    }
    G.film -= 1; SFX.flash();
    const fl = $('t6-flash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
    if (G.film < 6 && G.film > 0) setTimeout(() => alive && say('mae', 'Júnior, foto custa dinheiro. o filme tem vinte e quatro poses, não é cinema.'), 600);
    let src; let tags = new Set(); let blur = 0; const where = G.mode === 'road' ? 'estrada' : `posto${G.posto}`;
    if (G.mode === 'road') {
      src = road;
      const kmh = G.speed / 100;
      if (kmh >= 40) blur = Math.min(3, (kmh - 30) / 25);
      for (const v of visibleSprites) {
        const m = v.meta; if (!m.tag) continue;
        if (v.x + v.w < 0 || v.x > W || v.w < 6) continue;
        if (m.marco) { if (!blur && v.h >= 22) tags.add(m.tag); }
        else tags.add(m.tag);
      }
    } else {
      src = pano;
      tags = new Set(panoTags());
    }
    const night = G.mode === 'posto' ? G.posto >= 4 : !!pal().night;
    const photo = filmFilter(src, { blur, night });
    G.album.push({ img: photo, tags: [...tags], where, posto: G.mode === 'posto' ? G.posto : 0, blur: blur > 0 });
    if (G.mode === 'posto') G.postoPhotos = (G.postoPhotos || 0) + 1;
    // estados legíveis no álbum
    const ufs = new Set(G.album.flatMap((p) => p.tags.filter((t) => t.startsWith('marco_'))));
    if (ufs.size >= 4) G.flags.album_marcos = true;
    if (tags.has('moca') && !G.flags.logMoca) { G.flags.logMoca = true; setTimeout(() => alive && setOperatorRemark('quem é a noiva. eu não convidei noiva nenhuma.', { priority: 'action' }), 900); }
    caption(blur ? 'a foto saiu tremida.' : 'click.', 1400);
    updateHud();
  }
  function openAlbum(forBoss = false) {
    const m = $('t6-modal');
    m.className = `t6-modal on album ${forBoss ? 'boss' : ''}`;
    m.innerHTML = `<div class="t6-album"><div class="t6-album-h">ÁLBUM DA MÃE · ${G.album.length} foto${G.album.length === 1 ? '' : 's'}${forBoss ? ' · clica numa foto pra mostrar pro pai' : ''}</div><div class="t6-album-grid">${G.album.map((p, i) => `<button type="button" class="t6-ph" data-i="${i}"></button>`).join('')}</div><div class="t6-album-row">${forBoss ? '<button type="button" class="t6-opt" id="t6-nofoto">não tenho foto disso</button>' : ''}<button type="button" class="t6-opt ghost" id="t6-album-x">${forBoss ? 'voltar' : 'fechar'}</button></div></div>`;
    m.querySelectorAll('.t6-ph').forEach((b) => {
      const p = G.album[Number(b.dataset.i)];
      const c = document.createElement('canvas'); c.width = 240; c.height = 135; c.getContext('2d').drawImage(p.img, 0, 0); b.appendChild(c);
      b.addEventListener('click', () => { if (forBoss) { closeModal(); showPhoto(p); } else viewPhoto(p); });
    });
    $('t6-album-x').addEventListener('click', closeModal);
    $('t6-nofoto')?.addEventListener('click', () => { closeModal(); bossNoPhoto(); });
  }
  function viewPhoto(p) {
    const m = $('t6-modal');
    m.className = 't6-modal on album';
    m.innerHTML = `<div class="t6-photo-big"><canvas width="240" height="135"></canvas><button type="button" class="t6-opt ghost" id="t6-back-album">← álbum</button></div>`;
    m.querySelector('canvas').getContext('2d').drawImage(p.img, 0, 0);
    $('t6-back-album').addEventListener('click', () => openAlbum());
  }
  function closeModal() { const m = $('t6-modal'); m.className = 't6-modal'; m.innerHTML = ''; }
  $('t6-album-btn').addEventListener('click', () => { if (G.mode === 'boss') openAlbum(true); else openAlbum(); });
  $('t6-photo').addEventListener('click', () => takePhoto());
  $('t6-t-photo').addEventListener('click', () => takePhoto());

  // ------------------------------------------------------------------ O POSTO (panorama 360 "foto de filme")
  // ângulos: posto 0°, marco 40°, bombas 75°, caminhões + caminhoneiro 140°, mar 200-300°, moça nasce em 250°, perua 320°
  const PANO_W = 2400; const PANO_H = 480;
  const MARCO_FOTO_DEG = 51; // onde o marco de concreto ficou na foto do posto
  const panoCache = {};
  function buildPano(n) {
    if (panoCache[n]) return panoCache[n];
    const c = document.createElement('canvas'); c.width = PANO_W; c.height = PANO_H;
    const g = c.getContext('2d');
    const A = (deg) => ((deg % 360) / 360) * PANO_W;
    const night = n >= 4; const rain = n === 3;
    const photo = IMG6[night ? 'posto_noite' : 'posto_tarde'];
    if (photo) {
      const h = (photo.height * PANO_W) / photo.width;
      const py = (PANO_H - h) / 2 - 20;
      g.drawImage(photo, 0, py, PANO_W, h);
      // a foto não emenda certinho no 0°/360°: o começo dela recebe um degradê do fim, pra virada não ter corte
      const F = 26; const sw = (F * photo.width) / PANO_W;
      const strip = document.createElement('canvas'); strip.width = F; strip.height = PANO_H;
      const st = strip.getContext('2d');
      st.drawImage(photo, photo.width - sw, 0, sw, photo.height, 0, py, F, h);
      st.globalCompositeOperation = 'destination-in';
      const fade = st.createLinearGradient(0, 0, F, 0); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
      st.fillStyle = fade; st.fillRect(0, 0, F, PANO_H);
      g.drawImage(strip, 0, 0);
      if (rain) { g.fillStyle = 'rgba(70,80,92,0.38)'; g.fillRect(0, 0, PANO_W, PANO_H); }
      if (n === 2) { g.fillStyle = 'rgba(120,80,40,0.12)'; g.fillRect(0, 0, PANO_W, PANO_H); }
    }
    if (!photo) {
    const sky = g.createLinearGradient(0, 0, 0, 260);
    if (night) { sky.addColorStop(0, '#060818'); sky.addColorStop(1, '#1a2240'); }
    else if (rain) { sky.addColorStop(0, '#5a6470'); sky.addColorStop(1, '#a8a49a'); }
    else { sky.addColorStop(0, '#5a4a8a'); sky.addColorStop(0.5, '#e07a5a'); sky.addColorStop(1, '#f8c88a'); }
    g.fillStyle = sky; g.fillRect(0, 0, PANO_W, 270);
    // nuvens
    for (let i = 0; i < 26; i++) { const cx = (i * 397) % PANO_W; const cy = 40 + (i * 53) % 140; g.fillStyle = night ? 'rgba(40,50,80,0.35)' : rain ? 'rgba(90,96,104,0.5)' : 'rgba(255,220,190,0.35)'; for (let k2 = 0; k2 < 5; k2++) { g.beginPath(); g.ellipse(cx + k2 * 26, cy + Math.sin(k2) * 6, 40, 12, 0, 0, Math.PI * 2); g.fill(); } }
    // mar ao longe
    g.fillStyle = night ? '#101a34' : rain ? '#5a7488' : '#4a7aa8'; g.fillRect(A(190), 240, A(120), 22);
    g.fillStyle = night ? '#141a20' : '#c8a878'; g.fillRect(0, 262, PANO_W, 10);
    // chão de terra e asfalto
    const gr = g.createLinearGradient(0, 270, 0, PANO_H); gr.addColorStop(0, night ? '#2a2620' : '#9a8460'); gr.addColorStop(1, night ? '#14120e' : '#5a4a34');
    g.fillStyle = gr; g.fillRect(0, 270, PANO_W, PANO_H - 270);
    // chão com pedrisco e marca de pneu
    for (let i = 0; i < 4000; i++) { const x = (i * 7919) % PANO_W; const y = 272 + ((i * 104729) % (PANO_H - 272)); g.fillStyle = (i & 1) ? 'rgba(0,0,0,0.12)' : 'rgba(255,240,210,0.08)'; g.fillRect(x, y, 2 + (i % 3), 1 + (i % 2)); }
    g.strokeStyle = 'rgba(30,20,10,0.25)'; g.lineWidth = 6; for (const d of [300, 330]) { g.beginPath(); g.moveTo(A(d), PANO_H); g.quadraticCurveTo(A(d + 10), 340, A(d + 25), 300); g.stroke(); }
    g.fillStyle = night ? '#1e1e22' : '#4a4a50'; g.fillRect(A(45), 300, A(80), 180);
    g.fillStyle = night ? '#3a3420' : '#d8c890'; for (let y = 320; y < PANO_H; y += 40) g.fillRect(A(85) - 3, y, 6, 20);
    // coqueiros
    const palm = (deg, s) => { const x = A(deg); g.strokeStyle = night ? '#1a120a' : '#6a4a2a'; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x, 280); g.quadraticCurveTo(x + 14 * s, 200, x + 6 * s, 150 * (1.2 - s * 0.2)); g.stroke(); g.fillStyle = night ? '#0a1a10' : '#2a6a3a'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(x + 6 * s + Math.cos(k) * 30 * s, 150 * (1.2 - s * 0.2) + Math.sin(k) * 8 * s, 34 * s, 7 * s, k, 0, Math.PI * 2); g.fill(); } };
    [200, 225, 290, 310, 350, 170].forEach((d, i) => palm(d, 0.7 + (i % 3) * 0.2));
    // o posto "Pastel do Tio" (sem bandeira de distribuidora), mais decadente a cada parada
    const px0 = A(345); const pw = A(30);
    const drawPosto = (x0) => {
      g.fillStyle = night ? '#2a2a28' : n >= 3 ? '#b8b0a0' : '#e8e2d2'; g.fillRect(x0, 170, pw, 110);
      g.fillStyle = night ? '#3a1a1a' : '#c83030'; g.fillRect(x0 - 20, 150, pw + 40, 26);
      g.fillStyle = night ? (Math.random() < 0.5 ? '#ffd8a0' : '#6a5a40') : '#fff6e0'; g.font = 'bold 22px Arial'; g.fillText('PASTEL DO TIO', x0 + 10, 171);
      g.fillStyle = night ? '#3a3a20' : '#8a5a2a'; g.fillRect(x0 + 20, 220, pw - 40, 18);
      g.fillStyle = night ? 'rgba(255,240,200,0.5)' : '#5a7a8a'; g.fillRect(x0 + 24, 186, pw - 48, 30);
      if (n >= 2) { g.fillStyle = 'rgba(90,60,30,0.35)'; for (let k = 0; k < n * 5; k++) g.fillRect(x0 + (k * 37) % pw, 180 + (k * 23) % 90, 12, 6); }
      // cadeiras de plástico (uma tombada na última)
      g.fillStyle = '#e8e8e0'; for (let k = 0; k < 3; k++) { if (n >= 4 && k === 1) { g.save(); g.translate(x0 + pw + 30 + k * 40, 300); g.rotate(1.4); g.fillRect(-12, -16, 24, 30); g.restore(); } else g.fillRect(x0 + pw + 20 + k * 40, 284, 22, 30); }
    };
    drawPosto(px0); drawPosto(px0 - PANO_W);
    // o Tio no balcão
    const tio = (x0) => { g.fillStyle = '#f0f0e8'; g.fillRect(x0 + pw / 2 - 12, 196, 24, 26); g.fillStyle = '#c89a78'; g.beginPath(); g.arc(x0 + pw / 2, 190, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = '#dcdcdc'; g.fillRect(x0 + pw / 2 - 10, 178, 20, 5); };
    tio(px0); tio(px0 - PANO_W);
    // cobertura das bombas (sem marca)
    g.fillStyle = night ? '#2a2a30' : '#e8e4dc'; g.fillRect(A(62), 196, A(26), 16); g.fillStyle = night ? '#4a2a2a' : '#c83030'; g.fillRect(A(62), 208, A(26), 4);
    g.fillStyle = night ? '#2a2a2a' : '#b8b4ac'; g.fillRect(A(64), 212, 8, 80); g.fillRect(A(86), 212, 8, 80);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(A(75), 296, A(16), 10, 0, 0, Math.PI * 2); g.fill();
    // bombas sem bandeira
    for (const d of [70, 80]) { const x = A(d); g.fillStyle = night ? '#3a3a3a' : '#d8d8d0'; g.fillRect(x - 12, 230, 24, 56); g.fillStyle = night ? '#5a2a2a' : '#c83030'; g.fillRect(x - 12, 230, 24, 10); g.fillStyle = '#1a1a1a'; g.fillRect(x - 6, 246, 12, 10); }
    // caminhões estacionados
    for (const [d, col] of [[130, '#2a5aa8'], [150, '#a83a2a']]) { const x = A(d); g.fillStyle = col; g.fillRect(x - 60, 190, 120, 80); g.fillStyle = '#1a1a1a'; g.fillRect(x - 50, 270, 20, 18); g.fillRect(x + 30, 270, 20, 18); }
    }
    // o marco de km com o estado (o número da estrada coberto)
    const [uf, km] = MARCOS_POSTO[n - 1];
    if (photo) {
      // na foto já tem o marco de concreto: a plaquinha com o estado vai colada nele
      const mx = A(MARCO_FOTO_DEG);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(mx - 19, 313, 40, 34);
      g.fillStyle = '#efeee6'; g.fillRect(mx - 21, 310, 40, 34);
      g.fillStyle = '#7a5a3a'; g.fillRect(mx - 21, 310, 40, 7); g.fillStyle = '#e8c830'; g.fillRect(mx - 17, 311, 32, 5);
      g.fillStyle = '#1a1a1a'; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.fillText(uf, mx - 1, 332); g.font = 'bold 8px monospace'; g.fillText(`km ${km}`, mx - 1, 341); g.textAlign = 'left';
    } else {
    const mx = A(40);
    g.fillStyle = '#f0f0ea'; g.fillRect(mx - 18, 250, 36, 58); g.fillStyle = '#c8c8c0'; g.fillRect(mx + 14, 250, 4, 58);
    g.fillStyle = '#7a5a3a'; g.fillRect(mx - 18, 254, 36, 12); g.fillStyle = '#e8c830'; g.fillRect(mx - 14, 256, 28, 8); g.fillStyle = '#c83030'; g.fillRect(mx - 9, 258, 18, 4);
    g.fillStyle = '#1a1a1a'; g.font = 'bold 16px monospace'; g.fillText(uf, mx - 10, 284); g.font = 'bold 9px monospace'; g.fillText(`km ${km}`, mx - 16, 300);
    }
    // a perua estacionada (com o desgaste daquela parada)
    const pe = peruaSprite(Math.max(0, n - 1));
    // com a foto, a perua já está estacionada nela (de verdade); sem a foto, desenha a de pixel
    if (!photo) { const pw = 144; const ph = (pe.lh && pe.lw ? pe.lh / pe.lw : pe.height / pe.width) * pw; g.imageSmoothingEnabled = false; g.drawImage(pe, A(320) - pw / 2, 322 - ph, pw, ph); }
    if (rain) { g.strokeStyle = 'rgba(220,230,240,0.35)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 900; i++) { const x = (i * 131) % PANO_W; const y = (i * 71) % PANO_H; g.moveTo(x, y); g.lineTo(x - 4, y + 12); } g.stroke(); }
    if (night) { for (const d of [355, 10]) { const x = A(d); const lg = g.createRadialGradient(x, 150, 4, x, 150, 120); lg.addColorStop(0, 'rgba(220,255,230,0.35)'); lg.addColorStop(1, 'rgba(220,255,230,0)'); g.fillStyle = lg; g.fillRect(x - 120, 30, 240, 240); } }
    // suaviza (cara de foto, não de pixel)
    const soft = document.createElement('canvas'); soft.width = PANO_W; soft.height = PANO_H;
    const sg = soft.getContext('2d'); sg.filter = 'blur(0.7px)'; sg.drawImage(c, 0, 0);
    panoCache[n] = soft;
    return soft;
  }
  const VIEW_DEG = 90;
  function angDiff(a, b) { let d = ((a - b) % 360 + 540) % 360 - 180; return d; }
  function mocaAngle() { return 250 + (318 - 250) * G.moca.p; }
  function renderPano(dt) {
    const n = G.posto;
    const P = buildPano(n);
    const g = px;
    const vw = (PANO_W * VIEW_DEG) / 360; const vh = vw * 9 / 16;
    const sy = 270 - vh * 0.55;
    let sx = (((G.lookAng - VIEW_DEG / 2) % 360 + 360) % 360) / 360 * PANO_W;
    g.imageSmoothingEnabled = true;
    const k = 640 / vw;
    const first = Math.min(vw, PANO_W - sx);
    g.drawImage(P, sx, sy, first, vh, 0, 0, first * k, 360);
    if (first < vw) g.drawImage(P, 0, sy, vw - first, vh, first * k - 1, 0, (vw - first) * k + 2, 360);
    // o caminhoneiro acenando (sempre igual)
    drawInPano(g, 142, (x, y, s) => { g.fillStyle = '#e8e8e0'; g.fillRect(x - 9 * s, y - 40 * s, 18 * s, 22 * s); g.fillStyle = '#c89a78'; g.beginPath(); g.arc(x, y - 46 * s, 6 * s, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c83030'; g.fillRect(x - 7 * s, y - 54 * s, 14 * s, 4 * s); g.fillStyle = '#2a3a5a'; g.fillRect(x - 8 * s, y - 18 * s, 16 * s, 18 * s); const wav = Math.sin(G.t * 6) * 0.5; g.save(); g.translate(x + 8 * s, y - 38 * s); g.rotate(-2.2 + wav); g.fillStyle = '#c89a78'; g.fillRect(0, -2 * s, 16 * s, 4 * s); g.restore(); g.fillStyle = '#c89a78'; g.fillRect(x + 6 * s, y - 40 * s, 3 * s, 3 * s); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 4 * s, y - 40 * s, 5 * s, 6 * s); }, 1.6);
    // a moça
    if (G.rosinha !== 'bordo') {
      const ma = mocaAngle(); const s = 0.6 + G.moca.p * 1.8;
      drawInPano(g, ma, (x, y, sc) => { g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.moveTo(x - 5 * sc, y - 34 * sc); g.lineTo(x + 5 * sc, y - 34 * sc); g.lineTo(x + 11 * sc, y); g.lineTo(x - 11 * sc, y); g.closePath(); g.fill(); g.fillStyle = '#e8c8a8'; g.beginPath(); g.arc(x, y - 39 * sc, 4.5 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x - 7 * sc, y - 44 * sc, 14 * sc, 18 * sc); if (G.mocaWave) { g.save(); g.translate(x + 5 * sc, y - 32 * sc); g.rotate(-2 + Math.sin(G.t * 3) * 0.3); g.fillStyle = '#e8c8a8'; g.fillRect(0, 0, 12 * sc, 2.5 * sc); g.restore(); } }, s, 290 + G.moca.p * 70);
    }
    // grão de filme e vinheta
    const vg = g.createRadialGradient(320, 180, 120, 320, 180, 420); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,16,0,0.5)'); g.fillStyle = vg; g.fillRect(0, 0, 640, 360);
    seg7(g, DATA_FOTO, 500, 330, 16);
    // a moça só anda quando você não tá olhando
    if (G.rosinha !== 'bordo') {
      const onScreen = Math.abs(angDiff(mocaAngle(), G.lookAng)) < VIEW_DEG / 2 + 4;
      const cap = [0, 0.25, 0.6, 1, 1][n];
      if (!onScreen) { G.moca.offT += dt; if (G.moca.offT >= 3 && G.moca.p < cap) { G.moca.p = Math.min(cap, G.moca.p + 0.22); G.moca.offT = 0; SFX.avanca(); } }
      else G.moca.offT = 0;
      // a Pipoca late pra onde ela tá
      G.barkT = (G.barkT || 2) - dt;
      if (G.barkT <= 0 && !G.flags.pipocaRouca) { G.barkT = 4 + Math.random() * 3; const pan = Math.sin(angDiff(mocaAngle(), G.lookAng) * Math.PI / 180); SFX.latido(pan); }
      if (n === 3 && G.rosinha === 'fora' && !G.askedRide && (G.moca.p >= 1 || G.postoT > 40 || G.postoPhotos > 0)) { G.moca.p = 1; askRide(); }
    }
    // grão animado
    const gr = $('t6-grain').getContext('2d'); const id = gr.createImageData(160, 90);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = v; id.data[i + 1] = v; id.data[i + 2] = v; id.data[i + 3] = 22; }
    gr.putImageData(id, 0, 0);
    renderHotspots();
  }
  function drawInPano(g, deg, fn, s, yBase = 300) {
    const d = angDiff(deg, G.lookAng);
    if (Math.abs(d) > VIEW_DEG / 2 + 10) return;
    const x = 320 + (d / (VIEW_DEG / 2)) * 320;
    const vw = (PANO_W * VIEW_DEG) / 360; const vh = vw * 9 / 16; const sy = 270 - vh * 0.55;
    const y = ((yBase - sy) / vh) * 360;
    fn(x, y, s * (640 / vw));
  }
  function panoTags() {
    const t = [];
    const vis = (deg, w = 10) => Math.abs(angDiff(deg, G.lookAng)) < VIEW_DEG / 2 - w / 2;
    if (vis(0, 20)) t.push('pastel');
    if (vis(142)) t.push('caminhoneiro');
    if (vis(IMG6[G.posto >= 4 ? 'posto_noite' : 'posto_tarde'] ? MARCO_FOTO_DEG : 40)) t.push(`marco_${MARCOS_POSTO[G.posto - 1][0]}`);
    if (vis(320) && G.posto >= 2) t.push(`perua_desgaste${G.posto - 1}`);
    if (G.rosinha !== 'bordo' && vis(mocaAngle())) t.push('moca');
    t.push('data');
    return t;
  }
  const HOTS = [
    { id: 'tio', deg: 0, label: 'Balcão do Tio' },
    { id: 'perua', deg: 320, label: 'Voltar pro carro' },
    { id: 'caminhoneiro', deg: 142, label: 'Caminhoneiro' },
  ];
  function renderHotspots() {
    const el = $('t6-hot');
    const items = HOTS.map((h) => ({ ...h, d: angDiff(h.deg, G.lookAng) })).filter((h) => Math.abs(h.d) < VIEW_DEG / 2 - 4);
    if (G.posto === 3 && G.askedRide === 'pending') items.push({ id: 'moca', d: angDiff(mocaAngle(), G.lookAng), label: 'A moça de branco' });
    else if (G.rosinha !== 'bordo' && G.rosinha !== 'foi' && G.moca.p > 0) {
      const d = angDiff(mocaAngle(), G.lookAng);
      if (Math.abs(d) < VIEW_DEG / 2 - 6) items.push({ id: 'moca_olhar', d, label: 'A moça de branco' });
    }
    const html = items.map((h) => `<button type="button" class="t6-hs" data-h="${h.id}" style="left:${50 + (h.d / (VIEW_DEG / 2)) * 50}%">${h.label}</button>`).join('');
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; el.querySelectorAll('[data-h]').forEach((b) => b.addEventListener('click', () => hot(b.dataset.h))); }
  }
  const fotoTag = (n, cls = '') => (IMG6[n] ? `<img class="t6-talk-photo ${cls}" src="/story6/foto/${n}.webp" alt="" />` : '');
  function hot(id) {
    if (id === 'perua') return leavePosto();
    if (id === 'caminhoneiro') {
      if (IMG6.caminhoneiro) {
        const m = $('t6-modal'); m.className = 't6-modal on talk';
        m.innerHTML = `<div class="t6-talk">${fotoTag('caminhoneiro')}<div class="t6-talk-name">CAMINHONEIRO</div><div class="t6-talk-line">"bom dia!" (o mesmo aceno. a mesma camiseta rasgada no ombro.)</div><div class="t6-talk-opts"><button type="button" class="t6-opt ghost" data-b="x">tchau</button></div></div>`;
        m.querySelector('[data-b]').addEventListener('click', closeModal);
      } else caption('CAMINHONEIRO: "bom dia!" (o mesmo aceno. a mesma camiseta rasgada no ombro.)', 3000);
      return;
    }
    if (id === 'moca') return askRide(true);
    if (id === 'moca_olhar') {
      const perto = G.moca.p >= 0.5;
      const m = $('t6-modal'); m.className = 't6-modal on talk';
      m.innerHTML = `<div class="t6-talk">${fotoTag(perto ? 'moca_acenando' : 'moca_longe')}<div class="t6-talk-name">A MOÇA DE BRANCO</div><div class="t6-talk-line">${perto ? 'ela levantou a mão. pede carona com o dedão, sem pressa nenhuma.' : 'lá longe, no acostamento, uma moça de branco. parada. olhando pra perua.'}</div><div class="t6-talk-opts"><button type="button" class="t6-opt ghost" data-b="x">desviar o olho</button></div></div>`;
      m.querySelector('[data-b]').addEventListener('click', closeModal);
      return;
    }
    if (id === 'tio') {
      const m = $('t6-modal'); m.className = 't6-modal on talk';
      m.innerHTML = `<div class="t6-talk">${fotoTag('tio')}<div class="t6-talk-name">TIO DO PASTEL · troco da mãe: ${G.troco}</div><div class="t6-talk-opts">
        <button type="button" class="t6-opt" data-b="pastel" ${G.troco < 3 ? 'disabled' : ''}>Pastel de queijo (3) — enche o isopor</button>
        <button type="button" class="t6-opt" data-b="pilha" ${G.troco < 4 || G.temPilha || G.pilha ? 'disabled' : ''}>Pilha (4)</button>
        <button type="button" class="t6-opt" data-b="filme" ${G.troco < 6 || G.filmBought ? 'disabled' : ''}>1 filme de 24 poses (6)</button>
        <button type="button" class="t6-opt ghost" data-b="x">nada</button></div></div>`;
      m.querySelectorAll('[data-b]').forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.b; closeModal();
        if (k === 'pastel') { G.troco -= 3; SFX.moeda(); Object.assign(G.isopor, { bolacha: G.isopor.bolacha + 1, guarana: G.isopor.guarana + 1, farofa: G.isopor.farofa + 1, sanduiche: G.isopor.sanduiche + 1 }); renderIsopor(); caption('TIO: "pastel de queijo saindo. o de carne acabou." (piscadinha)'); }
        if (k === 'pilha') { G.troco -= 4; SFX.moeda(); G.temPilha = true; caption('uma pilha. a Kel vai gostar. ...vai?'); }
        if (k === 'filme') { G.troco -= 6; SFX.moeda(); G.film += 24; G.filmBought = true; updateHud(); caption('um filme novo. a mãe guardou na bolsa como se fosse ouro.'); }
      }));
    }
  }
  function askRide(force) {
    if (G.askedRide && G.askedRide !== 'pending' && !force) return;
    G.askedRide = 'pending'; G.mocaWave = true;
    const m = $('t6-modal'); m.className = 't6-modal on talk';
    m.innerHTML = `<div class="t6-talk">${fotoTag('moca_janela')}<div class="t6-talk-name">A MOÇA DE BRANCO, NA JANELA DA PERUA</div><div class="t6-talk-line">"carona até a praia, moço? faz tanto tempo que eu tô indo."</div><div class="t6-talk-opts">
      <button type="button" class="t6-opt" data-r="sim">Dar carona</button><button type="button" class="t6-opt" data-r="nao">Não dar carona</button>
      <button type="button" class="t6-opt" data-r="onde">"pra onde a senhora vai?"</button><button type="button" class="t6-opt" data-r="morta">"a senhora tá morta?"</button></div></div>`;
    m.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
      const r = b.dataset.r; const line = m.querySelector('.t6-talk-line');
      if (r === 'onde') {
        line.textContent = '"tão me esperando. a festa é na praia." (ela mostra um convite amarelado.)';
        const ph = m.querySelector('.t6-talk-photo'); if (ph && IMG6.convite_1974) ph.src = '/story6/foto/convite_1974.webp';
        return;
      }
      if (r === 'morta') { line.textContent = '"eu não tô morta, moço. eu tô atrasada. é diferente."'; return; }
      closeModal();
      G.mocaWave = false;
      if (r === 'sim') { G.rosinha = 'bordo'; G.askedRide = 'sim'; caption('ela sentou entre a Kel e o Dudu. a Pipoca deitou no colo dela.', 3600); G.family.dudu = 'normal'; G.family.pipoca = 'dormindo'; renderFamily(); }
      else { G.rosinha = 'recusou'; G.askedRide = 'nao'; caption('ela ficou no acostamento, olhando a perua.', 3200); }
    }));
  }

  // ------------------------------------------------------------------ FLUXO: voltas, postos, pedágio
  function atToll() {
    caption('o pedágio. a mãe acha a moeda no porta-luvas.', 3000);
    SFX.moeda();
    setTimeout(() => {
      if (!alive) return;
      G.isopor.aberto = true; renderIsopor();
      say('mae', 'pronto. AGORA pode abrir o isopor.');
      setTimeout(() => alive && say('pai', 'depois do pedágio, entra no atalho. a placa verde. confia.', 4000), 2600);
    }, 2200);
  }
  function startLap(n) {
    G.mode = 'road'; G.lap = n; G.pos = 0; G.speed = Math.max(G.speed, 4000); G.x = 0;
    G.crisesThisLap = []; G.kelMal = Math.max(0, G.kelMal - (n > 1 ? 1 : 0)); G.kelSaid = 0;
    if (G.isopor.fechadoAte && n >= G.isopor.fechadoAte && G.flags.pedagio) { G.isopor.aberto = true; G.isopor.fechadoAte = 0; renderIsopor(); }
    if (n >= 2) G.radio.windowOpen = false;
    buildTrack(n);
    startRadio(n);
    $('t6-pano').classList.remove('on'); $('t6-grain').classList.remove('on'); $('t6-hot').innerHTML = ''; $('t6-hot').dataset.html = '';
    $('t6-photo').classList.add('on');
    playMusic(n === 3 ? 'noite' : n === 2 ? 'chuva' : n === 4 ? 'noite' : 'dia');
    if (n >= 1) caption(['', 'VOLTA DE TARDE', 'CHUVA DE VERÃO', 'NOITE', 'MADRUGADA ROXA'][n], 2200);
    if (n === 1 && !G.flags.atalho) { G.flags.atalho = true; say('pai', 'viu? atalho. duas horas a menos.'); }
  }
  function endLap() {
    if (G.mode !== 'road') return;
    if (G.lap >= 4) return startBoss();
    G.mode = 'trans';
    SFX.flash();
    const fl = $('t6-flash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
    setTimeout(() => alive && enterPosto(G.lap + 1), 350);
  }
  function enterPosto(n) {
    G.mode = 'posto'; G.posto = n; G.lookAng = 20; G.postoT = 0; G.postoPhotos = 0;
    G.speed = 0;
    if (engine) engine.g.gain.value = 0;
    G.radio.confiscado = false;
    stopMusic();
    $('t6-pano').classList.add('on'); $('t6-grain').classList.add('on'); $('t6-photo').classList.add('on');
    if (G.rosinha !== 'bordo') G.moca.p = Math.max(G.moca.p, [0, 0, 0.25, 0.6, 1][n]);
    setTimeout(() => {
      if (!alive) return;
      caption('TIO: "pastel de queijo saindo. o de carne acabou." (piscadinha)', 3400);
      if (n === 2) setTimeout(() => alive && logVoice(setOperatorRemark, 'story6_posto', { priority: 'action', key: true }), 650);
    }, 1200);
    if (n === 1) setTimeout(() => alive && caption('arrasta pra olhar em volta. a máquina da mãe tá no botão de cima.', 3600), 4800);
  }
  function leavePosto() {
    closeModal();
    if (G.posto === 3 && G.askedRide === 'pending') { G.rosinha = 'recusou'; G.askedRide = 'nao'; }
    SFX.porta();
    startLap(G.posto);
  }

  // ------------------------------------------------------------------ CHEFÃO: "MAS, PAI..."
  const DESCULPAS = [
    { id: 1, text: 'não é o mesmo posto. é uma REDE. tem vários igual.', ok: (p) => p.tags.includes('caminhoneiro') && new Set(G.album.filter((q) => q.tags.includes('caminhoneiro')).map((q) => q.posto)).size >= 2, kel: 'PAI! rede de caminhoneiro também?' },
    { id: 2, text: 'o carro tá ótimo. isso aí é poeira de estrada.', ok: (p) => p.tags.some((t) => t.startsWith('perua_desgaste')), kel: 'PAI! poeira não come lata!' },
    { id: 3, text: 'a gente tá ANDANDO, Júnior. olha, já mudou de estado não sei quantas vezes.', ok: (p) => p.tags.some((t) => t.startsWith('marco_')) && p.tags.includes('pastel'), kel: 'PAI! mudou o estado e não mudou o pastel?!' },
    { id: 5, text: 'é que eu tava esperando vocês pedirem desculpa.', ok: (p) => p.tags.includes('abertura'), kel: null, extra: true },
    { id: 4, text: 'eu não errei nada. o mapa é que tá errado.', ok: (p) => p.tags.includes('data') && p.posto > 0, kel: null },
  ];
  function startBoss() {
    G.mode = 'boss'; G.speed = 0;
    if (engine) engine.g.gain.value = 0;
    stopMusic(); playMusic('noite');
    G.bossList = DESCULPAS.filter((d) => !d.extra || G.sulks > 0);
    G.pride = G.bossList.length * 2 + G.pride; G.prideMax = G.pride; G.bossIdx = 0; G.wrongs = 0;
    say('pai', 'para aqui. para no acostamento.', 3000);
    $('t6-photo').classList.remove('on');
    G.lap = 4;
    setTimeout(() => alive && nextExcuse(), 2600);
  }
  function nextExcuse() {
    const d = G.bossList[G.bossIdx];
    if (!d) return bossBreak();
    G.family.pai = 'teimoso'; renderFamily();
    if (d.id === 4) setTimeout(() => alive && say('mae', 'Valdir, não tem mapa.', 3000), 2800);
    say('pai', d.text, 60000);
    caption('mostra uma foto pro pai (ÁLBUM).', 3000);
    G.wrongs = 0;
    if (G.maeAjuda && d.id !== 4) { G.maeAjuda = false; setTimeout(() => { if (!alive) return; say('mae', 'Valdir, pergunta pro moço. só pergunta.', 3000); bossHit(d, 'a mãe'); }, 3500); }
  }
  function showPhoto(p) {
    const d = G.bossList[G.bossIdx]; if (!d) return;
    if (d.ok(p)) {
      if (d.id === 4) return fanPhotos(d);
      bossHit(d);
    } else {
      SFX.erro(); G.pride = Math.min(G.prideMax, G.pride + 0.5); G.wrongs += 1; say('pai', 'tá vendo? nada a ver.', 2500); renderFamily();
    }
  }
  function bossHit(d, by) {
    if (G.bossList[G.bossIdx] !== d) return;
    SFX.acerto();
    if (d.kel && !by) say('kel', d.kel, 3000);
    if (d.id === 5) say('dudu', 'pai... tá chegando?', 3000);
    G.pride = Math.max(0, G.pride - G.prideMax / G.bossList.length); G.bossIdx += 1; renderFamily();
    setTimeout(() => alive && nextExcuse(), 3200);
  }
  function bossNoPhoto() {
    const d = G.bossList[G.bossIdx]; if (!d) return;
    // nunca trava: a Kel cobre (se tá contando) ou a mãe (mais devagar)
    if (!G.pilha && G.kelMal <= 0) { say('kel', 'eu contei, pai. eu contei tudo.', 3000); setTimeout(() => alive && bossHit(d, 'kel'), 1800); }
    else { say('mae', 'Valdir...', 4000); setTimeout(() => alive && bossHit(d, 'mae'), 4200); }
  }
  function fanPhotos(d) {
    const postos = G.album.filter((p) => p.posto > 0);
    const m = $('t6-modal'); m.className = 't6-modal on album';
    m.innerHTML = `<div class="t6-fan">${postos.slice(0, 7).map((p, i) => `<canvas width="240" height="135" style="--i:${i - (Math.min(7, postos.length) - 1) / 2}"></canvas>`).join('')}</div>`;
    m.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d').drawImage(postos[i].img, 0, 0));
    setTimeout(() => { if (!alive) return; closeModal(); say('mae', 'Valdir... faz quanto tempo que é dia trinta?', 4200); setTimeout(() => alive && bossHit(d, 'mae'), 2400); }, 3600);
  }
  async function bossBreak() {
    G.family.pai = 'quebrado'; renderFamily();
    say('pai', '...tá. tá bom. eu acho... que eu errei a entrada.', 5000);
    await wait(5200);
    say('mae', '(segura a mão dele)', 2600);
    await wait(2600);
    say('pai', G.rosinha === 'bordo' ? '(vira pro banco de trás) moça... a senhora sabe o caminho da praia?' : '(baixa o vidro) moça! a senhora sabe o caminho da praia?', 4200);
    caption(G.rosinha === 'bordo' ? 'ele perguntou. pra moça do banco de trás.' : 'na luz do farol, no acostamento: a moça de branco.', 4000);
    await wait(4400);
    if (G.rosinha === 'bordo') say('rosinha', 'é só seguir reto, moço. eu nunca cheguei. vocês vão.', 5200);
    else caption('MOÇA: "é só seguir reto, moço. eu nunca cheguei. vocês vão."', 5200);
    await wait(5400);
    G.rosinha = 'foi'; renderFamily();
    caption('ela sumiu. onde ela tava, sobrou uma florzinha de laranjeira. a mãe pôs no painel.', 4200);
    await wait(4400);
    sunrise();
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function sunrise() {
    G.mode = 'sunrise';
    stopMusic(); playMusic('sol');
    PALETTES[5] = { sky: ['#4fa3d9', '#ffd27a', '#f7a24b', '#ffd27a'], grass: ['#d8c088', '#ccb47c'], road: ['#4a4a55', '#44444e'], rumble: ['#e8e8e8', '#c8c8c8'], lane: '#f0f0f0', sea: '#4fa3d9', hill: '#4fa3d9', name: 'sol' };
    G.lap = 5; buildTrack(1); G.pos = 0; G.speed = 7000;
    await wait(7000);
    SFX.flash();
    const fl = $('t6-flash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
    G.mode = 'end';
    const photo = finalPhoto();
    const m = $('t6-modal'); m.className = 't6-modal on end';
    m.innerHTML = `<div class="t6-end"><div class="t6-photo-big final">${IMG6.flor ? '<img class="t6-flor" src="/story6/foto/flor.webp" alt="" />' : ''}</div><div class="t6-end-txt">Primeiro de janeiro. A perua na areia, a família na beira do mar. No painel, pelo para-brisa, uma florzinha de laranjeira.</div><button type="button" class="t6-opt" id="t6-end-book">📕 FECHAR O LIVRO</button></div>`;
    m.querySelector('.t6-photo-big').appendChild(photo);
    $('t6-end-book').addEventListener('click', async () => { dispose(); await finishStory(); });
    setTimeout(() => alive && logVoice(setOperatorRemark, 'story6_fim', { priority: 'action', key: true }), 2000);
  }
  function openingPhoto() {
    if (IMG6.abertura) return filmFilter(coverCanvas(IMG6.abertura, 320, 180), { night: true });
    const c = document.createElement('canvas'); c.width = 320; c.height = 180;
    const g = c.getContext('2d');
    g.fillStyle = '#0a0a12'; g.fillRect(0, 0, 320, 180);
    g.fillStyle = '#3a3438'; g.fillRect(40, 40, 240, 110);
    g.fillStyle = '#5a5054'; g.fillRect(60, 60, 200, 90);
    { const pe0 = peruaSprite(0); g.imageSmoothingEnabled = false; g.drawImage(pe0, 110, 76, 108, (pe0.lh && pe0.lw ? pe0.lh / pe0.lw : 75 / 108) * 108); }
    const pp = (x, h, col) => { g.fillStyle = col; g.fillRect(x - 7, 150 - h, 14, h - 12); g.fillStyle = '#e0b088'; g.beginPath(); g.arc(x, 150 - h - 4, 6, 0, Math.PI * 2); g.fill(); };
    pp(70, 62, '#f0f0e8'); pp(92, 56, '#d84a6a'); pp(236, 46, '#3a3a8a'); pp(256, 36, '#f0c030'); pp(278, 50, '#7a8aa8');
    g.fillStyle = '#c88a3a'; g.fillRect(208, 140, 18, 10);
    const f = filmFilter(c, { night: true });
    return f;
  }
  function finalPhoto() {
    if (IMG6.final) return filmFilter(coverCanvas(IMG6.final, 320, 180), { date: '01 01 95' });
    const c = document.createElement('canvas'); c.width = 320; c.height = 180;
    const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 100); sky.addColorStop(0, '#4fa3d9'); sky.addColorStop(1, '#ffd27a'); g.fillStyle = sky; g.fillRect(0, 0, 320, 100);
    g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(250, 98, 20, Math.PI, 0); g.fill();
    g.fillStyle = '#3a7ab8'; g.fillRect(0, 98, 320, 26); g.fillStyle = '#e8f4ff'; g.fillRect(0, 122, 320, 3);
    g.fillStyle = '#e8d4a0'; g.fillRect(0, 124, 320, 56);
    g.imageSmoothingEnabled = false; const pe = peruaSprite(4); g.drawImage(pe, 30, 104, 115, (pe.lh && pe.lw ? pe.lh / pe.lw : 80 / 115) * 115);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(70, 118, 3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffd040'; g.fillRect(69, 117, 2, 2); // a flor no painel
    const pp = (x, h, col) => { g.fillStyle = col; g.fillRect(x - 6, 128 - h + 12, 12, h - 12); g.fillStyle = '#e0b088'; g.beginPath(); g.arc(x, 128 - h + 8, 5, 0, Math.PI * 2); g.fill(); };
    [[190, 44, '#f0f0e8'], [204, 40, '#d84a6a'], [222, 34, '#3a3a8a'], [236, 28, '#f0c030'], [250, 36, '#7a8aa8']].forEach(([x, h, col]) => pp(x, h, col));
    g.fillStyle = '#c88a3a'; g.fillRect(270, 136, 14, 8);
    return filmFilter(c, { date: '01 01 95' });
  }

  // ------------------------------------------------------------------ ABERTURA
  // espera a arte chegar (no máximo ms) pra não começar com o desenho de reserva
  const artReady = (names, ms) => new Promise((res) => { const t0 = performance.now(); const tick = () => { if (!alive || names.every((n) => IMG6[n]) || performance.now() - t0 > ms) res(); else setTimeout(tick, 60); }; tick(); });
  async function intro() {
    await artReady(['abertura', 'perua'], 1500);
    if (!alive) return;
    G.mode = 'intro';
    const ph = openingPhoto();
    G.album.push({ img: ph, tags: ['abertura', 'data'], where: 'garagem', posto: 0 });
    const m = $('t6-modal'); m.className = 't6-modal on end';
    m.innerHTML = `<div class="t6-end"><div class="t6-photo-big lab"></div><div class="t6-end-txt">30 de dezembro, quatro da manhã.</div><button type="button" class="t6-opt" id="t6-go">PARTIU ›</button></div>`;
    m.querySelector('.t6-photo-big').appendChild(ph);
    setTimeout(() => alive && logVoice(setOperatorRemark, 'story6_entrada', { priority: 'urgent' }), 2500);
    await new Promise((r) => $('t6-go').addEventListener('click', r));
    audio();
    SFX.flash();
    const fl = $('t6-flash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
    closeModal();
    renderIsopor();
    startLap(0);
    caption('↑ acelera · ↓ freia · ←/→ volante. o mouse fica livre pro rádio, o isopor e a família.', 5200);
    setTimeout(() => alive && say('mae', 'ninguém abre esse isopor antes do pedágio!', 3600), 6000);
    setTimeout(() => alive && say('pai', 'mapa? MAPA? eu conheço cada buraco dessa estrada, Júnior.', 4000), 11000);
  }

  // ------------------------------------------------------------------ ENTRADA
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    audio();
    keys.add(k);
    if (k === 'f') takePhoto();
    if (k === 'escape') closeModal();
  };
  const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
  const onBlur = () => keys.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  // posto: arrastar pra olhar em volta; estrada no toque: arrastar troca de faixa
  (() => {
    const st = $('t6-stage'); let drag = null;
    st.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, .t6-modal.on')) return;
      audio(); drag = { x: e.clientX, a: G.lookAng };
      if (G.mode === 'road' && G.touch) { const r = st.getBoundingClientRect(); G.touchSteer = ((e.clientX - r.left) / r.width) * 2 - 1; }
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (G.mode === 'posto') { const r = st.getBoundingClientRect(); G.lookAng = (drag.a - ((e.clientX - drag.x) / r.width) * VIEW_DEG + 360) % 360; }
      if (G.mode === 'road' && G.touch) { const r = st.getBoundingClientRect(); G.touchSteer = ((e.clientX - r.left) / r.width) * 2 - 1; }
    });
    window.addEventListener('pointerup', () => { drag = null; G.touchSteer = null; });
  })();
  if (matchMedia('(pointer: coarse)').matches) { G.touch = true; G.touchAuto = true; $('t6-touch').classList.add('on'); }
  $('t6-t-brake').addEventListener('pointerdown', () => { G.touchBrake = true; G.touchAuto = false; });
  $('t6-t-brake').addEventListener('pointerup', () => { G.touchBrake = false; G.touchAuto = true; });

  function updateHud() {
    $('t6-film').textContent = `🎞️ ${G.film}`;
    const sp = $('t6-speed');
    sp.textContent = G.mode === 'road' || G.mode === 'sunrise' ? `${String(Math.round(G.speed / 100)).padStart(3, ' ')} km/h` : '';
    sp.classList.toggle('slow', G.speed / 100 < 40 && G.mode === 'road');
  }

  // ------------------------------------------------------------------ LAÇO
  let last = performance.now();
  function step(dt) {
    if (G.mode === 'road') { updateRoad(dt); updateRadio(dt); renderRoad(); }
    else if (G.mode === 'boss') { G.t += dt; updateRadio(dt); renderRoad(); }
    else if (G.mode === 'sunrise') { G.t += dt; G.pos += G.speed * dt; if (G.pos >= trackLength - PLAYERZ * 2) G.pos = 0; renderRoad(); }
    else if (G.mode === 'posto') {
      G.t += dt; G.postoT += dt;
      if (keys.has('arrowleft') || keys.has('a')) G.lookAng = (G.lookAng - 70 * dt + 360) % 360;
      if (keys.has('arrowright') || keys.has('d')) G.lookAng = (G.lookAng + 70 * dt) % 360;
      renderPano(dt);
    }
    updateHud();
    renderFamily();
  }
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt);
    requestAnimationFrame(loop);
  }
  function dispose() {
    alive = false;
    stopMusic();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    try { actx?.close(); } catch {}
  }
  $('t6-back').addEventListener('click', () => { dispose(); returnToCave(caveState); });

  if (import.meta.env.DEV) {
    window.__s6 = {
      G,
      lap(n) { closeModal(); startLap(n); },
      posto(n) { closeModal(); enterPosto(n); },
      boss() { closeModal(); startBoss(); },
      step(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) step(1 / 60); },
      photo: () => takePhoto(),
      album: () => openAlbum(),
      keys,
      showPhoto: (i) => showPhoto(G.album[i]),
      noPhoto: () => bossNoPhoto(),
      draw: () => { if (G.mode === 'posto') renderPano(0); else renderRoad(); },
      vis: () => visibleSprites,
    };
  }

  renderFamily();
  renderIsopor();
  requestAnimationFrame(loop);
  loadArt();
  intro();
}
