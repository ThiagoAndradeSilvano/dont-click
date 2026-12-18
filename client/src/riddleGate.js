// ============================================================================
// OS DISQUETES DE MEMÓRIA & A TELA PRETA (cliente)
// - Entre 20 e 30 minutos aleatórios de jogo ativo (contados no servidor, só após o Despertar),
//   um disquete preto aparece preso na tela como um bug: treme de leve e sofre pequenos glitches.
// - O jogo NÃO muda sozinho para a tela preta: o jogador continua jogando normalmente até decidir
//   CLICAR no disquete — como se puxasse uma memória presa dele — entrando então na Tela Preta.
// - Enquanto a Tela Preta está aberta, o teclado e o som do jogo por baixo ficam congelados; ao
//   acertar o enigma, a tela fecha como TV antiga e o jogador volta exatamente para onde estava.
// ============================================================================
import './riddleGate.css';
import { openHintModal } from './hintWidget.js';

// --- som + loops de animação: guarda AudioContexts e pausa requestAnimationFrame dos livros/minijogos
// enquanto a Tela Preta estiver aberta, para o jogador poder clicar no disquete até no meio de um conto de ação!
const CONTEXTS = new Set();
let gateAudioFrozen = false;
const NativeAC = window.AudioContext || window.webkitAudioContext;
if (NativeAC && !NativeAC.__rgTracked) {
  class TrackedAC extends NativeAC {
    constructor(...args) {
      super(...args);
      CONTEXTS.add(this);
      if (gateAudioFrozen) {
        try { NativeAC.prototype.suspend.call(this); } catch {}
      }
    }
    resume() {
      if (gateAudioFrozen) return Promise.resolve();
      return NativeAC.prototype.resume.call(this);
    }
  }
  TrackedAC.__rgTracked = true;
  if (window.AudioContext) window.AudioContext = TrackedAC;
  if (window.webkitAudioContext) window.webkitAudioContext = TrackedAC;
}

const NativeRAF = window.requestAnimationFrame?.bind(window);
const NativeCAF = window.cancelAnimationFrame?.bind(window);
let rafFrozen = false;
let pausedRafSeq = 9000000;
const PAUSED_RAFS = new Map();
if (NativeRAF && !window.__rgRafTracked) {
  window.__rgRafTracked = true;
  window.requestAnimationFrame = (cb) => {
    if (!rafFrozen) return NativeRAF(cb);
    const fakeId = ++pausedRafSeq;
    PAUSED_RAFS.set(fakeId, cb);
    return fakeId;
  };
  window.cancelAnimationFrame = (id) => {
    if (PAUSED_RAFS.delete(id)) return;
    NativeCAF?.(id);
  };
}

// ---------------------------------------------------------------- trilha ambiente exclusiva da Tela Preta
// Piano de feltro abafado + violino/corda solo distante em Lá menor (~32s por volta, bem baixa e calma).
// Usa `NativeAC` direto pra NÃO entrar em `CONTEXTS` (continua tocando enquanto o resto do jogo está congelado)
// e faz auto-ducking automático quando o jogador dá play num <audio> de enigma (#05, #07, #09).
let bgMusic = null;
const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

