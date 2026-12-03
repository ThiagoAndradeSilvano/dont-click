// ============================================================================
// O TROTE — Cap. 1 (mudo). Depois da 2ª queda do botão, o site tenta de tudo pro visitante desistir.
// Ninguém fala. Não existe `log` aqui: só HTML anos 90 cru, caixas de diálogo de sistema e brinquedo de
// criança. O jogador tem que achar que o "jogo" é só isso — um site bobo que zoa com a cara dele.
//
// Cada etapa recebe { app, beep, done } e chama done() UMA vez quando o jogador vence.
// Tudo que agenda timer/listener passa pelo `scope`, que o main.js descarta em clearTimers().
// ============================================================================
import './trote.css';

export function createTroteScope() {
  const timers = new Set();
  const offs = [];
  let alive = true;
  const scope = {
    get alive() {
      return alive;
    },
    later(fn, ms) {
      const t = setTimeout(() => {
        timers.delete(t);
        if (alive) fn();
      }, ms);
      timers.add(t);
      return t;
    },
    wait(ms) {
      return new Promise((r) => scope.later(r, ms));
    },
    on(el, ev, fn, opt) {
      if (!el) return;
      el.addEventListener(ev, fn, opt);
      offs.push(() => el.removeEventListener(ev, fn, opt));
    },
    dispose() {
      alive = false;
      timers.forEach(clearTimeout);
      timers.clear();
      offs.splice(0).forEach((f) => f());
    },
  };
  return scope;
}

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// O mesmo botão seco do começo (reusa .box-button/.button do style.css)
const btnHtml = (label = 'Não clique', attrs = '') =>
  `<div class="box-button tr-btn" ${attrs}><div class="button"><span>${label}</span></div></div>`;

// "Já pode fechar esta aba." + botãozinho que aparece num canto depois de um tempo
async function closeTabScreen(app, scope, beep, { corner = 'br', after = 5200 } = {}) {
  app.innerHTML = `
    <div class="tr-stage tr-closetab">
      <p class="tr-closetab-msg">Você já pode fechar esta aba.</p>
    </div>`;
  await scope.wait(after);
  const stage = app.querySelector('.tr-stage');
  if (!stage) return null;
  stage.insertAdjacentHTML('beforeend', btnHtml('Não clique', 'id="tr-corner-btn"'));
  const b = stage.querySelector('#tr-corner-btn');
  b.classList.add('tr-corner', `tr-corner-${corner}`, 'tr-tiny');
  return new Promise((resolve) => scope.on(b, 'click', () => { beep(); resolve(b); }, { once: true }));
}

