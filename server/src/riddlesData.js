// ============================================================================
// Os enigmas da tela preta, em ordem. Só o servidor lê isto. (estudo do jogo original:
// docs/pesquisa/reports/Enigmas de Dont Believe His Lies.md)
//
// Regras herdadas do "Do Not Believe His Lies" (2014), adaptadas pro navegador:
//  - tela preta, letra branca, NENHUMA instrução: descobrir que tipo de coisa está na tela é metade do enigma;
//  - muitos dependem de TEMPO ou SOM (luz piscando, título da aba, áudio): print estático não resolve;
//  - as respostas, lidas em ordem, contam uma confissão. Aqui: alguém que ficou no escuro, numa casa que era
//    dele, enquanto "ele" atende com a voz dele e não lembra do dia 13 de setembro. Ninguém explica quem é quem.
//  - a voz da tela preta NÃO é o `log`: minúscula, calma, frases curtas, sem palavrão.
//  - o número 37 está guardado pra um enigma futuro: não usar como resposta aqui.
//
// { id, lines: [html], assets?: [{ type: 'img'|'audio', src, alt? }], fx?: {...}, input?: 'text'|'number',
//   answers: [...], near?: { 'quase-acerto': 'resposta da tela' }, after?: 'frase ao acertar' }
// As respostas são comparadas sem acento, sem espaço e sem pontuação.
// Arquivos gerados por tools/make_riddles.py (client/public/riddles/).
// ============================================================================

const obf = (t) => [...t].map((c) => c.charCodeAt(0) + 7); // o cliente desfaz; só pra não ficar legível no tráfego

