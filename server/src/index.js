import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { registerSantuarioRoutes, publicSanctuary, devSetSanctuary, pickReturnVisit } from './santuario.js';
import { registerRiddleRoutes, riddleClient, devRiddle, tickRiddleClock, clearDevRiddleLock, armRiddleClock } from './riddles.js';
import { registerArquivoRoutes, publicArquivo, devSetArquivo } from './arquivo.js';
import { registerHintRoutes } from './hints.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'players.json');

const app = express();
const PORT = process.env.PORT || 3088;
const COOKIE_NAME = 'dc_sid';

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

/*
 * GERADORES REPETÍVEIS ("Automação Duvidosa" — estilo Cookie Clicker, custo sobe 16% por nível)
 * Calibrados matematicamente para uma jornada viciante de ~18 a 22 minutos até zerar todos os 16 upgrades!
 */
const GENERATORS = [
  {
    id: 'ghost_finger',
    name: 'Dedo Indicador Terceirizado',
    baseCost: 15,
    cps: 0.5,
    desc: 'Um dedo de aluguel. Aperta o botão a cada dois segundos, sem nenhuma vontade.',
  },
  {
    id: 'pigeon',
    name: 'Pombo Treinado com Milho',
    baseCost: 90,
    cps: 2.5,
    desc: 'Bica o botão esquerdo em troca de farelo imaginário. Às vezes bica você.',
  },
  {
    id: 'oscillating_fan',
    name: 'Ventilador Amarrado no Mouse',
    baseCost: 480,
    cps: 11,
    desc: 'Toda vez que gira pra direita puxa o fio e dá uns cliques. Refresca também.',
  },
  {
    id: 'nephew',
    name: 'Sobrinho que Mexe com PC',
    baseCost: 2200,
    cps: 42,
    desc: 'Clica rápido enquanto instala 4 antivírus diferentes sem querer.',
  },
  {
    id: 'excel_macro',
    name: 'Planilha do Excel com Macro Travada',
    baseCost: 9500,
    cps: 150,
    desc: 'Ninguém sabe quem fez em 2011. Se fechar, para tudo. Não fecha.',
  },
  {
    id: 'lan_house',
    name: 'Lan House Abandonada de 2007',
    baseCost: 42000,
    cps: 520,
    desc: '14 computadores de teclado engordurado clicando 24h. O dono sumiu em 2009.',
  },
];

const GEN_MAP = Object.fromEntries(GENERATORS.map((g) => [g.id, g]));
// Limite de unidades por item de automação (o servidor recusa acima disso)
const GEN_MAX = 15;

function getGeneratorCost(gen, ownedCount) {
  return Math.floor(gen.baseCost * Math.pow(1.16, ownedCount));
}

/*
 * 16 UPGRADES DE INTERFACE / POWER-UPS (~20 MINUTOS DE PROGRESSÃO):
 * - Itens 1 a 12: Comprados no modo mudo (~15 min de jogo)
 * - Item 13 ('cloud_sync' — faltando exatamente os 3 últimos!): Dispara o ERRO FALADO onde o cara aparece pela 1ª vez!
 * - Itens 14, 15 e 16 (os 3 últimos power-ups!): Pega após voltar do erro (~4-5 min finais) até ouvir "pode meter o pé"!
 */
const SHOP_ITEMS = [
  {
    id: 'sound',
    name: 'Som de Botão (Grátis*)',
    cost: 12,
    desc: 'Agora o botão faz "pi". *O "pi" é cobrado à parte.',
  },
  {
    id: 'click_plus_1',
    name: 'Dedo de Academia (+1/clique)',
    cost: 45,
    desc: 'Seu indicador começou a fazer supino. +1 por clique, -1 de dignidade.',
  },
  {
    id: 'fake_progress',
    name: 'Barra de Progresso',
    cost: 120,
    desc: 'Uma barra que enche. Ninguém sabe do quê. Nem ela.',
  },
  {
    id: 'kids_theme',
    name: 'Tema Creche Premium',
    cost: 280,
    desc: 'Papel de parede feito no Paint por um estagiário de 6 anos. Acompanha um sol.',
  },
  {
    id: 'cookie_banner',
    name: 'Lei dos Biscoitos (Conformidade)',
    cost: 650,
    desc: 'Um aviso de cookies que trava tudo até você aceitar. Ele volta. Você pagou por isso.',
  },
  {
    id: 'useless_hints',
    name: 'Central de Dicas™ (Beta)',
    cost: 900,
    desc: 'Instala um botão oficial de dicas altamente avançadas para quem esqueceu como funciona um botão.',
  },
  {
    id: 'click_plus_4',
    name: 'Mola de Sofá Velho (+4/clique)',
    cost: 1400,
    desc: 'Arrancada do sofá da sua tia. Range um pouco, mas rende +4.',
  },
  {
    id: 'search_bar',
    name: 'Barra de Pesquisa',
    cost: 3000,
    desc: 'Pesquisa qualquer coisa dentro desta página. A página tem um botão.',
  },
  {
    id: 'tax_mult',
    name: 'Multiplicador Corporativo x2',
    cost: 6500,
    desc: 'Dobra o seu clique!* *Sujeito a tarifa de conveniência, IOF do dedo e taxa da taxa.',
  },
  {
    id: 'weather_widget',
    name: 'Widget de Clima & Relógio',
    cost: 13500,
    desc: 'Mostra o tempo lá fora e a temperatura aqui dentro. Dá 23°C. Sempre deu.',
  },
  {
    id: 'achievements',
    name: 'Sistema de Conquistas',
    cost: 26000,
    desc: 'Medalhas por coisas que você ia fazer de qualquer jeito.',
  },
  {
    id: 'terms_popup',
    name: 'Contrato de Licença v4.2',
    cost: 50000,
    desc: 'Quarenta páginas de juridiquês. Ninguém lê. Nem quem escreveu.',
  },
  {
    id: 'gen_boost',
    name: 'Café Requentado pra Equipe (x2)',
    cost: 95000,
    desc: 'Pombo, ventilador e sobrinho produzem o dobro. Ninguém lavou a garrafa térmica.',
  },
  // === 13º ITEM (FALTANDO OS 3 ÚLTIMOS!): DISPARA O ERRO ONDE ELE APARECE FALANDO! ===
  {
    id: 'cloud_sync',
    name: 'Backup em Nuvem Oficial',
    cost: 175000,
    desc: 'Salva seu progresso numa nuvem de verdade. Pode chover.',
    triggersAwakening: true,
  },
  // === OS 3 ÚLTIMOS POWER-UPS APÓS VOLTAR DO ERRO (~16 min -> ~20 min) ===
  {
    id: 'elevator_music',
    name: 'Rádio Sala de Espera FM',
    cost: 280000,
    desc: 'Trilha exclusiva de consultório de dentista, em loop eterno. Dá pra mutar (não recomendamos).',
  },
  {
    id: 'turbo_click',
    name: 'Overclock Geral (Tudo x3)',
    cost: 460000,
    desc: 'Triplica cliques e produção. O cooler do seu PC pediu as contas.',
  },
  {
    id: 'vip_gold',
    name: 'Botão Dourado VIP™ (100%)',
    cost: 850000,
    desc: 'Pinta o botão de dourado e zera o jogo. É isso. É o final. Pode ir.',
  },
];

const SHOP_MAP = Object.fromEntries(SHOP_ITEMS.map((it) => [it.id, it]));

function loadDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = { totalGlobalClicks: 0, players: {} };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch {
    return { totalGlobalClicks: 0, players: {} };
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function computeFingerprintHash(ip, clientMeta = {}) {
  const raw = [
    ip,
    clientMeta.userAgent || '',
    clientMeta.screen || '',
    clientMeta.timezone || '',
    clientMeta.language || '',
  ].join('|');
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16);
}

function normalizePlayer(player) {
  const validStages = [
    'button',
    'button_crashed_1',
    'button_2',
    'button_crashed_2',
    'trote',
    'shape_test',
    'post_shapes_crash',
    'mundane_clicker',
    'awakening_error',
    'awakened_clicker',
    'shitty_loading',
    'subsolo_2d',
    'cave_2d',
    'cave_escaped',
    'santuario',
    'arquivo',
    'arquivo_done',
  ];
  if (!validStages.includes(player.stage)) player.stage = 'button';
  if (typeof player.troteStep !== 'number' || player.troteStep < 0 || player.troteStep >= TROTE_STEPS.length) player.troteStep = 0;
  if (typeof player.sessionClicks !== 'number') player.sessionClicks = 0;
  if (typeof player.crashes !== 'number') player.crashes = 0;
  if (typeof player.firstCrashClicks !== 'number') player.firstCrashClicks = 9;
  if (typeof player.points !== 'number') player.points = 0;
  if (typeof player.temperature !== 'number') player.temperature = 23;
  if (typeof player.postMaxClicks !== 'number') player.postMaxClicks = 0;
  if (typeof player.overheated !== 'boolean') player.overheated = false;
  if (typeof player.forcedSubsolo !== 'boolean') player.forcedSubsolo = false;
  if (typeof player.lampBroken !== 'boolean') player.lampBroken = false;
  if (typeof player.subsoloSolved !== 'boolean') player.subsoloSolved = false;
  if (!player.caveState || typeof player.caveState !== 'object') {
    player.caveState = {
      row: 1,
      col: 2,
      inventory: ['0'],
      cleared: [],
      booksOwned: [],
      booksSolved: [],
      plungerArmed: false,
      introDone: false,
    };
  }
  if (!Array.isArray(player.caveState.booksOwned)) player.caveState.booksOwned = [];
  if (!Array.isArray(player.caveState.booksSolved)) player.caveState.booksSolved = [];
  if (!Array.isArray(player.upgrades)) player.upgrades = [];
  if (!player.generators || typeof player.generators !== 'object') player.generators = {};
  if (!Array.isArray(player.flags)) player.flags = [];
  if (!Array.isArray(player.sessionClickTimestamps)) player.sessionClickTimestamps = [];
  if (!player.clickerStartedAt) player.clickerStartedAt = null;
  return player;
}

/*
 * DETECTOR PSICOLÓGICO DE CONTAGEM HUMANA ("1... 2... 3... 4... 5... 6... 7... 8... 9"):
 * Analisa os intervalos em milissegundos entre os cliques até o 1º erro.
 * - Quem clica metralhando rápido (< 260ms de média): NÃO está contando mentalmente.
 * - Quem clica caótico (ora 200ms, ora 1800ms): NÃO está contando, está explorando.
 * - Quem abre em outro aparelho/aba SÓ PRA CONTAR clica cadenciado (média entre 340ms e 1800ms,
 *   com baixo coeficiente de variação entre os intervalos)!
 */
function detectDeliberateCounting(timestamps = []) {
  if (timestamps.length < 7) return false;

  const intervals = [];
  for (let i = 1; i < timestamps.length; i++) {
    intervals.push(timestamps[i] - timestamps[i - 1]);
  }

  // Ignora o 1º intervalo caso a pessoa tenha testado o 1º clique e depois começado a contar do 2 em diante,
  // checando tanto todos os intervalos quanto os últimos 6 intervalos!
  const checkSlice = (arr) => {
    if (arr.length < 6) return false;
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    // Cadência humana de contar "um... dois... três...": entre 0.34s e 1.85s por clique
    if (mean < 340 || mean > 1850) return false;

    const variance = arr.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / arr.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / mean; // coeficiente de variação

    // Se a variação de ritmo for menor que 23% e nenhum clique foi metralhado (<220ms), a pessoa está contando no compasso!
    const minInt = Math.min(...arr);
    return cv <= 0.23 && minInt >= 220;
  };

  return checkSlice(intervals) || checkSlice(intervals.slice(1));
}

