// ============================================================================
// Entrada dos Contos: (1) o livro que se abre e vaza luz, (2) a tela de título de cada conto com o
// visual dele, música própria e a historinha que o jogador passa (clique / ENTER).
// Tudo feito no código (canvas + CSS + Web Audio), sem arquivo.
// ============================================================================
import { TITLE_THEMES } from './storyTitles.js';
import './storyIntro.css';

// ------------------------------------------------------------------ áudio (um contexto só pra entrada)
let AC = null;
function ac() {
  try {
    if (!AC || AC.state === 'closed') AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    return AC;
  } catch { return null; }
}
function tone(f0, f1, dur, { type = 'sine', vol = 0.1, t = 0, out } = {}) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + t;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.05, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(out || c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur, { f = 1500, type = 'bandpass', q = 0.8, vol = 0.1, t = 0, out } = {}) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + t;
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(); s.buffer = b;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = c.createGain(); g.gain.value = vol;
  s.connect(fl); fl.connect(g); g.connect(out || c.destination); s.start(t0);
}
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

// ------------------------------------------------------------------ o que está aberto agora (pra trocar de conto sem sobrar nada)
let activeBook = null;
let activeIntro = null;
export function abortIntros() {
  try { activeBook?.abort(); } catch {}
  try { activeIntro?.abort(); } catch {}
  activeBook = null; activeIntro = null;
  document.querySelectorAll('.si, .bk2').forEach((e) => e.remove());
}

// ------------------------------------------------------------------ 1) O LIVRO QUE SE ABRE (6 hovers + 6 aberturas exclusivas)
// Cada livro tem sua própria atmosfera de hover e de abertura:
//  1: Fronteira da Burocracia -> Gelo, nevasca soprando e holofote militar varrendo a capa
//  2: A Princesa de Papelão   -> Fofo, flutuação alegre, brilho rosado/dourado e estrelinhas de papel subindo
//  3: Hotel Serra Gelada      -> Terror psicológico, luz falhando, cinzas caindo e espasmos sutis no escuro
//  4: O Aposentado            -> Noir noturno, chuva diagonal, reflexo de néon vermelho e relâmpago ao abrir
//  5: TOCA...!                -> Gibi de zumbi, pancadas por dentro da capa ("tum-tum!") e explosão pulp ao abrir
//  6: Tá Chegando?            -> Pôr do sol retrô 16-bits, calor de estrada e flash de câmera 35mm ao abrir
// Suporta automaticamente /sfx/book_open_1..6 (.mp3 ou .wav) assim que os arquivos forem colocados na pasta,
// com fallback procedural exclusivo para cada um dos 6 livros enquanto o arquivo externo não existir.
let REVERB = null;
function prepareBookReverb() {
  const c = ac(); if (!c || REVERB) return;
  const len = Math.floor(c.sampleRate * 1.9);
  const ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    let env = 1;
    const k = Math.pow(0.0012, 1 / len);
    for (let i = 0; i < len; i++) { d[i] = (Math.random() * 2 - 1) * env; env *= k; }
  }
  const cv = c.createConvolver(); cv.buffer = ir;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
  const wet = c.createGain(); wet.gain.value = 0.55;
  cv.connect(lp); lp.connect(wet); wet.connect(c.destination);
  REVERB = cv;
}

const BOOK_OPEN_SFX_CACHE = {};
async function probeCustomBookOpenSfx(storyId) {
  const key = String(storyId);
  if (key in BOOK_OPEN_SFX_CACHE) return BOOK_OPEN_SFX_CACHE[key];
  for (const ext of ['mp3', 'wav', 'ogg']) {
    const url = `/sfx/book_open_${key}.${ext}`;
    try {
      const r = await fetch(url, { method: 'HEAD' });
      const ct = (r.headers.get('content-type') || '').toLowerCase();
      if (r.ok && ct.includes('audio')) {
        BOOK_OPEN_SFX_CACHE[key] = url;
        return url;
      }
    } catch {}
  }
  BOOK_OPEN_SFX_CACHE[key] = null;
  return null;
}

function playProceduralBookOpenFoley(storyId) {
  const c = ac(); if (!c) return;
  prepareBookReverb();
  const rv = REVERB;
  const id = Number(storyId) || 1;

  // Base física comum: páginas folheando pela lombada
  [0.28, 0.43, 0.58, 0.74].forEach((tOff, idx) => {
    noise(0.22, { f: 1450 + idx * 170, type: 'bandpass', q: 1.2, vol: 0.05 - idx * 0.006, t: tOff });
  });

  if (id === 1) {
    // 1) Gelo / Fronteira: trava metálica pesada + rajada cortante de vento ártico
    tone(520, 170, 0.08, { type: 'square', vol: 0.035 });
    noise(1.8, { f: 620, type: 'bandpass', q: 1.6, vol: 0.14, t: 0.05, out: rv });
    noise(1.3, { f: 2400, type: 'highpass', q: 0.9, vol: 0.035, t: 0.15, out: rv });
    tone(110, 82.4, 1.9, { type: 'sawtooth', vol: 0.035, t: 0.4, out: rv });
  } else if (id === 2) {
    // 2) Fofo / Conto de Fadas: caixinha de música doce + brilho cintilante
    noise(0.45, { f: 320, type: 'lowpass', vol: 0.07 });
    [72, 76, 79, 84, 88].forEach((m, i) => {
      tone(midi(m), midi(m), 1.1, { type: 'sine', vol: 0.045, t: 0.12 + i * 0.11, out: rv });
      tone(midi(m) * 2, midi(m) * 2, 0.45, { type: 'triangle', vol: 0.012, t: 0.12 + i * 0.11, out: rv });
    });
  } else if (id === 3) {
    // 3) Terror / Hotel Serra Gelada: dobradiça enferrujada + chiado de rádio + corda dissonante grave
    tone(880, 310, 0.45, { type: 'sawtooth', vol: 0.018, out: rv });
    noise(0.55, { f: 1900, type: 'bandpass', q: 2.8, vol: 0.05, t: 0.08 });
    tone(65.4, 61.7, 2.2, { type: 'sawtooth', vol: 0.045, t: 0.2, out: rv });
    tone(92.5, 90.0, 2.1, { type: 'triangle', vol: 0.035, t: 0.25, out: rv });
  } else if (id === 4) {
    // 4) Noir / O Aposentado: trava de maleta + estrondo grave de trovão na chuva
    tone(640, 210, 0.06, { type: 'triangle', vol: 0.05 });
    noise(0.18, { f: 2600, type: 'highpass', vol: 0.05, t: 0.18 });
    noise(2.0, { f: 135, type: 'lowpass', vol: 0.24, t: 0.22, out: rv });
    tone(55, 41.2, 1.8, { type: 'triangle', vol: 0.08, t: 0.3, out: rv });
  } else if (id === 5) {
    // 5) Gibi Zumbi / TOCA...!: pancada dupla + ferrolho de aço correndo + acorde rasgado
    tone(115, 48, 0.14, { type: 'sine', vol: 0.16 });
    noise(0.22, { f: 950, type: 'bandpass', q: 2.2, vol: 0.1, t: 0.08 });
    [52, 59, 64].forEach((m) => tone(midi(m), midi(m) * 0.99, 1.1, { type: 'sawtooth', vol: 0.028, t: 0.35, out: rv }));
  } else {
    // 6) Estrada / Tá Chegando?: clique + flash de câmera 35mm + acorde nostálgico 16-bits
    noise(0.045, { f: 3400, type: 'highpass', vol: 0.16 });
    noise(0.07, { f: 1250, type: 'bandpass', vol: 0.12, t: 0.06 });
    [62, 66, 69, 74].forEach((m, i) => {
      tone(midi(m), midi(m), 0.95, { type: 'triangle', vol: 0.04, t: 0.2 + i * 0.09, out: rv });
    });
  }
}

