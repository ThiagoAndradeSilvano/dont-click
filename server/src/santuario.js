// ============================================================================
// O SANTUÁRIO (ato depois da Caverna dos Contos) + A VOLTA DO JOGADOR (jogo inteiro)
// Plano completo: docs/ATO_SANTUARIO_PLANO.md
//
// 6 estátuas em ordem fixa (a mesma pessoa aos 6, 9, 12, 15, 18 e 25 anos). Cada uma tem
// 2 jogos (fliperama + brincadeira, na ordem de `order`) que PRECISAM ser vencidos, e um enigma
// estilo Don't Believe His Lies. Pistas, placas e respostas moram só aqui: o cliente recebe a
// pista quando ganha o jogo e a placa quando chega na estátua (zero spoiler no bundle).
// ============================================================================

import { nudgeRiddleIfBehind } from './riddles.js';

export const STATUES = [
  // As placas seguem o estilo da tela preta (Do Not Believe His Lies): sem instrução, imagem/som/tempo real.
  // Cada resposta é um pedaço de uma frase; juntando os 6 (em qualquer ordem que vierem), a frase abre a porta
  // lá em cima: "dorme que o papai deixa a luz acesa lá em cima pra você". Docs: docs/ENIGMAS_SANTUARIO.md
  {
    n: 1, age: 6, name: 'o Recado', roman: 'I',
    arcade: 'tenis', kids: 'esconde', order: ['arcade', 'kids'],
    arcadeName: 'tênis de bar', kidsName: 'esconde-esconde',
    // a bolinha do tênis anda pela placa; o caminho dela escreve "dorme" em letra de mão (o rastro some rápido)
    plaque: ['Toda noite a bolinha fazia o mesmo caminho.', 'Devagar. Como quem não quer acordar ninguém.'],
    plaqueFx: { type: 'trail', word: 'dorme' },
    answers: ['dorme'],
    word: 'dorme',
    near: {
      dormir: 'A estátua encosta o dedo na boca. "Quase. Do jeito que a mãe falava."',
      durma: 'A estátua encosta o dedo na boca. "Quase. Do jeito que a mãe falava."',
      sono: 'A estátua fecha os olhos de pedra. "Não. O que ela escreve."',
    },
  },
  {
    n: 2, age: 9, name: 'a Tempestade', roman: 'II',
    arcade: 'naves', kids: 'pipa', order: ['arcade', 'kids'],
    arcadeName: 'naves', kidsName: 'pipa voada',
    // relâmpago e trovão: os segundos entre um e outro são letras (A=1 ... Z=26): 12 1 5 13 3 9 13 1 = l a e m c i m a
    plaque: ['Conta comigo.', 'Igual a gente contava na janela.'],
    plaqueFx: { type: 'storm', waits: [12, 1, 5, 13, 3, 9, 13, 1] },
    answers: ['la em cima', 'lá em cima'],
    word: 'lá em cima',
    near: {
      '12151339131': 'A estátua conta nos dedos. "Isso são os segundos. A pipa não fala em número."',
      'em cima': 'A estátua aponta pro teto. "Quase. Onde?"',
      ceu: 'A estátua olha pra cima. "Perto. Mas não é isso que ela diz."',
      'la emcima': 'isso.',
    },
  },
  {
    n: 3, age: 12, name: 'a Conta', roman: 'III',
    arcade: 'labirinto', kids: 'varetas', order: ['arcade', 'kids'],
    arcadeName: 'labirinto', kidsName: 'pega-varetas',
    // duas amostras de tinta: o código de cada cor (#646569 #786100) lido de dois em dois = d e i x a
    plaque: ['Pintei a parede do quarto com o que sobrou nas latas.', '<span class="sn-swatch" style="background:#646569"></span><span class="sn-swatch" style="background:#786100"></span>'],
    answers: ['deixa'],
    word: 'deixa',
    near: {
      646569786100: 'A estátua bate na lata. "Isso é o que está escrito na lata. Eu perguntei o que a tinta diz."',
      '646569': 'A estátua bate na lata. "Isso é o que está escrito na lata. Eu perguntei o que a tinta diz."',
      cinza: 'A estátua quase ri. "A cor eu sei. Eu perguntei o que ela diz."',
      dei: 'A estátua aponta pra outra lata. "Falta a outra."',
      deixe: 'A estátua faz que não. "Do jeito que ele falava."',
    },
  },
  {
    n: 4, age: 15, name: 'o Irmão', roman: 'IV',
    arcade: 'blocos', kids: 'amarelinha', order: ['arcade', 'kids'],
    arcadeName: 'bloquinhos', kidsName: 'amarelinha',
    // as sílabas pulam de casa em casa numa amarelinha, na língua do pê: QUE PE O PO PA PA PAI PAI = que o papai
    plaque: ['A gente falava assim quando ele estava perto.', 'Ele nunca entendeu.'],
    plaqueFx: { type: 'hop', syl: ['QUE', 'PE', 'O', 'PO', 'PA', 'PA', 'PAI', 'PAI'] },
    answers: ['que o papai', 'queopapai'],
    word: 'que o papai',
    near: {
      'quepe opo papapaipai': 'A estátua cruza os braços. "Tira a parte que era só pra ele não entender."',
      'que pe o po pa pa pai pai': 'A estátua cruza os braços. "Tira a parte que era só pra ele não entender."',
      papai: 'A estátua fica quieta. "Quase. Tem mais antes."',
      'o papai': 'A estátua fica quieta. "Quase. Tem mais antes."',
    },
  },
  {
    n: 5, age: 18, name: 'o Tremor', roman: 'V',
    arcade: 'luta', kids: 'gude', order: ['arcade', 'kids'],
    arcadeName: 'luta', kidsName: 'bolinha de gude',
    // duas fotos de chuvisco (criptografia visual): uma SOBRE a outra, aparece A LUZ ACESA
    plaque: ['Tiraram duas fotos daquela noite.', 'Nenhuma presta sozinha.'],
    plaqueAssets: [
      { type: 'img', src: '/santuario/enigmas/v_foto1.png', alt: 'foto de chuvisco' },
      { type: 'img', src: '/santuario/enigmas/v_foto2.png', alt: 'outra foto de chuvisco' },
    ],
    answers: ['a luz acesa', 'luz acesa'],
    word: 'a luz acesa',
    near: {
      luz: 'A estátua olha pras duas fotos. "Quase. Como ela estava?"',
      'a luz': 'A estátua olha pras duas fotos. "Quase. Como ela estava?"',
      'luz apagada': 'A estátua nega devagar. "Ao contrário."',
      sobre: 'A estátua abre as duas mãos e junta uma em cima da outra. "Isso. Agora faz."',
    },
  },
  {
    n: 6, age: 25, name: 'o Espelho', roman: 'VI',
    arcade: 'garra', kids: 'velha', order: ['kids', 'arcade'],
    arcadeName: 'garra', kidsName: 'jogo da velha',
    // cartão perfurado (código Hollerith, 80 colunas): P R A _ V O C E
    plaque: ['Achei isso na gaveta do meu pai.', 'Ele dizia que as máquinas liam melhor que gente.'],
    plaqueAssets: [{ type: 'img', src: '/santuario/enigmas/cartao_ibm_80colunas.png', download: 'cartao_ibm_80colunas.png', alt: 'cartão de papel furado' }],
    answers: ['pra voce', 'para voce'],
    word: 'pra você',
    near: {
      voce: 'A estátua aponta pra você. "Quase. Tem uma palavra antes."',
      'pra vc': 'isso.',
      'cartao perfurado': 'A estátua passa o dedo nos furos. "Isso é o papel. Eu perguntei o que ele diz."',
    },
  },
];

