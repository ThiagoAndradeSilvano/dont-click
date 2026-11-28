// ============================================================================
// A BAGUNÇA DO CLICKER — cada compra deixa uma tralha a mais na tela, até ela virar um lixão.
// Geradores viram bicho/coisa de verdade (1 por unidade: pombo andando no chão, ventilador girando,
// sobrinho com o "desktop" cheio de .exe, planilha travada, monitor de lan house) e cada upgrade
// pendura alguma coisa (braço no botão, mola, Leão da tarifa, café derramado no vidro, LED RGB...).
// Tudo é decoração: pointer-events none, nunca bloqueia clique, nunca cria rolagem.
// Fundo (#clt-bg) fica atrás do clicker; vidro (#clt-fg) fica por cima (manchas, migalhas, RGB).
// ============================================================================
import './clutter.css';

const S = 'stroke="#000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

const SPRITES = {
  pigeon: `<svg viewBox="0 0 62 46" class="clt-svg">
    <g class="pg-body">
      <path d="M15 25 L2 20 L5 32 Z" fill="#6b737c" ${S}/>
      <ellipse cx="30" cy="27" rx="18" ry="11" fill="#9aa3ad" ${S}/>
      <path d="M21 23 Q32 15 41 25 Q31 31 21 27 Z" fill="#7d8690" ${S}/>
      <path d="M26 37 L24 44 M34 37 L36 44" stroke="#e0567a" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <g class="pg-head">
      <path d="M38 22 Q44 26 49 20" stroke="#3fa66d" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="47" cy="14" r="7.5" fill="#8a94a0" ${S}/>
      <circle cx="49" cy="12" r="2" fill="#e8501a"/>
      <path d="M54 13 L61 15.5 L54 17.5 Z" fill="#333"/>
    </g>
  </svg>`,
  fan: `<svg viewBox="0 0 64 84" class="clt-svg">
    <rect x="29" y="50" width="6" height="22" fill="#ddd" ${S}/>
    <ellipse cx="32" cy="76" rx="18" ry="6" fill="#eee" ${S}/>
    <g class="fan-head">
      <circle cx="32" cy="28" r="25" fill="#f4f4f4" ${S}/>
      <g class="fan-blades">
        <ellipse cx="32" cy="15" rx="7" ry="12" fill="#5aa9e6" ${S}/>
        <ellipse cx="43" cy="34" rx="7" ry="12" fill="#5aa9e6" ${S} transform="rotate(120 43 34)"/>
        <ellipse cx="21" cy="34" rx="7" ry="12" fill="#5aa9e6" ${S} transform="rotate(240 21 34)"/>
      </g>
      <circle cx="32" cy="28" r="4" fill="#666" ${S}/>
      <path d="M10 18 Q32 2 54 18 M8 30 Q32 40 56 30" stroke="#999" stroke-width="1.5" fill="none"/>
    </g>
  </svg>`,
  nephew: `<svg viewBox="0 0 74 82" class="clt-svg">
    <rect x="20" y="40" width="30" height="28" rx="8" fill="#4caf50" ${S}/>
    <g class="nf-head">
      <circle cx="35" cy="26" r="14" fill="#f2c59a" ${S}/>
      <path d="M21 22 Q35 4 49 22 Z" fill="#e53935" ${S}/>
      <path d="M21 22 L8 25" stroke="#000" stroke-width="4" stroke-linecap="round"/>
      <path d="M21 22 L9 24" stroke="#e53935" stroke-width="2" stroke-linecap="round"/>
      <circle cx="39" cy="27" r="1.8" fill="#000"/><circle cx="46" cy="27" r="1.8" fill="#000"/>
      <path d="M40 34 Q44 36 47 33" stroke="#000" stroke-width="1.8" fill="none"/>
    </g>
    <g class="nf-arms"><path d="M48 50 L60 58 M24 50 L52 60" stroke="#f2c59a" stroke-width="5" stroke-linecap="round"/></g>
    <path d="M44 56 L70 56 L66 76 L40 76 Z" fill="#bbb" ${S}/>
    <path d="M47 59 L66 59 L63 72 L44 72 Z" fill="#7fd0ff" class="nf-screen"/>
    <path d="M22 68 L22 80 M44 68 L46 80" stroke="#1e3a8a" stroke-width="6" stroke-linecap="round"/>
  </svg>`,
  crt: `<svg viewBox="0 0 54 52" class="clt-svg">
    <rect x="3" y="3" width="48" height="36" rx="4" fill="#e8dfc8" ${S}/>
    <rect x="9" y="8" width="36" height="25" rx="3" fill="#0b3d1d" class="crt-screen"/>
    <path d="M13 16 L25 16 M13 21 L33 21 M13 26 L22 26" stroke="#39ff7a" stroke-width="2" class="crt-text"/>
    <rect x="20" y="39" width="14" height="6" fill="#d8cfb7" ${S}/>
    <rect x="12" y="45" width="30" height="5" rx="2" fill="#cfc6ad" ${S}/>
  </svg>`,
  house: `<svg viewBox="0 0 150 110" class="clt-svg">
    <rect x="12" y="46" width="70" height="58" fill="#ffe066" ${S}/>
    <path d="M4 50 L47 10 L90 50 Z" fill="#ff5c5c" ${S}/>
    <rect x="38" y="70" width="18" height="34" fill="#8d5524" ${S}/>
    <rect x="18" y="56" width="16" height="14" fill="#9be7ff" ${S}/>
    <path d="M26 56 L26 70 M18 63 L34 63" stroke="#000" stroke-width="2"/>
    <rect x="113" y="62" width="11" height="42" fill="#8d5524" ${S}/>
    <path d="M118 66 C 92 66 92 36 106 32 C 100 12 132 6 134 26 C 152 26 150 62 118 66 Z" fill="#43a047" ${S}/>
    <circle cx="100" cy="100" r="4" fill="#ff4fa3" ${S}/><circle cx="138" cy="99" r="4" fill="#ffd400" ${S}/>
  </svg>`,
  papers: `<svg viewBox="0 0 70 60" class="clt-svg">
    <rect x="6" y="40" width="58" height="8" fill="#fff" ${S}/>
    <rect x="9" y="32" width="56" height="8" fill="#fafafa" ${S} transform="rotate(-3 37 36)"/>
    <rect x="4" y="24" width="58" height="8" fill="#fff" ${S} transform="rotate(4 33 28)"/>
    <rect x="8" y="6" width="50" height="20" fill="#fff" ${S} transform="rotate(-6 33 16)"/>
    <path d="M14 12 L46 9 M15 17 L40 15" stroke="#888" stroke-width="2" transform="rotate(-6 33 16)"/>
    <rect x="4" y="48" width="62" height="8" fill="#fff" ${S}/>
  </svg>`,
  sheet: `<svg viewBox="0 0 34 44" class="clt-svg">
    <rect x="3" y="3" width="28" height="38" fill="#fff" ${S}/>
    <path d="M8 11 L26 11 M8 17 L24 17 M8 23 L26 23 M8 29 L18 29" stroke="#999" stroke-width="2"/>
  </svg>`,
  boombox: `<svg viewBox="0 0 90 56" class="clt-svg">
    <path d="M22 12 Q45 -2 68 12" stroke="#000" stroke-width="4" fill="none"/>
    <rect x="3" y="12" width="84" height="40" rx="6" fill="#c0c0c0" ${S}/>
    <circle cx="22" cy="33" r="12" fill="#333" ${S} class="bb-spk"/><circle cx="68" cy="33" r="12" fill="#333" ${S} class="bb-spk"/>
    <rect x="37" y="22" width="16" height="10" fill="#7fffd4" ${S}/>
    <circle cx="22" cy="33" r="4" fill="#777"/><circle cx="68" cy="33" r="4" fill="#777"/>
  </svg>`,
  cloud: `<svg viewBox="0 0 120 64" class="clt-svg">
    <path d="M24 56 C 4 56 4 30 24 30 C 22 10 52 6 58 22 C 66 6 96 10 94 30 C 116 28 116 56 96 56 Z" fill="#fff" ${S}/>
  </svg>`,
  darkcloud: `<svg viewBox="0 0 120 64" class="clt-svg">
    <path d="M24 56 C 4 56 4 30 24 30 C 22 10 52 6 58 22 C 66 6 96 10 94 30 C 116 28 116 56 96 56 Z" fill="#8c939b" ${S}/>
    <text x="60" y="47" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="13" fill="#fff">BACKUP</text>
  </svg>`,
  speaker: `<svg viewBox="0 0 40 48" class="clt-svg">
    <rect x="3" y="3" width="34" height="42" rx="4" fill="#6d4c41" ${S}/>
    <circle cx="20" cy="15" r="6" fill="#222" ${S}/><circle cx="20" cy="32" r="9" fill="#222" ${S}/>
    <circle cx="20" cy="32" r="3" fill="#777"/>
  </svg>`,
  arm: `<svg viewBox="0 0 48 50" class="clt-svg">
    <path d="M46 40 L26 40 Q14 40 14 28 L14 22" stroke="#000" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M46 40 L26 40 Q14 40 14 28 L14 22" stroke="#f2c59a" stroke-width="8" fill="none" stroke-linecap="round"/>
    <ellipse class="arm-bicep" cx="26" cy="33" rx="9" ry="7" fill="#f2c59a" ${S}/>
    <circle cx="14" cy="16" r="7" fill="#f2c59a" ${S}/>
  </svg>`,
  spring: `<svg viewBox="0 0 70 30" class="clt-svg">
    <path d="M6 15 L12 3 L20 27 L28 3 L36 27 L44 3 L52 27 L58 3 L64 15" stroke="#555" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
  </svg>`,
  rope: `<svg viewBox="0 0 70 54" class="clt-svg">
    <rect x="4" y="8" width="6" height="40" fill="#e6b422" ${S}/><circle cx="7" cy="7" r="5" fill="#ffd54f" ${S}/>
    <rect x="1" y="46" width="12" height="5" fill="#e6b422" ${S}/>
    <path d="M10 14 Q38 34 66 14" stroke="#b71c1c" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`,
};

