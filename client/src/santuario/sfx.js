// Sons do santuário (sintetizados, Web Audio). Nada de arquivo: pedra, vento, blip de fala, notas das crianças.
let ctx = null;
let master = null;
export function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export function tone(f0, f1, dur, { type = 'sine', vol = 0.1, t = 0, out } = {}) {
  const c = audio(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain();
  const t0 = c.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(out || master); o.start(t0); o.stop(t0 + dur + 0.05);
}
export function noise(dur, { f = 800, type = 'lowpass', vol = 0.15, t = 0, q = 0.7 } = {}) {
  const c = audio(); if (!c) return;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = c.createGain(); const t0 = c.currentTime + t;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(fl); fl.connect(g); g.connect(master); s.start(t0);
}

// blip da fala da estátua: cada idade tem um timbre (a criança é aguda, o adulto é grave)
const VOICE = { 1: 620, 2: 520, 3: 440, 4: 330, 5: 260, 6: 210 };
export function blip(n) {
  const f = VOICE[n] || 300;
  tone(f * (0.96 + Math.random() * 0.08), f * 0.9, 0.05, { type: 'square', vol: 0.025 });
}
export const SFX = {
  pedra: () => { noise(0.9, { f: 160, vol: 0.5 }); tone(55, 32, 0.8, { vol: 0.25 }); },
  pano: () => noise(0.7, { f: 1800, type: 'bandpass', vol: 0.12, q: 0.6 }),
  vela: () => { noise(0.25, { f: 2600, type: 'highpass', vol: 0.08 }); tone(880, 1320, 0.2, { vol: 0.02 }); },
  menu: () => tone(700, 700, 0.04, { type: 'square', vol: 0.03 }),
  ok: () => { tone(523, 523, 0.12, { type: 'triangle', vol: 0.08 }); tone(784, 784, 0.25, { type: 'triangle', vol: 0.08, t: 0.1 }); },
  erro: () => { noise(0.35, { f: 120, vol: 0.35 }); tone(80, 60, 0.3, { vol: 0.15 }); },
  pista: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.3, { type: 'triangle', vol: 0.06, t: i * 0.09 })),
};
// as notas das 4 crianças (cada cor um som)
export const KID_TONES = { verde: 392, vermelho: 330, amarelo: 262, azul: 196 };
export function playKidTones(list) {
  (list || []).forEach((c, i) => tone(KID_TONES[c] || 300, KID_TONES[c] || 300, 0.45, { type: 'triangle', vol: 0.12, t: i * 0.6 }));
}

// ambiente: vento grave na pedra + gotas de vez em quando
let amb = null;
export function startAmbience() {
  const c = audio(); if (!c || amb) return;
  const out = c.createGain(); out.gain.setValueAtTime(0.0001, c.currentTime); out.gain.exponentialRampToValueAtTime(0.35, c.currentTime + 3); out.connect(master);
  const len = c.sampleRate * 4; const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
  const s = c.createBufferSource(); s.buffer = b; s.loop = true;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
  s.connect(lp); lp.connect(out); s.start();
  // a cachoeira: chiado de água filtrado, baixinho e constante
  const wl = c.sampleRate * 3; const wb = c.createBuffer(1, wl, c.sampleRate); const wd = wb.getChannelData(0);
  for (let i = 0; i < wl; i++) wd[i] = Math.random() * 2 - 1;
  const ws = c.createBufferSource(); ws.buffer = wb; ws.loop = true;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 0.5;
  const wg = c.createGain(); wg.gain.value = 0.05;
  ws.connect(bp); bp.connect(wg); wg.connect(out); ws.start();
  const drop = () => { if (!amb) return; tone(1800 + Math.random() * 900, 900, 0.18, { vol: 0.03 }); amb.t = setTimeout(drop, 3500 + Math.random() * 6000); };
  amb = { out, s, ws, t: setTimeout(drop, 2500) };
}
export function stopAmbience(fade = 1) {
  if (!amb || !ctx) return;
  const a = amb; amb = null; clearTimeout(a.t);
  a.out.gain.setTargetAtTime(0.0001, ctx.currentTime, fade / 3);
  setTimeout(() => { try { a.s.stop(); a.ws.stop(); } catch {} }, fade * 1000 + 200);
}

// tom com posição no estéreo (pan -1 esquerda … 1 direita): passos e risadinhas que vêm de um lado
export function ptone(f0, f1, dur, { type = 'sine', vol = 0.1, t = 0, pan = 0 } = {}) {
  const c = audio(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain(); const p = c.createStereoPanner ? c.createStereoPanner() : null;
  const t0 = c.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(master); } else g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
export function pnoise(dur, { f = 800, type = 'bandpass', vol = 0.15, t = 0, q = 1, pan = 0 } = {}) {
  const c = audio(); if (!c) return;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = c.createGain(); const t0 = c.currentTime + t;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const p = c.createStereoPanner ? c.createStereoPanner() : null;
  s.connect(fl); fl.connect(g);
  if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(master); } else g.connect(master);
  s.start(t0);
}
// risadinha de criança abafada ("hi-hi-hi"), vinda de um lado
export function giggle(pan = 0, vol = 0.05) {
  const base = 900 + Math.random() * 250;
  for (let i = 0; i < 3 + ((Math.random() * 2) | 0); i++) {
    ptone(base * (1 - i * 0.06), base * (0.86 - i * 0.06), 0.09, { type: 'triangle', vol, t: i * 0.13, pan });
    pnoise(0.07, { f: 3200, vol: vol * 0.6, t: i * 0.13, pan, q: 2 });
  }
}
// passos correndo de um lado pro outro (pan vai de a até b)
export function runSteps(fromPan, toPan, n = 7, vol = 0.1) {
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    pnoise(0.06, { f: 500 + Math.random() * 200, type: 'lowpass', vol: vol * (1 - k * 0.6), t: i * 0.14, pan: fromPan + (toPan - fromPan) * k });
  }
}
