// ============================================================================
// LIVRO IV — O APOSENTADO (homenagem a filme de matador aposentado + jogo de tiro dos anos 90)
// Um matador lendário aposentado ("não é o Homem do Saco. é quem você manda pra pegar o Homem do Saco")
// tem o Opala roubado e o vira-lata caramelo (o Moeda) levado pela família Peixoto.
// 4 fases: Desmanche → Hotel Palácio (regras: nada de trabalho no salão) → Boate Aquário → iate Gigante II.
// Gun-fu: tiro na cabeça mata na hora (acerto pixel-perfeito), escopeta, fuzil, lápis,
// derrubada corpo a corpo (E) em quem tá atordoado/desatento, recarga tática, combo de estilo.
// Enigma (resposta 1912): a moeda guarda o dia (14 · IV), o Moeda faz aniversário junto com o Peixe,
// o iate é réplica do gigante que achou o gelo numa noite de 14 de abril. Os dois sabem o ano.
// ============================================================================
import './story4_aposentado.css';
import { W, H, VIEW_H, buildTextures, buildSprites, createRenderer, render, traceShot, isSolidCell } from './aposentado/engine.js';
import { LEVELS, TALK } from './aposentado/levels.js';

const WEAPONS = [
  { id: 'lapis', name: 'LÁPIS', mag: 0, melee: true, rate: 0.42 },
  { id: 'pistola', name: 'PISTOLA', mag: 12, dmg: 34, rate: 0.17, reload: 1.05, ammo: 'pist' },
  { id: 'escopeta', name: 'ESCOPETA', mag: 6, dmg: 15, pellets: 7, rate: 0.75, reload: 0.5, perShell: true, ammo: 'shell' },
  { id: 'fuzil', name: 'FUZIL', mag: 30, dmg: 24, rate: 0.095, reload: 1.5, auto: true, ammo: 'pist' },
];

const ENEMY = {
  pistola: { hp: 60, speed: 1.7, dmg: [7, 12], rate: 1.15, acc: 0.6, range: 10, keep: 4.5, aim: 0.4 },
  escopeta: { hp: 85, speed: 1.5, dmg: [12, 20], rate: 1.6, acc: 0.75, range: 5.5, keep: 2.2, aim: 0.5 },
  blindado: { hp: 170, speed: 1.25, dmg: [9, 14], rate: 0.95, acc: 0.62, range: 11, keep: 5.5, aim: 0.38, armored: true },
  chefe: { hp: 760, speed: 1.35, dmg: [10, 16], rate: 0.85, acc: 0.6, range: 12, keep: 4.5, aim: 0.3, armored: true, boss: true },
  hotel: { hp: 150, speed: 1.4, dmg: [10, 15], rate: 0.9, acc: 0.65, range: 11, keep: 5, aim: 0.35, armored: true },
};

// fonte 3x5 do HUD (estilo tela de jogo antigo)
const GLYPH = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111',
  9: '111101111001110', '%': '101001010100101', '/': '001001010100100', '-': '000000111000000', '.': '000000000000010',
  ':': '000010000010000', '!': '010010010000010', '?': '110001010000010', '·': '000000010000000', ' ': '000000000000000',
};
const deaccent = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();