const EXE_NAMES = [
  'antivirus(2).exe', 'acelerador_de_pc.exe', 'jogos_gratis.exe', 'barra_de_ferramentas.exe',
  'baixar_memoria_ram.exe', 'antivirus_DE_VERDADE.exe', 'limpador_de_registro.exe', 'codec_pack_TUDO.exe',
  'NAO_ABRIR.exe', 'foto.jpg.exe', 'mais_fps.exe', 'instalar.exe', 'instalar(1).exe', 'driver_do_mouse.exe',
  'proteção_da_proteção.exe', 'papel_de_parede_animado.exe', 'trabalho_FINAL.doc', 'senha_do_wifi.txt',
  'pasta nova', 'pasta nova (2)', 'novo atalho (7)', 'DESINSTALADOR.exe', 'Lixeira (cheia)', 'meme.bmp',
];
const EXCEL_JUNK = ['#REF!', '#####', '#DIV/0!', '=SOMA(', '#VALOR!', '2011', '???', '#N/D', '0', 'NÃO MEXER'];

// Lugares fixos (em % da tela) pra tralha não pular de lugar a cada compra
const FAN_SPOTS = [[2, 20], [90, 20], [5, 47], [91, 46], [13, 4], [80, 4], [2, 70], [92, 68]];
const ICON_COLS = [0.6, 6.4, 12.2];
const ICON_ROWS = [14, 24, 34, 44, 54, 64, 74];

