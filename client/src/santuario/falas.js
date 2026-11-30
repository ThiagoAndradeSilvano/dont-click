// Falas das 6 estátuas (a mesma pessoa aos 6, 9, 12, 15, 18 e 25 anos) e as poucas falas do `log` no santuário.
// As estátuas NUNCA explicam o enigma: falam da própria idade, do brinquedo, do jogo. A charada é a placa.
// Cada idade fala do seu jeito: o de 6 é criança, o de 15 é adolescente marrento, o de 25 já é adulto cansado.

export const STATUE_TALK = {
  1: {
    intro: [
      'Oi. Você veio brincar?',
      'Ninguém vem aqui faz tempo. Eu contei. Contei até mil e depois esqueci o número.',
      'Primeiro a máquina, depois a brincadeira. Eu que inventei essa regra. Não pode mudar.',
    ],
    again: ['Voltou! Eu sabia que você ia voltar.', 'Você demorou. Eu fiquei contando de novo.'],
    afterRude: ['...Você foi chato comigo. Mas tudo bem. Eu ainda quero brincar.'],
    chat: [
      'Minha mão é pequena, mas eu ganho de todo mundo no tênis da máquina. Quase todo mundo.',
      'Eu gosto quando a luz da TV fica azul. Parece que tem alguém do outro lado.',
      'Quando a gente se esconde, o melhor lugar é onde ninguém procura. Tipo dentro de você.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'A estátua abaixa a cabeça. "...Minha mãe falou que não pode falar assim."' },
    g2: 'Agora a brincadeira! Fecha o olho e conta. Sem roubar.',
    enigma: 'Ganhou as duas! Agora tem que ler a placa. Eu não sei ler direito ainda. Lê você.',
    solved: 'Eu sabia que você sabia! Eu sabia!',
  },
  2: {
    intro: [
      'Você passou pelo pequeno. Ele fala demais.',
      'Eu tenho nove anos. Já subo no telhado sozinho. Ninguém sabe.',
      'O céu fica bonito quando vai chover. Todo mundo corre pra dentro. Eu corro pra cima.',
    ],
    again: ['De volta. O vento mudou enquanto você tava fora.', 'Achei que você tinha ficado com medo do trovão.'],
    afterRude: ['Você falou feio comigo. Eu lembro. Eu lembro de tudo.'],
    chat: [
      'Na máquina das naves, quem segura o fogo ganha. Quem atira em tudo perde.',
      'Pipa voada não tem dono. É de quem pegar primeiro. É lei.',
      'Uma vez caiu um raio perto de casa. Eu contei até três antes do barulho. Três quarteirões, meu pai disse.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'Um trovão bem baixinho, lá longe. "Fala isso de novo, se tiver coragem."' },
    g2: 'Agora o telhado. A pipa tá indo embora. Corre.',
    enigma: 'Tá vendo a placa? Lê com calma. Calma de verdade. Igual esperar o vento.',
    solved: 'Era isso. Tava na minha mão o tempo todo.',
  },
  3: {
    intro: [
      'Doze anos. Já sei a tabuada inteira. De trás pra frente também.',
      'Tudo tem conta. Até o fantasma da máquina tem conta. Eles não andam por acaso.',
      'Se você errar, tudo bem. Eu também erro. Só que eu anoto.',
    ],
    again: ['Voltou. Eu fiz trezentas contas enquanto você não tava.', 'Você saiu na fase errada. Mas tudo bem.'],
    afterRude: ['Grosseria não entra na conta. Mas eu anotei.'],
    chat: [
      'Toda máquina tem um número que ela não aguenta. Igual gente.',
      'Pega-varetas é paciência. Quem tem pressa mexe a mesa inteira.',
      'Dois dedos dão pra contar tudo. Pergunta pra qualquer computador.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'A estátua respira fundo, de pedra. "Anotado."' },
    g2: 'Agora a mesa. Uma vareta de cada vez. Não encosta nas outras.',
    enigma: 'A placa tem uma conta. Faz com calma. Eu confio em você. Mais ou menos.',
    solved: 'Certinho. Bateu até a última casa.',
  },
  4: {
    intro: [
      '...Que foi. Nunca viu ninguém de quinze anos?',
      'Eu não queria estar aqui. Ninguém pergunta o que eu quero.',
      'Joga aí. Depois a gente conversa. Ou não.',
    ],
    again: ['Ah. Você.', 'Voltou. Legal. Sei lá.'],
    afterRude: ['Tá, você também me odeia. Entra na fila.'],
    chat: [
      'Os bloquinhos caem e ninguém pergunta se eles queriam cair.',
      'Amarelinha é coisa de criança. Mas eu ainda sei pular. Não conta pra ninguém.',
      'Tem livro que dá pra ler pulando. Eu gosto desses. Igual a vida.',
    ],
    rude: { label: 'Xingar a estátua', reply: '"Original. Super original. Você treinou isso?"' },
    g2: 'Agora a amarelinha. E não pisa na linha, pelo amor.',
    enigma: 'Lê a placa. Eu não vou ajudar. Não porque eu não sei. Porque não quero.',
    solved: '...Tá. Foi bom. Não vou repetir.',
  },
  5: {
    intro: [
      'Dezoito. Achei que ia sentir alguma coisa. Não senti nada.',
      'O dono do fliperama nunca perdeu pra mim. Hoje eu quero ver.',
      'Depois a gente joga bolinha. Que nem quando era pequeno.',
    ],
    again: ['Você voltou. Ainda bem. Eu tava ficando nervoso.', 'Pronto pro segundo round?'],
    afterRude: ['Tá com raiva de quê? Não fui eu que te prendi aqui.'],
    chat: [
      'Os golpes dele parecem dança. Se você olhar os braços, não o corpo.',
      'Tem coisa que treme sem ninguém tocar. A gente acha que tá parado. Nada tá parado.',
      'Quem descobre primeiro quase nunca leva a fama. Isso me irrita.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'A estátua fecha o punho. A pedra estala. "...Não vale a pena."' },
    g2: 'Agora o triângulo. Mira, respira, peteleco.',
    enigma: 'A placa. Lê devagar. Tem uma armadilha nela, eu acho. Sempre tem.',
    solved: 'Viu? Quem viu primeiro. Sempre quem viu primeiro.',
  },
  6: {
    intro: [
      'Vinte e cinco. Último da fila.',
      'Eu trabalhava com máquinas. Elas faziam tudo o que eu mandava. Quase tudo.',
      'Primeiro o jogo da velha. Depois a garra. Nessa ordem. Você vai entender por quê.',
    ],
    again: ['Você voltou. Eu fiquei aqui pensando numa coisa. Esquece.', 'Ainda aqui. Eu também.'],
    afterRude: ['Tudo bem. Eu também já fui grosso com quem não merecia.'],
    chat: [
      'O menino do jogo da velha não perde. Mas empatar também ensina.',
      'Toda máquina de pelúcia mente. A pergunta é: ela sabe que mente?',
      'Às vezes eu acho que uma máquina pode fingir ser gente. Às vezes eu acho que é o contrário.',
    ],
    rude: { label: 'Xingar a estátua', reply: 'A estátua olha pra você por muito tempo. "Você fala igual alguém que eu conheci."' },
    g2: 'Agora a garra. Lembra o que o menino te ensinou.',
    enigma: 'A última placa. Depois dela, a gente se encontra no meio.',
    solved: '...Obrigado. De verdade.',
  },
};

// O `log` no santuário: só o principal (entrada e cada estátua resolvida). Nunca explica nada.
export const LOG_SANT = {
  entrada: ['...pera.', 'isso aqui não tá no meu mapa.', 'seis estátuas. sem cara.', 'quem faz estátua sem cara, mano?', '...anda logo. eu não gosto daqui.'],
  solved: {
    1: ['o moleque de seis anos te deu trabalho. que vergonha.'],
    2: ['...eu tinha uma pipa dessa. todo mundo tinha. esquece.'],
    3: ['essa conta aí eu fazia de cabeça. sei lá por quê.'],
    4: ['quinze anos. a pior idade de todas. pula essa.'],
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