// ----------------------------------------------------------------------------
// 1) FOGE — o botão foge do mouse, cansa, deixa clicar, cai da página e espia do rodapé
// ----------------------------------------------------------------------------
async function stepFoge({ app, scope, beep, done }) {
  app.innerHTML = `<div class="tr-stage" id="tr-stage">${btnHtml('Não clique', 'id="tr-run"')}</div>`;
  const stage = app.querySelector('#tr-stage');
  const btn = app.querySelector('#tr-run');
  const startedAt = Date.now();
  let hops = 0;
  let touchHops = 0;
  const MAX_HOPS = 13;
  let fleeing = true;
  let busy = false;

  const place = (x, y) => {
    btn.style.left = `${Math.round(x)}px`;
    btn.style.top = `${Math.round(y)}px`;
  };
  const center = () => {
    const r = stage.getBoundingClientRect();
    place(r.width / 2 - btn.offsetWidth / 2, r.height / 2 - btn.offsetHeight / 2);
  };
  center();
  btn.classList.add('tr-abs');

  const hop = (px, py) => {
    if (busy) return;
    busy = true;
    hops += 1;
    const r = stage.getBoundingClientRect();
    const bw = btn.offsetWidth;
    const bh = btn.offsetHeight;
    let x;
    let y;
    if (hops === 7) {
      // escorrega pra fora da tela e fica só espiando pela beirada
      const side = px > r.width / 2 ? 'left' : 'right';
      x = side === 'left' ? -bw * 0.55 : r.width - bw * 0.45;
      y = rand(r.height * 0.2, r.height * 0.75);
    } else {
      let tries = 0;
      do {
        x = rand(14, Math.max(15, r.width - bw - 14));
        y = rand(14, Math.max(15, r.height - bh - 14));
        tries += 1;
      } while (tries < 30 && Math.hypot(x + bw / 2 - px, y + bh / 2 - py) < Math.min(260, r.width * 0.35));
    }
    btn.classList.remove('tr-squash');
    void btn.offsetWidth;
    btn.classList.add('tr-squash');
    if (hops >= 9) btn.classList.add('tr-shrink');
    place(x, y);
    if (hops % 3 === 0) beep();
    scope.later(() => {
      busy = false;
    }, hops >= 10 ? 420 : 190);

    if (hops >= MAX_HOPS || Date.now() - startedAt > 50000) {
      // cansou: corre pro canto, fica pequenininho tremendo e para de fugir
      fleeing = false;
      scope.later(() => {
        const rr = stage.getBoundingClientRect();
        place(rr.width - bw * 0.62 - 18, rr.height - bh * 0.62 - 18);
        btn.classList.add('tr-tired');
      }, 260);
    }
  };

  scope.on(stage, 'pointermove', (e) => {
    if (!fleeing || e.pointerType === 'touch') return;
    const b = btn.getBoundingClientRect();
    const d = Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2));
    const near = 70 + Math.max(b.width, b.height) / 2;
    if (d < near) {
      const s = stage.getBoundingClientRect();
      hop(e.clientX - s.left, e.clientY - s.top);
    }
  });
  // No celular não tem "chegar perto": ele foge do toque nas primeiras vezes
  scope.on(btn, 'pointerdown', (e) => {
    if (!fleeing || e.pointerType !== 'touch' || touchHops >= 6) return;
    e.preventDefault();
    touchHops += 1;
    const s = stage.getBoundingClientRect();
    hop(e.clientX - s.left, e.clientY - s.top);
    if (touchHops >= 6) fleeing = false;
  });

  await new Promise((resolve) => {
    scope.on(btn, 'click', () => {
      if (fleeing && hops < MAX_HOPS) return;
      resolve();
    });
  });

  // Pegou! ...e ele despenca da página.
  beep();
  btn.classList.remove('tr-tired', 'tr-squash');
  btn.classList.add('tr-fall');
  await scope.wait(2600);
  btn.remove();

  // Página vazia. Silêncio. Aí ele espia do rodapé e se esconde quando você chega perto.
  stage.insertAdjacentHTML('beforeend', btnHtml('Não clique', 'id="tr-peek"'));
  const peek = stage.querySelector('#tr-peek');
  peek.classList.add('tr-peek');
  await scope.wait(60);
  peek.classList.add('tr-peek-up');
  let ducks = 0;
  scope.on(peek, 'pointerenter', () => {
    if (ducks >= 2) return;
    ducks += 1;
    peek.classList.remove('tr-peek-up');
    scope.later(() => peek.classList.add('tr-peek-up'), 1300);
  });
  await new Promise((resolve) => {
    scope.on(peek, 'click', () => {
      if (!peek.classList.contains('tr-peek-up')) return;
      resolve();
    });
  });
  beep();
  peek.classList.add('tr-peek-jump');
  await scope.wait(650);
  done();
}

// ----------------------------------------------------------------------------
// 2) MULTIDÃO — 24 botões. Só um se chama "Não clique". Os falsos somem (e os primeiros se multiplicam)
// ----------------------------------------------------------------------------
const FAKE_LABELS = [
  'Não cliqe', 'Nâo clique', 'Nao clique', 'Não clique.', 'Não cliquê', 'Nã0 clique', 'Não cIique', 'Não clica',
  'Não clique,', 'Não  clique', 'Sim clique', 'Não clqiue', 'Ñão clique', 'Não cliue', 'Não cliqeu', 'não clique',
  'NÃO CLIQUE', 'Não cilque', 'Não-clique', 'Não cliq', 'Nào clique', 'Não clíque', 'Não cllque', 'Não clque',
  'Nem clique', 'Não clique!', 'Naõ clique', 'Não cliqüe',
];

async function stepMultidao({ app, scope, beep, done }) {
  const labels = shuffle(FAKE_LABELS).slice(0, 23).concat(['Não clique']);
  app.innerHTML = `<div class="tr-stage tr-crowd-wrap"><div class="tr-crowd" id="tr-crowd"></div></div>`;
  const grid = app.querySelector('#tr-crowd');
  let spawned = 0;
  let realClicks = 0;

  const add = (label, { fresh = false } = {}) => {
    const el = document.createElement('div');
    el.innerHTML = btnHtml(label);
    const b = el.firstElementChild;
    if (label === 'Não clique') b.dataset.real = '1';
    if (fresh) b.classList.add('tr-pop-in');
    grid.appendChild(b);
    return b;
  };
  shuffle(labels).forEach((l) => add(l));

  const reorder = () => {
    const kids = shuffle([...grid.children]);
    grid.classList.add('tr-blink');
    scope.later(() => {
      kids.forEach((k) => grid.appendChild(k));
      grid.classList.remove('tr-blink');
    }, 180);
  };

  await new Promise((resolve) => {
    scope.on(grid, 'click', (e) => {
      const b = e.target.closest('.tr-btn');
      if (!b || b.classList.contains('tr-poof')) return;
      if (b.dataset.real) {
        realClicks += 1;
        beep();
        if (realClicks === 1 && grid.children.length > 8) {
          // achou de primeira? embaralha tudo e esconde de novo
          reorder();
          return;
        }
        resolve();
        return;
      }
      b.classList.add('tr-poof');
      scope.later(() => b.remove(), 260);
      if (spawned < 6) {
        // os primeiros falsos que você clica viram dois
        const unused = FAKE_LABELS.filter((l) => ![...grid.children].some((c) => c.textContent.trim() === l));
        for (let k = 0; k < 2 && spawned < 6; k++) {
          spawned += 1;
          scope.later(() => add(pick(unused.length ? unused : FAKE_LABELS), { fresh: true }), 200 + k * 120);
        }
      }
    });
  });

  // todo mundo some, fica só ele
  [...grid.children].forEach((c, i) => {
    if (!c.dataset.real) scope.later(() => c.classList.add('tr-poof'), i * 18);
  });
  await scope.wait(900);
  done();
}