// Pseudoaleatório fixo por semente (mesma posição sempre)
const seeded = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const store = {
  get(k) {
    try { return Number(sessionStorage.getItem(k) || 0); } catch { return 0; }
  },
  set(k, v) {
    try { sessionStorage.setItem(k, String(v)); } catch {}
  },
};

let bg = null;
let fg = null;
let rig = null;
let arena = null;
let excelTimer = null;
let ownedUpgrades = [];

function el(cls, html = '', style = '') {
  const d = document.createElement('div');
  d.className = cls;
  if (html) d.innerHTML = html;
  if (style) d.setAttribute('style', style);
  return d;
}

const has = (id) => ownedUpgrades.includes(id);

export function disposeClutter() {
  if (excelTimer) clearInterval(excelTimer);
  excelTimer = null;
  bg = fg = rig = arena = null;
}

// Monta a bagunça inteira (chamado a cada redesenho do clicker)
export function mountClutter(app, state) {
  disposeClutter();
  ownedUpgrades = state.upgrades || [];
  bg = el('clt-layer clt-bg');
  fg = el('clt-layer clt-fg');
  bg.id = 'clt-bg';
  fg.id = 'clt-fg';
  app.prepend(bg);
  app.append(fg);
  rig = app.querySelector('#btn-rig');
  arena = app.querySelector('.clicker-arena');

  mountUpgradeJunk();
  syncClutter(state);

  excelTimer = setInterval(() => {
    if (!fg || !document.body.contains(bg)) return;
    const cells = bg.querySelectorAll('.clt-xl-cell');
    if (!cells.length) return;
    for (let i = 0; i < 3; i++) {
      const c = cells[Math.floor(Math.random() * cells.length)];
      c.textContent = EXCEL_JUNK[Math.floor(Math.random() * EXCEL_JUNK.length)];
    }
  }, 700);
}

