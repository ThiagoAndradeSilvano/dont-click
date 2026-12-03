// Registro central dos 6 Contos, Leitor de Livros (Última Página) e Estante Final dos 6 Livros!
import { runStory1Burocracia } from './story1_burocracia.js';
import { runStory2Princesa } from './story2_princesa.js';
import { runStory3SerraGelada } from './story3_serragelada.js';
import { runStory4Aposentado } from './story4_aposentado.js';
import { runStory5Toca } from './story5_toca.js';
import { runStory6TaChegando } from './story6_tachegando.js';
import { openBook, fadeOutBook, storyIntro, abortIntros, preloadIntro } from './storyIntro.js';

// O conto que está rodando agora (música, laço, teclas). Antes de abrir outro conto ou de pular pelo DEV, ele é desligado.
let activeCleanup = null;
let launchGen = 0;
export function stopActiveStory() {
  launchGen += 1;
  try { activeCleanup?.(); } catch {}
  activeCleanup = null;
  abortIntros();
  delete document.body.dataset.storyCur;
  document.getElementById('story-portal-overlay')?.remove();
}

export const BOOKS_META = {
  book_1: {
    id: 'book_1',
    storyId: '1',
    title: 'Fronteira da Burocracia',
    subtitle: 'Livro I // Crônicas de Vostok-Cinza',
    themeClass: 'book-theme-sepia',
    prologuePages: [
      {
        heading: 'Capítulo I — A Grande Divisão das Quatro Nações',
        text: 'No inverno de 1953, após a Guerra do Carvão, as quatro potências — República de Vostok, União de Karst, Principado de Alvor e Costa de Salina — ergueram uma muralha de concreto armado cortando o continente.',
      },
      {
        heading: 'Capítulo II — O Posto 04 de Estrada-Morta',
        text: 'Apenas uma passagem permaneceu aberta na fronteira leste: o Posto 04. O antigo inspetor desapareceu na calada da noite deixando um carimbo sujo de tinta seca, uma lanterna quebrada e três gavetas trancadas.',
      },
      {
        heading: 'Capítulo III — Sua Convocação Oficial',
        text: 'Seu nome foi sorteado pelo Comitê Central — o mesmo que barrou sua apresentação de setembro — para assumir a cabine sob nevasca pelos próximos cinco dias. Lá fora, contrabandistas, desertores, diplomatas clandestinos e fugitivos já formam fila sob os holofotes. Ninguém cruza a grade sem o seu carimbo.',
      },
    ],
    prologue: 'No inverno cinzento da fronteira dividida, você foi convocado às pressas para assumir o Posto 04. Cinco dias de nevasca, falsificadores e segredos de Estado aguardam do outro lado do vidro.',
    summary: 'Você sobreviveu a 5 dias na cabine do Posto 04 enfrentando falsificadores de brasão, contrabandistas, fugitivos procurados e mensageiros clandestinos.',
    recordedClues: [
      '• Placa de chumbo na pasta do diplomata: 01001101 01010101 01010010 01001111',
      '• Tinta invisível no passaporte do emissário: EHUOLP · III',
    ],
    riddle: '"O chumbo fala em zeros e uns e diz O QUE era. A tinta que ninguém vê anda três passos pra trás e diz ONDE ficava. Ele ficou de pé por alguns invernos, até uma noite de novembro em que um porta-voz leu um papel que não era pra ler e disse imediatamente. Conte os invernos em que ele ficou de pé. Depois conte quantos anos tinha a boca que o derrubou. Uma conta só, de vezes."',
  },
  book_2: {
    id: 'book_2',
    storyId: '2',
    title: 'A Princesa de Papelão',
    subtitle: 'Livro II // Bastidores de Fita Crepe',
    themeClass: 'book-theme-pink',
    prologuePages: [
      {
        heading: 'Era uma vez...',
        text: 'Era uma vez, debaixo de um céu baixo que parecia lençol esticado com prendedor, um reino inteiro feito de papelão encantado. Lá, os castelos eram dobrados com fita crepe e todo o cuidado, as árvores eram pintadas com guache de estrela, e a lua, prateada e sonolenta, ficava pendurada num fio de barbante dourado.',
      },
      {
        heading: 'A peça de todas as noites',
        text: 'Toda noite, quando o sino da torre badalava, a mesma história ganhava vida. O herói montava em seu nobre corcel, atravessava a ponte do rio de celofane, enfrentava o terrível dragão e salvava a princesa no alto da torre. E então, sob uma chuva de aplausos, a cortina de veludo se fechava... até a noite seguinte.',
      },
      {
        heading: 'Você, valente herói',
        text: 'E é aqui que você entra, valente herói. Sua armadura brilha feito papel-alumínio ao luar, e sua espada, uma régua encantada de trinta centímetros pintada de prata, nunca foi usada. Esta é a sua primeira noite no reino.',
      },
      {
        heading: 'O feitiço do cansaço',
        text: 'Mas, nesta noite, algo muito estranho aconteceu. Um feitiço de cansaço caiu sobre o elenco inteiro. O bardo, que sempre sonhou em ser o herói, guardou o alaúde e abriu uma pequena açaiteria. E o nobre corcel cruzou os cascos e declarou greve.',
      },
      {
        heading: 'A ponte e o troll',
        text: 'Na ponte, o velho troll trocou o pedágio por uma gravata e agora se chama Guardião dos Recursos Humanos. Ninguém atravessa o rio sem antes responder à sua misteriosa entrevista.',
      },
      {
        heading: 'Lá no alto da torre',
        text: 'Lá no alto, o dragão espirra sem parar, enfeitiçado pelo pó do cenário. O elevador encantado da torre adormeceu sem luz. E a princesa... ah, a princesa encontrou um espelho mágico que conversa com milhões de pessoas. Ela não quer mais ser salva. Ela deseja, de todo o coração, um açaí de quinhentos mililitros.',
      },
      {
        heading: 'A sua missão',
        text: 'Sua missão, valente herói, é levar este conto até o seu final feliz. Converse com cada habitante do reino, guarde na mochila os tesouros que encontrar pelo caminho e ofereça a cada um aquilo que o seu coraçãozinho pede. Uma cena de cada vez, até o topo da torre.',
      },
      {
        heading: 'O segredo dos bastidores',
        text: 'E, se tiver olhos atentos, espie atrás do cenário. Contam os mais antigos que ali existe uma câmara escura, guardando fotografias de um tempo esquecido que revelam como esta história começou de verdade. Muito antes de Paris. Muito antes do cinema.',
      },
      {
        heading: 'E assim começa...',
        text: 'Então ajeite a armadura, segure firme a sua régua e respire fundo. As velas estão acesas, a plateia está em silêncio... e a nossa história vai começar.',
      },
    ],
    prologue: 'Um reino cenográfico em greve geral: atravesse 7 cenários interativos, use os itens do seu alforje e não deixe de investigar a câmara escura nos bastidores.',
    summary: 'Você superou os 7 cenários do Reino de Papelão — do sindicato equino e do RH do Troll até o dragão asmático, os disjuntores 220V e a cobertura da Princesa.',
    recordedClues: [
      '• Folha rasgada, Paris: « il s\'en trouva sept ».',
      '• Latão no pescoço do dragão: #0x2F.',
      '• Negativo 02. Escuro demais pra ser só uma foto ruim.',
    ],
    evidenceDownload: {
      url: '/story2/negativo_torre_02.png',
      filename: 'negativo_torre_02.png',
      label: '⬇ negativo_torre_02.png',
    },
    riddle: '"Antes da roca de Paris, houve uma farpa em Nápoles.<br/>A foto escura sabe o ano, mas só conta pra quem acende a luz.<br/>O que ela não mostra em cor, guarda em letra."',
  },
  book_3: {
    id: 'book_3',
    storyId: '3',
    title: 'Hotel Serra Gelada',
    subtitle: 'Livro III // Pré-renderizado, 1998',
    themeClass: 'book-theme-noir',
    prologuePages: [
      {
        heading: 'Capítulo I — O Hotel Fechado',
        text: 'O Hotel Serra Gelada abriu no inverno de 1958 com baile, orquestra e neve de cartão-postal. Fechou no réveillon de um ano que ninguém da cidade gosta de dizer, e desde então só abre a porta pro caseiro.',
      },
      {
        heading: 'Capítulo II — O Contrato',
        text: 'O gerente precisa de alguém que fique até setembro: ligar a caldeira, varrer o salão, não deixar a neve entrar. O salário é bom, a comida tá na despensa. O último que aceitou o serviço deixou uma pasta de folhas datilografadas e nenhum endereço.',
      },
      {
        heading: 'Capítulo III — A Estrada Fechou',
        text: 'A nevasca fechou a serra na mesma tarde. O telefone não completa ligação nenhuma, só chia. Um molho de chaves pesado no bolso e, atrás do balcão, um único retrato antigo de casal sorrindo na neve com os rostos gastos pelo tempo. O hotel está vazio. Mesmo assim, alguém pôs a mesa do jantar.',
      },
    ],
    prologue: 'Um hotel de serra fechado, neve até a janela e um único caseiro com um molho de chaves. O último que aceitou o serviço deixou uma pasta de folhas datilografadas e nenhum endereço.',
    summary: 'Você sobreviveu a um inverno inteiro no Hotel Serra Gelada, saiu do labirinto pisando nas próprias pegadas e descobriu que sempre foi o caseiro.',
    recordedClues: [
      '• O espelho em frente à porta sem número mostrou uma plaquinha que a porta não tem.',
      '• A pasta do caseiro: dez folhas, a mesma frase, nenhuma igual.',
    ],
    riddle: '"O espelho só fala ao contrário.<br/>A máquina só soletra errando.<br/>O número que o vidro disse, a casa que a fita soletra pediu pra esquecer.<br/>O homem da câmera, educado, abriu uma porta que a casa nunca teve."',
  },
  book_4: {
    id: 'book_4',
    storyId: '4',
    title: 'O Aposentado',
    subtitle: 'Livro IV // Noite de Pagamento',
    themeClass: 'book-theme-noir',
    prologuePages: [
      {
        heading: 'Capítulo I — O Homem que Parou',
        text: 'Ele não é o Homem do Saco. Ele é quem você manda pra pegar o Homem do Saco. Ou era: faz cinco anos que guardou o terno, enterrou a Lena e ficou só com duas coisas dela — um Opala preto e um vira-lata caramelo chamado Moeda.',
      },
      {
        heading: 'Capítulo II — A Família Peixoto',
        text: 'O filho do velho Peixoto achou o Opala bonito. Levou o carro pro desmanche e levou o cachorro de troféu pro iate do pai, o Gigante II, ancorado no Guarujá. Ninguém avisou a família de quem era o carro.',
      },
      {
        heading: 'Capítulo III — Noite de Pagamento',
        text: 'Hoje à noite um aposentado desenterra o que tinha guardado no porão. O Hotel Palácio já preparou o quarto dele. A cidade inteira já sabe. Só a família Peixoto ainda está rindo.',
      },
    ],
    prologue: 'Um matador aposentado, um Opala roubado e um vira-lata caramelo levado de troféu. Quatro capítulos de chumbo até o iate da família Peixoto.',
    summary: 'Você atravessou o desmanche, respeitou (ou não) as regras do Hotel Palácio, limpou a Boate Aquário e afundou o Gigante II pra trazer o Moeda de volta.',
    recordedClues: [
      '• Moeda de ouro da casa: de um lado o selo, do outro "14 · IV". Sem ano.',
      '• Plaquinha da coleira do Moeda: "faz aniversário junto com o Peixe".',
      '• Placa do iate: réplica do gigante que achou o gelo numa noite de 14 de abril.',
    ],
    riddle: '"A moeda guarda o dia e esconde o ano. Naquele mesmo dia nasceu um Peixe que virou rei na beira da praia; naquela mesma noite, do outro lado do mar, um gigante que não afundava achou o gelo. Os dois sabem o ano. Você também vai saber."',
  },
  book_5: {
    id: 'book_5',
    storyId: '5',
    title: 'TOCA...!',
    subtitle: 'Livro V // Edição Extra Nº 13',
    themeClass: 'book-theme-crimson',
    prologuePages: [
      {
        heading: 'Sexta-feira 13 no Saideira',
        text: 'Rua Treze, último boteco aberto do bairro. Voz e violão com o Juninho, pastel da Tia Cida, o Seu Filó no caixote de sempre e o Nonato atrás do balcão, contando os minutos pra baixar a porta.',
      },
      {
        heading: 'O Pedido',
        text: 'Lá do fundo, alguém levantou o copo e gritou o pedido de sempre. Não terminou a palavra. Ninguém terminou a noite do jeito que começou.',
      },
      {
        heading: 'Até o Sol Nascer',
        text: 'Lá fora, a rua inteira quer entrar. Não querem cérebro. Querem um pedido. Aqui dentro, uma porta de aço trancada por dentro, uma jukebox com três fichas e uma estufa de coxinha. Segura a tranca, Nonato — quem abre a porta acaba lembrando da música inteira.',
      },
    ],
    prologue: 'Sexta-feira 13 num boteco cercado de zumbi. Uma porta de aço, uma jukebox e uma estufa de coxinha até o sol nascer.',
    summary: 'Você segurou a porta do Saideira a noite inteira, acalmou a horda com a música certa e entregou o microfone pro Marquinho na hora em que o sol nasceu.',
    recordedClues: [
      '• O Marquinho jurou que o ídolo dele "nasceu faz dez mil anos".',
      '• No verso da carteirinha do fã-clube, escrito sem tinta: a festa do aniversário dele.',
    ],
    riddle: '"Ele jurava uma idade que nenhum cartório aceita. O fogo baixo leu na carteira onde e em que dia ele fazia festa. Junta o exagero com a festa e pergunta pro cartório: o ano dele é a resposta."',
  },
  book_6: {
    id: 'book_6',
    storyId: '6',
    title: 'Tá Chegando?',
    subtitle: 'Livro VI // Cartucho de 16 bits + Foto de Filme',
    themeClass: 'book-theme-crt',
    prologuePages: [
      {
        heading: 'Capítulo I — Quatro da Manhã',
        text: 'Trinta de dezembro, quatro da manhã. A perua bege tá carregada até o teto: isopor, guarda-sol, uma bicicleta amarrada atrás e uma cachorra caramelo que já enjoou antes de sair da garagem. O Júnior tirou a carta faz três semanas. O pai machucou o pé, então hoje quem dirige é o Júnior.',
      },
      {
        heading: 'Capítulo II — O Atalho',
        text: 'O pai não precisa de mapa. Ele conhece cada buraco dessa estrada, ele mesmo diz. Depois do pedágio tem um atalho que corta duas horas pra ninguém atrasar pra apresentação. A mãe pediu pra perguntar no posto. O pai disse que perguntar é pra quem não sabe.',
      },
      {
        heading: 'Capítulo III — Logo Ali',
        text: 'O rádio AM chia previsão do tempo, o caçula pergunta se tá chegando, e a placa do pastel diz dois quilômetros. A praia fica logo ali. Fica sempre logo ali.',
      },
    ],
    prologue: 'Carta de motorista com três semanas, perua lotada, isopor no colo da mãe e um pai que jura conhecer um atalho. A praia fica logo ali. Fica sempre logo ali.',
    summary: 'Você dirigiu a perua da família a noite inteira sem sair do lugar, colecionou fotos que o pai não conseguiu negar e chegou na praia no primeiro dia do ano, com uma carona que nunca tinha chegado.',
    recordedClues: [
      '• O rádio leu a previsão pra quem tá na estrada, sempre na mesma ordem.',
      '• O pai jurou de onde a estrada começa.',
      '• O álbum tem marcos de estados diferentes. O número da estrada nunca aparece.',
    ],
    riddle: '"O homem do rádio sabe a ordem da estrada melhor que o pai.<br/>O pai sabe onde ela nasce.<br/>Juntos, sabem o nome que vocês nunca leram na placa."',
  },
};

