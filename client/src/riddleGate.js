// ============================================================================
// A TELA PRETA (cliente) — a cada 37 minutos de relógio desde a primeira visita (o servidor conta), a página
// "cai" com um erro de navegador. Recarregar leva a uma página preta com uma frase. Enquanto não acerta, o
// jogador fica preso (F5 volta pra mesma página preta). Acertou: a tela acende de volta e ele continua
// exatamente onde estava, porque o jogo nunca saiu do lugar: tudo acontece por cima, sem recarregar de verdade.
// Enquanto a tela está aberta, o teclado e o som do jogo ficam parados.
// Só cai num momento seguro (fora de conto, minijogo, abertura de livro, fala do `log`): o `isSafe` decide.
// ============================================================================
import './riddleGate.css';
import { openHintModal } from './hintWidget.js';

// --- som: guarda todo AudioContext criado pelo jogo pra poder calar tudo enquanto a tela preta está aberta
const CONTEXTS = new Set();
const NativeAC = window.AudioContext || window.webkitAudioContext;
if (NativeAC && !NativeAC.__rgTracked) {
  class TrackedAC extends NativeAC {
    constructor(...args) { super(...args); CONTEXTS.add(this); }
  }
  TrackedAC.__rgTracked = true;
  if (window.AudioContext) window.AudioContext = TrackedAC;
  if (window.webkitAudioContext) window.webkitAudioContext = TrackedAC;
}

let api = null;
let isSafeFn = () => true;
let state = null; // { serverNow, nextAt, pending, ... }
let offset = 0; // relógio do servidor - relógio daqui
let timer = 0;
let open = false;
let frozen = null;

const serverNow = () => Date.now() + offset;

export function initRiddleGate({ apiPost, riddle, isSafe }) {
  api = apiPost;
  if (isSafe) isSafeFn = isSafe;
  setState(riddle);
  // voltou pra aba depois de muito tempo: confere na hora
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !open) schedule(); });
  if (state?.pending) setTimeout(() => showBlack(state.pending), 700); // preso: a página preta volta por cima de tudo
  else schedule();
}

function setState(r) {
  if (!r) return;
  state = r;
  if (r.serverNow) offset = r.serverNow - Date.now();
}

function schedule() {
  clearTimeout(timer);
  if (open || !state?.nextAt) return;
  const ms = state.nextAt - serverNow();
  timer = setTimeout(tryTrigger, Math.min(2 ** 31 - 1, Math.max(800, ms)));
}

async function tryTrigger() {
  if (open) return;
  if (!isSafeFn()) { timer = setTimeout(tryTrigger, 4000); return; }
  const r = await api?.('/api/riddle/trigger');
  if (!r) { timer = setTimeout(tryTrigger, 15000); return; }
  setState(r.riddle);
  if (r.ok && r.riddle?.pending) showError(r.riddle.pending);
  else schedule();
}

// ---------------------------------------------------------------- congela o jogo por baixo
function freeze() {
  if (frozen) return;
  const media = [...document.querySelectorAll('audio, video')].filter((m) => !m.paused);
  media.forEach((m) => { try { m.pause(); } catch {} });
  const ctxs = [...CONTEXTS].filter((c) => c.state === 'running');
  ctxs.forEach((c) => { try { c.suspend(); } catch {} });
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch {}
  const block = (e) => {
    if (e.key === 'Escape' && document.getElementById('dc-hint-modal')) return;
    if (e.target?.closest?.('.dev-panel')) return;
    if (e.altKey && (e.key === 'd' || e.key === 'D')) return;
    const inside = e.target?.closest?.('.rg-root');
    e.stopImmediatePropagation(); // o jogo não escuta nada
    if (!inside && !e.ctrlKey && !e.metaKey) e.preventDefault(); // Ctrl+A / Ctrl+C continuam valendo na página preta
  };
  ['keydown', 'keyup', 'keypress'].forEach((k) => window.addEventListener(k, block, true));
  frozen = { media, ctxs, block, title: document.title };
  window.dispatchEvent(new CustomEvent('naoclique:gate', { detail: { open: true } }));
}
function unfreeze() {
  if (!frozen) return;
  const f = frozen; frozen = null;
  ['keydown', 'keyup', 'keypress'].forEach((k) => window.removeEventListener(k, f.block, true));
  f.ctxs.forEach((c) => { try { c.resume(); } catch {} });
  f.media.forEach((m) => { try { m.play(); } catch {} });
  document.title = f.title;
  window.dispatchEvent(new CustomEvent('naoclique:gate', { detail: { open: false } }));
}

