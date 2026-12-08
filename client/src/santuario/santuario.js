// ============================================================================
// O SANTUÁRIO — o salão de pedra com as 6 estátuas sem rosto (plano: docs/ATO_SANTUARIO_PLANO.md)
// Estátua atual acesa e clicável; as próximas cobertas por um pano; as resolvidas com uma vela acesa.
// Clicar na estátua abre a conversa (estilo Undertale) → jogar (fliperama / brincadeira) → pista no caderno →
// placa (enigma, validado no servidor). Tudo salva no servidor a cada passo (+ cópia no navegador).
// ============================================================================
import './santuario.css';
import { statueSvg, ART_PEDESTAL_TOP } from './estatuas.js';
import { createTalk } from './statueTalk.js';
import { openMinigame } from './minigame.js';
import { openCaderno, showClueCard } from './caderno.js';
import { STATUE_TALK, LOG_SANT, WRONG_LINES } from './falas.js';
import { SFX, startAmbience, stopAmbience } from './sfx.js';
import { createScenery } from './cenario.js';
import { RING } from './ring.js';
import { playJuncao } from './juncao.js';
import { startPlaqueFx } from './plaqueFx.js';
import { openHintModal } from '../hintWidget.js';

const LOCAL_KEY = 'naoclique_santuario_v1';

function saveLocal(st) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify({ at: Date.now(), st })); } catch {}
}
function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null')?.st || null; } catch { return null; }
}

let current = null; // instância ativa (pra DEV / troca de tela)
export function stopSantuario() {
  current?.dispose();
  current = null;
}

