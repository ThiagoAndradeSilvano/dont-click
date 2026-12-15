// ============================================================================
// SISTEMA CENTRAL DE DICAS EM 3 NÍVEIS (estilo There Is No Game + DNBHL)
// - 100% no servidor: zero dicas no bundle do cliente (inspecionar F12 não entrega nada).
// - Cada enigma tem 3 níveis progressivos (1: sutil -> 2: direção -> 3: passo final sem colar a senha crua).
// - Salva o nível já aberto por jogador em `player.hintsUsed[target]` para não perder ao fechar modal.
// ============================================================================

const HINTS_DB = {
  // --- SUBSOLO 2D ---
  subsolo: {
    title: 'Terminal do Subsolo',
    hints: [
      'O vidro escuro na parte de cima do terminal só revela o que está escrito quando fica embaçado por vapor quente.',
      'Gire a válvula vermelha à esquerda até a água chegar ao ralo quente abaixo do terminal. E repare na lâmpada do teto: ela não pisca à toa — são três algarismos em Código Morse.',
      'Quem morreu cercado de pombos num quarto do Hotel New Yorker foi Nikola Tesla (quarto 3327). A lâmpada pisca 7 (--...), 4 (....-) e 2 (..---). Subtraia o número da lâmpada do número do quarto.',
    ],
  },

  // --- CADEADO DA CAVERNA ---
  cave_padlock: {
    title: 'Cadeado de 3 Dígitos',
    hints: [
      'Não precisa chutar combinações: os três dígitos estão espalhados em três folhas de papel pelos túneis da mina.',
      'Abra a mochila da caverna e clique nas Notas 1, 2 e 3 coletadas no 1º e no 3º andar para inspecionar os símbolos desenhados.',
      'Em cada nota, cada traço horizontal vale 5 e cada ponto vale 1. Some o valor de cada nota e coloque na ordem (Nota 1 → Nota 2 → Nota 3).',
    ],
  },

  // --- OS 6 LIVROS DA CAVERNA ---
  book_1: {
    title: 'Fronteira da Burocracia — Última Página',
    hints: [
      'As duas pistas registradas na página esquerda escondem duas palavras em inglês que, juntas, formam o nome de um famoso jogo de fronteira.',
      'Traduza o trecho em árabe (significa "letras do alfabeto"), traduza o Código Morse do Raio-X (.--. .- .--. . .-.) e volte 3 letras no alfabeto para cada letra de SOHDVH (S→P, O→L...).',
      'Com o nome do jogo em mãos (Papers, Please), pesquise a frase exata "Destructoid\'s Best of" "PC Exclusive" para descobrir o ano de 4 dígitos daquele prêmio.',
    ],
  },
  book_2: {
    title: 'A Princesa de Papelão — Última Página',
    hints: [
      'A conta soma dois valores: o código hexadecimal da coleira (0x2F) convertido para decimal + o ano escondido no arquivo negativo_torre_02.png.',
      'Baixe negativo_torre_02.png na página esquerda e aumente o brilho/exposição ao máximo em qualquer editor de imagem para enxergar o texto gravado quase no preto puro.',
      'O negativo descreve o primeiro filme "O Diário da Princesa" ("The Princess Diaries"). Pegue o ano de lançamento desse primeiro filme e some com 47 (valor decimal de 0x2F).',
    ],
  },
  book_3: {
    title: 'Hotel Serra Gelada — Última Página',
    hints: [
      'Cinza caindo no lugar de neve, um rádio chiando estática antes da sirene e um pai procurando uma garotinha.',
      'Pesquise a fala em inglês "Have you seen a little girl?" para identificar o clássico jogo de terror de PlayStation 1 ao qual a página se refere.',
      'Os parênteses ( ____ ) pedem apenas os 4 dígitos do ano em que esse primeiro jogo foi lançado.',
    ],
  },
  book_4: {
    title: 'O Aposentado — Última Página',
    hints: [
      'O conto parodia um famoso assassino de terno preto do cinema que volta da aposentadoria por causa de um carro roubado e de um cachorro.',
      'Não procure a história do personagem fictício: olhe para a pessoa real que veste esse terno em Hollywood.',
      'Abra a biografia de Keanu Reeves e veja o nome da cidade (bem longe de Hollywood, no Oriente Médio) onde ele nasceu.',
    ],
  },
  book_5: {
    title: 'TOCA...! — Última Página',
    hints: [
      'Pense na palavra que define as criaturas que cercaram o bar do lado de fora a noite inteira — mas agora fora da ficção.',
      'Na história do Brasil, existiu um grande líder real conhecido por esse mesmo nome que marcou a luta por liberdade.',
      'Digite o nome histórico completo pelo qual ele é lembrado (três palavras, incluindo o quilombo que liderou).',
    ],
  },
  book_6: {
    title: 'Tá Chegando? — Última Página',
    hints: [
      'Este conto é sobre uma família inteira reunida. Procure uma pintura célebre da arte brasileira que leva exatamente esse tema como título.',
      'A obra se chama "A Família", pintada por um dos maiores nomes do modernismo brasileiro. Procure uma reprodução colorida da tela e olhe para a parte de baixo.',
      'No canto inferior esquerdo da pintura há um gato deitado aos pés das crianças. Digite o nome artístico completo de quem pintou a obra seguido da cor desse gato.',
    ],
  },

  // --- ESTANTE FINAL ---
  cave_shelf: {
    title: 'Estante dos Seis Livros',
    hints: [
      'Ignore a ordem em que você encontrou os livros: cada livro guarda a resposta da sua última página (ela aparece escrita em cada livro na bandeja).',
      'Três livros guardam números e três guardam nomes. Nos três primeiros nichos da esquerda, coloque os números em ordem crescente (do menor para o maior).',
      'Nos três últimos nichos da direita, coloque os três livros de texto em ordem alfabética (de A a Z) pela primeira letra de cada resposta.',
    ],
  },

  // --- AS 6 PLACAS DO SANTUÁRIO + PORTA ---
  statue_1: {
    title: 'Estátua I — Placa',
    hints: [
      'Lembre-se da conversa sobre aprender letra de mão no vidro embaçado: o rastro apaga rápido, então acompanhe o caminho inteiro com os olhos.',
      'O pontinho luminoso não passeia à toa pela pedra — ele está caligrafando uma única palavra curta em letra cursiva, do começo ao fim, antes de repetir.',
      'É uma palavra de 5 letras, o pedido suave que se faz na beira da cama à noite (começa com "d" e termina com "e").',
    ],
  },
  statue_2: {
    title: 'Estátua II — Placa',
    hints: [
      'Cruze as duas pistas desta estátua no Caderno: contar os segundos entre o relâmpago e o trovão, e as moedinhas das naves onde A=1, B=2, C=3...',
      'Conte quantos segundos se passam entre cada clarão na pedra e o estrondo do trovão (use o botão de reiniciar a tempestade se perder a conta). São 8 intervalos.',
      'Os 8 tempos são 12, 1, 5, 13, 3, 9, 13 e 1 segundos. Converta cada número na letra correspondente do alfabeto (1=A até 26=Z) para ler as três palavras.',
    ],
  },
  statue_3: {
    title: 'Estátua III — Placa',
    hints: [
      'Olhe a pista das varetas no Caderno: no fundo das latas havia um endereço gasto (/latas). Visite esse caminho na barra de endereço do navegador.',
      'As duas cores da placa têm códigos hexadecimais (#646569 e #786100), exatamente como a fileira em base 16 da pista do fliperama (tabela ASCII).',
      'Separe os códigos de dois em dois (64 · 65 · 69 · 78 · 61, descartando o 00 final) e converta cada par hexadecimal da tabela ASCII para sua letra.',
    ],
  },
  statue_4: {
    title: 'Estátua IV — Placa',
    hints: [
      'As pistas desta estátua no Caderno mostram a "língua de casa" usada pelas crianças para o pai não entender: a língua do Pê.',
      'Anote as sílabas na ordem em que pulam nas casas da amarelinha: QUE · PE · O · PO · PA · PA · PAI · PAI.',
      'Remova a sílaba extra com P que vem depois de cada sílaba real (QUE-[PE] · O-[PO] · PA-[PA] · PAI-[PAI]) para revelar as três palavras.',
    ],
  },
  statue_5: {
    title: 'Estátua V — Placa',
    hints: [
      'Como avisam as pistas do Caderno, uma folha de chuvisco sozinha não revela nada — uma precisa ficar exatamente sobre a outra.',
      'Clique e arraste a transparência de cima com o mouse (ou o dedo) até alinhá-la perfeitamente sobre a imagem de baixo na própria pedra.',
      'Quando as duas bordas se encaixam no centro exato, três palavras escuras aparecem nitidamente no meio dos pontos.',
    ],
  },
  statue_6: {
    title: 'Estátua VI — Placa',
    hints: [
      'Esse retângulo numerado cheio de furos é um cartão perfurado clássico de computador de 80 colunas (padrão IBM / Hollerith).',
      'Repare apenas nas primeiras colunas da esquerda que possuem furos retangulares (com uma coluna sem furos no meio funcionando como espaço entre duas palavras).',
      'Procure uma tabela "IBM 80-column punched card code" (Hollerith): em cada coluna furada, a combinação do furo de topo (linhas 12, 11 ou 0) com o furo inferior (1 a 9) indica uma letra (3 letras + espaço + 4 letras).',
    ],
  },
  santuario_door: {
    title: 'A Porta Branca',
    hints: [
      'Abra o Caderno (botão abaixo ou tecla Tab): os seis pedaços entregues pelas estátuas estão anotados lá.',
      'As estátuas não entregaram os trechos na ordem da frase. Não copie de I a VI — monte a frase natural que um pai dizia ao sair do quarto da filha.',
      'Combine os seis fragmentos numa frase única de boa-noite: começa pedindo para dormir ("dorme"), diz o que "o papai" faz com "a luz acesa", onde ("lá em cima") e para quem ("pra você").',
    ],
  },

  // --- AS 11 TELAS PRETAS ---
  riddle_luz: {
    title: 'Tela Preta #01',
    hints: [
      'Nem tudo o que foi escrito nesta página está pintado de branco.',
      'Selecione todo o conteúdo da tela arrastando o mouse ou pressionando Ctrl + A.',
      'Digite a frase de quatro palavras que apareceu destacada logo abaixo da primeira linha.',
    ],
  },
  riddle_ninguem: {
    title: 'Tela Preta #02',
    hints: [
      'Espere alguns segundos olhando para os cantos da tela: há um pequeno ponto de luz piscando sozinho.',
      'As piscadas curtas (.) e longas (-) repetem uma palavra de 7 letras em Código Morse.',
      'A sequência transmitida é "-. .. -. --. ..- . --". Traduza do Morse para completar a lacuna da frase.',
    ],
  },
  riddle_dias: {
    title: 'Tela Preta #03',
    hints: [
      'Leve a pista ao pé da letra: "lá em cima, onde ninguém olha" fica fora do corpo da página.',
      'Olhe para a aba do navegador, bem no topo da janela (ou para o final da barra de endereço no celular), e aguarde alguns segundos.',
      'Uma frase curta de quatro palavras está sendo escrita letra por letra no título da aba.',
    ],
  },
  riddle_mil: {
    title: 'Tela Preta #04',
    hints: [
      '"Eu já não queria ver": há algo escondido no escuro abaixo da frase — selecione a página inteira (Ctrl + A) para enxergar.',
      'O "lugar mais alto" do navegador é a barra de endereço lá no topo: abra outra aba acrescentando /rascunho ao endereço do site para ler a folha guardada lá.',
      'Nos algarismos romanos (I, V, X, L, C, D...), qual é a última letra que sozinha vale mais que todas as anteriores somadas — e quantos dias ela vale?',
    ],
  },
  riddle_voz: {
    title: 'Tela Preta #05',
    hints: [
      'Repare na única palavra destacada da segunda frase — assim como em outros segredos do site, experimente visitá-la na barra de endereço do navegador (/telefone).',
      'Em /telefone há apenas um papel com um número anotado. Pegue o seu próprio celular na vida real, ligue para esse número e ouça a gravação até o fim.',
      'A gravação da operadora sempre encerra dizendo "...e digite/tente ______" (uma palavra que já estava na primeira frase da tela).',
    ],
  },
  riddle_treze: {
    title: 'Tela Preta #06',
    hints: [
      'Esse número de 10 dígitos (1189695600) é a forma clássica como sistemas de computador registram um instante no calendário.',
      'Trata-se de um Unix Timestamp (total de segundos desde 01/01/1970).',
      'Cole 1189695600 em qualquer conversor de Unix Timestamp para data e digite o dia e o mês encontrados.',
    ],
  },
  riddle_parede: {
    title: 'Tela Preta #07',
    hints: [
      'Preste atenção na cadência das batidas: elas vêm sempre em pares (um grupo rápido, pausa curta, outro grupo rápido, pausa longa).',
      'É o código de batidas de parede (Tap Code / grade 5×5 do alfabeto de A a Z, onde C e K dividem a mesma casa): o 1º grupo indica a linha (1–5) e o 2º indica a coluna (1–5).',
      'Os 8 pares batidos são (4,4) (4,2) (1,1) (3,3) (1,3) (1,1) (1,4) (3,4). Converta cada par (linha, coluna) na grade 5×5.',
    ],
  },
  riddle_quimica: {
    title: 'Tela Preta #08',
    hints: [
      'Cinco números inteiros: 11 · 8 · 27 · 7 · 73. Em que tabela famosa da ciência cada número inteiro corresponde a um símbolo de 1 ou 2 letras?',
      'Consulte a Tabela Periódica dos elementos químicos e pegue apenas os símbolos correspondentes a esses cinco números atômicos.',
      'Junte em sequência os símbolos dos elementos 11 (Sódio), 8 (Oxigênio), 27 (Cobalto), 7 (Nitrogênio) e 73 (Tântalo).',
    ],
  },
  riddle_chiado: {
    title: 'Tela Preta #09',
    hints: [
      'Não tente decifrar este áudio apenas com o ouvido — a mensagem foi desenhada dentro do som.',
      'Baixe o arquivo de áudio no player e abra-o em qualquer leitor de espectrograma online (busque por "audio spectrogram viewer online").',
      'Olhando o gráfico de frequências do espectrograma, aparece escrita uma frase de quatro palavras.',
    ],
  },
  riddle_olho: {
    title: 'Tela Preta #10',
    hints: [
      'Esse quadro de pontos é um autoestereograma ("Olho Mágico"): focar nos pontos na superfície esconde o relevo.',
      'Relaxe o foco olhando "através" da tela até a profundidade 3D saltar (ou envie a imagem para um "stereogram solver" online).',
      'No relevo escondido no centro da imagem aparecem duas palavras curtas sobre esta casa.',
    ],
  },
  riddle_fresta: {
    title: 'Tela Preta #11',
    hints: [
      'Esses pontos brancos não são constelações: repare que cada grupo cabe numa pequena cela vertical de 2 colunas por 3 linhas.',
      'É escrita em Braile lida da esquerda para a direita.',
      'Traduza as 9 celas em Braile (4 letras, um espaço vazio no meio e mais 5 letras).',
    ],
  },

  // --- GAVETAS TRANCADAS D'O ARQUIVO ---
  arquivo_2: {
    title: 'Gaveta II — Tranca de 2 Dígitos',
    hints: [
      'Antes desta gaveta, leia os papéis da Gaveta I e examine o porta-retrato em cima da escrivaninha (vire-o se já estiver liberado, ou cheque os anos nos documentos).',
      'Compare o ano de nascimento dele (março de 1970, anotado na foto) com a noite de setembro de 2007 em que o experimento foi ligado (veja também /apresentacao).',
      'De março de 1970 até setembro de 2007, quantos anos completos ele tinha naquela noite?',
    ],
  },
  arquivo_3: {
    title: 'Gaveta III — Tranca de Horário',
    hints: [
      'A própria gaveta lembra do canhoto guardado na Gaveta I: digite /apresentacao na barra de endereço do navegador.',
      'Leia a ficha do Auditório Central em /apresentacao até a linha sobre o encerramento da sessão.',
      'Digite os 4 dígitos do horário exato (HH:MM) em que a apresentação foi interrompida pela Polícia Rodoviária.',
    ],
  },
  arquivo_4: {
    title: 'Gaveta IV — Chave de 4 Letras',
    hints: [
      'O bilhete está protegido por uma palavra-chave de 4 letras que você ouviu da boca dele lá atrás.',
      'Lembre-se do momento em que ele derrubou o site pela primeira vez na tela de erro: "isso aqui nunca foi jogo não. é a porra da minha ____."',
      'É a palavra de 4 letras para o lar onde os três moravam.',
    ],
  },
  arquivo_5: {
    title: 'Gaveta V — Nome de 5 Letras',
    hints: [
      'Olhe para a etiqueta vermelha no canto superior da tela que te acompanhou desde o começo: "log" são as três iniciais dele (L. O. G.).',
      'Releia o bilhete da Gaveta IV ou a ficha de /apresentacao para ver como a esposa o chamava.',
      'Digite o primeiro nome dele (5 letras, começa com L).',
    ],
  },
};