function startBlackMusic(root) {
  stopBlackMusic(0.15);
  if (!NativeAC) return;
  let ctx;
  try { ctx = new NativeAC(); } catch { return; }

  const master = ctx.createGain();
  const BASE_VOL = 0.13;
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.linearRampToValueAtTime(BASE_VOL, ctx.currentTime + 2.8);
  master.connect(ctx.destination);

  // Reverb escuro e longo de sala vazia (3.4s, filtrado em 2100 Hz)
  const irLen = Math.floor(ctx.sampleRate * 3.4);
  const irBuf = ctx.createBuffer(2, irLen, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = irBuf.getChannelData(ch);
    for (let i = 0; i < irLen; i++) {
      const env = Math.pow(1 - i / irLen, 2.6);
      d[i] = (Math.random() * 2 - 1) * env * 0.55;
    }
  }
  const reverb = ctx.createConvolver();
  reverb.buffer = irBuf;
  const revFilter = ctx.createBiquadFilter();
  revFilter.type = 'lowpass';
  revFilter.frequency.value = 1950;
  const wet = ctx.createGain();
  wet.gain.value = 0.62;
  const dry = ctx.createGain();
  dry.gain.value = 0.58;
  dry.connect(master);
  reverb.connect(revFilter);
  revFilter.connect(wet);
  wet.connect(master);

  // Nota de piano de feltro (ataque macio, harmônicos quentes e pedal sustain longo)
  const playFeltPiano = (midi, atOffset, dur = 4.2, vel = 0.09) => {
    const t0 = ctx.currentTime + atOffset;
    const f = midiHz(midi);

    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(f, t0);
    o2.frequency.setValueAtTime(f * 2, t0);
    o2.detune.setValueAtTime(2.5, t0);

    const g2 = ctx.createGain();
    g2.gain.value = 0.16;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(1500, f * 3.6), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(260, f * 1.35), t0 + dur * 0.75);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + 0.032);
    env.gain.exponentialRampToValueAtTime(vel * 0.42, t0 + 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    o1.connect(lp);
    o2.connect(g2);
    g2.connect(lp);
    lp.connect(env);
    env.connect(dry);
    env.connect(reverb);

    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + dur + 0.06);
    o2.stop(t0 + dur + 0.06);
  };

  // Violino / corda solo íntima com ataque lento de arco e vibrato suave
  const playViolin = (midi, atOffset, dur = 5.4, vel = 0.046) => {
    const t0 = ctx.currentTime + atOffset;
    const f = midiHz(midi);

    const s1 = ctx.createOscillator();
    const s2 = ctx.createOscillator();
    s1.type = 'sawtooth';
    s2.type = 'sawtooth';
    s1.frequency.setValueAtTime(f, t0);
    s2.frequency.setValueAtTime(f, t0);
    s1.detune.setValueAtTime(-5, t0);
    s2.detune.setValueAtTime(5, t0);

    // Vibrato natural do dedo na corda (entra gradualmente após o início da arcada)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(4.6, t0);
    lfoGain.gain.setValueAtTime(0.01, t0);
    lfoGain.gain.linearRampToValueAtTime(6.5, t0 + Math.min(1.4, dur * 0.4));
    lfo.connect(lfoGain);
    lfoGain.connect(s1.detune);
    lfoGain.connect(s2.detune);

    const bodyRes = ctx.createBiquadFilter();
    bodyRes.type = 'peaking';
    bodyRes.frequency.value = 460;
    bodyRes.Q.value = 1.4;
    bodyRes.gain.value = 3.5;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620, t0);
    lp.frequency.linearRampToValueAtTime(1080, t0 + dur * 0.45);
    lp.frequency.linearRampToValueAtTime(580, t0 + dur);

    const env = ctx.createGain();
    const atk = Math.min(1.45, dur * 0.34);
    const rel = Math.min(1.7, dur * 0.36);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + atk);
    env.gain.setValueAtTime(vel * 0.92, t0 + Math.max(atk, dur - rel));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    s1.connect(bodyRes);
    s2.connect(bodyRes);
    bodyRes.connect(lp);
    lp.connect(env);
    env.connect(dry);
    env.connect(reverb);

    lfo.start(t0);
    s1.start(t0);
    s2.start(t0);
    lfo.stop(t0 + dur + 0.08);
    s1.stop(t0 + dur + 0.08);
    s2.stop(t0 + dur + 0.08);
  };

  // Ciclo lento de 32s: Am9 -> Fmaj7 -> Dm9 -> E7sus4/E (muito ar e silêncio entre as frases)
  const LOOP_SEC = 32;
  const scheduleBar = () => {
    if (!bgMusic || bgMusic.ctx !== ctx) return;
    // 1. Am9 (0s..8s)
    playFeltPiano(45, 0.0, 6.2, 0.085); // A2
    playFeltPiano(52, 0.9, 5.4, 0.070); // E3
    playFeltPiano(59, 1.8, 4.8, 0.064); // B3
    playFeltPiano(60, 2.9, 4.5, 0.072); // C4
    playFeltPiano(64, 4.4, 4.0, 0.058); // E4
    playViolin(76, 1.4, 3.6, 0.036);    // E5 suave
    playViolin(72, 4.7, 3.3, 0.034);    // C5

    // 2. Fmaj7 (8s..16s)
    playFeltPiano(41, 8.0, 6.2, 0.082); // F2
    playFeltPiano(48, 8.9, 5.2, 0.068); // C3
    playFeltPiano(57, 9.8, 4.8, 0.065); // A3
    playFeltPiano(64, 11.2, 4.4, 0.068); // E4
    playFeltPiano(60, 13.4, 3.4, 0.054); // C4
    playViolin(69, 9.5, 3.5, 0.036);    // A4
    playViolin(71, 12.8, 3.2, 0.031);   // B4

    // 3. Dm9 (16s..24s)
    playFeltPiano(38, 16.0, 6.2, 0.082); // D2
    playFeltPiano(45, 16.9, 5.2, 0.068); // A2
    playFeltPiano(53, 17.8, 4.8, 0.064); // F3
    playFeltPiano(64, 19.1, 4.2, 0.066); // E4
    playFeltPiano(62, 21.0, 3.6, 0.058); // D4
    playViolin(65, 17.4, 3.6, 0.035);    // F4
    playViolin(64, 20.8, 3.2, 0.032);    // E4

    // 4. Esus4 -> E suave + respiro antes de recomeçar (24s..32s)
    playFeltPiano(40, 24.0, 6.4, 0.080); // E2
    playFeltPiano(47, 24.9, 5.4, 0.065); // B2
    playFeltPiano(57, 25.9, 2.8, 0.060); // A3
    playFeltPiano(56, 28.1, 3.8, 0.056); // G#3
    playViolin(69, 25.2, 2.7, 0.032);    // A4
    playViolin(68, 27.8, 3.4, 0.029);    // G#4
  };

  const unlock = () => {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  };
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true }));

  // Auto-ducking: se o enigma tiver um player <audio>, abaixa a música enquanto o jogador escuta a pista
  const setDucked = (ducked) => {
    if (!bgMusic || bgMusic.ctx !== ctx) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.linearRampToValueAtTime(ducked ? 0.008 : BASE_VOL, now + (ducked ? 0.35 : 1.4));
  };
  root?.querySelectorAll('audio.rg-audio').forEach((aud) => {
    aud.addEventListener('play', () => setDucked(true));
    aud.addEventListener('pause', () => setDucked(false));
    aud.addEventListener('ended', () => setDucked(false));
  });

  bgMusic = { ctx, master, timer: null, unlock };
  scheduleBar();
  bgMusic.timer = setInterval(scheduleBar, LOOP_SEC * 1000);
}

