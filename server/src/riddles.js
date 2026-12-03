// ============================================================================
// A TELA PRETA — enigmas que caem a cada 37 minutos de relógio, contados desde a PRIMEIRA vez que o
// jogador abriu o jogo (não importa se ficou parado, fechou a aba ou sumiu). Quando chega a hora, a
// página "cai" com um erro de navegador; ao recarregar, o jogador encontra uma página preta com uma frase.
// Enquanto não acerta, fica preso nela (F5 não salva ninguém). Acertou: volta exatamente pro ponto onde
// estava. Se ficou fora várias marcas de 37 min, só UM enigma espera por ele (não acumula fila).
// O texto e as respostas ficam só aqui; o cliente só recebe o enigma da vez.
// ============================================================================
import { RIDDLES } from './riddlesData.js';

export const RIDDLE_PERIOD_MS = 23 * 60 * 1000;

const norm = (v) => String(v ?? '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]/g, '');

function stateOf(player) {
  if (!player.firstSeenAt) player.firstSeenAt = new Date().toISOString(); // jogador antigo sem a data: o relógio começa agora
  if (!player.riddles || typeof player.riddles !== 'object') player.riddles = {};
  const r = player.riddles;
  if (!Number.isInteger(r.lastMark)) r.lastMark = 0;
  if (!Array.isArray(r.solved)) r.solved = [];
  if (!r.wrong || typeof r.wrong !== 'object') r.wrong = {};
  if (r.pending && !RIDDLES.find((x) => x.id === r.pending)) r.pending = null;
  return r;
}
const startOf = (player) => new Date(player.firstSeenAt || Date.now()).getTime();
const markAt = (player, now) => Math.floor(Math.max(0, now - startOf(player)) / RIDDLE_PERIOD_MS);
const nextRiddle = (r) => RIDDLES.find((x) => !r.solved.includes(x.id)) || null;

// o que o cliente pode ver de um enigma (nunca a resposta)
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

// estado que vai junto da sessão: quando é a próxima queda e se tem enigma esperando
export function riddleClient(player, now = Date.now()) {
  const r = stateOf(player);
  const pending = r.pending ? RIDDLES.find((x) => x.id === r.pending) : null;
  const left = nextRiddle(r);
  const nextAt = left ? startOf(player) + (r.lastMark + 1) * RIDDLE_PERIOD_MS : null;
  return { serverNow: now, nextAt, pending: publicRiddle(pending, r), solvedCount: r.solved.length, total: RIDDLES.length };
}

export function registerRiddleRoutes(app, { resolvePlayer, saveDb }) {
  app.post('/api/riddle/state', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    saveDb(db);
    res.json({ ok: true, riddle: riddleClient(player) });
  });

  // o cliente acha que chegou a hora (e o jogador está num momento seguro): o servidor confere o relógio
  app.post('/api/riddle/trigger', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    const r = stateOf(player);
    const now = Date.now();
    if (!r.pending) {
      const mark = markAt(player, now);
      const x = nextRiddle(r);
      if (x && mark > r.lastMark) {
        r.pending = x.id;
        r.lastMark = mark;
        r.pendingAt = new Date(now).toISOString();
      }
    }
    saveDb(db);
    res.json({ ok: Boolean(r.pending), riddle: riddleClient(player, now) });
  });

  app.post('/api/riddle/solve', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    const r = stateOf(player);
    const x = r.pending ? RIDDLES.find((q) => q.id === r.pending) : null;
    if (!x || req.body?.id !== x.id) { saveDb(db); return res.json({ ok: false, riddle: riddleClient(player) }); }
    const a = norm(req.body?.answer);
    if (a && x.answers.map(norm).includes(a)) {
      r.solved.push(x.id);
      r.pending = null;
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

// DEV: põe um enigma na tela agora (ou o próximo) / limpa / leva o relógio pra perto da próxima queda
export function devRiddle(player, { id, mode } = {}) {
  const r = stateOf(player);
  if (mode === 'clear') { r.pending = null; return; }
  if (mode === 'reset') { player.riddles = {}; return; }
  if (mode === 'soon') {
    // a próxima marca cai daqui a 8 segundos
    const now = Date.now();
    player.firstSeenAt = new Date(now - (r.lastMark + 1) * RIDDLE_PERIOD_MS + 8000).toISOString();
    r.pending = null;
    return;
  }
  const x = RIDDLES.find((q) => q.id === id) || nextRiddle(r);
  if (x) { r.pending = x.id; r.solved = r.solved.filter((s) => s !== x.id); }
}

// Se o jogador estiver avançando rápido no Santuário com muitas Telas Pretas para trás,
// adianta suavemente a próxima marca para não terminar o jogo sem ouvir o resto da confissão.
export function nudgeRiddleIfBehind(player, minSolved = 6) {
  const r = stateOf(player);
  if (r.pending || r.solved.length >= minSolved || r.solved.length >= RIDDLES.length) return;
  const now = Date.now();
  const targetAt = startOf(player) + (r.lastMark + 1) * RIDDLE_PERIOD_MS;
  if (targetAt - now > 45000) {
    player.firstSeenAt = new Date(now - (r.lastMark + 1) * RIDDLE_PERIOD_MS + 35000).toISOString();
  }
}

export { RIDDLES };