const LOG_HINT_REMARKS = [
  'pedindo dica agora. tá, lê isso aí e vê se destrava.',
  'mais uma? preguiça de pensar tá batendo forte hoje.',
  'pronto, quase desenhei pra vc. o resto é contigo.',
];

// Dicas 100% inúteis e sem sentido do Upgrade de Zoeira no Clicker ("Central de Dicas™")
const USELESS_CLICKER_HINTS = [
  'Dica #01: Se o botão parecer difícil de acertar, feche um dos olhos para reduzir a quantidade de dimensões pela metade.',
  'Dica #02: Especialistas recomendam clicar de cima para baixo. Clicar de baixo para cima entorta o mouse.',
  'Dica #03: Terças-feiras não conduzem eletricidade dentro de cabos USB. Evite pensar nelas durante o expediente.',
  'Dica #04: Pombos treinados rendem 0% a mais se você fizer barulho de pão amanhecido perto da tela.',
  'Dica #05: Caso o clique saia morno, sopre a ponta do cursor duas vezes antes de tentar novamente.',
  'Dica #06: Em caso de dúvida, lembre-se: todo botão que ainda não foi clicado continua exatamente no mesmo lugar.',
  'Dica #07: Nunca alimente a barra de progresso após a meia-noite. Ela já não termina de carregar de barriga vazia.',
];