export async function renderSantuarioScreen({ app, apiPost, setOperatorRemark, typeLog, sanctuary, first = false, onEnterArquivo = null }) {
  stopSantuario();
  let S = sanctuary || null;
  if (!S) {
    const r = await apiPost('/api/santuario/state');
    S = r?.sanctuary || loadLocal();
  }
  if (!S) return;
  saveLocal(S);

  document.body.className = 'santuario-mode awakened-cursors';
  document.title = 'naoclique // santuário';
  app.style.visibility = 'visible';
  app.innerHTML = `
    <div class="sn-shell" id="sn-shell">
      <div class="operator-feed sn-log"><span class="operator-tag">log</span><span id="operator-msg"></span></div>
      <div class="sn-hall" id="sn-hall">
        <canvas class="sn-bg" id="sn-bg"></canvas>
        <div class="sn-altar" id="sn-altar"><i></i></div>
        <div class="sn-ring" id="sn-ring"></div>
        <canvas class="sn-fg" id="sn-fg"></canvas>
        <div class="sn-hint" id="sn-hint"></div>
      </div>
      <div class="sn-bar">
        <button type="button" class="sn-opt" id="sn-cad-btn">📓 CADERNO <small>Tab</small></button>
        <div class="sn-progress" id="sn-progress"></div>
      </div>
    </div>`;
  const $ = (id) => document.getElementById(id);
  const hall = $('sn-hall');
  const ring = $('sn-ring');
  let alive = true;
  let busy = false; // conversa/jogo/placa aberta
  const talk = createTalk(hall);

  // ---------------------------------------------------------------- cenário: a gruta com água, musgo, luz e vaga-lumes
  const scenery = createScenery($('sn-bg'), $('sn-fg'), hall, () => S);
  let raf = 0; let lastT = 0;
  const drawBg = (t) => {
    if (!alive) return;
    raf = requestAnimationFrame(drawBg);
    if (t - lastT < 33) return; // ~30fps basta
    const dt = lastT ? Math.min(0.1, (t - lastT) / 1000) : 0.033;
    lastT = t;
    scenery.draw(t / 1000, dt);
  };
  raf = requestAnimationFrame(drawBg);

  // ---------------------------------------------------------------- estátuas
  const portrait = (n) => `<div class="sn-portrait">${statueSvg(n, { portrait: true })}</div>`;
  const joined = () => S.step === 'escada' || S.step === 'subiu';
  function drawRing() {
    if (joined()) { drawAfter(); return; }
    ring.innerHTML = S.statues.map((st, i) => {
      const solved = S.solved.includes(st.n);
      const isCur = st.n === S.statue;
      const covered = !solved && !isCur;
      const pos = RING[i];
      const scale = 1 - pos.d * 0.32;
      return `<button type="button" class="sn-statue ${solved ? 'solved' : ''} ${isCur ? 'current' : ''} ${covered ? 'covered' : ''}"
                data-n="${st.n}" style="--x:${pos.x}%; --s:${scale.toFixed(3)}; --z:${Math.round((1 - pos.d) * 10)}"
                aria-label="Estátua ${st.roman}" ${covered ? 'tabindex="-1"' : ''}>
                <span class="sn-statue-art">${statueSvg(st.n, { covered })}</span>
                <span class="sn-candle ${solved ? 'lit' : ''}"><i></i></span>
                <span class="sn-roman">${st.roman}</span>
              </button>`;
    }).join('');
    ring.querySelectorAll('.sn-statue').forEach((b) => b.addEventListener('click', () => onStatue(Number(b.dataset.n))));
    // arte do dono por cima do desenho, se existir
    S.statues.forEach((st) => {
      const im = new Image();
      im.onload = () => {
        const el = ring.querySelector(`.sn-statue[data-n="${st.n}"]:not(.covered) .sn-statue-art`);
        if (el) el.innerHTML = `<img src="${im.src}" alt="" />`;
      };
      im.src = `/santuario/estatua_${st.n}.png`;
    });
    const done = S.solved.length;
    $('sn-progress').innerHTML = S.statues.map((st) => `<i class="${S.solved.includes(st.n) ? 'on' : st.n === S.statue ? 'cur' : ''}"></i>`).join('') + `<span>${done}/6</span>`;
    $('sn-altar').classList.toggle('glow', S.step === 'final');
    hint();
  }
  function hint() {
    const el = $('sn-hint');
    el.classList.remove('btn');
    if (S.step === 'final') el.textContent = 'As seis estátuas estão viradas pro meio.';
    else el.textContent = '';
  }
  // depois da Junção: seis pedestais vazios, o lago seco e a escada branca no meio
  function drawAfter() {
    ring.innerHTML = S.statues.map((st, i) => {
      const pos = RING[i];
      const scale = 1 - pos.d * 0.32;
      return `<span class="sn-statue gone" style="--x:${pos.x}%; --s:${scale.toFixed(3)}; --z:${Math.round((1 - pos.d) * 10)}">
                <span class="sn-statue-art">${statueSvg(st.n, { empty: true })}</span>
                <span class="sn-candle lit"><i></i></span>
                <span class="sn-roman">${st.roman}</span>
              </span>`;
    }).join('');
    S.statues.forEach((st) => {
      const im = new Image();
      im.onload = () => {
        const el = ring.querySelector(`.sn-statue.gone:nth-child(${st.n}) .sn-statue-art`);
        if (el) el.innerHTML = `<img src="${im.src}" alt="" style="clip-path: inset(${ART_PEDESTAL_TOP[st.n]}% 0 0 0)" />`;
      };
      im.src = `/santuario/estatua_${st.n}.png`;
    });
    $('sn-altar').classList.add('jx-hide');
    scenery.fx.fall = scenery.fx.fallTo = 0;
    scenery.fx.drain = scenery.fx.drainTo = 1;
    $('sn-progress').innerHTML = '';
    const el = $('sn-hint');
    el.innerHTML = '<button type="button" class="sn-opt sn-down" id="sn-down">↑ subir</button>';
    el.classList.add('btn');
    $('sn-down').addEventListener('click', climb);
  }
  // a escada sobe até uma porta branca sem maçaneta: só abre com a frase que as 6 estátuas deixaram (em pedaços)
  async function climb() {
    if (busy) return;
    busy = true;
    SFX.pedra();
    if (S.step === 'subiu') {
      talk.setSpeaker('', '', 6);
      talk.show();
      await talk.lines(['A porta lá em cima continua aberta.', 'Do outro lado, só luz. E um cheiro de bolo.', '(o que tem depois dela chega numa próxima atualização)']);
      await talk.waitNext();
      talk.hide();
      busy = false;
      return;
    }
    const ov = document.createElement('div');
    ov.className = 'sn-plaque sn-door-ov';
    ov.innerHTML = `
      <div class="sn-door">
        <div class="sn-door-light"></div>
        <p class="sn-door-h">Lá em cima, uma porta branca. Sem maçaneta, sem fechadura.</p>
        <p class="sn-door-t">Riscado na madeira, com letra de criança:<br/><em>só abre pra quem lembra o que ele dizia.</em></p>
        <form class="sn-door-form" id="sn-door-form" autocomplete="off">
          <input id="sn-door-in" maxlength="120" spellcheck="false" autocapitalize="off" placeholder="..." aria-label="o que ele dizia" />
          <button type="submit" class="sn-opt sel">DIZER</button>
        </form>
        <div class="sn-plaque-reply" id="sn-door-reply"></div>
        <div class="sn-plaque-foot">
          <button type="button" class="sn-opt ghost" id="sn-door-cad">📓 caderno</button>
          <button type="button" class="sn-opt ghost" id="sn-door-hint">💡 dica</button>
          <button type="button" class="sn-opt ghost" id="sn-door-x">descer de volta</button>
        </div>
      </div>`;
    hall.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('on'));
    const input = ov.querySelector('#sn-door-in');
    setTimeout(() => input.focus({ preventScroll: true }), 400);
    const close = () => { window.removeEventListener('keydown', kd); ov.classList.remove('on'); setTimeout(() => ov.remove(), 300); busy = false; };
    const kd = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', kd);
    ov.querySelector('#sn-door-x').addEventListener('click', close);
    ov.querySelector('#sn-door-cad').addEventListener('click', () => openCaderno(hall, S.clues));
    ov.querySelector('#sn-door-hint').addEventListener('click', () =>
      openHintModal({ target: 'santuario_door', apiPost, setOperatorRemark, theme: 'stone' })
    );
    let sending = false;
    ov.querySelector('#sn-door-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      const phrase = input.value.trim();
      if (!phrase) return;
      sending = true;
      const r = await apiPost('/api/santuario/door', { phrase });
      sending = false;
      const reply = ov.querySelector('#sn-door-reply');
      if (!r) { reply.textContent = 'A porta não respondeu. (sem conexão: tenta de novo)'; return; }
      if (r.correct) {
        S = r.sanctuary; saveLocal(S);
        ov.classList.add('open');
        reply.textContent = '';
        [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => SFX.vela(), i * 180));
        SFX.pedra();
        setTimeout(async () => {
          window.removeEventListener('keydown', kd);
          if (onEnterArquivo) {
            dispose();
            onEnterArquivo();
            return;
          }
          ov.remove();
          talk.setSpeaker('', '', 6);
          talk.show();
          await talk.lines(['A porta abriu sozinha, pra fora, sem barulho.', 'Do outro lado, só luz. E um cheiro de bolo.']);
          await talk.waitNext();
          talk.hide();
          busy = false;
        }, 2550);
        return;
      }
      SFX.erro();
      const box = ov.querySelector('.sn-door');
      box.classList.remove('rumble'); void box.offsetWidth; box.classList.add('rumble');
      reply.textContent = r.near || 'Nada. A porta continua branca e fechada.';
      input.select();
    });
  }
  drawRing();

  // ---------------------------------------------------------------- conversa com a estátua
  const statue = (n) => S.statues[n - 1];
  const kindNow = () => S.kind;
  const gameLabel = (st, kind) => (kind === 'arcade' ? `🕹️ JOGAR: ${st.arcadeName}` : `🧒 BRINCAR: ${st.kidsName}`);

  async function onStatue(n) {
    if (busy || !alive) return;
    if (S.step === 'final') { talkFinal(); return; }
    const st = statue(n);
    if (!st) return;
    const L = STATUE_TALK[n];
    if (n !== S.statue) {
      // já resolvida: só uma fala
      busy = true;
      talk.setSpeaker(`Estátua ${st.roman}`, portrait(n), n);
      talk.show();
      await talk.say(L.solved);
      await talk.waitNext();
      talk.hide();
      busy = false;
      return;
    }
    busy = true;
    talk.setSpeaker(`Estátua ${st.roman}`, portrait(n), n);
    talk.show();
    const rude = S.attitude?.[n] === 'grosso';
    if (!S.met?.[n]) {
      await talk.lines(L.intro);
      const r = await apiPost('/api/santuario/talk', { statue: n, met: true });
      if (r?.sanctuary) { S = r.sanctuary; saveLocal(S); }
    } else {
      const pool = rude ? L.afterRude : S.step === 'enigma' ? [L.enigma] : S.step === 'g2' ? [L.g2] : L.again;
      await talk.say(pool[Math.floor(Math.random() * pool.length)]);
    }
    await menu(n);
  }

  async function menu(n) {
    const st = statue(n);
    const L = STATUE_TALK[n];
    let chatIdx = 0;
    for (;;) {
      if (!alive) return;
      const opts = [];
      if (S.step === 'g1' || S.step === 'g2') opts.push({ label: gameLabel(st, kindNow()), value: 'jogar' });
      if (S.step === 'enigma') opts.push({ label: '🪨 LER A PLACA', value: 'placa' });
      opts.push({ label: '💬 CONVERSAR', value: 'conversar' });
      if (S.attitude?.[n] !== 'grosso') opts.push({ label: L.rude.label, value: 'grosso', danger: true });
      opts.push({ label: '📓 CADERNO', value: 'caderno' });
      opts.push({ label: 'SAIR', value: 'sair' });
      const v = await talk.choose(opts);
      if (v === 'sair') break;
      if (v === 'conversar') { await talk.say(L.chat[chatIdx % L.chat.length]); chatIdx += 1; continue; }
      if (v === 'grosso') {
        await talk.say(L.rude.reply);
        const r = await apiPost('/api/santuario/talk', { statue: n, attitude: 'grosso' });
        if (r?.sanctuary) { S = r.sanctuary; saveLocal(S); }
        continue;
      }
      if (v === 'caderno') {
        talk.hide();
        await new Promise((res) => openCaderno(hall, S.clues, { onClose: res }));
        talk.show();
        continue;
      }
      if (v === 'jogar') { talk.hide(); await play(n); return; }
      if (v === 'placa') { talk.hide(); await plaque(n); return; }
    }
    talk.hide();
    busy = false;
  }

  // ---------------------------------------------------------------- jogo (o quadro de batalha)
  function play(n) {
    const st = statue(n);
    const kind = kindNow();
    const gameId = kind === 'arcade' ? st.arcade : st.kids;
    const key = `s${n}_${kind}`;
    return new Promise((resolve) => {
      openMinigame({
        host: hall,
        gameId,
        title: kind === 'arcade' ? st.arcadeName.toUpperCase() : st.kidsName.toUpperCase(),
        subtitle: `estátua ${st.roman}`,
        attempts: S.attempts?.[key] || 0,
        onAttempt: () => { apiPost('/api/santuario/progress', { statue: n, kind, event: 'attempt' }); },
        onWin: async () => {
          const r = await apiPost('/api/santuario/progress', { statue: n, kind, event: 'win' });
          if (r?.sanctuary) { S = r.sanctuary; saveLocal(S); }
          if (r?.clue) await showClueCard(hall, r.clue);
          drawRing();
          busy = false;
          resolve();
          // a estátua comenta o próximo passo
          setTimeout(() => alive && onStatue(n), 400);
        },
        onClose: () => { busy = false; resolve(); },
      });
    });
  }

  // ---------------------------------------------------------------- a placa (o enigma)
  function plaque(n) {
    const st = statue(n);
    return new Promise((resolve) => {
      const ov = document.createElement('div');
      ov.className = 'sn-plaque';
      const lines = Array.isArray(st.plaque) ? st.plaque : [st.plaque || ''];
      const rawAssets = st.plaqueAssets || [];
      const isDualPhoto = rawAssets.length === 2 && rawAssets.every((a) => a.type === 'img');
      const assets = isDualPhoto
        ? `<div class="sn-overlap-wrap">
            <div class="sn-overlap-desk" id="sn-overlap-desk" title="arraste uma foto sobre a outra">
              <img class="sn-ov-img sn-ov-base" src="${rawAssets[0].src}" alt="${rawAssets[0].alt || ''}" draggable="false" />
              <img class="sn-ov-img sn-ov-top" id="sn-ov-top" src="${rawAssets[1].src}" alt="${rawAssets[1].alt || ''}" draggable="false" />
            </div>
            <div class="sn-overlap-links">
              <a href="${rawAssets[0].src}" download="transparencia_sobrepor_1.png">⬇ foto 1</a>
              <span>· arraste uma sobre a outra ·</span>
              <a href="${rawAssets[1].src}" download="transparencia_sobrepor_2.png">⬇ foto 2</a>
            </div>
          </div>`
        : rawAssets
            .map((a) => {
              const dl = a.download || a.src.split('/').pop();
              if (a.type === 'img') {
                return `<div style="display:flex; flex-direction:column; align-items:center; gap:6px;"><img src="${a.src}" alt="${a.alt || ''}" draggable="false" /><a href="${a.src}" download="${dl}" style="font-family:monospace; font-size:11px; color:rgba(226,222,212,0.55); text-decoration:none;">⬇ baixar arquivo</a></div>`;
              }
              if (a.type === 'audio') return `<audio src="${a.src}" controls preload="auto"></audio>`;
              return '';
            })
            .join('');
      const media = assets || st.plaqueFx;
      ov.innerHTML = `
        <div class="sn-plaque-stone ${media ? 'has-media' : ''}">
          <div class="sn-plaque-h">ESTÁTUA ${st.roman}</div>
          <div class="sn-plaque-text">${lines.map((l) => `<p>${l}</p>`).join('')}</div>
          ${media ? `<div class="sn-plaque-media" id="sn-plaque-media">${assets}</div>` : ''}
          <form class="sn-plaque-form" id="sn-plaque-form" autocomplete="off">
            <input id="sn-plaque-in" maxlength="60" spellcheck="false" autocapitalize="off" placeholder="______" aria-label="resposta" />
            <button type="submit" class="sn-opt sel">GRAVAR NA PEDRA</button>
          </form>
          <div class="sn-plaque-reply" id="sn-plaque-reply"></div>
          <div class="sn-plaque-foot">
            <button type="button" class="sn-opt ghost" id="sn-plaque-cad">📓 caderno</button>
            <button type="button" class="sn-opt ghost" id="sn-plaque-hint">💡 dica</button>
            <button type="button" class="sn-opt ghost" id="sn-plaque-x">voltar</button>
          </div>
        </div>`;
      hall.appendChild(ov);
      SFX.pedra();
      requestAnimationFrame(() => ov.classList.add('on'));
      const shake = () => { const s = ov.querySelector('.sn-plaque-stone'); s.classList.remove('rumble'); void s.offsetWidth; s.classList.add('rumble'); };
      const stopFx = st.plaqueFx ? startPlaqueFx(st.plaqueFx, ov.querySelector('#sn-plaque-media'), { shake }) : () => {};
      // Mesa de luz tátil da Estátua V: permite arrastar a 2ª transparência por cima da 1ª (mouse e celular)
      const topSheet = ov.querySelector('#sn-ov-top');
      if (topSheet) {
        let dx = 54; let dy = 18; let dragging = false; let sx = 0; let sy = 0;
        const apply = () => { topSheet.style.transform = `translate(${dx}px, ${dy}px)`; };
        apply();
        topSheet.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          dragging = true; sx = e.clientX - dx; sy = e.clientY - dy;
          try { topSheet.setPointerCapture(e.pointerId); } catch {}
        });
        topSheet.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const nx = e.clientX - sx; const ny = e.clientY - sy;
          // Imã suave quando chega bem perto do alinhamento exato (0,0)
          if (Math.hypot(nx, ny) < 7) { dx = 0; dy = 0; } else { dx = Math.max(-140, Math.min(140, nx)); dy = Math.max(-50, Math.min(50, ny)); }
          apply();
        });
        const endDrag = () => { dragging = false; };
        topSheet.addEventListener('pointerup', endDrag);
        topSheet.addEventListener('pointercancel', endDrag);
      }
      const input = ov.querySelector('#sn-plaque-in');
      setTimeout(() => input.focus({ preventScroll: true }), 400);
      const close = () => { stopFx(); window.removeEventListener('keydown', kd); ov.classList.remove('on'); setTimeout(() => ov.remove(), 300); busy = false; resolve(); };
      const kd = (e) => { if (e.key === 'Escape') close(); };
      window.addEventListener('keydown', kd);
      ov.querySelector('#sn-plaque-x').addEventListener('click', close);
      ov.querySelector('#sn-plaque-cad').addEventListener('click', () => openCaderno(hall, S.clues));
      ov.querySelector('#sn-plaque-hint').addEventListener('click', () =>
        openHintModal({ target: `statue_${n}`, apiPost, setOperatorRemark, theme: 'stone' })
      );
      let sending = false;
      ov.querySelector('#sn-plaque-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (sending) return;
        const answer = input.value.trim();
        if (!answer) return;
        sending = true;
        const r = await apiPost('/api/santuario/solve', { statue: n, answer });
        sending = false;
        const reply = ov.querySelector('#sn-plaque-reply');
        if (!r) { reply.textContent = 'A pedra não respondeu. (sem conexão: tenta de novo)'; return; }
        if (r.correct) {
          S = r.sanctuary; saveLocal(S);
          ov.classList.add('right');
          reply.textContent = STATUE_TALK[n].solved;
          SFX.pedra(); setTimeout(() => SFX.vela(), 700);
          setTimeout(() => {
            close();
            drawRing();
            const line = LOG_SANT.solved[n];
            if (line) setOperatorRemark(line, { priority: 'action', key: true, delayBefore: 700 });
            if (S.step !== 'final') setTimeout(() => alive && uncover(S.statue), 900);
          }, 1800);
          return;
        }
        SFX.erro();
        ov.classList.remove('shake'); void ov.offsetWidth; ov.classList.add('shake');
        reply.textContent = r.near || WRONG_LINES[(r.wrong - 1) % WRONG_LINES.length];
        input.select();
      });
    });
  }

  // o pano da próxima estátua cai
  function uncover(n) {
    const el = ring.querySelector(`.sn-statue[data-n="${n}"]`);
    if (!el) return;
    SFX.pano();
    const cloth = document.createElement('span');
    cloth.className = 'sn-cloth';
    cloth.innerHTML = statueSvg(n, { covered: true });
    el.appendChild(cloth);
    requestAnimationFrame(() => cloth.classList.add('fall'));
    setTimeout(() => cloth.remove(), 1400);
  }

  // a Junção (docs/ATO_FINAL_PLANO.md §1): ninguém explica nada
  async function talkFinal() {
    if (busy) return;
    busy = true;
    $('sn-hint').textContent = '';
    $('sn-shell').classList.add('jx-lock');
    await playJuncao({ hall, ring, scenery, typeLog: typeLog || ((steps) => setOperatorRemark(steps.filter((s) => s.text).map((s) => s.text).pop(), { priority: 'urgent' })), isAlive: () => alive });
    if (!alive) return;
    const r = await apiPost('/api/santuario/join');
    if (r?.sanctuary) S = r.sanctuary; else S = { ...S, step: 'escada' };
    saveLocal(S);
    $('sn-shell').classList.remove('jx-lock');
    drawRing();
    busy = false;
  }

  // ---------------------------------------------------------------- barra, teclado, entrada
  const cad = () => { if (!busy) { busy = true; openCaderno(hall, S.clues, { onClose: () => { busy = false; } }); } };
  $('sn-cad-btn').addEventListener('click', cad);
  const onKey = (e) => { if (e.key === 'Tab' && !busy) { e.preventDefault(); cad(); } };
  window.addEventListener('keydown', onKey);

  if (!joined()) startAmbience();
  if (first) {
    setOperatorRemark(LOG_SANT.entrada, { priority: 'urgent', delayBefore: 1200 });
  }

  function dispose() {
    alive = false;
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    talk.destroy();
    stopAmbience(0.6);
  }
  current = { dispose };
  return current;
}
