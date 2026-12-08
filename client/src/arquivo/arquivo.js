// ============================================================================
// O ARQUIVO (Cliente) — A Sala Branca Climatizada (23,0 °C), as 5 Gavetas e os 3 Finais
// Sincronizado ao milissegundo com as gravações reais da Helena, da Sofia e do Lúcio.
//   1. [ TRANCAR DE NOVO ] — Devolve a amnésia misericordiosa ("Não clique. Ele tá dormindo.")
//   2. [ APAGAR A LUZ ]    — Ele guarda Helena e Sofia e descansa quando a luz apaga
//   3. NÃO CLICAR POR 60s  — O 3º Final Secreto Canônico (aprendeu a não clicar!)
// ============================================================================
import './arquivo.css';
import { openHintModal } from '../hintWidget.js';
import { playBgm, stopBgm, duckBgm } from '../soundtracks.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let current = null;
export function stopArquivo() {
  current?.dispose();
  current = null;
}

// Polaroid ilustrada em SVG caso a arte fotográfica /arquivo/porta_retrato_familia.webp ainda não esteja na pasta
function fallbackPolaroidSvg() {
  return `
    <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-label="Foto da cabaninha">
      <defs>
        <radialGradient id="lanGlow" cx="50%" cy="68%" r="55%">
          <stop offset="0%" stop-color="#fde68a" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0.92"/>
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill="#1e1b2e"/>
      <rect width="320" height="200" fill="url(#lanGlow)"/>
      <path d="M0 24 Q160 72 320 20 L320 0 L0 0 Z" fill="#e2e8f0" opacity="0.86"/>
      <path d="M12 18 L160 56 L308 16" stroke="#94a3b8" stroke-width="2" fill="none"/>
      <rect x="48" y="24" width="6" height="16" rx="1" fill="#b45309" transform="rotate(-12 48 24)"/>
      <rect x="266" y="20" width="6" height="16" rx="1" fill="#b45309" transform="rotate(14 266 20)"/>
      <circle cx="112" cy="112" r="18" fill="#292524"/>
      <path d="M84 190 Q112 134 140 190 Z" fill="#334155"/>
      <circle cx="160" cy="128" r="14" fill="#292524"/>
      <path d="M138 192 Q160 146 182 192 Z" fill="#7c2d12"/>
      <circle cx="208" cy="115" r="17" fill="#292524"/>
      <path d="M182 190 Q208 136 236 190 Z" fill="#3f3f46"/>
      <rect x="153" y="168" width="14" height="20" rx="3" fill="#facc15"/>
      <circle cx="160" cy="176" r="5" fill="#fef9c3"/>
      <rect x="52" y="176" width="28" height="5" fill="#991b1b"/>
      <rect x="54" y="170" width="26" height="5" fill="#1e40af"/>
      <rect x="51" y="164" width="29" height="5" fill="#065f46"/>
      <text x="248" y="188" fill="#fb923c" font-family="monospace" font-size="10" opacity="0.85">09 · '07</text>
    </svg>`;
}