function mountUpgradeJunk() {
  // Tema Creche: casinha e árvore no Paint
  if (has('kids_theme')) bg.append(el('clt-house', SPRITES.house));

  // Som de Botão: caixinha de som do lado do botão
  if (has('sound') && rig) rig.append(el('clt-speaker', SPRITES.speaker));

  // Dedo de Academia: o botão ganhou braço
  if (has('click_plus_1') && rig) {
    rig.append(el('clt-arm clt-arm-l', SPRITES.arm));
    rig.append(el('clt-arm clt-arm-r', SPRITES.arm));
  }

  // Mola de Sofá Velho
  if (has('click_plus_4') && rig) rig.append(el('clt-spring', SPRITES.spring));

  // Multiplicador x2: o Leão da tarifa sentado no placar
  if (has('tax_mult') && arena) arena.append(el('clt-lion', '<span class="clt-lion-face">🦁</span><span class="clt-lion-tag">tarifa</span>'));

  // Clima: nuvem que atravessa a tela (chove, neva, gira conforme o céu do widget)
  if (has('weather_widget')) {
    bg.append(el('clt-cloud', `${SPRITES.cloud}<div class="clt-precip"></div>`));
    const sky = document.getElementById('weather-sky')?.textContent || '';
    clutterSetSky(sky);
  }

  // Conquistas: pilha de medalha que cresce sozinha
  if (has('achievements')) {
    bg.append(el('clt-medals'));
    const n = Math.min(60, store.get('nc_medals'));
    for (let i = 0; i < n; i++) placeMedal(i);
  }

  // Contrato: papelada no chão e folha voando
  if (has('terms_popup')) {
    bg.append(el('clt-papers', SPRITES.papers));
    [[34, 78, -14], [60, 86, 22], [24, 62, 8]].forEach(([x, y, r], i) =>
      bg.append(el('clt-sheet', SPRITES.sheet, `left:${x}%; top:${y}%; --r:${r}deg; --d:${i * 0.7}s`))
    );
  }

  // Lei dos Biscoitos: migalha no vidro (cresce toda vez que aceita o banner)
  if (has('cookie_banner')) {
    bg.append(el('clt-cookie', '🍪'));
    const n = Math.min(90, store.get('nc_crumbs'));
    for (let i = 0; i < n; i++) placeCrumb(i);
  }

  // Café Requentado: mancha de caneca no vidro, inclusive em cima da loja
  if (has('gen_boost')) {
    [[58, 30, 1], [73, 62, 0.8], [20, 76, 1.1], [41, 12, 0.7]].forEach(([x, y, s]) =>
      fg.append(el('clt-coffee', '', `left:${x}%; top:${y}%; --s:${s}`))
    );
  }

  // Backup em Nuvem: nuvem de chuva estacionada (com o backup dentro, molhando)
  if (has('cloud_sync')) bg.append(el('clt-backup', `${SPRITES.darkcloud}<div class="clt-precip rain"></div>`));

  // Rádio Sala de Espera: radinho no chão soltando nota
  if (has('elevator_music')) {
    bg.append(
      el(
        'clt-boombox',
        `${SPRITES.boombox}${['♪', '♫', '♪', '♬'].map((n, i) => `<span class="clt-note" style="--i:${i}">${n}</span>`).join('')}`
      )
    );
  }

  // Overclock: LED RGB gamer em volta da tela inteira
  if (has('turbo_click')) fg.append(el('clt-rgb'));

  // Botão Dourado VIP: cordão de veludo, tapete vermelho e brilho
  if (has('vip_gold') && rig) {
    rig.append(el('clt-carpet'));
    rig.append(el('clt-rope clt-rope-l', SPRITES.rope));
    rig.append(el('clt-rope clt-rope-r', SPRITES.rope));
    ['12%,8%', '86%,14%', '4%,70%', '92%,76%', '50%,-14%'].forEach((p, i) => {
      const [x, y] = p.split(',');
      rig.append(el('clt-spark', '✨', `left:${x}; top:${y}; --i:${i}`));
    });
  }
}