export function runStory4Aposentado({ app, setOperatorRemark, resetIdleChillTimer, finishStory, returnToCave, caveState, registerCleanup  }) {
  registerCleanup?.(() => { dispose(); });
  document.body.className = 'story-mode-4ap';
  document.title = 'naoclique // livro IV';
  if (resetIdleChillTimer) resetIdleChillTimer();
  if (!document.getElementById('ap-font')) {
    const lk = document.createElement('link');
    lk.id = 'ap-font';
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=VT323&display=swap';
    document.head.appendChild(lk);
  }

  app.innerHTML = `
    <div class="ap-shell">
      <div class="operator-feed story-main-log">
        <span class="operator-tag">log</span>
        <span id="operator-msg"></span>
      </div>
      <div class="ap-top">
        <button type="button" class="story-back-btn" id="ap-back">← Voltar para a Caverna</button>
        <div class="ap-chapter" id="ap-chapter"></div>
      </div>
      <div class="ap-wrap" id="ap-wrap">
        <div class="ap-screen" id="ap-screen">
          <canvas id="ap-canvas"></canvas>
          <div class="ap-msgs" id="ap-msgs"></div>
          <div class="ap-pop" id="ap-pop"></div>
          <div class="ap-hit" id="ap-hit"></div>
          <div class="ap-overlay" id="ap-overlay"></div>
          <div class="ap-touch" id="ap-touch">
            <div class="ap-stick" id="ap-stick"><i></i></div>
            <div class="ap-look" id="ap-look"></div>
            <div class="ap-tbtns">
              <button type="button" data-t="fire" class="big">ATIRAR</button>
              <button type="button" data-t="use">E</button>
              <button type="button" data-t="reload">R</button>
              <button type="button" data-t="next">ARMA</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);
  const canvas = $('ap-canvas');
  const R = createRenderer(canvas);
  const ctx = R.ctx;
  const tex = buildTextures();
  const spr = buildSprites();
  let alive = true;

  // ------------------------------------------------------------------ ÁUDIO (tudo sintetizado)
  let actx = null;
  let master = null;
  let musicBus = null;
  function audio() {
    if (actx) {
      if (actx.state === 'suspended') actx.resume();
      return actx;
    }
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
    master = actx.createGain();
    master.gain.value = 0.85;
    master.connect(actx.destination);
    musicBus = actx.createGain();
    musicBus.gain.value = 0.32;
    musicBus.connect(master);
    return actx;
  }
  function noise(dur, { f = 1200, q = 0.7, type = 'lowpass', vol = 0.3, t = 0, bus = null } = {}) {
    const c = audio();
    if (!c) return;
    const t0 = c.currentTime + t;
    const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    const s = c.createBufferSource();
    s.buffer = b;
    const fl = c.createBiquadFilter();
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    const g = c.createGain();
    g.gain.value = vol;
    s.connect(fl);
    fl.connect(g);
    g.connect(bus || master);
    s.start(t0);
  }
  function tone(f0, f1, dur, { type = 'sine', vol = 0.3, t = 0, bus = null } = {}) {
    const c = audio();
    if (!c) return;
    const t0 = c.currentTime + t;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g);
    g.connect(bus || master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  const SFX = {
    pistola: () => { noise(0.18, { f: 2400, vol: 0.55 }); tone(160, 50, 0.12, { vol: 0.5 }); },
    escopeta: () => { noise(0.42, { f: 1400, vol: 0.75 }); tone(110, 35, 0.25, { vol: 0.7 }); },
    fuzil: () => { noise(0.1, { f: 3200, vol: 0.45 }); tone(190, 70, 0.07, { vol: 0.35 }); },
    lapis: () => noise(0.12, { f: 3000, type: 'highpass', vol: 0.18 }),
    vazio: () => tone(900, 700, 0.04, { type: 'square', vol: 0.08 }),
    reload: () => { tone(1100, 900, 0.05, { type: 'square', vol: 0.07 }); tone(700, 600, 0.06, { type: 'square', vol: 0.07, t: 0.35 }); },
    shell: () => tone(1300, 1000, 0.04, { type: 'square', vol: 0.06 }),
    inimigo: (dist) => { noise(0.16, { f: 1500, vol: Math.max(0.05, 0.35 - dist * 0.02) }); },
    dor: () => tone(180, 90, 0.18, { type: 'sawtooth', vol: 0.18 }),
    morte: () => { tone(120, 40, 0.3, { type: 'sawtooth', vol: 0.18 }); noise(0.25, { f: 500, vol: 0.2, t: 0.1 }); },
    golpe: () => { tone(90, 40, 0.18, { vol: 0.7 }); noise(0.12, { f: 900, vol: 0.45 }); noise(0.08, { f: 2600, vol: 0.25, t: 0.07 }); },
    item: () => { tone(660, 660, 0.06, { type: 'square', vol: 0.08 }); tone(990, 990, 0.08, { type: 'square', vol: 0.08, t: 0.06 }); },
    moeda: () => { tone(1320, 1320, 0.08, { type: 'triangle', vol: 0.15 }); tone(1760, 1760, 0.18, { type: 'triangle', vol: 0.12, t: 0.07 }); },
    porta: () => noise(0.5, { f: 300, vol: 0.25 }),
    ai: () => tone(150, 110, 0.12, { type: 'sawtooth', vol: 0.25 }),
    latido: () => { tone(500, 300, 0.08, { type: 'square', vol: 0.12 }); tone(520, 310, 0.08, { type: 'square', vol: 0.12, t: 0.16 }); },
    tilt: () => noise(1.2, { f: 160, vol: 0.4 }),
  };

  // ---- música por fase (sequenciador simples) ----
  let seq = null;
  const PATTERNS = {
    garagem: { bpm: 96, kick: [0, 6, 8], snare: [4, 12], hat: [2, 6, 10, 14], bass: [43, 0, 0, 43, 0, 0, 46, 0, 41, 0, 0, 41, 0, 0, 38, 0], wave: 'sawtooth' },
    hotel: { bpm: 84, kick: [0], snare: [], hat: [4, 12], bass: [50, 0, 0, 0, 53, 0, 0, 0, 55, 0, 0, 0, 53, 0, 0, 0], chords: true, wave: 'triangle' },
    boate: { bpm: 128, kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], bass: [36, 36, 48, 36, 36, 48, 39, 36, 34, 34, 46, 34, 41, 41, 53, 41], wave: 'square' },
    iate: { bpm: 72, kick: [0, 10], snare: [], hat: [8], bass: [38, 0, 0, 0, 41, 0, 0, 0, 36, 0, 0, 0, 33, 0, 0, 0], chords: true, wave: 'sawtooth' },
  };
  let beatPulse = 0;
  function startMusic(name) {
    stopMusic();
    const c = audio();
    const P = PATTERNS[name];
    if (!c || !P) return;
    const stepDur = 60 / P.bpm / 4;
    let next = c.currentTime + 0.1;
    let i = 0;
    const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
    seq = { t: null, name };
    const tick = () => {
      if (!alive || !seq || seq.name !== name) return;
      while (next < c.currentTime + 0.2) {
        const s = i % 16;
        const dt = next - c.currentTime;
        if (P.kick.includes(s)) { tone(110, 40, 0.18, { vol: 0.55, t: dt, bus: musicBus }); if (name === 'boate') setTimeout(() => { beatPulse = 1; }, dt * 1000); }
        if (P.snare.includes(s)) noise(0.12, { f: 1800, vol: 0.25, t: dt, bus: musicBus });
        if (P.hat.includes(s)) noise(0.03, { f: 7000, type: 'highpass', vol: 0.12, t: dt, bus: musicBus });
        const b = P.bass[s];
        if (b) tone(midi(b), midi(b), stepDur * 1.6, { type: P.wave, vol: 0.14, t: dt, bus: musicBus });
        if (P.chords && s === 0) {
          const root = P.bass[0] + 24;
          [0, 3, 7, 10].forEach((iv) => tone(midi(root + iv), midi(root + iv), stepDur * 14, { type: 'sine', vol: 0.035, t: dt, bus: musicBus }));
        }
        next += stepDur;
        i += 1;
      }
      seq.t = setTimeout(tick, 50);
    };
    tick();
  }
  function stopMusic() {
    if (seq?.t) clearTimeout(seq.t);
    seq = null;
  }

  // ------------------------------------------------------------------ ESTADO GERAL
  const G = {
    levelIdx: 0,
    hp: 100,
    armor: 0,
    coins: 0,
    ammo: { pist: 36, shell: 0 },
    mag: [0, 12, 0, 0],
    have: [true, true, false, false],
    weapon: 1,
    clues: { moeda: false, plaquinha: false, placa: false },
    excomungado: false,
    hotelStrikes: 0,
    loggedEntry: false,
    loggedTakedown: false,
    loggedBoss: false,
    stats: { kills: 0, total: 0, heads: 0, gunfu: 0, t0: 0 },
  };
  let L = null; // fase atual
  let world = null;
  let cam = null;
  let ents = []; // inimigos, itens, cenário, gente
  let state = 'intro'; // intro | play | talk | pause | inter | dead | end
  let fire = { cd: 0, reload: 0, held: false, flash: 0, kick: 0, swing: 0 };
  let streak = { n: 0, t: 0 };
  let shake = 0;
  let hurtFlash = 0;
  let invuln = 0;
  let faceLook = 0;
  let faceT = 0;
  let grin = 0;
  let msgs = [];
  let boss = null;
  let flood = null; // { t } contagem de fuga do navio
  let dog = null;

  // ------------------------------------------------------------------ MENSAGENS (estilo jogo antigo, canto de cima)
  function msg(t, ms = 3200) {
    msgs.push({ t, until: performance.now() + ms });
    if (msgs.length > 4) msgs.shift();
    renderMsgs();
  }
  function renderMsgs() {
    const el = $('ap-msgs');
    if (!el) return;
    const now = performance.now();
    msgs = msgs.filter((m) => m.until > now);
    el.innerHTML = msgs.map((m) => `<div>${m.t}</div>`).join('');
  }
  function pop(t) {
    const el = $('ap-pop');
    if (!el) return;
    el.textContent = t;
    el.classList.remove('on');
    void el.offsetWidth;
    el.classList.add('on');
  }

  // ------------------------------------------------------------------ CARREGAR FASE
  function loadLevel(idx) {
    G.levelIdx = idx;
    L = LEVELS[idx];
    $('ap-chapter').textContent = L.title;
    world = {
      map: L.map.map((r) => r.replace(/[^#1234DX]/g, '.')),
      walls: { ...L.walls, X: 'saida' },
      floorTex: L.floorTex,
      ceilTex: L.ceilTex,
      fog: L.fog,
      light: L.light,
      fogDist: L.fogDist,
      doors: new Map(),
      locked: new Set(),
      time: 0,
      water: 0,
    };
    ents = [];
    boss = null;
    flood = null;
    dog = null;
    let px = 1.5;
    let py = 1.5;
    L.map.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const at = { x: x + 0.5, y: y + 0.5 };
        if (ch === 'P') { px = at.x; py = at.y; }
        else if (ch === 'g') ents.push(enemy('pistola', at));
        else if (ch === 's') ents.push(enemy('escopeta', at));
        else if (ch === 'b') ents.push(enemy('blindado', at));
        else if (ch === 'C') { boss = enemy('chefe', at); ents.push(boss); }
        else if (ch === 'h') { const e = enemy('hotel', at); e.dormant = true; ents.push(e); }
        else if (ch === 'a') ents.push(item('municao', at));
        else if (ch === 'm') ents.push(item('cartuchos', at));
        else if (ch === 'v') ents.push(item('colete', at));
        else if (ch === 'k') ents.push(item('kit', at));
        else if (ch === 'c') ents.push(item('moeda', at));
        else if (ch === 'S') ents.push(item('escopeta_item', at));
        else if (ch === 'F') ents.push(item('fuzil_item', at));
        else if ('optLOJuM'.includes(ch)) ents.push(decor({ o: 'barril', p: 'planta', t: 'mesa', L: 'luminaria', O: 'opala', J: 'dj', u: 'boia', M: 'musico' }[ch], at, ch !== 'L'));
        else if ('GNTZ'.includes(ch)) ents.push(npc(ch, at));
        else if (ch === 'Q') { dog = { kind: 'dog', ...at, spr: 'cao_sentado', solid: false, freed: false }; ents.push(dog); }
      });
    });
    // a cabine do cachorro só abre depois do chefão
    if (L.id === 'iate') world.locked.add('18,10');
    G.stats = { kills: 0, total: ents.filter((e) => e.kind === 'enemy' && !e.dormant).length, heads: 0, gunfu: 0, t0: performance.now() };
    const a = L.startAngle || 0;
    cam = { x: px, y: py, a, pitch: 0, bob: 0, dirX: 0, dirY: 0, planeX: 0, planeY: 0 };
    setCam();
    startMusic(L.music);
    showIntro();
  }
  function enemy(type, at) {
    const d = ENEMY[type];
    return { kind: 'enemy', type, ...at, hp: d.hp, st: 'idle', t: 0, cd: 1 + Math.random(), stun: 0, alert: false, shootable: true, solid: true, spr: `${type}_idle`, walkT: 0, sidestep: Math.random() < 0.5 ? 1 : -1 };
  }
  function item(spr, at) {
    return { kind: 'item', spr, ...at, solid: false, scale: 1 };
  }
  function decor(spr, at, solid = true) {
    return { kind: 'decor', spr, ...at, solid, scale: spr === 'opala' ? 1.2 : 1, emissive: spr === 'dj' || spr === 'luminaria' };
  }
  function npc(code, at) {
    const sprName = { G: 'gerente', N: 'sommelier', T: 'alfaiate', Z: 'ze' }[code];
    return { kind: 'npc', code, spr: sprName, ...at, solid: true, shootable: code === 'Z' };
  }
  function setCam() {
    cam.dirX = Math.cos(cam.a);
    cam.dirY = Math.sin(cam.a);
    cam.planeX = -Math.sin(cam.a) * 0.66;
    cam.planeY = Math.cos(cam.a) * 0.66;
  }

  // ------------------------------------------------------------------ TELAS (intro, intervalo, fim)
  function overlay(html, cls = '') {
    const o = $('ap-overlay');
    o.className = `ap-overlay on ${cls}`;
    o.innerHTML = html;
    if (document.pointerLockElement) document.exitPointerLock();
    return o;
  }
  function closeOverlay() {
    const o = $('ap-overlay');
    o.className = 'ap-overlay';
    o.innerHTML = '';
  }
  function showIntro() {
    state = 'intro';
    const o = overlay(`
      <div class="ap-card">
        <div class="ap-card-kicker">O APOSENTADO</div>
        <h2>${L.title}</h2>
        <p class="ap-card-sub">${L.subtitle}</p>
        ${L.intro.map((t) => `<p class="ap-card-line">${t}</p>`).join('')}
        <button type="button" class="ap-btn" id="ap-go">COMEÇAR</button>
        <div class="ap-help">WASD anda · mouse mira (clique trava o mouse) · clique atira · R recarrega · E usa / derruba · 1-4 armas · SHIFT corre</div>
      </div>`, 'intro');
    o.querySelector('#ap-go').addEventListener('click', () => {
      audio();
      closeOverlay();
      state = 'play';
      lockMouse();
      if (G.levelIdx === 0 && !G.loggedEntry) {
        G.loggedEntry = true;
        setTimeout(() => {
          if (alive) setOperatorRemark('pera... isso é doom? alguém enfiou um doom no meu servidor?? ...tá. esse eu deixo. vai lá, vovô.', { priority: 'urgent' });
        }, 900);
      }
    });
  }
  function fmtTime(ms) {
    const s = Math.round(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  function showIntermission() {
    state = 'inter';
    stopMusic();
    const st = G.stats;
    const o = overlay(`
      <div class="ap-card">
        <div class="ap-card-kicker">${L.title}</div>
        <h2>CONCLUÍDO</h2>
        <div class="ap-tally">
          <div><span>ABATES</span><b>${st.kills} / ${st.total}</b></div>
          <div><span>TIROS NA CABEÇA</span><b>${st.heads}</b></div>
          <div><span>GUN-FU</span><b>${st.gunfu}</b></div>
          <div><span>TEMPO</span><b>${fmtTime(performance.now() - st.t0)}</b></div>
          <div><span>MOEDAS DE OURO</span><b>${G.coins}</b></div>
        </div>
        <button type="button" class="ap-btn" id="ap-next">PRÓXIMO CAPÍTULO →</button>
      </div>`, 'inter');
    o.querySelector('#ap-next').addEventListener('click', () => {
      closeOverlay();
      loadLevel(G.levelIdx + 1);
    });
  }
  function showDead() {
    state = 'dead';
    stopMusic();
    const o = overlay(`
      <div class="ap-card dead">
        <h2>VOCÊ CAIU</h2>
        <p class="ap-card-sub">matador aposentado também sangra. levanta.</p>
        <button type="button" class="ap-btn" id="ap-retry">TENTAR DE NOVO</button>
      </div>`, 'dead');
    o.querySelector('#ap-retry').addEventListener('click', () => {
      G.hp = 100;
      G.armor = Math.max(G.armor, 25);
      G.ammo.pist = Math.max(G.ammo.pist, 36);
      G.mag[1] = 12;
      closeOverlay();
      loadLevel(G.levelIdx);
    });
  }
  function showEnd() {
    state = 'end';
    stopMusic();
    const o = overlay(`
      <div class="ap-card end">
        <div class="ap-card-kicker">O APOSENTADO</div>
        <h2>FIM</h2>
        <p class="ap-card-sub">o Gigante II afundou de proa, devagar, com a banda tocando até o fim. no bote, um homem cansado e um caramelo molhado olhando pra trás.</p>
        <p class="ap-card-line">dentro do bote, debaixo do banco, um livro que ninguém levou pra bordo.</p>
        <button type="button" class="ap-btn" id="ap-book">📕 PEGAR O LIVRO IV</button>
      </div>`, 'end');
    o.querySelector('#ap-book').addEventListener('click', async () => {
      dispose();
      await finishStory();
    });
    setOperatorRemark('salvou o caramelo. ...tá. isso foi legal. quem tá enfiando livro no meu servidor eu ainda quero saber, mas isso foi legal.', { priority: 'action', key: true, delayBefore: 600 });
  }
  function pauseScreen() {
    if (state !== 'play') return;
    state = 'pause';
    const c = G.clues;
    const o = overlay(`
      <div class="ap-card">
        <h2>PAUSA</h2>
        <div class="ap-notes">
          <div class="ap-notes-h">BOLSO DO PALETÓ</div>
          ${c.moeda ? '<div>moeda da casa: de um lado o selo, do outro <b>14 · IV</b>. sem ano.</div>' : ''}
          ${c.plaquinha ? '<div>plaquinha do Moeda: <b>"faz aniversário junto com o Peixe"</b>.</div>' : ''}
          ${c.placa ? '<div>placa do iate: réplica do gigante que <b>achou o gelo numa noite de 14 de abril</b>.</div>' : ''}
          ${!c.moeda && !c.plaquinha && !c.placa ? '<div><i>nada no bolso. ainda.</i></div>' : ''}
        </div>
        <button type="button" class="ap-btn" id="ap-resume">VOLTAR</button>
        <div class="ap-help">WASD anda · mouse mira · clique atira · R recarrega · E usa / derruba quem tá zonzo · 1 lápis 2 pistola 3 escopeta 4 fuzil · SHIFT corre · ESC pausa</div>
      </div>`, 'pause');
    o.querySelector('#ap-resume').addEventListener('click', () => {
      closeOverlay();
      state = 'play';
      lockMouse();
    });
  }

  // ------------------------------------------------------------------ CONVERSA (RPG) e LOJA
  function openTalk(n) {
    const T = TALK[n.code];
    if (!T) return;
    if (G.excomungado && (n.code === 'N' || n.code === 'T')) {
      msg(`${T.name.toUpperCase()}: "o senhor está excomungado. não atendo."`);
      return;
    }
    state = 'talk';
    const draw = (reply) => {
      const o = overlay(`
        <div class="ap-talk">
          <div class="ap-talk-name">${T.name}</div>
          <div class="ap-talk-line">"${reply || T.hello}"</div>
          ${
            T.shop
              ? `<div class="ap-shop">${T.shop
                  .map((it) => {
                    const owned = it.weapon && G.have[it.weapon];
                    return `<button type="button" class="ap-shop-it" data-buy="${it.id}" ${owned || G.coins < it.cost ? 'disabled' : ''}>${it.label}<span>${owned ? 'já tem' : `${it.cost} 🪙`}</span></button>`;
                  })
                  .join('')}</div>`
              : ''
          }
          <div class="ap-talk-opts">
            ${T.options.filter((op) => !(op.once && n.used?.[op.id])).map((op) => `<button type="button" class="ap-opt" data-op="${op.id}">${op.label}</button>`).join('')}
            <button type="button" class="ap-opt ghost" data-op="__bye">Sair</button>
          </div>
          <div class="ap-talk-coins">moedas de ouro: ${G.coins}</div>
        </div>`, 'talk');
      o.querySelectorAll('[data-op]').forEach((b) =>
        b.addEventListener('click', () => {
          const id = b.dataset.op;
          if (id === '__bye') return endTalk();
          const op = T.options.find((x) => x.id === id);
          n.used = n.used || {};
          n.used[id] = true;
          if (op.effect === 'coins3') { G.coins += 3; SFX.moeda(); }
          if (op.effect === 'clueCoin' && !G.clues.moeda) { G.clues.moeda = true; msg('A MOEDA FOI PRO BOLSO DO PALETÓ (ESC VÊ).'); }
          if (op.close) {
            n.gone = true;
            endTalk();
            msg(`ZÉ: "${op.reply}"`, 5000);
            return;
          }
          draw(op.reply);
        })
      );
      o.querySelectorAll('[data-buy]').forEach((b) =>
        b.addEventListener('click', () => {
          const it = T.shop.find((x) => x.id === b.dataset.buy);
          if (!it || G.coins < it.cost) return;
          G.coins -= it.cost;
          SFX.moeda();
          if (it.id === 'municao') G.ammo.pist += 24;
          if (it.id === 'cartuchos') G.ammo.shell += 12;
          if (it.id === 'escopeta') { G.have[2] = true; G.mag[2] = 6; G.ammo.shell += 6; }
          if (it.id === 'fuzil') { G.have[3] = true; G.mag[3] = 30; G.ammo.pist += 30; }
          if (it.id === 'terno') G.armor = 100;
          if (it.id === 'kit') G.hp = Math.min(100, G.hp + 50);
          draw(it.id === 'terno' ? 'tá pronto. o forro aguenta pistola. escopeta de perto... aí é com o senhor.' : 'excelente escolha.');
        })
      );
    };
    draw();
  }
  function endTalk() {
    closeOverlay();
    state = 'play';
    lockMouse();
  }

  // ------------------------------------------------------------------ ENTRADA (teclado, mouse travado, toque)
  const keys = new Set();
  let mouseDown = false;
  let touchMove = { x: 0, y: 0 };
  const lockMouse = () => {
    if (matchMedia('(pointer: coarse)').matches) return;
    try { canvas.requestPointerLock?.(); } catch {}
  };
  canvas.addEventListener('click', () => {
    audio();
    if (state === 'play' && document.pointerLockElement !== canvas) lockMouse();
  });
  const onPLC = () => {
    if (document.pointerLockElement !== canvas && state === 'play' && !matchMedia('(pointer: coarse)').matches) pauseScreen();
  };
  document.addEventListener('pointerlockchange', onPLC);
  const onMouseMove = (e) => {
    if (state !== 'play' || document.pointerLockElement !== canvas) return;
    cam.a += e.movementX * 0.0024;
    cam.pitch = Math.max(-70, Math.min(70, cam.pitch - e.movementY * 0.32));
    setCam();
  };
  document.addEventListener('mousemove', onMouseMove);
  const onMouseDown = (e) => {
    if (state !== 'play' || document.pointerLockElement !== canvas) return;
    if (e.button === 0) { mouseDown = true; tryFire(); }
    if (e.button === 2) takedownOrUse();
  };
  const onMouseUp = (e) => { if (e.button === 0) mouseDown = false; };
  document.addEventListener('mousedown', onMouseDown);
  document.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    if (state === 'talk' && k === 'escape') { endTalk(); return; }
    if (state !== 'play') return;
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    keys.add(k);
    if (k === 'r') startReload();
    if (k === 'e') takedownOrUse();
    if (['1', '2', '3', '4'].includes(k)) switchWeapon(Number(k) - 1);
    if (k === 'q') cycleWeapon();
    if (k === 'escape') pauseScreen();
  };
  const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  const onWheel = (e) => {
    if (state === 'play') { e.preventDefault(); cycleWeapon(e.deltaY > 0 ? 1 : -1); }
  };
  canvas.addEventListener('wheel', onWheel, { passive: false });
  const onBlur = () => { keys.clear(); mouseDown = false; };
  window.addEventListener('blur', onBlur);

  // toque: analógico à esquerda, arrastar à direita mira, botões
  const stick = $('ap-stick');
  let stickId = null;
  let stickO = null;
  stick.addEventListener('pointerdown', (e) => { audio(); stickId = e.pointerId; stickO = { x: e.clientX, y: e.clientY }; try { stick.setPointerCapture(e.pointerId); } catch {} });
  stick.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stickId) return;
    const dx = (e.clientX - stickO.x) / 40;
    const dy = (e.clientY - stickO.y) / 40;
    const m = Math.hypot(dx, dy);
    touchMove = m > 1 ? { x: dx / m, y: dy / m } : { x: dx, y: dy };
    stick.querySelector('i').style.transform = `translate(${touchMove.x * 22}px, ${touchMove.y * 22}px)`;
  });
  const stickEnd = (e) => { if (e.pointerId !== stickId) return; stickId = null; touchMove = { x: 0, y: 0 }; stick.querySelector('i').style.transform = ''; };
  stick.addEventListener('pointerup', stickEnd);
  stick.addEventListener('pointercancel', stickEnd);
  const look = $('ap-look');
  let lookId = null;
  let lookP = null;
  look.addEventListener('pointerdown', (e) => { lookId = e.pointerId; lookP = { x: e.clientX, y: e.clientY }; try { look.setPointerCapture(e.pointerId); } catch {} });
  look.addEventListener('pointermove', (e) => {
    if (e.pointerId !== lookId || state !== 'play') return;
    cam.a += (e.clientX - lookP.x) * 0.006;
    cam.pitch = Math.max(-70, Math.min(70, cam.pitch - (e.clientY - lookP.y) * 0.6));
    lookP = { x: e.clientX, y: e.clientY };
    setCam();
  });
  look.addEventListener('pointerup', () => { lookId = null; });
  $('ap-touch').querySelectorAll('[data-t]').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio();
      const t = b.dataset.t;
      if (state !== 'play') return;
      if (t === 'fire') { mouseDown = true; tryFire(); }
      if (t === 'use') takedownOrUse();
      if (t === 'reload') startReload();
      if (t === 'next') cycleWeapon();
    });
    b.addEventListener('pointerup', () => { if (b.dataset.t === 'fire') mouseDown = false; });
  });

  // ------------------------------------------------------------------ ARMAS
  function switchWeapon(i) {
    if (!G.have[i] || G.weapon === i || fire.reload > 0) return;
    G.weapon = i;
    fire.cd = 0.3;
    fire.swing = 0.3;
  }
  function cycleWeapon(dir = 1) {
    for (let k = 1; k <= 4; k++) {
      const i = (G.weapon + dir * k + 8) % 4;
      if (G.have[i]) return switchWeapon(i);
    }
  }
  function startReload() {
    const w = WEAPONS[G.weapon];
    if (w.melee || fire.reload > 0) return;
    if (G.mag[G.weapon] >= w.mag || G.ammo[w.ammo] <= 0) return;
    // recarga tática: recarregar com bala na câmara é mais rápido
    const tactical = G.mag[G.weapon] > 0;
    fire.reload = w.perShell ? w.reload : w.reload * (tactical ? 0.8 : 1);
    SFX.reload();
  }
  function noiseAlert(radius) {
    for (const e of ents) if (e.kind === 'enemy' && !e.dormant && e.st !== 'dead' && Math.hypot(e.x - cam.x, e.y - cam.y) < radius) e.alert = true;
  }
  function tryFire() {
    if (state !== 'play' || fire.cd > 0 || fire.reload > 0) return;
    const w = WEAPONS[G.weapon];
    if (w.melee) {
      fire.cd = w.rate;
      fire.swing = 0.25;
      SFX.lapis();
      meleeHit(1.35, 'stab');
      return;
    }
    if (G.mag[G.weapon] <= 0) {
      SFX.vazio();
      fire.cd = 0.25;
      startReload();
      return;
    }
    G.mag[G.weapon] -= 1;
    fire.cd = w.rate;
    fire.flash = 0.07;
    fire.kick = 1;
    SFX[w.id]();
    noiseAlert(14);
    if (L.safeZone) hotelViolation();
    const frameInfo = lastFrame;
    if (!frameInfo) return;
    const pellets = w.pellets || 1;
    for (let p = 0; p < pellets; p++) {
      const ox = pellets > 1 ? Math.round((Math.random() - 0.5) * 34) : Math.round((Math.random() - 0.5) * (G.weapon === 3 ? 4 : 1));
      const oy = pellets > 1 ? Math.round((Math.random() - 0.5) * 24) : 0;
      const hit = traceShot(frameInfo, spr, R, ox, oy);
      if (hit) damage(hit.s, w.dmg, hit.head, hit.dist);
    }
  }
  function damage(e, dmg, head, dist = 2) {
    if (e.kind === 'npc') {
      // atirar em gente do hotel / no Zé
      if (e.code === 'Z') { e.gone = true; msg('O ZÉ CORREU PELA PORTA DOS FUNDOS.'); }
      return;
    }
    if (e.kind !== 'enemy' || e.st === 'dead' || e.st === 'die') return;
    if (e.dormant) {
      // atirou num segurança do hotel: não tem segundo aviso
      G.hotelStrikes = Math.max(G.hotelStrikes, 1);
      hotelViolation();
    }
    const d = ENEMY[e.type];
    let real = dmg;
    if (head) real = d.boss ? dmg * 2.5 : 9999;
    else if (d.armored) real = dmg * 0.35;
    if (G.weapon === 2 && dist > 3) real *= Math.max(0.3, 1 - (dist - 3) * 0.18);
    e.hp -= real;
    e.alert = true;
    if (e.hp <= 0) return kill(e, head ? 'head' : 'shot');
    e.st = 'pain';
    e.t = 0.25;
    e.stun = 1.3; // janela de derrubada
    SFX.ai();
  }
  function kill(e, how) {
    e.st = 'die';
    e.t = 0.28;
    e.shootable = false;
    e.solid = false;
    G.stats.kills += 1;
    SFX.morte();
    const now = performance.now();
    streak.n = now - streak.t < 3200 ? streak.n + 1 : 1;
    streak.t = now;
    if (how === 'head') { G.stats.heads += 1; pop(streak.n > 1 ? `TIRO NA CABEÇA ×${streak.n}` : 'TIRO NA CABEÇA'); grin = 1.2; }
    else if (how === 'gunfu') { G.stats.gunfu += 1; pop(streak.n > 1 ? `GUN-FU ×${streak.n}` : 'GUN-FU'); grin = 1.2; }
    else if (streak.n > 2) pop(`×${streak.n}`);
    if (streak.n > 0 && streak.n % 4 === 0) { G.coins += 1; SFX.moeda(); msg('COMBO: +1 MOEDA DE OURO'); }
    if (e.type === 'blindado' && Math.random() < 0.6) ents.push(item('moeda', { x: e.x + 0.2, y: e.y }));
    if (e.type !== 'chefe' && Math.random() < 0.35) ents.push(item(Math.random() < 0.7 ? 'municao' : 'cartuchos', { x: e.x - 0.2, y: e.y + 0.1 }));
    if (e === boss) onBossDead();
  }
  // corpo a corpo: lápis (arma 1) e derrubada (E)
  function frontEnemy(range) {
    let best = null;
    for (const e of ents) {
      if (e.kind !== 'enemy' || e.dormant || e.st === 'dead' || e.st === 'die') continue;
      const dx = e.x - cam.x;
      const dy = e.y - cam.y;
      const d = Math.hypot(dx, dy);
      if (d > range) continue;
      const ang = Math.acos((dx * cam.dirX + dy * cam.dirY) / d);
      if (ang > 0.75) continue;
      if (!best || d < best.d) best = { e, d };
    }
    return best?.e || null;
  }
  // mode 'takedown' (E) ou 'stab' (lápis). Desatento ou zonzo = morre; firme = empurrão (E) ou ferida (lápis)
  function meleeHit(range, mode) {
    const e = frontEnemy(range);
    if (!e) return false;
    const d = ENEMY[e.type];
    const unaware = !e.alert;
    const dazed = e.stun > 0 || e.hp <= d.hp * 0.4;
    fire.swing = 0.3;
    if (d.boss) {
      // chefão não cai de uma vez: zonzo leva pancada forte, firme só é empurrado
      e.hp -= dazed ? 90 : mode === 'stab' ? 40 : 15;
      e.stun = dazed ? 0.3 : 0.9;
      e.alert = true;
      SFX.golpe();
      shake = 0.4;
      if (e.hp <= 0) kill(e, 'gunfu');
      else if (dazed) pop('GUN-FU');
      return true;
    }
    if (unaware || dazed) {
      SFX.golpe();
      shake = 0.45;
      invuln = 0.7;
      kill(e, 'gunfu');
      // pega a munição do caído na hora
      G.ammo.pist += 6;
      if (!G.loggedTakedown) {
        G.loggedTakedown = true;
        setOperatorRemark('kkkkk deu uma voadora no cara e ainda pegou a munição dele no ar. tá, tá bom, vovô.', { priority: 'action' });
      }
      return true;
    }
    e.hp -= mode === 'stab' ? 45 : 15;
    e.stun = 1.2;
    e.st = 'pain';
    e.t = mode === 'stab' ? 0.3 : 0.45;
    e.alert = true;
    SFX.golpe();
    shake = 0.2;
    if (e.hp <= 0) kill(e, 'gunfu');
    else pop(mode === 'stab' ? '' : 'ZONZO');
    return true;
  }
  function takedownOrUse() {
    if (state !== 'play') return;
    // 1) gente pra conversar
    for (const n of ents) {
      if (n.kind !== 'npc' || n.gone) continue;
      const d = Math.hypot(n.x - cam.x, n.y - cam.y);
      const ang = Math.acos(((n.x - cam.x) * cam.dirX + (n.y - cam.y) * cam.dirY) / d);
      if (d < 1.9 && ang < 0.6) return openTalk(n);
    }
    // 2) o Moeda
    if (dog && !dog.freed) {
      const d = Math.hypot(dog.x - cam.x, dog.y - cam.y);
      if (d < 1.6) {
        dog.freed = true;
        dog.spr = 'cao_andando';
        SFX.latido();
        G.clues.plaquinha = true;
        msg('O MOEDA! A PLAQUINHA DA COLEIRA: "MOEDA · PRESENTE DA LÚCIA · FAZ ANIVERSÁRIO JUNTO COM O PEIXE".', 7000);
        return;
      }
    }
    // 3) derrubada corpo a corpo
    if (meleeHit(1.45, 'takedown')) return;
    // 4) porta / saída na frente
    const fx = (cam.x + cam.dirX * 0.9) | 0;
    const fy = (cam.y + cam.dirY * 0.9) | 0;
    const ch = world.map[fy]?.[fx];
    if (ch === 'D') {
      const key = `${fx},${fy}`;
      if (world.locked.has(key)) { msg('TRANCADA. A CHAVE TÁ COM O PEIXOTO.'); return; }
      if ((world.doors.get(key) || 0) < 0.05) { world.doors.set(key, 0.01); SFX.porta(); }
      return;
    }
    if (ch === 'X') {
      if (L.id === 'iate' && !(dog && dog.freed)) { msg('NÃO SEM O MOEDA.'); return; }
      if (L.id === 'iate') return showEnd();
      return showIntermission();
    }
  }

  // ------------------------------------------------------------------ HOTEL: regras
  function hotelViolation() {
    G.hotelStrikes += 1;
    if (G.hotelStrikes === 1) {
      msg('O GERENTE: "SENHOR. NADA DE TRABALHO NO SALÃO. NÃO VOU AVISAR DE NOVO."', 5200);
      return;
    }
    if (!G.excomungado) {
      G.excomungado = true;
      msg('O GERENTE: "O SENHOR ESTÁ EXCOMUNGADO. A CASA NÃO O CONHECE MAIS."', 6000);
      for (const e of ents) if (e.dormant) { e.dormant = false; e.alert = true; G.stats.total += 1; }
      setOperatorRemark('atirou dentro do hotel. depois de ler a regra. na cara do gerente. kkkkkkk', { priority: 'action' });
    }
  }

  // ------------------------------------------------------------------ CHEFÃO E NAVIO AFUNDANDO
  function onBossDead() {
    msg('PEIXOTO: "dizem que esse aqui não afunda... o primeiro também dizia."', 7000);
    world.locked.delete('18,10');
    flood = { t: 75 };
    SFX.tilt();
    G.clues.placa = true;
    setTimeout(() => { if (alive) msg('A PLACA DO SALÃO: ' + deaccent(L.plaque).slice(0, 90) + '...', 7000); }, 2500);
    startMusic('iate');
  }

  // ------------------------------------------------------------------ ATUALIZAÇÃO
  function los(ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const dist = Math.hypot(dx, dy);
    const steps = Math.ceil(dist * 4);
    for (let i = 1; i < steps; i++) {
      const x = ax + (dx * i) / steps;
      const y = ay + (dy * i) / steps;
      if (isSolidCell(world, x | 0, y | 0)) return false;
    }
    return true;
  }
  function blockedAt(x, y, self, r = 0.25) {
    for (const [ox, oy] of [[r, r], [-r, r], [r, -r], [-r, -r]]) if (isSolidCell(world, (x + ox) | 0, (y + oy) | 0)) return true;
    for (const e of ents) {
      if (e === self || !e.solid || e.gone) continue;
      if (Math.hypot(e.x - x, e.y - y) < 0.45) return true;
    }
    return false;
  }
  function move(obj, dx, dy, self) {
    if (!blockedAt(obj.x + dx, obj.y, self)) obj.x += dx;
    if (!blockedAt(obj.x, obj.y + dy, self)) obj.y += dy;
  }

  function updatePlayer(dt) {
    let fw = 0;
    let st = 0;
    if (keys.has('w') || keys.has('arrowup')) fw += 1;
    if (keys.has('s') || keys.has('arrowdown')) fw -= 1;
    if (keys.has('d')) st += 1;
    if (keys.has('a')) st -= 1;
    if (keys.has('arrowleft')) { cam.a -= 2.4 * dt; setCam(); }
    if (keys.has('arrowright')) { cam.a += 2.4 * dt; setCam(); }
    fw -= touchMove.y;
    st += touchMove.x;
    const run = keys.has('shift') ? 1.55 : 1;
    const sp = 3.1 * run * dt;
    const pl = Math.hypot(cam.planeX, cam.planeY);
    const mx = (cam.dirX * fw + (cam.planeX / pl) * st) * sp;
    const my = (cam.dirY * fw + (cam.planeY / pl) * st) * sp;
    const moving = Math.abs(fw) + Math.abs(st) > 0.1;
    move(cam, mx, my, null);
    cam.walk = (cam.walk || 0) + (moving ? dt * 9 * run : 0);
    cam.bob = moving ? Math.sin(cam.walk) * 2.2 : cam.bob * 0.8;
    cam.moving = moving;
    cam.running = run > 1 && moving;
    // pegar itens
    for (const e of ents) {
      if (e.kind !== 'item' || e.gone) continue;
      if (Math.hypot(e.x - cam.x, e.y - cam.y) > 0.55) continue;
      if (pickup(e)) e.gone = true;
    }
  }
  function pickup(e) {
    switch (e.spr) {
      case 'municao': G.ammo.pist += 12; msg('MUNIÇÃO DE PISTOLA.'); break;
      case 'cartuchos': G.ammo.shell += 6; msg('CARTUCHOS.'); break;
      case 'colete': if (G.armor >= 100) return false; G.armor = Math.min(100, G.armor + 50); msg('COLETE.'); break;
      case 'kit': if (G.hp >= 100) return false; G.hp = Math.min(100, G.hp + 35); msg('GAZE, ESPARADRAPO E UM GRAMPEADOR. SERVE.'); break;
      case 'moeda': G.coins += 1; SFX.moeda(); msg('MOEDA DE OURO.'); return true;
      case 'escopeta_item': if (!G.have[2]) { G.have[2] = true; G.mag[2] = 6; switchWeapon(2); } G.ammo.shell += 6; msg('ESCOPETA!'); grin = 1.2; break;
      case 'fuzil_item': if (!G.have[3]) { G.have[3] = true; G.mag[3] = 30; switchWeapon(3); } G.ammo.pist += 30; msg('FUZIL!'); grin = 1.2; break;
      default: return false;
    }
    SFX.item();
    return true;
  }

  function hurt(dmg) {
    if (invuln > 0) return;
    let d = dmg * (cam.running ? 0.85 : 1);
    if (G.armor > 0) {
      const absorbed = Math.min(G.armor, d * 0.6);
      G.armor -= absorbed;
      d -= absorbed;
    }
    G.hp -= d;
    hurtFlash = Math.min(0.6, hurtFlash + 0.25);
    shake = Math.max(shake, 0.15);
    SFX.dor();
    if (G.hp <= 0) {
      G.hp = 0;
      showDead();
    }
  }

  function updateEnemies(dt) {
    for (const e of ents) {
      if (e.kind !== 'enemy' || e.dormant) continue;
      const d = ENEMY[e.type];
      e.stun = Math.max(0, e.stun - dt);
      if (e.st === 'die') {
        e.t -= dt;
        e.spr = `${e.type}_die`;
        if (e.t <= 0) { e.st = 'dead'; e.spr = `${e.type}_dead`; }
        continue;
      }
      if (e.st === 'dead') continue;
      if (d.boss && e.hp < d.hp * 0.5 && !e.called) {
        // chefão apanhou: chama reforço e fica mais nervoso (atira mais rápido)
        e.called = true;
        e.rateMul = 0.65;
        msg('PEIXOTO: "SEGURANÇA! TEM UM VELHO ARMADO NO MEU BAILE!"');
        const reforco = [enemy('blindado', { x: 10.5, y: 6.5 }), enemy('escopeta', { x: 19.5, y: 8.5 })];
        reforco.forEach((n) => { n.alert = true; ents.push(n); });
        G.stats.total += 2;
        if (!G.loggedBoss) {
          G.loggedBoss = true;
          setOperatorRemark('quem tá enfiando livro no meu servidor?? isso aqui nem é meu, mano... mas mata o velho de terno branco aí.', { priority: 'action', key: true });
        }
      }
      const dx = cam.x - e.x;
      const dy = cam.y - e.y;
      const dist = Math.hypot(dx, dy);
      const sees = dist < 13 && los(e.x, e.y, cam.x, cam.y);
      if (!e.alert && sees && dist < 9) e.alert = true;
      if (e.st === 'pain') {
        e.t -= dt;
        e.spr = `${e.type}_pain`;
        if (e.t <= 0) e.st = 'chase';
        continue;
      }
      if (!e.alert) { e.spr = `${e.type}_idle`; continue; }
      e.cd -= dt;
      if (e.st === 'aim') {
        e.t -= dt;
        e.spr = `${e.type}_aim`;
        if (e.t <= 0) {
          e.st = 'fire';
          e.t = 0.12;
          e.spr = `${e.type}_fire`;
          SFX.inimigo(dist);
          if (sees) {
            let chance = d.acc * Math.max(0.2, 1 - dist / 16) * (cam.moving ? 0.62 : 1) * (cam.running ? 0.8 : 1);
            if (e.type === 'escopeta' && dist > 5) chance *= 0.4;
            if (Math.random() < chance) {
              let dmg = d.dmg[0] + Math.random() * (d.dmg[1] - d.dmg[0]);
              if (e.type === 'escopeta') dmg *= Math.max(0.35, 1.2 - dist * 0.15);
              hurt(dmg);
            }
          }
        }
        continue;
      }
      if (e.st === 'fire') {
        e.t -= dt;
        if (e.t <= 0) { e.st = 'chase'; e.cd = d.rate * (e.rateMul || 1) * (0.8 + Math.random() * 0.5); }
        continue;
      }
      // perseguir: chega perto até a distância preferida, anda de lado um pouco, atira quando vê
      e.st = 'chase';
      if (sees && e.cd <= 0 && dist < d.range) {
        e.st = 'aim';
        e.t = d.aim;
        continue;
      }
      const want = dist > d.keep || !sees;
      let vx = 0;
      let vy = 0;
      if (want) { vx = dx / dist; vy = dy / dist; }
      else { vx = (-dy / dist) * e.sidestep * 0.6; vy = (dx / dist) * e.sidestep * 0.6; }
      const sp = d.speed * dt;
      const ox = e.x;
      const oy = e.y;
      move(e, vx * sp, vy * sp, e);
      if (Math.hypot(e.x - ox, e.y - oy) < sp * 0.2) e.sidestep *= -1;
      e.walkT += dt * 6;
      e.spr = `${e.type}_${Math.sin(e.walkT) > 0 ? 'walk1' : 'walk2'}`;
    }
  }

  function updateDoors(dt) {
    for (const [k, v] of world.doors) if (v > 0 && v < 1) world.doors.set(k, Math.min(1, v + dt * 1.6));
  }
  function updateDog(dt) {
    if (!dog || !dog.freed) return;
    const dx = cam.x - dog.x;
    const dy = cam.y - dog.y;
    const d = Math.hypot(dx, dy);
    if (d > 1.1) move(dog, (dx / d) * 3.4 * dt, (dy / d) * 3.4 * dt, dog);
    if (Math.random() < dt * 0.15) SFX.latido();
  }
  function updateFlood(dt) {
    if (!flood) return;
    flood.t -= dt;
    world.water = Math.min(0.75, world.water + dt * 0.012);
    $('ap-screen').style.setProperty('--tilt', `${Math.min(3.5, (75 - flood.t) * 0.06)}deg`);
    if (flood.t <= 0) {
      flood = null;
      hurt(999);
    }
  }

  // ------------------------------------------------------------------ DESENHO: arma, HUD, rosto
  function px(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }
  function text(str, x, y, color = '#c8a040', s = 1) {
    const t = deaccent(String(str));
    let cx = x;
    for (const ch of t) {
      const g = GLYPH[ch] || GLYPH[' '];
      for (let i = 0; i < 15; i++) if (g[i] === '1') px(cx + (i % 3) * s, y + ((i / 3) | 0) * s, s, s, color);
      cx += 4 * s;
    }
    return cx;
  }
  function drawWeapon() {
    const w = WEAPONS[G.weapon];
    const bobX = Math.sin((cam.walk || 0) * 0.5) * (cam.moving ? 6 : 0);
    const bobY = Math.abs(Math.cos((cam.walk || 0) * 0.5)) * (cam.moving ? 5 : 0);
    let lift = 0;
    if (fire.reload > 0) lift = 50 * Math.sin(Math.min(1, fire.reload / (w.reload || 1)) * Math.PI);
    if (fire.swing > 0) lift = Math.max(lift, fire.swing * 60);
    const kick = fire.kick * 8;
    const cx = W / 2 + 34 + bobX;
    const by = VIEW_H + bobY + lift + kick;
    const skin = '#c99872';
    const sleeve = '#141414';
    if (w.id === 'lapis') {
      const stab = fire.swing > 0 ? -28 * Math.sin((fire.swing / 0.25) * Math.PI) : 0;
      px(cx - 4, by - 46 + stab, 26, 30, skin);
      px(cx + 2, by - 18 + stab, 20, 22, sleeve);
      px(cx + 4, by - 78 + stab, 6, 36, '#f0c020');
      px(cx + 4, by - 84 + stab, 6, 6, '#e8c0a0');
      px(cx + 6, by - 88 + stab, 2, 4, '#333');
      return;
    }
    if (fire.flash > 0) {
      const fx = w.id === 'escopeta' ? cx - 26 : w.id === 'fuzil' ? cx - 26 : cx - 22;
      const fy = by - (w.id === 'escopeta' ? 118 : w.id === 'fuzil' ? 124 : 96);
      px(fx - 10, fy - 10, 34, 24, '#fff6b0');
      px(fx - 4, fy - 18, 22, 40, '#ffd040');
      px(fx + 2, fy - 6, 10, 14, '#fff');
    }
    const skinD = '#a87a58';
    if (w.id === 'pistola') {
      // pistola vista por trás, empunhada com as duas mãos rente ao peito
      const gx = cx - 22;
      px(gx - 30, by - 30, 40, 30, sleeve);
      px(gx + 22, by - 30, 40, 30, sleeve);
      px(gx - 2, by - 70, 26, 34, '#262626'); // ferrolho
      px(gx - 2, by - 70, 26, 3, '#4a4a4a');
      px(gx + 1, by - 76, 5, 6, '#111'); // alça de mira
      px(gx + 16, by - 76, 5, 6, '#111');
      px(gx + 10, by - 78, 2, 5, '#d8d8d8'); // massa de mira
      px(gx + 2, by - 38, 18, 14, '#181818'); // cabo
      px(gx - 14, by - 46, 18, 22, skin); // mão esquerda
      px(gx + 18, by - 44, 18, 24, skin); // mão direita
      px(gx - 4, by - 50, 30, 6, skinD); // dedões
      px(gx - 16, by - 26, 22, 8, skin);
      px(gx + 16, by - 24, 22, 8, skin);
    } else if (w.id === 'escopeta') {
      const gx = cx - 30;
      px(gx + 6, by - 104, 10, 70, '#1a1a1a'); // cano
      px(gx + 18, by - 104, 8, 66, '#222');
      px(gx + 4, by - 62, 26, 16, '#5a3a20'); // telha da bomba
      px(gx + 2, by - 66, 30, 12, skin); // mão de apoio
      px(gx + 10, by - 40, 22, 28, '#3a2616'); // coronha
      px(gx + 26, by - 44, 22, 20, skin);
      px(gx - 18, by - 36, 38, 36, sleeve);
      px(gx + 30, by - 30, 40, 30, sleeve);
    } else {
      const gx = cx - 26;
      px(gx + 8, by - 110, 8, 60, '#141414'); // cano
      px(gx + 2, by - 80, 22, 30, '#1e1e1e'); // corpo
      px(gx + 6, by - 88, 14, 8, '#2c2c2c'); // trilho / mira
      px(gx + 11, by - 94, 4, 6, '#d8d8d8');
      px(gx + 8, by - 52, 10, 18, '#111'); // carregador
      px(gx - 8, by - 64, 20, 14, skin);
      px(gx + 20, by - 48, 20, 18, skin);
      px(gx - 26, by - 40, 38, 40, sleeve);
      px(gx + 24, by - 32, 40, 32, sleeve);
    }
  }
  function drawFace(x, y) {
    // o aposentado: cabelo comprido, barba, olhar que muda; sangra conforme a saúde
    const hp = G.hp;
    const dead = hp <= 0;
    px(x, y, 24, 26, '#1c1410');
    px(x + 4, y + 4, 16, 18, '#c99872');
    px(x + 2, y + 2, 20, 5, '#1c1410');
    px(x + 2, y + 6, 3, 14, '#1c1410');
    px(x + 19, y + 6, 3, 14, '#1c1410');
    px(x + 5, y + 16, 14, 7, '#2a1e18'); // barba
    const lookX = dead ? 0 : faceLook;
    if (dead) {
      px(x + 7, y + 10, 3, 3, '#000');
      px(x + 14, y + 10, 3, 3, '#000');
    } else {
      px(x + 7, y + 10, 4, 3, '#fff');
      px(x + 13, y + 10, 4, 3, '#fff');
      px(x + 8 + lookX, y + 10, 2, 3, '#222');
      px(x + 14 + lookX, y + 10, 2, 3, '#222');
      px(x + 6, y + 8, 5, 1, '#1c1410');
      px(x + 13, y + 8, 5, 1, '#1c1410');
    }
    if (grin > 0) px(x + 9, y + 18, 6, 2, '#eee');
    else px(x + 9, y + 19, 6, 1, '#5a3020');
    if (hp < 70) px(x + 15, y + 5, 3, 4, '#8a1010');
    if (hp < 45) { px(x + 5, y + 12, 2, 5, '#8a1010'); px(x + 11, y + 4, 4, 2, '#8a1010'); }
    if (hp < 20) { px(x + 16, y + 14, 3, 6, '#8a1010'); px(x + 6, y + 6, 3, 3, '#8a1010'); }
  }
  function drawHud() {
    const y0 = VIEW_H;
    px(0, y0, W, H - y0, '#2a2622');
    px(0, y0, W, 1, '#6a6050');
    for (let i = 0; i < W; i += 4) px(i, y0 + 1 + (i % 8 ? 0 : 1), 2, 1, '#3a342c');
    const w = WEAPONS[G.weapon];
    const box = (x, wd) => { px(x, y0 + 3, wd, 26, '#1a1714'); px(x, y0 + 3, wd, 1, '#000'); };
    // munição
    box(4, 74);
    text(w.melee ? '--' : `${G.mag[G.weapon]}`, 10, y0 + 8, '#d83020', 3);
    if (!w.melee) text(`/${G.ammo[w.ammo]}`, 44, y0 + 16, '#c8a040', 1);
    text(w.name, 8, y0 + 24, '#8a8070', 1);
    // saúde
    box(82, 72);
    text(`${Math.ceil(G.hp)}%`, 88, y0 + 8, '#d83020', 3);
    text('SAUDE', 92, y0 + 24, '#8a8070', 1);
    // rosto
    px(162, y0 + 2, 28, 28, '#1a1714');
    drawFace(164, y0 + 3);
    // colete
    box(196, 72);
    text(`${Math.ceil(G.armor)}%`, 202, y0 + 8, '#d83020', 3);
    text('COLETE', 206, y0 + 24, '#8a8070', 1);
    // moedas e armas
    box(272, 124);
    text(`${G.coins}`, 280, y0 + 8, '#f0d070', 3);
    text('MOEDAS', 280, y0 + 24, '#8a8070', 1);
    for (let i = 0; i < 4; i++) text(String(i + 1), 340 + i * 12, y0 + 10, G.have[i] ? (G.weapon === i ? '#f0d070' : '#c8a040') : '#4a443a', 2);
    if (fire.reload > 0) text('RECARREGANDO', 330, y0 + 24, '#d83020', 1);
    else if (!w.melee && G.mag[G.weapon] === 0) text('R RECARREGA', 330, y0 + 24, '#d83020', 1);
    // mira
    const c = '#f0f0f0';
    px(W / 2 - 1, VIEW_H / 2 - 6, 2, 4, c);
    px(W / 2 - 1, VIEW_H / 2 + 3, 2, 4, c);
    px(W / 2 - 6, VIEW_H / 2 - 1, 4, 2, c);
    px(W / 2 + 3, VIEW_H / 2 - 1, 4, 2, c);
    // flash de dano
    if (hurtFlash > 0) {
      ctx.fillStyle = `rgba(170,0,0,${hurtFlash * 0.55})`;
      ctx.fillRect(0, 0, W, VIEW_H);
    }
    if (flood) {
      text(`O GIGANTE ESTÁ AFUNDANDO: ${Math.ceil(flood.t)}S`, 120, 12, '#9ad0ff', 1);
    }
  }

  // ------------------------------------------------------------------ LAÇO PRINCIPAL
  let last = performance.now();
  let lastFrame = null;
  function frame(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state === 'play') {
      world.time += dt;
      updatePlayer(dt);
      updateEnemies(dt);
      updateDoors(dt);
      updateDog(dt);
      updateFlood(dt);
      fire.cd = Math.max(0, fire.cd - dt);
      if (fire.reload > 0) {
        fire.reload -= dt;
        const w = WEAPONS[G.weapon];
        if (fire.reload <= 0) {
          fire.reload = 0;
          if (w.perShell) {
            G.mag[G.weapon] += 1;
            G.ammo[w.ammo] -= 1;
            SFX.shell();
            if (G.mag[G.weapon] < w.mag && G.ammo[w.ammo] > 0 && !mouseDown) fire.reload = w.reload;
          } else {
            const need = w.mag - G.mag[G.weapon];
            const take = Math.min(need, G.ammo[w.ammo]);
            G.mag[G.weapon] += take;
            G.ammo[w.ammo] -= take;
          }
        }
      }
      if (mouseDown && WEAPONS[G.weapon].auto) tryFire();
      fire.flash = Math.max(0, fire.flash - dt);
      fire.kick = Math.max(0, fire.kick - dt * 9);
      fire.swing = Math.max(0, fire.swing - dt);
      shake = Math.max(0, shake - dt);
      hurtFlash = Math.max(0, hurtFlash - dt * 1.2);
      invuln = Math.max(0, invuln - dt);
      grin = Math.max(0, grin - dt);
      beatPulse = Math.max(0, beatPulse - dt * 5);
      faceT -= dt;
      if (faceT <= 0) { faceLook = [-1, 0, 0, 1][(Math.random() * 4) | 0]; faceT = 1 + Math.random() * 2; }
      // estrobo da boate no ritmo (suave)
      world.light = L.light + (L.strobe ? beatPulse * 0.25 : 0);
    }
    if (world) {
      const sh = shake > 0 ? (Math.random() - 0.5) * shake * 10 : 0;
      const sprites = ents.filter((e) => !e.gone && e.spr);
      cam.pitch += sh * 0.2;
      lastFrame = render(R, world, cam, sprites, tex, spr, fire.flash > 0 ? 1 : 0);
      cam.pitch -= sh * 0.2;
      drawWeapon();
      drawHud();
    }
    renderMsgs();
    requestAnimationFrame(frame);
  }

  function dispose() {
    alive = false;
    stopMusic();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mousedown', onMouseDown);
    document.removeEventListener('mouseup', onMouseUp);
    document.removeEventListener('pointerlockchange', onPLC);
    if (document.pointerLockElement) document.exitPointerLock();
    try { actx?.close(); } catch {}
  }

  $('ap-back').addEventListener('click', () => {
    dispose();
    returnToCave(caveState);
  });

  // celular: deitado = controles por cima da tela; em pé = controles no vazio embaixo e mira arrastando na tela
  if (matchMedia('(pointer: coarse)').matches) {
    $('ap-screen').classList.add('touch');
    const placeTouch = () => {
      const portrait = innerHeight > innerWidth;
      const tc = $('ap-touch');
      if (portrait && tc.parentElement.id !== 'ap-wrap') { $('ap-wrap').appendChild(tc); tc.classList.add('below'); }
      if (!portrait && tc.parentElement.id !== 'ap-screen') { $('ap-screen').appendChild(tc); tc.classList.remove('below'); }
      $('ap-wrap').classList.toggle('portrait', portrait);
    };
    placeTouch();
    window.addEventListener('resize', placeTouch);
    // mirar arrastando o dedo na própria tela do jogo
    let tLook = null;
    canvas.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { tLook = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch {} } });
    canvas.addEventListener('pointermove', (e) => {
      if (!tLook || e.pointerId !== tLook.id || state !== 'play') return;
      cam.a += (e.clientX - tLook.x) * 0.008;
      cam.pitch = Math.max(-70, Math.min(70, cam.pitch - (e.clientY - tLook.y) * 0.8));
      tLook.x = e.clientX;
      tLook.y = e.clientY;
      setCam();
    });
    canvas.addEventListener('pointerup', () => { tLook = null; });
  }

  if (import.meta.env.DEV) {
    window.__ap = {
      G,
      get state() { return state; },
      get cam() { return cam; },
      get ents() { return ents; },
      goto(i) { closeOverlay(); loadLevel(i); },
      play() { closeOverlay(); state = 'play'; },
      fire: () => tryFire(),
      use: () => takedownOrUse(),
      step(sec) {
        // avança a simulação sem depender da aba visível
        const n = Math.round(sec * 60);
        for (let i = 0; i < n && state === 'play'; i++) {
          world.time += 1 / 60;
          updatePlayer(1 / 60);
          updateEnemies(1 / 60);
          updateDoors(1 / 60);
          updateDog(1 / 60);
          updateFlood(1 / 60);
          fire.cd = Math.max(0, fire.cd - 1 / 60);
          if (fire.reload > 0) { fire.reload -= 1 / 60; }
        }
      },
      lookAt(x, y) { cam.a = Math.atan2(y - cam.y, x - cam.x); setCam(); },
      tp(x, y) { cam.x = x; cam.y = y; },
    };
  }

  loadLevel(0);
  requestAnimationFrame(frame);
}
