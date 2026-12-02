// ============================================================================
// A JUNÇÃO — fecha o santuário (docs/ATO_FINAL_PLANO.md §1)
// Silêncio → a cachoeira seca → as 6 estátuas viram pro altar → racham e viram pó → o pó gira no altar →
// levanta UM homem de pedra de jaleco, rosto liso, mãos pra trás → ele tira a mão de trás e aponta pro
// jogador: a mão é VERMELHA (a mesma do ponteiro do `log`) e o ponteiro do jogador vira ela por 2s →
// o `log` digita "não olha pra", apaga, "...anda." → a figura afunda, o lago escoa e aparece a escada branca.
// Ninguém explica nada. O `log` não diz "sou eu" nem "não sou eu".
// Arte opcional do dono: /santuario/juncao_figura.png (figura inteira) e /santuario/juncao_mao.png (a mão).
// ============================================================================
import { statueSvg, ART_PEDESTAL_TOP } from './estatuas.js';
import { tone, noise, stopAmbience } from './sfx.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// o homem de pedra, de frente, jaleco até o joelho, rosto liso, mãos pra trás
export function figureSvg() {
  return `
  <svg class="sn-fig-svg" viewBox="0 0 120 260" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="fig-stone" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#b4ab9c"/><stop offset="0.5" stop-color="#7a7266"/><stop offset="1" stop-color="#433d36"/>
      </linearGradient>
      <linearGradient id="fig-coat" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#8e877b"/><stop offset="0.45" stop-color="#c9c1b2"/><stop offset="1" stop-color="#6d665b"/>
      </linearGradient>
    </defs>
    <g stroke="#1a1714" stroke-width="1.2" stroke-linejoin="round">
      <!-- pernas e sapatos -->
      <path d="M50 196 L49 250 L58 250 L59 198 Z" fill="url(#fig-stone)"/>
      <path d="M70 196 L71 250 L62 250 L61 198 Z" fill="url(#fig-stone)"/>
      <path d="M45 250 h15 v5 h-17 Z M60 250 h15 l2 5 h-17 Z" fill="#3a352f"/>
      <!-- braço esquerdo dele (direita da tela): pra trás, some atrás do jaleco -->
      <path d="M86 70 L95 112 L88 140 L82 138 L86 112 L80 80 Z" fill="url(#fig-coat)"/>
      <!-- braço direito dele (esquerda da tela), pendurado pra trás: o que vai apontar -->
      <path class="fig-arm-back" d="M34 70 L25 112 L32 140 L38 138 L34 112 L40 80 Z" fill="url(#fig-coat)"/>
      <!-- jaleco -->
      <path d="M36 66 Q60 58 84 66 L88 120 L92 200 L66 204 L60 150 L54 204 L28 200 L32 120 Z" fill="url(#fig-coat)"/>
      <!-- camisa e gravata no V da gola -->
      <path d="M52 64 L60 98 L68 64 Z" fill="#9b9384"/>
      <path d="M58 70 L60 66 L62 70 L61 92 L60 95 L59 92 Z" fill="#5a544b"/>
      <!-- lapelas -->
      <path d="M50 64 L60 100 L46 86 L44 70 Z M70 64 L60 100 L74 86 L76 70 Z" fill="#b3ab9c"/>
      <!-- bolsos e caneta -->
      <path d="M38 150 h14 v14 h-14 Z M68 150 h14 v14 h-14 Z M70 100 h10 v10 h-10 Z" fill="none"/>
      <path d="M73 96 v10" stroke="#2a2622" stroke-width="1.6"/>
      <!-- pescoço e cabeça (lisa, sem rosto) -->
      <rect x="55.5" y="48" width="9" height="12" fill="url(#fig-stone)"/>
      <ellipse cx="60" cy="34" rx="12" ry="15" fill="url(#fig-stone)"/>
    </g>
    <ellipse cx="60" cy="36" rx="7" ry="9" fill="#000" opacity="0.28"/>
    <!-- costuras: ele é feito de seis pedaços -->
    <g fill="none" stroke="#0e0c0a" stroke-width="0.8" opacity="0.55">
      <path d="M48 26 q12 4 24 -2"/><path d="M33 120 q27 6 56 -2"/><path d="M30 168 q30 5 61 0"/><path d="M50 222 q10 2 20 0"/><path d="M40 82 q20 6 40 -2"/>
    </g>
    <!-- o braço que aponta, encurtado vindo na direção de quem olha (aparece no gesto) -->
    <g class="fig-arm-front" stroke="#1a1714" stroke-width="1.2">
      <path d="M34 70 L44 98 L58 104 L54 92 L42 72 Z" fill="url(#fig-coat)"/>
      <ellipse cx="55" cy="99" rx="7" ry="6" fill="url(#fig-coat)"/>
    </g>
  </svg>`;
}