// Geradores: 1 tralha por unidade comprada (chamado também depois de cada contratação)
export function syncClutter(state) {
  if (!bg) return;
  const counts = Object.fromEntries((state.generators || []).map((g) => [g.id, g.count || 0]));
  ensureCount('clt-finger', Math.min(12, counts.ghost_finger || 0), rig, makeFinger);
  ensureCount('clt-pigeon', Math.min(15, counts.pigeon || 0), bg, makePigeon);
  ensureCount('clt-poop', Math.min(8, Math.floor((counts.pigeon || 0) / 2)), fg, makePoop);
  ensureCount('clt-fan', Math.min(FAN_SPOTS.length, counts.oscillating_fan || 0), bg, makeFan);
  ensureCount('clt-nephew', Math.min(6, counts.nephew || 0), bg, makeNephew);
  ensureCount('clt-icon', Math.min(ICON_COLS.length * ICON_ROWS.length, (counts.nephew || 0) * 3), bg, makeIcon);
  ensureCount('clt-xl', Math.min(6, counts.excel_macro || 0), bg, makeExcel);
  ensureCount('clt-crt', Math.min(12, counts.lan_house || 0), bg, makeCrt);
  const lan = counts.lan_house || 0;
  if (lan > 0 && !bg.querySelector('.clt-lan-sign')) bg.append(el('clt-lan-sign', 'LAN HOUSE<br><small>R$ 1,50 a hora</small>'));
  // Ventilador ligado: a papelada e os ícones balançam no vento
  bg.classList.toggle('clt-windy', (counts.oscillating_fan || 0) > 0);
}

function ensureCount(cls, want, parent, make) {
  if (!parent) return;
  const have = parent.querySelectorAll(`.${cls}`);
  for (let i = have.length; i < want; i++) {
    const node = make(i);
    node.classList.add('clt-new');
    parent.append(node);
  }
  for (let i = have.length - 1; i >= want; i--) have[i].remove();
}

function makeFinger(i) {
  // arco pelos lados e por baixo do botão (em cima fica o placar)
  const order = [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6];
  const a = ((-35 + (order[i] / 11) * 250) * Math.PI) / 180;
  const x = 50 + Math.cos(a) * 118;
  const y = 50 + Math.sin(a) * 100;
  const deg = (a * 180) / Math.PI + 180;
  return el('clt-finger', '<span>👉</span>', `left:${x}%; top:${y}%; --deg:${deg.toFixed(0)}deg; --d:${(seeded(i) * 1.6).toFixed(2)}s`);
}

function makePigeon(i) {
  const x = 3 + seeded(i + 1) * 88;
  const travel = 4 + seeded(i + 40) * 8;
  const dur = 7 + seeded(i + 80) * 7;
  const y = seeded(i + 120) * 16;
  return el(
    'clt-pigeon',
    SPRITES.pigeon,
    `left:${x.toFixed(1)}%; bottom:${y.toFixed(0)}px; --travel:${travel.toFixed(1)}vw; --dur:${dur.toFixed(1)}s; --d:-${(seeded(i + 7) * dur).toFixed(1)}s`
  );
}

function makePoop(i) {
  const x = 8 + seeded(i + 300) * 82;
  const y = 6 + seeded(i + 330) * 80;
  return el('clt-poop', '', `left:${x.toFixed(1)}%; top:${y.toFixed(1)}%; --r:${(seeded(i + 360) * 360).toFixed(0)}deg`);
}

function makeFan(i) {
  const [x, y] = FAN_SPOTS[i];
  return el('clt-fan', SPRITES.fan, `left:${x}%; top:${y}%; --d:${(seeded(i + 500) * 2).toFixed(2)}s`);
}

function makeNephew(i) {
  return el('clt-nephew', SPRITES.nephew, `left:${(13 + i * 4.6).toFixed(1)}%; --d:${(seeded(i + 600) * 1).toFixed(2)}s`);
}