function stopBlackMusic(fadeSec = 1.1) {
  if (!bgMusic) return;
  const m = bgMusic;
  bgMusic = null;
  if (m.timer) clearInterval(m.timer);
  ['pointerdown', 'keydown'].forEach((ev) => window.removeEventListener(ev, m.unlock, { capture: true }));
  try {
    const now = m.ctx.currentTime;
    m.master.gain.cancelScheduledValues(now);
    m.master.gain.setValueAtTime(Math.max(0.0001, m.master.gain.value), now);
    m.master.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.08, fadeSec));
    setTimeout(() => { try { m.ctx.close(); } catch {} }, Math.ceil(fadeSec * 1000) + 120);
  } catch {
    try { m.ctx.close(); } catch {}
  }
}

let api = null;
let isSafeFn = () => true;
let state = null; // { serverNow, nextAt, disk, pending, ... }
let offset = 0; // relógio do servidor - relógio daqui
let timer = 0;
let open = false;
let frozen = null;
let diskEl = null;
let diskGlitchTimer = 0;
let diskWatchTimer = 0;
let enteringDisk = false;

const serverNow = () => Date.now() + offset;

// Efeito sonoro curto de falha magnética / leitura de disquete corrompido (via NativeAC, volume bem sutil)
function playDiskSfx(kind = 'spawn') {
  if (!NativeAC) return;
  let ctx;
  try { ctx = new NativeAC(); } catch { return; }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  const now = ctx.currentTime;
  const dur = kind === 'dive' ? 0.34 : kind === 'tick' ? 0.035 : 0.12;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / ctx.sampleRate;
    const step = (i >> (kind === 'dive' ? 5 : 4)) & 1 ? 1 : -1;
    ch[i] = ((Math.random() * 2 - 1) * 0.65 + step * 0.35) * Math.exp(-t * (kind === 'dive' ? 8 : 26));
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(kind === 'dive' ? 1350 : 2200, now);
  if (kind === 'dive') bp.frequency.exponentialRampToValueAtTime(240, now + dur);
  bp.Q.value = kind === 'tick' ? 4.5 : 2.2;

  const g = ctx.createGain();
  g.gain.value = kind === 'dive' ? 0.11 : kind === 'tick' ? 0.022 : 0.055;

  src.connect(bp);
  bp.connect(g);
  g.connect(ctx.destination);
  src.start(now);
  setTimeout(() => { try { ctx.close(); } catch {} }, Math.ceil(dur * 1000) + 120);
}

