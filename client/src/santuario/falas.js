// Falas das 6 estátuas (a mesma pessoa crescendo) e as poucas falas do `log` no santuário.
// REGRA: nenhuma estátua diz a idade. Quem joga percebe pelo jeito de falar (o pequeno fala como criança,
// o do meio é marrento, o último já é adulto cansado). Nunca explicam o enigma: a charada é a placa.
// As frases que parecem soltas (letra de mão, raio, cor com número, língua de casa, duas fotos, papel furado)
// são o empurrãozinho de cada placa. Não tirar sem trocar por outro.

export const STATUE_TALK = {
  1: {
    intro: [
      'Oi! Você veio brincar comigo?',
      'Faz um tempão que ninguém desce aqui. Eu fiquei contando. Cheguei no mil e esqueci o que vem depois.',
      'Primeiro a gente joga na máquina, depois brinca. É a regra. Fui eu que inventei.',
    ],
    again: ['Você voltou! Eu falei que você ia voltar.', 'Demorou, hein. Eu fiquei brincando de estátua. Ganhei.'],
    afterRude: ['Você foi chato comigo... mas eu deixo você brincar mesmo assim.'],
    chat: [
      'Na máquina do tênis eu ganho de todo mundo. Do meu pai não. Ele deixa eu ganhar, mas eu sei.',
      'Minha mãe me ensinou a letra de mão com o dedo no vidro embaçado. Some rapidinho. Tem que ler enquanto escreve.',
      'No esconde-esconde, o melhor lugar é onde todo mundo passa do lado e não olha.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'A estátua abaixa a cabeça. "Isso é palavrão. Vou contar pra minha mãe."' },
    g2: 'Agora o esconde-esconde! Eles já tão escondidos. Vai procurar!',
    enigma: 'Você ganhou as duas! Agora tem a placa. Eu ainda não sei ler as palavras difíceis. Lê pra mim?',
    solved: 'Eu sabia! Eu sabia que você sabia!',
  },
  2: {
    intro: [
      'Você falou com o pequeno, né? Ele fala pelos cotovelos.',
      'Eu subo no telhado escondido. Se contar pra alguém, nunca mais falo com você.',
      'Quando vai chover, todo mundo corre pra dentro. Eu corro lá pra cima.',
    ],
    again: ['Voltou. O vento virou enquanto você tava fora.', 'Achei que você tinha corrido do trovão.'],
    afterRude: ['Você me xingou. Tá. Eu não esqueço fácil, não.'],
    chat: [
      'Nas naves, quem atira em tudo perde. Tem que esperar a hora certa.',
      'Pipa que voou não tem dono. É de quem pegar primeiro. Todo mundo sabe.',
      'Uma vez caiu um raio perto lá de casa. Contei até três até o barulho chegar. Meu pai falou que foi a três quarteirões.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'Lá longe, um trovão baixinho. "Fala de novo. Duvido."' },
    g2: 'Agora o telhado. A pipa tá indo embora. Corre!',
    enigma: 'Lê a placa. Devagar. Igual esperar o vento certo pra soltar a pipa.',
    solved: 'Isso! Tava na cara o tempo todo.',
  },
  3: {
    intro: [
      'Sete vezes oito, cinquenta e seis. Pode perguntar qualquer uma. De trás pra frente também.',
      'Tudo tem conta. Até os fantasminhas da máquina. Eles não andam por acaso, não.',
      'Se você errar, tudo bem. Eu também erro. Só que eu anoto.',
    ],
    again: ['Voltou. Fiz umas trezentas contas enquanto você tava fora.', 'Você saiu bem na hora boa. Mas tudo bem.'],
    afterRude: ['Xingar não muda a conta. Mas eu anotei.'],
    chat: [
      'Toda máquina tem um número que ela não aguenta. Gente também.',
      'Pega-varetas é paciência. Quem tem pressa mexe a mesa toda.',
      'Pra máquina, até cor tem número. Pergunta pra qualquer computador.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'A estátua respira fundo. "Anotado."' },
    g2: 'Agora a mesa. Uma vareta de cada vez. Não encosta nas outras.',
    enigma: 'A placa tem conta. Faz com calma. Eu confio em você. Mais ou menos.',
    solved: 'Certinho. Bateu até a última casa.',
  },
  4: {
    intro: [
      '...Que foi? Tá olhando o quê?',
      'Eu não pedi pra estar aqui. Ninguém nunca pergunta o que eu quero.',
      'Joga aí. Depois a gente conversa. Ou não.',
    ],
    again: ['Ah. Você.', 'Voltou. Legal. Sei lá.'],
    afterRude: ['Tá, você também me odeia. Entra na fila.'],
    chat: [
      'Os bloquinhos caem e ninguém pergunta se eles queriam cair.',
      'Amarelinha é coisa de criança. Mas eu ainda sei pular. Não conta pra ninguém.',
      'Lá em casa a gente tinha uma língua só nossa. Ele ouvia tudo e não entendia nada.',
    ],
    rude: { label: 'Xingar a estátua', reply: '"Nossa. Que original. Ensaiou no espelho?"' },
    g2: 'Agora a amarelinha. E não pisa na linha, pelo amor.',
    enigma: 'Lê a placa. Eu não vou ajudar. Não é que eu não sei. É que eu não quero.',
    solved: '...Tá. Foi legal. Não vou repetir.',
  },
  5: {
    intro: [
      'Tirei a carteira semana passada. Achei que ia me sentir diferente. Não senti nada.',
      'O dono do fliperama nunca perdeu pra mim. Hoje eu quero ver.',
      'Depois a gente joga bolinha de gude. Igual quando eu era moleque.',
    ],
    again: ['Você voltou. Ainda bem. Eu tava ficando nervoso.', 'Pronto pro segundo round?'],
    afterRude: ['Tá com raiva de quê? Não fui eu que te prendi aqui.'],
    chat: [
      'Os golpes dele parecem dança. Olha os braços, não o corpo.',
      'Tem foto que sozinha não mostra nada. Precisa da outra.',
      'Conheci uma garota ontem na saída da aula. Chovia tanto que o limpador do carro travou e ela chorou de rir.',
      'Meu pai guardava tudo em duas vias. Dizia que uma via sozinha mente.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'A estátua fecha o punho. A pedra estala. "...Não vale a pena."' },
    g2: 'Agora o triângulo. Mira, respira e peteleco.',
    enigma: 'A placa. Lê devagar. Tem pegadinha nela, eu acho. Sempre tem.',
    solved: 'Viu? Quem viu primeiro. Sempre quem viu primeiro.',
  },
  6: {
    intro: [
      'Você chegou no último.',
      'Eu trabalho com máquinas. Elas fazem tudo o que eu mando. Quase tudo.',
      'Primeiro o jogo da velha, depois a garra. Nessa ordem. Você vai entender.',
    ],
    again: ['Você voltou. Eu fiquei aqui pensando numa coisa. Esquece.', 'Ainda aqui. Eu também.'],
    afterRude: ['Tudo bem. Eu também já fui grosso com quem não merecia.'],
    chat: [
      'O menino do jogo da velha não perde nunca. Mas empatar com ele também ensina.',
      'Máquina de pelúcia mente. A pergunta é se ela sabe que mente.',
      'Eu tô construindo uma coisa grande. Uma máquina pra ninguém nunca mais precisar dar tchau pra quem ama.',
      'Antes de ter tela, a gente conversava com a máquina furando papel. Ela lia os buracos.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'A estátua olha pra você por muito tempo. "Você fala igual alguém que eu conheci."' },
    g2: 'Agora a garra. Lembra o que o menino te ensinou.',
    enigma: 'A última placa. Depois dela, a gente se encontra no meio.',
    solved: '...Obrigado. De verdade.',
  },
};

// O `log` no santuário: só o principal (entrada e cada estátua resolvida). Nunca explica nada.
// Ele também nunca fala a idade das estátuas: comenta como quem reconhece alguém e disfarça.
export const LOG_SANT = {
  entrada: ['...pera.', 'isso aqui não tá no meu mapa.', 'seis estátuas. sem cara.', 'quem faz estátua sem cara, mano?', '...anda logo. não gosto daqui.'],
  solved: {
    1: ['apanhou de um pirralho de pedra esse tempo todo. que vergonha, cara.'],
    2: ['...eu tinha uma pipa igualzinha. todo mundo tinha. esquece.'],
    3: ['essa conta aí eu fazia de cabeça. sei lá pq.'],
    4: ['esse aí é insuportável. conheço o tipo.'],
    5: ['...para de olhar pra mim assim, estátua.'],
    6: ['...essa eu não quero olhar.', 'vamo embora daqui.'],
  },
};

// Quando erra a placa e a resposta não é um quase-acerto
export const WRONG_LINES = [
  'A estátua não se mexe.',
  'Nada. A pedra continua fria.',
  'A estátua inclina a cabeça, como quem espera outra coisa.',
  'Um pouco de poeira cai do ombro da estátua. Só isso.',
];