export async function playJuncao({ hall, ring, scenery, typeLog, isAlive }) {
  const alive = () => isAlive();
  hall.classList.add('sn-juncao');
  // ------------------------------------------------ camada do pó (canvas por cima das estátuas, embaixo das folhas)
  const cv = document.createElement('canvas');
  cv.className = 'sn-jx';
  hall.appendChild(cv);
  const g = cv.getContext('2d');
  let W = 0; let H = 0; let k = 1;
  const fit = () => {
    const r = hall.getBoundingClientRect();
    k = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * k); const h = Math.round(r.height * k);
    if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; }
  };
  fit();
  const center = () => ({ x: W * 0.5, y: H * 0.7 });
  const dust = [];
  let swirlBoost = 0; let absorb = 0; let running = true;
  let lastT = performance.now();
  const loop = (t) => {
    if (!running) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    fit();
    g.clearRect(0, 0, W, H);
    const c = center();
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.age += dt;
      if (p.age < p.drop) { p.vy += 260 * k * dt; p.x += p.vx * dt; p.y += p.vy * dt; } // cai um pouco antes de ser puxado
      else {
        const dx = c.x - p.x; const dy = c.y - p.y; const d = Math.max(8 * k, Math.hypot(dx, dy));
        const pull = (60 + swirlBoost * 140) * k;
        const spin = (90 + swirlBoost * 260) * k;
        // gira em volta do altar (achatado, como o lago) e vai fechando
        p.vx += ((dx / d) * pull - (dy / d) * spin * 2.2) * dt;
        p.vy += ((dy / d) * pull * 0.45 + (dx / d) * spin * 0.35) * dt;
        p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx * dt; p.y += p.vy * dt - swirlBoost * 22 * k * dt;
      }
      if (absorb) p.a -= dt * (0.35 + absorb * 0.9);
      if (p.a <= 0) { dust.splice(i, 1); continue; }
      g.fillStyle = `rgba(${p.c},${Math.min(1, p.a)})`;
      g.fillRect(p.x, p.y, p.s * k, p.s * k);
    }
    // brilho no centro do redemoinho
    if (swirlBoost > 0.05) {
      const rg = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, 90 * k * swirlBoost);
      rg.addColorStop(0, `rgba(230,220,200,${0.25 * swirlBoost})`); rg.addColorStop(1, 'rgba(230,220,200,0)');
      g.fillStyle = rg; g.fillRect(c.x - 100 * k, c.y - 100 * k, 200 * k, 200 * k);
    }
  };
  requestAnimationFrame(loop);
  const hallRect = () => hall.getBoundingClientRect();
  function spawnFrom(el, frac) {
    // solta pó da linha onde a pedra está desmanchando (frac = altura de 0 topo a 1 base)
    const hr = hallRect(); const r = el.getBoundingClientRect();
    const y = (r.top - hr.top + r.height * frac) * k;
    for (let i = 0; i < 12; i++) {
      const x = (r.left - hr.left + r.width * (0.2 + Math.random() * 0.6)) * k;
      const shade = 150 + Math.floor(Math.random() * 70);
      dust.push({ x, y, vx: (Math.random() - 0.5) * 50 * k, vy: -Math.random() * 30 * k, s: 1.5 + Math.random() * 3, a: 1, age: 0, drop: 0.25 + Math.random() * 0.5, c: `${shade},${shade - 6},${shade - 16}` });
    }
  }

  // ------------------------------------------------ 1. silêncio
  stopAmbience(3.5);
  scenery.fx.fallTo = 0; // a cachoeira afina até virar um fio e para
  typeLog([{ text: '...', speed: 520 }]);
  await sleep(3600);
  if (!alive()) return cleanup();

  // ------------------------------------------------ 2. as estátuas viram pro altar, uma por vez
  const statues = [...ring.querySelectorAll('.sn-statue')];
  for (const el of statues) {
    const x = parseFloat(el.style.getPropertyValue('--x')) || 50;
    el.style.setProperty('--ry', `${x < 50 ? 24 : -24}deg`);
    el.classList.add('jx-turn');
    noise(0.7, { f: 140, vol: 0.32 }); tone(48, 40, 0.6, { vol: 0.12, type: 'sawtooth' });
    await sleep(720);
    if (!alive()) return cleanup();
  }
  await sleep(1300);

  // ------------------------------------------------ 3. racham de cima pra baixo e viram pó
  for (const el of statues) {
    const n = Number(el.dataset.n);
    const hasArt = !!el.querySelector('.sn-statue-art img');
    const ped = hasArt ? ART_PEDESTAL_TOP[n] / 100 : 0.86;
    if (hasArt) {
      el.style.setProperty('--ped', `${ART_PEDESTAL_TOP[n]}%`);
      el.classList.add('jx-art');
    } else {
      const base = document.createElement('span');
      base.className = 'sn-statue-base';
      base.innerHTML = statueSvg(n, { empty: true });
      el.prepend(base);
    }
    el.classList.add('jx-crack');
    noise(0.25, { f: 3200, type: 'highpass', vol: 0.12 });
    await sleep(260);
    el.classList.add('jx-crumble');
    noise(1.5, { f: 420, vol: 0.28 }); noise(1.2, { f: 2200, type: 'bandpass', vol: 0.08, q: 0.5 });
    const t0 = performance.now();
    const art = el.querySelector('.sn-statue-art');
    await new Promise((res) => {
      const step = () => {
        const p = Math.min(1, (performance.now() - t0) / 1400);
        spawnFrom(art, p * ped);
        if (p < 1 && alive()) requestAnimationFrame(step); else res();
      };
      step();
    });
    swirlBoost = Math.min(1, swirlBoost + 0.12);
    if (!alive()) return cleanup();
    await sleep(180);
  }

  // ------------------------------------------------ 4. o pó gira no altar e levanta UMA figura
  const wind = setInterval(() => noise(0.9, { f: 500 + swirlBoost * 700, type: 'bandpass', vol: 0.05 + swirlBoost * 0.06, q: 0.9 }), 600);
  for (let i = 0; i < 20; i++) { swirlBoost = Math.min(1, swirlBoost + 0.03); await sleep(100); }
  const fig = document.createElement('div');
  fig.className = 'sn-figure';
  fig.innerHTML = `<div class="sn-fig-body">${figureSvg()}</div><img class="sn-fig-hand" alt="" src="/cursors/op-point.png" />`;
  hall.appendChild(fig);
  // arte do dono, se existir
  const imF = new Image(); imF.onload = () => { fig.classList.add('has-art'); fig.querySelector('.sn-fig-body').innerHTML = `<img src="${imF.src}" alt="" />`; };
  imF.src = '/santuario/juncao_figura.png';
  const imH = new Image(); imH.onload = () => { fig.querySelector('.sn-fig-hand').src = imH.src; };
  imH.src = '/santuario/juncao_mao.png';
  hall.querySelector('#sn-altar')?.classList.add('jx-hide');
  requestAnimationFrame(() => fig.classList.add('rise'));
  [55, 82.4, 110].forEach((f, i) => tone(f, f, 5, { type: 'sine', vol: 0.06, t: i * 0.6 }));
  tone(41, 41, 5.5, { type: 'triangle', vol: 0.08 });
  absorb = 0.4;
  await sleep(3200);
  clearInterval(wind);
  swirlBoost = 0; absorb = 1;
  await sleep(2400); // ele fica ali. parado. olhando sem rosto.
  if (!alive()) return cleanup();

  // ------------------------------------------------ 5. tira a mão de trás e aponta: a mão é vermelha
  fig.classList.add('point');
  noise(0.4, { f: 180, vol: 0.25 });
  await sleep(700);
  fig.classList.add('hand');
  hall.classList.add('jx-red');
  document.body.classList.add('sn-red-hand');
  tone(98, 92, 2.2, { type: 'sawtooth', vol: 0.06 }); tone(104, 100, 2.2, { type: 'sawtooth', vol: 0.05 }); // dissonante
  tone(1568, 1480, 1.4, { type: 'sine', vol: 0.025, t: 0.05 });
  await sleep(2000);
  document.body.classList.remove('sn-red-hand');
  hall.classList.remove('jx-red');
  if (!alive()) return cleanup();
  await sleep(600);

  // ------------------------------------------------ 6. o log
  await typeLog([
    { text: 'não olha pra', speed: 120 },
    { pause: 1100 },
    { backspace: 12 },
    { pause: 1500 },
    { text: '...anda.', speed: 170 },
  ]);
  await sleep(1300);
  if (!alive()) return cleanup();

  // ------------------------------------------------ 7. a figura afunda, o lago escoa e a escada branca SOBE até a luz do teto
  fig.classList.add('sink');
  noise(3.5, { f: 260, vol: 0.18 });
  for (let i = 0; i < 14; i++) tone(120 + Math.random() * 90, 60, 0.18, { vol: 0.05, t: 0.6 + i * 0.28 }); // gluglu do ralo
  scenery.fx.drainTo = 1;
  // cada degrau que sobe é uma pedra encaixando (os degraus aparecem entre 1,2s e 4s do escoamento)
  for (let i = 0; i < 16; i++) { noise(0.12, { f: 220 + i * 18, vol: 0.12, t: 1.25 + i * 0.175 }); tone(70 + i * 4, 50, 0.1, { vol: 0.05, t: 1.25 + i * 0.175 }); }
  await sleep(4400);
  fig.remove();
  [1320, 1760, 2640].forEach((f, i) => tone(f, f, 3, { type: 'sine', vol: 0.012, t: i * 0.25 })); // a luz lá em cima
  await sleep(1400);
  cleanup();

  function cleanup() {
    running = false;
    cv.remove();
    document.body.classList.remove('sn-red-hand');
    hall.classList.remove('jx-red', 'sn-juncao');
  }
}
