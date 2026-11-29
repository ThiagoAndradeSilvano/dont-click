// Registro central dos 6 Contos, Leitor de Livros (Última Página) e Estante Final dos 6 Livros!
import { runStory1Burocracia } from './story1_burocracia.js';
import { runStory2Princesa } from './story2_princesa.js';
import { runStory3SerraGelada } from './story3_serragelada.js';
import { runStory4Aposentado } from './story4_aposentado.js';
import { runStory5Toca } from './story5_toca.js';
import { runStory6TaChegando } from './story6_tachegando.js';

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
        text: 'Seu nome foi sorteado pelo Ministério da Ordem Territorial para assumir a cabine sob nevasca pelos próximos cinco dias. Lá fora, contrabandistas, desertores, diplomatas clandestinos e fugitivos já formam fila sob os holofotes. Ninguém cruza a grade sem o seu carimbo.',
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
    title: 'A Princesa de Plástico',
    subtitle: 'Livro II // Bastidores de Papelão',
    themeClass: 'book-theme-pink',
    prologuePages: [
      {
        heading: 'Capítulo I — O Reino que Entrou em Greve',
        text: 'Por gerações, os figurantes do Vale Cor-de-Rosa repetiram o mesmo teatrinho: o bardo cantava, o cavalo galopava, o dragão cuspia fogo e a princesa suspirava no alto da torre.',
      },
      {
        heading: 'Capítulo II — A Farsa de Papelão',
        text: 'Até o dia em que os bastidores ruíram. O corcel abriu dissidência sindical, um troll de RH montou pedágio corporativo na ponte levadiça, o dragão desenvolveu rinite crônica ao pó do cenário e a princesa virou influenciadora viciada em açaí.',
      },
      {
        heading: 'Capítulo III — O Negativo Esquecido Atrás do Cenário',
        text: 'Dizem que, escondido na câmara escura atrás das torres de papelão, repousa um negativo fotográfico negro que aponta para a verdadeira e sombria origem do conto — muito antes de Paris e de Hollywood.',
      },
    ],
    prologue: 'Um reino cenográfico em greve geral: atravesse 7 cenários interativos, use os itens do seu alforje e não deixe de investigar a câmara escura nos bastidores.',
    summary: 'Você superou os 7 cenários do Reino de Plástico — do sindicato equino e do RH do Troll até o dragão asmático, os disjuntores 220V e a cobertura da Princesa.',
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
        text: 'A nevasca fechou a serra na mesma tarde. O telefone não completa ligação nenhuma, só chia. Um molho de chaves pesado no bolso. O hotel está vazio. O hotel está sempre vazio. Mesmo assim, alguém pôs a mesa do jantar.',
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
        text: 'Ele não é o Homem do Saco. Ele é quem você manda pra pegar o Homem do Saco. Ou era: faz cinco anos que guardou o terno, enterrou a Lúcia e ficou só com duas coisas dela — um Opala preto e um vira-lata caramelo chamado Moeda.',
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
        text: 'Lá fora, a rua inteira quer entrar. Não querem cérebro. Querem um pedido. Aqui dentro, uma porta de aço, uma jukebox com três fichas e uma estufa de coxinha. Segura, Nonato.',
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
        text: 'O pai não precisa de mapa. Ele conhece cada buraco dessa estrada, ele mesmo diz. Depois do pedágio tem um atalho que corta duas horas. A mãe pediu pra perguntar no posto. O pai disse que perguntar é pra quem não sabe.',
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
    <div class="book-open-spread ${meta.themeClass}">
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
          ${bId ? `<img class="fs-niche-book" data-drag-book="${bId}" data-drag-from="niche" data-drag-idx="${i}" src="/cave/book_${num(bId)}_closed.png" alt="" draggable="false" />` : ''}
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
  1: { leather: '#6b3a1f', gold: '#e8c46a', light: '#f5e6c8' },
  2: { leather: '#7a2257', gold: '#f9c5e0', light: '#ffd6ec' },
  3: { leather: '#22303c', gold: '#c8d4de', light: '#e8f0f6' },
  4: { leather: '#151515', gold: '#c8a040', light: '#ffe2b0' },
  5: { leather: '#1f6f86', gold: '#f7d23c', light: '#ffe58a' },
  6: { leather: '#c8b088', gold: '#c2457a', light: '#ffd27a' },
};

