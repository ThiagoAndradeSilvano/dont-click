// ============================================================================
// O ARQUIVO — Ato Final (depois da Porta Branca no topo da escada do Santuário)
// Sala branca climatizada a 23°C no subsolo da casa do Dr. Lúcio O. G. (login: l.o.g.).
// Todas as trancas e os textos das gavetas moram exclusivamente aqui no servidor
// (zero spoiler no bundle antes de destrancar cada gaveta).
// ============================================================================

const norm = (v) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const DRAWER_DATA = {
  1: {
    n: 1,
    roman: 'I',
    tag: 'A CABANA',
    lockType: 'none',
    doc: {
      code: 'INVENTÁRIO DOMÉSTICO // SUBSOLO CLIMATIZADO (23,0 °C)',
      title: 'Planta da Sala Branca & Gravador da Cabaninha',
      imageUrl: '/arquivo/gaveta1_placa_sofia.webp',
      audioPlayer: {
        label: '▶ Fita K7 da Cabaninha — Sofia (00:23)',
        urls: ['/voices/sofia_cabaninha.mp3'],
      },
      paragraphs: [
        'Unidade residencial térrea + subsolo isolado termicamente a 23,0 °C constantes para refrigeração do rack experimental.',
        'Conteúdo recolhido na caixa de papelão ao pé da escada: dois lençóis de elástico, prendedores de madeira, seis livros gastos na lombada, um mini-gravador K7 e uma lanterna amarela sem pilha.',
        'Colada na tampa com fita crepe velha, uma cartolina escrita com giz de cera: "NÃO CLIQUE — CAVERNA DOS CONTOS (SÓ PAPAI E SOFIA)".',
        'Preso por um clipe enferrujado na borda da pasta, um canhoto rasgado de auditório com o endereço interno: /apresentacao',
      ],
      logReaction: [
        '...por que tem tralha de sala de estar guardada dentro do meu rack?',
        'fecha essa gaveta, mano. não tem nada pra ver aí.',
      ],
    },
  },
  2: {
    n: 2,
    roman: 'II',
    tag: 'O CORPO',
    lockType: 'digits2',
    prompt: [
      'Esta sala inteira respira em 23 para a máquina não esquentar.',
      'Do lado de fora da porta, em quantos graus batia um peito vivo?',
    ],
    answers: ['37', '37c', '37graus'],
    near: {
      23: 'Isso é o frio da máquina. Gente viva não tem 23.',
      99: 'Isso foi o incêndio que você provocou lá em cima.',
      36: 'Quase. Arredonda pro calor inteiro.',
      '365': 'Sem vírgula. Só os dois dígitos inteiros.',
    },
    doc: {
      code: 'REGISTRO DE EXECUÇÃO #01 // 13.09.2007 — 23h47',
      title: 'Termo de Autoteste Não Autorizado',
      paragraphs: [
        'PROJETO: Mapeamento e Preservação Cortical Completa (protótipo de bancada — sem validação clínica).',
        'COBAIA REGISTRADA: [riscado à caneta preta] EU MESMO.',
        'PARÂMETRO: Isolamento forçado do hipocampo afetivo e supressão de memória episódica recente.',
        'NOTA DE PRÓPRIO PUNHO: "Construí esta máquina inteira para ninguém precisar se despedir. Cheguei um dia atrasado. Não quero eternidade nenhuma se eu tiver que lembrar delas amanhã de manhã."',
      ],
      logReaction: [
        '...essa letra é minha.',
        'espera. como assim cobaia "eu mesmo"? eu sou o operador dessa merda, eu não entrei em máquina nenhuma...',
      ],
    },
  },
  3: {
    n: 3,
    roman: 'III',
    tag: 'A ESTRADA',
    lockType: 'time4',
    prompt: [
      'No auditório cheio, a apresentação parou no meio de uma frase.',
      'A que horas o microfone ficou mudo?',
    ],
    hintSub: '(canhoto da Gaveta I: /apresentacao)',
    answers: ['2042'],
    near: {
      1930: 'Nessa hora os portões abriram. Ele ainda ensaiava o começo.',
      1854: 'Nessa hora ela deixou recado na caixa postal. Ele já estava no palco.',
      2347: 'Nessa hora ele já tinha descido pra cá sozinho.',
      1309: 'Esse é o dia. O mostrador de quatro dígitos pede a hora exata (HH:MM).',
    },
    doc: {
      code: 'BOLETIM RODOVIÁRIO // 13 DE SETEMBRO DE 2007 — CHUVA FINA',
      title: 'Recorte Dobrado — Trevo Sul, km 14',
      imageUrl: '/arquivo/gaveta3_recorte_jornal.webp',
      voiceUrl: '/voices/lucio_gaveta3_quebra.mp3',
      voiceSteps: [
        { pause: 1100 },
        { text: 'Não... fecha isso... pelo amor de Deus, fecha essa gaveta! ', durationMs: 4900 },
        { pause: 2400 },
        { text: 'Tava chovendo tanto naquela noite... e tinha gente batendo palma pra mim, cara. ', durationMs: 5000 },
        { text: 'Eu tava sorrindo num palco, falando em vencer a morte, enquanto o carro delas... ', durationMs: 5000 },
        { pause: 1300 },
        { text: 'Quando eu abri a porta de casa, o sapatinho da Sofia ainda tava virado no tapete... e o forno ainda tava morno do bolo da Helena. ', durationMs: 7400 },
        { pause: 1100 },
        { text: 'Eu não aguentei ficar vivo dentro daquela casa silenciosa... me perdoa, meu amor... me perdoa...', durationMs: 6500 },
      ],
      paragraphs: [
        'Colisão na rodovia sob pista molhada, a catorze quilômetros do Auditório Central, interrompeu o tráfego às 20h15 da noite de quinta-feira (13/09).',
        'O veículo de passeio seguia no sentido da apresentação aberta de neurociência. Não houve sobreviventes entre as duas ocupantes: Helena M. G. (34) e a filha, Sofia M. G. (7).',
        'Pertences recolhidos no banco traseiro e entregues à família às 22h10: uma bolsa tiracolo, um pote com maçã cortada sem casca e uma lanterna plástica amarela que permanecia acesa.',
      ],
      logReaction: null,
    },
  },
  4: {
    n: 4,
    roman: 'IV',
    tag: 'AS DUAS',
    lockType: 'cipher4',
    prompt: [
      'Bilhete dobrado com cheiro antigo de café e bolo, cifrado letra por letra.',
      'Chave de quatro letras: a única palavra que ele gritou ser este lugar quando acordou.',
    ],
    cipherPreview: 'Núcio, feixei dolo no horno... [cifra Vigenère trancada — digite a chave de 4 letras]',
    answers: ['casa', 'acasa', 'minhacasa'],
    near: {
      amor: 'Quase. Onde esse bilhete ficou esperando por ele?',
      bolo: 'Isso ficou no forno desligado. Onde ficava o forno?',
      sala: 'Mais inteiro que um cômodo só. O que ele berrou na tela de erro?',
      lena: 'Quatro letras também... mas a chave é o lugar onde vocês três moravam.',
    },
    doc: {
      code: 'FOLHA DE CADERNO & CAIXA POSTAL // 13/09, 18h20 – 18h54',
      title: 'O Último Bilhete & A Ligação na Chuva',
      imageUrl: '/arquivo/gaveta4_bilhete_helena.webp',
      audioPlayer: {
        label: '▶ Caixa Postal (18h54) — Helena & Sofia no carro',
        urls: ['/voices/helena_audio_url.mp3', '/voices/sofia_carro_recado.mp3'],
      },
      paragraphs: [
        '"Lúcio, deixei bolo de cenoura no forno desligado pra quando a gente voltar. A Sofia enfiou a lanterna amarela na mochila porque cismou que hoje, depois da sua apresentação, vai ter a maior Caverna dos Contos do mundo lá na sala."',
        '"Lembra quando a gente dividia café frio naquela quitinete e ninguém acreditava em você? Eu já acreditava. Tenho tanto orgulho do homem que você é. Já já tô aí na primeira fila pra te olhar nos olhos. Te amo — Helena."',
        '[embaixo, em canetinha azul torta:] "PAPAI!! GUARDEI MAÇÃ PICADINHA PRA VOCÊ!! PROMETE DE DEDINHO NÃO APAGAR A LUZ LÁ EM CIMA!! TE AMO DO TAMANHO DO CÉU — SOFIA"',
      ],
      logReaction: [
        '...o bolo ainda tava em cima do fogão quando eu cheguei do auditório.',
        'eu nem comi. eu só desci a escada correndo e liguei a máquina.',
      ],
    },
  },
  5: {
    n: 5,
    roman: 'V',
    tag: 'O NOME',
    lockType: 'name5',
    prompt: [
      'Cinco letras raspadas do crachá.',
      'As três iniciais dele ficaram presas no canto vermelho da sua tela desde o começo.',
    ],
    answers: ['lucio', 'drlucio', 'lucioog'],
    near: {
      log: 'Isso é só o login do terminal: l.o.g. Falta o nome que a Helena chamava.',
      sofia: 'Cinco letras também... mas esse era o nome de quem pedia mais uma história.',
    },
    doc: {
      code: 'CREDENCIAL DE EXPOSITOR // TERMINAL PESSOAL: [l.o.g.]',
      title: 'Dr. Lúcio O. G.',
      imageUrl: '/arquivo/gaveta5_cracha_lucio.webp',
      paragraphs: [
        'Um espelho pequeno de bolso e um crachá branco com cordão gasto.',
        'Na foto 3×4 desbotada, um homem cansado de jaleco branco — o mesmo corte exato da figura de pedra que se ergueu no centro do Santuário.',
        'Impresso abaixo do retrato: DR. LÚCIO O. G. · Credencial de Sistema: [ l.o.g. ]',
        'No canto da mesa ao lado do arquivo, o porta-retrato virado para baixo destrava com um clique seco.',
      ],
      logReaction: [
        '...l.o.g.',
        'Lúcio.',
        'sou eu. o tempo inteiro era só eu aqui dentro.',
      ],
    },
  },
};

