// ============================================================================
// O SANTUÁRIO (ato depois da Caverna dos Contos) + A VOLTA DO JOGADOR (jogo inteiro)
// Plano completo: docs/ATO_SANTUARIO_PLANO.md
//
// 6 estátuas em ordem fixa (a mesma pessoa aos 6, 9, 12, 15, 18 e 25 anos). Cada uma tem
// 2 jogos (fliperama + brincadeira, na ordem de `order`) que PRECISAM ser vencidos, e um enigma
// estilo Don't Believe His Lies. Pistas, placas e respostas moram só aqui: o cliente recebe a
// pista quando ganha o jogo e a placa quando chega na estátua (zero spoiler no bundle).
// ============================================================================

export const STATUES = [
  {
    n: 1, age: 6, name: 'o Recado', roman: 'I',
    arcade: 'tenis', kids: 'esconde', order: ['arcade', 'kids'],
    arcadeName: 'tênis de bar', kidsName: 'esconde-esconde',
    plaque: 'Uma máquina de bar copiou o tênis de uma caixa que ligava na TV. O homem da caixa, anos depois, ensinou as crianças a repetir cores no escuro. Em que ano ele escreveu, esperando um ônibus, as quatro páginas que começaram tudo?',
    answers: ['1966'],
    near: {
      1972: 'A estátua balança a cabeça devagar. "Esse é o ano da caixa na loja. Eu perguntei das páginas."',
      1978: 'A estátua aponta pras crianças. "Esse é o ano das luzinhas. As páginas vieram muito antes."',
      1922: 'A estátua quase sorri. "Esse é o ano em que ele nasceu. Ainda faltava ele crescer e esperar o ônibus."',
    },
  },
  {
    n: 2, age: 9, name: 'a Tempestade', roman: 'II',
    arcade: 'naves', kids: 'pipa', order: ['arcade', 'kids'],
    arcadeName: 'naves', kidsName: 'pipa voada',
    plaque: 'Uma centena sumiu dentro das máquinas de um país. Outra centena carrega no rosto quem roubou o raio com uma chave. Desde quando ele mora nela?',
    answers: ['1914'],
    near: {
      100: 'A estátua abre a mão vazia. "A centena você já achou. Eu perguntei desde quando."',
      1752: 'O céu da estátua troveja baixinho. "Esse é o ano da chave na linha. Eu perguntei da nota."',
      1928: 'A estátua olha a própria mão. "Nessa ela já morava fazia tempo. Volta mais um pouco."',
    },
  },
  {
    n: 3, age: 12, name: 'a Conta', roman: 'III',
    arcade: 'labirinto', kids: 'varetas', order: ['arcade', 'kids'],
    arcadeName: 'labirinto', kidsName: 'pega-varetas',
    plaque: 'A máquina enlouqueceu porque só sabia contar com dois dedos. Quem ensinou o Ocidente a contar assim aprendeu com varetas de um livro chinês. Some o ano em que ele contou isso ao mundo com o que as varetas da mesa dizem na conta dele.',
    // hexagrama da mesa (de baixo pra cima, inteira = 1): 1 1 0 1 0 0 → lido de baixo pra cima "110100" = 52 → 1703 + 52
    answers: ['1755'],
    near: {
      1703: 'A estátua conta nos dedos, devagar. "O ano tá certo. Faltou somar a mesa."',
      256: 'A estátua aponta pro fliperama. "Esse é o número em que a máquina se perdeu. Não é a conta."',
      1714: 'A estátua vira as varetas de cabeça pra baixo. "Você leu do lado errado."',
      1679: 'A estátua sacode a cabeça. "Esse é o ano em que ele pensou. Eu perguntei quando ele contou pro mundo."',
    },
  },
  {
    n: 4, age: 15, name: 'o Irmão', roman: 'IV',
    arcade: 'blocos', kids: 'amarelinha', order: ['arcade', 'kids'],
    arcadeName: 'bloquinhos', kidsName: 'amarelinha',
    plaque: 'Os blocos caíram no ano do Grande Irmão. Mas quem inventou esse ano pulou casas como na amarelinha: escreveu o fim antes do começo.',
    answers: ['1948'],
    near: {
      1984: 'A estátua aponta pra amarelinha. "Esse é o ano que caiu. Pula as casas."',
      1963: 'A estátua segura a pedrinha. "Esse é o ano do livro que se pula. Eu perguntei do outro."',
      1949: 'A estátua quase concorda. "Esse é o ano em que o livro saiu. O ano escondido no título é outro."',
      1489: 'A estátua chuta a pedrinha. "Você leu as casas pelo número. O giz não manda ler assim."',
      4189: 'A estátua cruza os braços. "Essa é a ordem em que você jogou as pedras. O giz manda outra."',
    },
  },
  {
    n: 5, age: 18, name: 'o Tremor', roman: 'V',
    arcade: 'luta', kids: 'gude', order: ['arcade', 'kids'],
    arcadeName: 'luta', kidsName: 'bolinha de gude',
    plaque: 'As bolinhas tremem sem ninguém encostar. O lutador sabe o nome de quem viu primeiro, num grão de pólen. Quando?',
    answers: ['1827'],
    near: {
      1905: 'A estátua fecha o punho. "Esse é o ano de quem explicou. Eu perguntei de quem viu."',
      1828: 'A estátua inclina a cabeça. "Esse é o ano em que ele escreveu. Ele viu antes."',
      1991: 'A estátua olha pro fliperama. "Esse é o ano dos golpes. Eu perguntei do pólen."',
    },
  },
  {
    n: 6, age: 25, name: 'o Espelho', roman: 'VI',
    arcade: 'garra', kids: 'velha', order: ['kids', 'arcade'],
    arcadeName: 'garra', kidsName: 'jogo da velha',
    plaque: 'Um cérebro gigante que nunca perdia no jogo da velha e um homem que perguntou se uma máquina pode fingir ser gente nasceram no mesmo ano.',
    answers: ['1950'],
    near: {
      1952: 'A estátua desenha um # no ar. "Esse foi o primeiro numa tela. O cérebro gigante veio antes."',
      1936: 'A estátua cruza os braços. "Esse é o ano da máquina de papel dele. A pergunta veio depois."',
      1954: 'A estátua fica em silêncio um tempo. "Esse é o ano em que ele foi embora. Eu perguntei quando ele perguntou."',
    },
  },
];