// ---------------------------------------------------------------- 1) a página cai
const SAD = `<svg class="neterror-icon" width="72" height="72" viewBox="0 0 72 72" fill="none"><path d="M12 6H42L60 24V66H12V6Z" stroke="#9AA0A6" stroke-width="4"/><path d="M42 6V24H60" stroke="#9AA0A6" stroke-width="4"/><rect x="23" y="34" width="6" height="6" fill="#9AA0A6"/><rect x="43" y="34" width="6" height="6" fill="#9AA0A6"/><path d="M25 53C28 49 44 49 47 53" stroke="#9AA0A6" stroke-width="4" stroke-linecap="square"/></svg>`;

function rootEl() {
  let el = document.querySelector('.rg-root');
  if (!el) { el = document.createElement('div'); el.className = 'rg-root'; document.body.appendChild(el); }
  return el;
}

function showError(p) {
  open = true;
  freeze();
  const host = window.location.hostname || 'naoclique.net';
  document.title = host;
  const root = rootEl();
  root.innerHTML = `
    <div class="rg-error">
      <div class="neterror-wrapper">
        ${SAD}
        <h1 class="neterror-title">Não é possível acessar esse site</h1>
        <p class="neterror-desc">A conexão com <strong>${host}</strong> foi interrompida.</p>
        <p class="neterror-desc">Tente:</p>
        <ul class="neterror-list"><li>Verificar a conexão</li><li>Verificar o proxy e o firewall</li></ul>
        <div class="neterror-code">ERR_CONNECTION_CLOSED</div>
        <div class="neterror-actions">
          <button type="button" class="neterror-btn-reload rg-reload">Recarregar</button>
          <button type="button" class="neterror-btn-details rg-details">Detalhes</button>
        </div>
        <div class="neterror-details-panel rg-panel"><p><strong>Verifique sua conexão com a Internet</strong><br/>Verifique os cabos e reinicie todos os roteadores ou modems que você estiver usando.</p></div>
      </div>
    </div>`;
  root.querySelector('.rg-details').addEventListener('click', (e) => {
    const on = root.querySelector('.rg-panel').classList.toggle('open');
    e.currentTarget.textContent = on ? 'Ocultar detalhes' : 'Detalhes';
  });
  root.querySelector('.rg-reload').addEventListener('click', (e) => {
    e.currentTarget.disabled = true;
    // "recarrega": tela branca piscando, e não volta o jogo
    root.classList.add('rg-blink');
    setTimeout(() => { root.classList.remove('rg-blink'); showBlack(p); }, 650);
  });
}