export function normalizeArquivo(player) {
  const a = player.arquivo && typeof player.arquivo === 'object' ? player.arquivo : {};
  if (!Array.isArray(a.unlocked)) a.unlocked = [1];
  if (!a.unlocked.includes(1)) a.unlocked.unshift(1);
  if (!Array.isArray(a.inspected)) a.inspected = [];
  if (!a.wrong || typeof a.wrong !== 'object') a.wrong = {};
  if (!a.choice) a.choice = null;
  if (!a.photoTurned) a.photoTurned = false;
  player.arquivo = a;
  return a;
}

export function publicArquivo(player) {
  const a = normalizeArquivo(player);
  const allUnlocked = [1, 2, 3, 4, 5].every((n) => a.unlocked.includes(n));
  return {
    unlocked: a.unlocked,
    inspected: a.inspected,
    allUnlocked,
    identityRevealed: a.unlocked.includes(5),
    photoTurned: Boolean(a.photoTurned),
    choice: a.choice,
    drawers: [1, 2, 3, 4, 5].map((n) => {
      const d = DRAWER_DATA[n];
      const isOpen = a.unlocked.includes(n);
      return {
        n: d.n,
        roman: d.roman,
        tag: d.tag,
        unlocked: isOpen,
        inspected: a.inspected.includes(n),
        lockType: d.lockType,
        prompt: d.prompt || [],
        hintSub: d.hintSub || null,
        cipherPreview: !isOpen && d.cipherPreview ? d.cipherPreview : null,
        doc: isOpen ? d.doc : null,
      };
    }),
  };
}