export async function renderArquivoScreen({ app, apiPost, setOperatorRemark }) {
  stopArquivo();
  let alive = true;
  const timers = new Set();
  const activeAudios = new Set();

  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms);
    timers.add(id);
    return id;
  };

  function stopAllSceneAudio() {
    activeAudios.forEach((a) => {
      try { a.pause(); a.src = ''; } catch {}
    });
    activeAudios.clear();
    duckBgm(false);
  }

  function playTrackedAudio(url, { onEnded = null, vol = 0.95 } = {}) {
    stopAllSceneAudio();
    const au = new Audio(url);
    au.volume = vol;
    activeAudios.add(au);
    duckBgm(true);
    au.addEventListener('ended', () => {
      activeAudios.delete(au);
      if (activeAudios.size === 0) duckBgm(false);
      onEnded?.();
    });
    au.play().catch(() => {
      if (activeAudios.size === 0) duckBgm(false);
    });
    return au;
  }

  // Digita texto sincronizado com os timestamps reais do áudio (`{ pause }` / `{ text, durationMs }` / `{ newLine }`)
  async function typeTimedSteps(container, steps, checkConnected = () => alive) {
    let p = document.createElement('p');
    container.appendChild(p);
    for (const st of steps) {
      if (!alive || !checkConnected()) return;
      if (st.newPar) {
        p = document.createElement('p');
        container.appendChild(p);
        continue;
      }
      if (st.pause) {
        await sleep(st.pause);
        continue;
      }
      if (st.text) {
        const startT = performance.now();
        const len = Math.max(1, st.text.length);
        const dur = st.durationMs || len * 32;
        for (let i = 0; i < st.text.length; i++) {
          if (!alive || !checkConnected()) return;
          p.textContent += st.text[i];
          const targetElapsed = ((i + 1) / len) * dur;
          const waitMs = targetElapsed - (performance.now() - startT);
          if (waitMs > 4) await sleep(waitMs);
        }
      }
    }
  }

  // Áudio sintético sutil da sala (ar-condicionado a 23°C + gaveta + clac do interruptor + caixinha de música)
  let ac = null;
  let humGain = null;
  function getAudio() {
    try {
      if (!ac) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        ac = new Ctx();
        const osc = ac.createOscillator();
        const flt = ac.createBiquadFilter();
        humGain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.value = 60;
        flt.type = 'lowpass';
        flt.frequency.value = 140;
        humGain.gain.value = 0.012;
        osc.connect(flt);
        flt.connect(humGain);
        humGain.connect(ac.destination);
        osc.start();
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch {
      return null;
    }
  }

  function sfxSlide() {
    const c = getAudio();
    if (!c) return;
    const t0 = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.18), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.06));
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = buf;
    f.type = 'bandpass';
    f.frequency.value = 680;
    g.gain.value = 0.14;
    s.connect(f); f.connect(g); g.connect(c.destination);
    s.start(t0);
  }

  function sfxSwitchOff() {
    stopBgm(0.12);
    const c = getAudio();
    if (!c) return;
    if (humGain) humGain.gain.setTargetAtTime(0.0001, c.currentTime, 0.04);
    const t0 = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(190, t0);
    o.frequency.exponentialRampToValueAtTime(52, t0 + 0.065);
    g.gain.setValueAtTime(0.24, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + 0.08);
  }

  function playLullabyChime() {
    const c = getAudio();
    if (!c) return;
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 523.25];
    notes.forEach((freq, i) => {
      const t0 = c.currentTime + 0.6 + i * 0.68;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.045, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.4);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + 1.45);
    });
  }

  document.body.className = 'arquivo-mode awakened-cursors';
  document.title = 'naoclique // arquivo';
  app.style.visibility = 'visible';

  const res = await apiPost('/api/arquivo/state');
  let A = res?.arquivo;
  if (!A) return;

  if (A.choice) {
    renderEndingScreen(A.choice, { instant: true });
    return;
  }

  playBgm('arquivo', { fadeInSec: 2.6 });

  app.innerHTML = `
    <div class="arq-shell" id="arq-shell">
      <div class="arq-ceiling-lamp"></div>
      <div class="arq-top">
        <div class="operator-feed arq-feed" id="arq-feed">
          <span class="operator-tag ${A.identityRevealed ? 'is-lucio' : ''}" id="arq-op-tag">${A.identityRevealed ? 'lúcio' : 'log'}</span>
          <span id="operator-msg"></span>
        </div>
        <div class="arq-thermo" title="Climatização cirúrgica da sala">
          <i class="arq-thermo-led"></i>
          <span id="arq-temp-label">23,0 °C · ESTÁVEL</span>
        </div>
      </div>

      <div class="arq-stage">
        <div class="arq-cabinet">
          <div class="arq-cab-head">ARQUIVO METÁLICO // L.O.G.</div>
          <div id="arq-drawers"></div>
        </div>

        <div class="arq-desk-col">
          <div class="arq-desk-card">
            <div class="arq-desk-title">Escrivaninha</div>
            <button type="button" class="arq-frame-btn" id="arq-photo-btn"></button>
          </div>
          <div class="arq-desk-card">
            <div class="arq-desk-title">Canto da Escada</div>
            <div class="arq-box-note">
              Uma caixa de papelão semiaberta com dois lençóis dobrados, prendedores de madeira, um gravador pequeno e uma lanterna amarela fria. A luz branca do teto continua acesa.
            </div>
          </div>
        </div>
      </div>

      <div class="arq-foot" id="arq-foot">
        Sala branca acima da escada · A porta ficou encostada atrás de você.
      </div>
    </div>
  `;

  const bgProbe = new Image();
  bgProbe.onload = () => {
    const sh = document.getElementById('arq-shell');
    if (sh) {
      sh.style.setProperty('--arq-room-bg', `url(${bgProbe.src})`);
      sh.classList.add('has-room-art');
    }
  };
  bgProbe.src = '/arquivo/arquivo_sala_bg.webp';

  function updateTagIdentity(animate = false) {
    const tag = document.getElementById('arq-op-tag');
    if (!tag || !A.identityRevealed) return;
    if (!animate) {
      tag.textContent = 'lúcio';
      tag.classList.add('is-lucio');
      return;
    }
    later(() => { tag.textContent = 'l.o.g.'; }, 450);
    later(() => {
      tag.textContent = 'lúcio';
      tag.classList.add('is-lucio');
    }, 1550);
  }

  function renderDrawers() {
    const wrap = document.getElementById('arq-drawers');
    if (!wrap) return;
    wrap.innerHTML = A.drawers
      .map((d) => {
        const cls = ['arq-drawer', d.unlocked ? 'is-open' : '', d.inspected ? 'is-read' : ''].filter(Boolean).join(' ');
        const status = d.unlocked ? (d.inspected ? 'ABERTA ✓' : 'DESTRANCADA') : '🔒 TRANCADA';
        return `
          <button type="button" class="${cls}" data-drawer="${d.n}">
            <span class="arq-drw-slot">
              <span class="arq-drw-roman">${esc(d.roman)}</span>
              <span class="arq-drw-tag">${esc(d.tag)}</span>
            </span>
            <span class="arq-drw-lock">${status}</span>
          </button>`;
      })
      .join('');

    wrap.querySelectorAll('[data-drawer]').forEach((btn) => {
      btn.addEventListener('click', () => openDrawerModal(Number(btn.dataset.drawer)));
    });

    const photoBtn = document.getElementById('arq-photo-btn');
    if (photoBtn) {
      if (A.allUnlocked) {
        photoBtn.disabled = false;
        photoBtn.className = 'arq-frame-btn ready';
        photoBtn.innerHTML = `🖼️ <strong>Porta-retrato destravado</strong><br/><span>Virar a moldura para cima</span>`;
      } else {
        photoBtn.disabled = true;
        photoBtn.className = 'arq-frame-btn';
        photoBtn.innerHTML = `🖼️ Porta-retrato virado com o vidro para baixo.<br/><small>(destrava quando todas as 5 gavetas forem abertas)</small>`;
      }
    }
  }

  document.getElementById('arq-photo-btn')?.addEventListener('click', async () => {
    if (!A.allUnlocked) return;
    sfxSlide();
    const r = await apiPost('/api/arquivo/turn-photo');
    if (r?.arquivo) A = r.arquivo;
    openClimaxScene();
  });

  async function openDrawerModal(n) {
    getAudio();
    sfxSlide();
    const d = A.drawers.find((x) => x.n === n);
    if (!d) return;

    if (d.unlocked) {
      const r = await apiPost('/api/arquivo/inspect', { drawer: n });
      if (r?.arquivo) A = r.arquivo;
      renderDrawers();
      showDocumentModal(d.roman, r?.doc || d.doc, r?.firstInspect);
      return;
    }

    const ov = document.createElement('div');
    ov.className = 'arq-modal-ov';
    const placeholder =
      d.lockType === 'digits2' ? '__' : d.lockType === 'time4' ? 'HH:MM' : d.lockType === 'cipher4' ? '_ _ _ _' : '_ _ _ _ _';
    ov.innerHTML = `
      <div class="arq-modal" id="arq-lock-box">
        <div class="arq-doc-code">GAVETA ${esc(d.roman)} // TRANCA MECÂNICA</div>
        <h3 class="arq-doc-title">${esc(d.tag)}</h3>
        <div class="arq-lock-prompt">
          ${(d.prompt || []).map((p) => `<p>${esc(p)}</p>`).join('')}
        </div>
        ${d.hintSub ? `<div class="arq-lock-sub">${esc(d.hintSub)}</div>` : ''}
        ${d.cipherPreview ? `<div class="arq-cipher-box">${esc(d.cipherPreview)}</div>` : ''}
        <form class="arq-lock-form" id="arq-lock-form" autocomplete="off">
          <input class="arq-lock-in" id="arq-lock-in" maxlength="20" placeholder="${placeholder}" spellcheck="false" autocapitalize="off" />
          <button type="submit" class="arq-btn">DESTRANCAR</button>
        </form>
        <div class="arq-lock-reply" id="arq-lock-reply"></div>
        <div class="arq-modal-foot">
          <button type="button" class="arq-btn ghost" id="arq-lock-hint">💡 Dica</button>
          <button type="button" class="arq-btn ghost" id="arq-lock-close">Fechar</button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    const inp = ov.querySelector('#arq-lock-in');
    later(() => inp?.focus(), 80);

    const close = () => ov.remove();
    ov.querySelector('#arq-lock-close')?.addEventListener('click', close);
    ov.querySelector('#arq-lock-hint')?.addEventListener('click', () => {
      openHintModal({ target: `arquivo_${n}`, apiPost, theme: 'terminal' });
    });
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });

    let busy = false;
    ov.querySelector('#arq-lock-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      const answer = inp.value.trim();
      if (!answer) return;
      busy = true;
      const r = await apiPost('/api/arquivo/unlock', { drawer: n, answer });
      busy = false;
      if (!r) return;
      if (r.correct) {
        A = r.arquivo;
        sfxSlide();
        close();
        renderDrawers();
        if (n === 5) updateTagIdentity(true);
        showDocumentModal(d.roman, r.doc, true);
        return;
      }
      const box = ov.querySelector('#arq-lock-box');
      box?.classList.remove('shake');
      void box?.offsetWidth;
      box?.classList.add('shake');
      const rep = ov.querySelector('#arq-lock-reply');
      if (rep) rep.textContent = r.near || 'Nada. A tranca continua presa.';
      inp.select();
    });
  }

  function showDocumentModal(roman, doc, triggerReaction = false) {
    if (!doc) return;
    stopAllSceneAudio();
    const ov = document.createElement('div');
    ov.className = 'arq-modal-ov';
    const playerHtml = doc.audioPlayer
      ? `<div class="arq-audio-box">
          <span class="arq-audio-lbl">${esc(doc.audioPlayer.label)}</span>
          <button type="button" class="arq-audio-play" id="arq-doc-play">Ouvir gravação</button>
        </div>`
      : '';
    ov.innerHTML = `
      <div class="arq-modal">
        <div class="arq-doc-code">GAVETA ${esc(roman)} // ${esc(doc.code || '')}</div>
        <h3 class="arq-doc-title">${esc(doc.title || '')}</h3>
        <div id="arq-doc-media">${playerHtml}</div>
        <div class="arq-doc-body">
          ${(doc.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
        </div>
        <div id="arq-doc-voice-sub"></div>
        <div class="arq-modal-foot">
          <button type="button" class="arq-btn" id="arq-doc-ok">Guardar na pasta</button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);

    if (doc.imageUrl) {
      const im = new Image();
      im.className = 'arq-doc-img';
      im.title = 'Clique para ampliar';
      im.addEventListener('click', () => {
        const z = document.createElement('div');
        z.className = 'arq-zoom-ov';
        z.innerHTML = `<img src="${esc(doc.imageUrl)}" alt="" />`;
        z.addEventListener('click', () => z.remove());
        document.body.appendChild(z);
      });
      im.onload = () => ov.querySelector('#arq-doc-media')?.prepend(im);
      im.src = doc.imageUrl;
    }

    // Player embutido da Fita da Sofia (Gaveta I) ou da Caixa Postal Helena+Sofia (Gaveta IV)
    const playBtn = ov.querySelector('#arq-doc-play');
    if (playBtn && doc.audioPlayer?.urls?.length) {
      let playing = false;
      const urls = doc.audioPlayer.urls;
      const playSeq = (idx) => {
        if (idx >= urls.length || !ov.isConnected) {
          playing = false;
          playBtn.textContent = 'Ouvir de novo';
          return;
        }
        playing = true;
        playBtn.textContent = idx === 0 && urls.length > 1 ? '⏸ Tocando (Helena)...' : urls.length > 1 ? '⏸ Tocando (Sofia)...' : '⏸ Tocando fita...';
        playTrackedAudio(urls[idx], { onEnded: () => playSeq(idx + 1) });
      };
      playBtn.addEventListener('click', () => {
        if (playing) {
          stopAllSceneAudio();
          playing = false;
          playBtn.textContent = 'Ouvir gravação';
        } else {
          playSeq(0);
        }
      });
    }

    // Reação dublada e sincronizada do Lúcio (ex.: Gaveta III — quebra emocional em 35,5s)
    if (doc.voiceUrl && Array.isArray(doc.voiceSteps)) {
      const subWrap = ov.querySelector('#arq-doc-voice-sub');
      const liveBox = document.createElement('div');
      liveBox.className = 'arq-live-voice';
      subWrap?.appendChild(liveBox);
      playTrackedAudio(doc.voiceUrl);
      typeTimedSteps(liveBox, doc.voiceSteps, () => ov.isConnected);
    } else if (triggerReaction && Array.isArray(doc.logReaction) && doc.logReaction.length) {
      setOperatorRemark(doc.logReaction, { priority: 'urgent', delayBefore: 350 });
    }

    const close = () => {
      stopAllSceneAudio();
      ov.remove();
    };
    ov.querySelector('#arq-doc-ok')?.addEventListener('click', close);
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  }

  // ------------------------------------------------------------------ O CLÍMAX E OS 3 FINAIS
  async function openClimaxScene() {
    stopAllSceneAudio();
    document.querySelectorAll('.arq-modal-ov, .arq-climax-ov').forEach((e) => e.remove());
    const ov = document.createElement('div');
    ov.className = 'arq-climax-ov';
    ov.innerHTML = `
      <div class="arq-polaroid" id="arq-polaroid">
        <div id="arq-photo-slot">${fallbackPolaroidSvg()}</div>
        <div class="arq-polaroid-cap">Caverna dos Contos — Lúcio, Helena & Sofia</div>
      </div>
      <div class="arq-monologue" id="arq-mono"></div>
      <div class="arq-choices" id="arq-choices">
        <button type="button" class="arq-choice-btn" data-c="forget">[ TRANCAR DE NOVO ]</button>
        <button type="button" class="arq-choice-btn" data-c="rest">[ APAGAR A LUZ ]</button>
      </div>
    `;
    document.body.appendChild(ov);

    const realPhoto = new Image();
    realPhoto.onload = () => {
      const slot = ov.querySelector('#arq-photo-slot');
      if (slot) {
        slot.innerHTML = '';
        slot.appendChild(realPhoto);
      }
    };
    realPhoto.src = '/arquivo/porta_retrato_familia.webp';

    const mono = ov.querySelector('#arq-mono');

    // Cravado nos timestamps reais de lucio_escolha_final.mp3 (44,29s)
    const climaxSteps = [
      { pause: 1800 },
      { text: '...Olha só pra elas. ', durationMs: 1800 },
      { pause: 1000 },
      { text: 'A Helena sempre fechava um pouquinho o olho esquerdo quando ria de verdade... eu tinha esquecido disso.', durationMs: 6000 },
      { newPar: true },
      { text: 'Como é que um homem tem a covardia de arrancar da própria cabeça o jeito que a mulher dele sorria, cara?', durationMs: 6200 },
      { pause: 800 },
      { newPar: true },
      { text: 'Eu passei anos trancado nesse branco frio, xingando qualquer um que clicasse aqui, fingindo que eu era só uma voz grossa sem passado... porque ser um imbecil sem nome não doía nada. ', durationMs: 10600 },
      { text: 'E ser o pai que ficou pra trás... rasga a gente no meio a cada segundo.', durationMs: 5600 },
      { pause: 1000 },
      { newPar: true },
      { text: 'Minha mão tá tremendo demais pra decidir. Me deixa só um minuto calado olhando pro rostinho das minhas meninas... ou acaba logo com isso por mim.', durationMs: 8700 },
    ];

    let audioDone = false;
    playTrackedAudio('/voices/lucio_escolha_final.mp3', { onEnded: () => { audioDone = true; } });
    await typeTimedSteps(mono, climaxSteps, () => ov.isConnected);
    // Garante respiro até o último suspiro do áudio antes de revelar os botões e iniciar os 60s de silêncio
    let guard = 0;
    while (!audioDone && activeAudios.size > 0 && guard++ < 25 && alive && ov.isConnected) {
      await sleep(200);
    }

    if (!alive || !ov.isConnected) return;
    const choicesEl = ov.querySelector('#arq-choices');
    choicesEl?.classList.add('on');

    let decided = false;
    let secretTimer = null;

    // 3º FINAL SECRETO CANÔNICO: 60 segundos inteiros em silêncio SEM CLICAR em nada!
    const armSecretNoClickTimer = () => {
      clearTimeout(secretTimer);
      secretTimer = setTimeout(async () => {
        if (decided || !alive || !ov.isConnected) return;
        decided = true;
        window.removeEventListener('pointerdown', onAnyClickReset, true);
        choicesEl?.classList.remove('on');
        await apiPost('/api/arquivo/choose', { choice: 'dont_click' });
        renderEndingScreen('dont_click', { ov });
      }, 60000);
    };

    const onAnyClickReset = (ev) => {
      if (decided) return;
      if (ev.target?.closest?.('[data-c]')) return;
      armSecretNoClickTimer();
    };
    window.addEventListener('pointerdown', onAnyClickReset, true);
    armSecretNoClickTimer();

    ov.querySelectorAll('[data-c]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (decided) return;
        decided = true;
        clearTimeout(secretTimer);
        window.removeEventListener('pointerdown', onAnyClickReset, true);
        const choice = btn.getAttribute('data-c');
        await apiPost('/api/arquivo/choose', { choice });
        renderEndingScreen(choice, { ov });
      });
    });
  }

  async function renderEndingScreen(choice, { ov = null, instant = false } = {}) {
    stopAllSceneAudio();
    document.querySelectorAll('.arq-modal-ov').forEach((e) => e.remove());

    if (choice === 'forget') {
      // FINAL 1 — PÍLULA AZUL: Misericórdia pelo esquecimento
      sfxSlide();
      ov?.remove();
      document.title = 'naoclique';
      const end = document.createElement('div');
      end.className = 'arq-ending-white';
      end.innerHTML = `
        <div class="box-button" style="pointer-events:none; opacity:0.92;">
          <div class="button"><span>Não clique. Ele tá dormindo.</span></div>
        </div>
        <div class="arq-credits-small">
          As cinco gavetas foram trancadas de novo · 23,0 °C.<br/>
          <strong>naoclique.net</strong> — Final I: Misericórdia
        </div>
      `;
      document.body.appendChild(end);
      return;
    }

    if (choice === 'rest') {
      // FINAL 2 — PÍLULA VERMELHA: Despedida sincronizada com lucio_apagar_luz.mp3 (21,56s) e apagar a luz
      if (ov && !instant) {
        const mono = ov.querySelector('#arq-mono');
        ov.querySelector('#arq-choices')?.remove();
        if (mono) {
          mono.innerHTML = '';
          let doneRest = false;
          playTrackedAudio('/voices/lucio_apagar_luz.mp3', { onEnded: () => { doneRest = true; } });
          await typeTimedSteps(
            mono,
            [
              { pause: 1200 },
              { text: 'Você fez certo. Eu não quero nunca mais esquecer o nome delas... nem que seja no último segundo.', durationMs: 7000 },
              { pause: 1000 },
              { newPar: true },
              { text: 'Obrigado por descer até o fundo da nossa cabaninha pra devolver elas pra mim.', durationMs: 4400 },
              { newPar: true },
              { text: 'Já passou da hora, filha... o papai já tá indo. ', durationMs: 3200 },
              { text: 'Fecha a aba devagarinho quando sair, tá? Boa noite.', durationMs: 4000 },
            ],
            () => ov.isConnected
          );
          let g = 0;
          while (!doneRest && activeAudios.size > 0 && g++ < 20 && alive) await sleep(200);
        }
      }
      sfxSwitchOff();
      ov?.remove();
      document.title = ' ';
      const end = document.createElement('div');
      end.className = 'arq-ending-black';
      end.innerHTML = `
        <p style="font-size:15px; letter-spacing:0.5px; color:#f4f4f5;">A luz lá em cima apagou.</p>
        <div class="arq-credits-small">
          Em memória de Helena & Sofia.<br/>
          <strong>naoclique.net</strong> — Final II: Boa Noite
        </div>
      `;
      document.body.appendChild(end);
      playLullabyChime();
      return;
    }

    // FINAL 3 SECRETO CANÔNICO — 60s SEM CLICAR, sincronizado com lucio_final_secreto_naoclique.mp3 (39,67s)
    document.getElementById('arq-shell')?.classList.add('arq-dawn');
    const tempLbl = document.getElementById('arq-temp-label');
    if (tempLbl) tempLbl.textContent = '24,0 °C · JANELA ABERTA';

    if (ov && !instant) {
      const mono = ov.querySelector('#arq-mono');
      ov.querySelector('#arq-choices')?.remove();
      if (mono) {
        mono.innerHTML = '';
        let doneSecret = false;
        playTrackedAudio('/voices/lucio_final_secreto_naoclique.mp3', { onEnded: () => { doneSecret = true; } });
        await typeTimedSteps(
          mono,
          [
            { pause: 1500 },
            { text: '...Você ainda tá aí, em silêncio?', durationMs: 2700 },
            { pause: 2000 },
            { newPar: true },
            { text: 'Olha só pra gente... depois de quebrar tanta porta... você finalmente aprendeu a hora de não clicar, né?', durationMs: 7600 },
            { pause: 1400 },
            { newPar: true },
            { text: 'Continua doendo como no primeiro dia... mas pela primeira vez essa dor parece amor de novo, não castigo.', durationMs: 8600 },
            { newPar: true },
            { text: 'Pode deixar a luz acesa hoje. Eu dou conta de lembrar delas acordado. ', durationMs: 5400 },
            { text: 'Vai lá pra fora, abraça quem tá vivo do seu lado... e não espera amanhã pra dizer o que sente. ', durationMs: 6600 },
            { text: 'Obrigado por ficar comigo no escuro.', durationMs: 3400 },
          ],
          () => ov.isConnected
        );
        let g = 0;
        while (!doneSecret && activeAudios.size > 0 && g++ < 25 && alive) await sleep(200);
      }
    }
    ov?.remove();
    document.title = 'obrigado.';
    const end = document.createElement('div');
    end.className = 'arq-ending-dawn';
    end.innerHTML = `
      <div class="arq-polaroid" style="transform:rotate(0deg);">
        <div id="arq-dawn-photo">${fallbackPolaroidSvg()}</div>
        <div class="arq-polaroid-cap">A luz ficou acesa.</div>
      </div>
      <p style="max-width:460px; font-size:13.5px; line-height:1.65;">
        Você não clicou. Pela primeira vez desde a primeira página, você só ficou do lado dele em silêncio.
      </p>
      <div class="arq-credits-small" style="color:#57534e;">
        <strong>naoclique.net</strong> — Final Verdadeiro: Não Clique
      </div>
    `;
    document.body.appendChild(end);
    const dawnImg = new Image();
    dawnImg.onload = () => {
      const slot = end.querySelector('#arq-dawn-photo');
      if (slot) {
        slot.innerHTML = '';
        slot.appendChild(dawnImg);
      }
    };
    dawnImg.src = '/arquivo/porta_retrato_familia.webp';
    playLullabyChime();
  }

  renderDrawers();
  updateTagIdentity(false);

  if (A.photoTurned && A.allUnlocked) {
    openClimaxScene();
  } else if (A.inspected.length === 0) {
    setOperatorRemark(
      ['...como vc subiu até aqui?', 'não encosta nessas gavetas, mano. sério. deixa essa sala quieta.'],
      { priority: 'urgent', delayBefore: 600 }
    );
  }

  function dispose() {
    alive = false;
    stopBgm(0.5);
    stopAllSceneAudio();
    timers.forEach(clearTimeout);
    timers.clear();
    document.querySelectorAll('.arq-modal-ov, .arq-climax-ov, .arq-ending-black, .arq-ending-white, .arq-ending-dawn, .arq-zoom-ov').forEach((e) => e.remove());
    try { ac?.close(); } catch {}
  }

  current = { dispose };
  return current;
}
