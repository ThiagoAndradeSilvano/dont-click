// ============================================================================
// OS DISQUETES DE MEMÓRIA & A TELA PRETA
// - De tempos em tempos (intervalo aleatório entre 20 e 30 minutos de jogo ativo com a aba aberta,
//   e APENAS após o Despertar, fora do Arquivo Final), um disquete preto aparece preso na tela como
//   um bug tremendo e dando pequenos glitches — um fragmento da memória dele tentando vir à tona.
// - O jogo NÃO corta do nada para a tela preta: ela só abre quando o jogador CLICA no disquete!
// ============================================================================
import { RIDDLES } from './riddlesData.js';

export const RIDDLE_MIN_MS = 20 * 60 * 1000;
export const RIDDLE_MAX_MS = 30 * 60 * 1000;
export const RIDDLE_PERIOD_MS = 25 * 60 * 1000; // média de referência

function randomIntervalMs() {
  return Math.floor(RIDDLE_MIN_MS + Math.random() * (RIDDLE_MAX_MS - RIDDLE_MIN_MS + 1));
}

// Sorteia uma posição na tela onde o disquete fica "preso" como bug, evitando cantos críticos
// (canto superior esquerdo do feed [log], canto superior direito do botão DEV e bordas extremas).
function randomDiskPos() {
  for (let tries = 0; tries < 16; tries++) {
    const x = Math.round(12 + Math.random() * 72); // 12% .. 84%
    const y = Math.round(16 + Math.random() * 64); // 16% .. 80%
    if (x < 48 && y < 24) continue; // preserva feed [log]
    if (x > 72 && y < 26) continue; // preserva botão DEV
    const rot = Math.round((Math.random() * 16 - 8) * 10) / 10;
    return { x, y, rot };
  }
  return { x: 76, y: 66, rot: -4.5 };
}

const ELIGIBLE_STAGES = new Set([
  'awakened_clicker',
  'subsolo_2d',
  'cave_2d',
  'cave_escaped',
  'santuario',
]);

const norm = (v) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

function stateOf(player) {
  if (!player.riddles || typeof player.riddles !== 'object') player.riddles = {};
  const r = player.riddles;
  if (typeof r.activeMs !== 'number' || !Number.isFinite(r.activeMs) || r.activeMs < 0) r.activeMs = 0;
  if (typeof r.lastTickAt !== 'number') r.lastTickAt = Date.now();
  if (!Array.isArray(r.solved)) r.solved = [];
  if (!r.wrong || typeof r.wrong !== 'object') r.wrong = {};
  if (r.pending && !RIDDLES.find((x) => x.id === r.pending)) r.pending = null;
  if (r.disk && (!RIDDLES.find((x) => x.id === r.disk) || r.solved.includes(r.disk))) {
    r.disk = null;
    r.diskPos = null;
  }
  if (typeof r.nextDueActiveMs !== 'number' || !Number.isFinite(r.nextDueActiveMs) || r.nextDueActiveMs <= 0) {
    r.nextDueActiveMs = r.activeMs + randomIntervalMs();
  }
  // Migração para garantir que sessões antigas com timer encurtado (Santuário/DEV) voltem à janela estrita de 20–30 min
  if (r.scheduleVer !== 2) {
    r.scheduleVer = 2;
    r.soonAt = null;
    if (!r.pending && !r.disk) {
      r.nextDueActiveMs = r.activeMs + randomIntervalMs();
    }
  }
  return r;
}

// Rearma a janela completa de 20 a 30 minutos ao entrar no Despertar pela primeira vez
export function armRiddleClock(player) {
  const r = stateOf(player);
  r.soonAt = null;
  r.lastTickAt = Date.now();
  if (!r.pending && !r.disk) {
    r.nextDueActiveMs = r.activeMs + randomIntervalMs();
  }
}