export function devSetArquivo(player, mode = 'start') {
  player.stage = 'arquivo';
  const a = normalizeArquivo(player);
  a.choice = null;
  a.photoTurned = false;
  if (mode === 'all_open') {
    a.unlocked = [1, 2, 3, 4, 5];
    a.inspected = [1, 2, 3, 4, 5];
  } else if (mode === 'choice') {
    a.unlocked = [1, 2, 3, 4, 5];
    a.inspected = [1, 2, 3, 4, 5];
    a.photoTurned = true;
  } else if (/^d[2-5]$/.test(mode)) {
    const target = Number(mode[1]);
    a.unlocked = Array.from({ length: target - 1 }, (_, i) => i + 1);
    a.inspected = [...a.unlocked];
  } else {
    a.unlocked = [1];
    a.inspected = [];
  }
}

export function registerArquivoRoutes(app, { resolvePlayer, saveDb }) {
  app.post('/api/arquivo/state', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'arquivo' && player.stage !== 'arquivo_done') {
      return res.json({ ok: false });
    }
    saveDb(db);
    return res.json({ ok: true, arquivo: publicArquivo(player) });
  });

  app.post('/api/arquivo/inspect', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'arquivo') return res.json({ ok: false });
    const a = normalizeArquivo(player);
    const n = Number(req.body?.drawer);
    if (!a.unlocked.includes(n)) return res.json({ ok: false, arquivo: publicArquivo(player) });
    const firstInspect = !a.inspected.includes(n);
    if (firstInspect) a.inspected.push(n);
    saveDb(db);
    return res.json({
      ok: true,
      firstInspect,
      doc: DRAWER_DATA[n]?.doc || null,
      arquivo: publicArquivo(player),
    });
  });

  app.post('/api/arquivo/unlock', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'arquivo') return res.json({ ok: false });
    const a = normalizeArquivo(player);
    const n = Number(req.body?.drawer);
    const d = DRAWER_DATA[n];
    if (!d) return res.json({ ok: false });
    if (a.unlocked.includes(n)) {
      return res.json({ ok: true, correct: true, doc: d.doc, arquivo: publicArquivo(player) });
    }
    // Exige abrir na ordem 1 -> 2 -> 3 -> 4 -> 5 para a revelação emocional funcionar em camadas
    if (n > 1 && !a.unlocked.includes(n - 1)) {
      return res.json({
        ok: true,
        correct: false,
        near: `A trava mecânica de cima (${DRAWER_DATA[n - 1].roman}) ainda prende esta gaveta.`,
      });
    }

    const attempt = norm(req.body?.answer);
    if (attempt && (d.answers || []).map(norm).includes(attempt)) {
      a.unlocked.push(n);
      if (!a.inspected.includes(n)) a.inspected.push(n);
      saveDb(db);
      return res.json({
        ok: true,
        correct: true,
        doc: d.doc,
        arquivo: publicArquivo(player),
      });
    }

    a.wrong[n] = (a.wrong[n] || 0) + 1;
    saveDb(db);
    const near = Object.entries(d.near || {}).find(([k]) => norm(k) === attempt)?.[1] || null;
    return res.json({
      ok: true,
      correct: false,
      near: near || 'A tranca metálica não cedeu.',
      wrong: a.wrong[n],
    });
  });

  app.post('/api/arquivo/turn-photo', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'arquivo') return res.json({ ok: false });
    const a = normalizeArquivo(player);
    if (![1, 2, 3, 4, 5].every((n) => a.unlocked.includes(n))) {
      return res.json({ ok: false, error: 'Ainda há gavetas trancadas.' });
    }
    a.photoTurned = true;
    saveDb(db);
    return res.json({ ok: true, arquivo: publicArquivo(player) });
  });

  app.post('/api/arquivo/choose', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (player.stage !== 'arquivo' && player.stage !== 'arquivo_done') {
      return res.json({ ok: false });
    }
    const a = normalizeArquivo(player);
    const choice = String(req.body?.choice || '');
    if (!['forget', 'rest', 'dont_click'].includes(choice)) {
      return res.status(400).json({ ok: false });
    }
    a.choice = choice;
    a.chosenAt = new Date().toISOString();
    player.stage = 'arquivo_done';
    saveDb(db);
    return res.json({ ok: true, choice, arquivo: publicArquivo(player) });
  });
}