function makeIcon(i) {
  const col = Math.floor(i / ICON_ROWS.length);
  const row = i % ICON_ROWS.length;
  const name = EXE_NAMES[i % EXE_NAMES.length];
  const kind = name.endsWith('.exe') ? 'exe' : name.includes('Lixeira') ? 'bin' : name.includes('pasta') ? 'dir' : 'doc';
  return el(
    `clt-icon clt-icon-${kind}`,
    `<i></i><span>${name}</span>`,
    `left:${ICON_COLS[col]}%; top:${ICON_ROWS[row]}%; --d:${(seeded(i + 700) * 2).toFixed(2)}s`
  );
}

function makeExcel(i) {
  const cells = Array.from({ length: 12 }, (_, k) => `<b class="clt-xl-cell">${EXCEL_JUNK[(i + k) % EXCEL_JUNK.length]}</b>`).join('');
  return el(
    'clt-xl',
    `<div class="clt-xl-title">Planilha_FINAL(${i + 2}).xls</div><div class="clt-xl-grid">${cells}</div>`,
    `left:${82 + i * 1.1}%; top:${30 + i * 6}%`
  );
}

function makeCrt(i) {
  // pilha de monitor na margem direita: 4 por fileira, uma fileira em cima da outra
  const col = i % 4;
  const row = Math.floor(i / 4);
  return el(
    'clt-crt',
    SPRITES.crt,
    `right:${(1 + col * 3.6 + row * 1.8).toFixed(1)}%; bottom:calc(${row} * clamp(30px, 5.6dvh, 46px)); --d:${(seeded(i + 900) * 3).toFixed(2)}s`
  );
}

function placeMedal(i) {
  const pile = bg?.querySelector('.clt-medals');
  if (!pile) return;
  const row = Math.floor(Math.sqrt(i * 2));
  const x = 50 + (seeded(i + 1000) - 0.5) * Math.max(10, 90 - row * 14);
  const y = row * 9 + seeded(i + 1100) * 4;
  pile.append(el('clt-medal', '🏅', `left:${x.toFixed(0)}%; bottom:${y.toFixed(0)}px; --r:${((seeded(i + 1200) - 0.5) * 70).toFixed(0)}deg`));
}

function placeCrumb(i) {
  const x = seeded(i + 1300) * 100;
  const y = seeded(i + 1400) * 100;
  const sz = 3 + seeded(i + 1500) * 5;
  fg?.append(el('clt-crumb', '', `left:${x.toFixed(1)}%; top:${y.toFixed(1)}%; width:${sz.toFixed(1)}px; height:${(sz * 0.8).toFixed(1)}px; --r:${(seeded(i + 1600) * 90).toFixed(0)}deg`));
}

// ---- reações (chamadas pelo main.js) ----
export function clutterOnClick() {
  if (!rig) return;
  rig.querySelectorAll('.clt-arm').forEach((a) => {
    a.classList.remove('flex');
    void a.offsetWidth;
    a.classList.add('flex');
  });
  const spring = rig.querySelector('.clt-spring');
  if (spring) {
    spring.classList.remove('boing');
    void spring.offsetWidth;
    spring.classList.add('boing');
  }
  const spk = rig.querySelector('.clt-speaker');
  if (spk) {
    const n = el('clt-pop-note', Math.random() < 0.5 ? '♪' : '♫');
    spk.append(n);
    setTimeout(() => n.remove(), 900);
  }
}

export function clutterOnTax() {
  const lion = arena?.querySelector('.clt-lion');
  if (!lion) return;
  lion.classList.remove('chomp');
  void lion.offsetWidth;
  lion.classList.add('chomp');
}

export function clutterAddMedal() {
  if (!bg?.querySelector('.clt-medals')) return;
  const n = store.get('nc_medals');
  if (n >= 60) return;
  store.set('nc_medals', n + 1);
  placeMedal(n);
}

export function clutterAddCrumbs() {
  if (!fg || !has('cookie_banner')) return;
  const n = store.get('nc_crumbs');
  const next = Math.min(90, n + 8);
  store.set('nc_crumbs', next);
  for (let i = n; i < next; i++) placeCrumb(i);
}

const SKY_MODE = { '🌧️': 'rain', '⛈️': 'rain storm', '🌦️': 'rain', '🌨️': 'snow', '🌪️': 'spin', '🌈': 'rainbow' };
export function clutterSetSky(emoji) {
  const c = bg?.querySelector('.clt-cloud');
  if (!c) return;
  c.className = `clt-cloud ${SKY_MODE[emoji] || ''}`;
}