async function triggerBookOpenAudio(storyId) {
  const customUrl = await probeCustomBookOpenSfx(storyId);
  if (customUrl) {
    try {
      const au = new Audio(customUrl);
      au.volume = 0.82;
      await au.play();
      return;
    } catch {}
  }
  playProceduralBookOpenFoley(storyId);
}

export function openBook({ storyId, title, subtitle, skin, onCancel }) {
  return new Promise((resolve) => {
    const sId = String(storyId || '1');
    const idNum = Number(sId) || 1;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const ov = document.createElement('div');
    ov.className = 'bk2';
    ov.dataset.story = sId;
    ov.style.setProperty('--leather', skin.leather);
    ov.style.setProperty('--gold', skin.gold);
    ov.style.setProperty('--light', skin.light);

    // Já verifica em background se existe /sfx/book_open_N.mp3|.wav
    probeCustomBookOpenSfx(sId);

    // Pré-carrega capa (book_N_cover.webp) E folha aberta real (book_N_spread.webp)
    const coverImg = new Image();
    coverImg.onload = () => {
      ov.style.setProperty('--cover', `url("${coverImg.src}")`);
      ov.classList.add('has-cover');
    };
    coverImg.src = `/cave/book_${sId}_cover.webp`;

    const spreadImg = new Image();
    spreadImg.onload = () => {
      ov.style.setProperty('--spread-art', `url("${spreadImg.src}")`);
      ov.classList.add('has-spread-art');
    };
    spreadImg.src = `/cave/book_${sId}_spread.webp`;

    const safeTitle = String(title || '');
    const safeSub = String(subtitle || '');

    ov.innerHTML = `
      <div class="bk2-spotlight"></div>
      <canvas class="bk2-fx" aria-hidden="true"></canvas>
      <div class="bk2-flash" aria-hidden="true"></div>
      <div class="bk2-vig"></div>
      <div class="bk2-scene">
        <div class="bk2-tilt">
          <div class="bk2-book">
            <div class="bk2-backboard"></div>
            <div class="bk2-pageblock"></div>
            <div class="bk2-inside">
              <div class="bk2-gutter-right"></div>
              <div class="bk2-page-etch">
                <span class="bk2-etch-kicker">${safeSub}</span>
                <strong class="bk2-etch-title">${safeTitle}</strong>
                <i class="bk2-etch-rule"></i>
                <div class="bk2-etch-prose">
                  <span></span><span></span><span></span><span></span><span></span>
                </div>
              </div>
            </div>
            <div class="bk2-leaves" aria-hidden="true">
              <div class="bk2-leaf" style="--lf:0"></div>
              <div class="bk2-leaf" style="--lf:1"></div>
              <div class="bk2-leaf" style="--lf:2"></div>
              <div class="bk2-leaf" style="--lf:3"></div>
            </div>
            <div class="bk2-cover">
              <div class="bk2-cover-front">
                <div class="bk2-frame">
                  <div class="bk2-num"></div>
                  <img src="/cave/book_${sId}_closed.png" alt="" class="bk2-emblem" />
                  <div class="bk2-title">${safeTitle}</div>
                  <div class="bk2-orn">✦ ✦ ✦</div>
                </div>
                <div class="bk2-cover-fx" aria-hidden="true"></div>
              </div>
              <div class="bk2-cover-back">
                <div class="bk2-left-sheet">
                  <div class="bk2-exlibris">
                    <span>EX · LIBRIS</span>
                    <strong>${safeTitle}</strong>
                  </div>
                  <div class="bk2-gutter-left"></div>
                </div>
              </div>
            </div>
            <div class="bk2-spine"></div>
          </div>
        </div>
        <div class="bk2-shadow"></div>
      </div>
      <div class="bk2-meta">
        <div class="bk2-sub">${safeSub}</div>
        <div class="bk2-actions">
          <button type="button" class="bk2-open">▸ abrir o livro</button>
          <button type="button" class="bk2-cancel">voltar pra caverna</button>
        </div>
      </div>
      <div class="bk2-curtain"></div>`;

    document.body.appendChild(ov);
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('in')));
    setTimeout(() => { try { prepareBookReverb(); } catch {} }, 400);

    // Hover unificado (passar o mouse no livro OU no botão "abrir o livro" ativa o hover temático daquele livro!)
    const bookEl = ov.querySelector('.bk2-book');
    const openBtn = ov.querySelector('.bk2-open');
    let hovering = false;
    let opened = false;
    let openAt = 0;
    const setHover = (v) => {
      if (opened) return;
      hovering = v;
      ov.classList.toggle('is-hovered', v);
    };
    [bookEl, openBtn].forEach((el) => {
      el?.addEventListener('pointerenter', () => setHover(true));
      el?.addEventListener('pointerleave', () => setHover(false));
    });

    // Partículas/efeitos temáticos exclusivos por livro no canvas (SÓ aparecem no hover e na abertura, zero bolas genéricas!)
    const fxCv = ov.querySelector('.bk2-fx');
    const fg = fxCv.getContext('2d');
    let fxAlive = true;
    const particles = [];
    const spawnParticle = (burst = false) => {
      const W = fxCv.width || innerWidth;
      const H = fxCv.height || innerHeight;
      const cx = W * 0.5;
      const cy = H * 0.44;
      if (idNum === 1) {
        // 1: Cristais de gelo e flocos angulares soprados em diagonal
        particles.push({
          x: burst ? cx + (Math.random() - 0.5) * 180 : Math.random() * W * 0.8,
          y: burst ? cy + (Math.random() - 0.5) * 220 : -12,
          vx: (burst ? 3.2 : 1.7) + Math.random() * 2.4,
          vy: (burst ? -0.6 + Math.random() * 2.8 : 1.9 + Math.random() * 2.2),
          sz: 2.5 + Math.random() * 3.8,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.08,
          life: 1,
          decay: burst ? 0.016 : 0.009,
        });
      } else if (idNum === 2) {
        // 2: Estrelinhas 4-pontas (✦) e confetes fofos subindo ao redor do livro
        particles.push({
          x: cx + (Math.random() - 0.5) * (burst ? 290 : 230),
          y: cy + (Math.random() - 0.5) * (burst ? 260 : 210),
          vx: (Math.random() - 0.5) * (burst ? 3.2 : 0.7),
          vy: -(0.6 + Math.random() * (burst ? 2.6 : 1.1)),
          sz: (burst ? 6 : 4.5) + Math.random() * 6,
          ph: Math.random() * 6.28,
          pink: Math.random() < 0.45,
          life: 1,
          decay: burst ? 0.015 : 0.014,
        });
      } else if (idNum === 3) {
        // 3: Flocos irregulares de cinza fria (Silent Hill) caindo devagar no breu
        particles.push({
          x: cx + (Math.random() - 0.5) * (burst ? 420 : 320),
          y: burst ? cy + (Math.random() - 0.5) * 260 : cy - 190 + Math.random() * 60,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (burst ? -0.8 + Math.random() * 1.8 : 0.55 + Math.random() * 0.85),
          sz: 1.8 + Math.random() * 2.8,
          ph: Math.random() * 6.28,
          life: 1,
          decay: 0.008,
        });
      } else if (idNum === 4) {
        // 4: Traços finos de chuva noturna noir cortando a luz vermelha/âmbar
        particles.push({
          x: Math.random() * (W + 140) - 40,
          y: -30,
          vx: -2.4,
          vy: 14 + Math.random() * 7,
          len: 16 + Math.random() * 22,
          red: Math.random() < 0.35,
          life: 1,
          decay: 0.022,
        });
      } else if (idNum === 5) {
        // 5: Linhas radiais de impacto de HQ pulp saindo detrás do livro
        const ang = Math.random() * Math.PI * 2;
        particles.push({
          ang,
          r0: (burst ? 75 : 105) + Math.random() * 35,
          len: (burst ? 70 : 32) + Math.random() * (burst ? 95 : 36),
          w: 1.5 + Math.random() * 2.2,
          yel: Math.random() < 0.55,
          life: 1,
          decay: burst ? 0.035 : 0.055,
        });
      } else {
        // 6: Faixas horizontais quentes de pôr do sol 16-bits / poeira dourada de estrada
        particles.push({
          x: cx + (Math.random() - 0.5) * (burst ? 360 : 260),
          y: cy + 120 - Math.random() * 220,
          vx: (burst ? 1.8 : 0.8) * (Math.random() < 0.5 ? -1 : 1),
          vy: -(0.35 + Math.random() * 0.7),
          w: (burst ? 22 : 12) + Math.random() * 18,
          h: 2 + Math.floor(Math.random() * 2) * 2,
          col: Math.random() < 0.5 ? '#ffd27a' : '#ff8a4c',
          life: 1,
          decay: 0.018,
        });
      }
    };

    const drawStar4 = (x, y, r) => {
      fg.beginPath();
      fg.moveTo(x, y - r);
      fg.quadraticCurveTo(x, y, x + r, y);
      fg.quadraticCurveTo(x, y, x, y + r);
      fg.quadraticCurveTo(x, y, x - r, y);
      fg.quadraticCurveTo(x, y, x, y - r);
      fg.closePath();
      fg.fill();
    };

    const renderFx = () => {
      if (!fxAlive) return;
      if (fxCv.width !== innerWidth || fxCv.height !== innerHeight) {
        fxCv.width = innerWidth;
        fxCv.height = innerHeight;
      }
      const W = fxCv.width;
      const H = fxCv.height;
      fg.clearRect(0, 0, W, H);

      const active = (hovering || opened) && !reduce;
      if (active) {
        const rate = opened ? 3 : idNum === 4 ? 3 : idNum === 5 ? (Math.random() < 0.45 ? 2 : 0) : 1;
        for (let i = 0; i < rate; i++) {
          if (particles.length < 95) spawnParticle(opened && performance.now() - openAt < 900);
        }
      }

      // 1: Feixe de holofote militar varrendo no hover/abertura da Fronteira
      if (idNum === 1 && (hovering || opened)) {
        const t = performance.now() / 1000;
        const sweep = Math.sin(t * (opened ? 2.6 : 1.15)) * 0.42;
        fg.save();
        fg.translate(W * 0.5 + sweep * W * 0.28, -40);
        const grad = fg.createLinearGradient(0, 0, 0, H * 0.92);
        grad.addColorStop(0, opened ? 'rgba(186, 230, 253, 0.22)' : 'rgba(186, 230, 253, 0.12)');
        grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        fg.fillStyle = grad;
        fg.beginPath();
        fg.moveTo(-26, 0);
        fg.lineTo(26, 0);
        fg.lineTo(150, H * 0.95);
        fg.lineTo(-150, H * 0.95);
        fg.closePath();
        fg.fill();
        fg.restore();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        if (idNum === 1) {
          p.x += p.vx; p.y += p.vy; p.rot += p.vr;
          fg.save();
          fg.translate(p.x, p.y);
          fg.rotate(p.rot);
          fg.strokeStyle = `rgba(210, 244, 255, ${p.life * 0.78})`;
          fg.lineWidth = 1.2;
          fg.beginPath();
          fg.moveTo(-p.sz, 0); fg.lineTo(p.sz, 0);
          fg.moveTo(0, -p.sz); fg.lineTo(0, p.sz);
          fg.stroke();
          fg.restore();
        } else if (idNum === 2) {
          p.x += p.vx + Math.sin(performance.now() * 0.004 + p.ph) * 0.25;
          p.y += p.vy;
          const tw = 0.55 + 0.45 * Math.sin(performance.now() * 0.01 + p.ph);
          fg.fillStyle = p.pink
            ? `rgba(251, 182, 218, ${p.life * tw * 0.9})`
            : `rgba(254, 240, 138, ${p.life * tw * 0.95})`;
          drawStar4(p.x, p.y, p.sz * (0.7 + tw * 0.35));
        } else if (idNum === 3) {
          p.x += p.vx + Math.sin(performance.now() * 0.002 + p.ph) * 0.3;
          p.y += p.vy;
          fg.fillStyle = `rgba(205, 210, 208, ${p.life * 0.42})`;
          fg.fillRect(p.x, p.y, p.sz, p.sz * 0.7);
        } else if (idNum === 4) {
          p.x += p.vx; p.y += p.vy;
          fg.strokeStyle = p.red
            ? `rgba(248, 113, 113, ${p.life * 0.36})`
            : `rgba(200, 215, 235, ${p.life * 0.28})`;
          fg.lineWidth = 1.15;
          fg.beginPath();
          fg.moveTo(p.x, p.y);
          fg.lineTo(p.x + p.vx * 1.1, p.y + p.len);
          fg.stroke();
        } else if (idNum === 5) {
          const cx = W * 0.5; const cy = H * 0.44;
          fg.strokeStyle = p.yel
            ? `rgba(250, 204, 21, ${p.life * 0.75})`
            : `rgba(239, 68, 68, ${p.life * 0.7})`;
          fg.lineWidth = p.w;
          fg.beginPath();
          fg.moveTo(cx + Math.cos(p.ang) * p.r0, cy + Math.sin(p.ang) * p.r0);
          fg.lineTo(cx + Math.cos(p.ang) * (p.r0 + p.len), cy + Math.sin(p.ang) * (p.r0 + p.len));
          fg.stroke();
        } else {
          p.x += p.vx; p.y += p.vy;
          fg.fillStyle = p.col;
          fg.globalAlpha = p.life * 0.72;
          fg.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.w), p.h);
          fg.globalAlpha = 1;
        }
      }

      requestAnimationFrame(renderFx);
    };
    renderFx();

    // Inclinação 3D sutil seguindo o mouse enquanto o livro está fechado na mão
    const tiltEl = ov.querySelector('.bk2-tilt');
    const onMove = (e) => {
      if (opened || reduce || !tiltEl) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      tiltEl.style.setProperty('--mx', `${(nx * 6.5).toFixed(2)}deg`);
      tiltEl.style.setProperty('--my', `${(-ny * 5).toFixed(2)}deg`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let done = false;
    const cleanupListeners = () => {
      fxAlive = false;
      window.removeEventListener('keydown', kd);
      window.removeEventListener('pointermove', onMove);
    };
    const kd = (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      if (e.key === 'Escape') cancel();
    };
    window.addEventListener('keydown', kd);
    activeBook = {
      abort() {
        done = true;
        cleanupListeners();
        ov.remove();
      },
    };

    function cancel() {
      if (done) return;
      done = true;
      cleanupListeners();
      ov.classList.add('gone');
      setTimeout(() => ov.remove(), 550);
      onCancel?.();
    }

    function open() {
      if (done) return;
      done = true;
      opened = true;
      openAt = performance.now();
      ov.classList.remove('is-hovered');
      window.removeEventListener('keydown', kd);
      window.removeEventListener('pointermove', onMove);
      if (tiltEl) {
        tiltEl.style.setProperty('--mx', '0deg');
        tiltEl.style.setProperty('--my', '0deg');
      }
      if (!reduce) {
        for (let i = 0; i < 18; i++) spawnParticle(true);
      }
      triggerBookOpenAudio(sId);
      ov.classList.add('opening'); // centraliza o livro, dispara o efeito exclusivo do livro e folheia as 4 páginas
      setTimeout(() => ov.classList.add('diving'), reduce ? 60 : 1320); // câmera mergulha direto na página aberta
      setTimeout(() => ov.classList.add('curtain'), reduce ? 120 : 1900); // dissolve cinematográfico
      setTimeout(() => {
        fxAlive = false;
        if (!ov.isConnected) return;
        activeBook = null;
        resolve(ov);
      }, reduce ? 260 : 2400);
    }

    openBtn.addEventListener('click', open);
    bookEl.addEventListener('click', open);
    ov.querySelector('.bk2-cancel').addEventListener('click', cancel);
  });
}
export function fadeOutBook(ov) {
  if (!ov) return;
  ov.classList.add('gone');
  setTimeout(() => ov.remove(), 950);
}

