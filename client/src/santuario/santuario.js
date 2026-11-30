// ============================================================================
// O SANTUÁRIO — o salão de pedra com as 6 estátuas sem rosto (plano: docs/ATO_SANTUARIO_PLANO.md)
// Estátua atual acesa e clicável; as próximas cobertas por um pano; as resolvidas com uma vela acesa.
// Clicar na estátua abre a conversa (estilo Undertale) → jogar (fliperama / brincadeira) → pista no caderno →
// placa (enigma, validado no servidor). Tudo salva no servidor a cada passo (+ cópia no navegador).
// ============================================================================
import './santuario.css';
import { statueSvg } from './estatuas.js';
import { createTalk } from './statueTalk.js';
import { openMinigame } from './minigame.js';
import { openCaderno, showClueCard } from './caderno.js';
import { STATUE_TALK, LOG_SANT, WRONG_LINES } from './falas.js';
import { SFX, startAmbience, stopAmbience } from './sfx.js';

const LOCAL_KEY = 'naoclique_santuario_v1';
// posição de cada estátua na roda (x em %, profundidade 0 = na frente, 1 = no fundo)
const RING = [
  { x: 9, d: 0.05 }, { x: 25, d: 0.55 }, { x: 41, d: 0.95 }, { x: 59, d: 0.95 }, { x: 75, d: 0.55 }, { x: 91, d: 0.05 },
];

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