export function initRiddleGate({ apiPost, riddle, isSafe }) {
  api = apiPost;
  if (isSafe) isSafeFn = isSafe;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !open) schedule();
  });
  syncRiddleGate(riddle, { initial: true });
}

export function syncRiddleGate(riddle, { initial = false } = {}) {
  if (!riddle) return;
  setState(riddle);
  if (state?.pending) {
    removeDisk();
    if (!open) {
      if (initial) setTimeout(() => showBlack(state.pending), 450);
      else showBlack(state.pending);
    }
    return;
  }
  if (open) {
    // Limpo via DEV
    stopFx();
    document.querySelector('.rg-root')?.remove();
    open = false;
    unfreeze();
  }
  if (state?.disk) {
    showDisk(state.disk, { silent: initial });
  } else {
    removeDisk();
    schedule();
  }
}

function setState(r) {
  if (!r) return;
  state = r;
  if (r.serverNow) offset = r.serverNow - Date.now();
}

function schedule() {
  clearTimeout(timer);
  if (open || state?.disk || !state?.nextAt) return;
  const ms = state.nextAt - serverNow();
  timer = setTimeout(tryTrigger, Math.min(2 ** 31 - 1, Math.max(600, ms)));
}

async function tryTrigger() {
  if (open || state?.disk) return;
  if (!isSafeFn()) { timer = setTimeout(tryTrigger, 4000); return; }
  const r = await api?.('/api/riddle/trigger');
  if (!r) { timer = setTimeout(tryTrigger, 15000); return; }
  setState(r.riddle);
  if (r.riddle?.pending) {
    removeDisk();
    showBlack(r.riddle.pending);
  } else if (r.riddle?.disk) {
    showDisk(r.riddle.disk, { silent: false });
  } else {
    schedule();
  }
}

// ---------------------------------------------------------------- 1) o disquete preso na tela como um bug
function removeDisk() {
  clearTimeout(diskGlitchTimer);
  clearInterval(diskWatchTimer);
  diskGlitchTimer = 0;
  diskWatchTimer = 0;
  enteringDisk = false;
  if (diskEl) {
    diskEl.remove();
    diskEl = null;
  }
}

function shouldHideDiskOverlay() {
  if (open) return true;
  // Esconde temporariamente durante cenas críticas de tela cheia (Despertar, Sala Branca / O Arquivo)
  const cls = document.body?.className || '';
  if (cls.includes('arquivo')) return true;
  if (document.querySelector('.arq-root, .arq-climax-ov, .neterror-page')) return true;
  return false;
}