function resolvePlayer(req, res, clientMeta = {}) {
  const db = loadDb();
  const ip = getClientIp(req);
  const fpHash = computeFingerprintHash(ip, clientMeta);

  let playerId = req.cookies[COOKIE_NAME];

  if ((!playerId || !db.players[playerId]) && clientMeta.localToken && db.players[clientMeta.localToken]) {
    playerId = clientMeta.localToken;
  }

  if (!playerId || !db.players[playerId]) {
    const existingByFp = Object.values(db.players).find((p) => p.fpHash === fpHash);
    if (existingByFp) {
      playerId = existingByFp.id;
    }
  }

  const now = new Date().toISOString();
  if (!playerId || !db.players[playerId]) {
    playerId = crypto.randomUUID();
    db.players[playerId] = {
      id: playerId,
      fpHash,
      ip,
      clicks: 0,
      sessionClicks: 0,
      crashes: 0,
      firstCrashClicks: 9,
      stage: 'button',
      points: 0,
      upgrades: [],
      generators: {},
      flags: [],
      clickerStartedAt: null,
      visits: 0,
      firstSeenAt: now,
      lastSeenAt: now,
      history: [],
    };
  }

  const player = normalizePlayer(db.players[playerId]);
  const prevSeenAt = player.lastSeenAt || null; // último sinal de vida antes deste pedido (pra volta do jogador)
  player.lastSeenAt = now;
  player.fpHash = fpHash;

  res.cookie(COOKIE_NAME, playerId, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 365,
  });

  return { db, player, prevSeenAt };
}

function computeTotalCps(player) {
  let raw = 0;
  for (const gen of GENERATORS) {
    const count = player.generators[gen.id] || 0;
    raw += count * gen.cps;
  }
  if (player.upgrades.includes('gen_boost')) raw *= 2;
  if (player.upgrades.includes('turbo_click')) raw *= 3;
  return Math.round(raw * 10) / 10;
}

function computeManualClickValues(player) {
  let base = 1;
  if (player.upgrades.includes('click_plus_1')) base += 1;
  if (player.upgrades.includes('click_plus_4')) base += 4;
  // +2% do CPS somado ao clique manual pra clicar sempre valer muito a pena durante os 20 minutos!
  const cpsBonus = Math.floor(computeTotalCps(player) * 0.04);
  base += cpsBonus;

  if (player.upgrades.includes('turbo_click')) base *= 3;

  let grossGain = base;
  let tax = 0;

  if (player.upgrades.includes('tax_mult')) {
    grossGain = base * 2;
    // Cobra 45% de tarifa pra trollar no começo (+2 -1 = +1 quando base=1!), mas dá uma leve ajudinha quando base cresce
    tax = base === 1 ? 1 : Math.max(1, Math.floor(base * 0.65));
  }

  return { grossGain, tax, netGain: grossGain - tax };
}

function buildShopState(player) {
  return SHOP_ITEMS.map((item) => ({
    id: item.id,
    name: item.name,
    cost: item.cost,
    desc: item.desc,
    owned: player.upgrades.includes(item.id),
  }));
}

function buildGeneratorsState(player) {
  let mult = 1;
  if (player.upgrades.includes('gen_boost')) mult *= 2;
  if (player.upgrades.includes('turbo_click')) mult *= 3;

  return GENERATORS.map((gen) => {
    const count = player.generators[gen.id] || 0;
    return {
      id: gen.id,
      name: gen.name,
      cost: getGeneratorCost(gen, count),
      cps: Math.round(gen.cps * mult * 10) / 10,
      count,
      max: GEN_MAX,
      desc: gen.desc,
    };
  });
}

function isAllUpgradesOwned(player) {
  return SHOP_ITEMS.every((it) => player.upgrades.includes(it.id));
}

function getMinutesInClicker(player) {
  if (!player.clickerStartedAt) return 15;
  const diffMs = Date.now() - new Date(player.clickerStartedAt).getTime();
  return Math.max(1, Math.round(diffMs / 60000));
}

function buildClientPayload(player) {
  return {
    token: player.id,
    stage: player.stage,
    troteStep: player.troteStep,
    troteId: player.stage === 'trote' ? TROTE_STEPS[player.troteStep]?.id || null : null,
    totalClicks: player.clicks,
    points: Math.floor(player.points * 10) / 10,
    cps: computeTotalCps(player),
    upgrades: player.upgrades,
    generators: buildGeneratorsState(player),
    allOwned: isAllUpgradesOwned(player),
    temperature: player.temperature,
    overheated: player.overheated,
    forcedSubsolo: player.forcedSubsolo,
    lampBroken: player.lampBroken,
    subsoloSolved: player.subsoloSolved,
    caveState: player.caveState,
    sanctuary: player.stage === 'santuario' ? publicSanctuary(player) : null,
    arquivo: player.stage === 'arquivo' || player.stage === 'arquivo_done' ? publicArquivo(player) : null,
    minutesPlayed: getMinutesInClicker(player),
    shop: buildShopState(player),
    buttonLabel: 'Não clique',
  };
}

// ============================================================================
// O TROTE (Cap. 1, mudo): depois da 2ª queda do botão, ~6 min de pegadinhas sem uma palavra dele.
// É mais uma barreira anti-curioso: o site tenta de tudo pro visitante desistir e fechar a aba.
// Cada etapa termina com ação do jogador; `crash` = a página "cai" de novo (erro falso + Recarregar).
// A ordem vive aqui no servidor: o cliente só avança a etapa em que o servidor diz que ele está.
// ============================================================================
const TROTE_STEPS = [
  { id: 'foge' },                          // o botão foge do mouse, cai da página e espia do rodapé
  { id: 'multidao', crash: 'timeout' },    // 24 botões, só um é o "Botão" de verdade
  { id: 'carregando' },                    // barra que trava em 99%, volta, carrega o carregamento
  { id: 'certeza' },                       // "Deseja continuar?" → "Tem certeza?" → ...
  { id: 'captcha', crash: 'redirect' },    // verificação humana impossível até admitir ser robô
  { id: 'parado' },                        // "em manutenção": o relógio só anda se você não mexer em nada
  { id: 'bloquinhos' },                    // as formas secas originais
  { id: 'quadrado' },                      // tudo só entra no buraco quadrado
  { id: 'torre' },                         // empilhar 3 blocos (do maior pro menor)
  { id: 'pontos' },                        // ligue os pontos 1→6 e o desenho vira o botão
  { id: 'fim', crash: 'reset' },           // FIM falso com créditos e cena pós-créditos
];

// Sessão / Reload — Máquina de Estados 100% imune a cliques rápidos extras!
// Fluxo exato:
// 1) 'button' (9 cliques) -> 'button_crashed_1'
// 2) Reload -> 'button_2' (5 cliques — SEGUNDA APARIÇÃO DO BOTÃO!) -> 'button_crashed_2'
// 3) Reload -> 'shape_test' (Bloquinhos) -> 'post_shapes_crash'
// 4) Reload -> 'mundane_clicker'
app.post('/api/session', (req, res) => {
  const { db, player, prevSeenAt } = resolvePlayer(req, res, req.body);
  player.visits += 1;
  player.sessionClicks = 0;
  player.sessionClickTimestamps = [];

  if (player.stage === 'button_crashed_1') {
    player.stage = 'button_2';
  } else if (player.stage === 'button_crashed_2' || (player.stage === 'button' && player.crashes >= 2)) {
    // Depois da 2ª queda começa o trote (antes ia direto pros bloquinhos, que agora são uma etapa dele)
    player.stage = 'trote';
    player.troteStep = 0;
    player.troteStartedAt = new Date().toISOString();
  } else if (player.stage === 'button' && player.crashes === 1) {
    player.stage = 'button_2';
  } else if (player.stage === 'post_shapes_crash') {
    player.stage = 'mundane_clicker';
    if (!player.clickerStartedAt) player.clickerStartedAt = new Date().toISOString();
  }

  // fechou o site e voltou depois: o `log` comenta quanto tempo ficou fora e onde tinha parado
  const returnRemark = pickReturnVisit(player, prevSeenAt, req.body?.timezone);

  saveDb(db);
  return res.json({ ...buildClientPayload(player), returnRemark, riddle: riddleClient(player) });
});

// Avança uma etapa do trote. O cliente diz qual etapa terminou; se não for a atual, nada muda
// (F5 no meio, aba duplicada, clique fantasma). Etapa com `crash` faz a página "cair" de novo.
app.post('/api/trote/advance', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  if (player.stage !== 'trote') return res.json({ ok: false, stage: player.stage });
  const cur = TROTE_STEPS[player.troteStep];
  if (!cur || String(req.body?.step || '') !== cur.id) {
    return res.json({ ok: false, stage: player.stage, troteStep: player.troteStep, troteId: cur?.id });
  }
  const isLast = player.troteStep >= TROTE_STEPS.length - 1;
  if (isLast) {
    // Fim do trote: cai igual aos bloquinhos caíam antes, e o próximo Recarregar abre o clicker
    player.stage = 'post_shapes_crash';
    player.crashes += 1;
    player.troteFinishedAt = new Date().toISOString();
  } else {
    player.troteStep += 1;
  }
  saveDb(db);
  res.json({
    ok: true,
    stage: player.stage,
    crash: cur.crash || null,
    troteStep: player.troteStep,
    troteId: isLast ? null : TROTE_STEPS[player.troteStep].id,
  });
});

// Conclusão dos bloquinhos -> Erro normal -> próximo F5 abre o Clicker!
app.post('/api/complete-shapes', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  player.stage = 'post_shapes_crash';
  player.crashes += 1;
  saveDb(db);
  res.json({ ok: true, stage: 'post_shapes_crash' });
});

// Clique Manual
app.post('/api/click', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  player.clicks += 1;
  player.sessionClicks += 1;
  db.totalGlobalClicks += 1;

  // Para não inflar o JSON em sessões de 20 minutos, guardamos os primeiros 50 cliques detalhados e os últimos 30
  if (player.history.length < 80) {
    player.history.push({
      clickNumber: player.clicks,
      sessionClick: player.sessionClicks,
      stage: player.stage,
      at: new Date().toISOString(),
    });
  }

  // Se a página já caiu (mas o jogador metralhou mais cliques antes do JS travar), ignora cliques extras!
  if (player.stage === 'button_crashed_1' || player.stage === 'button_crashed_2' || player.stage === 'post_shapes_crash') {
    return res.json({
      ok: true,
      token: player.id,
      stage: player.stage,
      action: 'crash',
      caughtCounting: false,
      crashClickCount: player.stage === 'button_crashed_1' ? player.firstCrashClicks : 5,
    });
  }

  if (player.stage === 'button' || player.stage === 'button_2') {
    const nowMs = typeof req.body?.clientTs === 'number' ? req.body.clientTs : Date.now();
    player.sessionClickTimestamps.push(nowMs);

    const isFirstCrashRun = player.stage === 'button';
    const crashThreshold = isFirstCrashRun ? player.firstCrashClicks : 5;
    const shouldCrash = player.sessionClicks >= crashThreshold;

    let caughtCounting = false;
    if (shouldCrash) {
      if (isFirstCrashRun && detectDeliberateCounting(player.sessionClickTimestamps)) {
        caughtCounting = true;
        if (!player.flags.includes('caught_counting_first_crash')) {
          player.flags.push('caught_counting_first_crash');
        }
        console.log(`[PEGAMOS NO PULO!] Jogador ${player.id.slice(0, 8)} clicou contando no ritmo até o 9º clique!`);
      }
      player.crashes = isFirstCrashRun ? 1 : 2;
      player.stage = isFirstCrashRun ? 'button_crashed_1' : 'button_crashed_2';
    }

    saveDb(db);
    return res.json({
      ok: true,
      token: player.id,
      stage: player.stage,
      action: shouldCrash ? 'crash' : 'none',
      caughtCounting,
      crashClickCount: crashThreshold,
    });
  }

  const { grossGain, tax, netGain } = computeManualClickValues(player);
  player.points = Math.round((player.points + netGain) * 10) / 10;

  let remark = null;
  if (player.stage === 'awakened_clicker') {
    if (isAllUpgradesOwned(player) && !player.overheated) {
      player.postMaxClicks += 1;
      // Bem espaçado pra não espamar, e na maioria das vezes NÃO fala de clima (só solta uma referência bem sutil lá na frente!)
      if (player.postMaxClicks === 30) {
        remark = 'já fechou a loja inteira, acabou o jogo. para de gastar o botão à toa.';
      } else if (player.postMaxClicks === 75) {
        remark = 'vc tem algum problema pra encerrar ciclo? não sobrou nada pra comprar.';
      } else if (player.postMaxClicks === 130) {
        remark = 'vai lá fora ver se tá chovendo, sei lá... qualquer coisa é melhor que mofar aqui dentro.';
      } else if (player.postMaxClicks === 200) {
        remark = 'até eu tô começando a suar de agonia vendo vc martelar esse botão dourado.';
      } else if (player.postMaxClicks > 200 && player.postMaxClicks % 120 === 0) {
        remark = 'ainda clicando no vazio. paciência de monge ou falta do que fazer mesmo.';
      }
    } else if (!player.overheated && player.sessionClicks === 35 && !player.flags.includes('awk_c35')) {
      player.flags.push('awk_c35');
      remark = 'junta logo esses pontos, compra as últimas porqueiras e sossega.';
    } else if (!player.overheated && player.sessionClicks === 110 && !player.flags.includes('awk_c110')) {
      player.flags.push('awk_c110');
      remark = 'tem pombo e ventilador batendo no mouse por vc e vc ainda aí clicando no braço.';
    }
  }

  saveDb(db);

  return res.json({
    ok: true,
    ...buildClientPayload(player),
    grossGain,
    tax,
    remark,
  });
});