// ----------------------------------------------------------------------------
// 3) CARREGANDO — 99%, volta, 99,999%, carrega o carregamento, cancelar não cancela
// ----------------------------------------------------------------------------
async function stepCarregando({ app, scope, beep, done }) {
  app.innerHTML = `
    <div class="tr-stage tr-center">
      <div class="tr-load">
        <div class="tr-load-title" id="tr-lt">Carregando...</div>
        <div class="tr-progress"><div class="tr-progress-fill" id="tr-pf"></div></div>
        <div class="tr-load-pct" id="tr-pct">0%</div>
        <div class="tr-sub" id="tr-sub" hidden>
          <div class="tr-progress tr-progress-sm"><div class="tr-progress-fill" id="tr-pf2"></div></div>
        </div>
        <div class="tr-load-actions" id="tr-act"></div>
      </div>
    </div>`;
  const fill = app.querySelector('#tr-pf');
  const pct = app.querySelector('#tr-pct');
  const title = app.querySelector('#tr-lt');
  const set = (v, label) => {
    fill.style.width = `${Math.min(100, v)}%`;
    pct.textContent = label ?? `${Math.floor(v)}%`;
  };
  const run = async (from, to, ms) => {
    const steps = Math.max(6, Math.round(ms / 140));
    for (let i = 1; i <= steps; i++) {
      set(from + ((to - from) * i) / steps);
      await scope.wait(ms / steps + rand(-40, 60));
    }
  };

  await run(0, 99, 5200);
  await scope.wait(3200);
  await run(99, 31, 900); // volta
  await scope.wait(700);
  await run(31, 99, 4800);
  for (const l of ['99,9%', '99,99%', '99,999%', '99,9999%']) {
    await scope.wait(950);
    set(99.9, l);
  }
  await scope.wait(900);

  // Carregando o carregamento
  title.textContent = 'Carregando o carregamento...';
  const sub = app.querySelector('#tr-sub');
  const fill2 = app.querySelector('#tr-pf2');
  sub.hidden = false;
  for (let i = 0; i <= 100; i += 5) {
    fill2.style.width = `${i}%`;
    await scope.wait(rand(120, 260));
  }
  sub.hidden = true;
  title.textContent = 'Carregando...';

  // Aparece um Cancelar. Clicar nele abre... o cancelamento.
  const act = app.querySelector('#tr-act');
  act.innerHTML = `<button type="button" class="tr-win-btn" id="tr-cancel">Cancelar</button>`;
  const cancelled = await new Promise((resolve) => {
    scope.on(act.querySelector('#tr-cancel'), 'click', () => resolve(true), { once: true });
    scope.later(() => resolve(false), 9000);
  });
  act.innerHTML = '';
  if (cancelled) {
    beep();
    title.textContent = 'Cancelando...';
    await run(0, 100, 3600);
    await scope.wait(500);
    title.textContent = 'Não foi possível cancelar.';
    pct.textContent = '';
    await scope.wait(1900);
    title.textContent = 'Carregando...';
    set(99.9, '99,9999%');
    await scope.wait(900);
  }
  set(100);
  title.textContent = 'Concluído.';
  await scope.wait(1100);
  done();
}

// ----------------------------------------------------------------------------
// 4) CERTEZA — caixas de diálogo que perguntam se você tem certeza até você desistir
// ----------------------------------------------------------------------------
const DIALOGS = [
  { msg: 'Deseja continuar?', btns: [['Sim', 'next'], ['Não', 'quit']] },
  { msg: 'Tem certeza?', btns: [['Sim', 'next'], ['Não', 'quit']] },
  { msg: 'Tem certeza que tem certeza?', btns: [['Não', 'quit'], ['Sim', 'next']] },
  { msg: 'Isso não poderá ser desfeito.', btns: [['OK', 'next'], ['Cancelar', 'quit']], icon: 'warn' },
  { msg: 'Clique em Não para continuar.', btns: [['Sim', 'reset'], ['Não', 'next']] },
  { msg: 'Última chance de sair.', btns: [['Sair', 'quit']], icon: 'warn', runaway: true },
];