// a frase que abre a porta lá em cima (os 6 pedaços na ordem certa)
export const DOOR_PHRASE = 'dorme que o papai deixa a luz acesa lá em cima pra você';

// Pistas que cada jogo entrega quando é vencido (o caderno mostra; `tones` = sons pra tocar de novo).
// Nunca explicam o enigma: só deixam o jogador desconfiar do tipo de coisa que a placa é.
export const CLUES = {
  s1_arcade: {
    title: 'A mania da máquina',
    text: 'Colado no fliperama, um bilhete do técnico: "a bolinha pegou mania. de noite ela faz sempre o mesmo caminho, devagarinho, igual minha mãe me ensinando a letra de mão no vidro embaçado."',
  },
  s1_kids: {
    title: 'A última criança',
    text: 'A última criança que você achou estava encolhida embaixo da cama, de olho fechado. Não abriu nem quando você chamou. Só fez "shhh".',
    tones: ['verde', 'vermelho', 'amarelo', 'azul'],
  },
  s2_arcade: {
    title: 'As moedinhas das naves',
    text: 'Cada nave que caiu soltou uma moedinha. A primeira tinha um A e o número 1. A segunda, um B e o número 2. A terceira, um C e o número 3. Depois você parou de olhar.',
  },
  s2_kids: {
    title: 'A pipa da tempestade',
    text: 'A pipa sumiu no meio da chuva. Entre um clarão e outro, a gente contava baixinho, de olho na janela, até o barulho chegar.',
  },
  s3_arcade: {
    title: 'A fase que a máquina não sabe contar',
    text: 'Na fase em que a máquina se perdeu, a metade da direita virou lixo. No meio do lixo, uma fileira que ela repetia sem parar: 4D 41 51 55 49 4E 41.',
  },
  s3_kids: {
    title: 'As latas do quarto',
    text: 'Embaixo da mesa das varetas, duas latas de tinta velhas. No fundo de cada uma, um código começando com # e o carimbo gasto da loja: /latas.',
  },
  s4_arcade: {
    title: 'As linhas fechadas',
    text: 'Cada linha que fechou deixou no ar duas sílabas iguais, uma atrás da outra: BLO-PO · CO-PO · CA-PA · I-PI · U-PU.',
  },
  s4_kids: {
    title: 'A amarelinha esquisita',
    text: 'A menina pulou as casas cantando baixinho: "a-pa ma-pa re-pe li-pi nha-pa". Disse que era a língua de casa.',
  },
  s5_arcade: {
    title: 'Os golpes do dono do fliperama',
    text: 'Os cinco golpes especiais dele, cada um com os dois braços numa posição, como quem manda sinal de longe: (← ↘) (← ↖) (↓ ←) (← →) (↓ ↗).',
  },
  s5_kids: {
    title: 'As bolinhas que não param',
    text: 'As bolinhas só param de tremer quando uma fica exatamente em cima da outra.',
  },
  s6_kids: {
    title: 'O Cérebro',
    text: 'O menino do jogo da velha disse que se chama "o Cérebro" e que já ganhou de todo mundo numa exposição em Toronto. Os lances dele, sempre os mesmos: ↖ → ↓ ← ↘.',
  },
  s6_arcade: {
    title: 'O prêmio da garra',
    text: 'O prêmio: um bonequinho sem rosto, segurando um cartão de papel cheio de furinhos. MENU DE SERVIÇO · MODO IMITAÇÃO: LIGADO.',
  },
};
// o pedaço da frase que cada estátua deixa no caderno quando a placa é resolvida
for (const st of STATUES) {
  CLUES[`s${st.n}_word`] = { title: `O que a estátua ${st.roman} disse`, text: `"${st.word}"` };
}