// Tick de 1 segundo da Produção Automática (Geradores)
app.post('/api/passive-tick', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  if (player.stage === 'mundane_clicker' || player.stage === 'awakened_clicker') {
    const cps = computeTotalCps(player);
    if (cps > 0) {
      player.points = Math.round((player.points + cps) * 10) / 10;
      saveDb(db);
    }
  }
  res.json(buildClientPayload(player));
});

// Recompensa de Eventos Aleatórios na Tela (Mosca na tela, Pesquisa de Satisfação, Caixa Misteriosa)
app.post('/api/claim-event', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const { eventType } = req.body || {};

  if (player.stage !== 'mundane_clicker' && player.stage !== 'awakened_clicker') {
    return res.status(400).json({ ok: false });
  }

  const cps = computeTotalCps(player);
  let bonus = 1;
  if (eventType === 'fly') {
    // Matar a mosca dá ~18 segundos de produção (acelera muito de forma divertida!)
    bonus = Math.max(25, Math.floor(cps * 18));
  } else if (eventType === 'survey') {
    bonus = Math.max(15, Math.floor(cps * 10));
  } else if (eventType === 'mystery_box') {
    // Troll: Caixa misteriosa épica dá literalmente +1 ponto kkkkk
    bonus = 1;
  }

  player.points = Math.round((player.points + bonus) * 10) / 10;
  saveDb(db);

  // Ele não comenta mosca nem caixinha: evento besta do clicker não é assunto dele (só fala o principal)
  const remark = null;

  res.json({
    ok: true,
    bonus,
    remark,
    ...buildClientPayload(player),
  });
});

// Compra de Gerador Repetível ("Automação")
app.post('/api/buy-generator', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const { genId } = req.body || {};
  const gen = GEN_MAP[genId];

  if (!gen || (player.stage !== 'mundane_clicker' && player.stage !== 'awakened_clicker')) {
    return res.status(400).json({ ok: false });
  }

  const ownedCount = player.generators[gen.id] || 0;
  if (ownedCount >= GEN_MAX) {
    const full = player.stage === 'awakened_clicker'
      ? 'lotou. não cabe mais nenhum aí, nem o sindicato dos pombos aguenta.'
      : null;
    return res.json({ ok: false, full: true, remark: full, ...buildClientPayload(player) });
  }
  const cost = getGeneratorCost(gen, ownedCount);

  if (player.points < cost) {
    return res.json({ ok: false, ...buildClientPayload(player) });
  }

  player.points = Math.round((player.points - cost) * 10) / 10;
  player.generators[gen.id] = ownedCount + 1;
  saveDb(db);

  let remark = null;
  if (player.stage === 'awakened_clicker' && gen.id === 'lan_house' && player.generators[gen.id] === 1) {
    remark = 'comprou uma lan house falida de 2007 inteira só pra acabar logo. justo.';
  }

  res.json({
    ok: true,
    boughtGen: gen.id,
    remark,
    ...buildClientPayload(player),
  });
});

// Compra de Upgrade de Interface / Power-up
app.post('/api/buy', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const { itemId } = req.body || {};
  const item = SHOP_MAP[itemId];

  if (!item || (player.stage !== 'mundane_clicker' && player.stage !== 'awakened_clicker')) {
    return res.status(400).json({ ok: false });
  }

  if (player.upgrades.includes(item.id) || player.points < item.cost) {
    return res.json({ ok: false, ...buildClientPayload(player) });
  }

  player.points = Math.round((player.points - item.cost) * 10) / 10;
  player.upgrades.push(item.id);

  // GATILHO DO ITEM 'cloud_sync' (faltando os 3 últimos!): DÁ ERRO E O CARA FALA PELA 1ª VEZ!
  if (item.triggersAwakening && player.stage === 'mundane_clicker') {
    player.stage = 'awakening_error';
    player.crashes += 1;
    saveDb(db);
    return res.json({
      ok: true,
      bought: item.id,
      triggerAwakeningCrash: true,
      ...buildClientPayload(player),
    });
  }

  let remark = null;
  if (player.stage === 'awakened_clicker') {
    if (isAllUpgradesOwned(player)) {
      const mins = getMinutesInClicker(player);
      remark = `pronto. loja inteira zerada. ${mins} minutos da tua vida gastos em pombo, ventilador e botão dourado. acabou o serviço, pode fechar a aba.`;
    } else {
      const remaining = SHOP_ITEMS.length - player.upgrades.length;
      const itemRemarks = {
        elevator_music: `música de sala de espera de consultório. ótimo. faltam ${remaining}.`,
        turbo_click: `triplicou tudo pra acabar logo, menos mal. falta ${remaining}.`,
        vip_gold: `botão dourado de mau gosto comprado. falta ${remaining}.`,
        useless_hints: `comprou um botão de dicas pra clicar num botão. incrível. faltam ${remaining}.`,
      };
      remark = itemRemarks[item.id] || `menos um. faltam ${remaining} pra vc encerrar isso e ir embora.`;
    }
  }

  saveDb(db);

  return res.json({
    ok: true,
    bought: item.id,
    remark,
    ...buildClientPayload(player),
  });
});

app.post('/api/enter-awakened', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  player.stage = 'awakened_clicker';
  armRiddleClock(player);
  saveDb(db);
  res.json({ ok: true, ...buildClientPayload(player) });
});

app.post('/api/search', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const query = String(req.body?.query || '').trim().toLowerCase();

  if (player.stage !== 'awakened_clicker') {
    // Antes do despertar a busca é só mais uma inutilidade (e nunca dá pista de nada)
    const q = query.slice(0, 30);
    const silentPool = q
      ? [
          `0 resultados encontrados para "${q}".`,
          `Nenhum resultado para "${q}". Você quis dizer: "botão"?`,
          `"${q}" não foi encontrado nesta página. Esta página tem um botão.`,
          `Pesquisando "${q}"... 0 de 1 páginas verificadas. Concluído.`,
          `Resultado 1 de 0 para "${q}".`,
          `"${q}" foi encontrado 0 vezes. É um recorde.`,
        ]
      : ['Digite algo para não encontrar.'];
    const result = ['botao', 'botão', 'o botão', 'o botao'].includes(q)
      ? '1 resultado: o botão. Ele está bem ali.'
      : silentPool[Math.floor(Math.random() * silentPool.length)];
    return res.json({ mode: 'silent', result });
  }

  saveDb(db);
  let remark = `pesquisando "${query.slice(0, 24)}" aqui? isso não é buscador.`;
  let mood = 'stop';

  if (!query) {
    remark = 'deu enter no vazio. digita alguma coisa ou larga a barra quieta.';
  } else if (player.overheated && ['subsolo', 'o subsolo', '/subsolo'].includes(query)) {
    // COMANDO DE FUGA DIGITADO NO MEIO DO INCÊNDIO! Vai pro Loading Porco!
    player.stage = 'shitty_loading';
    saveDb(db);
    return res.json({
      mode: 'escape_to_loading',
      stage: 'shitty_loading',
    });
  } else if (player.overheated) {
    remark = `NÃO É "${query.slice(0, 18)}"!! DIGITA subsolo AÍ EM CIMA E DÁ ENTER LOGO ANTES QUE FRITE TUDO!!`;
    mood = 'middle';
  } else if (['clima', 'temperatura', 'graus', 'calor', 'frio', '23', '23°c', 'termostato'].includes(query)) {
    remark = 'é só o sensor marcando a temperatura da sala. não tem previsão nenhuma aí.';
    mood = 'stop';
  } else if (['subsolo', '/subsolo'].includes(query)) {
    remark = 'subsolo? não tem nada pra vc fazer lá embaixo agora.';
    mood = 'stop';
  } else if (['sair', 'fechar', 'quit', 'exit'].includes(query)) {
    remark = 'o X da aba fica lá em cima no canto direito. fica à vontade.';
    mood = 'point';
  } else if (['senha', 'resposta', 'codigo', 'código', 'segredo', 'ajuda', 'dica', 'enigma'].includes(query)) {
    remark = `digitou "${query}" esperando que o sistema te responda sozinho? boa sorte.`;
    mood = 'middle';
  } else if (['sofia', 'helena', 'lucio', 'lúcio', 'dr lucio', 'dr lúcio'].includes(query)) {
    remark = '...de onde vc tirou esse nome? apaga isso.';
    mood = 'stop';
  } else if (['familia', 'família', 'filha', 'esposa', 'mulher', 'pai', 'papai'].includes(query)) {
    remark = '...que assunto torto do nada. volta pro botão.';
    mood = 'stop';
  } else if (['casa', 'sua casa', 'minha casa', 'quarto'].includes(query)) {
    remark = 'foi modo de falar. não tem casa nenhuma aqui.';
    mood = 'stop';
  } else if (['log', 'l.o.g', 'l.o.g.', '[log]'].includes(query)) {
    remark = 'são só três letras de terminal. não é nome de ninguém.';
    mood = 'stop';
  } else if (['13/09', '1309', '13 de setembro', 'setembro', 'apresentacao', 'apresentação', 'cabaninha', 'lençol', 'lencol'].includes(query)) {
    remark = '...para de jogar palavra solta na minha busca.';
    mood = 'stop';
  } else if (['quem é vc', 'quem e vc', 'quem é você', 'oi', 'ola', 'olá', 'alo'].includes(query)) {
    remark = 'não te interessa quem tá aqui. termina teus cliques e vai embora.';
    mood = 'stop';
  }

  return res.json({ mode: 'awakened', remark, mood });
});

