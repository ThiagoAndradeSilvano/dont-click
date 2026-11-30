// Falas gravadas do `log` nos contos 3 a 6 (ElevenLabs, client/public/voices/<id>.mp3).
// Cada trecho = [texto, início, fim] em segundos, medido no envelope real do mp3 (Web Audio, janelas de 10ms):
// o texto aparece letra por letra exatamente enquanto a voz fala aquele pedaço.
export const LOG_VOICE = {
  story3_entrada: [
    ['pera. ', 0.16, 0.37],
    ['por que tá tudo tremendo. ', 1.39, 2.45],
    ['...isso é jogo de PLAYSTATION 1? ', 3.82, 5.44],
    ['alguém enfiou um jogo de locadora no meu servidor?? ', 6.17, 8.76],
    ['hotel na serra. ', 10.08, 10.94],
    ['nevando. ', 11.58, 12.05],
    ['no brasil. ', 12.71, 13.28],
    ['e cê vai entrar sozinho, de noite, num hotel vazio, com um molho de chave na mão. ', 14.02, 18.69],
    ['ótimo. ', 19.24, 19.57],
    ['maravilha. ', 20.0, 20.52],
    ['ninguém nunca morreu fazendo exatamente isso.', 21.03, 23.53],
  ],
  story3_volta: [
    ['voltou pro hotel? ', 0.09, 1.2],
    ['...cê gosta de sofrer, né.', 2.23, 3.64],
  ],
  story3_baile: [
    ['quem ligou a vitrola. ', 0.06, 1.55],
    ['eu não liguei vitrola nenhuma.', 2.52, 4.2],
  ],
  story3_gradim: [
    ['mano. ', 0.15, 0.49],
    ['MANO. ', 1.35, 1.8],
    ['tem um cara de MACHADO andando aí. ', 2.25, 3.89],
    ['quem botou um cara de machado no meu servidor?! ', 4.6, 6.64],
    ['não fica parado, porra. CORRE.', 7.11, 9.01],
  ],
  story3_banheiro: [
    ['morreu de medo dentro de um banheiro. ', 0.06, 3.32],
    ['que fim, hein.', 3.83, 5.16],
  ],
  story3_fim: [
    ['tá. ', 1.3, 1.48],
    ['ele tava na foto o tempo todo. ', 2.45, 4.05],
    ['eu não vou mais em hotel. ', 5.24, 6.28],
    ['nunca mais na vida. ', 6.65, 8.06],
    ['nem em motel.', 8.81, 9.43],
  ],
  story4_entrada: [
    ['pera... ', 0.22, 0.57],
    ['isso é doom? ', 0.92, 1.84],
    ['alguém enfiou um doom no meu servidor?? ', 2.78, 4.86],
    ['...tá. ', 7.09, 7.25],
    ['esse eu deixo. ', 7.86, 8.53],
    ['vai lá, vovô.', 9.39, 10.02],
  ],
  story4_derrubada: [
    ['kkkk ', 0.24, 0.31],
    ['deu uma voadora no cara ', 0.65, 2.64],
    ['e ainda pegou a munição dele no ar. ', 2.9, 4.78],
    ['tá, ', 5.98, 6.17],
    ['tá bom, vovô.', 6.61, 7.33],
  ],
  story4_chefao: [
    ['quem tá enfiando livro no meu servidor?? ', 0.05, 2.19],
    ['isso aqui nem é meu, mano... ', 2.95, 4.2],
    ['mas mata o velho de terno branco aí.', 5.04, 6.79],
  ],
  story4_fim: [
    ['salvou o caramelo. ', 0.28, 1.41],
    ['...tá. ', 3.02, 3.27],
    ['isso foi legal. ', 3.88, 4.58],
    ['quem tá enfiando livro no meu servidor eu ainda quero saber... ', 5.57, 8.62],
    ['mas isso foi legal.', 9.25, 10.49],
  ],
  story5_entrada: [
    ['ZUMBI?! ', 0.1, 0.86],
    ['num BOTECO?! ', 1.19, 2.12],
    ['...não. ', 2.91, 3.1],
    ['não vou perguntar quem fez isso. ', 4.51, 5.97],
    ['não vou. ', 6.46, 6.75],
    ['...pelo menos tem cerveja.', 9.16, 10.05],
  ],
  story5_coro: [
    ['kkkkkkk ', 0.13, 2.47],
    ['não. ', 2.93, 3.27],
    ['NÃO. ', 4.21, 4.56],
    ['eu não vou completar essa frase.', 5.11, 6.9],
  ],
  story5_fim: [
    ['eu odeio que eu achei isso engraçado. ', 0.13, 2.59],
    ['odeio.', 3.67, 4.31],
  ],
  story6_entrada: [
    ['...eu nem vou falar nada. ', 0.7, 1.54],
    ['ah não. ', 2.77, 4.18],
    ['viagem de família. ', 4.51, 5.84],
    ['eu preferia o zumbi.', 6.4, 7.45],
  ],
  story6_posto: [
    ['mano. ', 0.72, 1.2],
    ['o mesmo posto. ', 2.19, 3.29],
    ['o MESMO pastel.', 3.64, 4.94],
  ],
  story6_fim: [
    ['...ele perguntou. ', 0.4, 1.3],
    ['ELE PERGUNTOU. ', 1.68, 2.94],
    ['pai nenhum pergunta. ', 3.74, 4.53],
    ['esse livro é ficção científica.', 5.47, 6.9],
  ],
};

// Fala gravada: o texto sai sincronizado com a voz. `opts` vai direto pro setOperatorRemark (priority, key, delayBefore...).
export function logVoice(setOperatorRemark, id, opts = {}) {
  const parts = LOG_VOICE[id];
  if (!parts) return;
  const steps = [];
  let t = 0;
  for (const [text, a, b] of parts) {
    if (a > t + 0.02) steps.push({ pause: Math.round((a - t) * 1000) });
    steps.push({ text, durationMs: Math.max(120, Math.round((b - a) * 1000)) });
    t = b;
  }
  setOperatorRemark(parts.map((p) => p[0]).join('').trim(), { ...opts, voiceUrl: `/voices/${id}.mp3`, steps });
}