const STEPS = ['g1', 'g2', 'enigma'];

export function normalizeSanctuary(player) {
  const s = player.sanctuary && typeof player.sanctuary === 'object' ? player.sanctuary : {};
  if (!Number.isInteger(s.statue) || s.statue < 1 || s.statue > 7) s.statue = 1;
  if (!STEPS.includes(s.step) && !['final', 'escada', 'subiu'].includes(s.step)) s.step = 'g1';
  if (!s.won || typeof s.won !== 'object') s.won = {};
  if (!Array.isArray(s.clues)) s.clues = [];
  if (!Array.isArray(s.solved)) s.solved = [];
  if (!s.attitude || typeof s.attitude !== 'object') s.attitude = {};
  if (!s.attempts || typeof s.attempts !== 'object') s.attempts = {};
  if (!s.wrong || typeof s.wrong !== 'object') s.wrong = {};
  if (!s.met || typeof s.met !== 'object') s.met = {};
  player.sanctuary = s;
  return s;
}

const statueOf = (n) => STATUES[n - 1];
// qual jogo é o passo atual ('arcade' | 'kids' | null)
export function currentKind(s) {
  const st = statueOf(s.statue);
  if (!st) return null;
  if (s.step === 'g1') return st.order[0];
  if (s.step === 'g2') return st.order[1];
  return null;
}