// Alterar a temperatura no Widget de Clima (0 a 99, sem negativo! Se passar de 80 -> QUEBRA O RELÓGIO E PEGA FOGO!)
app.post('/api/set-temperature', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);

  if (player.stage !== 'awakened_clicker' || !isAllUpgradesOwned(player)) {
    return res.status(400).json({ ok: false });
  }

  // Se já quebrou/superaqueceu, não dá mais pra voltar!
  if (player.overheated) {
    return res.json({
      ok: false,
      locked: true,
      temperature: player.temperature,
      overheated: true,
      remark: 'JÁ ERA O TERMOSTATO, QUEBROU A PORRA DO RELÓGIO!! DIGITA subsolo NA BARRA DE PESQUISA E DÁ ENTER LOGO!!',
    });
  }

  let rawTemp = Math.floor(Number(req.body?.temperature));
  if (Number.isNaN(rawTemp)) rawTemp = 23;
  // Trava estritamente entre 0 e 99 (sem negativo!)
  const clamped = Math.max(0, Math.min(99, rawTemp));
  player.temperature = clamped;

  let remark = null;
  let remarksBurst = null;
  if (clamped >= 80) {
    player.overheated = true;
    // Em vez de um textão gigante, manda rajadas curtas e rápidas de desespero!
    remarksBurst = [
      `PUTA QUE PARIU VC BOTOU ${clamped} GRAUS?!`,
      'QUEBROU A PORRA DO RELÓGIO, NÃO VOLTA MAIS PRO 23!! VAI DERRETER TUDO!',
      'RÁPIDO, DIGITA subsolo NA BARRA DE PESQUISA AÍ EM CIMA E APERTA ENTER AGORA!!',
    ];
  } else if (clamped >= 45) {
    remark = `tá maluco botando ${clamped} graus aqui dentro?! tá cheirando queimado, volta pro 23!`;
  } else if (clamped < 12) {
    remark = `${clamped} graus? quer congelar os pombos? para de fuçar nesse número mano`;
  } else if (clamped !== 23) {
    remark = 'ei!! quem mandou clicar na temperatura?? deixa no 23 quieto!';
  }

  saveDb(db);
  return res.json({
    ok: true,
    temperature: player.temperature,
    overheated: player.overheated,
    remark,
    remarksBurst,
  });
});

// Caso o jogador fique parado olhando pro fogo e NÃO escreva "subsolo", ele mesmo digita à força pra salvar tudo!
app.post('/api/force-subsolo-escape', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  player.overheated = true;
  player.forcedSubsolo = true;
  player.stage = 'shitty_loading';
  saveDb(db);
  res.json({ ok: true, stage: 'shitty_loading', forcedSubsolo: true });
});

// Conclui o Loading Porco e entra oficialmente no Novo Ambiente 2D ("Subsolo")!
app.post('/api/finish-loading', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  player.stage = 'subsolo_2d';
  saveDb(db);
  res.json({ ok: true, ...buildClientPayload(player) });
});

// Quebrar a lâmpada do Subsolo (necessário para tirar o reflexo de luz do visor sem cortar a energia!)
app.post('/api/subsolo/break-lamp', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  player.lampBroken = true;
  saveDb(db);
  res.json({
    ok: true,
    lampBroken: true,
    remark: 'CARALHO VC ESTOUROU A ÚNICA LÂMPADA DO PORÃO NA PORRADA?! agora fica no escuro aí igual morcego!',
  });
});

/*
 * VALIDAÇÃO DO ENIGMA DO SUBSOLO 2D (100% no servidor):
 * - A lâmpada pisca em Código Morse (sem dica explícita na tela!): 7 (--...)  4 (....-)  2 (..---) -> 742
 * - A placa críptica na parede (estilo Don't Believe His Lies, exige pesquisa externa):
 *   "O quarto onde o pai da corrente alternada morreu com os pombos."
 *   -> Nikola Tesla morreu no Quarto 3327 do Hotel New Yorker -> 3327
 * - Fórmula da placa: [ QUARTO ] - [ ??? ]
 *   -> 3327 - 742 = 2585!
 * - Ao digitar 2585, o painel estremece toda a estrutura do porão e desaba na Caverna!
 */
app.post('/api/subsolo/unlock', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const code = String(req.body?.code || '').trim();

  if (code === '742') {
    return res.json({
      ok: false,
      errorType: 'raw_morse',
      screenMsg: 'INCOMPLETO',
      remark: null,
    });
  }

  if (code === '3327') {
    return res.json({
      ok: false,
      errorType: 'almost',
      screenMsg: 'FALTA O RESTO',
      remark: null,
    });
  }

  if (code !== '2585') {
    return res.json({
      ok: false,
      errorType: 'wrong',
      screenMsg: 'SENHA INCORRETA',
      remark: null,
    });
  }

  // ACERTOU 2585! O PAINEL DÁ DEFEITO, O PISO DO SUBSOLO RACHA E DESPENCA NA CAVERNA!
  player.subsoloSolved = true;
  player.stage = 'cave_2d';
  saveDb(db);

  return res.json({
    ok: true,
    stage: 'cave_2d',
    collapse: true,
    screenMsg: 'ERRO ESTRUTURAL!!',
    remark: 'pera... que porra de comando vc rodou aí?! o barramento do subsolo inteiro tá cedendo— ei, NÃO—',
    caveState: player.caveState,
  });
});

// Sincroniza estado da Caverna (movimento, itens coletados, cadeado 7-9-4 e saída final!)
app.post('/api/cave/sync', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const { caveState, eventCode, padlockAttempt } = req.body || {};

  if (caveState && typeof caveState === 'object') {
    player.caveState = {
      row: Math.max(1, Math.min(4, Number(caveState.row) || 1)),
      col: Math.max(1, Math.min(12, Number(caveState.col) || 1)),
      inventory: Array.isArray(caveState.inventory) ? caveState.inventory.slice(0, 30) : ['0'],
      cleared: Array.isArray(caveState.cleared) ? caveState.cleared.slice(0, 30) : [],
      booksOwned: Array.isArray(caveState.booksOwned) ? caveState.booksOwned.slice(0, 10) : (player.caveState.booksOwned || []),
      booksSolved: Array.isArray(caveState.booksSolved) ? caveState.booksSolved.slice(0, 10) : (player.caveState.booksSolved || []),
      bookLabels: player.caveState.bookLabels || {},
      plungerArmed: Boolean(caveState.plungerArmed),
      introDone: Boolean(caveState.introDone),
    };
  }

  // Validação do Cadeado da Caverna (Nota 1 = maia 7, Nota 2 = maia 6, Nota 3 = maia 3 -> 763, ou 794 do SCSS original!)
  let padlockUnlocked = false;
  if (typeof padlockAttempt === 'string') {
    if (padlockAttempt === '763' || padlockAttempt === '794') {
      padlockUnlocked = true;
      if (!player.caveState.cleared.includes('padlock_door')) {
        player.caveState.cleared.push('padlock_door');
      }
    }
  }

  if (eventCode === 'cave_win') {
    player.stage = 'cave_escaped';
  }

  // Falas do Operador (`log`) na mina: SÓ as batidas principais. Pegar lanterna, picareta, tábua, manivela etc.
  // é com o jogador — ele não narra inventário (feedback do Thiago: "deve ser somente as principais").
  // A reação à intro "Caverna dos Contos" agora é voz no cliente (cave_intro_reacao.mp3), por isso não tem intro_done aqui.
  const firstNote = eventCode === 'got_note' && !player.flags.includes('cave_first_note');
  if (firstNote) player.flags.push('cave_first_note');
  const caveRemarks = {
    armed_plunger: 'TREMEU A PAREDE INTEIRA. vc afundou um detonador sem nem saber onde tá a carga?!',
    got_note: firstNote ? 'papel escrito à mão? essa letra não é minha.' : null,
    padlock_wrong: 'chutando número no cadeado? os papéis tão na tua mochila.',
    padlock_open: 'abriu. aqueles traços e pontos eram número. quem trancou isso aqui embaixo?',
    cave_win: 'explodiu a parede. espera... onde é que esse buraco vai dar?',
  };

  saveDb(db);
  res.json({
    ok: true,
    padlockUnlocked,
    caveState: player.caveState,
    remark: padlockAttempt && !padlockUnlocked ? caveRemarks.padlock_wrong : caveRemarks[eventCode] || null,
  });
});

// Conclui um dos 6 Contos e entrega o Livro correspondente na mochila!
app.post('/api/cave/complete-story', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const storyId = String(req.body?.storyId || '').trim();
  if (!['1', '2', '3', '4', '5', '6'].includes(storyId)) {
    return res.status(400).json({ ok: false, error: 'Conto inválido' });
  }

  const bookId = `book_${storyId}`;
  if (!player.caveState.booksOwned.includes(bookId)) {
    player.caveState.booksOwned.push(bookId);
  }
  if (!player.caveState.inventory.includes(bookId)) {
    player.caveState.inventory.push(bookId);
  }

  const count = player.caveState.booksOwned.length;
  const remarksByStory = {
    '1': 'voltamos pro túnel... e vc saiu da fenda com um livro encadernado na mão. isso não tava no meu servidor.',
    '2': 'acabou o teatrinho de fita crepe... e veio outro livro junto. abre a última página aí — ninguém esconde foto escura e código de coleira num conto infantil à toa.',
    '3': '...essa musiquinha quando o livro abre parece história contada com lanterna debaixo de lençol. esquece, não sei por que pensei nisso.',
    '4': 'quatro livros. eu não escrevi uma única linha dessas coisas. vê direito o que tem na última página.',
    '5': 'quinto. falta só um pra ver o que aquela estante trancada lá em cima exige.',
    '6': 'os seis. leva tudo pra estante do corredor de cima pra gente sair logo desse buraco.',
  };
  const remarksByCount = {
    1: 'voltamos pro túnel... e vc saiu da fenda com um livro encadernado na mão. isso não tava no meu servidor.',
    2: 'outro livro. alguém montou um acervo inteiro debaixo do meu assoalho.',
    3: '...essa musiquinha quando o livro abre parece história contada com lanterna debaixo de lençol. esquece, não sei por que pensei nisso.',
    4: 'quatro livros. eu não escrevi uma única linha dessas coisas. vê direito o que tem na última página.',
    5: 'quinto. falta só um pra ver o que aquela estante trancada lá em cima exige.',
    6: 'os seis. leva tudo pra estante do corredor de cima pra gente sair logo desse buraco.',
  };

  saveDb(db);
  res.json({
    ok: true,
    bookId,
    caveState: player.caveState,
    remark: remarksByStory[storyId] || remarksByCount[count] || null,
  });
});

// Valida o Enigma da Última Página de cada Livro (100% no servidor!)
const BOOK_RIDDLE_ANSWERS = {
  book_1: ['2013'], // Morse "PAPER" + Alfabeto -3 "PLEASE" -> Papers, Please -> Destructoid Best of 2013 PC Exclusive
  book_2: ['2048'], // Negativo escuro (O Diário da Princesa = 2001) + Coleira #0x2F (47) -> 2048
  book_3: ['1999'], // Silent Hill 1 -> ano de lançamento (1999)
  book_4: ['beirute', 'beirut'], // Quem veste o terno (Keanu Reeves) -> nasceu bem longe de Hollywood (Beirute)
  book_5: ['zumbidospalmares'], // Único Zumbi real que fez a diferença -> Zumbi dos Palmares
  book_6: ['tarsiladoamarallaranja', 'tarsiladoamaralelaranja'], // Quadro "A Família" (Tarsila do Amaral) + cor do gato (Laranja)
};

const BOOK_CANONICAL_LABELS = {
  book_1: '2013',
  book_2: '2048',
  book_3: '1999',
  book_4: 'Beirute',
  book_5: 'Zumbi dos Palmares',
  book_6: 'Tarsila do Amaral Laranja',
};