function showDisk(disk, { silent = false } = {}) {
  clearTimeout(timer);
  const pos = disk?.pos || { x: 76, y: 66, rot: -4.5 };
  if (diskEl && diskEl.dataset.diskId === disk.id) {
    diskEl.classList.toggle('is-hidden-stage', shouldHideDiskOverlay());
    return;
  }
  removeDisk();

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'rg-disk rg-disk-spawn';
  btn.dataset.diskId = disk.id;
  btn.setAttribute('aria-label', 'Fragmento de memória corrompido');
  btn.style.setProperty('--dx', `${pos.x}vw`);
  btn.style.setProperty('--dy', `${pos.y}dvh`);
  btn.style.setProperty('--drot', `${pos.rot ?? -4}deg`);
  btn.innerHTML = `
    <span class="rg-disk-tremor">
      <img class="rg-disk-ghost rg-disk-r" src="/riddles/disquete_memoria.png" alt="" draggable="false" />
      <img class="rg-disk-ghost rg-disk-c" src="/riddles/disquete_memoria.png" alt="" draggable="false" />
      <img class="rg-disk-base" src="/riddles/disquete_memoria.png" alt="" draggable="false" />
      <img class="rg-disk-slice" src="/riddles/disquete_memoria.png" alt="" draggable="false" />
      <i class="rg-disk-scan" aria-hidden="true"></i>
    </span>
  `;
  if (shouldHideDiskOverlay()) btn.classList.add('is-hidden-stage');
  document.body.appendChild(btn);
  diskEl = btn;

  if (!silent) playDiskSfx('spawn');
  setTimeout(() => btn.classList.remove('rg-disk-spawn'), 420);

  // Surtos irregulares de glitch (fatias horizontais + aberração cromática + salto de pixel)
  const scheduleBurst = () => {
    if (!diskEl || diskEl !== btn) return;
    const wait = Math.floor(1100 + Math.random() * 2700);
    diskGlitchTimer = setTimeout(() => {
      if (!diskEl || diskEl !== btn || enteringDisk) return;
      const pulses = Math.random() < 0.35 ? 2 : 1;
      let p = 0;
      const firePulse = () => {
        if (!diskEl || diskEl !== btn || enteringDisk) return;
        const gx = Math.round((Math.random() * 12 - 6) * 10) / 10;
        const gy = Math.round((Math.random() * 6 - 3) * 10) / 10;
        const sx = Math.round((Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 10));
        const topPct = Math.floor(8 + Math.random() * 56);
        const heightPct = Math.floor(10 + Math.random() * 24);
        const botPct = Math.max(4, 100 - topPct - heightPct);
        btn.style.setProperty('--gx', `${gx}px`);
        btn.style.setProperty('--gy', `${gy}px`);
        btn.style.setProperty('--sx', `${sx}px`);
        btn.style.setProperty('--s-top', `${topPct}%`);
        btn.style.setProperty('--s-bot', `${botPct}%`);
        btn.classList.add('is-glitching');
        if (!btn.classList.contains('is-hidden-stage') && Math.random() < 0.22) {
          playDiskSfx('tick');
        }
        const hold = Math.floor(85 + Math.random() * 145);
        setTimeout(() => {
          btn.classList.remove('is-glitching');
          p += 1;
          if (p < pulses) setTimeout(firePulse, 55 + Math.floor(Math.random() * 70));
          else scheduleBurst();
        }, hold);
      };
      firePulse();
    }, wait);
  };
  scheduleBurst();

  diskWatchTimer = setInterval(() => {
    if (!diskEl) return;
    diskEl.classList.toggle('is-hidden-stage', shouldHideDiskOverlay());
  }, 900);

  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (enteringDisk || open) return;
    enteringDisk = true;
    playDiskSfx('dive');
    btn.classList.add('is-diving');

    // Clarão/rasgo curto de leitura de memória antes de mergulhar na Tela Preta
    const flash = document.createElement('div');
    flash.className = 'rg-dive-flash';
    document.body.appendChild(flash);

    const [res] = await Promise.all([
      api?.('/api/riddle/enter', { id: disk.id }),
      new Promise((resolve) => setTimeout(resolve, 320)),
    ]);

    flash.remove();
    if (!res?.ok || !res?.riddle?.pending) {
      enteringDisk = false;
      btn.classList.remove('is-diving');
      if (res?.riddle) syncRiddleGate(res.riddle);
      return;
    }
    setState(res.riddle);
    removeDisk();
    showBlack(res.riddle.pending);
  });
}