// Sons da entrada no livro (Web Audio, sem arquivo)
let bookAudio = null;
function bookCtx() {
  try {
    if (!bookAudio) bookAudio = new (window.AudioContext || window.webkitAudioContext)();
    if (bookAudio.state === 'suspended') bookAudio.resume();
    return bookAudio;
  } catch {
    return null;
  }
}
function bookNoise(dur, { freq = 1800, q = 0.8, vol = 0.1, type = 'bandpass', delay = 0 } = {}) {
  const ctx = bookCtx();
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(ctx.destination);
  src.start(t0);
}
const bookSfx = {
  open() {
    bookNoise(0.5, { freq: 260, q: 0.6, vol: 0.12, type: 'lowpass' });
    bookNoise(0.35, { freq: 900, q: 3, vol: 0.05, delay: 0.25 });
  },
  page() {
    bookNoise(0.18, { freq: 2600, q: 0.7, vol: 0.08 });
  },
  riffle() {
    for (let i = 0; i < 7; i++) bookNoise(0.07, { freq: 2200 + i * 150, q: 0.9, vol: 0.06, delay: i * 0.075 });
  },
  dive() {
    const ctx = bookCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(180, t0);
    o.frequency.exponentialRampToValueAtTime(880, t0 + 0.9);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + 1.15);
    bookNoise(1.0, { freq: 1200, q: 0.4, vol: 0.07, delay: 0.1 });
  },
};