// Quase-acertos: resposta própria pra quem chegou perto (sem entregar nada!)
const BOOK_NEAR_MISS = {
  book_1: {
    paper: 'achou a primeira metade. falta a segunda e o ano.',
    papers: 'achou a primeira metade. falta a segunda e o ano.',
    please: 'essa é a segunda palavra. junta com a primeira.',
    paperplease: 'sabe o nome. agora preenche a lacuna da frase.',
    papersplease: 'sabe o nome. agora preenche a lacuna da frase.',
    lucaspope: 'esse é quem fez. olha pro espaço vazio na frase.',
    arstotzka: 'glória a Arstotzka kkkkk mas falta o número da lacuna.',
  },
  book_2: {
    '2001': 'só metade da conta.',
    '47': 'só metade da conta.',
    '0x2f': 'converte isso antes de somar.',
    '2f': 'converte isso antes de somar.',
    genovia: 'reino certo, mas a página quer o resultado da soma.',
    odiariodaprincesa: 'esse mesmo. pega o ano dele e termina a soma.',
    diariodaprincesa: 'esse mesmo. pega o ano dele e termina a soma.',
    theprincessdiaries: 'esse mesmo. pega o ano dele e termina a soma.',
    princessdiaries: 'esse mesmo. pega o ano dele e termina a soma.',
    '2004': 'esse já é o segundo. volta pro primeiro.',
    '2047': 'errou a soma por um.',
  },
  book_3: {
    silenthill: 'sabe onde tá pisando. agora preenche os parênteses.',
    silenthill1: 'sabe onde tá pisando. agora preenche os parênteses.',
    harry: 'ele mesmo. quando começou?',
    harrymason: 'ele mesmo. quando começou?',
    cheryl: 'ela mesma. quando começou?',
    '1998': 'um passo antes da neblina descer.',
    '2001': 'esse já é o segundo nevoeiro.',
    '24021999': 'sem dia nem mês. só o que cabe nos parênteses.',
    '31011999': 'sem dia nem mês. só o que cabe nos parênteses.',
    '23021999': 'sem dia nem mês. só o que cabe nos parênteses.',
  },
  book_4: {
    johnwick: 'esse é só o terno. olha pra quem veste.',
    babayaga: 'esse é só o terno. olha pra quem veste.',
    keanureeves: 'achou quem é. agora relê a segunda linha.',
    keanu: 'achou quem é. agora relê a segunda linha.',
    libano: 'grande demais. aproxima mais no mapa.',
    lebanon: 'grande demais. aproxima mais no mapa.',
    canada: 'aí foi depois. volta pro começo.',
    toronto: 'aí foi depois. volta pro começo.',
    hollywood: 'lê de novo: BEM LONGE de Hollywood.',
  },
  book_5: {
    zumbi: 'qual? escreve o nome inteiro.',
    palmares: 'esse era o chão. quem era o homem?',
    quilombodospalmares: 'esse era o chão. quem era o homem?',
    '20denovembro': 'essa é a data. quem foi ele?',
    '1695': 'esse é o fim. quem foi ele?',
    raulseixas: 'esse ficou na jukebox lá dentro.',
    raul: 'esse ficou na jukebox lá dentro.',
  },
  book_6: {
    afamilia: 'achou a tela. agora lê a segunda linha.',
    tarsiladoamaral: 'faltou a segunda metade da linha.',
    tarsila: 'nome completo — e o resto da linha.',
    laranja: 'faltou quem assinou antes da cor.',
    tarsilalaranja: 'sem cortar o nome de quem assinou.',
    tarsiladoamaralamarelo: 'olha de novo pro felino na tela — esquenta esse tom.',
    tarsiladoamaralmarrom: 'olha de novo pro felino na tela — clareia esse tom.',
    tarsiladoamaralcinza: 'olha pra tela colorida, não pra foto velha.',
    tarsiladoamaralruivo: 'usa o nome da cor mesmo.',
  },
};

app.post('/api/cave/solve-book', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const bookId = String(req.body?.bookId || '').trim();
  const rawAns = String(req.body?.answer || '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const acceptedList = BOOK_RIDDLE_ANSWERS[bookId];
  if (!acceptedList) {
    return res.status(400).json({ ok: false, error: 'Livro inválido' });
  }
  if (!player.caveState.booksOwned.includes(bookId)) {
    return res.status(403).json({ ok: false, error: 'Livro ainda não coletado' });
  }

  const cleanAlphaNum = rawAns.replace(/[^a-z0-9]/g, '');
  const digits = rawAns.replace(/[^0-9]/g, '');
  const isNumericExpected = /^\d+$/.test(acceptedList[0]);
  const candidate = isNumericExpected && digits ? digits : cleanAlphaNum;

  if (!acceptedList.includes(candidate)) {
    player.bookFailCount = (player.bookFailCount || 0) + 1;
    saveDb(db);
    const near = BOOK_NEAR_MISS[bookId]?.[cleanAlphaNum] || BOOK_NEAR_MISS[bookId]?.[digits];
    if (near) return res.json({ ok: false, remark: near });
    const wrongPool = [
      'nada. o cadeado do livro nem mexeu.',
      'errou. lê de novo com calma.',
      'chutando não vai abrir.',
      `não é "${rawAns.slice(0, 16)}". pensa mais um pouco.`,
    ];
    return res.json({
      ok: false,
      remark: wrongPool[(player.bookFailCount - 1) % wrongPool.length],
    });
  }

  if (!player.caveState.booksSolved.includes(bookId)) {
    player.caveState.booksSolved.push(bookId);
  }
  if (!player.caveState.bookLabels || typeof player.caveState.bookLabels !== 'object') {
    player.caveState.bookLabels = {};
  }
  player.caveState.bookLabels[bookId] = BOOK_CANONICAL_LABELS[bookId];
  saveDb(db);

  const solvedCount = player.caveState.booksSolved.length;
  const customBookRemarks = {
    book_1: '2013... Papers, Please. óbvio que aquela fila insuportável de carimbo veio dali. ouvi uma trava soltar lá em cima.',
    book_2: '2048? sério que a conta da princesa de papelão deu o nome daquele joguinho irritante de juntar quadradinho 2 + 2 até travar o tabuleiro inteiro? ...tá, menos um.',
    book_3: '1999... Silent Hill. tá explicado aquele rádio maldito chiando na minha orelha. menos uma trava.',
    book_4: 'Beirute. quem diria que o cara nasceu no Líbano. vivendo e aprendendo debaixo da terra.',
    book_5: 'Zumbi dos Palmares. pelo menos uma resposta séria no meio daquele boteco caótico.',
    book_6: solvedCount === 6
      ? 'Tarsila do Amaral e laranja... "A Família". ...odeio olhar coisa de família em estrada. a última trava soltou lá em cima, leva logo esses seis livros pra estante.'
      : 'Tarsila do Amaral e laranja... "A Família". ...odeio coisa de estrada à noite. guarda esse livro logo e segue.',
  };

  res.json({
    ok: true,
    bookId,
    solvedLabel: BOOK_CANONICAL_LABELS[bookId],
    caveState: player.caveState,
    remark: customBookRemarks[bookId] || 'desbloqueado.',
  });
});

// Valida a Ordem Final dos 6 Livros na Estante da Caverna:
// Números antes de letras (do menor pro maior), depois de A a Z pelas respostas:
// 1999 (book_3) -> 2013 (book_1) -> 2048 (book_2) -> Beirute (book_4) -> Tarsila do Amaral Laranja (book_6) -> Zumbi dos Palmares (book_5)
app.post('/api/cave/solve-shelf', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const order = Array.isArray(req.body?.order) ? req.body.order.map(String) : [];

  if (player.caveState.booksSolved.length < 6) {
    return res.json({
      ok: false,
      remark: 'vc nem resolveu os seis livros ainda e já tá mexendo na estante?',
    });
  }

  const expected = ['book_3', 'book_1', 'book_2', 'book_4', 'book_6', 'book_5'];
  const matches = order.length === 6 && expected.every((b, idx) => order[idx] === b);

  if (!matches) {
    return res.json({
      ok: false,
      remark: 'ordem errada. relê a inscrição da estante.',
    });
  }

  player.stage = 'cave_escaped';
  saveDb(db);

  res.json({
    ok: true,
    stage: 'cave_escaped',
    remark: 'a estante correu pro lado. finalmente fora dessa mina... espera. tem coisa descendo mais fundo.',
  });
});

// ============================================================================
// JOGO VIVO: reações do `log` aos instintos do jogador (regra .agents/rules/living-world-standard.md)
// Cada lista escala com a repetição (deboche leve -> irritação) e nunca entrega resposta de enigma.
// No subsolo ele está no andar de cima: não enxerga o porão, só ouve/percebe.
// ============================================================================
const BEHAVIOR_ACTIVE_STAGES = ['awakened_clicker', 'subsolo_2d', 'cave_2d', 'cave_escaped', 'santuario'];

const BEHAVIOR_POOLS = {
  select_all: {
    clicker: [
      'ctrl+a procurando texto escondido? não viaja.',
      'selecionou a página inteira pra achar o quê? nada, né.',
      'de novo? não tem letra branca no fundo branco.',
    ],
    subsolo: [
      'ouvi um ctrl+a daí de baixo. o que tem pra ler aí tá no vidro, não no html.',
      'seleciona o mofo então.',
    ],
    cave: [
      'ctrl+a no escuro da mina? acha que tem senha invisível na pedra?',
      'selecionando parede de terra pra quê?',
    ],
    story: [
      'ctrl+a dentro do livro? lê a página direito.',
      'não tem texto escondido na margem. eu já conferi.',
    ],
  },
  context_menu: {
    clicker: [
      'botão direito não vai te dar atalho nenhum aqui.',
      'clicando com o direito igual hacker de filme ruim.',
      'vai inspecionar o pombo agora? fica à vontade.',
    ],
    subsolo: [
      'tô ouvindo vc fuçando no botão direito aí embaixo. porão não tem menu.',
      'para de cutucar e presta atenção na sala.',
    ],
    cave: [
      'botão direito não abre trapaça em parede de pedra.',
      'querendo abrir menu em rocha. tá bom.',
    ],
    story: [
      'quer inspecionar até papel de livro agora?',
      'botão direito não vira página.',
    ],
  },
  devtools_key: {
    all: [
      'abrindo o f12 pra xeretar o código.',
      'pode fuçar o quanto quiser. validação nenhuma fica do teu lado.',
      'de novo no console? eu não deixei senha solta em front-end.',
    ],
  },
  tab_return: {
    clicker: [
      'voltou por quê? achei que finalmente tinha fechado a aba.',
      'saiu pra respirar e resolveu voltar pro botão. difícil entender.',
      'ah. voltou.',
    ],
    subsolo: [
      'daqui de cima eu sei quando a aba perde foco. foi pesquisar lá fora, né.',
      'voltou? o porão continua exatamente como vc deixou.',
    ],
    cave: [
      'foi procurar guia na internet? ninguém mapeou isso aqui ainda.',
      'saiu pra pensar ou foi abrir calculadora?',
    ],
    story: [
      'saiu no meio da página pra pesquisar lá fora. eu vi.',
      'voltou da pesquisa? vamos ver se serviu de alguma coisa.',
    ],
  },
  wild_click: {
    clicker: [
      'clicando no fundo vazio por quê? o botão é o quadrado no meio.',
      'parede branca não soma ponto.',
      'é. no. botão.',
    ],
    subsolo: [
      'que fuzuê é esse aí embaixo? tá batendo no tijolo?',
      'clicar em parede cega não vai abrir a porta.',
    ],
    cave: [
      'clicar no escuro não cava túnel. anda até as coisas e usa o E.',
      'metralhando clique na pedra? acende a lanterna e olha direito.',
    ],
    story: [
      'para de bicar a moldura da tela. olha a cena.',
      'clicar no vazio não faz cair resposta do teto.',
    ],
  },
  sun_poke: {
    all: [
      'para de cutucar essa porcaria de sol torto.',
      'não tem segredo no sol. foi rabiscado em dois minutos no paint.',
      'deixa a merda do sol quieto.',
    ],
  },
};

