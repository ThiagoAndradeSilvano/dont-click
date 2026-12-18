// ============================================================================
// TRILHAS SONORAS ORGÂNICAS DOS CAPÍTULOS & MINIJOGOS (Web Audio API)
// - Canal único centralizado (`playBgm` / `stopBgm` / `duckBgm`): garante zero vazamento ou sobreposição.
// - Usa `window.AudioContext` (rastreado pelo `riddleGate.js`), então congela automaticamente na Tela Preta.
// - Auto-ducking suave sempre que uma gravação de voz (ElevenLabs) estiver falando.
// ============================================================================

const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

let currentBgm = null; // { id, ctx, master, baseVol, timer, unlock, ducked }
let gateSilenced = false;

if (typeof window !== 'undefined') {
  window.addEventListener('naoclique:gate', (ev) => {
    gateSilenced = Boolean(ev?.detail?.open);
    if (!currentBgm) return;
    const { ctx, master, baseVol, ducked } = currentBgm;
    try {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      if (gateSilenced) {
        master.gain.setValueAtTime(0.0001, now);
        if (ctx.state === 'running') ctx.suspend().catch(() => {});
      } else {
        const target = ducked ? Math.max(0.012, baseVol * 0.16) : baseVol;
        master.gain.setValueAtTime(0.0001, now);
        master.gain.linearRampToValueAtTime(target, now + 1.3);
      }
    } catch {}
  });
}

function makeReverb(ctx, seconds = 2.6, cutoffHz = 2200, decay = 2.5) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * 0.5;
    }
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  const flt = ctx.createBiquadFilter();
  flt.type = 'lowpass';
  flt.frequency.value = cutoffHz;
  conv.connect(flt);
  return { in: conv, out: flt };
}