export async function renderSantuarioScreen({ app, apiPost, setOperatorRemark, sanctuary, first = false }) {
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

  // ---------------------------------------------------------------- fundo: salão de pedra com poeira e luz
  const cv = $('sn-bg'); const g = cv.getContext('2d');
  const dust = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: 0.004 + Math.random() * 0.01, r: Math.random() * 1.6 + 0.4, p: Math.random() * 6 }));
  let raf = 0; let lastT = 0;
  const drawBg = (t) => {
    if (!alive) return;
    raf = requestAnimationFrame(drawBg);
    if (t - lastT < 33) return; // ~30fps basta
    lastT = t;
    const W = hall.clientWidth; const H = hall.clientHeight;
    const k = Math.min(2, window.devicePixelRatio || 1) * 0.6;
    if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
    const w = cv.width; const h = cv.height;
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#07060a'); bg.addColorStop(0.55, '#15110e'); bg.addColorStop(1, '#0b0907');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // paredes em blocos de pedra (bem apagadas)
    g.strokeStyle = 'rgba(120,105,85,0.07)'; g.lineWidth = 1;
    for (let row = 0; row < 9; row++) {
      const y = h * 0.06 + row * h * 0.06;
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      for (let c = 0; c < 14; c++) { const x = ((c + (row % 2) * 0.5) / 14) * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h * 0.06); g.stroke(); }
    }
    // chão: anel gravado em volta do altar
    const fy = h * 0.74;
    const floor = g.createRadialGradient(w / 2, fy, 10, w / 2, fy, w * 0.6);
    floor.addColorStop(0, 'rgba(70,58,44,0.55)'); floor.addColorStop(1, 'rgba(10,8,6,0)');
    g.fillStyle = floor; g.beginPath(); g.ellipse(w / 2, fy, w * 0.5, h * 0.2, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(190,160,110,0.18)'; g.lineWidth = 2 * k;
    g.beginPath(); g.ellipse(w / 2, fy, w * 0.42, h * 0.15, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(w / 2, fy, w * 0.3, h * 0.1, 0, 0, Math.PI * 2); g.stroke();
    // feixes de luz caindo nas estátuas acesas
    S.statues.forEach((st, i) => {
      const lit = S.solved.includes(st.n) || st.n === S.statue;
      if (!lit) return;
      const x = (RING[i].x / 100) * w;
      const pulse = st.n === S.statue ? 0.08 + Math.sin(t / 700) * 0.03 : 0.045;
      const beam = g.createLinearGradient(x, 0, x, h);
      beam.addColorStop(0, `rgba(255,226,170,${pulse * 1.6})`); beam.addColorStop(1, 'rgba(255,226,170,0)');
      g.fillStyle = beam;
      g.beginPath(); g.moveTo(x - w * 0.015, 0); g.lineTo(x + w * 0.015, 0); g.lineTo(x + w * 0.07, h * 0.86); g.lineTo(x - w * 0.07, h * 0.86); g.fill();
    });
    // poeira
    for (const p of dust) {
      p.y -= p.v * 0.15; p.x += Math.sin(t / 1800 + p.p) * 0.0004;
      if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      g.fillStyle = `rgba(230,210,170,${0.18 + 0.15 * Math.sin(t / 900 + p.p)})`;
      g.beginPath(); g.arc(p.x * w, p.y * h, p.r * k, 0, Math.PI * 2); g.fill();
    }
    const vig = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.95);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.75)');
    g.fillStyle = vig; g.fillRect(0, 0, w, h);
  };
  raf = requestAnimationFrame(drawBg);

  // ---------------------------------------------------------------- estátuas
  const portrait = (n) => `<div class="sn-portrait">${statueSvg(n, { portrait: true })}</div>`;
  function drawRing() {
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
    if (S.step === 'final') el.textContent = 'As seis estátuas estão viradas pro meio.';
    else el.textContent = '';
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
    talk.setSpeaker(`Estátua ${st.roman} · ${st.age} anos`, portrait(n), n);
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
      ov.innerHTML = `
        <div class="sn-plaque-stone">
          <div class="sn-plaque-h">ESTÁTUA ${st.roman}</div>
          <p class="sn-plaque-text">${st.plaque || ''}</p>
          <form class="sn-plaque-form" id="sn-plaque-form" autocomplete="off">
            <input id="sn-plaque-in" inputmode="numeric" maxlength="12" placeholder="____" aria-label="resposta" />
            <button type="submit" class="sn-opt sel">GRAVAR NA PEDRA</button>
          </form>
          <div class="sn-plaque-reply" id="sn-plaque-reply"></div>
          <div class="sn-plaque-foot">
            <button type="button" class="sn-opt ghost" id="sn-plaque-cad">📓 caderno</button>
            <button type="button" class="sn-opt ghost" id="sn-plaque-x">voltar</button>
          </div>
        </div>`;
      hall.appendChild(ov);
      SFX.pedra();
      requestAnimationFrame(() => ov.classList.add('on'));
      const input = ov.querySelector('#sn-plaque-in');
      setTimeout(() => input.focus({ preventScroll: true }), 400);
      const close = () => { window.removeEventListener('keydown', kd); ov.classList.remove('on'); setTimeout(() => ov.remove(), 300); busy = false; resolve(); };
      const kd = (e) => { if (e.key === 'Escape') close(); };
      window.addEventListener('keydown', kd);
      ov.querySelector('#sn-plaque-x').addEventListener('click', close);
      ov.querySelector('#sn-plaque-cad').addEventListener('click', () => openCaderno(hall, S.clues));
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

  async function talkFinal() {
    busy = true;
    talk.setSpeaker('', '', 6);
    talk.show();
    await talk.lines(['As seis estátuas viraram devagar pro meio do salão.', 'No altar, um vão do tamanho de um rosto.', '(o fechamento do santuário chega na próxima atualização)']);
    await talk.waitNext();
    talk.hide();
    busy = false;
  }

  // ---------------------------------------------------------------- barra, teclado, entrada
  const cad = () => { if (!busy) { busy = true; openCaderno(hall, S.clues, { onClose: () => { busy = false; } }); } };
  $('sn-cad-btn').addEventListener('click', cad);
  const onKey = (e) => { if (e.key === 'Tab' && !busy) { e.preventDefault(); cad(); } };
  window.addEventListener('keydown', onKey);

  startAmbience();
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