// ---------------------------------------------------------------- congela o jogo por baixo
function freeze() {
  if (frozen) return;
  gateAudioFrozen = true;
  rafFrozen = true;
  window.dispatchEvent(new CustomEvent('naoclique:gate', { detail: { open: true } }));
  const media = [...document.querySelectorAll('audio, video')].filter((m) => !m.closest('.rg-root') && !m.paused);
  media.forEach((m) => { try { m.pause(); } catch {} });
  const blockMediaPlay = (e) => {
    const t = e.target;
    if (gateAudioFrozen && (t instanceof HTMLMediaElement) && !t.closest('.rg-root')) {
      try { t.pause(); } catch {}
    }
  };
  document.addEventListener('play', blockMediaPlay, true);
  const ctxs = [...CONTEXTS].filter((c) => c.state !== 'closed');
  ctxs.forEach((c) => {
    try {
      if (NativeAC?.prototype?.suspend) NativeAC.prototype.suspend.call(c);
      else c.suspend();
    } catch {}
  });
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch {}
  const block = (e) => {
    if (e.key === 'Escape' && document.getElementById('dc-hint-modal')) return;
    if (e.target?.closest?.('.dev-panel')) return;
    if (e.altKey && (e.key === 'd' || e.key === 'D')) return;
    const inside = e.target?.closest?.('.rg-root');
    e.stopImmediatePropagation(); // o jogo não escuta nada
    if (!inside && !e.ctrlKey && !e.metaKey) e.preventDefault(); // Ctrl+A / Ctrl+C continuam valendo na página preta
  };
  ['keydown', 'keyup', 'keypress'].forEach((k) => window.addEventListener(k, block, true));
  frozen = { media, ctxs, block, blockMediaPlay, title: document.title };
}
function unfreeze() {
  stopBlackMusic(0.9);
  if (!frozen) return;
  const f = frozen; frozen = null;
  gateAudioFrozen = false;
  rafFrozen = false;
  document.removeEventListener('play', f.blockMediaPlay, true);
  if (PAUSED_RAFS.size && NativeRAF) {
    const cbs = [...PAUSED_RAFS.values()];
    PAUSED_RAFS.clear();
    cbs.forEach((cb) => NativeRAF(cb));
  }
  ['keydown', 'keyup', 'keypress'].forEach((k) => window.removeEventListener(k, f.block, true));
  f.ctxs.forEach((c) => {
    if (c.state === 'closed') return;
    try {
      if (NativeAC?.prototype?.resume) NativeAC.prototype.resume.call(c);
      else c.resume();
    } catch {}
  });
  f.media.forEach((m) => { try { m.play(); } catch {} });
  document.title = f.title;
  window.dispatchEvent(new CustomEvent('naoclique:gate', { detail: { open: false } }));
}

function rootEl() {
  let el = document.querySelector('.rg-root');
  if (!el) { el = document.createElement('div'); el.className = 'rg-root'; document.body.appendChild(el); }
  return el;
}