// Instrumentos reutilizáveis com timbres orgânicos e filtrados
function createInstruments(ctx, dry, revIn) {
  // Violão de nylon / alaúde dedilhado
  const guitar = (midi, at, dur = 2.4, vel = 0.08) => {
    const t0 = ctx.currentTime + at;
    const f = midiHz(midi);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'triangle';
    o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(f, t0);
    o2.frequency.setValueAtTime(f * 2, t0);
    o2.detune.setValueAtTime(3, t0);

    const g2 = ctx.createGain();
    g2.gain.value = 0.14;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2400, f * 5.2), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(280, f * 1.4), t0 + dur * 0.65);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + 0.014);
    env.gain.exponentialRampToValueAtTime(vel * 0.35, t0 + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    o1.connect(lp);
    o2.connect(g2);
    g2.connect(lp);
    lp.connect(env);
    env.connect(dry);
    if (revIn) env.connect(revIn);

    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + dur + 0.05);
    o2.stop(t0 + dur + 0.05);
  };

  // Piano de feltro íntimo
  const feltPiano = (midi, at, dur = 3.8, vel = 0.075) => {
    const t0 = ctx.currentTime + at;
    const f = midiHz(midi);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(f, t0);
    o2.frequency.setValueAtTime(f * 2, t0);
    o2.detune.setValueAtTime(2, t0);

    const g2 = ctx.createGain();
    g2.gain.value = 0.14;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(1400, f * 3.4), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(240, f * 1.25), t0 + dur * 0.75);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + 0.03);
    env.gain.exponentialRampToValueAtTime(vel * 0.4, t0 + 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    o1.connect(lp);
    o2.connect(g2);
    g2.connect(lp);
    lp.connect(env);
    env.connect(dry);
    if (revIn) env.connect(revIn);

    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + dur + 0.05);
    o2.stop(t0 + dur + 0.05);
  };

  // Cordas graves / violoncelo / pad quente
  const warmPad = (midi, at, dur = 5.5, vel = 0.038, cutoff = 720) => {
    const t0 = ctx.currentTime + at;
    const f = midiHz(midi);
    const s1 = ctx.createOscillator();
    const s2 = ctx.createOscillator();
    s1.type = 'sawtooth';
    s2.type = 'sawtooth';
    s1.frequency.setValueAtTime(f, t0);
    s2.frequency.setValueAtTime(f, t0);
    s1.detune.setValueAtTime(-6, t0);
    s2.detune.setValueAtTime(6, t0);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff * 0.7, t0);
    lp.frequency.linearRampToValueAtTime(cutoff, t0 + dur * 0.45);
    lp.frequency.linearRampToValueAtTime(cutoff * 0.65, t0 + dur);

    const env = ctx.createGain();
    const atk = Math.min(1.5, dur * 0.35);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + atk);
    env.gain.setValueAtTime(vel * 0.9, t0 + Math.max(atk, dur - atk));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    s1.connect(lp);
    s2.connect(lp);
    lp.connect(env);
    env.connect(dry);
    if (revIn) env.connect(revIn);

    s1.start(t0);
    s2.start(t0);
    s1.stop(t0 + dur + 0.08);
    s2.stop(t0 + dur + 0.08);
  };

  // Caixinha de música / celesta / sino metálico suave
  const bell = (midi, at, dur = 2.0, vel = 0.045) => {
    const t0 = ctx.currentTime + at;
    const f = midiHz(midi);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(f, t0);
    o2.frequency.setValueAtTime(f * 2.99, t0);

    const g2 = ctx.createGain();
    g2.gain.value = 0.09;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    o1.connect(env);
    o2.connect(g2);
    g2.connect(env);
    env.connect(dry);
    if (revIn) env.connect(revIn);

    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + dur + 0.05);
    o2.stop(t0 + dur + 0.05);
  };

  // Baixo tuba / synth analógico filtrado
  const bass = (midi, at, dur = 0.55, vel = 0.09, wave = 'sawtooth', cutoff = 340) => {
    const t0 = ctx.currentTime + at;
    const f = midiHz(midi);
    const o = ctx.createOscillator();
    o.type = wave;
    o.frequency.setValueAtTime(f, t0);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff * 1.4, t0);
    lp.frequency.exponentialRampToValueAtTime(cutoff * 0.7, t0 + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    o.connect(lp);
    lp.connect(env);
    env.connect(dry);
    if (revIn) env.connect(revIn);

    o.start(t0);
    o.stop(t0 + dur + 0.05);
  };

  // Acordeom / flauta / lead filtrado suave
  const reed = (midi, at, dur = 1.2, vel = 0.042, wave = 'square', cutoff = 950) => {
    const t0 = ctx.currentTime + at;
    const f = midiHz(midi);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = wave;
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(f, t0);
    o2.frequency.setValueAtTime(f, t0);
    o1.detune.setValueAtTime(-4, t0);
    o2.detune.setValueAtTime(4, t0);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, t0);

    const env = ctx.createGain();
    const atk = Math.min(0.14, dur * 0.25);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vel, t0 + atk);
    env.gain.setValueAtTime(vel * 0.82, t0 + Math.max(atk, dur - 0.18));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    o1.connect(lp);
    o2.connect(lp);
    lp.connect(env);
    env.connect(dry);
    if (revIn) env.connect(revIn);

    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + dur + 0.05);
    o2.stop(t0 + dur + 0.05);
  };

  return { guitar, feltPiano, warmPad, bell, bass, reed };
}