export const STORY_RUNNERS = {
  '1': runStory1Burocracia,
  '2': runStory2Princesa,
  '3': runStory3SerraGelada,
  '4': runStory4Aposentado,
  '5': runStory5Toca,
  '6': runStory6TaChegando,
};

export function openBookReaderModal(
  bookId,
  caveState,
  { apiPost, setOperatorRemark, triggerRisadaVoiceReaction, onSolved, onReplay }
) {
  const meta = BOOKS_META[bookId];
  if (!meta) return;

  document.getElementById('book-reader-modal')?.remove();
  const isSolved = Array.isArray(caveState.booksSolved) && caveState.booksSolved.includes(bookId);

  const evidenceBtnHtml = meta.evidenceDownload
    ? `
      <div style="margin-top:8px;">
        <a
          href="${meta.evidenceDownload.url}"
          download="${meta.evidenceDownload.filename}"
          style="display:inline-block; background:#18181b; color:#fde047; border:1.5px solid #fbbf24; border-radius:5px; padding:6px 11px; font-family:monospace; font-size:11.5px; font-weight:bold; text-decoration:none;"
        >${meta.evidenceDownload.label}</a>
      </div>
    `
    : '';

  const cluesHtml = Array.isArray(meta.recordedClues) && meta.recordedClues.length > 0
    ? `
      <div style="background:rgba(0,0,0,0.08); border:1.5px dashed rgba(0,0,0,0.35); border-radius:6px; padding:10px 12px; font-family:monospace; font-size:12px; line-height:1.55;">
        <div style="font-weight:bold; margin-bottom:4px; text-transform:uppercase; font-size:11px; opacity:0.85;">📌 Pistas Registradas na História:</div>
        ${meta.recordedClues.map((c) => `<div>${c}</div>`).join('')}
        ${evidenceBtnHtml}
      </div>
    `
    : '';

  const modal = document.createElement('div');
  modal.id = 'book-reader-modal';
  modal.className = 'book-modal-backdrop';
  modal.innerHTML = `
    <div class="book-open-spread ${meta.themeClass} has-spread" style="--spread:url('/cave/book_${String(bookId).replace('book_', '')}_spread.webp')">
      <div class="book-page book-page-left">
        <div>
          <div class="book-badge">${meta.subtitle}</div>
          <h2 class="book-title" style="margin-top:6px;">${meta.title}</h2>
          <p class="book-summary">${meta.summary}</p>
        </div>
        ${cluesHtml}
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div class="book-status ${isSolved ? 'solved' : 'pending'}">
            ${isSolved ? '✅ ENIGMA RESOLVIDO — PRÓXIMO LIVRO LIBERADO' : '🔒 RESOLVA A ÚLTIMA PÁGINA PARA DESTRAVAR O PRÓXIMO LIVRO'}
          </div>
          ${
            onReplay
              ? `<button type="button" id="book-replay-btn" class="book-close-btn" style="margin-top:0; font-size:11.5px;">🔄 Rejogar este Conto (Opcional)</button>`
              : ''
          }
        </div>
      </div>
      <div class="book-page book-page-right">
        <div class="book-page-num">Última Página // Enigma</div>
        <blockquote class="book-riddle">${meta.riddle}</blockquote>
        ${
          isSolved
            ? `<div class="book-solved-box">Enigma já decifrado! Guarde este livro na mochila — você vai precisar da resposta numérica dele lá na Estante Final da caverna.</div>`
            : `
              <div class="book-answer-row">
                <input type="text" id="book-riddle-input" class="book-input" placeholder="Digite o número final..." autocomplete="off" />
                <button type="button" id="book-riddle-submit" class="book-submit-btn">Validar</button>
              </div>
              <div class="book-feedback" id="book-riddle-feedback"></div>
            `
        }
        <button type="button" id="book-modal-close" class="book-close-btn">Guardar Livro na Mochila</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById('book-modal-close')?.addEventListener('click', () => modal.remove());
  document.getElementById('book-replay-btn')?.addEventListener('click', () => {
    modal.remove();
    if (onReplay) onReplay();
  });

  const inputEl = document.getElementById('book-riddle-input');
  const submitBtn = document.getElementById('book-riddle-submit');
  const feedbackEl = document.getElementById('book-riddle-feedback');

  const trySolve = async () => {
    const val = (inputEl?.value || '').trim();
    if (!val) return;
    submitBtn.disabled = true;
    const res = await apiPost('/api/cave/solve-book', { bookId, answer: val });
    submitBtn.disabled = false;

    if (res?.ok) {
      if (res.remark) setOperatorRemark(res.remark, { priority: 'action', key: true });
      modal.remove();
      if (onSolved) onSolved(res.caveState);
    } else {
      if (feedbackEl) feedbackEl.textContent = 'Resposta incorreta.';
      if (!(triggerRisadaVoiceReaction && triggerRisadaVoiceReaction())) {
        if (res?.remark) setOperatorRemark(res.remark, { priority: 'action', key: true });
      }
    }
  };

  submitBtn?.addEventListener('click', trySolve);
  inputEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') trySolve();
  });
}

// ---- ESTANTE FINAL: a estante pintada em tela cheia, os livros entram nos nichos, e no acerto ela se abre ----
// Nichos medidos na arte /cave/shelf_bg.webp (1672x941): centro em % da largura, faixa vertical em % da altura.
const SHELF_NICHE_X = [22.46, 33.52, 44.92, 56.43, 67.79, 78.83];

export function openFinalShelfModal(caveState, { apiPost, setOperatorRemark, onEscape }) {
  document.getElementById('final-shelf-modal')?.remove();

  const owned = Array.isArray(caveState.booksOwned) ? caveState.booksOwned : [];
  const solved = Array.isArray(caveState.booksSolved) ? caveState.booksSolved : [];
  const allReady = solved.length >= 6;
  const ALL = ['book_1', 'book_2', 'book_3', 'book_4', 'book_5', 'book_6'];
  const num = (bId) => bId.split('_')[1];
  const usable = (bId) => owned.includes(bId) && solved.includes(bId);

  // slots[i] = livro no nicho i (ou null). selected = livro "levantado" esperando um nicho.
  let slots = [null, null, null, null, null, null];
  let selected = null; // { bId, from: 'tray' | 'niche', idx }
  let busy = false;

  const modal = document.createElement('div');
  modal.id = 'final-shelf-modal';
  modal.className = 'fs-scene';
  modal.innerHTML = `
    <div class="fs-art">
      <img class="fs-bg" src="/cave/shelf_bg.webp" alt="" draggable="false" />
      <img class="fs-bg-open" src="/cave/shelf_bg_open.webp" alt="" draggable="false" />
      <div class="fs-niches" id="fs-niches"></div>
      <div class="fs-dust"></div>
    </div>
    <div class="fs-flash"></div>
    <div class="fs-ui">
      <p class="fs-inscription">"Do menor segredo ao maior. Cada livro sabe o número que escondia."</p>
      <div class="fs-books" id="fs-books"></div>
      <div class="fs-hint" id="fs-hint">Arraste um livro até um nicho — ou clique no livro e depois no nicho.</div>
      <div class="fs-actions">
        <button type="button" class="fs-btn fs-btn-ghost" id="fs-close">← Voltar</button>
        <button type="button" class="fs-btn fs-btn-ghost" id="fs-clear">Tirar todos</button>
        <button type="button" class="fs-btn fs-btn-go" id="fs-submit">Encaixar os livros</button>
      </div>
      <div class="fs-feedback" id="fs-feedback"></div>
    </div>
  `;

  const feedback = (t) => {
    const fb = modal.querySelector('#fs-feedback');
    if (fb) fb.textContent = t;
  };

  // ---- regras de mover ----
  const removeFromSlots = (bId) => {
    slots = slots.map((x) => (x === bId ? null : x));
  };
  // coloca o livro no nicho; se já tinha livro lá, ele vai pro lugar de onde o outro veio (troca) ou volta pra bandeja
  const placeInto = (bId, idx, fromIdx = null) => {
    const prev = slots[idx];
    removeFromSlots(bId);
    slots[idx] = bId;
    if (prev && prev !== bId && fromIdx !== null && fromIdx !== idx) slots[fromIdx] = prev;
  };
  const firstEmpty = () => slots.findIndex((x) => !x);

  const render = () => {
    const niches = modal.querySelector('#fs-niches');
    niches.innerHTML = SHELF_NICHE_X.map((x, i) => {
      const bId = slots[i];
      const isSel = selected && selected.from === 'niche' && selected.idx === i;
      return `
        <div class="fs-niche ${bId ? 'filled' : ''} ${isSel ? 'selected' : ''} ${selected && !isSel ? 'target' : ''}" data-niche="${i}" style="--x:${x}%" title="${bId ? BOOKS_META[bId].title : 'Nicho ' + (i + 1)}">
          ${bId ? `<img class="fs-niche-book" data-drag-book="${bId}" data-drag-from="niche" data-drag-idx="${i}" src="/cave/book_${num(bId)}_spine.png" alt="" draggable="false" />` : ''}
        </div>
        <span class="fs-plate" style="--x:${x}%">${i + 1}</span>`;
    }).join('');

    const books = modal.querySelector('#fs-books');
    books.innerHTML = ALL.map((bId) => {
      const m = BOOKS_META[bId];
      const hasIt = owned.includes(bId);
      const ok = usable(bId);
      const placed = slots.includes(bId);
      const isSel = selected && selected.bId === bId && selected.from === 'tray';
      const label = !hasIt ? '???' : ok ? m.title : `🔒 ${m.title}`;
      return `
        <div class="fs-book ${placed ? 'placed' : ''} ${isSel ? 'selected' : ''} ${!ok ? 'locked' : ''}" ${ok && !placed ? `data-drag-book="${bId}" data-drag-from="tray"` : ''} title="${label}">
          ${hasIt ? `<img src="/cave/book_${num(bId)}_closed.png" alt="" draggable="false" />` : '<span class="fs-book-missing">?</span>'}
          <span class="fs-book-name">${placed ? `no nicho ${slots.indexOf(bId) + 1}` : label}</span>
        </div>`;
    }).join('');

    const submit = modal.querySelector('#fs-submit');
    submit.disabled = !allReady || slots.some((x) => !x) || busy;
    const hint = modal.querySelector('#fs-hint');
    if (hint) {
      hint.textContent = selected
        ? `"${BOOKS_META[selected.bId].title}" na mão: clique num nicho${selected.from === 'niche' ? ' (ou aqui embaixo pra tirar)' : ''}.`
        : 'Arraste um livro até um nicho — ou clique no livro e depois no nicho. Duplo clique manda pro primeiro nicho vazio.';
    }
    if (!allReady) feedback(`Faltam livros: ${solved.length}/6 resolvidos.`);
  };

  // ---- clique (selecionar / colocar / trocar) ----
  const clickBook = (bId, from, idx) => {
    if (selected && selected.bId === bId) {
      selected = null; // clicar de novo larga
    } else if (selected && from === 'niche') {
      // tinha um livro na mão e clicou num nicho ocupado: troca
      placeInto(selected.bId, idx, selected.from === 'niche' ? selected.idx : null);
      selected = null;
    } else {
      selected = { bId, from, idx };
    }
    render();
  };
  const clickNiche = (idx) => {
    if (!selected) return;
    placeInto(selected.bId, idx, selected.from === 'niche' ? selected.idx : null);
    selected = null;
    render();
  };

  // ---- arrastar (mouse e dedo) ----
  let drag = null; // { bId, from, idx, x0, y0, ghost, moved }
  const DRAG_MIN = 6;

  const nicheAt = (x, y) => {
    const el = document.elementsFromPoint(x, y).find((n) => n.classList?.contains('fs-niche'));
    return el ? Number(el.getAttribute('data-niche')) : null;
  };
  const overTray = (x, y) => document.elementsFromPoint(x, y).some((n) => n.id === 'fs-books' || n.classList?.contains('fs-ui'));

  modal.addEventListener('pointerdown', (e) => {
    if (busy) return;
    const src = e.target.closest('[data-drag-book]');
    if (!src) return;
    e.preventDefault();
    drag = {
      bId: src.getAttribute('data-drag-book'),
      from: src.getAttribute('data-drag-from'),
      idx: src.hasAttribute('data-drag-idx') ? Number(src.getAttribute('data-drag-idx')) : null,
      x0: e.clientX,
      y0: e.clientY,
      ghost: null,
      moved: false,
      src,
    };
  });

  const onMove = (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < DRAG_MIN) return;
    if (!drag.moved) {
      drag.moved = true;
      selected = null;
      const g = document.createElement('img');
      g.className = 'fs-ghost';
      g.src = `/cave/book_${num(drag.bId)}_closed.png`;
      modal.appendChild(g);
      drag.ghost = g;
      drag.src.classList.add('fs-dragging-src');
      modal.classList.add('fs-is-dragging');
    }
    drag.ghost.style.left = `${e.clientX}px`;
    drag.ghost.style.top = `${e.clientY}px`;
    const over = nicheAt(e.clientX, e.clientY);
    modal.querySelectorAll('.fs-niche').forEach((n) => n.classList.toggle('drop-over', Number(n.getAttribute('data-niche')) === over));
  };

  const endDrag = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    modal.classList.remove('fs-is-dragging');
    if (!d.moved) {
      // foi só um clique
      clickBook(d.bId, d.from, d.idx);
      return;
    }
    d.ghost?.remove();
    const target = nicheAt(e.clientX, e.clientY);
    if (target !== null) {
      placeInto(d.bId, target, d.from === 'niche' ? d.idx : null);
    } else if (d.from === 'niche' && overTray(e.clientX, e.clientY)) {
      removeFromSlots(d.bId); // arrastou de volta pra bandeja
    }
    render();
  };
  const onCancel = () => {
    if (!drag) return;
    drag.ghost?.remove();
    drag = null;
    modal.classList.remove('fs-is-dragging');
    render();
  };
  // o arraste escuta a janela toda (sem capturar o ponteiro, pra clique e duplo clique continuarem achando o livro)
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', onCancel);
  const cleanup = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', endDrag);
    window.removeEventListener('pointercancel', onCancel);
  };

  // clique em nicho vazio (com livro na mão) / duplo clique na bandeja / clique fora pra largar
  modal.addEventListener('click', (e) => {
    if (busy) return;
    const niche = e.target.closest('.fs-niche');
    if (niche && !niche.classList.contains('filled')) {
      clickNiche(Number(niche.getAttribute('data-niche')));
      return;
    }
    if (selected && selected.from === 'niche' && e.target.closest('#fs-books') && !e.target.closest('[data-drag-book]')) {
      removeFromSlots(selected.bId);
      selected = null;
      render();
    }
  });
  modal.addEventListener('dblclick', (e) => {
    if (busy) return;
    const book = e.target.closest('.fs-book[data-drag-book]');
    if (!book) return;
    const i = firstEmpty();
    if (i < 0) return;
    placeInto(book.getAttribute('data-drag-book'), i);
    selected = null;
    render();
  });

  modal.querySelector('#fs-close').addEventListener('click', () => {
    if (busy) return;
    cleanup();
    modal.remove();
  });
  modal.querySelector('#fs-clear').addEventListener('click', () => {
    if (busy) return;
    slots = [null, null, null, null, null, null];
    selected = null;
    feedback('');
    render();
  });
  modal.querySelector('#fs-submit').addEventListener('click', async () => {
    if (busy || slots.some((x) => !x)) return;
    busy = true;
    selected = null;
    render();
    const res = await apiPost('/api/cave/solve-shelf', { order: slots });
    if (res?.ok) {
      // a estante racha ao meio e abre: tremor, luz do corredor, e só então a caverna acaba
      modal.classList.remove('fs-wrong');
      modal.classList.add('fs-opening');
      if (res.remark) setOperatorRemark(res.remark, { priority: 'urgent' });
      setTimeout(() => modal.classList.add('fs-gone'), 2600);
      setTimeout(() => {
        cleanup();
        modal.remove();
        if (onEscape) onEscape();
      }, 3300);
      return;
    }
    busy = false;
    modal.classList.remove('fs-wrong');
    void modal.offsetWidth;
    modal.classList.add('fs-wrong');
    feedback('A estante rangeu... e não se moveu.');
    if (res?.remark) setOperatorRemark(res.remark, { priority: 'action', key: true });
    render();
  });

  render();
  document.body.appendChild(modal);
  requestAnimationFrame(() => modal.classList.add('fs-in'));
}

// Cor de couro / dourado / luz de cada livro (a capa e o clarão da entrada seguem o conto)
const BOOK_SKINS = {
  1: { leather: '#4a5236', gold: '#c8a060', light: '#f0e6c8' },
  2: { leather: '#d77aa0', gold: '#f4c84a', light: '#ffd6ec' },
  3: { leather: '#1f3a2c', gold: '#c8a040', light: '#e8f0e0' },
  4: { leather: '#151515', gold: '#c8a040', light: '#ffe2b0' },
  5: { leather: '#1f8fb0', gold: '#f7d23c', light: '#ffe58a' },
  6: { leather: '#d8c49a', gold: '#e07a3a', light: '#ffd27a' },
};

// Abertura de cada conto (título com o visual do conto + a historinha que o jogador passa).
// O Livro III tem a própria (o hotel); o V já tem a capa de gibi, então só ganha as páginas.
const INTROS = {
  1: { theme: 'fronteira', kicker: 'crônicas de vostok-cinza · inverno de 1953', titleLines: ['FRONTEIRA', 'DA BUROCRACIA'], sub: 'POSTO 04' },
  2: { theme: 'fadas', kicker: 'era uma vez, num reino de papelão...', titleLines: ['A Princesa', 'de Plástico'], sub: '— bastidores de papelão —' },
  4: { theme: 'noir', kicker: 'uma noite de pagamento', titleLines: ['O APOSENTADO'], sub: 'HOTEL PALÁCIO · HÁ VAGAS', tagline: 'ele tinha parado. aí levaram o cachorro.' },
  5: { theme: 'gibi', skipTitle: true },
  6: { theme: 'cartucho', kicker: '30 · 12 · 1994', titleLines: ['TÁ', 'CHEGANDO?'], sub: 'APERTE START', tagline: '1 MOTORISTA · 4 PASSAGEIROS · 1 CACHORRA', foot: '© 1994 PERUA SOFT · LICENCIADO PRA FAMÍLIA' },
};

// A primeira reação do log a cada conto acontece na abertura, não quando o jogo começa:
// conto I quando a tela de título aparece; conto II na primeira página da historinha (o reino de papelão, todo rosa).
const ENTRY_LOG = {
  1: {
    at: 'title',
    delay: 1800,
    say(sor, duck) {
      duck(7000);
      sor('que lugar gelado do caralho é esse?! ...cê me puxou pra dentro da porra de um livro, mano?!', {
        delayBefore: 120,
        priority: 'urgent',
        voiceUrl: '/voices/story1_entrada.mp3',
        steps: [
          { text: 'que lugar gelado do caralho é esse?! ', durationMs: 2450 },
          { pause: 200 },
          { text: '...cê me puxou pra dentro da porra de um livro, mano?!', durationMs: 2850 },
        ],
      });
    },
  },
  2: {
    at: 0,
    delay: 650,
    async say(sor, duck) {
      const hasVoice = await fetch('/voices/story2_entrada.mp3', { method: 'HEAD' })
        .then((r) => r.ok && (r.headers.get('content-type') || '').includes('audio'))
        .catch(() => false);
      if (hasVoice) {
        duck(8500);
        // Cravado no envelope real do story2_entrada.mp3 (7.16s)
        sor('puta merda, agora é teatrinho de papelão colado com fita crepe?! vê se não demora nessa bosta rosa, mano.', {
          priority: 'urgent',
          delayBefore: 120,
          voiceUrl: '/voices/story2_entrada.mp3',
          steps: [
            { pause: 60 },
            { text: 'puta merda, ', durationMs: 580 },
            { pause: 160 },
            { text: 'agora é ', durationMs: 420 },
            { pause: 240 },
            { text: 'teatrinho de papelão colado com fita crepe?! ', durationMs: 2740 },
            { pause: 480 },
            { text: 'vê se não demora nessa bosta rosa, mano.', durationMs: 2020 },
          ],
        });
      } else {
        sor('puta merda, saímos duma guarita gelada direto pra um teatrinho de papelão colado com fita crepe?! vê se acha logo o livro dessa bosta rosa.', { priority: 'urgent' });
      }
    },
  },
};

export async function launchStory(storyId, ctx) {
  const runner = STORY_RUNNERS[String(storyId)];
  if (!runner) return;
  const meta = BOOKS_META[`book_${storyId}`];
  stopActiveStory();
  const gen = launchGen;
  ctx.clearTimers();
  const app = document.getElementById('app');
  if (!app) return;
  const skin = BOOK_SKINS[storyId] || BOOK_SKINS[1];
  if (INTROS[storyId]) preloadIntro(INTROS[storyId].theme);
  const backToCave = () => {
    delete document.body.dataset.storyCur;
    ctx.returnToCave(ctx.caveState);
  };

  // 1) o livro fechado flutua no escuro vazando luz; no clique a capa abre e a luz toma a tela
  const ov = await openBook({ storyId, title: meta?.title, subtitle: meta?.subtitle, skin, onCancel: backToCave });
  if (gen !== launchGen) return;
  document.body.dataset.storyCur = String(storyId);

  // fala de entrada do log durante a abertura (se o jogador pular antes, o próprio conto fala quando começar)
  const E = ENTRY_LOG[storyId];
  let entryLogPlayed = false;
  const fireEntry = (duck) => {
    if (!E || entryLogPlayed || gen !== launchGen) return;
    entryLogPlayed = true;
    setTimeout(() => { if (gen === launchGen) E.say(ctx.setOperatorRemark, duck); }, E.delay);
  };

  const start = () => runner({
    app,
    ...ctx,
    entryLogPlayed,
    registerCleanup: (fn) => { let ran = false; activeCleanup = () => { if (ran) return; ran = true; fn(); }; },
    returnToCave: (...args) => { activeCleanup = null; delete document.body.dataset.storyCur; ctx.returnToCave(...args); },
    finishStory: async () => {
      activeCleanup = null;
      delete document.body.dataset.storyCur;
      const res = await ctx.apiPost('/api/cave/complete-story', { storyId: String(storyId) });
      const updatedCave = res?.caveState || ctx.caveState;
      ctx.returnToCave(updatedCave, { justEarnedBook: `book_${storyId}`, remark: res?.remark });
    },
  });

  // 2) da luz sai a tela de título do conto e a historinha; o conto começa quando o jogador entra
  const intro = INTROS[storyId];
  if (!intro) { start(); fadeOutBook(ov); return; }
  const pages = (meta?.prologuePages || []).map((p) => ({ kicker: p.heading, text: p.text }));
  const done = storyIntro({
    ...intro,
    pages,
    onBack: backToCave,
    onTitle: E?.at === 'title' ? fireEntry : undefined,
    onPage: typeof E?.at === 'number' ? (i, duck) => { if (i === E.at) fireEntry(duck); } : undefined,
  });
  fadeOutBook(ov);
  await done;
  if (gen !== launchGen) return;
  start();
}