async function stepCerteza({ app, scope, beep, done }) {
  let i = 0;
  for (;;) {
    const d = DIALOGS[i];
    app.innerHTML = `
      <div class="tr-stage tr-center">
        <div class="tr-dialog ${i === 2 ? 'tr-dialog-nudge' : ''}" role="dialog">
          <div class="tr-dialog-bar"><span>naoclique.net</span><span class="tr-dialog-x">×</span></div>
          <div class="tr-dialog-body">
            <span class="tr-icon tr-icon-${d.icon || 'ask'}"></span>
            <p>${d.msg}</p>
          </div>
          <div class="tr-dialog-btns">
            ${d.btns.map(([l, a], k) => `<button type="button" class="tr-win-btn ${k === 0 ? 'tr-default' : ''}" data-a="${a}">${l}</button>`).join('')}
          </div>
          ${d.runaway ? '<a class="tr-runaway" id="tr-run" href="#" role="button">continuar</a>' : ''}
        </div>
      </div>`;
    const dlg = app.querySelector('.tr-dialog');

    const action = await new Promise((resolve) => {
      scope.on(dlg, 'click', (e) => {
        if (e.target.closest('.tr-dialog-x')) {
          resolve('quit');
          return;
        }
        const b = e.target.closest('[data-a]');
        if (b) resolve(b.dataset.a);
      });
      if (d.runaway) {
        // o "continuar" miudinho foge 3 vezes antes de deixar clicar
        const link = app.querySelector('#tr-run');
        let runs = 0;
        const dodge = () => {
          if (runs >= 3) return false;
          runs += 1;
          link.style.translate = `${pick([-1, 1]) * rand(40, 110)}px ${rand(6, 28)}px`;
          return true;
        };
        scope.on(link, 'pointerenter', (e) => {
          if (e.pointerType !== 'touch') dodge();
        });
        scope.on(link, 'click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!dodge()) resolve('next');
        });
      }
    });
    beep();

    if (action === 'next') {
      if (i >= DIALOGS.length - 1) break;
      i += 1;
      continue;
    }
    if (action === 'reset') {
      dlg.classList.add('tr-shake');
      await scope.wait(380);
      i = 0;
      continue;
    }
    // quit / Sair / X: "pode fechar a aba". A aba não fecha. Um tempo depois, um botãozinho no canto
    // te devolve pro começo das perguntas.
    if (action === 'quit' && d.runaway) {
      try {
        window.close();
      } catch {}
    }
    await closeTabScreen(app, scope, beep, { corner: pick(['br', 'bl', 'tr']) });
    i = 0;
  }
  await scope.wait(250);
  done();
}

// ----------------------------------------------------------------------------
// 5) CAPTCHA — verificação humana que ninguém passa, até admitir que é um robô
// ----------------------------------------------------------------------------
const CAPTCHA_ROUNDS = [
  { ask: 'Selecione todas as imagens com um <b>botão</b>', tiles: 'buttons' },
  { ask: 'Selecione todas as imagens <b>sem nada</b>', tiles: 'specks' },
  { ask: 'Selecione todas as imagens com um <b>humano</b>', tiles: 'buttons' },
];

function captchaTile(kind, i) {
  if (kind === 'specks') {
    return `<span class="tr-speck" style="left:${rand(15, 80)}%; top:${rand(15, 80)}%; opacity:${rand(0.18, 0.5).toFixed(2)}"></span>`;
  }
  const s = rand(0.55, 1.1).toFixed(2);
  const rot = rand(-28, 28).toFixed(0);
  return `<span class="tr-mini-btn" style="scale:${s}; rotate:${rot}deg; left:${rand(12, 48)}%; top:${rand(18, 58)}%">${i % 4 === 3 ? 'Não cliqe' : 'Não clique'}</span>`;
}