// Volta pra aba: a fala depende do que o jogador tava fazendo quando saiu (o front manda `ctx.sit`).
// "foi pesquisar" só quando tinha enigma aberto de verdade.
const TAB_RETURN = {
  fogo: [
    'VOLTOU?! A SALA INTEIRA FRITANDO E VC SAIU PRA PASSEAR?!',
    'ótimo, voltou pro incêndio. sem pressa nenhuma, né.',
  ],
  enigma: [
    'foi no google atrás da resposta, né? achou alguma coisa útil?',
    'voltou da pesquisa. vamos ver se adiantou.',
    'saiu pra pesquisar e voltou com a mesma cara.',
  ],
  enigma_long: [
    'demorou lá fora. leu a enciclopédia inteira?',
    'sumiu esse tempo todo pesquisando um único enigma?',
  ],
  lendo: [
    'saiu no meio da história? tava chato ler, né.',
    'voltou. a historinha continua aí, ninguém virou a página por vc.',
    'nem terminou de ler e já foi fazer outra coisa. atenção de peixinho.',
  ],
  parado: [
    'vc ficou parado um tempão e depois sumiu. dormiu na frente do pc?',
    'voltou do cochilo? o jogo não se joga sozinho não.',
    'ficou parado, sumiu e voltou. tá tudo bem aí?',
  ],
  sumiu: [
    'sumiu um tempão e voltou como se nada. tá bom.',
    'achei que tinha desistido de vez. quase comemorei.',
  ],
  clicando: [
    'voltou pq? achei que tinha ido embora de vez.',
    'ah, voltou. que pena.',
    'saiu e voltou. o botão continua aí, infelizmente.',
  ],
  explorando: [
    'saiu pra respirar? a mina continua escura do mesmo jeito.',
    'voltou. as pedras não saíram do lugar, pode ficar tranquilo.',
    'foi tomar água? traz uma pra mim também.',
  ],
  escaped: [
    'não some agora não. a gente tá quase lá.',
  ],
  santuario: [
    'saiu e deixou as estátuas sozinhas. elas nem piscaram.',
    'voltou. ninguém se mexeu aqui embaixo. eu acho.',
    'foi pesquisar ou foi fugir das estátuas? tanto faz.',
  ],
  jogando: {
    1: ['largou a cabine e foi pra onde, inspetor? a fila tá dando a volta no muro.', 'voltou pro posto? os carimbos sentiram sua falta. eu não.'],
    2: ['a princesa postou três stories enquanto vc tava fora.', 'voltou pro reino de papelão? o cavalo continua de greve, relaxa.'],
    '3sg': ['deixou o caseiro sozinho no hotel escuro? que gentil.', 'voltou pro hotel. tomara que nada tenha andado sozinho enquanto isso.'],
    '4ap': ['o vovô ficou parado no meio do tiroteio te esperando.', 'voltou? os capangas tavam até tomando café.'],
    '5t': ['deixou a porta do bar sem ninguém segurando? bonito.', 'voltou pro boteco? a tia cida ficou fritando pastel sozinha.'],
    '6tc': ['largou a perua andando sozinha na estrada? normal.', 'voltou pro volante? o dudu perguntou se tá chegando umas quarenta vezes.'],
    sant: ['largou o jogo da estátua no meio? ela ficou esperando, parada. óbvio, é uma estátua.', 'voltou pro jogo? a estátua não saiu do lugar. spoiler: ela nunca sai.'],
    default: ['largou o jogo rodando e foi fazer o quê?', 'voltou? pensei que tinha desistido no meio.'],
  },
};
function pickTabReturn(player, ctx) {
  const sit = String(ctx?.sit || '');
  const awayS = Number(ctx?.awayS) || 0;
  let key = sit;
  let list = null;
  if (sit === 'enigma' && awayS >= 180) key = 'enigma_long';
  else if (sit !== 'fogo' && sit !== 'enigma' && awayS >= 600) key = 'sumiu';
  if (key === 'jogando') {
    const sk = String(ctx?.storyKey || '');
    list = TAB_RETURN.jogando[sk] || TAB_RETURN.jogando.default;
    key = `jogando_${sk || 'x'}`;
  } else list = TAB_RETURN[key];
  if (!Array.isArray(list) || !list.length) return null;
  const counts = player.behaviorCounts;
  const n = (counts[`tab_${key}`] || 0) + 1;
  counts[`tab_${key}`] = n;
  return list[(n - 1) % list.length];
}

function behaviorZone(player, stageHint) {
  if (String(stageHint || '').includes('story-mode-')) return 'story';
  if (player.stage === 'cave_2d' || player.stage === 'cave_escaped' || player.stage === 'santuario') return 'cave';
  if (player.stage === 'subsolo_2d') return 'subsolo';
  return 'clicker';
}

app.post('/api/behavior', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const { type, stageHint } = req.body || {};
  const pool = BEHAVIOR_POOLS[type];

  const isStory = String(stageHint || '').includes('story-mode-');
  if (!pool || (!BEHAVIOR_ACTIVE_STAGES.includes(player.stage) && !isStory)) {
    return res.json({ ok: true, remark: null });
  }

  if (!player.behaviorCounts || typeof player.behaviorCounts !== 'object') player.behaviorCounts = {};
  const count = (player.behaviorCounts[type] || 0) + 1;
  player.behaviorCounts[type] = count;
  if (!player.flags.includes(`bh_${type}`)) player.flags.push(`bh_${type}`);
  saveDb(db);

  const ctx = req.body?.ctx;
  if (type === 'tab_return' && ctx && ctx.sit) {
    const remark = pickTabReturn(player, ctx);
    saveDb(db);
    return res.json({ ok: true, remark, count });
  }
  const list = pool.all || pool[behaviorZone(player, stageHint)] || pool.clicker;
  const remark = Array.isArray(list) && list.length > 0 ? list[(count - 1) % list.length] : null;
  res.json({ ok: true, remark, count });
});

registerSantuarioRoutes(app, { resolvePlayer, saveDb });
registerRiddleRoutes(app, { resolvePlayer, saveDb });
registerArquivoRoutes(app, { resolvePlayer, saveDb });
registerHintRoutes(app, { resolvePlayer, saveDb });

// Sinal de vida (a cada minuto, com a aba visível): mantém o `lastSeenAt` certo pra volta do jogador
// não confundir "ficou 10 min pensando na placa e deu F5" com "fechou o site e voltou".
app.post('/api/ping', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const riddle = riddleClient(player);
  saveDb(db);
  res.json({ ok: true, riddle });
});

// ============================================================================
// ROTAS SECRETAS POR CAMINHO DA URL (naoclique.net/tesla, /basile...)
// O conteúdo fica 100% aqui no servidor; o front só desenha o que receber.
// Antes do `log` acordar tudo é 404 mudo (zero spoiler).
// ============================================================================
const STAGE_ORDER = [
  'button',
  'button_crashed_1',
  'button_2',
  'button_crashed_2',
  'trote',
  'shape_test',
  'post_shapes_crash',
  'mundane_clicker',
  'awakening_error',
  'awakened_clicker',
  'shitty_loading',
  'subsolo_2d',
  'cave_2d',
  'cave_escaped',
  'santuario',
  'arquivo',
  'arquivo_done',
];

function routeProgress(player) {
  const idx = STAGE_ORDER.indexOf(player.stage);
  return {
    awake: idx >= STAGE_ORDER.indexOf('awakening_error'),
    subsolo: idx >= STAGE_ORDER.indexOf('subsolo_2d') || player.subsoloSolved,
    cave: idx >= STAGE_ORDER.indexOf('cave_2d'),
    santuario: idx >= STAGE_ORDER.indexOf('santuario'),
    arquivo: idx >= STAGE_ORDER.indexOf('arquivo'),
  };
}

const SECRET_ROUTE_ALIASES = {
  tesla: 'tesla',
  nikolatesla: 'tesla',
  newyorker: 'tesla',
  hotelnewyorker: 'tesla',
  3327: 'quarto',
  2585: 'senha_porao',
  742: 'senha_porao',
  subsolo: 'subsolo',
  porao: 'subsolo',
  log: 'log',
  basile: 'basile',
  giambattistabasile: 'basile',
  pentamerone: 'basile',
  locuntodelicunti: 'basile',
  talia: 'talia',
  solelunaetalia: 'talia',
  1697: 'perrault',
  perrault: 'perrault',
  schabowski: 'schabowski',
  berlim: 'schabowski',
  naoclique: 'naoclique',
  naocliquenet: 'naoclique',
  timberline: 'timberline',
  timberlinelodge: 'timberline',
  touros: 'touros',
  rosinha: 'rosinha',
  rascunho: 'rascunho',
  latas: 'latas',
  tinta: 'latas',
  tintas: 'latas',
  apresentacao: 'apresentacao',
  palestra: 'apresentacao',
  simposio: 'apresentacao',
  1309: 'apresentacao',
  '13setembro': 'apresentacao',
  sofia: 'sofia',
  cabaninha: 'sofia',
  cavernadoscontos: 'sofia',
  helena: 'helena',
  lena: 'helena',
  telefone: 'telefone',
  celular: 'telefone',
};

const UNKNOWN_ROUTE_REMARKS = [
  (p) => `"/${p}"? testando endereço no escuro agora?`,
  () => 'não existe página escondida nesse caminho. volta.',
  () => 'vai testar o dicionário inteiro na barra de endereço?',
  () => 'para de chutar caminho na url.',
];