// ---------------------------------------------------------------- 2) a página preta
let fontsReady = false;
function loadFonts() {
  if (fontsReady) return;
  fontsReady = true;
  const lk = document.createElement('link');
  lk.rel = 'stylesheet';
  lk.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=IBM+Plex+Mono:wght@400&display=swap';
  document.head.appendChild(lk);
}
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function showBlack(p) {
  open = true;
  freeze();
  loadFonts();
  document.title = ' ';
  const root = rootEl();
  root.className = 'rg-root';
  const assets = (p.assets || []).map((a) => {
    if (a.type === 'img') return `<img class="rg-img" src="${a.src}" alt="${esc(a.alt || '')}" draggable="false" />`;
    if (a.type === 'audio') return `<audio class="rg-audio" src="${a.src}" controls preload="auto"></audio>`;
    if (a.type === 'link') return `<a class="rg-link" href="${a.src}" download>${esc(a.label || a.src.split('/').pop())}</a>`;
    return '';
  }).join('');
  root.innerHTML = `
    <div class="rg-black">
      <div class="rg-num">${p.n ? `#${String(p.n).padStart(2, '0')}` : ''}</div>
      <div class="rg-lines">${p.lines.map((l, i) => `<p class="rg-line" style="--i:${i}">${l}</p>`).join('')}</div>
      ${assets ? `<div class="rg-assets" style="--i:${p.lines.length}">${assets}</div>` : ''}
      <form class="rg-form" style="--i:${p.lines.length + 1}" autocomplete="off">
        <input class="rg-in" name="a" maxlength="60" spellcheck="false" autocapitalize="off" autocomplete="off" ${p.input === 'number' ? 'inputmode="numeric"' : ''} aria-label="resposta" />
      </form>
      <div class="rg-near" aria-live="polite"></div>
      <button type="button" class="dc-hint-trigger theme-black" id="rg-hint-btn" title="Dicas">? dica</button>
    </div>`;
  startFx(p.fx, root.querySelector('.rg-black'));
  root.querySelector('#rg-hint-btn')?.addEventListener('click', () => {
    openHintModal({ target: `riddle_${p.id}`, apiPost: api, theme: 'black', host: root });
  });
  const input = root.querySelector('.rg-in');
  const focus = () => { try { input.focus({ preventScroll: true }); } catch {} };
  setTimeout(focus, 400 + p.lines.length * 900);
  // clicar na linha da resposta volta o cursor pra ela; no resto da página o jogador pode selecionar o que quiser
  root.querySelector('.rg-form').addEventListener('click', focus);
  let sending = false;
  root.querySelector('.rg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    const answer = input.value.trim();
    if (!answer) return;
    sending = true;
    const r = await api?.('/api/riddle/solve', { id: p.id, answer });
    sending = false;
    if (!r) return;
    if (r.correct) { root.querySelector('.rg-near')?.classList.remove('on'); setState(r.riddle); solved(root, r.after); return; }
    const near = root.querySelector('.rg-near');
    root.querySelector('.rg-black').classList.remove('rg-wrong'); void root.offsetWidth;
    root.querySelector('.rg-black').classList.add('rg-wrong');
    input.value = '';
    near.textContent = r.near || '';
    near.classList.toggle('on', Boolean(r.near));
  });
}

// ---------------------------------------------------------------- efeitos de alguns enigmas
// morse: um pontinho no canto pisca o código sem parar (tempo real: print não pega)
// title: a frase é escrita letra por letra no título da aba
let fxStop = null;
function startFx(fx, black) {
  stopFx();
  if (!fx) return;
  let alive = true; const timers = [];
  const later = (fn, ms) => { const id = setTimeout(() => alive && fn(), ms); timers.push(id); };
  if (fx.type === 'morse') {
    const led = document.createElement('i');
    led.className = 'rg-led';
    black.appendChild(led);
    const U = 230;
    const seq = []; // [aceso?, unidades]
    fx.code.split(' ').forEach((letter, li) => {
      if (li) seq.push([false, 3]);
      [...letter].forEach((sym, si) => { if (si) seq.push([false, 1]); seq.push([true, sym === '-' ? 3 : 1]); });
    });
    seq.push([false, 14]);
    let k = 0;
    const step = () => { const [on, u] = seq[k % seq.length]; led.classList.toggle('on', on); k += 1; later(step, u * U); };
    later(step, 2400);
  }
  if (fx.type === 'title') {
    const text = fx.text.map((c) => String.fromCharCode(c - 7)).join('');
    const coarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
    let i = 0;
    const type = () => {
      i += 1;
      const slice = text.slice(0, i) || ' ';
      document.title = slice;
      if (coarse) {
        try { window.history.replaceState(null, '', '#' + slice.trim().replace(/\s+/g, '-')); } catch {}
      }
      if (i < text.length) later(type, 520);
      else later(() => {
        document.title = ' ';
        if (coarse) { try { window.history.replaceState(null, '', window.location.pathname); } catch {} }
        i = 0;
        later(type, 1800);
      }, 3200);
    };
    later(type, 2600);
  }
  fxStop = () => {
    alive = false;
    timers.forEach(clearTimeout);
    if (window.location.hash) {
      try { window.history.replaceState(null, '', window.location.pathname); } catch {}
    }
  };
}
function stopFx() { fxStop?.(); fxStop = null; }

// ---------------------------------------------------------------- 3) acertou: a tela acende de volta
function solved(root, after) {
  stopFx();
  const black = root.querySelector('.rg-black');
  black.classList.add('rg-right');
  const finish = () => {
    root.classList.add('rg-out');
    setTimeout(() => {
      root.remove();
      open = false;
      unfreeze();
      schedule();
    }, 1500);
  };
  if (after) {
    setTimeout(() => {
      black.innerHTML = `<p class="rg-after">${after}</p>`;
      setTimeout(finish, 2600);
    }, 1100);
  } else setTimeout(finish, 1300);
}

export function isRiddleOpen() { return open; }
