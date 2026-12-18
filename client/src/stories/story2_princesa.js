// ============================================================================
// CONTO 2: A PRINCESA DE PLÁSTICO — TEATRO REAL DE COMPENSADO & PAPELÃO
// Palco teatral interativo Point-and-Click (clique direto nos atores/objetos no palco + barra de apoio),
// suporte híbrido automático para PNGs recortados (`/story2/chars/*` e `/story2/scenes/*`) + ilustrações
// ricas em camadas estilo Paper Mario/Fantoche Recortado, balões de fala vivos no palco, Alforje equipável
// e Enigma Multi-Camadas "Don't Believe His Lies" (Negativo Escuro + Bloco de Notas + URL `/1697` -> `/talia`).
// ============================================================================

import { playBgm, stopBgm } from '../soundtracks.js';

export function runStory2Princesa({
  app,
  setOperatorRemark,
  triggerRisadaVoiceReaction,
  resetIdleChillTimer,
  playBeep,
  finishStory,
  returnToCave,
  caveState,
  entryLogPlayed = false,
  registerCleanup,
}) {
  document.body.className = 'story-mode-2';
  document.title = 'naoclique // a princesa de papelão';
  if (resetIdleChillTimer) resetIdleChillTimer();
  playBgm('story2', { fadeInSec: 1.6 });

  let isAlive = true;
  let scrollSeq = 0;
  let bubbleTimer = null;

  // ---- ÁUDIO SINTÉTICO PRÓPRIO DO TEATRO DE PAPELÃO ----
  let s2Audio = null;
  registerCleanup?.(() => {
    isAlive = false;
    if (bubbleTimer) clearTimeout(bubbleTimer);
    stopBgm(0.4);
    try { s2Audio?.close(); } catch {}
  });
  function getAudio() {
    try {
      if (!s2Audio) {
        const AC = window.AudioContext || window.webkitAudioContext;
        s2Audio = new AC();
      }
      if (s2Audio.state === 'suspended') s2Audio.resume();
      return s2Audio;
    } catch {
      return null;
    }
  }

  function playToyFanfare(ok = true) {
    const ctx = getAudio();
    if (!ctx) return;
    const notes = ok ? [523.25, 659.25, 783.99] : [311.13, 233.08];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = ok ? 'triangle' : 'sawtooth';
      const t = ctx.currentTime + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.065, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  function playSneezeBurst() {
    const ctx = getAudio();
    if (!ctx) return;
    const dur = 0.26;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 920;
    const g = ctx.createGain();
    g.gain.value = 0.16;
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  function playCardboardCreak() {
    const ctx = getAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(115, ctx.currentTime + 0.07);
    g.gain.setValueAtTime(0.04, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.075);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  }

  // ---- ESTADO COMPLETO DO AVENTUREIRO NO CONTO 2 ----
  const st = {
    room: 'tavern',
    unlockedRooms: new Set(['tavern', 'stable']),
    coins: 60,
    selectedItem: null,
    bag: [],
    actorMood: 'normal', // 'normal' | 'happy' | 'angry'

    mugChecked: false,
    boughtCarrot: false,
    boughtAcai: false,
    boughtRuler: false,

    horseSigned: false,
    horseFed: false,
    saddleBagChecked: false,

    rhPassed: false,
    rhStep: 0,

    medBoxOpened: false,
    scriptRead: false,
    negativeFound: false,

    curtainOpened: false,
    dustLevel: 90,
    dragonAllergy: 100,
    dragonAsleep: false,
    collarInspected: false,

    breakers: [false, true, false, false], // meta: 110 + 75 + 35 = 220V (ON, OFF, ON, ON)
    elevatorPowered: false,
    elevatorUnlocked: false,

    guardCleared: false,

    // conversa de RPG: quantas vezes xingou cada um, taxa de grosseria do bardo, princesa te bloqueou
    insults: { bardo: 0, cavalo: 0, troll: 0, dragao: 0, princesa: 0 },
    usedTalks: new Set(),
    bardTax: 0,
    princessBlocked: false,
    loggedInsult: false,
  };

  const ITEMS_DB = {
    regua: { id: 'regua', icon: '📏', name: 'Espada de Régua', desc: 'Uma régua de 30cm pintada de prata. É a "espada" do herói.' },
    cenoura: { id: 'cenoura', icon: '🥕', name: 'Cenoura', desc: 'O cavalo só volta a trabalhar se ganhar uma.' },
    termo_clt: { id: 'termo_clt', icon: '📋', name: 'Papel do Acordo', desc: 'O contrato que o cavalo quer assinar antes de trabalhar.' },
    acai: { id: 'acai', icon: '🥣', name: 'Açaí 500ml', desc: 'O pedido da Princesa. Sem isso ela nem abre a porta.' },
    cracha_rh: { id: 'cracha_rh', icon: '🪪', name: 'Crachá de Herói', desc: 'O Troll te deu depois da entrevista. Serve em leitor de crachá.' },
    lenco: { id: 'lenco', icon: '🧻', name: 'Lenço', desc: 'Bom pra limpar poeira.' },
    neosoro: { id: 'neosoro', icon: '💧', name: 'Remédio de Nariz', desc: 'Desentope nariz de dragão. Só funciona se não tiver poeira no ar.' },
    roteiro_1697: {
      id: 'roteiro_1697',
      icon: '📜',
      name: 'Nota da Câmara Escura',
      desc: 'Bilhete do fotógrafo: "Aumente o brilho/exposição do negativo até revelar. Códigos com 0x estão em hexadecimal (passe p/ decimal)."',
    },
    placa_hex: {
      id: 'placa_hex',
      icon: '🏷️',
      name: 'Coleira Nº 0x2F',
      desc: 'Placa de latão do Dragão: "LOTE MECÂNICO #0x2F — Voltagem Auxiliar: 220V".',
    },
    negativo_02: {
      id: 'negativo_02',
      icon: '🎞️',
      name: 'Negativo Escuro #02',
      desc: 'Chapa subexposta, quase toda preta. Ninguém pendura no varal uma foto que não tem nada... ou tem?',
    },
  };

  const hasItem = (id) => st.bag.includes(id);
  // Itens que dá pra entregar pra alguém (as pistas do enigma ficam de fora pra não poluir o menu)
  const GIVEABLE = ['cenoura', 'termo_clt', 'acai', 'cracha_rh', 'lenco', 'neosoro', 'regua'];
  const addItem = (id) => {
    if (!st.bag.includes(id)) st.bag.push(id);
  };
  // item entregue sai da mochila
  const removeItem = (id) => {
    st.bag = st.bag.filter((x) => x !== id);
    if (st.selectedItem === id) st.selectedItem = null;
  };

  const ROOMS_ORDER = [
    { id: 'tavern', short: '1. Taverna', icon: '🍺' },
    { id: 'stable', short: '2. Estábulo', icon: '🐴' },
    { id: 'bridge', short: '3. Ponte RH', icon: '💼' },
    { id: 'backstage', short: '4. Bastidores', icon: '🎞️' },
    { id: 'dragon', short: '5. Dragão', icon: '🐉' },
    { id: 'elevator', short: '6. Casa Máq.', icon: '⚡' },
    { id: 'penthouse', short: '7. Torre Real', icon: '👑' },
  ];

  app.innerHTML = `
    <div class="story-shell s2-shell">
      <div class="operator-feed story-main-log">
        <span class="operator-tag">log</span>
        <span id="operator-msg"></span>
      </div>

      <div class="s2-topbar">
        <button type="button" class="story-back-btn" id="s2-back">← Voltar para a Caverna</button>
        <div class="s2-map-bar" id="s2-map-bar"></div>
        <div class="s2-wallet" id="s2-wallet">🪙 60 Moedas</div>
      </div>

      <div class="s2-main-grid">
        <div class="s2-stage-panel">
          <div class="s2-room-header" id="s2-room-header"></div>

          <div class="s2-theater-proscenium">
            <div class="s2-curtain-valance"></div>
            <div class="s2-curtain-side left"></div>
            <div class="s2-curtain-side right"></div>
            <div class="s2-stage-bubble" id="s2-stage-bubble"></div>
            <div class="s2-scene-canvas" id="s2-scene-canvas"></div>
            <div class="s2-stage-floor"></div>
          </div>

          <div class="s2-hotspots-bar" id="s2-hotspots-bar"></div>
          <div class="s2-subpanel" id="s2-subpanel"></div>
        </div>

        <aside class="s2-side-inv">
          <div class="s2-inv-hdr">🎒 MOCHILA</div>
          <div class="s2-inv-hint">Clique num personagem pra <strong>conversar</strong> ou <strong>dar um item</strong>.</div>
          <div class="s2-inv-list" id="s2-inv-list"></div>
          <div class="s2-clue-tracker" id="s2-clue-tracker"></div>
        </aside>
      </div>

      <div class="story-npc-feed story-log-pink">
        <span class="story-npc-tag">narrador</span>
        <span id="story-npc-msg"></span>
      </div>
    </div>
  `;

  document.getElementById('s2-back')?.addEventListener('click', () => {
    isAlive = false;
    scrollSeq++;
    if (bubbleTimer) clearTimeout(bubbleTimer);
    returnToCave(caveState);
  });

  function showStageBubble(speaker, text, mood = 'normal') {
    st.actorMood = mood;
    const b = document.getElementById('s2-stage-bubble');
    if (!b) return;
    if (bubbleTimer) clearTimeout(bubbleTimer);
    b.innerHTML = `<strong>${speaker}:</strong> "${text}"`;
    b.classList.add('visible');
    // Atualiza retrato caso mude o humor (normal/happy/angry)
    const portraitSlot = document.getElementById('s2-actor-slot');
    if (portraitSlot && portraitSlot.dataset.actor) {
      // troca só o desenho: pontos clicáveis dentro do personagem (coleira do dragão) continuam lá
      const oldCut = portraitSlot.querySelector(':scope > .s2-cutout-wrap');
      if (oldCut) oldCut.outerHTML = renderCharacterCutout(portraitSlot.dataset.actor, mood);
      else portraitSlot.insertAdjacentHTML('afterbegin', renderCharacterCutout(portraitSlot.dataset.actor, mood));
      const sub = portraitSlot.querySelector('.s2-actor-sub');
      if (sub) sub.style.setProperty('--y', mood === 'happy' ? '49%' : '57%');
    }
    bubbleTimer = setTimeout(() => {
      b.classList.remove('visible');
    }, 5200);
  }

  // ---- CONVERSA DE RPG: clicar num personagem abre as falas dele (e o "dar item" de quem recebe coisa) ----
  const TALK_NAME = { bardo: 'Bardo', cavalo: 'Cavalo', troll: 'Troll de RH', dragao: 'Dragão', princesa: 'Princesa' };
  const TALK_GIVE_ACT = { cavalo: 'horse', dragao: 'dragon', princesa: 'princess' };
  const TALK_TITLE = { bardo: 'o Bardo', cavalo: 'o cavalo', troll: 'o Troll', dragao: 'o dragão', princesa: 'a Princesa' };

  function playerSays(line) {
    sayNarrator(`Você: "${line}"`);
  }
  function firstInsultLog() {
    if (st.loggedInsult) return;
    st.loggedInsult = true;
    setTimeout(() => {
      if (isAlive) setOperatorRemark('kkkkkk tá xingando boneco de papelão agora? tô começando a gostar de vc', { priority: 'action' });
    }, 1400);
  }
  // xingamento escalando: cada vez uma frase sua e uma resposta dele
  function insult(actor, rounds) {
    const n = Math.min(st.insults[actor], rounds.length - 1);
    st.insults[actor] += 1;
    const [mine, theirs, extra] = rounds[n];
    playerSays(mine);
    showStageBubble(TALK_NAME[actor], theirs, 'angry');
    if (extra) extra();
    firstInsultLog();
  }

  function talkOptions(actor) {
    const say = (txt, mood = 'normal') => () => showStageBubble(TALK_NAME[actor], txt, mood);
    let opts = [];
    if (actor === 'bardo') {
      opts = [
        { key: 'who', label: '🙋 Quem é você?', run: say('Sou o Bardo. Era pra eu ser o herói dessa história, mas o papel foi pro cara da régua. Agora eu vendo açaí.') },
        { key: 'todo', label: '❓ O que faço aqui?', run: say('O cavalo lá fora tá de greve: quer um papel assinado e uma cenoura. E a Princesa só abre a porta pra quem levar açaí.') },
        { key: 'princess', label: '👑 Sobre a Princesa', run: say('Mora lá no alto da torre gravando vídeo. Ninguém vê ela sem celular desde 2019.') },
        {
          key: 'sing',
          label: '🎵 Canta uma aí',
          run: () => {
            playToyFanfare(true);
            showStageBubble('Bardo', '♪ Era uma vez um cavalo de greve... ♪ ...tá, não rimou. Tô sem ensaio, pega leve.', 'happy');
          },
        },
        {
          key: 'insult',
          label: '🤬 Xingar o bardo',
          rude: true,
          run: () =>
            insult('bardo', [
              ['Bardo de quinta! Teu alaúde é colado com fita crepe!', 'Fita crepe é cenografia, seu ignorante!'],
            ]),
        },
      ];
      if (st.bardTax > 0) {
        opts.push({
          key: 'sorry',
          label: '🙏 Pedir desculpa',
          run: () => {
            st.bardTax = 0;
            st.insults.bardo = 0;
            playerSays('Foi mal, bardo. Você canta bem.');
            showStageBubble('Bardo', 'Mentira, mas aceito. Preço normal de novo.', 'happy');
          },
        });
      }
    } else if (actor === 'cavalo') {
      if (st.horseSigned && st.horseFed) return [];
      opts = [
        { key: 'strike', label: '🙋 Por que a greve?', run: say('Dezesseis horas por dia carregando herói, e me pagam em feno. FENO! Eu quero contrato assinado e cenoura.', 'angry') },
        { key: 'boss', label: '👑 Quem é teu patrão?', run: say('O Rei. Nunca vi a cara dele. Ele só manda bilhete... e o bilhete também é de papelão.') },
        { key: 'pet', label: '🤚 Fazer carinho', run: say('Hmm... tá. Pode continuar. Mas não conta pro sindicato.', 'happy') },
        {
          key: 'insult',
          label: '🤬 Xingar o cavalo',
          rude: true,
          run: () =>
            insult('cavalo', [
              ['Pangaré preguiçoso!', 'Pangaré é a tua avó!'],
            ]),
        },
      ];
    } else if (actor === 'troll') {
      opts = [
        { key: 'who', label: '🙋 Quem é você?', run: say('Troll Sênior de RH. Antes eu cobrava pedágio debaixo da ponte. Agora faço entrevista. Dá na mesma.') },
        { key: 'salary', label: '💰 Quanto ganha?', run: say('Isso é confidencial. ...três moedas e um vale-coxinha.') },
        {
          key: 'insult',
          label: '🤬 Xingar o troll',
          rude: true,
          run: () =>
            insult('troll', [
              ['Troll de LinkedIn!', 'Anotado no seu perfil: "não sabe receber feedback".'],
            ]),
        },
      ];
      if (!st.rhPassed) {
        opts.splice(1, 0, { key: 'skip', label: '🚪 Passar sem entrevista?', run: say('Claro! ...brincadeira. Responde lá a entrevista.') });
        opts.push({ key: 'back_quiz', keep: true, label: '📝 Voltar pra entrevista', run: () => renderRoom(false) });
      }
    } else if (actor === 'dragao') {
      if (st.dragonAsleep) return [];
      opts = [
        { key: 'ok', label: '🙋 Você tá bem?', run: say('Tenho rinite desde 1998. Sou um dragão de papelão com alergia a pó de papelão. Pensa na ironia.') },
        { key: 'guard', label: '🏰 O que guarda aqui?', run: say('Nada. Eu só moro aqui. A torre quem guarda é o elevador, e ele tá sem energia.') },
        { key: 'bless', label: '🤧 Falar "saúde!"', run: say('Obrigado! Ninguém fala "saúde" pra dragão. Todo mundo só sai correndo.', 'happy') },
        {
          key: 'insult',
          label: '🤬 Xingar o dragão',
          rude: true,
          run: () =>
            insult('dragao', [
              ['Lagartixa gripada!', 'ATCHIM! Eu ia responder à altura, mas... cof, cof...', () => playSneezeBurst()],
            ]),
        },
      ];
    } else {
      // princesa
      if (st.guardCleared) return [];
      if (st.princessBlocked) {
        opts = [
          {
            key: 'sorry',
            label: '🙏 Pedir desculpa',
            run: () => {
              st.princessBlocked = false;
              playerSays('Desculpa, princesa. Teus seguidores são de verdade.');
              showStageBubble('Princesa', 'Vou pensar. Me dá meu açaí que eu te desbloqueio de vez.', 'normal');
            },
          },
          { key: 'hi_blk', label: '🙋 Oi?', run: say('Você tá bloqueado, querido.', 'angry') },
        ];
      } else {
        opts = [
          { key: 'who', label: '🙋 Quem é você?', run: say('Princesa influencer. Dois milhões de seguidores. Até sapo me manda direct.') },
          { key: 'trapped', label: '🏰 Tá presa na torre?', run: say('Presa? Eu MORO aqui. O wi-fi é ótimo e ninguém me pede pra salvar reino nenhum.') },
          { key: 'selfie', label: '📸 Tirar selfie', run: say('Só se for do meu lado bom. Os dois são bons. Clica.', 'happy') },
          {
            key: 'insult',
            label: '🤬 Xingar a princesa',
            rude: true,
            run: () =>
              insult('princesa', [
                ['Patricinha de plástico!', 'Pronto, te expus nos stories. Dois milhões de pessoas te odeiam agora.'],
              ]),
          },
        ];
      }
    }
    return opts.filter((o) => o.keep || !st.usedTalks.has(`${actor}:${o.key}`));
  }

  function actorStillNeedsItem(actor) {
    if (actor === 'cavalo') return !st.horseSigned || !st.horseFed;
    if (actor === 'dragao') return !st.dragonAsleep;
    if (actor === 'princesa') return !st.guardCleared;
    return false;
  }

  function canInteractWithActor(actor) {
    if (talkOptions(actor).length > 0) return true;
    if (actorStillNeedsItem(actor) && GIVEABLE.some((id) => st.bag.includes(id))) return true;
    return false;
  }

  function openTalk(actor) {
    const sub = document.getElementById('s2-subpanel');
    if (!sub) return;
    const opts = talkOptions(actor);
    const giveAct = actorStillNeedsItem(actor) ? TALK_GIVE_ACT[actor] : null;
    const usable = giveAct ? GIVEABLE.filter((id) => st.bag.includes(id)) : [];
    if (opts.length === 0 && (!giveAct || usable.length === 0)) {
      sub.innerHTML = '';
      return;
    }
    sub.innerHTML = `
      <div class="s2-talk">
        <div class="s2-talk-hdr">💬 ${TALK_NAME[actor]}</div>
        ${
          opts.length
            ? `<div class="s2-talk-opts">
                ${opts.map((o, i) => `<button type="button" class="s2-talk-btn ${o.rude ? 'rude' : ''}" data-talk="${i}">${o.label}</button>`).join('')}
              </div>`
            : ''
        }
        ${
          giveAct
            ? `<div class="s2-give-menu">
                <span class="s2-give-lbl">🎁 Dar:</span>
                ${
                  usable.length
                    ? usable.map((id) => `<button type="button" class="s2-give-btn" data-give="${id}">${ITEMS_DB[id].icon} ${ITEMS_DB[id].name}</button>`).join('')
                    : '<em class="s2-give-empty">nada na mochila ainda</em>'
                }
              </div>`
            : ''
        }
      </div>`;
    sub.querySelectorAll('[data-talk]').forEach((b) => {
      b.addEventListener('click', () => {
        playBeep();
        const roomBefore = st.room;
        const chosen = opts[Number(b.getAttribute('data-talk'))];
        if (!chosen) return;
        if (!chosen.keep) st.usedTalks.add(`${actor}:${chosen.key}`);
        chosen.run();
        if (!isAlive || st.room !== roomBefore) return;
        if (chosen.key === 'back_quiz') return;
        // Re-renderiza a barra de botões da sala (some o botão de falar se acabaram as falas!) e atualiza a caixa de diálogo
        renderRoom(false);
        const remOpts = talkOptions(actor);
        if (actor === 'troll' && !st.rhPassed && remOpts.every((o) => o.keep)) return;
        if (canInteractWithActor(actor)) openTalk(actor);
      });
    });
    sub.querySelectorAll('[data-give]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-give');
        st.selectedItem = id;
        handleStageAction(giveAct);
        if (st.selectedItem === id) {
          st.selectedItem = null;
          renderMapAndInventory();
        }
      });
    });
  }

  // Clicou no leitor (ou outro objeto que recebe item): embaixo do palco aparece "Passar no leitor:" com os itens
  function showGiveMenu(act, label) {
    const sub = document.getElementById('s2-subpanel');
    if (!sub) return;
    const usable = GIVEABLE.filter((id) => st.bag.includes(id));
    sub.innerHTML = `
      <div class="s2-give-menu">
        <span class="s2-give-lbl">${label}</span>
        ${
          usable.length
            ? usable.map((id) => `<button type="button" class="s2-give-btn" data-give="${id}">${ITEMS_DB[id].icon} ${ITEMS_DB[id].name}</button>`).join('')
            : '<em class="s2-give-empty">Sua mochila não tem nada que sirva aqui.</em>'
        }
      </div>`;
    sub.querySelectorAll('[data-give]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-give');
        st.selectedItem = id;
        handleStageAction(act);
        // item errado não fica grudado na mão
        if (st.selectedItem === id) {
          st.selectedItem = null;
          renderMapAndInventory();
        }
      });
    });
  }

  async function sayNarrator(text) {
    const mySeq = ++scrollSeq;
    const el = document.getElementById('story-npc-msg');
    if (!el) return;
    el.textContent = '';
    for (let i = 0; i < text.length; i++) {
      if (!isAlive || mySeq !== scrollSeq) return;
      el.textContent += text[i];
      await new Promise((r) => setTimeout(r, 12));
    }
  }

  async function narratorThenLog(narText, logText = null, priority = 'action') {
    const expected = scrollSeq + 1;
    await sayNarrator(narText);
    if (!isAlive || expected !== scrollSeq || !logText) return;
    await new Promise((r) => setTimeout(r, 550));
    if (!isAlive || expected !== scrollSeq) return;
    setOperatorRemark(logText, { priority, key: true });
  }

  // ---- RETRATOS RECORTADOS DE PAPELÃO (Híbrido: carrega `/story2/chars/{id}_{mood}.png` se existir + SVG Rico Ilustrado!) ----
  function renderFallbackActorSvg(actorId, mood) {
    if (actorId === 'bardo') {
      const mouth = mood === 'happy' ? 'M92 126 Q105 135 118 125' : mood === 'angry' ? 'M94 131 Q105 123 116 131' : 'M95 128 L115 127';
      return `
        <svg viewBox="0 0 210 210" class="s2-cutout-svg">
          <g filter="drop-shadow(0 6px 0 rgba(20,5,12,0.55))">
            <!-- Base recortada branca tipo Paper Mario -->
            <path d="M46 202 L56 142 C58 128 74 122 86 120 L86 112 C74 106 68 92 70 76 C62 72 56 62 64 52 C74 38 104 32 132 42 C148 48 156 62 142 74 C144 92 136 106 124 112 L124 120 C140 124 154 134 160 152 L168 202 Z" fill="#fdf2f8" stroke="#290916" stroke-width="4"/>
            <!-- Gibão listrado renascentista surrado -->
            <path d="M54 200 L63 146 C68 132 142 132 148 148 L160 200 Z" fill="#9d174d" stroke="#290916" stroke-width="3"/>
            <path d="M84 135 L80 200 M105 134 L105 200 M126 135 L130 200" stroke="#fbcfe8" stroke-width="4"/>
            <!-- Gola babado de papel crepom -->
            <path d="M76 134 Q85 145 95 134 Q105 145 115 134 Q125 145 134 134" fill="#fff" stroke="#290916" stroke-width="2.5"/>
            <!-- Rosto expressivo com olheiras de CLT -->
            <ellipse cx="105" cy="96" rx="28" ry="32" fill="#fed7aa" stroke="#290916" stroke-width="3"/>
            <path d="M84 88 Q92 84 98 88 M112 88 Q118 84 126 88" stroke="#290916" stroke-width="3" fill="none"/>
            <circle cx="92" cy="96" r="3.5" fill="#290916"/><circle cx="118" cy="96" r="3.5" fill="#290916"/>
            <path d="M86 103 Q92 107 98 103 M112 103 Q118 107 124 103" stroke="#c2410c" stroke-width="1.5" fill="none"/>
            <path d="M105 95 L101 112 L108 113" stroke="#9a3412" stroke-width="2.5" fill="none"/>
            <path d="${mouth}" stroke="#290916" stroke-width="3" fill="none" stroke-linecap="round"/>
            <!-- Boina de veludo + Pena quebrada presa com fita crepe -->
            <path d="M66 74 C64 46 112 36 140 54 C150 60 146 76 132 76 Z" fill="#db2777" stroke="#290916" stroke-width="3"/>
            <path d="M126 48 Q154 22 168 30 Q154 48 134 56" fill="#fde047" stroke="#290916" stroke-width="2.5"/>
            <rect x="136" y="38" width="14" height="7" fill="#fef3c7" stroke="#78350f" stroke-width="1.5" transform="rotate(28 136 38)"/>
            <!-- Alaúde remendado -->
            <ellipse cx="142" cy="176" rx="22" ry="17" fill="#d97706" stroke="#290916" stroke-width="3" transform="rotate(-24 142 176)"/>
            <line x1="126" y1="184" x2="174" y2="152" stroke="#290916" stroke-width="5"/>
          </g>
        </svg>
      `;
    }
    if (actorId === 'cavalo') {
      const smile = mood === 'happy' ? 'M84 128 Q102 140 116 126' : mood === 'angry' ? 'M84 134 Q98 122 114 134' : 'M85 130 L112 128';
      return `
        <svg viewBox="0 0 210 210" class="s2-cutout-svg">
          <g filter="drop-shadow(0 6px 0 rgba(15,10,24,0.6))">
            <!-- Silhueta de recorte branco -->
            <path d="M44 204 L54 138 L72 124 L68 58 L82 32 L98 52 L114 30 L124 58 L138 98 L132 128 L158 142 L166 204 Z" fill="#fff" stroke="#1e293b" stroke-width="4"/>
            <!-- Colete Reflexivo de Greve Sindical -->
            <path d="M52 202 L62 142 L150 142 L160 202 Z" fill="#eab308" stroke="#1e293b" stroke-width="3"/>
            <rect x="58" y="166" width="96" height="10" fill="#fef08a"/>
            <text x="106" y="194" text-anchor="middle" fill="#1e293b" font-family="monospace" font-weight="bold" font-size="11">GREVE GERAL</text>
            <!-- Pescoço e Focinho Equino Expressivo -->
            <path d="M78 142 L76 62 L124 62 L134 114 C136 132 118 144 98 142 Z" fill="#f1f5f9" stroke="#1e293b" stroke-width="3"/>
            <!-- Orelhas e Crina Estilosa -->
            <polygon points="78,62 72,34 90,54" fill="#e2e8f0" stroke="#1e293b" stroke-width="3"/>
            <polygon points="108,54 118,32 124,62" fill="#e2e8f0" stroke="#1e293b" stroke-width="3"/>
            <path d="M90 50 Q105 36 114 56" fill="#f472b6" stroke="#1e293b" stroke-width="2.5"/>
            <!-- Óculos Aviador Espelhados -->
            <rect x="72" y="72" width="26" height="18" rx="5" fill="#09090b" stroke="#fbbf24" stroke-width="2.5"/>
            <rect x="104" y="72" width="26" height="18" rx="5" fill="#09090b" stroke="#fbbf24" stroke-width="2.5"/>
            <line x1="98" y1="79" x2="104" y2="79" stroke="#fbbf24" stroke-width="3"/>
            <line x1="76" y1="76" x2="86" y2="86" stroke="#38bdf8" stroke-width="2"/>
            <line x1="108" y1="76" x2="118" y2="86" stroke="#38bdf8" stroke-width="2"/>
            <!-- Narinas e Boca -->
            <circle cx="90" cy="112" r="3.5" fill="#334155"/><circle cx="112" cy="112" r="3.5" fill="#334155"/>
            <path d="${smile}" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    }
    if (actorId === 'troll') {
      const mouth = mood === 'happy' ? 'M88 122 Q105 134 122 122' : mood === 'angry' ? 'M88 128 Q105 116 122 128' : 'M90 124 Q105 129 120 123';
      return `
        <svg viewBox="0 0 210 210" class="s2-cutout-svg">
          <g filter="drop-shadow(0 6px 0 rgba(10,12,28,0.65))">
            <path d="M38 204 L48 134 L72 122 L52 88 L72 82 C76 54 134 54 138 82 L158 88 L138 122 L162 134 L172 204 Z" fill="#fff" stroke="#14532d" stroke-width="4"/>
            <!-- Terno Corporativo Apertado + Gravata Rosa -->
            <path d="M46 202 L56 138 L154 138 L164 202 Z" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
            <polygon points="94,138 116,138 105,162" fill="#f8fafc"/>
            <polygon points="105,144 98,184 105,194 112,184" fill="#ec4899" stroke="#0f172a" stroke-width="2"/>
            <!-- Crachá Pendurado & Caneca "RH <3" -->
            <rect x="124" y="156" width="22" height="28" rx="2" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
            <text x="135" y="174" text-anchor="middle" fill="#0f172a" font-family="monospace" font-weight="bold" font-size="8">FIT</text>
            <!-- Cabeça de Troll Orelhudo com Cabelinho Lambido -->
            <polygon points="74,88 50,82 70,104" fill="#4ade80" stroke="#14532d" stroke-width="3"/>
            <polygon points="136,88 160,82 140,104" fill="#4ade80" stroke="#14532d" stroke-width="3"/>
            <ellipse cx="105" cy="96" rx="34" ry="34" fill="#4ade80" stroke="#14532d" stroke-width="3"/>
            <path d="M78 72 Q105 56 132 72" stroke="#14532d" stroke-width="5" fill="none"/>
            <!-- Óculos Meia-Lua de Recrutador -->
            <rect x="80" y="88" width="20" height="12" rx="3" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="110" y="88" width="20" height="12" rx="3" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.5"/>
            <line x1="100" y1="93" x2="110" y2="93" stroke="#0f172a" stroke-width="2.5"/>
            <circle cx="90" cy="94" r="2.5" fill="#0f172a"/><circle cx="120" cy="94" r="2.5" fill="#0f172a"/>
            <!-- Presinha inferior + Sorriso Falso de LinkedIn -->
            <path d="${mouth}" stroke="#14532d" stroke-width="3" fill="none"/>
            <polygon points="94,124 98,116 102,125" fill="#fff" stroke="#14532d" stroke-width="1.5"/>
          </g>
        </svg>
      `;
    }
    if (actorId === 'dragao') {
      const asleep = st.dragonAsleep || mood === 'happy';
      return `
        <svg viewBox="0 0 240 210" class="s2-cutout-svg">
          <g filter="drop-shadow(0 6px 0 rgba(20,5,10,0.65))">
            <!-- Asa de Papelão Costurada -->
            <path d="M138 118 L206 68 L194 138 L152 152 Z" fill="#9f1239" stroke="#290916" stroke-width="3.5"/>
            <line x1="148" y1="115" x2="195" y2="82" stroke="#fda4af" stroke-width="2" stroke-dasharray="5 4"/>
            <!-- Corpo Escamoso Gordinho + Barriga Costurada -->
            <ellipse cx="128" cy="154" rx="68" ry="44" fill="${asleep ? '#64748b' : '#e11d48'}" stroke="#290916" stroke-width="3.5"/>
            <ellipse cx="116" cy="160" rx="42" ry="28" fill="#fecdd3" stroke="#290916" stroke-width="2"/>
            <!-- COLEIRA DE LATÃO #0x2F (CLICÁVEL NO PALCO!) -->
            <rect x="74" y="116" width="54" height="16" rx="4" fill="#f59e0b" stroke="#451a03" stroke-width="2.5" transform="rotate(14 74 116)"/>
            <text x="101" y="133" text-anchor="middle" fill="#451a03" font-family="monospace" font-weight="bold" font-size="9" transform="rotate(14 101 133)">#0x2F</text>
            <!-- Cabeça de Dragão com Bolsa Térmica na Cabeça e Nariz Vermelho de Rinite! -->
            <ellipse cx="88" cy="88" rx="38" ry="30" fill="${asleep ? '#64748b' : '#e11d48'}" stroke="#290916" stroke-width="3.5"/>
            <ellipse cx="78" cy="48" rx="20" ry="9" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2.5"/>
            <!-- Focinho inchado de alergia -->
            <circle cx="54" cy="92" r="14" fill="${asleep ? '#94a3b8' : '#fb7185'}" stroke="#290916" stroke-width="3"/>
            <circle cx="50" cy="90" r="3.5" fill="#290916"/><circle cx="59" cy="93" r="3.5" fill="#290916"/>
            ${
              asleep
                ? `<path d="M78 82 Q86 88 94 82" stroke="#290916" stroke-width="3" fill="none"/>
                   <text x="116" y="64" fill="#bae6fd" font-family="monospace" font-weight="bold" font-size="16">Zzz...</text>`
                : `<circle cx="86" cy="80" r="6" fill="#fef08a" stroke="#290916" stroke-width="2"/>
                   <circle cx="86" cy="80" r="2.5" fill="#290916"/>
                   <!-- Gotinha no nariz -->
                   <path d="M52 106 Q48 118 53 120 Q58 118 54 106 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.5"/>`
            }
          </g>
        </svg>
      `;
    }
    // princesa
    const pMouth = mood === 'happy' ? 'M98 118 Q106 125 114 118' : 'M100 120 A5 5 0 1 0 110 120 A5 5 0 1 0 100 120'; // bola de chiclete!
    return `
      <svg viewBox="0 0 210 210" class="s2-cutout-svg">
        <g filter="drop-shadow(0 6px 0 rgba(35,4,18,0.65))">
          <path d="M48 204 L62 132 L78 118 L72 66 L88 42 L105 56 L122 42 L138 66 L132 118 L148 132 L162 204 Z" fill="#fff" stroke="#500724" stroke-width="4"/>
          <!-- Vestido/Roupão Rosa Cheio de Plumas -->
          <path d="M54 202 L68 136 L142 136 L156 202 Z" fill="#ec4899" stroke="#500724" stroke-width="3"/>
          <ellipse cx="105" cy="136" rx="40" ry="11" fill="#fbcfe8" stroke="#500724" stroke-width="2.5"/>
          <!-- Cabelão Loiro Pintado + Coroa Torta -->
          <path d="M72 74 C68 122 72 142 82 146 L128 146 C138 142 142 122 138 74 Z" fill="#fde047" stroke="#713f12" stroke-width="3"/>
          <polygon points="82,66 88,44 99,58 105,40 112,58 122,44 128,66" fill="#fbbf24" stroke="#713f12" stroke-width="2.5"/>
          <!-- Rosto Entediado + Óculos Fashion na Testa + Chiclete -->
          <ellipse cx="105" cy="98" rx="25" ry="28" fill="#fed7aa" stroke="#500724" stroke-width="2.5"/>
          <rect x="83" y="72" width="19" height="10" rx="4" fill="#db2777" stroke="#500724" stroke-width="2"/>
          <rect x="108" y="72" width="19" height="10" rx="4" fill="#db2777" stroke="#500724" stroke-width="2"/>
          <path d="M88 94 L98 94 M112 94 L122 94" stroke="#500724" stroke-width="3"/>
          <circle cx="93" cy="98" r="2.5" fill="#500724"/><circle cx="117" cy="98" r="2.5" fill="#500724"/>
          <path d="${pMouth}" fill="${mood === 'happy' ? 'none' : '#f472b6'}" stroke="#500724" stroke-width="2.5"/>
          <!-- Smartphone com Capinha de Strass na Mão -->
          <rect x="128" y="114" width="22" height="36" rx="4" fill="#09090b" stroke="#fde047" stroke-width="2.5" transform="rotate(10 128 114)"/>
        </g>
      </svg>
    `;
  }

  function renderCharacterCutout(actorId, mood = 'normal') {
    const pngPath = `/story2/chars/${actorId}_${mood}.png`;
    return `
      <div class="s2-cutout-wrap">
        <img
          src="${pngPath}"
          alt=""
          class="s2-cutout-png"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
        />
        <div class="s2-cutout-fallback" style="display:none;">
          ${renderFallbackActorSvg(actorId, mood)}
        </div>
      </div>
    `;
  }

  function renderMapAndInventory() {
    const mapEl = document.getElementById('s2-map-bar');
    const walEl = document.getElementById('s2-wallet');
    const invEl = document.getElementById('s2-inv-list');
    const clueEl = document.getElementById('s2-clue-tracker');

    if (walEl) walEl.textContent = `🪙 ${st.coins} Moedas`;

    if (mapEl) {
      mapEl.innerHTML = ROOMS_ORDER.map((r) => {
        const unlocked = st.unlockedRooms.has(r.id);
        const active = st.room === r.id;
        return `
          <button type="button" class="s2-map-btn ${active ? 'active' : ''}" data-goto="${r.id}" ${unlocked ? '' : 'disabled'}>
            <span class="s2-map-ico">${unlocked ? r.icon : '🔒'}</span><span class="s2-map-lbl"> ${r.short}</span>
          </button>
        `;
      }).join('');

      mapEl.querySelectorAll('[data-goto]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-goto');
          if (target && st.unlockedRooms.has(target) && st.room !== target) {
            playCardboardCreak();
            st.actorMood = 'normal';
            document.getElementById('s2-stage-bubble')?.classList.remove('visible');
            st.room = target;
            renderRoom(true);
          }
        });
      });
    }

    if (invEl) {
      if (st.bag.length === 0) {
        invEl.innerHTML = `<div class="s2-inv-empty">Mochila vazia. Clique nas coisas do palco pra pegar!</div>`;
      } else {
        invEl.innerHTML = st.bag
          .map((id) => {
            const it = ITEMS_DB[id];
            if (!it) return '';
            const sel = st.selectedItem === id;
            const dlBtn =
              id === 'negativo_02'
                ? `<a href="/story2/negativo_torre_02.png" download="negativo_torre_02.png" class="s2-dl-mini" onclick="event.stopPropagation();">⬇ Baixar .PNG</a>`
                : '';
            return `
              <div class="s2-inv-card ${sel ? 'selected' : ''}" data-pick-item="${id}">
                <div class="s2-inv-card-top">
                  <span>${it.icon} <strong>${it.name}</strong></span>
                  <span class="s2-inv-equip-tag">${sel ? '✋ na mão' : 'segurar'}</span>
                </div>
                <div class="s2-inv-card-desc">${it.desc}</div>
                ${dlBtn}
              </div>
            `;
          })
          .join('');

        invEl.querySelectorAll('[data-pick-item]').forEach((card) => {
          card.addEventListener('click', () => {
            playBeep();
            const id = card.getAttribute('data-pick-item');
            st.selectedItem = st.selectedItem === id ? null : id;
            renderMapAndInventory();
          });
        });
      }
    }

    if (clueEl) {
      const c1 = st.scriptRead ? '✅ Nota da Câmara Escura' : '⬜ Folha Rasgada nos Bastidores';
      const c2 = st.collarInspected ? '✅ Coleira do Dragão (#0x2F)' : '⬜ Placa na Coleira do Dragão';
      const c3 = st.negativeFound ? '✅ Negativo Escuro #02 (.PNG)' : '⬜ Varal da Câmara Escura';
      clueEl.innerHTML = `
        <div class="s2-clue-hdr">🔎 PISTAS DO LACRE II (${[st.scriptRead, st.collarInspected, st.negativeFound].filter(Boolean).length}/3)</div>
        <div>${c1}</div>
        <div>${c2}</div>
        <div>${c3}</div>
      `;
    }
  }

  // ---- MONTA O PALCO TEATRAL CLICÁVEL DE CADA CENÁRIO ----
  function renderInteractiveStageHtml(room) {
    // Cordas visíveis no teto segurando nuvens de papelão pintadas
    const hangingClouds = `
      <div class="s2-hanging-prop" style="left:11%; top:0;">
        <div class="s2-string"></div>
        <div class="s2-cardboard-cloud">☁️</div>
      </div>
      <div class="s2-hanging-prop" style="right:13%; top:0; animation-delay:-1.4s;">
        <div class="s2-string" style="height:26px;"></div>
        <div class="s2-cardboard-cloud">⭐</div>
      </div>
    `;

    if (room === 'tavern') {
      return `
        <div class="s2-stage-room s2-bg-tavern" style="--s2-scene:url('/story2/scenes/tavern.webp');">
          ${hangingClouds}
          <div class="s2-cardboard-sign">🍺 TAVERNA &amp; AÇAITERIA DO REI</div>

          <!-- Camada presa na pintura 16:9 ("Taverna ao Luar"): o caneco É o caneco pintado na mesa da frente,
               os preços são um pergaminho pregado na parede entre a pilastra e a lareira, e a luz das velas/lareira tremula -->
          <div class="s2-artboard">
            <span class="s2-glow s2-glow-fire" style="--x:87%; --y:52%; --s:30%;"></span>
            <span class="s2-glow" style="--x:24%; --y:62%; --s:15%; animation-delay:-0.7s;"></span>
            <span class="s2-glow" style="--x:37%; --y:44%; --s:9%; animation-delay:-1.3s;"></span>
            <span class="s2-glow" style="--x:63.5%; --y:44%; --s:9%; animation-delay:-0.4s;"></span>
            <span class="s2-glow" style="--x:59%; --y:7%; --s:24%; animation-delay:-1.9s;"></span>

            ${
              !st.mugChecked
                ? `<button type="button" class="s2-art-hotspot" data-stage-act="mug" style="--x:9.5%; --y:57%; --w:11%; --h:19%;" title="Levantar o Caneco">
                     <span class="s2-hotspot-tag">Caneco Suspeito</span>
                   </button>`
                : ''
            }

            <div class="s2-menu-board s2-anchored s2-parchment" style="--x:61.2%; --y:17%; --w:14.6%; --h:23.5%; --rot:2deg;">
              <div class="s2-menu-hdr">PREÇOS</div>
              ${!st.boughtCarrot ? `<button type="button" class="s2-menu-item" data-stage-act="buy_carrot" title="Cenoura — ${25 + st.bardTax} moedas"><span class="s2-mi-ico">🥕</span><span class="s2-mi-name">Cenoura</span><span class="s2-mi-price">${25 + st.bardTax}🪙</span></button>` : ''}
              ${!st.boughtAcai ? `<button type="button" class="s2-menu-item" data-stage-act="buy_acai" title="Açaí 500ml — ${45 + st.bardTax} moedas"><span class="s2-mi-ico">🥣</span><span class="s2-mi-name">Açaí 500ml</span><span class="s2-mi-price">${45 + st.bardTax}🪙</span></button>` : ''}
              ${!st.boughtRuler ? `<button type="button" class="s2-menu-item" data-stage-act="buy_ruler" title="Espada de Régua — ${15 + st.bardTax} moedas"><span class="s2-mi-ico">📏</span><span class="s2-mi-name">Espada de Régua</span><span class="s2-mi-price">${15 + st.bardTax}🪙</span></button>` : ''}
              ${st.boughtCarrot && st.boughtAcai && st.boughtRuler ? `<div class="s2-menu-hdr" style="border:none; opacity:0.65;">ESGOTADO</div>` : ''}
            </div>
          </div>

          <div class="s2-actor-hitbox" id="s2-actor-slot" data-actor="bardo" data-stage-act="bard" style="left:36%; bottom:8px;" title="Falar com o Bardo">
            ${renderCharacterCutout('bardo', st.actorMood)}
          </div>
        </div>
      `;
    }

    if (room === 'stable') {
      return `
        <div class="s2-stage-room s2-bg-stable" style="--s2-scene:url('/story2/scenes/stable.webp');">
          ${hangingClouds}
          <div class="s2-cardboard-sign warn">⚠️ SINDICATO DOS CORCÉIS — GREVE POR TEMPO INDETERMINADO</div>

          <div class="s2-artboard">
            <span class="s2-glow s2-glow-fire" style="--x:15%; --y:56%; --s:22%;"></span>
            <span class="s2-glow" style="--x:82.5%; --y:14%; --s:16%; animation-delay:-0.9s;"></span>
            <!-- faixa de greve pintada (o pano em branco da arte vira a faixa) -->
            <div class="s2-painted-text" style="--x:33%; --y:6%; --w:33%; --h:15%; --rot:-1deg;">
              <span class="s2-pt-small">SINDICATO DOS CORCÉIS</span>
              <span class="s2-pt-big">GREVE!</span>
            </div>
            ${
              !st.saddleBagChecked
                ? `<button type="button" class="s2-stage-prop s2-art-prop" data-stage-act="saddlebag" style="--x:79%; --y:59%;" title="Bolsa pendurada na cerca">
                     <span class="s2-prop-emoji">👜</span>
                     <span class="s2-prop-tag">Bolsa na cerca</span>
                   </button>`
                : ''
            }
          </div>

          <div class="s2-actor-hitbox" id="s2-actor-slot" data-actor="cavalo" data-stage-act="horse" style="left:33%; bottom:6px;" title="Falar com o cavalo">
            ${renderCharacterCutout('cavalo', st.horseSigned && st.horseFed ? 'happy' : st.actorMood)}
          </div>

        </div>
      `;
    }

    if (room === 'bridge') {
      return `
        <div class="s2-stage-room s2-bg-bridge" style="--s2-scene:url('/story2/scenes/bridge.webp');">
          ${hangingClouds}
          <div class="s2-cardboard-sign">💼 POSTO DE TRIAGEM — PEOPLE &amp; CULTURA</div>
          <div class="s2-artboard">
            <span class="s2-glow s2-glow-fire" style="--x:25%; --y:27%; --s:16%;"></span>
            <span class="s2-glow s2-glow-fire" style="--x:76%; --y:27%; --s:16%; animation-delay:-0.6s;"></span>
            <!-- plaquinha de RH colada com fita na cadeira giratória pintada -->
            <div class="s2-painted-tag" style="--x:80%; --y:52%; --rot:-5deg;">💼 PEOPLE &amp; CULTURA</div>
          </div>
          <div class="s2-actor-hitbox" id="s2-actor-slot" data-actor="troll" data-stage-act="troll" style="left:38%; bottom:6px;" title="Troll Sênior de RH">
            ${renderCharacterCutout('troll', st.rhPassed ? 'happy' : st.actorMood)}
          </div>
        </div>
      `;
    }

    if (room === 'backstage') {
      return `
        <div class="s2-stage-room s2-bg-backstage" style="--s2-scene:url('/story2/scenes/backstage.webp');">
          <div class="s2-red-darkroom-lamp">🔴 LUZ DE REVELAÇÃO</div>

          <div class="s2-artboard">
            <span class="s2-glow" style="--x:11%; --y:13%; --s:20%;"></span>
            <span class="s2-glow s2-glow-red" style="--x:83%; --y:14%; --s:34%; animation-duration:3.4s;"></span>

            <!-- maleta em cima da bancada de pintura da esquerda -->
            ${
              !st.medBoxOpened
                ? `<button type="button" class="s2-stage-prop s2-art-prop" data-stage-act="meds" style="--x:14%; --y:60%;">
                     <span class="s2-prop-emoji">🧰</span>
                     <span class="s2-prop-tag">Maleta</span>
                   </button>`
                : ''
            }

            <!-- folha do roteiro largada em cima das caixas de papelão ao pé da arara -->
            ${
              !st.scriptRead
                ? `<button type="button" class="s2-stage-prop s2-art-prop" data-stage-act="page1697" style="--x:55.5%; --y:52%;">
                     <span class="s2-prop-emoji">📜</span>
                     <span class="s2-prop-tag">Nota do Camarim</span>
                   </button>`
                : ''
            }

            <!-- o negativo É a tira de filme pintada no varal da câmara escura -->
            ${
              !st.negativeFound
                ? `<button type="button" class="s2-art-hotspot s2-hotspot-neg" data-stage-act="negative" style="--x:69.8%; --y:17.5%; --w:5%; --h:18%;" title="Tira de negativo no varal">
                     <span class="s2-hotspot-tag">🎞️ Negativo #02</span>
                   </button>`
                : ''
            }
          </div>
        </div>
      `;
    }

    if (room === 'dragon') {
      return `
        <div class="s2-stage-room s2-bg-dragon" style="--s2-scene:url('/story2/scenes/dragon.webp');">
          <div class="s2-artboard">
            <span class="s2-glow" style="--x:50%; --y:9%; --s:42%; animation-duration:5.5s;"></span>
            <span class="s2-glow s2-glow-fire" style="--x:91%; --y:28%; --s:15%;"></span>
            <span class="s2-glow s2-glow-fire" style="--x:3%; --y:55%; --s:13%; animation-delay:-0.8s;"></span>
            <span class="s2-glow s2-glow-pink" style="--x:26%; --y:48%; --s:11%; animation-duration:3.2s;"></span>
            ${st.curtainOpened ? '<span class="s2-glow s2-glow-cold s2-window-light" style="--x:15%; --y:28%; --s:34%;"></span>' : ''}

            <!-- a cortina É a cortina de veludo empoeirada pintada na janelinha do castelo -->
            ${
              !st.curtainOpened
                ? `<button type="button" class="s2-art-hotspot" data-stage-act="curtain" style="--x:5%; --y:9%; --w:18%; --h:35%;" title="Cortina empoeirada">
                     <span class="s2-hotspot-tag">Cortina empoeirada</span>
                   </button>`
                : ''
            }
          </div>

          <div class="s2-actor-hitbox" id="s2-actor-slot" data-actor="dragao" data-stage-act="dragon" style="left:36%; bottom:6px;" title="Falar com o dragão">
            ${renderCharacterCutout('dragao', st.dragonAsleep ? 'happy' : st.actorMood)}
            <!-- a placa #0x2F é a da coleira NO PESCOÇO dele (some depois de inspecionada) -->
            ${
              !st.collarInspected
                ? `<button type="button" class="s2-actor-sub" data-stage-act="collar" style="--x:30%; --y:${(st.dragonAsleep ? 'happy' : st.actorMood) === 'happy' ? 49 : 57}%; --w:29%; --h:14%;" title="Ler a placa da coleira">
                     <span class="s2-hotspot-tag">🏷️ Coleira de Latão</span>
                   </button>`
                : ''
            }
          </div>
        </div>
      `;
    }

    if (room === 'elevator') {
      const volts = [110, 45, 75, 35];
      const curSum = st.breakers.reduce((acc, on, idx) => acc + (on ? volts[idx] : 0), 0);
      return `
        <div class="s2-stage-room s2-bg-elevator" style="--s2-scene:url('/story2/scenes/elevator.webp');">
          <div class="s2-artboard">
            <span class="s2-glow s2-glow-cold" style="--x:46%; --y:10%; --s:30%; animation-duration:4.2s;"></span>
            <span class="s2-glow s2-glow-red" style="--x:91.5%; --y:19%; --s:12%; animation-delay:-1.1s;"></span>
            <!-- o leitor de crachá É o leitor pintado ao lado do elevador -->
            ${
              !st.elevatorUnlocked
                ? `<button type="button" class="s2-art-hotspot s2-hotspot-reader s2-tag-left" data-stage-act="badge_reader" style="--x:86.8%; --y:34.5%; --w:5.4%; --h:14%;" title="Leitor de Crachá">
                     <span class="s2-hotspot-tag">🪪 Leitor de crachá</span>
                   </button>`
                : ''
            }
          </div>

          <div class="s2-breakers-box">
            <div class="s2-brk-readout ${curSum === 220 ? 'ok' : ''}">${curSum === 220 ? '⚡ 220V ESTABILIZADO!' : `⚡ ${curSum}V / META 220V`}</div>
            <div class="s2-brk-row">
            ${volts
              .map(
                (v, i) => `
              <button type="button" class="s2-breaker-switch ${st.breakers[i] ? 'on' : ''}" data-stage-act="brk_${i}">
                <span class="s2-brk-v">${v}V</span>
                <span class="s2-brk-lever">${st.breakers[i] ? 'ON' : 'OFF'}</span>
              </button>
            `
              )
              .join('')}
            </div>
          </div>
        </div>
      `;
    }

    // penthouse
    return `
      <div class="s2-stage-room s2-bg-penthouse" style="--s2-scene:url('/story2/scenes/penthouse.webp');">
        <div class="s2-cardboard-sign">👑 COBERTURA REAL // GRAVANDO STORIES AO VIVO</div>

        <div class="s2-ringlight-prop" style="left:16%; bottom:18px;">💡</div>

        <div class="s2-artboard">
          <span class="s2-glow s2-glow-pink" style="--x:86%; --y:36%; --s:26%; animation-duration:3.6s;"></span>
          <span class="s2-glow s2-glow-pink" style="--x:43%; --y:10%; --s:40%; animation-duration:5s; animation-delay:-2s;"></span>
          ${
            st.guardCleared
              ? `<button type="button" class="s2-stage-prop s2-art-prop gold-book" data-stage-act="take_book" style="--x:85.5%; --y:66%;">
                   <span class="s2-prop-emoji">📕</span>
                   <span class="s2-prop-tag">Pegar o Livro!</span>
                 </button>`
              : ''
          }
        </div>

        <div class="s2-actor-hitbox" id="s2-actor-slot" data-actor="princesa" data-stage-act="princess" style="left:37%; bottom:6px;" title="Falar com a Princesa">
          ${renderCharacterCutout('princesa', st.guardCleared ? 'happy' : st.actorMood)}
        </div>

      </div>
    `;
  }

  function handleStageAction(act) {
    if (!act) return;

    // ---- TAVERNA ----
    if (act === 'mug') {
      playBeep();
      if (!st.mugChecked) {
        st.mugChecked = true;
        st.coins += 25;
        playToyFanfare(true);
        showStageBubble('Bardo', 'Ei! Essas 25 moedas eram minha gorjeta... tá, pode ficar.', 'angry');
        narratorThenLog(
          'Debaixo do caneco tinha 25 moedas!',
          null,
          'action'
        );
        renderRoom(false);
      } else {
        showStageBubble('Bardo', 'Já pegou tudo daí, espertinho.', 'normal');
      }
      return;
    }

    if (act === 'bard') {
      playBeep();
      if (!canInteractWithActor('bardo')) {
        showStageBubble('Bardo', 'Já te contei tudo, herói! O cardápio tá ali na parede.', 'happy');
        return;
      }
      showStageBubble('Bardo', st.insults.bardo ? 'Você de novo? Fala logo.' : 'Bem-vindo à taverna! Quer conversar ou comprar?', st.insults.bardo ? 'angry' : 'normal');
      openTalk('bardo');
      return;
    }

    if (act === 'buy_carrot') {
      playBeep();
      if (st.coins < 25 + st.bardTax) {
        showStageBubble('Bardo', 'Sem dinheiro não rola. Dá uma olhada debaixo daquele caneco ali.', 'angry');
        return;
      }
      st.coins -= 25 + st.bardTax;
      st.boughtCarrot = true;
      addItem('cenoura');
      playToyFanfare(true);
      showStageBubble('Bardo', 'Uma cenoura fresquinha pra você!', 'happy');
      renderRoom(false);
      return;
    }

    if (act === 'buy_acai') {
      playBeep();
      if (st.coins < 45 + st.bardTax) {
        showStageBubble(
          'Bardo',
          st.bardTax
            ? 'Com a taxa de grosseria não dá, né? Pede desculpa que o preço volta ao normal.'
            : 'Falta dinheiro pro açaí! Procura moeda debaixo do caneco ou na bolsa da cerca do estábulo.',
          'angry'
        );
        return;
      }
      st.coins -= 45 + st.bardTax;
      st.boughtAcai = true;
      addItem('acai');
      playToyFanfare(true);
      showStageBubble('Bardo', 'Caprichei no leite ninho! Não derruba na escada.', 'happy');
      narratorThenLog(
        'Você guardou o açaí na mochila.',
        null,
        'action'
      );
      renderRoom(false);
      return;
    }

    if (act === 'buy_ruler') {
      playBeep();
      if (st.coins < 15 + st.bardTax) {
        showStageBubble('Bardo', 'Sem dinheiro, sem espada.', 'angry');
        return;
      }
      st.coins -= 15 + st.bardTax;
      st.boughtRuler = true;
      addItem('regua');
      showStageBubble('Bardo', 'Cuidado pra não quebrar a ponta, herói!', 'happy');
      narratorThenLog(
        'Você comprou a Espada de Régua.',
        null,
        'action'
      );
      renderRoom(false);
      return;
    }

    // ---- ESTÁBULO ----
    if (act === 'saddlebag') {
      playBeep();
      if (!st.saddleBagChecked) {
        st.saddleBagChecked = true;
        st.coins += 15;
        addItem('termo_clt');
        playToyFanfare(true);
        showStageBubble('Cavalo', 'Achou meu papel do acordo! Me dá ele aqui que eu assino com o casco.', 'normal');
        narratorThenLog(
          'Na bolsa da cerca tinha o Papel do Acordo e 15 moedas!',
          null,
          'action'
        );
        renderRoom(false);
      } else {
        sayNarrator('A bolsa da cerca já tá vazia.');
      }
      return;
    }

    if (act === 'horse') {
      playBeep();
      const rideToBridge = () => {
        st.unlockedRooms.add('bridge');
        st.room = 'bridge';
        playToyFanfare(true);
        narratorThenLog('Pocotó! O cavalo te leva até a ponte.', null, 'urgent');
        renderRoom(true);
      };
      if (st.horseSigned && st.horseFed) {
        rideToBridge();
        return;
      }
      const item = st.selectedItem;
      if (item === 'termo_clt' && !st.horseSigned) {
        st.horseSigned = true;
        removeItem('termo_clt');
        playToyFanfare(true);
        if (st.horseFed) {
          showStageBubble('Cavalo', 'Assinado! Agora sim: sobe aí que eu te levo.', 'happy');
          setTimeout(() => { if (isAlive && st.room === 'stable') rideToBridge(); }, 1700);
        } else {
          showStageBubble('Cavalo', 'Assinado! Agora só falta a minha cenoura.', 'happy');
        }
        renderRoom(false);
        if (!st.horseFed) openTalk('cavalo');
        return;
      }
      if (item === 'cenoura' && !st.horseFed) {
        st.horseFed = true;
        removeItem('cenoura');
        playToyFanfare(true);
        if (st.horseSigned) {
          showStageBubble('Cavalo', 'Hmm, crocante! Agora sim: sobe aí que eu te levo.', 'happy');
          setTimeout(() => { if (isAlive && st.room === 'stable') rideToBridge(); }, 1700);
        } else {
          showStageBubble('Cavalo', 'Valeu pela cenoura! Agora falta o papel do acordo. Tá na bolsa pendurada na cerca.', 'happy');
        }
        renderRoom(false);
        if (!st.horseSigned) openTalk('cavalo');
        return;
      }
      if (item === 'regua') {
        playToyFanfare(false);
        showStageBubble('Cavalo', 'Tá me ameaçando com uma régua?! Respeita o cavalo!', 'angry');
        return;
      }
      if (item) {
        playToyFanfare(false);
        showStageBubble('Cavalo', 'Isso aí não é cenoura nem contrato, parceiro.', 'angry');
        return;
      }
      const falta = [];
      if (!st.horseSigned) falta.push('o papel do acordo');
      if (!st.horseFed) falta.push('uma cenoura');
      showStageBubble('Cavalo', `Tô de greve! Só volto a trabalhar com ${falta.join(' e ')}.`, 'angry');
      openTalk('cavalo');
      return;
    }

    if (act === 'troll') {
      playBeep();
      showStageBubble(
        'Troll de RH',
        st.rhPassed ? 'Você já é da firma! Pode seguir pros bastidores ou pro dragão.' : 'Pra passar na minha ponte tem que fazer a entrevista.',
        st.rhPassed ? 'happy' : 'normal'
      );
      if (canInteractWithActor('troll')) openTalk('troll');
      return;
    }

    // ---- BASTIDORES ----
    if (act === 'meds') {
      playBeep();
      if (!st.medBoxOpened) {
        st.medBoxOpened = true;
        addItem('lenco');
        addItem('neosoro');
        playToyFanfare(true);
        narratorThenLog(
          'Na maleta tinha um Lenço e um Remédio de Nariz!',
          null,
          'action'
        );
        renderRoom(false);
      }
      return;
    }

    if (act === 'page1697') {
      if (st.scriptRead) return;
      playBeep();
      st.scriptRead = true;
      addItem('roteiro_1697');
      renderRoom(false);
      const sub = document.getElementById('s2-subpanel');
      if (sub) {
        sub.innerHTML = `
          <div class="s2-doc-callout">
            <strong>📜 Bilhete do Fotógrafo de Cena</strong><br/>
            <em>“Se o Negativo #02 parecer totalmente preto, baixe o arquivo e aumente o brilho/exposição ao máximo para revelar o que foi gravado.”</em><br/>
            <span style="font-family:monospace; font-size:11.5px; color:#831843;">obs. da oficina: etiquetas com prefixo 0x estão em hexadecimal (converta para decimal).</span>
          </div>
        `;
      }
      narratorThenLog(
        'Você guardou o bilhete da câmara escura na mochila.',
        null,
        'action'
      );
      return;
    }

    if (act === 'negative') {
      if (st.negativeFound) return;
      playBeep();
      st.negativeFound = true;
      addItem('negativo_02');
      playToyFanfare(true);
      renderRoom(false);
      const sub = document.getElementById('s2-subpanel');
      if (sub) {
        sub.innerHTML = `
          <div class="s2-doc-callout" style="background:#120810; color:#fda4af; border-color:#f43f5e;">
            <div style="display:flex; gap:14px; align-items:center; flex-wrap:wrap;">
              <img src="/story2/negativo_torre_02.png" alt="Negativo #02" style="width:128px; height:72px; border:2px solid #f43f5e; background:#000;" />
              <div style="flex:1; min-width:220px;">
                <strong>🎞️ NEGATIVO 02</strong><br/>
                Escuro demais pra ser só uma foto ruim. Ninguém pendura no varal uma chapa que não deu em nada.<br/>
                <a href="/story2/negativo_torre_02.png" download="negativo_torre_02.png" class="s2-dl-big">⬇ baixar foto</a>
              </div>
            </div>
          </div>
        `;
      }
      narratorThenLog(
        'Você pegou o negativo escuro do varal.',
        'pera... isso aí não é cenário de papelão não. é um arquivo de verdade. quem pendura um .png num varal dentro de um livro??',
        'urgent'
      );
      return;
    }

    // ---- DRAGÃO ----
    if (act === 'curtain') {
      if (st.curtainOpened) return;
      playCardboardCreak();
      st.curtainOpened = true;
      st.dustLevel = Math.max(0, st.dustLevel - 45);
      showStageBubble('Dragão', '*snif*... ufa, um ventinho!', 'normal');
      narratorThenLog(
        'Você abriu a cortina. Metade da poeira saiu pela janela.',
        null,
        'action'
      );
      renderRoom(false);
      return;
    }

    if (act === 'dragon') {
      if (st.dragonAsleep) {
        showStageBubble('Dragão', 'Zzzzz... *ronco*...', 'happy');
        return;
      }
      const item = st.selectedItem;
      if (item === 'lenco') {
        playBeep();
        st.dustLevel = Math.max(0, st.dustLevel - 45);
        st.selectedItem = null;
        if (st.dustLevel === 0) removeItem('lenco');
        showStageBubble(
          'Dragão',
          st.dustLevel === 0 ? 'Ufa, limpou! Agora aquele remédio de nariz, por favor.' : 'Melhorou... mas ainda tem poeira vindo daquela cortina fechada.',
          'normal'
        );
        renderRoom(false);
        if (canInteractWithActor('dragao')) openTalk('dragao');
        return;
      }
      if (item === 'neosoro') {
        if (st.dustLevel > 0) {
          playSneezeBurst();
          showStageBubble('Dragão', 'ATCHIM!! Com essa poeira toda eu espirro o remédio longe!', 'angry');
          return;
        }
        st.dragonAllergy = 0;
        st.dragonAsleep = true;
        removeItem('neosoro');
        st.unlockedRooms.add('elevator');
        playToyFanfare(true);
        showStageBubble('Dragão', 'Ahhh... respirando de novo... vou tirar um cochilo... Zzz...', 'happy');
        narratorThenLog('O dragão dormiu. A passagem pra Casa de Máquinas tá livre!', null, 'urgent');
        renderRoom(false);
        return;
      }
      if (item === 'regua') {
        playSneezeBurst();
        st.dustLevel = Math.min(100, st.dustLevel + 20);
        showStageBubble('Dragão', 'AI! Para de me bater com régua, levantou mais poeira!', 'angry');
        renderRoom(false);
        return;
      }
      if (item) {
        playSneezeBurst();
        showStageBubble('Dragão', 'ATCHIM! Isso não ajuda meu nariz não.', 'angry');
        return;
      }
      playSneezeBurst();
      showStageBubble('Dragão', 'ATCHIM! Essa poeira tá me matando... me ajuda?', 'angry');
      if (canInteractWithActor('dragao')) openTalk('dragao');
      return;
    }

    if (act === 'collar') {
      if (st.collarInspected) return;
      playBeep();
      if (!st.dragonAsleep) {
        playSneezeBurst();
        showStageBubble('Dragão', 'ATCHIM! Sai de perto do meu pescoço!', 'angry');
        return;
      }
      st.collarInspected = true;
      addItem('placa_hex');
      renderRoom(false);
      const sub = document.getElementById('s2-subpanel');
      if (sub) {
        sub.innerHTML = `
          <div class="s2-doc-callout">
            <strong>🏷️ COLEIRA DE LATÃO DO DRAGÃO:</strong><br/>
            <code>UNIDADE MECÂNICA DE SOPRO — LOTE #0x2F // TENSÃO DO ELEVADOR: 220V EXATOS</code>
          </div>
        `;
      }
      narratorThenLog(
        'Gravado no latão da coleira: LOTE #0x2F. E logo abaixo, 220V.',
        null,
        'action'
      );
      return;
    }

    // ---- CASA DE MÁQUINAS ----
    if (act.startsWith('brk_')) {
      playBeep();
      const idx = Number(act.split('_')[1]);
      const volts = [110, 45, 75, 35];
      st.breakers[idx] = !st.breakers[idx];
      const sum = st.breakers.reduce((acc, on, k) => acc + (on ? volts[k] : 0), 0);
      if (sum === 220) {
        playToyFanfare(true);
        sayNarrator('CLACK! 220V. A luzinha do leitor de crachá acendeu.');
      }
      renderRoom(false);
      return;
    }

    if (act === 'badge_reader') {
      playBeep();
      const volts = [110, 45, 75, 35];
      const curSum = st.breakers.reduce((acc, on, k) => acc + (on ? volts[k] : 0), 0);
      if (st.elevatorUnlocked) {
        sayNarrator('O elevador já tá aberto.');
        return;
      }
      if (curSum !== 220) {
        playToyFanfare(false);
        st.selectedItem = null;
        sayNarrator(`O leitor tá sem energia (${curSum}V). Ele precisa de 220V certinho.`);
        return;
      }
      const item = st.selectedItem;
      if (item && item !== 'cracha_rh') {
        playToyFanfare(false);
        sayNarrator('Bip-bip. O leitor não aceita isso.');
        return;
      }
      if (item !== 'cracha_rh') {
        sayNarrator('O leitor pisca esperando um crachá.');
        showGiveMenu('badge_reader', 'Passar no leitor:');
        return;
      }
      st.elevatorUnlocked = true;
      st.selectedItem = null;
      st.unlockedRooms.add('penthouse');
      playToyFanfare(true);
      narratorThenLog('DING! O elevador abriu. Próxima parada: a cobertura da Princesa.', null, 'action');
      renderRoom(false);
      return;
    }

    // ---- COBERTURA DA PRINCESA ----
    if (act === 'princess') {
      playBeep();
      if (st.guardCleared) {
        showStageBubble('Princesa', 'Já te dei 5 estrelas no app. Pega o livro ali e tchau!', 'happy');
        return;
      }
      const item = st.selectedItem;
      if (item === 'acai') {
        const wasBlocked = st.princessBlocked;
        st.princessBlocked = false;
        st.guardCleared = true;
        removeItem('acai');
        playToyFanfare(true);
        showStageBubble(
          'Princesa',
          wasBlocked ? '...é açaí? Tá, desbloqueado. Pode levar aquele livro chato ali do pufe.' : 'Até que enfim! Pode levar aquele livro chato ali do pufe.',
          'happy'
        );
        sayNarrator('A Princesa pegou o açaí, voltou pros stories e largou o livro no pufe.');
        setOperatorRemark(
          'mano kkkkkkk a jornada épica inteira era um frete de açaí sem gorjeta. pega esse livro no pufe e vamo vazar.',
          { delayBefore: 420, priority: 'urgent', key: true }
        );
        renderRoom(false);
        return;
      }
      if (item) {
        playToyFanfare(false);
        showStageBubble('Princesa', st.princessBlocked ? 'Você tá bloqueado. E isso nem é açaí.' : 'Eca, o que eu vou fazer com isso? Cadê meu açaí?', 'angry');
        return;
      }
      if (st.princessBlocked) {
        showStageBubble('Princesa', 'Você tá bloqueado, querido.', 'angry');
      } else if (!hasItem('acai')) {
        showStageBubble('Princesa', 'Subiu até aqui sem meu açaí?! Volta na taverna e compra.', 'angry');
      } else {
        showStageBubble('Princesa', 'Ai, finalmente o delivery! Cadê meu açaí?', 'normal');
      }
      if (canInteractWithActor('princesa')) openTalk('princesa');
      return;
    }

    if (act === 'take_book') {
      playBeep();
      isAlive = false;
      scrollSeq++;
      if (bubbleTimer) clearTimeout(bubbleTimer);
      finishStory();
    }
  }

  // Cenário pintado 16:9 vive numa camada própria (.s2-artboard) que imita background "cover":
  // o que é posicionado dentro dela em % fica grudado na pintura em qualquer proporção de tela.
  // Quando a imagem carrega, o palco vira .has-art (some com nuvem/plaquinha de papelão que brigam com a arte);
  // se não carregar, fica o gradiente e o visual antigo.
  const sceneArtCache = new Map();

  // Só em dev (o Vite arranca do build): pular direto pra qualquer sala pra testar cenário/layout.
  if (import.meta.env.DEV) {
    window.__s2 = {
      st,
      goto(room, patch = {}) {
        Object.assign(st, patch);
        st.unlockedRooms.add(room);
        st.room = room;
        renderRoom(false);
      },
    };
  }
  function mountSceneArt(canvas) {
    const roomEl = canvas.querySelector('.s2-stage-room');
    if (!roomEl) return;
    if (!roomEl.querySelector(':scope > .s2-artboard')) {
      roomEl.insertAdjacentHTML('afterbegin', '<div class="s2-artboard"></div>');
    }
    const m = /url\('([^']+)'\)/.exec(roomEl.getAttribute('style') || '');
    if (!m) return;
    const url = m[1];
    const mark = (ok) => { if (ok) roomEl.classList.add('has-art'); };
    if (sceneArtCache.has(url)) {
      mark(sceneArtCache.get(url));
      return;
    }
    const img = new Image();
    img.onload = () => { sceneArtCache.set(url, true); mark(true); };
    img.onerror = () => sceneArtCache.set(url, false);
    img.src = url;
  }

  function renderRoom(announceArrival = false) {
    renderMapAndInventory();

    const hdr = document.getElementById('s2-room-header');
    const canvas = document.getElementById('s2-scene-canvas');
    const spots = document.getElementById('s2-hotspots-bar');
    const sub = document.getElementById('s2-subpanel');
    if (!hdr || !canvas || !spots || !sub) return;

    canvas.innerHTML = renderInteractiveStageHtml(st.room);
    sub.innerHTML = '';
    mountSceneArt(canvas);

    // Bind de todos os objetos/personagens clicáveis direto dentro do palco!
    canvas.querySelectorAll('[data-stage-act]').forEach((el) => {
      // stopPropagation: um ponto clicável DENTRO do personagem (ex.: coleira do dragão) não dispara o personagem junto
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        handleStageAction(el.getAttribute('data-stage-act'));
      });
    });

    if (st.room === 'tavern') {
      hdr.innerHTML = `<span>🍺 PALCO 1 — TAVERNA</span><span>Clique nas coisas e nas pessoas do palco</span>`;
      if (announceArrival) sayNarrator('O Bardo boceja encostado no balcão.');
      spots.innerHTML = [
        !st.mugChecked ? `<button type="button" class="s2-spot-btn" data-bar-act="mug">🍺 Olhar Caneco</button>` : '',
        canInteractWithActor('bardo') ? `<button type="button" class="s2-spot-btn" data-bar-act="bard">🎭 Falar com o Bardo</button>` : '',
        `<button type="button" class="s2-spot-btn" id="s2-goto-stable">🐴 Ir ao Estábulo ➡️</button>`,
      ].join('');
      document.getElementById('s2-goto-stable')?.addEventListener('click', () => {
        playCardboardCreak();
        st.room = 'stable';
        renderRoom(true);
      });
    } else if (st.room === 'stable') {
      hdr.innerHTML = `<span>🐴 PALCO 2 — ESTÁBULO</span><span>${st.horseSigned && st.horseFed ? '✅ Greve acabou' : `⚠️ Cavalo de greve (${[st.horseSigned, st.horseFed].filter(Boolean).length}/2)`}</span>`;
      if (announceArrival) sayNarrator('O cavalo cruza os cascos na frente da faixa de greve.');
      const horseReady = st.horseSigned && st.horseFed;
      spots.innerHTML = [
        !st.saddleBagChecked ? `<button type="button" class="s2-spot-btn" data-bar-act="saddlebag">👜 Bolsa na cerca</button>` : '',
        horseReady
          ? `<button type="button" class="s2-spot-btn" data-bar-act="horse">🏇 Ir até a ponte ➡️</button>`
          : canInteractWithActor('cavalo')
            ? `<button type="button" class="s2-spot-btn" data-bar-act="horse">🐴 Falar com o cavalo</button>`
            : '',
      ].join('');
    } else if (st.room === 'bridge') {
      hdr.innerHTML = `<span>💼 PALCO 3 — PONTE DO TROLL DO RH</span><span>${st.rhPassed ? '✅ Aprovado' : 'Entrevista'}</span>`;
      const RH_ROUNDS = [
        {
          q: '1/3 — "Aqui somos uma família! Se o dragão botar fogo no castelo no domingo às 23h, o que você faz?"',
          opts: [
            { txt: '"Corro pra ajudar sorrindo, eu amo trabalhar!"', ok: true },
            { txt: '"Desligo o celular e vejo isso na segunda."', ok: false },
            { txt: '"Chamo o sindicato do cavalo."', ok: false },
          ],
        },
        {
          q: '2/3 — "Se você fosse um objeto do castelo, qual seria?"',
          opts: [
            { txt: '"Uma guilhotina, pra acabar com essa entrevista."', ok: false },
            { txt: '"Uma tocha que nunca apaga, igual minha vontade de trabalhar!"', ok: true },
            { txt: '"Um balde furado."', ok: false },
          ],
        },
        {
          q: '3/3 — "O salário é pago em experiência e café frio. Topa?"',
          opts: [
            { txt: '"Topo! Dinheiro não é tudo!"', ok: true },
            { txt: '"Nem ferrando, cadê o dinheiro?"', ok: false },
          ],
        },
      ];

      if (!st.rhPassed) {
        spots.innerHTML = '';
        const cur = RH_ROUNDS[st.rhStep];
        sub.innerHTML = `
          <div class="s2-quiz-box">
            <div class="s2-quiz-q">${cur.q}</div>
            <div class="s2-quiz-opts">
              ${cur.opts.map((o) => `<button type="button" class="s2-quiz-btn" data-rh-ok="${o.ok}">${o.txt}</button>`).join('')}
            </div>
          </div>
        `;
        sub.querySelectorAll('.s2-quiz-btn').forEach((b) => {
          b.addEventListener('click', () => {
            playBeep();
            if (b.getAttribute('data-rh-ok') === 'true') {
              st.rhStep += 1;
              if (st.rhStep >= RH_ROUNDS.length) {
                st.rhPassed = true;
                addItem('cracha_rh');
                st.unlockedRooms.add('backstage');
                st.unlockedRooms.add('dragon');
                playToyFanfare(true);
                showStageBubble('Troll de RH', 'Arrepiei! Aprovado! Toma teu crachá de herói.', 'happy');
                narratorThenLog(
                  'Você ganhou o Crachá de Herói. Agora dá pra ir nos Bastidores e no Covil do Dragão.',
                  null,
                  'urgent'
                );
              } else {
                showStageBubble('Troll de RH', 'Adorei! Próxima pergunta...', 'happy');
              }
              renderRoom(false);
            } else {
              st.rhStep = 0;
              playToyFanfare(false);
              showStageBubble('Troll de RH', 'Hmm... isso não combina com a nossa família. Começa de novo!', 'angry');
              if (!(triggerRisadaVoiceReaction && triggerRisadaVoiceReaction({ cooldownMs: 50000 }))) {
                setOperatorRemark('foi sincero na entrevista de RH e tomou fumo na hora kkkkk mente pô!', { priority: 'action' });
              }
              renderRoom(false);
            }
          });
        });
      } else {
        spots.innerHTML = `
          <button type="button" class="s2-spot-btn" id="s2-b-go-back">🎞️ Ir pros Bastidores ➡️</button>
          <button type="button" class="s2-spot-btn" id="s2-b-go-drag">🐉 Ir pro Covil do Dragão ➡️</button>
        `;
        document.getElementById('s2-b-go-back')?.addEventListener('click', () => {
          playCardboardCreak();
          st.room = 'backstage';
          renderRoom(true);
        });
        document.getElementById('s2-b-go-drag')?.addEventListener('click', () => {
          playCardboardCreak();
          st.room = 'dragon';
          renderRoom(true);
        });
      }
    } else if (st.room === 'backstage') {
      hdr.innerHTML = `<span>🎞️ PALCO 4 — BASTIDORES</span><span>${st.medBoxOpened && st.scriptRead && st.negativeFound ? '✅ Tudo recolhido' : 'Tem coisa pra pegar aqui'}</span>`;
      if (announceArrival) sayNarrator('Atrás do cenário tem uma maleta, uma folha largada e um varal de fotos com luz vermelha.');
      spots.innerHTML = [
        !st.medBoxOpened ? `<button type="button" class="s2-spot-btn" data-bar-act="meds">🧰 Maleta</button>` : '',
        !st.scriptRead ? `<button type="button" class="s2-spot-btn" data-bar-act="page1697">📜 Folha</button>` : '',
        !st.negativeFound ? `<button type="button" class="s2-spot-btn" data-bar-act="negative">🎞️ Negativo</button>` : '',
        `<button type="button" class="s2-spot-btn" id="s2-bs-dragon">🐉 Ir pro Dragão ➡️</button>`,
      ].join('');
      document.getElementById('s2-bs-dragon')?.addEventListener('click', () => {
        playCardboardCreak();
        st.room = 'dragon';
        renderRoom(true);
      });
    } else if (st.room === 'dragon') {
      hdr.innerHTML = `<span>🐉 PALCO 5 — COVIL DO DRAGÃO</span><span>Poeira no ar: ${st.dustLevel}%</span>`;
      if (announceArrival) sayNarrator(st.dragonAsleep ? 'O dragão dorme tranquilo.' : 'O dragão funga alto, com uma bolsa de gelo na cabeça.');
      spots.innerHTML = [
        !st.curtainOpened ? `<button type="button" class="s2-spot-btn" data-bar-act="curtain">🪟 Abrir a cortina</button>` : '',
        !st.dragonAsleep && canInteractWithActor('dragao') ? `<button type="button" class="s2-spot-btn" data-bar-act="dragon">🐉 Falar com o dragão</button>` : '',
        !st.collarInspected ? `<button type="button" class="s2-spot-btn" data-bar-act="collar">🏷️ Coleira</button>` : '',
        st.dragonAsleep ? `<button type="button" class="s2-spot-btn" id="s2-dr-elev">⚡ Casa de Máquinas ➡️</button>` : '',
      ].join('');
      document.getElementById('s2-dr-elev')?.addEventListener('click', () => {
        playCardboardCreak();
        st.room = 'elevator';
        renderRoom(true);
      });
    } else if (st.room === 'elevator') {
      const volts = [110, 45, 75, 35];
      const curSum = st.breakers.reduce((acc, on, k) => acc + (on ? volts[k] : 0), 0);
      hdr.innerHTML = `<span>⚡ PALCO 6 — CASA DE MÁQUINAS</span><span>Energia: ${curSum}V / 220V</span>`;
      if (announceArrival) sayNarrator('O elevador tá sem força. Tem um painel de alavancas e um leitor de crachá na parede.');
      spots.innerHTML = [
        !st.elevatorUnlocked ? `<button type="button" class="s2-spot-btn" data-bar-act="badge_reader">🪪 Leitor de crachá</button>` : '',
        st.elevatorUnlocked ? `<button type="button" class="s2-spot-btn" id="s2-el-top">👑 Subir pra cobertura ➡️</button>` : '',
      ].join('');
      document.getElementById('s2-el-top')?.addEventListener('click', () => {
        playCardboardCreak();
        st.room = 'penthouse';
        renderRoom(true);
      });
    } else if (st.room === 'penthouse') {
      hdr.innerHTML = `<span>👑 PALCO 7 — COBERTURA DA PRINCESA</span><span>Topo da torre</span>`;
      if (announceArrival) sayNarrator('A Princesa masca chiclete na frente do ring light, esperando o delivery.');
      const missingClues = !st.scriptRead || !st.collarInspected || !st.negativeFound;
      if (missingClues) {
        sub.innerHTML = `
          <div class="s2-doc-callout" style="border-color:#b45309; background:#fffbeb; color:#78350f;">
            ⚠️ <strong>Antes de sair:</strong> ainda falta coisa pro enigma do livro (${!st.scriptRead ? '[folha nos Bastidores] ' : ''}${!st.negativeFound ? '[negativo nos Bastidores] ' : ''}${!st.collarInspected ? '[coleira do Dragão]' : ''}). Dá pra voltar pelo mapa lá em cima.
          </div>
        `;
      }
      spots.innerHTML = !st.guardCleared
        ? canInteractWithActor('princesa')
          ? `<button type="button" class="s2-spot-btn" data-bar-act="princess">👑 Falar com a Princesa</button>`
          : ''
        : `<button type="button" class="s2-spot-btn" data-bar-act="take_book" style="background:#be185d; color:#fff; border-color:#fde047;">📕 Pegar o Livro e Voltar pra Caverna</button>`;
    }

    spots.querySelectorAll('[data-bar-act]').forEach((b) => {
      b.addEventListener('click', () => handleStageAction(b.getAttribute('data-bar-act')));
    });
  }

  // Verifica se já existe clipe de voz de entrada do Conto 2 (`/voices/story2_entrada.mp3`), senão usa texto + eco!
  renderRoom(false);
  fetch('/voices/story2_entrada.mp3', { method: 'HEAD' })
    .then((r) => r.ok && (r.headers.get('content-type') || '').includes('audio'))
    .catch(() => false)
    .then(async (hasVoice) => {
      if (!isAlive) return;
      // Regra: o narrador do conto termina primeiro, ~650ms de respiro, e só então o `log` mete o bedelho
      await sayNarrator('A cortina abriu! Clique nos personagens pra conversar (dá até pra xingar). Pra dar um item, clique em quem vai receber.');
      await new Promise((r) => setTimeout(r, 650));
      {
        if (!isAlive || entryLogPlayed) return; // o log já reagiu na historinha (página do reino de papelão)
        if (hasVoice) {
          // Cravado no envelope real do story2_entrada.mp3 (7.16s): 0.06 "puta merda" → 0.80 "agora é" → 1.46 "teatrinho..." → 4.68 "vê se..."
          setOperatorRemark('puta merda, agora é teatrinho de papelão colado com fita crepe?! vê se não demora nessa bosta rosa, mano.', {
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
          setOperatorRemark(
            'puta merda, saímos duma guarita gelada direto pra um teatrinho de papelão colado com fita crepe?! vê se acha logo o livro dessa bosta rosa.',
            { priority: 'urgent' }
          );
        }
      }
    });
}