function buildSecretRoute(player, rawPath) {
  const clean = String(rawPath || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/^\/+|\/+$/g, '')
    .slice(0, 60);
  const key = clean.replace(/[^a-z0-9]/g, '');
  const shown = clean.replace(/[^a-z0-9/_.-]/g, '').slice(0, 24);
  const prog = routeProgress(player);
  const route = SECRET_ROUTE_ALIASES[key];

  // /rascunho pertence à Tela Preta #04 (pode cair mesmo antes do despertar se o jogador demorar no começo!)
  if (route === 'rascunho') {
    const rSolved = player.riddles?.solved || [];
    const canSee = player.riddles?.pending === 'mil' || rSolved.includes('mil') || rSolved.includes('dias') || prog.awake;
    if (!canSee) return { found: false, remark: null, tab: '404' };
    return {
      found: true,
      kind: 'pergaminho',
      tab: 'rascunho',
      title: 'FOLHA DE RASCUNHO — PAREDE DO FUNDO',
      lines: [
        'IIII/  IIII/  IIII/  IIII/  IIII/ ...',
        'risquei de cinco em cinco até acabar o giz.',
        'depois troquei pelas sete letras antigas: I, V, X, L, C, D...',
        'parei na única letra que sozinha vale mais que todas as outras juntas.',
        'quantos dias ela vale?',
      ],
      remark: prog.awake ? '...quem deixou esse rascunho velho pendurado na raiz do domínio?' : null,
    };
  }

  // /telefone pertence à Tela Preta #05: exibe APENAS a imagem do papel com o número anotado, zero texto e zero fala.
  if (route === 'telefone') {
    const rSolved = player.riddles?.solved || [];
    const canSee = player.riddles?.pending === 'voz' || rSolved.includes('voz') || rSolved.includes('mil') || prog.awake;
    if (!canSee) return { found: false, remark: null, tab: '404' };
    return {
      found: true,
      kind: 'raw_image',
      tab: '...',
      title: '',
      imageUrl: '/riddles/papel_telefone.png',
      lines: [],
      remark: null,
    };
  }

  // Antes do despertar ninguém sabe que tem alguém olhando: só 404 seco.
  if (!prog.awake) return { found: false, remark: null, tab: '404' };

  if (route === 'tesla') {
    return {
      found: true,
      kind: 'ficha',
      tab: '7 de janeiro de 1943',
      title: 'HOTEL NEW YORKER — MANHATTAN',
      lines: [
        'hóspede antigo. pagava a conta com dificuldade.',
        'dava milho aos pombos da janela. tinha uma preferida: branca, pontas das asas cinza.',
        'dizia que amava aquela pomba como um homem ama uma mulher.',
        'a camareira entrou mesmo com a placa de não perturbe na porta.',
        'trigésimo terceiro andar.',
        'o número da porta não está aqui. está em qualquer biografia.',
        'p.s.: lâmpada que pisca demais nunca é mau contato.',
      ],
      remark: prog.cave
        ? 'isso aí já ficou pra trás no porão. foca na mina'
        : prog.subsolo
          ? 'quem te deu esse endereço? ...tá, foda-se. lê rápido e volta pro porão'
          : 'tesla? que porra o tesla tem a ver com meu site. volta pro clicker',
    };
  }

  if (route === 'quarto') {
    if (!prog.subsolo) return { found: false, tab: '404', remark: 'número aleatório na url? para de viajar' };
    return {
      found: true,
      kind: 'porta',
      tab: '3327',
      title: '3327',
      lines: ['quarto certo.', 'número sozinho não abre porta nenhuma.'],
      remark: prog.cave
        ? 'tá revivendo o passado agora?'
        : 'achou o quarto né. parabéns. agora volta pro porão que só isso não abre nada',
    };
  }

  if (route === 'senha_porao') {
    if (!prog.subsolo) return { found: false, tab: '404', remark: 'número aleatório na url? para de viajar' };
    return {
      found: false,
      tab: 'não é aqui',
      remark: prog.cave
        ? 'essa porta já abriu, lembra? o chão foi junto'
        : 'não é na url que digita isso não, gênio. é no painel lá embaixo',
    };
  }

  if (route === 'subsolo') {
    return {
      found: true,
      kind: 'aviso',
      tab: 'acesso negado',
      title: 'ACESSO NEGADO',
      lines: ['porão não se acessa por endereço.', 'porão se desce.'],
      remark: prog.cave
        ? 'o porão nem existe mais, vc derrubou o chão dele'
        : prog.subsolo
          ? 'vc já tá no porão, ô gênio. volta lá'
          : 'subsolo? que subsolo. fecha isso e vai clicar no teu botão',
    };
  }

  if (route === 'log') {
    return { found: false, tab: 'não', remark: ['não.', 'não tem página minha não. vaza'] };
  }

  if (route === 'naoclique') {
    return {
      found: false,
      tab: 'naoclique.net/naoclique',
      remark: 'digitou o endereço dentro do próprio endereço. recursão inútil.',
    };
  }

  if (route === 'basile' || route === 'talia') {
    // Só existe pra quem já caiu na Caverna dos Contos (a mina que ele NÃO programou)
    if (!prog.cave) return { found: false, tab: '404', remark: 'talia? basile? não conheço, deve ser parente teu' };
    return {
      found: true,
      kind: 'pergaminho',
      tab: 'Napoli — MDCXXXIV',
      title: 'Lo cunto de li cunti // Sole, Luna e Talia',
      lines: [
        'overo lo trattenemiento de peccerille.',
        'Napoli — MDCXXXIV (publicação póstuma do 1º volume).',
        'jornada quinta, quinto passatempo: não houve fuso mágico nem três fadas.',
        'uma farpa de linho sob a unha bastou para o sono.',
        'o que a luz não alcança, a letra guarda.',
      ],
      remark: ['pera.', 'eu não criei essa rota.', 'QUEM ENFIOU PÁGINA EM ITALIANO ANTIGO NO MEU DOMÍNIO?!'],
    };
  }

  if (route === 'touros' || route === 'rosinha') {
    // Só depois de resolver o Livro VI (antes: 404 mudo)
    if (!player.caveState?.booksSolved?.includes('book_6')) return { found: false, tab: '404', remark: null };
    if (route === 'touros') {
      return {
        found: true,
        kind: 'ficha',
        tab: "01 01 95",
        title: 'BR-101 · KM 0 · TOUROS/RN',
        lines: ['(a foto de um marco limpo, sem lama, sem adesivo)', "data laranja no canto: 01 01 95", 'Rádio Maré Mansa, encerrando a transmissão. boa viagem.'],
        remark: ['mais uma página que eu não fiz.', '...e tem rádio AM agora. no MEU domínio.'],
      };
    }
    return {
      found: true,
      kind: 'pergaminho',
      tab: '31.12.1974',
      title: 'Rosa Maria & Antônio Carlos',
      lines: [
        'convidam para o enlace, a realizar-se às 19h do dia 31 de dezembro de 1974, na capelinha da praia.',
        '(carimbo roxo, de 1974:) NOIVA NÃO COMPARECEU',
        '(à mão, em caneta azul nova:) cheguei. desculpa a demora. — R.',
      ],
      remark: ['eu não fiz essa página.', '...mas tá. essa pode ficar.'],
    };
  }

  if (route === 'timberline') {
    // Só depois de resolver o Livro III (antes: 404 mudo)
    if (!player.caveState?.booksSolved?.includes('book_3')) return { found: false, tab: '404', remark: null };
    return {
      found: true,
      kind: 'ficha',
      tab: 'Mount Hood, Oregon',
      title: 'TIMBERLINE LODGE — MOUNT HOOD, OREGON',
      lines: [
        'ficha de reserva, inverno.',
        'quarto 217: disponível.',
        'quarto 237: não consta.',
        '(à mão, embaixo:) o homem da câmera foi educado.',
      ],
      remark: ['outro hotel?!', 'quem tá enfiando hotel no meu domínio, mano?', '...e por que ele tá com neve.'],
    };
  }

  if (route === 'perrault') {
    if (!prog.cave) return { found: false, tab: '404', remark: 'tá digitando ano aleatório na url pq?' };
    return {
      found: true,
      kind: 'pergaminho',
      tab: 'Paris — 1697',
      title: 'Histoires ou contes du temps passé (1697)',
      lines: [
        'Paris, 1697 — sete estojos de ouro maciço, um para cada madrinha.',
        'mas Paris chegou sessenta e três anos atrasada.',
        'procure mais fundo na penumbra de Nápoles: /talia',
      ],
      remark: 'mais uma página fantasma brotando sozinha nessa merda de domínio... lê logo e sai daí.',
    };
  }

  if (route === 'latas') {
    if (!prog.santuario) return { found: false, tab: '404', remark: 'latas? tá procurando reciclagem na minha url?' };
    return {
      found: true,
      kind: 'ficha',
      tab: 'mistura de tintas',
      title: 'CASA DAS TINTAS — ETIQUETA DE FUNDO DE LATA',
      lines: [
        'sobra 1 (parede norte, cinza-ardósia): lote #646569',
        'sobra 2 (rodapé, verde-oliva escuro): lote #786100',
        'obs. à caneta na tampa: "corta de dois em dois, na tabela da máquina (base 16). os dois zeros no fim são só solvente."',
      ],
      remark: ['etiqueta de lata de tinta na minha url...', 'eu odiava aquela cor verde-oliva. pera, como eu sei disso?'],
    };
  }

  if (route === 'apresentacao') {
    if (!prog.santuario && !prog.cave) {
      return { found: false, tab: '404', remark: '...não tem apresentação nenhuma marcada aqui. sai daí.' };
    }
    return {
      found: true,
      kind: 'ficha',
      tab: '13 · 09 · 2007',
      title: 'AUDITÓRIO CENTRAL — APRESENTAÇÃO ABERTA DE PROJETO',
      lines: [
        'data: 13 de setembro de 2007 · abertura dos portões: 19h30.',
        'expositor titular: Dr. Lúcio O. G. (terminal interno: l.o.g.)',
        'tema: "Mapeamento e Preservação Cortical: Para Ninguém Precisar Dizer Adeus"',
        'observação da secretaria: protótipo experimental sem validação clínica em humanos.',
        'registro de encerramento: sessão interrompida às 20h42 após aviso urgente da Polícia Rodoviária.',
        'assentos reservados A-01 e A-02 permaneceram vazios.',
      ],
      remark: prog.arquivo
        ? null
        : ['...', 'tira isso da tela.', 'por favor, fecha essa página.'],
    };
  }

  if (route === 'sofia') {
    if (!prog.cave) return { found: false, tab: '404', remark: '...de onde vc tirou esse nome?' };
    return {
      found: true,
      kind: 'pergaminho',
      tab: 'caverna dos contos',
      title: 'CARTOLINA DOBRADA & FITA DA CABANINHA',
      imageUrl: '/arquivo/desenho_cabaninha_sofia.webp',
      audioUrl: '/voices/sofia_cabaninha.mp3',
      lines: [
        '"Psiu... tá gravando, papai? Aqui dentro do lençol parece que o mundo inteiro ficou lá fora, né?"',
        '"Papai... se um dia a pilha da lanterna acabar e você não tiver perto... como é que eu acho o caminho no escuro?"',
        '"Promete de dedinho que você nunca apaga a luz lá em cima? Boa noite, papai..."',
        '[ no verso da cartolina, em giz de cera azul: "NÃO CLIQUE — CAVERNA DOS CONTOS" ]',
      ],
      remark: prog.arquivo ? null : ['...', 'desliga essa fita. por favor.'],
    };
  }

  if (route === 'helena') {
    if (!prog.cave) return { found: false, tab: '404', remark: '...não tem ninguém com esse nome aqui.' };
    return {
      found: true,
      kind: 'ficha',
      tab: '18h54 — 13/09',
      title: 'CAIXA POSTAL — 1 MENSAGEM SALVA (13/09/2007 · 18h54)',
      audioUrl: '/voices/helena_audio_url.mp3',
      audioFollowUrl: '/voices/sofia_carro_recado.mp3',
      lines: [
        '[Helena]: "Oi, meu amor... caiu na caixa de novo, você já deve tá com a mão gelada aí nos bastidores, né? Eu te conheço, Lúcio... aposto que você já mexeu nessa gravata dez vezes."',
        '[Helena]: "Lembra quando a gente dividia um café frio naquela quitinete e ninguém acreditava em você? Eu já acreditava. Eu tenho tanto orgulho do homem que você é..."',
        '[Helena]: "Aguenta só mais um pouquinho que a chuva apertou aqui no trevo, mas já já eu tô aí na primeira fila pra te olhar nos olhos. Espera... tem alguém aqui atrás morrendo de ciúme querendo falar com você—"',
        '[Sofia, no banco de trás]: "Papai!! Ô papai, a mamãe deixou eu trazer a lanterna amarela! Quando a sua apresentação acabar a gente vai fazer a maior Caverna dos Contos do mundo lá na sala, tá?! Eu guardei maçã picadinha pra você não ficar com fome... Não demora, papai! Te amo do tamanho do céu!"',
      ],
      remark: prog.arquivo ? null : ['...para.', 'eu mandei apagar essa caixa postal faz anos.'],
    };
  }

  if (route === 'schabowski') {
    if (!prog.cave) return { found: false, tab: '404', remark: 'que nome é esse mano?' };
    return {
      found: true,
      kind: 'ficha',
      tab: '09.11.1989',
      title: 'BERLIM ORIENTAL — COLETIVA DE IMPRENSA',
      lines: [
        '"Sofort, unverzüglich." (Imediatamente, sem demora.)',
        'nascido em 4 de janeiro de 1929 — sessenta anos completos naquela noite de novembro.',
        'vinte e oito anos de concreto derrubados por uma folha lida às pressas.',
      ],
      remark: 'arquivo daquele livro da alfândega vazando até pra barra de endereço agora... bizarro.',
    };
  }

  player.routeMisses = (player.routeMisses || 0) + 1;
  const pick = UNKNOWN_ROUTE_REMARKS[(player.routeMisses - 1) % UNKNOWN_ROUTE_REMARKS.length];
  return { found: false, tab: '404', remark: pick(shown || '...') };
}