// ------------------------------------------------------------------ 2) TÍTULO + HISTORINHA DE CADA CONTO
const THEMES = {
  // Livro I — posto de fronteira na nevasca, holofote, concreto e carimbo vermelho
  fronteira: {
    font: 'https://fonts.googleapis.com/css2?family=Stardos+Stencil:wght@700&family=Special+Elite&display=swap',
    music: { drone: [55, 82.4], droneType: 'sawtooth', cutoff: 300, notes: [57, 60, 64, 62, 60, 57, 55, 57], noteType: 'triangle', every: 1.6, vol: 0.05, wind: true },
    draw(g, w, h, t) {
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0b0e13'); sky.addColorStop(1, '#262a2f'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
      // holofote varrendo
      const a = Math.sin(t * 0.5) * 0.6 - 1.57;
      g.save(); g.globalCompositeOperation = 'lighter';
      const lg = g.createRadialGradient(w * 0.78, h * 0.38, 4, w * 0.78, h * 0.38, w * 0.9);
      lg.addColorStop(0, 'rgba(255,240,190,0.35)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
      g.fillStyle = lg; g.beginPath(); g.moveTo(w * 0.78, h * 0.38); g.arc(w * 0.78, h * 0.38, w * 0.9, a - 0.13, a + 0.13); g.closePath(); g.fill();
      g.restore();
      // torre do holofote
      g.fillStyle = '#16191d'; g.fillRect(w * 0.77, h * 0.38, w * 0.02, h * 0.4); g.fillRect(w * 0.75, h * 0.36, w * 0.06, h * 0.03);
      // muro com arame
      g.fillStyle = '#3a3e44'; g.fillRect(0, h * 0.6, w, h * 0.18);
      for (let x = 0; x < w; x += w / 14) { g.fillStyle = '#30343a'; g.fillRect(x, h * 0.6, 2, h * 0.18); }
      g.strokeStyle = '#54585e'; g.lineWidth = 1; g.beginPath();
      for (let x = 0; x < w; x += 6) { g.moveTo(x, h * 0.585 + Math.sin(x) * 2); g.lineTo(x + 6, h * 0.585 - Math.sin(x) * 2); } g.stroke();
      // cabine do posto com a janela acesa
      g.fillStyle = '#22262b'; g.fillRect(w * 0.18, h * 0.42, w * 0.2, h * 0.36);
      g.fillStyle = '#4a2020'; g.fillRect(w * 0.16, h * 0.4, w * 0.24, h * 0.04);
      const flick = 0.85 + Math.sin(t * 11) * 0.05;
      g.fillStyle = `rgba(232,196,106,${flick})`; g.fillRect(w * 0.21, h * 0.49, w * 0.14, h * 0.1);
      g.fillStyle = '#0e1013'; g.fillRect(w * 0.27, h * 0.5, w * 0.03, h * 0.09);
      g.fillStyle = '#c8b070'; g.font = `${Math.round(h * 0.035)}px "Stardos Stencil", monospace`; g.fillText('POSTO 04', w * 0.205, h * 0.435);
      // cancela listrada
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e8e2d0' : '#a02020'; g.fillRect(w * 0.38 + i * w * 0.03, h * 0.63, w * 0.03, h * 0.015); }
      // chão de neve
      g.fillStyle = '#c8ccd0'; g.fillRect(0, h * 0.78, w, h * 0.22);
      // fila de vultos esperando
      for (let i = 0; i < 6; i++) { const x = w * (0.52 + i * 0.07); g.fillStyle = '#181a1e'; g.fillRect(x, h * 0.66, w * 0.02, h * 0.12); g.beginPath(); g.arc(x + w * 0.01, h * 0.65, w * 0.012, 0, 7); g.fill(); }
      snow(g, w, h, t, 120, 1.2);
    },
  },
  // Livro II — teatrinho de papelão: cortina de veludo abrindo sobre o reino cor-de-rosa
  fadas: {
    font: 'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700&family=Special+Elite&display=swap',
    bg: '/story2/scenes/tavern.webp',
    music: { drone: [], notes: [79, 83, 86, 84, 83, 79, 81, 76, 79, 83, 88, 86], noteType: 'sine', every: 0.42, vol: 0.05, waltz: true, detune: 9 },
    draw(g, w, h, t, img) {
      if (img) { const k = Math.max(w / img.width, h / img.height); g.filter = 'blur(2px) saturate(1.2)'; g.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k); g.filter = 'none'; g.fillStyle = 'rgba(60,10,40,0.45)'; g.fillRect(0, 0, w, h); }
      else { const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#3a1040'); sky.addColorStop(1, '#f0a0c8'); g.fillStyle = sky; g.fillRect(0, 0, w, h); }
      // holofote do teatro
      g.save(); g.globalCompositeOperation = 'lighter';
      const sp = g.createRadialGradient(w * 0.5, h * 0.55, 10, w * 0.5, h * 0.55, w * 0.45); sp.addColorStop(0, 'rgba(255,220,240,0.35)'); sp.addColorStop(1, 'rgba(255,220,240,0)'); g.fillStyle = sp; g.fillRect(0, 0, w, h);
      g.restore();
      // cortinas abrindo
      const open = Math.min(1, t / 3.2); const cw = w * (0.5 - 0.36 * open);
      const curtain = (x0, dir) => {
        const cg = g.createLinearGradient(x0, 0, x0 + cw * dir, 0); cg.addColorStop(0, '#5a0a1e'); cg.addColorStop(1, '#a01838');
        g.fillStyle = cg; g.fillRect(dir > 0 ? x0 : x0 - cw, 0, cw, h);
        for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect((dir > 0 ? x0 : x0 - cw) + (cw / 6) * k, 0, 3, h); }
      };
      curtain(0, 1); curtain(w, -1);
      g.fillStyle = '#7a0c24'; g.fillRect(0, 0, w, h * 0.08); g.fillStyle = '#e8c46a'; g.fillRect(0, h * 0.08, w, 3);
      // purpurina
      for (let i = 0; i < 40; i++) { const x = (i * 97 + t * 20 * ((i % 3) + 1)) % w; const y = (i * 53 + t * 30) % h; const tw = (Math.sin(t * 4 + i) + 1) / 2; g.fillStyle = `rgba(255,${200 + (i % 50)},230,${tw})`; g.fillRect(x, y, 2, 2); }
    },
  },
  // Livro IV — noite de chuva, letreiro de néon piscando, asfalto molhado
  noir: {
    font: 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Special+Elite&display=swap',
    music: { drone: [41.2, 61.7], droneType: 'sawtooth', cutoff: 220, notes: [52, 0, 55, 0, 50, 0, 47, 0], noteType: 'triangle', every: 0.9, vol: 0.06, pulse: true },
    draw(g, w, h, t) {
      g.fillStyle = '#07070a'; g.fillRect(0, 0, w, h);
      // prédios
      for (let i = 0; i < 9; i++) { const bw = w * (0.08 + (i % 3) * 0.03); const bh = h * (0.35 + ((i * 37) % 30) / 100); const x = (i / 9) * w; g.fillStyle = '#101016'; g.fillRect(x, h * 0.7 - bh, bw, bh); for (let r = 0; r < 8; r++) for (let c2 = 0; c2 < 3; c2++) if ((i * 7 + r * 3 + c2) % 5 === 0) { g.fillStyle = 'rgba(232,180,90,0.5)'; g.fillRect(x + 4 + c2 * bw / 3.2, h * 0.7 - bh + 8 + r * bh / 9, 3, 4); } }
      // letreiro de néon do hotel
      const on = Math.sin(t * 13) > -0.7 || Math.sin(t * 2.3) > 0;
      g.save(); g.shadowColor = '#ff3040'; g.shadowBlur = on ? 18 : 0; g.fillStyle = on ? '#ff5060' : '#3a1418';
      g.font = `${Math.round(h * 0.07)}px "Bebas Neue", sans-serif`; g.fillText('HOTEL PALÁCIO', w * 0.62, h * 0.3); g.restore();
      // rua molhada com reflexo
      g.fillStyle = '#0c0c10'; g.fillRect(0, h * 0.7, w, h * 0.3);
      g.save(); g.globalAlpha = 0.25; g.scale(1, -1); g.translate(0, -h * 1.4); g.fillStyle = on ? '#ff5060' : '#3a1418'; g.font = `${Math.round(h * 0.07)}px "Bebas Neue", sans-serif`; g.fillText('HOTEL PALÁCIO', w * 0.62, h * 0.3 + Math.sin(t * 3) * 2); g.restore();
      // o Opala parado com farol
      g.fillStyle = '#141418'; g.fillRect(w * 0.1, h * 0.72, w * 0.26, h * 0.07); g.fillRect(w * 0.15, h * 0.67, w * 0.14, h * 0.06);
      g.fillStyle = '#f0e0a0'; g.fillRect(w * 0.35, h * 0.735, w * 0.012, h * 0.02);
      const fl = g.createLinearGradient(w * 0.36, 0, w * 0.7, 0); fl.addColorStop(0, 'rgba(255,240,190,0.25)'); fl.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = fl; g.beginPath(); g.moveTo(w * 0.36, h * 0.735); g.lineTo(w * 0.75, h * 0.68); g.lineTo(w * 0.75, h * 0.82); g.closePath(); g.fill();
      // chuva
      g.strokeStyle = 'rgba(180,190,220,0.35)'; g.lineWidth = 1; g.beginPath();
      for (let i = 0; i < 140; i++) { const x = (i * 71 + t * 90) % (w + 40) - 20; const y = (i * 37 + t * 620) % h; g.moveTo(x, y); g.lineTo(x - 3, y + 12); } g.stroke();
    },
  },
  // Livro V — gibi de banca (as páginas da história em caixa de narração)
  gibi: {
    font: 'https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap',
    music: { drone: [], notes: [64, 67, 69, 67, 64, 62, 60, 62], noteType: 'square', every: 0.5, vol: 0.025 },
    draw(g, w, h, t) {
      g.fillStyle = '#0d2a36'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < w; x += 8) { g.fillStyle = 'rgba(42,163,196,0.25)'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
      g.save(); g.shadowColor = '#d2344a'; g.shadowBlur = Math.sin(t * 6) > -0.8 ? 22 : 0; g.fillStyle = Math.sin(t * 6) > -0.8 ? '#d2344a' : '#4a1a22';
      g.font = `${Math.round(h * 0.12)}px Bangers, Impact, sans-serif`; g.fillText('SAIDEIRA', w * 0.34, h * 0.3); g.restore();
      // mãos roxas embaixo da porta de aço
      g.fillStyle = '#8a9aa2'; g.fillRect(w * 0.1, h * 0.36, w * 0.8, h * 0.44);
      for (let y = h * 0.38; y < h * 0.8; y += 10) { g.fillStyle = '#141414'; g.fillRect(w * 0.1, y, w * 0.8, 2); }
      g.fillStyle = '#0a1a20'; g.fillRect(w * 0.1, h * 0.8, w * 0.8, h * 0.04);
      for (let i = 0; i < 9; i++) { const x = w * (0.14 + i * 0.085); const r = Math.sin(t * 4 + i) * 4; g.fillStyle = '#9a7aba'; g.fillRect(x, h * 0.8, w * 0.025, h * 0.06 + r); g.beginPath(); g.arc(x + w * 0.012, h * 0.87 + r, w * 0.016, 0, 7); g.fill(); g.strokeStyle = '#141414'; g.lineWidth = 2; g.stroke(); }
      g.fillStyle = '#c9b98a'; g.fillRect(0, h * 0.9, w, h * 0.1);
    },
  },
  // Livro VI — pôr do sol de cartucho em faixas, coqueiro e a estrada
  cartucho: {
    font: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap',
    music: { drone: [], notes: [69, 72, 76, 74, 72, 69, 67, 64], noteType: 'square', every: 0.32, vol: 0.03, bass: true },
    draw(g, w, h, t) {
      const bands = ['#2b1b4a', '#5a2a6a', '#c2457a', '#f29b4b', '#ffd27a'];
      bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h * 0.55) / bands.length, w, h * 0.55 / bands.length + 1); });
      g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(w * 0.5, h * 0.55, h * 0.16, Math.PI, 0); g.fill();
      for (let i = 0; i < 5; i++) { g.fillStyle = bands[2]; g.fillRect(w * 0.34, h * 0.42 + i * 9, w * 0.32, 3 + i); }
      g.fillStyle = '#4fa3d9'; g.fillRect(0, h * 0.55, w, h * 0.06);
      g.fillStyle = '#2e6a3a'; g.fillRect(0, h * 0.61, w, h * 0.39);
      // estrada em perspectiva
      g.fillStyle = '#44444e'; g.beginPath(); g.moveTo(w * 0.47, h * 0.61); g.lineTo(w * 0.53, h * 0.61); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.closePath(); g.fill();
      const off = (t * 2) % 1;
      for (let i = 0; i < 8; i++) { const k = ((i + off) / 8) ** 2; const y = h * 0.61 + k * h * 0.39; g.fillStyle = '#f0f0f0'; g.fillRect(w * 0.5 - 1 - k * 4, y, 2 + k * 8, 2 + k * 10); }
      // coqueiros em silhueta
      for (const [x, s] of [[0.12, 1], [0.86, 1.2], [0.24, 0.7]]) { g.fillStyle = '#1a0e24'; g.fillRect(w * x, h * (0.61 - 0.25 * s), 4 * s, h * 0.25 * s); for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(w * x + 2 + Math.cos(k) * 14 * s, h * (0.61 - 0.25 * s) + Math.sin(k) * 4, 16 * s, 3 * s, k, 0, 7); g.fill(); } }
      // a perua bege de trás
      const by = Math.sin(t * 10) * 1;
      g.fillStyle = '#d8c8a0'; g.fillRect(w * 0.44, h * 0.82 + by, w * 0.12, h * 0.08); g.fillStyle = '#2a3a4a'; g.fillRect(w * 0.455, h * 0.83 + by, w * 0.09, h * 0.03); g.fillStyle = '#e83030'; g.fillRect(w * 0.44, h * 0.87 + by, w * 0.015, h * 0.012); g.fillRect(w * 0.545, h * 0.87 + by, w * 0.015, h * 0.012);
    },
  },
};
// IV, V e VI ganharam aberturas caprichadas em storyTitles.js (substituem as versões simples acima)
Object.assign(THEMES, TITLE_THEMES);