// ---------------------------------------------------------------- 2) a página preta
let fontsReady = false;
function loadFonts() {
  if (fontsReady) return;
  fontsReady = true;
  const lk = document.createElement('link');
  lk.rel = 'stylesheet';
  lk.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=IBM+Plex+Mono:wght@400&display=swap';
  document.head.appendChild(lk);
}
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function showBlack(p) {
  open = true;
  freeze();
  loadFonts();
  document.title = ' ';
  const root = rootEl();
  root.className = 'rg-root';
  const assets = (p.assets || []).map((a) => {
    const dlName = esc(a.download || a.src.split('/').pop());
    const dlLink = `<a class="rg-dl" href="${a.src}" download="${dlName}">⬇ baixar arquivo</a>`;
    if (a.type === 'img') return `<div class="rg-asset-col"><img class="rg-img" src="${a.src}" alt="${esc(a.alt || '')}" draggable="false" />${dlLink}</div>`;
    if (a.type === 'audio') return `<div class="rg-asset-col"><audio class="rg-audio" src="${a.src}" controls preload="auto"></audio>${dlLink}</div>`;
    if (a.type === 'link') return `<a class="rg-link" href="${a.src}" download="${dlName}">${esc(a.label || dlName)}</a>`;
    return '';
  }).join('');
  root.innerHTML = `
    <div class="rg-black">
      <div class="rg-num">${p.n ? `#${String(p.n).padStart(2, '0')}` : ''}</div>
      <div class="rg-lines">${p.lines.map((l, i) => `<p class="rg-line" style="--i:${i}">${l}</p>`).join('')}</div>
      ${assets ? `<div class="rg-assets" style="--i:${p.lines.length}">${assets}</div>` : ''}
      <form class="rg-form" style="--i:${p.lines.length + 1}" autocomplete="off">
        <input class="rg-in" name="a" maxlength="60" spellcheck="false" autocapitalize="off" autocomplete="off" ${p.input === 'number' ? 'inputmode="numeric"' : ''} aria-label="resposta" />
      </form>
      <div class="rg-near" aria-live="polite"></div>
      <button type="button" class="dc-hint-trigger theme-black" id="rg-hint-btn" title="Dicas">? dica</button>
    </div>`;
  startFx(p.fx, root.querySelector('.rg-black'));
  startBlackMusic(root);
  root.querySelector('#rg-hint-btn')?.addEventListener('click', () => {
    openHintModal({ target: `riddle_${p.id}`, apiPost: api, theme: 'black', host: root });
  });
  const input = root.querySelector('.rg-in');
  const focus = () => { try { input.focus({ preventScroll: true }); } catch {} };
  setTimeout(focus, 400 + p.lines.length * 900);
  // clicar na linha da resposta volta o cursor pra ela; no resto da página o jogador pode selecionar o que quiser
  root.querySelector('.rg-form').addEventListener('click', focus);
  let sending = false;
  root.querySelector('.rg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    const answer = input.value.trim();
    if (!answer) return;
    sending = true;
    const r = await api?.('/api/riddle/solve', { id: p.id, answer });
    sending = false;
    if (!r) return;
    if (r.correct) { root.querySelector('.rg-near')?.classList.remove('on'); setState(r.riddle); solved(root, r.after); return; }
    const near = root.querySelector('.rg-near');
    root.querySelector('.rg-black').classList.remove('rg-wrong'); void root.offsetWidth;
    root.querySelector('.rg-black').classList.add('rg-wrong');
    input.value = '';
    near.textContent = r.near || '';
    near.classList.toggle('on', Boolean(r.near));
  });
}

// ---------------------------------------------------------------- efeitos de alguns enigmas
// morse: um pontinho no canto pisca o código sem parar (tempo real: print não pega)
// title: a frase é escrita letra por letra no título da aba
let fxStop = null;
function startFx(fx, black) {
  stopFx();
  if (!fx) return;
  let alive = true; const timers = [];
  const later = (fn, ms) => { const id = setTimeout(() => alive && fn(), ms); timers.push(id); };
  if (fx.type === 'morse') {
    const led = document.createElement('i');
    led.className = 'rg-led';
    black.appendChild(led);
    const U = 230;
    const seq = []; // [aceso?, unidades]
    fx.code.split(' ').forEach((letter, li) => {
      if (li) seq.push([false, 3]);
      [...letter].forEach((sym, si) => { if (si) seq.push([false, 1]); seq.push([true, sym === '-' ? 3 : 1]); });
    });
    seq.push([false, 14]);
    let k = 0;
    const step = () => { const [on, u] = seq[k % seq.length]; led.classList.toggle('on', on); k += 1; later(step, u * U); };
    later(step, 2400);
  }
  if (fx.type === 'title') {
    const text = fx.text.map((c) => String.fromCharCode(c - 7)).join('');
    const coarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
    let i = 0;
    const type = () => {
      i += 1;
      const slice = text.slice(0, i) || ' ';
      document.title = slice;
      if (coarse) {
        try { window.history.replaceState(null, '', '#' + slice.trim().replace(/\s+/g, '-')); } catch {}
      }
      if (i < text.length) later(type, 520);
      else later(() => {
        document.title = ' ';
        if (coarse) { try { window.history.replaceState(null, '', window.location.pathname); } catch {} }
        i = 0;
        later(type, 1800);
      }, 3200);
    };
    later(type, 2600);
  }
  fxStop = () => {
    alive = false;
    timers.forEach(clearTimeout);
    if (window.location.hash) {
      try { window.history.replaceState(null, '', window.location.pathname); } catch {}
    }
  };
}
function stopFx() { fxStop?.(); fxStop = null; }

// ---------------------------------------------------------------- 3) acertou: a tela acende de volta
function solved(root, after) {
  stopFx();
  stopBlackMusic(1.8);
  const black = root.querySelector('.rg-black');
  black.classList.add('rg-right');
  const finish = () => {
    root.classList.add('rg-out');
    setTimeout(() => {
      root.remove();
      open = false;
      unfreeze();
      schedule();
    }, 1500);
  };
  if (after) {
    setTimeout(() => {
      black.innerHTML = `<p class="rg-after">${after}</p>`;
      setTimeout(finish, 2600);
    }, 1100);
  } else setTimeout(finish, 1300);
}

export function isRiddleOpen() { return open; }