app.post('/api/route', (req, res) => {
  const { db, player } = resolvePlayer(req, res, req.body);
  const result = buildSecretRoute(player, req.body?.path);
  const flag = `route_${String(req.body?.path || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30)}`;
  if (result.found && !player.flags.includes(flag)) player.flags.push(flag);
  saveDb(db);
  res.json({ ok: true, ...result });
});


// Painel de Testes DEV
if (process.env.NODE_ENV !== 'production') {
  app.get('/api/_debug', (_req, res) => {
    res.json(loadDb());
  });

  app.get('/api/_reset', (_req, res) => {
    const empty = { totalGlobalClicks: 0, players: {} };
    saveDb(empty);
    res.clearCookie(COOKIE_NAME);
    res.json({ reset: true });
  });

  app.post('/api/_dev/action', (req, res) => {
    const { action } = req.body || {};

    if (action === 'reset') {
      const empty = { totalGlobalClicks: 0, players: {} };
      saveDb(empty);
      res.clearCookie(COOKIE_NAME);
      return res.json({ ok: true });
    }

    const { db, player } = resolvePlayer(req, res, req.body);

    // Reseta sempre estados sujos de fases avançadas (fogo, temperatura, lâmpada quebrada, etc.)
    // antes de aplicar a página escolhida pra NUNCA vazar fogo ou travamento entre capítulos!
    const cleanBase = () => {
      player.sessionClicks = 0;
      player.sessionClickTimestamps = [];
      player.temperature = 23;
      player.overheated = false;
      player.forcedSubsolo = false;
      player.postMaxClicks = 0;
      player.lampBroken = false;
      player.subsoloSolved = false;
      player.flags = [];
      player.hintsUsed = {};
      player.uselessHintIdx = 0;
      clearDevRiddleLock(player);
    };

    if (action === 'goto_page_1_button') {
      cleanBase();
      player.stage = 'button';
      player.crashes = 0;
      player.clicks = 0;
      player.points = 0;
      player.upgrades = [];
      player.generators = {};
      player.clickerStartedAt = null;
    } else if (action === 'goto_page_1_button_2nd') {
      cleanBase();
      player.stage = 'button_2';
      player.crashes = 1;
      player.clicks = 9;
      player.points = 0;
      player.upgrades = [];
      player.generators = {};
    } else if (action === 'goto_crash_1') {
      // Tela de erro da 1ª queda (o front desenha o erro; o Recarregar leva pro botão 2ª vez)
      cleanBase();
      player.stage = 'button_crashed_1';
      player.crashes = 1;
      player.clicks = 9;
      player.firstCrashClicks = 9;
      player.points = 0;
      player.upgrades = [];
      player.generators = {};
    } else if (action === 'goto_crash_2') {
      cleanBase();
      player.stage = 'button_crashed_2';
      player.crashes = 2;
      player.clicks = 14;
    } else if (action === 'goto_shapes_crash') {
      cleanBase();
      player.stage = 'post_shapes_crash';
      player.crashes = 3;
      player.clicks = 14;
      player.upgrades = [];
      player.generators = {};
      player.points = 0;
    } else if (action === 'goto_trote') {
      // DEV: cai direto numa etapa do trote (por id ou índice)
      cleanBase();
      const want = String(req.body?.step ?? '0');
      const idx = TROTE_STEPS.findIndex((t) => t.id === want);
      player.stage = 'trote';
      player.troteStep = idx >= 0 ? idx : Math.max(0, Math.min(TROTE_STEPS.length - 1, Number(want) || 0));
      player.troteStartedAt = new Date().toISOString();
      player.crashes = 2;
      player.clicks = 14;
      player.upgrades = [];
      player.generators = {};
      player.points = 0;
    } else if (action === 'goto_page_2_shapes') {
      cleanBase();
      player.stage = 'shape_test';
      player.crashes = 2;
      player.clicks = 14;
    } else if (action === 'goto_page_3_clicker_start') {
      cleanBase();
      player.stage = 'mundane_clicker';
      player.crashes = 3;
      player.upgrades = [];
      player.generators = {};
      player.points = 0;
      player.clicks = 14;
      player.clickerStartedAt = new Date().toISOString();
    } else if (action === 'goto_page_3_clicker_pre_awake') {
      cleanBase();
      player.stage = 'mundane_clicker';
      player.crashes = 3;
      player.upgrades = SHOP_ITEMS.slice(0, 13).map((i) => i.id);
      player.generators = { ghost_finger: 10, pigeon: 8, oscillating_fan: 6, nephew: 5, excel_macro: 4, lan_house: 2 };
      player.points = 200000;
      player.clicks = 580;
      player.clickerStartedAt = new Date(Date.now() - 14 * 60000).toISOString();
    } else if (action === 'goto_page_4_awakening_error') {
      cleanBase();
      player.stage = 'awakening_error';
      player.crashes = 4;
      player.upgrades = SHOP_ITEMS.slice(0, 14).map((i) => i.id);
      player.generators = { ghost_finger: 12, pigeon: 10, oscillating_fan: 8, nephew: 7, excel_macro: 5, lan_house: 3 };
      player.points = 300000;
      player.clicks = 640;
      player.clickerStartedAt = new Date(Date.now() - 16 * 60000).toISOString();
    } else if (action === 'goto_page_5_awakened_13') {
      cleanBase();
      player.stage = 'awakened_clicker';
      player.crashes = 4;
      player.upgrades = SHOP_ITEMS.slice(0, 14).map((i) => i.id);
      player.generators = { ghost_finger: 14, pigeon: 11, oscillating_fan: 9, nephew: 7, excel_macro: 5, lan_house: 3 };
      player.points = 1600000;
      player.clicks = 660;
      player.clickerStartedAt = new Date(Date.now() - 17 * 60000).toISOString();
    } else if (action === 'goto_page_5_clicker_end') {
      cleanBase();
      player.stage = 'awakened_clicker';
      player.crashes = 4;
      player.upgrades = SHOP_ITEMS.map((i) => i.id);
      player.generators = { ghost_finger: 15, pigeon: 12, oscillating_fan: 10, nephew: 8, excel_macro: 6, lan_house: 4 };
      player.points = 125000;
      player.clicks = 720;
      player.clickerStartedAt = new Date(Date.now() - 20 * 60000).toISOString();
    } else if (action === 'goto_page_5_meltdown') {
      cleanBase();
      player.stage = 'awakened_clicker';
      player.crashes = 4;
      player.upgrades = SHOP_ITEMS.map((i) => i.id);
      player.generators = { ghost_finger: 15, pigeon: 12, oscillating_fan: 10, nephew: 8, excel_macro: 6, lan_house: 4 };
      player.points = 125000;
      player.clicks = 720;
      player.clickerStartedAt = new Date(Date.now() - 21 * 60000).toISOString();
      player.temperature = 99;
      player.overheated = true;
    } else if (action === 'goto_page_6_loading') {
      cleanBase();
      player.stage = 'shitty_loading';
      player.overheated = true;
      player.temperature = 99;
    } else if (action === 'goto_page_7_subsolo') {
      cleanBase();
      player.stage = 'subsolo_2d';
      player.overheated = true;
      player.temperature = 99;
    } else if (action === 'goto_page_7_subsolo_dark') {
      cleanBase();
      player.stage = 'subsolo_2d';
      player.overheated = true;
      player.temperature = 99;
      player.lampBroken = true;
    } else if (action === 'goto_page_8_cave') {
      cleanBase();
      player.stage = 'cave_2d';
      player.subsoloSolved = true;
      player.caveState = {
        row: 1,
        col: 2,
        inventory: ['0'],
        cleared: [],
        booksOwned: [],
        booksSolved: [],
        plungerArmed: false,
        introDone: false,
      };
    } else if (action === 'goto_page_8_cave_ready') {
      cleanBase();
      player.stage = 'cave_2d';
      player.subsoloSolved = true;
      const upToBook = Number(req.body?.upToBook || 0);
      const allBooks = ['book_1', 'book_2', 'book_3', 'book_4', 'book_5', 'book_6'];
      const solved = upToBook > 0 ? allBooks.slice(0, upToBook) : [];
      const giveCurrentBook = Boolean(req.body?.giveBook);
      const owned = giveCurrentBook && upToBook < 6 ? [...solved, allBooks[upToBook]] : [...solved];
      const invItems = ['0', 'lantern', '2', '6', '8', '9', '10', '12', ...owned];
      // Larga o jogador na frente do portal do próximo livro (row/col dos story_portal em CAVE_OBJECTS)
      const portalPos = [[1, 6], [2, 3], [2, 9], [3, 8], [4, 8], [4, 12], [2, 12]];
      const [pRow, pCol] = portalPos[Math.min(Math.max(upToBook, 0), 6)];
      player.caveState = {
        row: Number(req.body?.row || pRow),
        col: Number(req.body?.col || pCol),
        inventory: invItems,
        cleared: ['boulder', 'beam', 'gap', 'padlock_door', 'water'],
        booksOwned: owned,
        booksSolved: solved,
        bookLabels: Object.fromEntries(solved.map((b) => [b, BOOK_CANONICAL_LABELS[b]])),
        plungerArmed: true,
        introDone: true,
      };
    } else if (action === 'goto_cave_shelf_ready') {
      cleanBase();
      player.stage = 'cave_2d';
      player.subsoloSolved = true;
      const allBooks = ['book_1', 'book_2', 'book_3', 'book_4', 'book_5', 'book_6'];
      player.caveState = {
        row: 2,
        col: 12,
        inventory: ['0', 'lantern', '2', '6', '8', '9', '10', '12', ...allBooks],
        cleared: ['boulder', 'beam', 'gap', 'padlock_door', 'water'],
        booksOwned: [...allBooks],
        booksSolved: [...allBooks],
        bookLabels: { ...BOOK_CANONICAL_LABELS },
        plungerArmed: true,
        introDone: true,
      };
    } else if (action === 'goto_cave_escaped') {
      cleanBase();
      player.stage = 'cave_escaped';
      player.subsoloSolved = true;
    } else if (action === 'goto_santuario') {
      cleanBase();
      player.subsoloSolved = true;
      player.stage = 'santuario';
      devSetSanctuary(player, req.body?.statue || 1, req.body?.step || 'g1');
    } else if (action === 'goto_arquivo') {
      cleanBase();
      player.subsoloSolved = true;
      devSetArquivo(player, req.body?.mode || 'start');
    } else if (action === 'riddle') {
      // DEV: disquete & enigma da tela preta (id = um específico; mode = 'disk' | 'soon' | 'clear' | 'reset')
      devRiddle(player, { id: req.body?.id, mode: req.body?.mode });
      const riddle = riddleClient(player);
      saveDb(db);
      return res.json({ ok: true, stage: player.stage, riddle });
    } else if (action === 'sim_return') {
      // finge que o jogador sumiu por X ms (a próxima /api/session vê a ausência)
      const ms = Math.max(0, Number(req.body?.awayMs) || 0);
      player.lastSeenAt = new Date(Date.now() - ms).toISOString();
      saveDb(db);
      return res.json({ ok: true, stage: player.stage });
    } else if (action === 'add_points_big') {
      if (player.stage === 'mundane_clicker' || player.stage === 'awakened_clicker') {
        player.points = Math.round((player.points + 500000) * 10) / 10;
      }
    }

    saveDb(db);
    res.json({ ok: true, stage: player.stage, points: player.points, caveState: player.caveState });
  });
}

// Em produção, serve o build estático do client e faz fallback SPA para qualquer caminho (/tesla, /talia, /basile...)!
const CLIENT_DIST = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(path.join(CLIENT_DIST, 'index.html'))) {
  app.use(express.static(CLIENT_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`👁️  Servidor Don't Click rodando na porta ${PORT}`);
});