// Pistas que cada jogo entrega quando é vencido (o caderno mostra; `tones` = sons pra tocar de novo)
export const CLUES = {
  s1_arcade: {
    title: 'A máquina que quebrou',
    text: 'Dentro do fliperama morto, uma caixa de leite entupida de fichas. Colado nela, um bilhete do técnico: "a máquina quebrou de tanto dar certo. e o tênis nem era nosso: a gente viu numa caixa que ligava na TV."',
  },
  s1_kids: {
    title: 'Quem correu primeiro',
    text: 'Enquanto você contava de olhos fechados, quatro crianças correram, cada uma fazendo um som. Achadas, vestiam: verde, vermelho, amarelo e azul. A menorzinha disse: "é igual o brinquedo das luzinhas, tem que repetir na ordem."',
    tones: ['verde', 'vermelho', 'amarelo', 'azul'],
  },
  s2_arcade: {
    title: 'A última formação',
    text: 'Parada no céu, a última formação ficou assim: ● ● ○ ○ ● ○ ○. Cada nave que caiu soltou uma moedinha com um sol nascente.',
  },
  s2_kids: {
    title: 'A pipa da tempestade',
    text: 'Amarrada na linha da pipa: uma chave de metal. Preso na rabiola, um pedaço de página de almanaque, rasgado, molhado de chuva.',
  },
  s3_arcade: {
    title: 'A fase que a máquina não sabe contar',
    text: 'Na fase em que a máquina se perdeu, a metade da direita virou lixo. No meio do lixo, uns símbolos que não são da máquina: ☰ ☷ ☲ ☵.',
  },
  s3_kids: {
    title: 'O que sobrou na mesa',
    text: 'As varetas que sobraram na mesa, de baixo pra cima:\n1. ━━━━━\n2. ━━━━━\n3. ━━ ━━\n4. ━━━━━\n5. ━━ ━━\n6. ━━ ━━',
  },
  s4_arcade: {
    title: 'As linhas fechadas',
    text: 'Cada linha que fechou deixou uma letra que não é daqui: Академия наук · Москва · 06.06.1984',
  },
  s4_kids: {
    title: 'A amarelinha esquisita',
    text: 'As casas de giz, de baixo até o céu: 73, 1, 2, 116, 3, 84, 4, 71, 5, 81. As pedrinhas ficaram assim: na casa 4, um 4; na casa 1, um 1; na casa 5, um 8; na casa 116, um 9.',
  },
  s5_arcade: {
    title: 'Os golpes do dono do fliperama',
    text: 'Os cinco golpes especiais dele, cada um com os dois braços em uma posição: (↓ ←) (← →) (← ↖) (↗ →) (↙ ↘).',
  },
  s5_kids: {
    title: 'As bolinhas que não param',
    text: 'Depois que tudo para, as bolinhas continuam tremendo, sozinhas. Dentro da olho-de-gato, um grãozinho amarelo de pólen.',
  },
  s6_kids: {
    title: 'O Cérebro',
    text: 'O menino do jogo da velha disse que se chama "o Cérebro" e que já ganhou de todo mundo numa exposição em Toronto. Os lances dele, sempre os mesmos: ↖ → ↓ ← ↘.',
  },
  s6_arcade: {
    title: 'O menu escondido da garra',
    text: 'MENU DE SERVIÇO · MODO IMITAÇÃO: LIGADO — a máquina finge que você pode ganhar.',
  },
};