export function registerHintRoutes(app, { resolvePlayer, saveDb }) {
  // Sistema Real de Dicas (3 níveis por enigma)
  app.post('/api/hints', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    const target = String(req.body?.target || '').trim();
    const revealNext = Boolean(req.body?.revealNext);

    const entry = HINTS_DB[target];
    if (!entry) {
      return res.status(400).json({ ok: false, error: 'Alvo de dica inválido.' });
    }

    if (!player.hintsUsed || typeof player.hintsUsed !== 'object') {
      player.hintsUsed = {};
    }

    let level = Math.max(0, Math.min(3, Number(player.hintsUsed[target]) || 0));
    let justRevealed = false;

    if (revealNext && level < entry.hints.length) {
      level += 1;
      player.hintsUsed[target] = level;
      justRevealed = true;
      saveDb(db);
    }

    // Não manda reação do `log` em Telas Pretas nem no Arquivo após a Gaveta 3 (onde o clima é sério)
    const isSilentContext =
      target.startsWith('riddle_') ||
      target.startsWith('arquivo_') ||
      player.stage === 'arquivo';

    const remark =
      justRevealed && !isSilentContext
        ? LOG_HINT_REMARKS[Math.min(level - 1, LOG_HINT_REMARKS.length - 1)]
        : null;

    res.json({
      ok: true,
      target,
      title: entry.title,
      level,
      total: entry.hints.length,
      revealed: entry.hints.slice(0, level),
      remark,
    });
  });

  // Upgrade de Zoeira no Clicker ("Central de Dicas™")
  app.post('/api/clicker/useless-hint', (req, res) => {
    const { db, player } = resolvePlayer(req, res, req.body);
    if (!Array.isArray(player.upgrades) || !player.upgrades.includes('useless_hints')) {
      return res.status(403).json({ ok: false });
    }
    player.uselessHintIdx = (Number(player.uselessHintIdx) || 0) + 1;
    saveDb(db);

    const hint = USELESS_CLICKER_HINTS[(player.uselessHintIdx - 1) % USELESS_CLICKER_HINTS.length];
    let remark = null;
    if (player.stage === 'awakened_clicker') {
      if (player.uselessHintIdx === 1) {
        remark = 'vc gastou ponto num manual que manda soprar o cursor. parabéns pelo investimento.';
      } else if (player.uselessHintIdx === 3) {
        remark = 'não tem dica nenhuma aí dentro, cara. eu escrevi qualquer besteira só pra encher linguiça.';
      }
    }

    res.json({
      ok: true,
      index: ((player.uselessHintIdx - 1) % USELESS_CLICKER_HINTS.length) + 1,
      total: USELESS_CLICKER_HINTS.length,
      hint,
      remark,
    });
  });
}