function snow(g, w, h, t, n, sp) {
  g.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < n; i++) { const x = ((i * 97.3) + t * 18 * sp + Math.sin(t + i) * 10) % w; const y = ((i * 53.7) + t * 40 * sp * (0.5 + (i % 5) / 5)) % h; g.fillRect(x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1); }
}
function startMusic(m) {
  const c = ac(); if (!c || !m) return null;
  const out = c.createGain(); out.gain.setValueAtTime(0.0001, c.currentTime); out.gain.exponentialRampToValueAtTime(0.9, c.currentTime + 2.5); out.connect(c.destination);
  const srcs = [];
  if (m.drone?.length) {
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = m.cutoff || 300; lp.connect(out);
    for (const f of m.drone) { const o = c.createOscillator(); o.type = m.droneType || 'sine'; o.frequency.value = f; const g = c.createGain(); g.gain.value = 0.05; o.connect(g); g.connect(lp); o.start(); srcs.push(o); }
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07; const lg = c.createGain(); lg.gain.value = (m.cutoff || 300) * 0.4; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); srcs.push(lfo);
  }
  if (m.wind) {
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.985 + (Math.random() * 2 - 1) * 0.015; d[i] = l * 6; }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; const g = c.createGain(); g.gain.value = 0.12; s.connect(g); g.connect(out); s.start(); srcs.push(s);
  }
  const dl = c.createDelay(); dl.delayTime.value = 0.33; const fb = c.createGain(); fb.gain.value = 0.35; dl.connect(fb); fb.connect(dl); dl.connect(out);
  let i = 0; let tm = null;
  const tick = () => {
    if (c.state === 'running') {
      const n = m.notes[i % m.notes.length]; i += 1;
      if (n) {
        const f = midi(n) * (m.detune ? Math.pow(2, ((Math.random() - 0.5) * m.detune) / 1200) : 1);
        tone(f, f, m.every * 2.2, { type: m.noteType, vol: m.vol, out });
        tone(f, f, m.every * 2.2, { type: 'sine', vol: m.vol * 0.5, out: dl });
        if (m.bass && i % 2 === 1) tone(f / 4, f / 4, m.every * 1.6, { type: 'triangle', vol: m.vol * 2.5, out });
        if (m.waltz && i % 3 === 1) tone(f / 4, f / 4, m.every * 2, { type: 'triangle', vol: m.vol * 0.8, out });
        if (m.pulse) tone(55, 40, 0.25, { type: 'sine', vol: 0.12, out });
      }
    }
    tm = setTimeout(tick, m.every * 1000 * (m.waltz ? 1 : 1 + (Math.random() - 0.5) * 0.1));
  };
  tick();
  return {
    // abaixa a música enquanto o log fala por cima e depois volta
    duck(level = 0.3, ms = 6000) { const now = c.currentTime; out.gain.cancelScheduledValues(now); out.gain.setTargetAtTime(0.9 * level, now, 0.25); clearTimeout(this._dk); this._dk = setTimeout(() => { try { out.gain.setTargetAtTime(0.9, c.currentTime, 0.8); } catch {} }, ms); },
    stop(fade = 1.5) { clearTimeout(tm); clearTimeout(this._dk); out.gain.cancelScheduledValues(c.currentTime); out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), c.currentTime); out.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + fade); setTimeout(() => srcs.forEach((s) => { try { s.stop(); } catch {} }), fade * 1000 + 200); } };
}