async function stepCaptcha({ app, scope, beep, done }) {
  app.innerHTML = `
    <div class="tr-stage tr-center">
      <div class="tr-cap">
        <div class="tr-cap-row">
          <button type="button" class="tr-cap-check" id="tr-chk" aria-label="caixa de verificação"></button>
          <span class="tr-cap-label" id="tr-cap-label">Não sou um robô</span>
          <span class="tr-cap-logo" aria-hidden="true"></span>
        </div>
        <div class="tr-cap-panel" id="tr-panel" hidden>
          <div class="tr-cap-ask" id="tr-ask"></div>
          <div class="tr-cap-grid" id="tr-grid"></div>
          <div class="tr-cap-foot">
            <span class="tr-cap-err" id="tr-err"></span>
            <button type="button" class="tr-cap-verify" id="tr-verify">Verificar</button>
          </div>
        </div>
      </div>
    </div>`;
  const chk = app.querySelector('#tr-chk');
  const label = app.querySelector('#tr-cap-label');
  const panel = app.querySelector('#tr-panel');
  const ask = app.querySelector('#tr-ask');
  const grid = app.querySelector('#tr-grid');
  const err = app.querySelector('#tr-err');
  const verify = app.querySelector('#tr-verify');

  await new Promise((r) => scope.on(chk, 'click', r, { once: true }));
  beep();
  chk.classList.add('tr-spin');
  await scope.wait(1300);
  chk.classList.remove('tr-spin');

  scope.on(grid, 'click', (e) => {
    const t = e.target.closest('.tr-cap-tile');
    if (t) t.classList.toggle('on');
  });
  let onVerify = null;
  scope.on(verify, 'click', () => onVerify?.());

  for (let round = 0; round < CAPTCHA_ROUNDS.length; round++) {
    const R = CAPTCHA_ROUNDS[round];
    ask.innerHTML = R.ask;
    grid.innerHTML = Array.from({ length: 9 }, (_, i) => `<button type="button" class="tr-cap-tile">${captchaTile(R.tiles, i)}</button>`).join('');
    err.textContent = '';
    panel.hidden = false;
    await new Promise((resolve) => {
      onVerify = () => {
        if (!grid.querySelector('.tr-cap-tile.on')) {
          err.textContent = 'Selecione pelo menos uma imagem.';
          return;
        }
        onVerify = null;
        err.textContent = '';
        resolve();
      };
    });
    beep();
    if (round < CAPTCHA_ROUNDS.length - 1) {
      err.textContent = 'Tente novamente.';
      grid.classList.add('tr-shake');
      await scope.wait(900);
      grid.classList.remove('tr-shake');
    }
  }

  // Não passou. A caixinha volta... dizendo outra coisa.
  panel.hidden = true;
  chk.classList.add('tr-fail');
  await scope.wait(900);
  chk.classList.remove('tr-fail');
  label.textContent = 'Sou um robô';
  label.classList.add('tr-swap');
  await new Promise((r) => scope.on(chk, 'click', r, { once: true }));
  beep();
  chk.classList.add('tr-spin');
  await scope.wait(900);
  chk.classList.remove('tr-spin');
  chk.classList.add('tr-ok');
  await scope.wait(1300);
  done();
}

// ----------------------------------------------------------------------------
// 6) PARADO — "Em manutenção. Volte em 00:20". O relógio só anda se você não encostar em nada.
// ----------------------------------------------------------------------------
async function stepParado({ app, scope, beep, done }) {
  const FULL = 20;
  app.innerHTML = `
    <div class="tr-stage tr-center">
      <div class="tr-maint">
        <div class="tr-stripes"></div>
        <h1 class="tr-maint-title">Em manutenção</h1>
        <p class="tr-maint-sub">Volte em</p>
        <div class="tr-maint-timer" id="tr-timer">00:${FULL}</div>
        <div class="tr-stripes"></div>
        <div class="tr-maint-slot" id="tr-slot"></div>
      </div>
    </div>`;
  const timerEl = app.querySelector('#tr-timer');
  let left = FULL;
  let lastInputAt = Date.now();
  const startedAt = Date.now();
  const show = () => {
    timerEl.textContent = `00:${String(Math.max(0, left)).padStart(2, '0')}`;
  };

  const poke = () => {
    lastInputAt = Date.now();
    const elapsed = Date.now() - startedAt;
    if (elapsed > 90000 || left <= 0) return; // depois de 1min30 ele cansa de te punir
    const before = left;
    left = elapsed > 45000 ? Math.min(FULL, left + 4) : FULL;
    if (left !== before) {
      show();
      timerEl.classList.remove('tr-bump');
      void timerEl.offsetWidth;
      timerEl.classList.add('tr-bump');
    }
  };
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => scope.on(window, ev, poke, { passive: true }));

  while (left > 0) {
    await scope.wait(1000);
    if (Date.now() - lastInputAt >= 950) {
      left -= 1;
      show();
    }
  }
  app.querySelector('.tr-maint-title').textContent = 'Pronto.';
  app.querySelector('.tr-maint-sub').textContent = '';
  timerEl.textContent = '';
  const slot = app.querySelector('#tr-slot');
  slot.innerHTML = btnHtml('Não clique', 'id="tr-back"');
  beep();
  await new Promise((r) => scope.on(slot.querySelector('#tr-back'), 'click', r, { once: true }));
  beep();
  done();
}

// ----------------------------------------------------------------------------
// 8) QUADRADO — mesmos bloquinhos, mas tudo só entra no buraco quadrado
// ----------------------------------------------------------------------------
const SHAPE_SVG = {
  square: '<svg width="62" height="62" viewBox="0 0 62 62"><rect x="2" y="2" width="58" height="58" class="piece-fill"/></svg>',
  circle: '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" class="piece-fill"/></svg>',
  triangle: '<svg width="68" height="64" viewBox="0 0 68 64"><polygon points="34,4 64,60 4,60" class="piece-fill"/></svg>',
  star: '<svg width="66" height="64" viewBox="0 0 66 64"><polygon points="33,3 41,24 63,24 45,38 52,60 33,47 14,60 21,38 3,24 25,24" class="piece-fill"/></svg>',
};
const HOLE_SVG = {
  square: '<svg width="70" height="70" viewBox="0 0 70 70" class="hole-svg"><rect x="3" y="3" width="64" height="64" class="hole-outline"/></svg>',
  circle: '<svg width="70" height="70" viewBox="0 0 70 70" class="hole-svg"><circle cx="35" cy="35" r="32" class="hole-outline"/></svg>',
  triangle: '<svg width="74" height="70" viewBox="0 0 74 70" class="hole-svg"><polygon points="37,4 70,66 4,66" class="hole-outline"/></svg>',
};