export const RIDDLES = [
  // 1 — texto preto no preto. Aparece com o brilho no máximo ou selecionando a página (Ctrl+A).
  {
    id: 'luz',
    lines: ['está escuro aqui.', '<span class="rg-ghost">a luz ficou acesa</span>'],
    answers: ['a luz ficou acesa', 'luz ficou acesa'],
    near: { luz: 'quase.', acesa: 'quase.', 'a luz': 'quase.' },
  },
  // 2 — um pontinho no canto pisca em Morse, sem parar. N I N G U E M.
  {
    id: 'ninguem',
    lines: ['a luz ficou acesa.', 'e ________ veio apagar.'],
    fx: { type: 'morse', code: '-. .. -. --. ..- . --' },
    answers: ['ninguem', 'ninguem veio apagar', 'e ninguem veio apagar'],
    near: { alguem: 'se alguém tivesse vindo, estaria escuro.', ele: 'não.' },
  },
  // 3 — a frase é escrita letra por letra no título da aba do navegador.
  {
    id: 'dias',
    lines: ['ninguém veio.', 'o resto eu escrevi lá em cima,', 'onde ninguém olha.'],
    fx: { type: 'title', text: obf('eu contei os dias') },
    answers: ['eu contei os dias', 'contei os dias'],
    near: { 'os dias': 'quase.', dias: 'quase.' },
  },
  // 4 — barra de endereço (/rascunho) + algarismos romanos: I V X L C D M -> M = mil.
  {
    id: 'mil',
    lines: [
      'eu contei os dias.',
      'eu já não queria ver. anotei onde parei em um lugar mais alto...',
      '<span class="rg-ghost">/rascunho</span>',
    ],
    answers: ['mil', '1000', 'm', 'parei no mil', 'um mil'],
    near: {
      rascunho: 'isso é onde ficou o papel. não o que está nele.',
      d: 'esse vem antes.', 500: 'esse vem antes.', quinhentos: 'esse vem antes.',
      c: 'mais.', cem: 'mais.', 100: 'mais.', x: 'mais.', dez: 'mais.', 10: 'mais.', l: 'mais.', 50: 'mais.',
      9: 'com letra. não com número.', nove: 'com letra. não com número.',
    },
  },
  // 5 — o número de celular antigo dele (do log/Lúcio) lá fora. O jogador pega o próprio celular na vida real e liga
  //     para (11) 90000-1309 (bloco 90xxx inválido na Anatel -> gravação real da operadora: "...e digite/tente novamente").
  {
    id: 'voz',
    lines: [
      'parei no mil.',
      'este era o número dele lá fora:',
      '<span class="rg-mono">(11) 90000-1309</span>',
      'tenta ligar pra ele.',
    ],
    answers: ['novamente'],
    near: {
      '11900001309': 'não é pra digitar o número dele aqui. pega o seu telefone e liga pra ele.',
      '011900001309': 'não é pra digitar o número dele aqui. pega o seu telefone e liga pra ele.',
      '900001309': 'não é pra digitar o número dele aqui. pega o seu telefone e liga pra ele.',
      naoexiste: 'isso é o começo do que disseram na linha. ouve até a última palavra.',
      estenumeronaoexiste: 'isso é o começo. o que mandaram você fazer no final?',
      onumerochamadonaoexiste: 'isso é o começo. o que mandaram você fazer no final?',
      digitenovamente: 'só a última palavra.',
      tentenovamente: 'só a última palavra.',
      disquenovamente: 'só a última palavra.',
      liguenovamente: 'só a última palavra.',
      tryagain: 'em português — a última palavra antes do inglês.',
      again: 'em português — a última palavra antes do inglês.',
      denovo: 'com a palavra exata da gravação.',
      outravez: 'com a palavra exata da gravação.',
    },
  },
  // 6 — horário Unix: 1189695600 = 13/09/2007 (15h em UTC, 12h em Brasília: dá 13 nos dois).
  //     Prepara o "13/09" do Arquivo (a gravação e a foto depois do bolo).
  {
    id: 'treze',
    lines: [
      'tentei novamente.',
      'ele desligou tudo neste dia:',
      '<span class="rg-mono">1189695600</span>',
    ],
    answers: ['13 de setembro', 'treze de setembro', '13/09', '13/09/2007', '13/09/07', '2007-09-13', '13 de setembro de 2007', 'treze de setembro de 2007'],
    near: {
      2007: 'o ano não importa. o dia importa.',
      setembro: 'qual dia?',
      '12 de setembro': 'o relógio dele está atrasado.',
      '12/09': 'o relógio dele está atrasado.',
    },
  },
  // 7 — batidas na parede: o código dos presos (grade 5×5 sem K). Linha, pausa, coluna.
  //     T(4,4) R(4,2) A(1,1) N(3,3) C(1,3) A(1,1) D(1,4) O(3,4) = trancado
  {
    id: 'parede',
    lines: ['treze de setembro.', 'ele esqueceu.', 'agora alguém bate do outro lado da parede, toda noite.'],
    assets: [{ type: 'audio', src: '/riddles/batidas_grade_5x5.wav', download: 'batidas_grade_5x5.wav' }],
    answers: ['trancado', 'tudo trancado', 'ficou trancado', 'ele deixou tudo trancado', 'trancada'],
    near: {
      '4442113313111434': 'são batidas. eu bato letras.',
      socorro: 'ninguém bate pedindo socorro aqui.',
    },
  },
  // 8 — números atômicos: Na(11) O(8) Co(27) N(7) Ta(73) = NaOCoNTa = "não conta".
  {
    id: 'quimica',
    lines: ['ficou tudo trancado.', '11 · 8 · 27 · 7 · 73', 'pra ele.'],
    answers: ['nao conta', 'nao conta pra ele'],
    near: {
      'nao conte': 'quase.',
      'sodio oxigenio cobalto nitrogenio tantalo': 'sem os nomes. só o que fica.',
      naoconta: 'isso.',
    },
  },
  // 9 — o chiado esconde as palavras: no espectrograma do áudio está escrito "eu lembro de tudo".
  {
    id: 'chiado',
    lines: ['não conta pra ele.', 'isso não é chiado.'],
    assets: [{ type: 'audio', src: '/riddles/olhe_o_espectro.wav', download: 'olhe_o_espectro.wav' }],
    answers: ['eu lembro de tudo', 'lembro de tudo'],
    near: { tudo: 'quase.', 'eu lembro': 'quase.' },
  },
  // 10 — olho mágico (estereograma de pontos): relaxando a vista aparece "ERA MINHA".
  {
    id: 'olho',
    lines: ['eu lembro de tudo.', 'principalmente desta casa.'],
    assets: [{ type: 'img', src: '/riddles/olho_magico.png', download: 'olho_magico.png', alt: '' }],
    answers: ['era minha', 'a casa era minha', 'esta casa era minha'],
    near: { minha: 'quase.', 'e minha': 'era.', casa: 'o que tem a casa?' },
  },
  // 11 — as "estrelas" são braile: v o c e · a b r i u.
  {
    id: 'fresta',
    lines: ['a casa era minha.', 'pela fresta da porta, eu só via isso.'],
    assets: [{ type: 'img', src: '/riddles/tato_no_escuro.png', download: 'tato_no_escuro.png', alt: '' }],
    answers: ['voce abriu', 'foi voce', 'voce abriu a porta'],
    near: {
      estrelas: 'não são estrelas.', constelacao: 'não são estrelas.', ceu: 'não é o céu.',
      abriu: 'quem?', voce: 'fez o quê?',
    },
    after: '...obrigado.',
  },
];