// ============================================================================
// AS 7 COMPOSIÇÕES EM LOOP
// ============================================================================
const TRACKS = {
  // 1) SUBSOLO 2D (Caldeira escura): grave tenso respirando + ressonância metálica de canos
  subsolo: {
    vol: 0.16,
    loopSec: 16,
    reverb: [3.0, 1400, 2.3],
    wet: 0.55,
    schedule(I) {
      I.warmPad(38, 0.0, 8.4, 0.065, 220);  // D2 sub drone
      I.warmPad(45, 0.4, 7.8, 0.038, 310);  // A2
      I.warmPad(36, 8.0, 8.4, 0.062, 210);  // C2
      I.warmPad(43, 8.4, 7.8, 0.036, 290);  // G2
      // Pulsos abafados de pressão da caldeira
      for (let i = 0; i < 8; i++) {
        I.bass(26, i * 2.0, 0.9, 0.055, 'triangle', 140);
      }
      // Ping metálico distante nos canos
      I.bell(74, 3.2, 3.4, 0.018);
      I.bell(77, 6.8, 3.0, 0.014);
      I.bell(72, 11.5, 3.6, 0.017);
    },
  },

  // 2) CAVERNA DOS CONTOS 2D: violão acústico dedilhado no escuro + cello suave (Dm -> Bb -> Gm -> Asus4)
  cave: {
    vol: 0.15,
    loopSec: 24,
    reverb: [3.4, 1900, 2.4],
    wet: 0.58,
    schedule(I) {
      // Compasso 1: Dm9 (0..6s)
      I.warmPad(38, 0.0, 6.2, 0.032, 460);
      [50, 57, 62, 64, 60, 57].forEach((n, k) => I.guitar(n, k * 0.92, 2.8, 0.068));
      // Compasso 2: Bbmaj7 (6..12s)
      I.warmPad(46, 6.0, 6.2, 0.030, 460);
      [46, 53, 58, 62, 60, 57].forEach((n, k) => I.guitar(n, 6 + k * 0.92, 2.8, 0.065));
      // Compasso 3: Gm7 (12..18s)
      I.warmPad(43, 12.0, 6.2, 0.030, 440);
      [43, 50, 55, 58, 62, 58].forEach((n, k) => I.guitar(n, 12 + k * 0.92, 2.8, 0.065));
      // Compasso 4: A7sus4 -> A (18..24s)
      I.warmPad(45, 18.0, 6.0, 0.032, 460);
      [45, 52, 57, 62, 61].forEach((n, k) => I.guitar(n, 18 + k * 1.0, 3.0, 0.064));
      I.bell(74, 5.2, 3.2, 0.016);
      I.bell(77, 17.2, 3.2, 0.015);
    },
  },

  // 3) CONTO I — FRONTEIRA DA BUROCRACIA: marcha grave de fronteira fria (tuba staccato + acordeom em Dó menor)
  story1: {
    vol: 0.14,
    loopSec: 16,
    reverb: [1.8, 1600, 2.8],
    wet: 0.35,
    schedule(I) {
      // Ostinato grave estilo posto de fronteira (Cm -> Fm -> G7 -> Cm), 1 batida a cada 0.5s
      const bassWalk = [
        36, 43, 36, 43, 36, 39, 43, 39, // Cm (0..4s)
        41, 36, 41, 36, 41, 44, 41, 36, // Fm (4..8s)
        43, 38, 43, 38, 43, 41, 39, 38, // G7 (8..12s)
        36, 43, 36, 39, 43, 39, 36, null, // Cm (12..16s)
      ];
      bassWalk.forEach((n, i) => {
        if (n) I.bass(n, i * 0.5, 0.36, 0.085, 'sawtooth', 310);
      });
      // Acordes contidos no contratempo + melodia seca de acordeom
      const offChords = [
        [0.5, [60, 63, 67]], [1.5, [60, 63, 67]], [2.5, [60, 63, 67]],
        [4.5, [60, 65, 68]], [5.5, [60, 65, 68]], [6.5, [60, 65, 68]],
        [8.5, [59, 62, 67]], [9.5, [59, 62, 67]], [10.5, [59, 62, 65]],
        [12.5, [60, 63, 67]], [13.5, [60, 63, 67]],
      ];
      offChords.forEach(([t, ch]) => ch.forEach((m) => I.reed(m, t, 0.24, 0.018, 'sawtooth', 780)));

      // Frase melódica sombria e espaçada
      [
        [67, 0.0, 1.4], [68, 1.5, 0.5], [67, 2.0, 1.6],
        [65, 4.0, 1.4], [68, 5.5, 0.5], [67, 6.0, 1.5],
        [62, 8.0, 1.8], [63, 10.0, 0.9], [62, 11.0, 0.9],
        [60, 12.0, 2.6],
      ].forEach(([m, t, d]) => I.reed(m, t, d, 0.032, 'square', 860));
    },
  },

  // 4) CONTO II — A PRINCESA DE PAPELÃO: valsinha 3/4 encantada de alaúde + caixinha de música + flauta doce
  story2: {
    vol: 0.15,
    loopSec: 19.2, // 16 compassos 3/4 (0.4s por tempo = 1.2s por compasso)
    reverb: [2.2, 2600, 2.5],
    wet: 0.44,
    schedule(I) {
      const beat = 0.4;
      // 16 compassos em Sol Maior / Mi menor: G | Em | C | D | G | Em | Am | D | G | Bm | C | Am | G | D | G | G
      const bars = [
        [43, 59, 62], [40, 59, 64], [48, 60, 64], [50, 60, 66],
        [43, 59, 62], [40, 59, 64], [45, 60, 64], [50, 57, 66],
        [43, 59, 62], [47, 59, 62], [48, 60, 64], [45, 60, 64],
        [43, 59, 62], [50, 60, 66], [43, 59, 62], [43, 59, 67],
      ];
      bars.forEach(([root, c1, c2], b) => {
        const t = b * 3 * beat;
        I.guitar(root, t, 1.1, 0.072);
        I.guitar(c1, t + beat, 0.55, 0.045);
        I.guitar(c2, t + beat * 2, 0.55, 0.045);
      });
      // Melodia delicada de caixinha de música + flauta doce
      const mel = [
        [74, 0, 2], [71, 2, 1], [76, 3, 2], [74, 5, 1], [72, 6, 2], [71, 8, 1], [69, 9, 3],
        [74, 12, 2], [79, 14, 1], [76, 15, 2], [74, 17, 1], [72, 18, 2], [69, 20, 1], [74, 21, 3],
        [71, 24, 2], [74, 26, 1], [78, 27, 2], [74, 29, 1], [76, 30, 2], [72, 32, 1], [69, 33, 3],
        [71, 36, 2], [67, 38, 1], [69, 39, 2], [66, 41, 1], [67, 42, 5],
      ];
      mel.forEach(([m, step, len]) => {
        const t = step * beat;
        I.bell(m, t, len * beat * 1.3, 0.036);
        if (step >= 24) I.reed(m, t, len * beat * 0.92, 0.022, 'triangle', 1400);
      });
    },
  },

  // 5) SANTUÁRIO — 6 FLIPERAMAS: synth retrô nostálgico filtrado (Am -> F -> C -> G, 12.8s loop)
  santuario_arcade: {
    vol: 0.14,
    loopSec: 12.8,
    reverb: [1.6, 2400, 2.8],
    wet: 0.34,
    schedule(I) {
      const st = 0.2; // 64 semicolcheias = 12.8s
      const chords = [
        { bass: 45, arp: [57, 60, 64, 69] }, // Am
        { bass: 41, arp: [53, 57, 60, 65] }, // F
        { bass: 48, arp: [55, 60, 64, 67] }, // C
        { bass: 43, arp: [55, 59, 62, 67] }, // G
      ];
      for (let bar = 0; bar < 4; bar++) {
        const C = chords[bar];
        for (let i = 0; i < 16; i++) {
          const t = (bar * 16 + i) * st;
          if (i % 2 === 0) {
            I.bass(i % 4 === 0 ? C.bass : C.bass + 12, t, st * 1.5, 0.065, 'triangle', 480);
          }
          I.reed(C.arp[i % 4], t, st * 0.9, 0.02, 'square', 1150);
        }
      }
      // Tema simples e memorável de fliperama antigo
      [
        [76, 0, 3], [72, 3, 3], [74, 6, 2], [76, 8, 6],
        [77, 16, 3], [76, 19, 3], [72, 22, 2], [69, 24, 6],
        [72, 32, 3], [76, 35, 3], [79, 38, 4], [76, 42, 4],
        [74, 48, 4], [72, 52, 4], [71, 56, 6],
      ].forEach(([m, s, l]) => I.reed(m, s * st, l * st, 0.032, 'sawtooth', 1350));
    },
  },

  // 6) SANTUÁRIO — 6 BRINCADEIRAS DE INFÂNCIA: violão acústico de tarde chuvosa + sininhos suaves (20s)
  santuario_kids: {
    vol: 0.15,
    loopSec: 20,
    reverb: [2.8, 2300, 2.4],
    wet: 0.5,
    schedule(I) {
      // Cadd9 -> Am7 -> Fmaj7 -> G6 (5s cada)
      const prog = [
        [48, 55, 62, 64, 67, 64],
        [45, 52, 60, 64, 67, 60],
        [41, 48, 57, 60, 64, 60],
        [43, 50, 59, 62, 64, 59],
      ];
      prog.forEach((notes, b) => {
        notes.forEach((n, k) => I.guitar(n, b * 5 + k * 0.76, 2.6, 0.064));
      });
      [
        [76, 1.5], [74, 3.8], [72, 6.5], [76, 8.8],
        [77, 11.5], [76, 13.5], [74, 16.2], [72, 18.2],
      ].forEach(([m, t]) => I.bell(m, t, 2.8, 0.025));
    },
  },

  // 7) ATO 7 — O ARQUIVO: piano de feltro raríssimo e melancólico na sala branca (28s, eco lento da canção de ninar)
  arquivo: {
    vol: 0.13,
    loopSec: 28,
    reverb: [3.6, 1850, 2.3],
    wet: 0.64,
    schedule(I) {
      // Fmaj7 (0..7s)
      I.warmPad(41, 0.0, 7.2, 0.022, 380);
      I.feltPiano(53, 0.0, 5.5, 0.065);
      I.feltPiano(60, 1.1, 4.8, 0.054);
      I.feltPiano(64, 2.3, 4.5, 0.056);
      I.feltPiano(72, 4.0, 4.0, 0.048);

      // C/E (7..14s)
      I.warmPad(40, 7.0, 7.2, 0.020, 380);
      I.feltPiano(52, 7.0, 5.5, 0.062);
      I.feltPiano(60, 8.1, 4.8, 0.052);
      I.feltPiano(67, 9.4, 4.4, 0.052);
      I.feltPiano(64, 11.4, 3.8, 0.046);

      // Dm9 (14..21s)
      I.warmPad(38, 14.0, 7.2, 0.022, 360);
      I.feltPiano(50, 14.0, 5.5, 0.064);
      I.feltPiano(57, 15.1, 4.8, 0.052);
      I.feltPiano(64, 16.3, 4.4, 0.054);
      I.feltPiano(62, 18.2, 3.8, 0.048);

      // Bbmaj7 -> silêncio respirando (21..28s)
      I.warmPad(46, 21.0, 6.6, 0.020, 360);
      I.feltPiano(46, 21.0, 5.6, 0.060);
      I.feltPiano(53, 22.1, 4.8, 0.050);
      I.feltPiano(62, 23.4, 4.2, 0.050);
      I.feltPiano(60, 25.2, 3.6, 0.044);
    },
  },
};

