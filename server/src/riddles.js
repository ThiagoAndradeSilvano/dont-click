// ============================================================================
// A TELA PRETA — enigmas que caem a cada 23 minutos de JOGO ATIVO (só com a aba aberta, nunca contando
// dias/horas em que o site ficou fechado!), e APENAS depois do Despertar (quando o jogador já invadiu
// o servidor do `log`, nunca na Página 1 / Trote / Clicker Mudo nem dentro do Arquivo Final).
// Quando chega a hora num momento seguro, a página "cai" com erro de navegador e recarrega na tela preta.
// ============================================================================
import { RIDDLES } from './riddlesData.js';

export const RIDDLE_PERIOD_MS = 23 * 60 * 1000;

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
  if (!Number.isInteger(r.lastMark) || r.lastMark < 0) r.lastMark = 0;
  if (!Array.isArray(r.solved)) r.solved = [];
  if (!r.wrong || typeof r.wrong !== 'object') r.wrong = {};
  if (r.pending && !RIDDLES.find((x) => x.id === r.pending)) r.pending = null;
  return r;
}

// Acumula apenas tempo real com o jogo aberto em estágio elegível (ignora períodos offline > 2 min)
export function tickRiddleClock(player, now = Date.now()) {
  const r = stateOf(player);
  const delta = now - (r.lastTickAt || now);
  r.lastTickAt = now;
  if (ELIGIBLE_STAGES.has(player.stage) && !r.pending && delta > 0 && delta <= 120000) {
    r.activeMs += delta;
  }
  // Se ficou um `pending` velho de uma sessão antiga (> 15 min atrás) e não foi aberto pelo DEV agora, solta
  // para o jogador nunca abrir o site horas/dias depois e dar de cara direto com a tela preta sem contexto!
  if (r.pending && !r.devOpened && r.pendingAt) {
    const age = now - new Date(r.pendingAt).getTime();
    if (age > 15 * 60 * 1000 || !ELIGIBLE_STAGES.has(player.stage)) {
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

export function riddleClient(player, now = Date.now()) {
  const r = tickRiddleClock(player, now);
  const pending = r.pending ? RIDDLES.find((x) => x.id === r.pending) : null;
  const left = nextRiddle(r);
  const eligible = ELIGIBLE_STAGES.has(player.stage);
  let nextAt = null;
  if (left && eligible && !pending) {
    const targetActiveMs = (r.lastMark + 1) * RIDDLE_PERIOD_MS;
    const remMs = Math.max(90000, targetActiveMs - r.activeMs); // no mínimo 90s após abrir a sessão!
    nextAt = r.soonAt && r.soonAt > now - 30000 ? r.soonAt : now + remMs;
  }
  return {
    serverNow: now,
    nextAt,
    pending: publicRiddle(pending, r),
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

  app.post('/api/riddle/trigger', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    const now = Date.now();
    const r = tickRiddleClock(player, now);
    if (!r.pending && ELIGIBLE_STAGES.has(player.stage)) {
      const targetActiveMs = (r.lastMark + 1) * RIDDLE_PERIOD_MS;
      const dueBySoon = r.soonAt && now >= r.soonAt;
      const x = nextRiddle(r);
      if (x && (r.activeMs >= targetActiveMs || dueBySoon)) {
        r.pending = x.id;
        r.lastMark += 1;
        r.activeMs = Math.max(r.activeMs, r.lastMark * RIDDLE_PERIOD_MS);
        r.pendingAt = new Date(now).toISOString();
        r.soonAt = null;
        r.devOpened = false;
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
      r.devOpened = false;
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

// Limpa qualquer tela preta pendurada quando o desenvolvedor pula de capítulo pelo painel DEV
export function clearDevRiddleLock(player) {
  const r = stateOf(player);
  r.pending = null;
  r.pendingAt = null;
  r.soonAt = null;
  r.devOpened = false;
  r.lastTickAt = Date.now();
}

// Se o jogador estiver avançando rápido no final do Santuário com muitas Telas Pretas pra trás,
// aproxima suavemente a próxima (mas sempre deixando pelo menos 2 minutos de respiro).
export function nudgeRiddleIfBehind(player, minSolved = 6) {
  const r = stateOf(player);
  if (r.pending || r.solved.length >= minSolved || r.solved.length >= RIDDLES.length) return;
  const targetActiveMs = (r.lastMark + 1) * RIDDLE_PERIOD_MS;
  if (targetActiveMs - r.activeMs > 120000) {
    r.activeMs = targetActiveMs - 120000;
  }
}

// DEV: põe um enigma na tela agora (ou o próximo) / limpa / agenda pra daqui a 8s
export function devRiddle(player, { id, mode } = {}) {
  const r = stateOf(player);
  const now = Date.now();
  if (mode === 'clear') {
    clearDevRiddleLock(player);
    return;
  }
  if (mode === 'reset') {
    player.riddles = {};
    return;
  }
  if (mode === 'soon') {
    r.pending = null;
    r.devOpened = false;
    r.soonAt = now + 8000;
    if (!ELIGIBLE_STAGES.has(player.stage)) player.stage = 'awakened_clicker';
    return;
  }
  const x = RIDDLES.find((q) => q.id === id) || nextRiddle(r) || RIDDLES[0];
  if (x) {
    r.pending = x.id;
    r.pendingAt = new Date(now).toISOString();
    r.devOpened = true;
    r.solved = r.solved.filter((s) => s !== x.id);
  }
}

export { RIDDLES };
