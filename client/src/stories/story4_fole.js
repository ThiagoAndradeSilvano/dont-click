// ============================================================================
// LIVRO IV (novo) — A PELEJA DO FOLE · PROTÓTIPO DO FOLE (docs/contos_3_a_6/PROPOSTA_FINAL.md)
// "Dia 1" da produção: a sanfona tem que ser gostosa de tocar antes de existir o resto do livro.
//
// Verbo do livro: RESPIRAR. O fole tem comprimento L (0 fechado → 1 aberto) e SÓ SOA EM MOVIMENTO.
// Velocidade |dL/dt| = pressão: < 0,12 chia, 0,12–0,32 estável, > 0,32 grita; no fim do curso range e morre.
// Botões bissonoros (abrindo ≠ fechando), dois cinzas (peixe e vela) iguais nos dois sentidos.
// Entradas: mouse (arrastar na faixa), touchpad/roda (rolagem suavizada, corta inércia), celular (faixa do polegar).
// Mini-teste: o mandacaru (flor 1 e 2 = nota longa abrindo e firme; flor 3 = frase maior que o ar, vira no peixe).
// O carimbo EXU · PE nasce no céu quando o fole passa de ~85% ainda soando (pista do enigma 1912).
// ============================================================================
import './story4_fole.css';

const NOTE = {
  G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46,
  G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5, D6: 1174.66,
};

// tecla, ícone, nota FECHANDO, nota ABRINDO, cinza (gêmeo)
const BUTTONS = [
  { key: 'a', icon: 'sol', close: 'G4', open: 'A4' },
  { key: 's', icon: 'lua', close: 'B4', open: 'C5' },
  { key: 'd', icon: 'bode', close: 'D5', open: 'E5' },
  { key: 'j', icon: 'peixe', close: 'D5', open: 'D5', twin: true },
  { key: 'f', icon: 'mandacaru', close: 'G5', open: 'F5' },
  { key: 'g', icon: 'chapeu', close: 'B5', open: 'A5' },
  { key: 'h', icon: 'estrela', close: 'D6', open: 'C6' },
  { key: 'k', icon: 'vela', close: 'A4', open: 'A4', twin: true },
];

// ícones "carimbados" (SVG preto chapado)
const ICONS = {
  sol: '<circle cx="20" cy="20" r="8"/><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4 4M28 28l4 4M32 8l-4 4M12 28l-4 4"/></g>',
  lua: '<path d="M26 6a14 14 0 1 0 8 22A11 11 0 0 1 26 6z"/>',
  bode: '<path d="M10 8c2 6 5 8 8 9-3 1-6 4-6 9 0 6 4 10 8 10s8-4 8-10c0-5-3-8-6-9 3-1 6-3 8-9-4 3-7 4-10 4S14 11 10 8z"/><path d="M17 34l3 4 3-4z"/>',
  peixe: '<path d="M4 20c6-8 16-10 24-4l8-6v20l-8-6C20 30 10 28 4 20z"/><circle cx="12" cy="18" r="2" fill="#e8dcc0"/>',
  mandacaru: '<path d="M17 38V8c0-3 6-3 6 0v30zM9 26v-9c0-3 5-3 5 0v5h3v6H11c-1 0-2-1-2-2zM31 22v-8c0-3-5-3-5 0v4h-3v6h6c1 0 2-1 2-2z"/>',
  chapeu: '<path d="M4 26c8 4 24 4 32 0-3-2-6-3-8-3 0-7-4-13-8-13s-8 6-8 13c-2 0-5 1-8 3z"/><path d="M14 22l6-6 6 6-6 2z" fill="#e8dcc0"/>',
  estrela: '<path d="M20 4l4 11h12l-10 7 4 12-10-7-10 7 4-12-10-7h12z"/>',
  vela: '<rect x="15" y="16" width="10" height="20" rx="2"/><path d="M20 4c4 5 4 8 0 10-4-2-4-5 0-10z"/>',
};