const STEPS = ['g1', 'g2', 'enigma'];

export function normalizeSanctuary(player) {
  const s = player.sanctuary && typeof player.sanctuary === 'object' ? player.sanctuary : {};
  if (!Number.isInteger(s.statue) || s.statue < 1 || s.statue > 7) s.statue = 1;
  if (!STEPS.includes(s.step) && s.step !== 'final' && s.step !== 'escada') s.step = 'g1';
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
      plaque: st.n < s.statue || (st.n === s.statue && (s.step === 'enigma' || s.step === 'final' || s.step === 'escada')) ? st.plaque : null,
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

const digits = (v) => String(v ?? '').replace(/\D/g, '');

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
    const a = digits(req.body?.answer);
    if (st.answers.includes(a)) {
      nextStep(s);
      saveDb(db);
      return res.json({ ok: true, correct: true, sanctuary: publicSanctuary(player) });
    }
    s.wrong[st.n] = (s.wrong[st.n] || 0) + 1;
    saveDb(db);
    const near = st.near[a] || null;
    res.json({ ok: true, correct: false, near, wrong: s.wrong[st.n] });
  });
}

// DEV: põe o jogador numa estátua/passo, com tudo que vem antes vencido
export function devSetSanctuary(player, statue, step) {
  const s = normalizeSanctuary(player);
  Object.assign(s, { statue: 1, step: 'g1', won: {}, clues: [], solved: [], attempts: {}, wrong: {}, attitude: {}, met: {} });
  const after = Number(statue) >= 8; // 8 = depois da Junção (escada)
  const target = Math.max(1, Math.min(7, Number(statue) || 1));
  const targetStep = target === 7 ? 'final' : (STEPS.includes(step) ? step : 'g1');
  let guard = 0;
  while ((s.statue < target || (s.statue === target && STEPS.indexOf(s.step) < STEPS.indexOf(targetStep))) && guard++ < 40) {
    const kind = currentKind(s);
    if (kind) { const key = `s${s.statue}_${kind}`; s.won[key] = true; if (CLUES[key]) s.clues.push(key); }
    if (s.step !== 'final') nextStep(s); else break;
  }
  if (after) s.step = 'escada';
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
    if (s.step === 'escada') return { onde: 'em cima daquela escada', tail: [] };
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
  if (player.stage === 'santuario' && normalizeSanctuary(player).step === 'escada') {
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