export function playBgm(trackId, { fadeInSec = 1.8 } = {}) {
  if (currentBgm?.id === trackId) return;
  stopBgm(0.5);

  const spec = TRACKS[trackId];
  if (!spec) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  let ctx;
  try { ctx = new AC(); } catch { return; }

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  if (!gateSilenced) {
    master.gain.linearRampToValueAtTime(spec.vol, ctx.currentTime + fadeInSec);
  }
  master.connect(ctx.destination);

  const dry = ctx.createGain();
  dry.gain.value = 0.65;
  dry.connect(master);

  const rev = makeReverb(ctx, ...(spec.reverb || [2.4, 2000, 2.5]));
  const wet = ctx.createGain();
  wet.gain.value = spec.wet ?? 0.45;
  rev.out.connect(wet);
  wet.connect(master);

  const inst = createInstruments(ctx, dry, rev.in);

  const unlock = () => {
    if (gateSilenced) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  };
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true }));

  const state = {
    id: trackId,
    ctx,
    master,
    baseVol: spec.vol,
    timer: null,
    unlock,
    ducked: false,
  };
  currentBgm = state;

  const tick = () => {
    if (currentBgm !== state || gateSilenced) return;
    try { spec.schedule(inst); } catch {}
  };
  if (!gateSilenced) tick();
  state.timer = setInterval(tick, spec.loopSec * 1000);
}

export function stopBgm(fadeSec = 0.7) {
  if (!currentBgm) return;
  const m = currentBgm;
  currentBgm = null;
  if (m.timer) clearInterval(m.timer);
  ['pointerdown', 'keydown'].forEach((ev) => window.removeEventListener(ev, m.unlock, { capture: true }));
  try {
    const now = m.ctx.currentTime;
    m.master.gain.cancelScheduledValues(now);
    m.master.gain.setValueAtTime(Math.max(0.0001, m.master.gain.value), now);
    m.master.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.06, fadeSec));
    setTimeout(() => { try { m.ctx.close(); } catch {} }, Math.ceil(fadeSec * 1000) + 100);
  } catch {
    try { m.ctx.close(); } catch {}
  }
}

export function duckBgm(ducked) {
  if (!currentBgm) return;
  currentBgm.ducked = Boolean(ducked);
  try {
    const { ctx, master, baseVol } = currentBgm;
    const now = ctx.currentTime;
    const target = ducked ? Math.max(0.012, baseVol * 0.16) : baseVol;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.linearRampToValueAtTime(target, now + (ducked ? 0.25 : 1.1));
  } catch {}
}