const KEYS_OF = Object.fromEntries(BUTTONS.map((b, i) => [b.key, i]));

export function runFolePrototype({ app, setOperatorRemark, onExit }) {
  document.body.className = 'story-mode-fole';
  document.title = 'naoclique // livro IV (protótipo)';
  if (!document.getElementById('fole-font')) {
    const lk = document.createElement('link');
    lk.id = 'fole-font';
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=IM+Fell+DW+Pica:ital@0;1&display=swap';
    document.head.appendChild(lk);
  }

  let alive = true;

  // ------------------------------------------------------------------ ÁUDIO
  let ctx = null;
  let master = null;
  let reedBus = null;
  let breath = null; // chiado de fole fraco
  const voices = new Map(); // idx -> { oscA, oscB, g, note }
  function audio() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    // timbre de palheta: passa-baixa + pico em ~1,2 kHz
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    lp.Q.value = 0.7;
    const peak = ctx.createBiquadFilter();
    peak.type = 'peaking';
    peak.frequency.value = 1200;
    peak.Q.value = 1.1;
    peak.gain.value = 7;
    reedBus = ctx.createGain();
    reedBus.gain.value = 0;
    reedBus.connect(lp);
    lp.connect(peak);
    peak.connect(master);
    // chiado de ar (ruído filtrado), sobe quando a pressão é fraca
    const len = ctx.sampleRate * 2;
    const nb = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = nb.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource();
    ns.buffer = nb;
    ns.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 0.6;
    breath = ctx.createGain();
    breath.gain.value = 0;
    ns.connect(bp);
    bp.connect(breath);
    breath.connect(master);
    ns.start();
    return ctx;
  }

  function startVoice(idx, dirOpen) {
    const c = audio();
    if (!c || voices.has(idx)) return;
    const b = BUTTONS[idx];
    const f = NOTE[dirOpen ? b.open : b.close];
    const g = c.createGain();
    g.gain.value = 0.0001;
    const mk = (cents) => {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = cents; // "musette": duas palhetas levemente desafinadas
      o.connect(g);
      o.start();
      return o;
    };
    const oscA = mk(-6);
    const oscB = mk(6);
    g.connect(reedBus);
    // ataque curto de palheta
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.22, c.currentTime + 0.025);
    g.gain.exponentialRampToValueAtTime(0.16, c.currentTime + 0.09);
    voices.set(idx, { oscA, oscB, g, dirOpen });
  }
  function retuneVoice(idx, dirOpen) {
    const v = voices.get(idx);
    if (!v || v.dirOpen === dirOpen) return;
    const f = NOTE[dirOpen ? BUTTONS[idx].open : BUTTONS[idx].close];
    v.oscA.frequency.setTargetAtTime(f, ctx.currentTime, 0.008);
    v.oscB.frequency.setTargetAtTime(f, ctx.currentTime, 0.008);
    v.dirOpen = dirOpen;
  }
  function stopVoice(idx) {
    const v = voices.get(idx);
    if (!v) return;
    voices.delete(idx);
    const t = ctx.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setTargetAtTime(0.0001, t, 0.03);
    v.oscA.stop(t + 0.2);
    v.oscB.stop(t + 0.2);
  }

  function woodToc(vol = 0.5) {
    const c = audio();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(520, t);
    o.frequency.exponentialRampToValueAtTime(180, t + 0.06);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.1);
  }
  function creak() {
    const c = audio();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(70, t);
    o.frequency.linearRampToValueAtTime(48, t + 0.25);
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.3);
  }

  // ---- zabumba + triângulo no baião (opcional) ----
  let groove = null;
  function startGroove(bpm = 90) {
    const c = audio();
    if (!c || groove) return;
    const step = 60 / bpm / 4; // semicolcheia
    let next = c.currentTime + 0.1;
    let i = 0;
    const kick = (t, accent) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(accent ? 120 : 95, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
      g.gain.setValueAtTime(accent ? 0.55 : 0.4, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 0.26);
    };
    const tri = (t, open) => {
      [3200, 5300].forEach((f, k) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(k ? 0.012 : 0.03, t);
        g.gain.exponentialRampToValueAtTime(0.0005, t + (open ? 0.35 : 0.06));
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + 0.4);
      });
    };
    const bass = (t, f) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 0.32);
    };
    // compasso 2/4 em 8 semicolcheias: zabumba "TUM . . tum TUM . . ." + baixo sol/ré
    const tick = () => {
      if (!alive || !groove) return;
      while (next < c.currentTime + 0.25) {
        const s = i % 8;
        if (s === 0) { kick(next, true); bass(next, 98); }
        if (s === 3) kick(next, false);
        if (s === 4) { kick(next, true); bass(next, 146.83); }
        tri(next, s === 2 || s === 6);
        next += step;
        i += 1;
      }
      groove.t = setTimeout(tick, 60);
    };
    groove = { t: null };
    tick();
  }
  function stopGroove() {
    if (groove?.t) clearTimeout(groove.t);
    groove = null;
  }

  // ------------------------------------------------------------------ TELA
  const btnHtml = BUTTONS.map(
    (b, i) => `
      <button type="button" class="fl-key ${b.twin ? 'twin' : ''}" data-k="${i}" aria-label="${b.icon}">
        <svg viewBox="0 0 40 40" fill="currentColor">${ICONS[b.icon]}</svg>
        <span class="fl-key-letter">${b.key.toUpperCase()}</span>
      </button>`
  ).join('');

  app.innerHTML = `
    <div class="fl-shell">
      <div class="operator-feed story-main-log">
        <span class="operator-tag">log</span>
        <span id="operator-msg"></span>
      </div>
      <div class="fl-top">
        <button type="button" class="story-back-btn" id="fl-back">← Sair do protótipo</button>
        <div class="fl-title">A Peleja do Fole · <em>protótipo do fole</em></div>
        <div class="fl-opts">
          <button type="button" class="fl-opt" id="fl-groove">🥁 zabumba: desligada</button>
          <button type="button" class="fl-opt" id="fl-easy">fole automático: não</button>
        </div>
      </div>

      <div class="fl-stage">
        <div class="fl-folheto" id="fl-folheto">
          <svg class="fl-scene" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid meet">
            <defs>
              <filter id="fl-ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>
            </defs>
            <g filter="url(#fl-ink)">
              <!-- sol vermelho (carimbo desalinhado) -->
              <circle cx="62" cy="48" r="17" fill="#b3261e" transform="translate(2 -1)"/>
              <circle cx="60" cy="49" r="17" fill="none" stroke="#1a1612" stroke-width="2.5"/>
              <g stroke="#1a1612" stroke-width="2.5" stroke-linecap="round">
                <path d="M60 22v-8M60 76v8M33 49h-8M87 49h8M41 30l-6-6M79 68l6 6M79 30l6-6M41 68l-6 6"/>
              </g>
              <!-- chão rachado -->
              <path d="M0 150 Q80 140 150 148 T300 146 V200 H0Z" fill="#1a1612"/>
              <g stroke="#e8dcc0" stroke-width="1.4" fill="none">
                <path d="M20 165 l18 8 12-6 20 10M90 160 l14 12 18-4M150 170 l20-6 14 10 16-4M220 158 l12 14 22-6M260 175 l20-8"/>
                <path d="M10 185 h40 M70 190 h50 M150 188 h60 M235 192 h50"/>
              </g>
              <!-- mandacaru -->
              <g id="fl-cactus" transform="translate(205 70)">
                <path d="M18 80 V10 c0-8 14-8 14 0 V80Z" fill="#1a1612"/>
                <path d="M18 52 H8 c-4 0-6-2-6-6 V26 c0-7 10-7 10 0 V42 h6Z" fill="#1a1612"/>
                <path d="M32 44 h9 c4 0 6-2 6-6 V22 c0-7-10-7-10 0 V34 h-5Z" fill="#1a1612"/>
                <g stroke="#e8dcc0" stroke-width="0.9"><path d="M25 14 V78 M6 30 V46 M42 26 V38"/></g>
                <g class="fl-flower" id="fl-flower-0" transform="translate(25 6)"></g>
                <g class="fl-flower" id="fl-flower-1" transform="translate(7 24)"></g>
                <g class="fl-flower" id="fl-flower-2" transform="translate(42 20)"></g>
              </g>
              <!-- bode na porteira -->
              <g transform="translate(110 118)" fill="#1a1612">
                <path d="M0 22 h44 v-3 H0Z M4 0 v30 M40 0 v30" stroke="#1a1612" stroke-width="3"/>
                <path d="M54 14 c6-4 18-4 22 2 l6-8 2 10 -4 6 c0 6-4 10-10 10 h-14 c-6 0-8-4-8-8Z"/>
                <path d="M58 30 v12 M66 30 v12 M74 30 v12 M80 26 v14" stroke="#1a1612" stroke-width="3"/>
              </g>
            </g>
            <!-- carimbo EXU · PE: nasce no céu quando o fole está quase todo aberto e soando -->
            <g id="fl-stamp" class="fl-stamp" transform="translate(150 40) rotate(-4)">
              <rect class="fl-stamp-edge" x="-46" y="-15" width="92" height="30" rx="2" fill="none" stroke="#b3261e" stroke-width="3"/>
              <text class="fl-stamp-txt" x="0" y="7" text-anchor="middle" fill="#b3261e">EXU · PE</text>
            </g>
          </svg>
          <div class="fl-meter" id="fl-meter"></div>
        </div>
      </div>

      <div class="fl-bottom">
        <div class="fl-firmino">
          <span class="fl-firmino-tag">seu firmino</span>
          <span id="fl-firmino-msg"></span>
        </div>
        <div class="fl-sanfona">
          <div class="fl-bellows-wrap" id="fl-strip" title="Segure e arraste (ou role dois dedos no touchpad)">
            <div class="fl-box fl-box-l"></div>
            <svg class="fl-bellows" id="fl-bellows" preserveAspectRatio="none" viewBox="0 0 100 40"></svg>
            <div class="fl-box fl-box-r"></div>
            <div class="fl-strip-hint" id="fl-strip-hint">segure aqui e arraste →</div>
          </div>
          <div class="fl-keys" id="fl-keys">${btnHtml}</div>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => document.getElementById(id);
  let firminoSeq = 0;
  async function firmino(text) {
    const my = ++firminoSeq;
    const el = $('fl-firmino-msg');
    if (!el) return;
    el.textContent = '';
    for (const ch of text) {
      if (!alive || my !== firminoSeq) return;
      el.textContent += ch;
      await new Promise((r) => setTimeout(r, 18));
    }
  }

  // ------------------------------------------------------------------ ESTADO DO FOLE
  let L = 0.15; // comprimento do fole
  let v = 0; // velocidade (L/s), + abrindo
  let easy = false;
  let easyDir = 1;
  const held = new Set(); // botões apertados
  let lastDirOpen = true;
  let wasEnd = false;

  // mouse / dedo direto na faixa: posição vira L
  let dragging = null; // { pointerId, axis: 'x'|'y' }
  let dragL = null;
  // touchpad / roda: rolagem vira velocidade (suavizada, sem inércia)
  let wheelAcc = 0;
  let lastWheelAt = 0;
  let wheelPrev = [];
  let inertia = false;

  const strip = $('fl-strip');
  const isPortrait = () => window.matchMedia('(max-width: 640px)').matches;

  strip.addEventListener('pointerdown', (e) => {
    audio();
    if (easy) return;
    dragging = { pointerId: e.pointerId };
    try { strip.setPointerCapture(e.pointerId); } catch {}
    $('fl-strip-hint')?.classList.add('gone');
    const p = pointerL(e);
    // não "pula": o fole continua de onde está, a mão só passa a mandar a partir daqui
    dragging.offset = L - p;
    dragL = L;
  });
  strip.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== dragging.pointerId) return;
    dragL = Math.max(0, Math.min(1, pointerL(e) + dragging.offset));
  });
  const endDrag = (e) => {
    if (!dragging || (e && e.pointerId !== dragging.pointerId)) return;
    dragging = null;
    dragL = null;
  };
  strip.addEventListener('pointerup', endDrag);
  strip.addEventListener('pointercancel', endDrag);

  function pointerL(e) {
    const r = strip.getBoundingClientRect();
    if (isPortrait()) return 1 - (e.clientY - r.top) / r.height; // polegar: subir abre
    return (e.clientX - r.left) / r.width; // mouse: direita abre
  }

  const onWheel = (e) => {
    if (easy) return;
    e.preventDefault();
    audio();
    $('fl-strip-hint')?.classList.add('gone');
    let dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    const now = performance.now();
    // inércia do touchpad: depois de pausa, eventos caindo em sequência sem reverter = ignora
    const gap = now - lastWheelAt;
    if (gap > 120) {
      wheelPrev = [];
      inertia = false;
    }
    const prev = wheelPrev[wheelPrev.length - 1];
    if (prev !== undefined && Math.sign(prev) === Math.sign(dy) && Math.abs(dy) < Math.abs(prev) * 0.9) {
      wheelPrev.push(dy);
      if (wheelPrev.length >= 3) inertia = true;
    } else {
      wheelPrev = [dy];
      inertia = false;
    }
    lastWheelAt = now;
    if (inertia) return;
    wheelAcc += dy; // rolar pra baixo abre
  };
  // a rolagem vale na tela toda do protótipo (não precisa mirar na faixa)
  app.addEventListener('wheel', onWheel, { passive: false });

  // teclado
  const onKeyDown = (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' && easy) {
      e.preventDefault();
      easyDir *= -1;
      return;
    }
    if (!(k in KEYS_OF)) return;
    e.preventDefault();
    audio();
    held.add(KEYS_OF[k]);
  };
  const onKeyUp = (e) => {
    const k = e.key.toLowerCase();
    if (!(k in KEYS_OF)) return;
    held.delete(KEYS_OF[k]);
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // botões na tela (clique ou dedo, vários ao mesmo tempo)
  const keyPointers = new Map();
  $('fl-keys').addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.fl-key');
    if (!btn) return;
    e.preventDefault();
    audio();
    const idx = Number(btn.dataset.k);
    keyPointers.set(e.pointerId, idx);
    held.add(idx);
    try { btn.setPointerCapture(e.pointerId); } catch {}
  });
  const releaseKeyPointer = (e) => {
    const idx = keyPointers.get(e.pointerId);
    if (idx === undefined) return;
    keyPointers.delete(e.pointerId);
    if (![...keyPointers.values()].includes(idx)) held.delete(idx);
  };
  $('fl-keys').addEventListener('pointerup', releaseKeyPointer);
  $('fl-keys').addEventListener('pointercancel', releaseKeyPointer);

  $('fl-groove').addEventListener('click', (e) => {
    if (groove) {
      stopGroove();
      e.target.textContent = '🥁 zabumba: desligada';
    } else {
      startGroove(90);
      e.target.textContent = '🥁 zabumba: ligada (90 bpm)';
    }
  });
  $('fl-easy').addEventListener('click', (e) => {
    easy = !easy;
    e.target.textContent = easy ? 'fole automático: sim (espaço vira)' : 'fole automático: não';
    firmino(easy ? 'o fole anda sozinho agora. tu só aperta os botões e vira no espaço.' : 'agora o fole é contigo de novo.');
  });
  $('fl-back').addEventListener('click', () => {
    dispose();
    onExit?.();
  });

  // ------------------------------------------------------------------ MANDACARU (mini-teste)
  // flor 0 e 1: nota longa ABRINDO, firme, por 3s. flor 2: 6s sem parar e forte (precisa virar no peixe J).
  let flowers = 0;
  let hold = 0; // segundos acumulados da tentativa atual
  function drawFlower(i, stage) {
    const g = $(`fl-flower-${i}`);
    if (!g) return;
    g.innerHTML =
      stage === 0
        ? ''
        : stage === 1
          ? '<circle r="3.2" fill="#e8dcc0" stroke="#1a1612" stroke-width="1.2"/>'
          : '<g class="fl-bloom"><g fill="#e8dcc0" stroke="#1a1612" stroke-width="1"><ellipse rx="3" ry="7" transform="rotate(0)"/><ellipse rx="3" ry="7" transform="rotate(45)"/><ellipse rx="3" ry="7" transform="rotate(90)"/><ellipse rx="3" ry="7" transform="rotate(135)"/></g><circle r="2.4" fill="#b3261e"/></g>';
  }
  [0, 1, 2].forEach((i) => drawFlower(i, 1));

  const FLOWER_LINES = [
    'abre o fole devagar e firme, menino, com um botão só apertado. três segundos sem tremer que a flor abre.',
    'outra igual. firme, abrindo, sem tremer.',
    'essa é comprida: seis segundos tocando forte, sem parar. o ar não dá... quem não tem fôlego vira o fole no meio da palavra. no peixe cinza.',
  ];

  function updateFlowers(dt, sounding, speed, dirOpen, reversed) {
    if (flowers >= 3) return;
    const meter = $('fl-meter');
    if (flowers < 2) {
      const ok = sounding && dirOpen && speed >= 0.12 && speed <= 0.32 && held.size === 1;
      if (ok) hold += dt;
      else if (hold > 0 && (sounding ? speed > 0.32 || !dirOpen : true)) hold = Math.max(0, hold - dt * 3);
      if (meter) meter.style.setProperty('--p', Math.min(1, hold / 3));
      if (hold >= 3) {
        hold = 0;
        drawFlower(flowers, 2);
        woodToc(0.35);
        flowers += 1;
        firmino(FLOWER_LINES[flowers]);
      }
      return;
    }
    // flor 3: tocar sem parar, forte (≥ 0,2), por 6s; virar só pode com o peixe (J, gêmeo) apertado
    // a virada acontece num instante em que o fole tá devagar: checa sempre, não só quando tá forte
    if (reversed && hold > 0.4 && !held.has(KEYS_OF.j)) {
      hold = 0;
      firmino('quebrou a frase, menino. virou o fole num botão que muda de voz. vira no peixe.');
    }
    if (sounding && speed >= 0.2) {
      hold += dt;
    } else if (hold > 0) {
      hold = Math.max(0, hold - dt * 2.5);
    }
    if (meter) meter.style.setProperty('--p', Math.min(1, hold / 6));
    if (hold >= 6) {
      drawFlower(2, 2);
      woodToc(0.45);
      flowers = 3;
      if (meter) meter.style.setProperty('--p', 0);
      firmino('três flores. pronto: tem ponte pra atravessar o riacho seco. ...e tu ainda nem sabe de quem é essa sanfona.');
    }
  }

  // ------------------------------------------------------------------ CARIMBO EXU · PE
  let stampLevel = 0;
  let stampHit = false;
  function updateStamp(dt, sounding) {
    const target = sounding && L > 0.85 ? Math.min(1, (L - 0.85) / 0.11) : 0;
    stampLevel += (target - stampLevel) * Math.min(1, dt * (target > stampLevel ? 7 : 1.6));
    const st = $('fl-stamp');
    if (!st) return;
    st.style.setProperty('--lv', stampLevel.toFixed(3));
    if (stampLevel > 0.93 && !stampHit) {
      stampHit = true;
      woodToc(0.6);
      const f = $('fl-folheto');
      f?.classList.remove('fl-thud');
      void f?.offsetWidth;
      f?.classList.add('fl-thud');
    }
    if (stampLevel < 0.3) stampHit = false;
  }

  // ------------------------------------------------------------------ DESENHO DO FOLE
  function drawBellows(speed, dirOpen, sounding) {
    const svg = $('fl-bellows');
    if (!svg) return;
    const folds = 9;
    const vert = isPortrait(); // celular de pé: o fole estica pra cima
    const len = 100 * (0.18 + 0.82 * L);
    const s0 = (100 - len) / 2;
    const step = len / folds;
    // eixo "a" = comprimento do fole, eixo "b" = largura (dobras em zigue-zague)
    const P = (a, b) => (vert ? `${b},${(100 - a).toFixed(2)}` : `${a.toFixed(2)},${b}`);
    let pts = '';
    for (let i = 0; i <= folds; i++) pts += P(s0 + i * step, i % 2 ? 2 : 6) + ' ';
    for (let i = folds; i >= 0; i--) pts += P(s0 + i * step, i % 2 ? 38 : 34) + ' ';
    const lines = Array.from({ length: folds + 1 }, (_, i) => {
      const [x1, y1] = P(s0 + i * step, i % 2 ? 2 : 6).split(',');
      const [x2, y2] = P(s0 + i * step, i % 2 ? 38 : 34).split(',');
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
    }).join('');
    svg.setAttribute('viewBox', vert ? '0 0 40 100' : '0 0 100 40');
    const band = vert
      ? `<rect x="17" y="${(100 - s0 - len).toFixed(2)}" width="6" height="${len.toFixed(2)}" fill="#b3261e" opacity="0.85"/>`
      : `<rect x="${s0.toFixed(2)}" y="17" width="${len.toFixed(2)}" height="6" fill="#b3261e" opacity="0.85"/>`;
    svg.innerHTML = `
      <polygon points="${pts}" fill="#e8dcc0" stroke="#1a1612" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
      <g stroke="#1a1612" stroke-width="1" vector-effect="non-scaling-stroke">${lines}</g>
      ${band}`;
    strip.style.setProperty('--L', L.toFixed(3));
    strip.classList.toggle('sounding', sounding);
    strip.classList.toggle('weak', sounding && speed < 0.12);
    strip.classList.toggle('loud', sounding && speed > 0.32);
    strip.classList.toggle('closing', !dirOpen);
  }

  // ------------------------------------------------------------------ LOOP
  let last = performance.now();
  let prevDirOpen = true;
  function frame(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt, now);
    // aba escondida: rAF para; segue num passo mais lento em vez de congelar
    if (document.hidden) setTimeout(() => frame(performance.now()), 50);
    else requestAnimationFrame(frame);
  }

  // um passo da física + som + desenho (separado do relógio pra dar pra simular no DEV)
  function step(dt, now) {

    // 1) de onde vem o movimento
    let targetV = 0;
    if (easy) {
      targetV = 0.22 * easyDir;
      if ((L >= 1 && easyDir > 0) || (L <= 0 && easyDir < 0)) easyDir *= -1;
    } else if (dragging && dragL !== null) {
      targetV = (dragL - L) / Math.max(dt, 0.008);
    } else if (now - lastWheelAt < 80) {
      targetV = (wheelAcc * 0.0012) / Math.max(dt, 0.008);
      wheelAcc = 0;
    } else {
      wheelAcc = 0;
    }
    // passa-baixa (≈60ms) — mão e roda viram um fole liso
    const a = 1 - Math.exp(-dt / 0.06);
    v += (targetV - v) * a;
    if (!dragging && !easy && now - lastWheelAt >= 80) v *= Math.exp(-dt / 0.03);
    if (dragging && dragL !== null) L = dragL;
    else L = Math.max(0, Math.min(1, L + v * dt));

    const speed = Math.abs(v);
    const dirOpen = v > 0.004 ? true : v < -0.004 ? false : lastDirOpen;
    const atEnd = (L >= 0.999 && v > 0) || (L <= 0.001 && v < 0);
    const moving = speed > 0.03 && !atEnd;
    if (atEnd && !wasEnd && speed > 0.05) creak();
    wasEnd = atEnd;
    const reversed = moving && dirOpen !== prevDirOpen;
    if (moving) prevDirOpen = dirOpen;
    lastDirOpen = dirOpen;

    // 2) som: só com fole em movimento e botão apertado
    const sounding = moving && held.size > 0;
    if (ctx) {
      const t = ctx.currentTime;
      // pressão → volume: fraco chia, estável canta, forte grita
      let gain = 0;
      if (sounding) gain = speed < 0.12 ? 0.18 + speed * 2 : speed <= 0.32 ? 0.55 + (speed - 0.12) * 1.5 : Math.min(1.05, 0.85 + (speed - 0.32));
      reedBus.gain.setTargetAtTime(gain, t, 0.025);
      breath.gain.setTargetAtTime(moving ? (speed < 0.12 ? 0.05 : 0.012) : 0, t, 0.04);
      // vozes por botão
      for (let i = 0; i < BUTTONS.length; i++) {
        if (held.has(i) && sounding) {
          if (!voices.has(i)) startVoice(i, dirOpen);
          else retuneVoice(i, dirOpen);
        } else if (voices.has(i)) {
          stopVoice(i);
        }
      }
    }
    document.querySelectorAll('.fl-key').forEach((k, i) => {
      k.classList.toggle('down', held.has(i));
      k.classList.toggle('sing', held.has(i) && sounding);
    });

    drawBellows(speed, dirOpen, sounding);
    updateFlowers(dt, sounding, speed, dirOpen, reversed);
    updateStamp(dt, sounding);
  }
  // saiu da janela com tecla apertada: solta tudo (nada de nota presa tocando)
  const onBlur = () => {
    held.clear();
    keyPointers.clear();
    dragging = null;
    dragL = null;
  };
  window.addEventListener('blur', onBlur);

  function dispose() {
    alive = false;
    stopGroove();
    for (const k of [...voices.keys()]) stopVoice(k);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    try { ctx?.close(); } catch {}
  }

  requestAnimationFrame(frame);
  firmino(
    isPortrait()
      ? 'segura um botão da direita e passa o polegar na faixa da esquerda: subir abre, descer fecha. sem mexer o fole não sai som.'
      : 'segura uma tecla (A S D F...) e arrasta o fole com o mouse, ou rola dois dedos no touchpad. sem mexer o fole, sanfona não canta.'
  );
  setTimeout(() => {
    if (alive) firmino(FLOWER_LINES[0]);
  }, 9000);

  if (import.meta.env.DEV) {
    window.__fole = {
      get L() { return L; },
      get v() { return v; },
      held,
      get flowers() { return flowers; },
      get stamp() { return stampLevel; },
      // roda N segundos de física de uma vez (teste sem depender da aba visível)
      sim(sec, { keys = [], easyMode = null } = {}) {
        if (easyMode !== null) easy = easyMode;
        held.clear();
        keys.forEach((k) => held.add(KEYS_OF[k]));
        let t = performance.now();
        for (let i = 0; i < Math.round(sec * 60); i++) {
          t += 1000 / 60;
          step(1 / 60, t);
        }
        held.clear();
        return { L: +L.toFixed(2), flowers, stamp: +stampLevel.toFixed(2) };
      },
    };
  }
  return { dispose };
}