async function stepQuadrado({ app, scope, beep, done }) {
  const pieces = shuffle(['circle', 'triangle', 'square', 'star']);
  app.innerHTML = `
    <div class="tr-stage tr-center">
      <div class="shapes-card">
        <div class="wood-board">
          ${['triangle', 'square', 'circle'].map((h) => `<div class="hole-slot" data-hole="${h}">${HOLE_SVG[h]}</div>`).join('')}
        </div>
        <div class="pieces-tray">
          ${pieces.map((p) => `<div class="toy-piece" draggable="true" data-piece="${p}">${SHAPE_SVG[p]}</div>`).join('')}
        </div>
      </div>
    </div>`;
  let selected = null;
  let dragged = null;
  let inside = 0;

  const tryDrop = (piece, holeEl) => {
    const pieceEl = app.querySelector(`.toy-piece[data-piece="${piece}"]`);
    if (!pieceEl || pieceEl.classList.contains('placed')) return;
    if (holeEl.dataset.hole !== 'square') {
      // não entra. nem o círculo no círculo.
      holeEl.classList.remove('tr-nope');
      void holeEl.offsetWidth;
      holeEl.classList.add('tr-nope');
      pieceEl.classList.remove('tr-nope');
      void pieceEl.offsetWidth;
      pieceEl.classList.add('tr-nope');
      return;
    }
    pieceEl.classList.add('placed');
    holeEl.classList.add('tr-gulp');
    scope.later(() => holeEl.classList.remove('tr-gulp'), 420);
    beep();
    inside += 1;
  };

  app.querySelectorAll('.toy-piece').forEach((p) => {
    scope.on(p, 'dragstart', (e) => {
      dragged = p.dataset.piece;
      e.dataTransfer?.setData('text/plain', dragged);
    });
    scope.on(p, 'click', () => {
      selected = selected === p.dataset.piece ? null : p.dataset.piece;
      app.querySelectorAll('.toy-piece').forEach((el) => el.classList.toggle('selected', el.dataset.piece === selected));
    });
  });
  app.querySelectorAll('.hole-slot').forEach((h) => {
    scope.on(h, 'dragover', (e) => e.preventDefault());
    scope.on(h, 'drop', (e) => {
      e.preventDefault();
      const p = dragged || e.dataTransfer?.getData('text/plain');
      if (p) tryDrop(p, h);
      dragged = null;
    });
    scope.on(h, 'click', () => {
      if (!selected) return;
      tryDrop(selected, h);
      selected = null;
      app.querySelectorAll('.toy-piece').forEach((el) => el.classList.remove('selected'));
    });
  });

  while (inside < pieces.length) await scope.wait(200);
  await scope.wait(500);
  done();
}

// ----------------------------------------------------------------------------
// 9) TORRE — empilhar 3 blocos. Grande em cima de pequeno = desaba.
// ----------------------------------------------------------------------------
async function stepTorre({ app, scope, beep, done }) {
  const sizes = shuffle([3, 2, 1]);
  app.innerHTML = `
    <div class="tr-stage tr-center">
      <div class="shapes-card tr-tower-card">
        <div class="tr-tower" id="tr-tower"><div class="tr-tower-spot" id="tr-spot"></div></div>
        <div class="pieces-tray tr-blocks" id="tr-tray">
          ${sizes.map((s) => `<div class="tr-block tr-block-${s}" data-size="${s}" draggable="true"></div>`).join('')}
        </div>
      </div>
    </div>`;
  const tower = app.querySelector('#tr-tower');
  const spot = app.querySelector('#tr-spot');
  const tray = app.querySelector('#tr-tray');
  let stack = [];
  let selected = null;
  let dragged = null;
  let falling = false;

  const place = (size) => {
    if (falling) return;
    const block = tray.querySelector(`.tr-block[data-size="${size}"]`);
    if (!block) return;
    block.classList.remove('selected');
    const top = stack[stack.length - 1];
    spot.appendChild(block);
    stack.push(size);
    beep();
    if (top !== undefined && size > top) {
      // grande em cima de pequeno: balança e desaba tudo de volta pra bandeja
      falling = true;
      tower.classList.add('tr-wobble');
      scope.later(() => {
        tower.classList.remove('tr-wobble');
        tower.classList.add('tr-topple');
      }, 650);
      scope.later(() => {
        tower.classList.remove('tr-topple');
        shuffle([...spot.children]).forEach((b) => tray.appendChild(b));
        stack = [];
        falling = false;
      }, 1350);
    }
  };

  scope.on(tray, 'click', (e) => {
    const b = e.target.closest('.tr-block');
    if (!b) return;
    selected = selected === b.dataset.size ? null : b.dataset.size;
    tray.querySelectorAll('.tr-block').forEach((el) => el.classList.toggle('selected', el.dataset.size === selected));
  });
  scope.on(tray, 'dragstart', (e) => {
    const b = e.target.closest('.tr-block');
    if (b) {
      dragged = b.dataset.size;
      e.dataTransfer?.setData('text/plain', dragged);
    }
  });
  scope.on(tower, 'dragover', (e) => e.preventDefault());
  scope.on(tower, 'drop', (e) => {
    e.preventDefault();
    const s = dragged || e.dataTransfer?.getData('text/plain');
    if (s) place(Number(s));
    dragged = null;
  });
  scope.on(tower, 'click', () => {
    if (selected == null) return;
    place(Number(selected));
    selected = null;
  });

  while (!(stack.length === 3 && !falling && stack.join() === '3,2,1')) await scope.wait(200);
  await scope.wait(350);
  tower.classList.add('tr-wobble-soft');
  await scope.wait(1000);
  done();
}