// tela de título + páginas da história; resolve quando o jogador entra no conto
const BG_CACHE = {};
export function preloadIntro(theme) {
  const T = THEMES[theme]; if (!T) return;
  if (T.font && !document.querySelector(`link[data-si="${theme}"]`)) {
    const lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = T.font; lk.dataset.si = theme; document.head.appendChild(lk);
  }
  if (T.bg && !BG_CACHE[T.bg]) { const im = new Image(); im.src = T.bg; BG_CACHE[T.bg] = im; }
  Object.values(T.imgs || {}).forEach((u) => { if (!BG_CACHE[u]) { const im = new Image(); im.src = u; BG_CACHE[u] = im; } });
}
// sons curtos que as aberturas pedem (trovão do noir, batida do gibi, clique da câmera, VS)
const INTRO_SFX = {
  trovao: () => { noise(0.25, { f: 2200, type: 'highpass', vol: 0.08 }); noise(2.6, { f: 110, type: 'lowpass', vol: 0.55, t: 0.5 }); noise(1.4, { f: 260, type: 'lowpass', vol: 0.25, t: 0.7 }); },
  batida: () => { tone(110, 45, 0.3, { type: 'sine', vol: 0.35 }); noise(0.2, { f: 600, type: 'lowpass', vol: 0.35 }); noise(0.25, { f: 3500, type: 'highpass', vol: 0.06, t: 0.02 }); },
  clique: () => { noise(0.04, { f: 3000, type: 'highpass', vol: 0.25 }); noise(0.06, { f: 1200, vol: 0.18, t: 0.07 }); tone(1800, 1800, 0.05, { type: 'square', vol: 0.02, t: 0.12 }); },
  vs: () => { tone(220, 110, 0.5, { type: 'sawtooth', vol: 0.06 }); tone(330, 165, 0.5, { type: 'square', vol: 0.04 }); noise(0.4, { f: 800, vol: 0.2 }); },
};
export function storyIntro({ theme, kicker, titleLines, sub, tagline, foot, pages, skipTitle = false, onBack, onTitle, onPage }) {
  const T = THEMES[theme];
  preloadIntro(theme);
  return new Promise((resolve) => {
    const root = document.createElement('div');
    root.className = `si si-${theme}`;
    root.innerHTML = `<canvas class="si-bg" width="${T.res || 640}" height="360"></canvas><div class="si-vig"></div><div class="operator-feed si-operator-feed log-idle"><span class="operator-tag">log</span><span class="si-operator-msg" data-operator-overlay="si"></span></div><div class="si-layer"></div><div class="si-wake"></div>`;
    root.classList.add('in');
    document.body.appendChild(root);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('awake')));
    const cv = root.querySelector('.si-bg'); const g = cv.getContext('2d');
    let img = null;
    if (T.bg) { const im = BG_CACHE[T.bg]; if (im?.complete && im.naturalWidth) img = im; else if (im) im.addEventListener('load', () => { img = im; }, { once: true }); }
    let alive = true; const t0 = performance.now();
    // estado que a abertura enxerga: imagens, página da historinha, sons
    const X = { imgs: {}, mode: skipTitle ? 'pages' : 'title', page: 0, pageAt: 0, dt: 0.016, sfx: (n) => INTRO_SFX[n]?.() };
    Object.entries(T.imgs || {}).forEach(([k, u]) => {
      const im = BG_CACHE[u];
      if (im?.complete && im.naturalWidth) X.imgs[k] = im; else im?.addEventListener('load', () => { X.imgs[k] = im; }, { once: true });
    });
    const nowS = () => (performance.now() - t0) / 1000;
    let lastS = 0;
    const loop = () => {
      if (!alive) return;
      // o desenho segue o formato da janela (nada esticado)
      const cw = T.res || 640;
      const hh = Math.round(cw * Math.min(2.4, Math.max(0.42, innerHeight / Math.max(1, innerWidth)))); // celular alto: desenha mais alto em vez de cortar os lados
      if (cv.height !== hh) cv.height = hh;
      const s = nowS(); X.dt = Math.min(0.1, s - lastS); lastS = s;
      T.draw(g, cv.width, cv.height, s, img, X);
      requestAnimationFrame(loop);
    };
    loop();
    const music = startMusic(T.music);
    const duck = (ms) => music?.duck(0.3, ms);
    activeIntro = { abort() { alive = false; music?.stop(0.2); root.remove(); } };
    const layer = root.querySelector('.si-layer');
    const letters = (s) => [...s].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
    const finish = () => {
      alive = false; music?.stop(1.2); activeIntro = null;
      root.classList.add('out');
      setTimeout(() => root.remove(), 1000);
      resolve();
    };
    const back = () => { alive = false; activeIntro = null; music?.stop(0.3); root.remove(); onBack?.(); };
    const isAdv = (e) => e.key === 'Enter' || e.key === ' ';
    const waitAdvance = () => new Promise((res) => {
      const onK = (e) => { if (isAdv(e)) { e.preventDefault(); off(); res(); } };
      const onC = (e) => { if (e.target.closest('button')) return; off(); res(); };
      const off = () => { window.removeEventListener('keydown', onK); layer.removeEventListener('click', onC); };
      setTimeout(() => { window.addEventListener('keydown', onK); layer.addEventListener('click', onC); }, 250);
    });
    const typeText = async (el, text) => {
      let skip = false;
      const sk = (e) => { if (!e.target.closest('button')) skip = true; };
      const kd = (e) => { if (isAdv(e)) { e.preventDefault(); skip = true; } };
      layer.addEventListener('click', sk); window.addEventListener('keydown', kd);
      for (let i = 0; i < text.length; i++) {
        if (!alive) break;
        if (skip) { el.textContent = text; break; }
        el.textContent += text[i];
        if (text[i] !== ' ' && i % 3 === 0) noise(0.025, { f: 2600, q: 3, vol: 0.05 });
        await new Promise((r) => setTimeout(r, 24));
      }
      layer.removeEventListener('click', sk); window.removeEventListener('keydown', kd);
    };
    const runPages = async () => {
      for (let i = 0; i < pages.length; i++) {
        if (!alive) return;
        const p = pages[i];
        let skipAll = false;
        X.mode = 'pages'; X.page = i; X.pageAt = nowS();
        layer.innerHTML = `<div class="si-page"><div class="si-box"><div class="si-kicker">${p.kicker || ''}</div><div class="si-text"></div><div class="si-next">${i + 1}/${pages.length} · clique ou ENTER ▸</div></div><button type="button" class="si-skip">pular história ▸▸</button></div>`;
        layer.querySelector('.si-skip').addEventListener('click', () => { skipAll = true; finish(); });
        await typeText(layer.querySelector('.si-text'), p.text);
        if (skipAll || !alive) return;
        onPage?.(i, duck);
        await waitAdvance();
        if (skipAll || !alive) return;
      }
      finish();
    };
    if (skipTitle) { runPages(); return; }
    layer.innerHTML = `
      <div class="si-title">
        <div class="si-pre">${kicker || ''}</div>
        <h1 class="si-h1">${titleLines.map((l, k) => `<span class="si-l si-l${k + 1}">${letters(l)}</span>`).join('')}</h1>
        <div class="si-sub">${sub || ''}</div>
        ${tagline ? `<div class="si-tag">${tagline}</div>` : ''}
        <div class="si-menu"><button type="button" class="si-btn si-go">▸ COMEÇAR</button></div>
        <button type="button" class="si-back">◂ voltar pra caverna</button>
        ${foot ? `<div class="si-foot">${foot}</div>` : ''}
      </div>`;
    if (theme === 'fronteira') setTimeout(() => { if (!alive) return; noise(0.25, { f: 300, type: 'lowpass', vol: 0.35 }); tone(90, 50, 0.3, { vol: 0.3 }); }, 2300);
    layer.querySelector('.si-back').addEventListener('click', back);
    onTitle?.(duck);
    const go = () => { window.removeEventListener('keydown', kd); runPages(); };
    const kd = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
    setTimeout(() => window.addEventListener('keydown', kd), 900);
    layer.querySelector('.si-go').addEventListener('click', go);
  });
}