export function launchStory(storyId, ctx) {
  const runner = STORY_RUNNERS[String(storyId)];
  if (!runner) return;

  const meta = BOOKS_META[`book_${storyId}`];
  ctx.clearTimers();
  const app = document.getElementById('app');
  if (!app) return;

  document.getElementById('story-portal-overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'story-portal-overlay';
  overlay.className = 'story-portal-overlay bk-portal';
  const skin = BOOK_SKINS[storyId] || BOOK_SKINS[1];
  overlay.style.setProperty('--bk-leather', skin.leather);
  overlay.style.setProperty('--bk-gold', skin.gold);
  overlay.style.setProperty('--bk-light', skin.light);

  const pages = Array.isArray(meta?.prologuePages) && meta.prologuePages.length > 0
    ? meta.prologuePages
    : [{ heading: 'Prólogo', text: meta?.prologue || '' }];
  let pageIdx = 0;
  let started = false;
  let turning = false;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const pageHtml = (i) => `
    <div class="bk-page-hdr">${pages[i].heading || `Página ${i + 1}`}</div>
    <p class="bk-page-text">${pages[i].text}</p>
    <div class="bk-page-num">— ${i + 1} —</div>`;

  overlay.innerHTML = `
    <div class="bk-sub">${meta?.subtitle || ''}</div>
    <div class="bk-stage" id="bk-stage">
      <div class="bk closed" id="bk">
        <div class="bk-base"></div>
        <div class="bk-right" id="bk-right">${pageHtml(0)}</div>
        <div class="bk-cover" id="bk-cover">
          <div class="bk-face bk-front">
            <div class="bk-front-frame">
              <div class="bk-front-orn">✦</div>
              <div class="bk-front-title">${meta?.title || ''}</div>
              <div class="bk-front-orn">✦</div>
            </div>
          </div>
          <div class="bk-face bk-back">
            <img class="bk-emblem" src="/cave/book_${storyId}_closed.png" alt="" />
            <div class="bk-back-title">${meta?.title || ''}</div>
            <div class="bk-back-sub">${meta?.subtitle || ''}</div>
          </div>
        </div>
        <div class="bk-glow" id="bk-glow"></div>
      </div>
    </div>
    <div class="bk-controls" id="bk-controls"></div>
    <div class="bk-flash" id="bk-flash"></div>
  `;

  const book = overlay.querySelector('#bk');
  const right = overlay.querySelector('#bk-right');
  const controls = overlay.querySelector('#bk-controls');

  const renderControls = () => {
    const isLast = pageIdx >= pages.length - 1;
    controls.innerHTML = `
      ${pageIdx > 0 ? '<button type="button" class="story-portal-enter-btn bk-btn-ghost" id="portal-prev-btn">← Voltar</button>' : ''}
      ${
        !isLast
          ? `<button type="button" class="story-portal-enter-btn" id="portal-next-btn">Virar Página (${pageIdx + 1}/${pages.length}) →</button>`
          : '<button type="button" class="story-portal-enter-btn bk-btn-enter" id="portal-open-btn">📖 Entrar na História</button>'
      }`;
    controls.querySelector('#portal-prev-btn')?.addEventListener('click', () => turnTo(pageIdx - 1));
    controls.querySelector('#portal-next-btn')?.addEventListener('click', () => turnTo(pageIdx + 1));
    controls.querySelector('#portal-open-btn')?.addEventListener('click', openAndEnter);
  };

  // Vira a folha de verdade: a página velha gira em volta da lombada e a nova está embaixo
  const turnTo = (next) => {
    if (turning || started || next < 0 || next >= pages.length || next === pageIdx) return;
    turning = true;
    bookSfx.page();
    const forward = next > pageIdx;
    const leaf = document.createElement('div');
    leaf.className = `bk-leaf ${forward ? 'fwd' : 'back'}`;
    leaf.innerHTML = `<div class="bk-face bk-leaf-front">${forward ? pageHtml(pageIdx) : pageHtml(next)}</div><div class="bk-face bk-leaf-back"></div>`;
    pageIdx = next;
    if (forward) right.innerHTML = pageHtml(pageIdx);
    book.appendChild(leaf);
    renderControls();
    const done = () => {
      if (!forward) right.innerHTML = pageHtml(pageIdx);
      leaf.remove();
      turning = false;
    };
    if (reduce) done();
    else setTimeout(done, 620);
  };
  right.addEventListener('click', () => turnTo(pageIdx + 1));

  const openAndEnter = () => {
    if (started) return;
    started = true;
    controls.classList.add('bk-hide');
    overlay.classList.add('bk-diving');

    // 1) as folhas passam rápido
    bookSfx.riffle();
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        const leaf = document.createElement('div');
        leaf.className = 'bk-leaf fwd fast';
        leaf.innerHTML = '<div class="bk-face bk-leaf-front"></div><div class="bk-face bk-leaf-back"></div>';
        book.appendChild(leaf);
        setTimeout(() => leaf.remove(), 420);
      }, i * 75);
    }

    // 2) a lombada acende e a câmera mergulha na luz
    setTimeout(() => {
      bookSfx.dive();
      overlay.classList.add('bk-dive');
    }, reduce ? 0 : 520);

    // 3) com a tela tomada pela luz, o conto já começa por baixo; depois a luz vai embora
    setTimeout(() => {
      runner({
        app,
        ...ctx,
        finishStory: async () => {
          const res = await ctx.apiPost('/api/cave/complete-story', { storyId: String(storyId) });
          const updatedCave = res?.caveState || ctx.caveState;
          ctx.returnToCave(updatedCave, { justEarnedBook: `book_${storyId}`, remark: res?.remark });
        },
      });
      overlay.classList.add('bk-out');
      setTimeout(() => overlay.remove(), 900);
    }, reduce ? 200 : 1620);
  };

  renderControls();
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('active'));
  // a capa abre sozinha logo que o livro aparece
  setTimeout(() => {
    if (started) return;
    bookSfx.open();
    book.classList.remove('closed');
    book.classList.add('open');
  }, reduce ? 0 : 450);
}