// ----------------------------------------------------------------------------
// 10) PONTOS — ligue 1→6 e o desenho vira o próprio botão
// ----------------------------------------------------------------------------
async function stepPontos({ app, scope, beep, done }) {
  const pts = [
    [70, 70], [200, 52], [330, 70], [330, 190], [200, 208], [70, 190],
  ];
  const order = shuffle(pts.map((_, i) => i));
  app.innerHTML = `
    <div class="tr-stage tr-center">
      <div class="shapes-card tr-dots-card">
        <svg class="tr-dots" viewBox="0 0 400 260" id="tr-dots">
          <g id="tr-lines"></g>
          ${pts
            .map(
              ([x, y], i) =>
                `<g class="tr-dot" data-i="${i}" style="--d:${order.indexOf(i) * 60}ms">
                   <circle cx="${x}" cy="${y}" r="16" class="tr-dot-hit"/>
                   <circle cx="${x}" cy="${y}" r="5" class="tr-dot-c"/>
                   <text x="${x + (x > 200 ? 14 : x < 200 ? -22 : -4)}" y="${y + (y < 130 ? -12 : 26)}" class="tr-dot-n">${i + 1}</text>
                 </g>`,
            )
            .join('')}
        </svg>
        <div class="tr-dots-reveal" id="tr-reveal"></div>
      </div>
    </div>`;
  const svg = app.querySelector('#tr-dots');
  const lines = app.querySelector('#tr-lines');
  let next = 0;
  let closed = false;

  const line = (a, b) => {
    const [x1, y1] = pts[a];
    const [x2, y2] = pts[b];
    lines.insertAdjacentHTML('beforeend', `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="tr-dot-line"/>`);
  };

  await new Promise((resolve) => {
    scope.on(svg, 'click', (e) => {
      const g = e.target.closest('.tr-dot');
      if (!g || closed) return;
      const i = Number(g.dataset.i);
      const expected = next % pts.length;
      if (i !== expected) {
        g.classList.remove('tr-nope');
        void g.getBBox();
        g.classList.add('tr-nope');
        return;
      }
      beep();
      g.classList.add('on');
      if (next > 0) line(next - 1, i);
      if (next === pts.length) {
        closed = true;
        resolve();
        return;
      }
      next += 1;
    });
  });

  // o contorno fecha... e é o botão
  svg.classList.add('tr-dots-done');
  await scope.wait(700);
  const reveal = app.querySelector('#tr-reveal');
  reveal.innerHTML = btnHtml('Não clique', 'id="tr-dots-btn"');
  reveal.classList.add('on');
  await new Promise((r) => scope.on(reveal.querySelector('#tr-dots-btn'), 'click', r, { once: true }));
  beep();
  done();
}

// ----------------------------------------------------------------------------
// 11) FIM — fim de jogo falso, créditos... e um silêncio comprido de "acabou mesmo".
// A cena pós-créditos existe, mas está escondida: um texto branco no branco (só aparece
// selecionando, ou se a pessoa ficar MUITO tempo ali) e o próprio botão que caiu da página
// na 1ª pegadinha, deitado no rodapé, aparecendo só como um risquinho. Achou, ele sobe,
// as letras do FIM despencam e a tela fica igualzinha ao começo do jogo. Um botão. Clica.
// ----------------------------------------------------------------------------
const CREDITS = [
  'naoclique.net',
  '',
  'Direção — Não clique',
  'Roteiro — Não clique',
  'Produção — Não clique',
  '',
  'Elenco',
  'Não clique',
  'Não clique (dublê)',
  'Não cliqe',
  'Nâo clique',
  'Um círculo que não entrou no círculo',
  'Bloco grande (não aceitou ficar embaixo)',
  '',
  'Carregamento — 99%',
  'Captcha — um robô',
  'Relógio — parado',
  'Cena pós-créditos — sim',
  '',
  'Nenhum botão foi ferido durante as gravações.',
  '(um caiu)',
  '',
  'Obrigado por ir embora.',
];