// O que o cliente pode saber: estátuas até a atual, placas só das que já chegaram no enigma, pistas ganhas
export function publicSanctuary(player) {
  const s = normalizeSanctuary(player);
  return {
    statue: s.statue,
    step: s.step,
    kind: currentKind(s),
    solved: s.solved,
    attitude: s.attitude,
    attempts: s.attempts,
    met: s.met,
    statues: STATUES.map((st) => ({
      n: st.n, age: st.age, name: st.name, roman: st.roman, order: st.order,
      arcade: st.arcade, kids: st.kids, arcadeName: st.arcadeName, kidsName: st.kidsName,
      ...(st.n < s.statue || (st.n === s.statue && s.step === 'enigma')
        ? { plaque: st.plaque, plaqueAssets: st.plaqueAssets || [], plaqueFx: st.plaqueFx || null }
        : { plaque: null }),
      reached: st.n <= s.statue,
    })),
    clues: s.clues.map((id) => ({ id, statue: Number(id[1]), ...CLUES[id] })).filter((c) => c.title),
  };
}

function nextStep(s) {
  if (s.step === 'g1') s.step = 'g2';
  else if (s.step === 'g2') s.step = 'enigma';
  else if (s.step === 'enigma') {
    if (!s.solved.includes(s.statue)) s.solved.push(s.statue);
    if (s.statue >= 6) { s.statue = 7; s.step = 'final'; }
    else { s.statue += 1; s.step = 'g1'; }
  }
}

// respostas comparadas sem acento, sem espaço e sem pontuação
const norm = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Rotas do santuário. `ctx` traz as funções do index.js (resolvePlayer, saveDb).
export function registerSantuarioRoutes(app, { resolvePlayer, saveDb }) {
  app.post('/api/santuario/enter', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'cave_escaped' && player.stage !== 'santuario') return res.json({ ok: false });
    const first = player.stage !== 'santuario';
    player.stage = 'santuario';
    normalizeSanctuary(player);
    if (first) player.sanctuary.enteredAt = new Date().toISOString();
    saveDb(db);
    res.json({ ok: true, first, sanctuary: publicSanctuary(player) });
  });

  app.post('/api/santuario/state', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'santuario') return res.json({ ok: false });
    saveDb(db);
    res.json({ ok: true, sanctuary: publicSanctuary(player) });
  });

  // Jogo: 'attempt' (começou/perdeu) ou 'win' (venceu). Só vale pro jogo do passo atual.
  app.post('/api/santuario/progress', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'santuario') return res.json({ ok: false });
    const s = normalizeSanctuary(player);
    const { statue, kind, event } = req.body || {};
    if (Number(statue) !== s.statue || kind !== currentKind(s)) {
      return res.json({ ok: false, sanctuary: publicSanctuary(player) });
    }
    const key = `s${s.statue}_${kind}`;
    let clue = null;
    if (event === 'attempt') {
      s.attempts[key] = (s.attempts[key] || 0) + 1;
    } else if (event === 'win') {
      s.won[key] = true;
      if (CLUES[key] && !s.clues.includes(key)) s.clues.push(key);
      clue = CLUES[key] ? { id: key, statue: s.statue, ...CLUES[key] } : null;
      nextStep(s);
    }
    saveDb(db);
    res.json({ ok: true, clue, sanctuary: publicSanctuary(player) });
  });

  // Conversa com a estátua: guarda como você tratou cada uma (gentil/grosso) e quem você já conheceu
  app.post('/api/santuario/talk', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'santuario') return res.json({ ok: false });
    const s = normalizeSanctuary(player);
    const n = Number(req.body?.statue);
    if (n >= 1 && n <= s.statue) {
      if (req.body?.attitude === 'grosso' || req.body?.attitude === 'gentil') s.attitude[n] = req.body.attitude;
      if (req.body?.met) s.met[n] = true;
    }
    saveDb(db);
    res.json({ ok: true, sanctuary: publicSanctuary(player) });
  });

  // A Junção terminou (as estátuas viraram pó e o lago secou): guarda pra nunca repetir
  app.post('/api/santuario/join', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'santuario') return res.json({ ok: false });
    const s = normalizeSanctuary(player);
    if (s.step === 'final') { s.step = 'escada'; s.joinedAt = new Date().toISOString(); }
    nudgeRiddleIfBehind(player, 11);
    saveDb(db);
    res.json({ ok: s.step === 'escada', sanctuary: publicSanctuary(player) });
  });

  app.post('/api/santuario/solve', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'santuario') return res.json({ ok: false });
    const s = normalizeSanctuary(player);
    const st = statueOf(s.statue);
    if (!st || s.step !== 'enigma' || Number(req.body?.statue) !== s.statue) {
      return res.json({ ok: false, sanctuary: publicSanctuary(player) });
    }
    const a = norm(req.body?.answer);
    if (a && st.answers.map(norm).includes(a)) {
      const wordId = `s${st.n}_word`;
      if (!s.clues.includes(wordId)) s.clues.push(wordId); // o pedaço da frase vai pro caderno
      nextStep(s);
      if (st.n >= 2) nudgeRiddleIfBehind(player, Math.min(11, st.n + 4));
      saveDb(db);
      return res.json({ ok: true, correct: true, sanctuary: publicSanctuary(player) });
    }
    s.wrong[st.n] = (s.wrong[st.n] || 0) + 1;
    saveDb(db);
    const near = Object.entries(st.near || {}).find(([k]) => norm(k) === a)?.[1] || null;
    res.json({ ok: true, correct: false, near, wrong: s.wrong[st.n] });
  });

  // A porta lá em cima da escada: só abre com a frase inteira, na ordem certa
  app.post('/api/santuario/door', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'santuario') return res.json({ ok: false });
    const s = normalizeSanctuary(player);
    if (s.step !== 'escada' && s.step !== 'subiu') return res.json({ ok: false, sanctuary: publicSanctuary(player) });
    const a = norm(req.body?.phrase);
    if (a && a === norm(DOOR_PHRASE)) {
      s.step = 'subiu';
      s.doorAt = new Date().toISOString();
      player.stage = 'arquivo';
      if (!player.arquivo || typeof player.arquivo !== 'object') {
        player.arquivo = { unlocked: [1], inspected: [], choice: null, enteredAt: new Date().toISOString() };
      }
      saveDb(db);
      return res.json({ ok: true, correct: true, nextStage: 'arquivo', sanctuary: publicSanctuary(player) });
    }
    s.doorWrong = (s.doorWrong || 0) + 1;
    saveDb(db);
    // quantos pedaços apareceram na frase (sem olhar a ordem)
    const words = STATUES.map((st) => norm(st.word));
    let rest = a; let found = 0;
    for (const w of [...words].sort((x, y) => y.length - x.length)) { if (rest.includes(w)) { found += 1; rest = rest.replace(w, ''); } }
    let near = null;
    if (found === words.length && !rest) near = 'A porta range e não abre. As palavras estão todas aí. A ordem não.';
    else if (found >= 3) near = 'A porta fica quieta. Ainda falta alguém dizer a parte dele.';
    res.json({ ok: true, correct: false, near, wrong: s.doorWrong });
  });
}