// Acumula apenas tempo real com o jogo aberto em estágio elegível (ignora períodos offline > 2 min)
export function tickRiddleClock(player, now = Date.now()) {
  const r = stateOf(player);
  const delta = now - (r.lastTickAt || now);
  r.lastTickAt = now;
  if (ELIGIBLE_STAGES.has(player.stage) && !r.pending && !r.disk && delta > 0 && delta <= 120000) {
    r.activeMs += delta;
  }
  // Se o jogador fechou o site no meio de uma Tela Preta e voltou muito tempo depois (> 15 min),
  // devolve o enigma para a forma de disquete preso na tela em vez de jogar direto na tela preta ao abrir!
  if (r.pending && !r.devOpened && r.pendingAt) {
    const age = now - new Date(r.pendingAt).getTime();
    if (age > 15 * 60 * 1000) {
      if (ELIGIBLE_STAGES.has(player.stage)) {
        r.disk = r.pending;
        if (!r.diskPos) r.diskPos = randomDiskPos();
      }
      r.pending = null;
      r.pendingAt = null;
    } else if (!ELIGIBLE_STAGES.has(player.stage)) {
      r.pending = null;
      r.pendingAt = null;
    }
  } else if (r.pending && !r.devOpened && !ELIGIBLE_STAGES.has(player.stage)) {
    r.pending = null;
  }
  return r;
}

const nextRiddle = (r) => RIDDLES.find((x) => !r.solved.includes(x.id)) || null;

function publicRiddle(x, r) {
  if (!x) return null;
  return {
    id: x.id,
    n: RIDDLES.indexOf(x) + 1,
    lines: x.lines,
    assets: x.assets || [],
    fx: x.fx || null,
    input: x.input || 'text',
    title: x.title || '',
    wrong: r.wrong[x.id] || 0,
  };
}

function publicDisk(x, r) {
  if (!x) return null;
  if (!r.diskPos) r.diskPos = randomDiskPos();
  return {
    id: x.id,
    n: RIDDLES.indexOf(x) + 1,
    pos: r.diskPos,
  };
}

export function riddleClient(player, now = Date.now()) {
  const r = tickRiddleClock(player, now);
  const eligible = ELIGIBLE_STAGES.has(player.stage);
  const pendingObj = r.pending ? RIDDLES.find((x) => x.id === r.pending) : null;
  const diskObj = !pendingObj && eligible && r.disk ? RIDDLES.find((x) => x.id === r.disk) : null;
  const left = nextRiddle(r);
  let nextAt = null;
  if (left && eligible && !pendingObj && !diskObj) {
    const remMs = Math.max(1500, r.nextDueActiveMs - r.activeMs);
    nextAt = r.soonAt && r.soonAt > now - 30000 ? r.soonAt : now + remMs;
  }
  return {
    serverNow: now,
    nextAt,
    disk: publicDisk(diskObj, r),
    pending: publicRiddle(pendingObj, r),
    solvedCount: r.solved.length,
    total: RIDDLES.length,
  };
}