async function stepFim({ app, scope, beep, done }) {
  const confetti = Array.from(
    { length: 28 },
    () =>
      `<i class="tr-conf" style="left:${rand(0, 100).toFixed(1)}%; animation-delay:${rand(0, 2.6).toFixed(2)}s; animation-duration:${rand(2.6, 4.2).toFixed(2)}s; --rot:${rand(-200, 200).toFixed(0)}deg"></i>`,
  ).join('');
  const letters = ['F', 'I', 'M'].map((l) => `<span class="tr-fim-l">${l}</span>`).join('');
  app.innerHTML = `
    <div class="tr-stage tr-center tr-end" id="tr-end">
      <div class="tr-conf-layer">${confetti}</div>
      <h1 class="tr-fim">${letters}</h1>
      <p class="tr-fim-sub tr-drop">Obrigado por jogar!</p>
      <div class="tr-credits" id="tr-credits" hidden><div class="tr-credits-roll">${CREDITS.map((c) => `<p>${c || '&nbsp;'}</p>`).join('')}</div></div>
      <p class="tr-hidden-ink tr-drop" id="tr-ink" aria-hidden="true">a cena pós-créditos ficou onde o botão caiu.</p>
      <p class="tr-fim-close tr-drop" id="tr-close">Você já pode fechar esta aba.</p>
    </div>`;
  const end = app.querySelector('#tr-end');
  beep();
  await scope.wait(3200);
  const credits = app.querySelector('#tr-credits');
  credits.hidden = false;
  await scope.wait(16500);

  // Os créditos somem, o confete acaba. Fica só o FIM. E fica. E fica.
  credits.classList.add('tr-gone');
  end.querySelector('.tr-conf-layer')?.remove();
  await scope.wait(900);
  credits.hidden = true;
  document.title = 'naoclique — fim';
  await scope.wait(5200);
  app.querySelector('#tr-close')?.classList.add('on');
  // o risquinho do botão caído só aparece 5s depois do "pode fechar a aba"
  await scope.wait(5000);

  // O botão que caiu na 1ª pegadinha: deitado embaixo da página, só um risquinho aparecendo
  end.insertAdjacentHTML(
    'beforeend',
    `<div class="tr-fallen-hit" id="tr-fallen-hit"></div>${btnHtml('Não clique', 'id="tr-fallen"')}`,
  );
  const fallen = end.querySelector('#tr-fallen');
  const hit = end.querySelector('#tr-fallen-hit');
  fallen.classList.add('tr-fallen');

  // Quem fica parado olhando pro FIM tempo demais começa a ver a tinta branca
  const ink = app.querySelector('#tr-ink');
  let found = false;
  const hint = (fn, ms) => scope.later(() => { if (!found) fn(); }, ms);
  hint(() => { document.title = 'naoclique — fim.'; }, 30000);
  hint(() => ink?.classList.add('tr-ink-1'), 50000);
  hint(() => { document.title = 'naoclique — fim?'; }, 75000);
  hint(() => ink?.classList.add('tr-ink-2'), 100000);
  hint(() => fallen.classList.add('tr-fallen-hint'), 130000);

  // 1º toque: ele espia e se esconde de novo. 2º: ele sobe.
  await new Promise((resolve) => {
    let pokes = 0;
    let busy = false;
    const poke = () => {
      if (busy) return;
      pokes += 1;
      beep();
      if (pokes === 1) {
        busy = true;
        fallen.classList.add('tr-fallen-peek');
        scope.later(() => {
          fallen.classList.remove('tr-fallen-peek');
          busy = false;
        }, 1500);
        return;
      }
      resolve();
    };
    scope.on(hit, 'click', poke);
    scope.on(fallen, 'click', poke);
  });

  // Cena pós-créditos
  found = true;
  hit.remove();
  fallen.classList.remove('tr-fallen-peek', 'tr-fallen-hint');
  fallen.classList.add('tr-fallen-up');
  await scope.wait(900);
  const drops = [...end.querySelectorAll('.tr-fim-l'), ...end.querySelectorAll('.tr-drop')];
  for (const el of drops) {
    el.style.setProperty('--rot', `${rand(-70, 70).toFixed(0)}deg`);
    el.classList.add('tr-letter-fall');
    beep();
    await scope.wait(rand(380, 620));
  }
  await scope.wait(900);
  end.querySelector('.tr-fim')?.remove();
  drops.forEach((el) => el.remove());
  fallen.classList.add('tr-fallen-center');
  document.title = 'naoclique';
  await scope.wait(1300);

  // Tela branca, um botão no meio. Igualzinho ao começo.
  await new Promise((r) => scope.on(fallen, 'click', r, { once: true }));
  beep();
  done();
}

export const TROTE_RUNNERS = {
  foge: stepFoge,
  multidao: stepMultidao,
  carregando: stepCarregando,
  certeza: stepCerteza,
  captcha: stepCaptcha,
  parado: stepParado,
  quadrado: stepQuadrado,
  torre: stepTorre,
  pontos: stepPontos,
  fim: stepFim,
};