// DEV: põe o jogador numa estátua/passo, com tudo que vem antes vencido
export function devSetSanctuary(player, statue, step) {
  const s = normalizeSanctuary(player);
  Object.assign(s, { statue: 1, step: 'g1', won: {}, clues: [], solved: [], attempts: {}, wrong: {}, attitude: {}, met: {} });
  const after = Number(statue) >= 8; // 8 = depois da Junção (escada); 9 = porta lá em cima já aberta
  const target = Math.max(1, Math.min(7, Number(statue) || 1));
  const targetStep = target === 7 ? 'final' : (STEPS.includes(step) ? step : 'g1');
  let guard = 0;
  while ((s.statue < target || (s.statue === target && STEPS.indexOf(s.step) < STEPS.indexOf(targetStep))) && guard++ < 40) {
    const kind = currentKind(s);
    if (kind) { const key = `s${s.statue}_${kind}`; s.won[key] = true; if (CLUES[key]) s.clues.push(key); }
    if (s.step === 'enigma') s.clues.push(`s${s.statue}_word`);
    if (s.step !== 'final') nextStep(s); else break;
  }
  if (after) s.step = Number(statue) >= 9 ? 'subiu' : 'escada';
}

// ============================================================================
// A VOLTA DO JOGADOR: fechou o site e voltou depois. O `log` comenta quanto tempo ficou fora
// e onde tinha parado. Só nas fases em que ele existe pro jogador. Nunca dá dica de enigma.
// ============================================================================
const LOG_STAGES = ['awakened_clicker', 'subsolo_2d', 'cave_2d', 'cave_escaped', 'santuario'];