export function registerRiddleRoutes(app, { resolvePlayer, saveDb }) {
  app.post('/api/riddle/state', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    const now = Date.now();
    const client = riddleClient(player, now);
    saveDb(db);
    res.json({ ok: true, riddle: client });
  });

  // Chamado quando o relógio de 20–30 min vence: faz o DISQUETE aparecer preso na tela (não abre a tela preta sozinho!)
  app.post('/api/riddle/trigger', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    const now = Date.now();
    const r = tickRiddleClock(player, now);
    if (!r.pending && !r.disk && ELIGIBLE_STAGES.has(player.stage)) {
      const dueBySoon = r.soonAt && now >= r.soonAt;
      const x = nextRiddle(r);
      if (x && (r.activeMs >= r.nextDueActiveMs || dueBySoon)) {
        r.disk = x.id;
        r.diskPos = randomDiskPos();
        r.diskAt = new Date(now).toISOString();
        r.soonAt = null;
        r.devOpened = false;
        r.nextDueActiveMs = r.activeMs + randomIntervalMs(); // já agenda o próximo somente p/ 20–30 min depois!
      }
    }
    const client = riddleClient(player, now);
    saveDb(db);
    res.json({ ok: Boolean(r.disk || r.pending), riddle: client });
  });

  // Chamado quando o jogador CLICA no disquete bugado na tela -> entra na Tela Preta!
  app.post('/api/riddle/enter', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    const now = Date.now();
    const r = tickRiddleClock(player, now);
    if (!r.pending) {
      const targetId = r.disk || String(req.body?.id || '');
      const x = RIDDLES.find((q) => q.id === targetId && !r.solved.includes(q.id));
      if (x && (r.disk === x.id || ELIGIBLE_STAGES.has(player.stage))) {
        r.pending = x.id;
        r.pendingAt = new Date(now).toISOString();
        r.disk = null;
        r.diskPos = null;
      }
    }
    const client = riddleClient(player, now);
    saveDb(db);
    res.json({ ok: Boolean(r.pending), riddle: client });
  });

  app.post('/api/riddle/solve', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    const r = stateOf(player);
    const x = r.pending ? RIDDLES.find((q) => q.id === r.pending) : null;
    if (!x || req.body?.id !== x.id) {
      saveDb(db);
      return res.json({ ok: false, riddle: riddleClient(player) });
    }
    const a = norm(req.body?.answer);
    if (a && x.answers.map(norm).includes(a)) {
      if (!r.solved.includes(x.id)) r.solved.push(x.id);
      r.pending = null;
      r.pendingAt = null;
      r.disk = null;
      r.diskPos = null;
      r.devOpened = false;
      r.nextDueActiveMs = r.activeMs + randomIntervalMs(); // sorteia novo intervalo entre 20 e 30 min!
      r.solvedAt = { ...(r.solvedAt || {}), [x.id]: new Date().toISOString() };
      saveDb(db);
      return res.json({ ok: true, correct: true, after: x.after || null, riddle: riddleClient(player) });
    }
    r.wrong[x.id] = (r.wrong[x.id] || 0) + 1;
    saveDb(db);
    const near = Object.entries(x.near || {}).find(([k]) => norm(k) === a)?.[1] || null;
    res.json({ ok: true, correct: false, near, wrong: r.wrong[x.id] });
  });
}

// Limpa qualquer tela preta ou disquete pendurado quando o desenvolvedor pula de capítulo pelo painel DEV
// e rearma um intervalo cheio de 20 a 30 minutos para não brotar disquete 45s após o pulo!
export function clearDevRiddleLock(player) {
  const r = stateOf(player);
  r.pending = null;
  r.pendingAt = null;
  r.disk = null;
  r.diskPos = null;
  r.soonAt = null;
  r.devOpened = false;
  r.lastTickAt = Date.now();
  r.nextDueActiveMs = r.activeMs + randomIntervalMs();
}

// Mantém a distância estrita de 20 a 30 minutos mesmo no Santuário (nunca encurta o intervalo).
export function nudgeRiddleIfBehind(_player, _minSolved = 6) {
  // Intencionalmente vazio: os disquetes sempre respeitam 20–30 min de distância entre si.
}

// DEV: faz o disquete aparecer agora / agenda disquete pra 5s / abre um enigma específico / limpa / zera
export function devRiddle(player, { id, mode } = {}) {
  const r = stateOf(player);
  const now = Date.now();
  if (mode === 'clear') {
    clearDevRiddleLock(player);
    return;
  }
  if (mode === 'reset') {
    player.riddles = {};
    stateOf(player);
    return;
  }
  if (mode === 'disk') {
    if (!ELIGIBLE_STAGES.has(player.stage)) player.stage = 'awakened_clicker';
    const x = RIDDLES.find((q) => q.id === id) || nextRiddle(r) || RIDDLES[0];
    if (x) {
      r.pending = null;
      r.pendingAt = null;
      r.soonAt = null;
      r.devOpened = false;
      r.solved = r.solved.filter((s) => s !== x.id);
      r.disk = x.id;
      r.diskPos = randomDiskPos();
      r.diskAt = new Date(now).toISOString();
    }
    return;
  }
  if (mode === 'soon') {
    r.pending = null;
    r.disk = null;
    r.diskPos = null;
    r.devOpened = false;
    r.soonAt = now + 5000;
    if (!ELIGIBLE_STAGES.has(player.stage)) player.stage = 'awakened_clicker';
    return;
  }
  const x = RIDDLES.find((q) => q.id === id) || nextRiddle(r) || RIDDLES[0];
  if (x) {
    r.disk = null;
    r.diskPos = null;
    r.pending = x.id;
    r.pendingAt = new Date(now).toISOString();
    r.devOpened = true;
    r.solved = r.solved.filter((s) => s !== x.id);
  }
}

export { RIDDLES };
