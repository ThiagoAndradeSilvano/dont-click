import './hintWidget.css';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Abre o modal progressivo de 3 dicas para um enigma específico (`target`), 100% buscado no servidor.
 * Para destravar cada nova dica, o jogador precisa responder uma questão de prova do Ensino Fundamental I!
 * `theme`: 'terminal' | 'book' | 'shelf' | 'stone' | 'black'
 * `host`: opcional (ex: `.rg-root` na Tela Preta para não ser bloqueado pelo freeze de teclado)
 */
export async function openHintModal({
  target,
  apiPost,
  setOperatorRemark = null,
  theme = 'terminal',
  host = null,
}) {
  if (!target || !apiPost) return;
  document.getElementById('dc-hint-modal')?.remove();

  const ov = document.createElement('div');
  ov.id = 'dc-hint-modal';
  ov.className = 'dc-hint-ov';

  const cardSkin = theme === 'book' ? 'is-book' : theme === 'black' ? 'is-black' : '';
  ov.innerHTML = `
    <div class="dc-hint-card ${cardSkin}" role="dialog" aria-modal="true">
      <div class="dc-hint-top">
        <span class="dc-hint-title" id="dc-hint-title">Dicas</span>
        <span class="dc-hint-dots" id="dc-hint-dots"></span>
      </div>
      <div class="dc-hint-list" id="dc-hint-list">
        <div class="dc-hint-empty">Consultando...</div>
      </div>
      <div id="dc-hint-quiz-slot"></div>
      <div class="dc-hint-actions">
        <button type="button" class="dc-hint-btn primary" id="dc-hint-next" disabled>Carregando...</button>
        <button type="button" class="dc-hint-btn" id="dc-hint-close">Fechar</button>
      </div>
    </div>
  `;

  (host || document.body).appendChild(ov);

  let cooldownTimer = null;
  let alive = true;
  let activeQuiz = null;
  let submittingQuiz = false;
  let currentData = null;

  const close = () => {
    alive = false;
    if (cooldownTimer) clearInterval(cooldownTimer);
    window.removeEventListener('keydown', onKey, true);
    ov.remove();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
  };
  window.addEventListener('keydown', onKey, true);
  ov.querySelector('#dc-hint-close')?.addEventListener('click', close);
  ov.addEventListener('click', (e) => {
    if (e.target === ov) close();
  });

  const titleEl = ov.querySelector('#dc-hint-title');
  const dotsEl = ov.querySelector('#dc-hint-dots');
  const listEl = ov.querySelector('#dc-hint-list');
  const quizSlot = ov.querySelector('#dc-hint-quiz-slot');
  const nextBtn = ov.querySelector('#dc-hint-next');

  const clearQuizUI = () => {
    activeQuiz = null;
    submittingQuiz = false;
    if (quizSlot) quizSlot.innerHTML = '';
  };

  const renderQuizUI = (quiz, { nextLevel, total, wrongNotice = false } = {}) => {
    if (!alive || !quizSlot || !quiz) return;
    activeQuiz = quiz;
    submittingQuiz = false;
    if (nextBtn) nextBtn.style.display = 'none';

    quizSlot.innerHTML = `
      <div class="dc-quiz-sheet ${wrongNotice ? 'is-recovery' : ''}">
        <div class="dc-quiz-hdr">
          <span class="dc-quiz-school">✏️ Avaliação — Ensino Fundamental I</span>
          <span class="dc-quiz-badge">${esc(quiz.subject)} · ${esc(quiz.grade)}</span>
        </div>
        ${
          wrongNotice
            ? `<div class="dc-quiz-wrong">✗ Nota zero! Errou questão do Fundamental I — resolva a de recuperação para liberar a Dica ${nextLevel}/${total}:</div>`
            : `<div class="dc-quiz-sub">Responda a questão abaixo para liberar a <strong>Dica ${nextLevel}/${total}</strong>:</div>`
        }
        <div class="dc-quiz-q">${esc(quiz.q)}</div>
        <div class="dc-quiz-opts">
          ${(quiz.options || [])
            .map(
              (opt, idx) => `
                <button type="button" class="dc-quiz-opt" data-quiz-choice="${idx}">
                  <span class="dc-quiz-letter">${LETTERS[idx] || idx + 1})</span>
                  <span>${esc(opt)}</span>
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    `;

    quizSlot.querySelectorAll('[data-quiz-choice]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (submittingQuiz || !activeQuiz) return;
        submittingQuiz = true;
        const choice = Number(btn.getAttribute('data-quiz-choice'));
        quizSlot.querySelectorAll('.dc-quiz-opt').forEach((b) => {
          b.disabled = true;
        });
        btn.classList.add('is-picked');

        const r = await apiPost('/api/hints', {
          target,
          revealNext: true,
          quizId: activeQuiz.id,
          choice,
        });
        if (!alive || !r?.ok) {
          submittingQuiz = false;
          return;
        }

        if (r.remark && setOperatorRemark) {
          setOperatorRemark(r.remark, { priority: 'action', key: true });
        }

        if (r.quizWrong && r.quiz) {
          btn.classList.add('is-wrong');
          const sheet = quizSlot.querySelector('.dc-quiz-sheet');
          sheet?.classList.add('dc-quiz-shake');
          setTimeout(() => {
            if (!alive) return;
            renderQuizUI(r.quiz, {
              nextLevel: (Number(r.level) || 0) + 1,
              total: Number(r.total) || 3,
              wrongNotice: true,
            });
          }, 520);
          return;
        }

        if (r.needsQuiz && r.quiz) {
          renderQuizUI(r.quiz, {
            nextLevel: (Number(r.level) || 0) + 1,
            total: Number(r.total) || 3,
            wrongNotice: false,
          });
          return;
        }

        // Acertou! Carimbo rápido de aprovado e revela a dica
        btn.classList.add('is-right');
        setTimeout(() => {
          if (!alive) return;
          clearQuizUI();
          renderState(r, r.level < r.total);
        }, 340);
      });
    });
  };

  const renderState = (data, withCooldown = false) => {
    if (!alive || !data?.ok) return;
    currentData = data;
    const total = Number(data.total) || 3;
    const level = Number(data.level) || 0;
    const revealed = Array.isArray(data.revealed) ? data.revealed : [];

    if (titleEl) {
      const prefix = theme === 'black' ? '' : '💡 ';
      titleEl.textContent = `${prefix}${data.title || 'Dicas'} (${level}/${total})`;
    }
    if (dotsEl) {
      dotsEl.innerHTML = Array.from({ length: total }, (_, i) =>
        `<i class="dc-hint-dot ${i < level ? 'on' : ''}"></i>`
      ).join('');
    }

    if (listEl) {
      if (revealed.length === 0) {
        listEl.innerHTML = `
          <div class="dc-hint-empty">
            Empacou neste enigma? Você pode pedir até <strong>3 dicas graduais</strong>. Porém terá de fazer uma questão de <strong>Harvard</strong>, está pronto?
          </div>
        `;
      } else {
        const labels = ['Dica 1 · Empurrão sutil', 'Dica 2 · Direção clara', 'Dica 3 · Passo final'];
        listEl.innerHTML = revealed
          .map(
            (txt, idx) => `
              <div class="dc-hint-item">
                <span class="dc-hint-lvl">${esc(labels[idx] || `Dica ${idx + 1}`)}</span>
                <div>${esc(txt)}</div>
              </div>
            `
          )
          .join('');
      }
    }

    if (!nextBtn) return;
    if (cooldownTimer) clearInterval(cooldownTimer);

    if (level >= total || activeQuiz) {
      nextBtn.style.display = 'none';
      return;
    }

    nextBtn.style.display = '';
    const targetLabel = `Pedir Dica ${level + 1}/${total}`;

    if (!withCooldown) {
      nextBtn.disabled = false;
      nextBtn.textContent = targetLabel;
      return;
    }

    let left = 4;
    nextBtn.disabled = true;
    nextBtn.textContent = `Pense um pouco... (${left}s)`;
    cooldownTimer = setInterval(() => {
      if (!alive) {
        clearInterval(cooldownTimer);
        return;
      }
      left -= 1;
      if (left <= 0) {
        clearInterval(cooldownTimer);
        nextBtn.disabled = false;
        nextBtn.textContent = targetLabel;
      } else {
        nextBtn.textContent = `Pense um pouco... (${left}s)`;
      }
    }, 1000);
  };

  const initial = await apiPost('/api/hints', { target, revealNext: false });
  if (!alive) return;
  if (!initial?.ok) {
    if (listEl) listEl.innerHTML = `<div class="dc-hint-empty">Não foi possível carregar as dicas agora.</div>`;
    if (nextBtn) nextBtn.style.display = 'none';
    return;
  }
  renderState(initial, false);

  nextBtn?.addEventListener('click', async () => {
    if (nextBtn.disabled) return;
    nextBtn.disabled = true;
    const qRes = await apiPost('/api/hints/quiz', { target });
    if (!alive || !qRes?.ok) {
      nextBtn.disabled = false;
      return;
    }
    if (qRes.alreadyMax) {
      const fresh = await apiPost('/api/hints', { target, revealNext: false });
      if (alive && fresh?.ok) renderState(fresh, false);
      return;
    }
    renderQuizUI(qRes.quiz, {
      nextLevel: qRes.nextLevel || ((Number(currentData?.level) || 0) + 1),
      total: qRes.total || 3,
      wrongNotice: false,
    });
  });
}

/**
 * Abre a janela 100% inútil e sem sentido do upgrade "Central de Dicas™ (Beta)" do Clicker!
 */
export async function openUselessClickerHintModal({ apiPost, setOperatorRemark = null }) {
  if (!apiPost) return;
  document.getElementById('dc-hint-modal')?.remove();

  const ov = document.createElement('div');
  ov.id = 'dc-hint-modal';
  ov.className = 'dc-hint-ov';
  ov.innerHTML = `
    <div class="dc-hint-card is-book" role="dialog" aria-modal="true">
      <div class="dc-hint-top">
        <span class="dc-hint-title">💡 Central de Dicas™ (Beta v0.1)</span>
      </div>
      <div class="dc-hint-list">
        <div class="dc-hint-item" id="dc-useless-body">
          <span class="dc-hint-lvl">Sabedoria Certificada ISO-9000</span>
          <div id="dc-useless-txt">Sintonizando conselho altamente técnico...</div>
        </div>
      </div>
      <div class="dc-hint-actions">
        <button type="button" class="dc-hint-btn primary" id="dc-useless-more">Outra dica inútil</button>
        <button type="button" class="dc-hint-btn" id="dc-useless-close">Entendi nada (Fechar)</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);

  const txtEl = ov.querySelector('#dc-useless-txt');
  const moreBtn = ov.querySelector('#dc-useless-more');
  const close = () => ov.remove();
  ov.querySelector('#dc-useless-close')?.addEventListener('click', close);
  ov.addEventListener('click', (e) => {
    if (e.target === ov) close();
  });

  const loadNext = async () => {
    if (moreBtn) moreBtn.disabled = true;
    const r = await apiPost('/api/clicker/useless-hint');
    if (moreBtn) moreBtn.disabled = false;
    if (!r?.ok) {
      if (txtEl) txtEl.textContent = 'Erro 418: o servidor de dicas foi tomar café.';
      return;
    }
    if (txtEl) txtEl.textContent = r.hint;
    if (r.remark && setOperatorRemark) {
      setOperatorRemark(r.remark, { priority: 'action', key: true });
    }
  };

  moreBtn?.addEventListener('click', loadNext);
  loadNext();
}