function localDayKey(date, tz) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}
function dayDiff(a, b, tz) {
  const ka = localDayKey(a, tz); const kb = localDayKey(b, tz);
  return Math.round((Date.parse(kb) - Date.parse(ka)) / 86400000);
}
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
function tempoTxt(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return plural(min, 'minuto', 'minutos');
  if (min < 120) return 'mais de uma hora';
  const h = Math.round(min / 60);
  if (h < 24) return plural(h, 'hora', 'horas');
  const d = Math.round(h / 24);
  if (d < 14) return plural(d, 'dia', 'dias');
  const w = Math.round(d / 7);
  if (d < 60) return plural(w, 'semana', 'semanas');
  return plural(Math.round(d / 30), 'mês', 'meses');
}
const ONDE_JOGO = { 'tênis de bar': 'no tênis de bar', 'esconde-esconde': 'no esconde-esconde', 'naves': 'nas naves', 'pipa voada': 'na pipa voada', 'labirinto': 'no labirinto', 'pega-varetas': 'no pega-varetas', 'bloquinhos': 'nos bloquinhos', 'amarelinha': 'na amarelinha', 'luta': 'na luta', 'bolinha de gude': 'na bolinha de gude', 'garra': 'na garra', 'jogo da velha': 'no jogo da velha' };
const NUM_EXT = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete'];

// onde o jogador tinha parado (frase curta) + um rabicho opcional do lugar
function whereOf(player) {
  const st = player.stage;
  if (st === 'awakened_clicker') {
    if (player.overheated) return { onde: 'com o clicker pegando fogo', tail: ['e o fogo? continua aí. obrigado por perguntar.'] };
    return { onde: 'no clicker', tail: ['as porcarias que faltam continuam aí do lado.'] };
  }
  if (st === 'subsolo_2d') return { onde: 'no porão', tail: ['ainda tem fumaça aqui em cima, caso vc se importe.'] };
  if (st === 'cave_2d') {
    const books = player.caveState?.booksSolved?.length || 0;
    return { onde: books ? `na mina, com ${plural(books, 'livro resolvido', 'livros resolvidos')}` : 'na mina', tail: ['a lanterna ficou ligada esse tempo todo, gênio.', 'a mina continua escura do mesmo jeito.'] };
  }
  if (st === 'cave_escaped') return { onde: 'na saída da mina', tail: [] };
  if (st === 'santuario') {
    const s = normalizeSanctuary(player);
    if (s.step === 'final') return { onde: 'no meio das estátuas', tail: ['elas continuam viradas pro meio. esperando.'] };
    if (s.step === 'escada') return { onde: 'naquela escada', tail: [] };
    if (s.step === 'subiu') return { onde: 'lá em cima', tail: [] };
    const sta = statueOf(s.statue);
    const kind = currentKind(s);
    if (s.step === 'enigma') {
      return { onde: `na placa da estátua ${sta.roman}`, tail: ['a placa continua no mesmo lugar. pesquisou alguma coisa ou só dormiu?', 'a estátua não piscou desde que vc saiu. elas não piscam.'] };
    }
    const TAILS = {
      tenis: 'a bolinha ainda tá parada no meio da mesa.',
      esconde: 'as crianças ainda tão escondidas, sabia? uma tá rindo até agora.',
      naves: 'as navinhas ficaram paradas no céu te esperando. que fofo. que ódio.',
      pipa: 'a pipa tá enroscada no fio desde que vc saiu.',
      labirinto: 'os fantasmas continuam rodando o labirinto. eles não cansam. eu canso.',
      varetas: 'ninguém mexeu nas varetas. eu juro. tá, eu nem tenho mão.',
      blocos: 'as peças ficaram paradas no ar. igual vc.',
      amarelinha: 'a pedrinha tá na casa onde vc largou.',
      luta: 'o dono do fliperama ainda tá na guarda, esperando o segundo round.',
      gude: 'as bolinhas continuam tremendo. sozinhas. não me pergunta.',
      garra: 'as pelúcias ainda tão olhando pra cima.',
      velha: 'o moleque do jogo da velha disse que vc fugiu. eu concordei.',
    };
    const game = kind === 'arcade' ? sta.arcade : sta.kids;
    const gameName = kind === 'arcade' ? sta.arcadeName : sta.kidsName;
    return { onde: `${ONDE_JOGO[gameName] || `no ${gameName}`} da estátua ${sta.roman}`, tail: [TAILS[game]].filter(Boolean) };
  }
  return { onde: 'aqui', tail: [] };
}

const RETURN_VISIT = {
  rapido: [
    'ué. voltou. vc tava {onde} faz {tempo}. nem deu tempo de eu sentir falta. não que eu fosse sentir.',
    'foi no banheiro e voltou? beleza. tava {onde}.',
    '{tempo}. nem esfriou a cadeira. continua {onde}.',
  ],
  horas: [
    '{tempo} fora. foi almoçar? vc largou tudo {onde}.',
    'sumiu {tempo} e volta como se nada. vc tava {onde}, lembra?',
    'olha quem lembrou de mim. {tempo} depois. vc parou {onde}.',
  ],
  mesmo_dia: [
    '{tempo} fora. tava dormindo? eu não durmo. obrigado por lembrar.',
    'achei que tinha cansado. vc parou {onde} faz {tempo}.',
    'voltou. {tempo} depois. eu fiquei aqui o tempo todo, caso vc queira saber. não quer, né.',
  ],
  ontem: [
    'ontem vc largou tudo {onde} e foi embora sem tchau. educação mandou lembranças.',
    'voltou. ontem vc tava {onde}. dormiu bem? eu não. eu não durmo.',
    'bom dia pra quem sumiu ontem {onde}.',
  ],
  dias: [
    '{dias} dias. {DIAS}. achei que tinha desistido. quase comemorei.',
    'faz {dias} dias que vc sumiu. tava {onde}. a poeira aqui já tinha baixado.',
    '{dias} dias, mano. eu já tava fazendo planos pro silêncio.',
  ],
  semanas: [
    '{tempo}, mano. vc parou {onde} e sumiu. eu já tava me acostumando com o silêncio.',
    'olha só. {tempo} depois. ainda lembra o que tava fazendo {onde}? eu lembro.',
  ],
  mes: [
    '...eu já tava acostumando com o silêncio. vc parou {onde} faz {tempo}.',
    '{tempo}. sério. tem gente que volta de viagem mais rápido.',
  ],
};

// Devolve a fala (array de frases) ou null. `prevSeenAt` = último sinal de vida antes desta visita.
export function pickReturnVisit(player, prevSeenAt, tz, now = new Date()) {
  if (!LOG_STAGES.includes(player.stage) || !prevSeenAt) return null;
  const prev = new Date(prevSeenAt);
  const away = now - prev;
  if (!(away >= 2 * 60000)) return null; // F5 / voltou na hora: fica quieto
  const dd = dayDiff(prev, now, tz);
  let bucket;
  if (dd >= 30 || away >= 30 * 86400000) bucket = 'mes';
  else if (dd >= 7) bucket = 'semanas';
  else if (dd >= 2) bucket = 'dias';
  else if (dd === 1) bucket = 'ontem';
  else if (away < 30 * 60000) bucket = 'rapido';
  else if (away < 3 * 3600000) bucket = 'horas';
  else bucket = 'mesmo_dia';
  // depois da Junção ele não tem mais piada pra isso
  if (player.stage === 'santuario' && ['escada', 'subiu'].includes(normalizeSanctuary(player).step)) {
    const quiet = { rapido: null, horas: ['...voltou.'], mesmo_dia: ['...voltou.'], ontem: ['vc voltou.'], dias: ['vc voltou.', 'achei que não ia.'], semanas: ['...', 'achei que não ia voltar.'], mes: ['...', 'achei que não ia voltar.', 'a escada tá no mesmo lugar.'] };
    return quiet[bucket];
  }
  const list = RETURN_VISIT[bucket];
  if (!player.returnVisit || typeof player.returnVisit !== 'object') player.returnVisit = {};
  const last = player.returnVisit[bucket];
  let idx = Math.floor(Math.random() * list.length);
  if (list.length > 1 && idx === last) idx = (idx + 1) % list.length;
  player.returnVisit[bucket] = idx;
  const { onde, tail } = whereOf(player);
  const dias = Math.max(2, dd);
  const line = list[idx]
    .replace('{onde}', onde)
    .replace('{tempo}', tempoTxt(away))
    .replace('{dias}', String(dias))
    .replace('{DIAS}', (NUM_EXT[dias] || String(dias)).toUpperCase());
  const out = [line];
  // depois de um tempinho fora, um comentário do lugar onde ele parou (nunca dica)
  if (bucket !== 'rapido' && tail.length) out.push(tail[Math.floor(Math.random() * tail.length)]);
  return out;
}
