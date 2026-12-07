import './hintWidget.css';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Abre o modal progressivo de 3 dicas para um enigma específico (`target`), 100% buscado no servidor.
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
      <div class="dc-hint-actions">
        <button type="button" class="dc-hint-btn primary" id="dc-hint-next" disabled>Carregando...</button>
        <button type="button" class="dc-hint-btn" id="dc-hint-close">Fechar</button>
      </div>
    </div>
  `;

  (host || document.body).appendChild(ov);

  let cooldownTimer = null;
  let alive = true;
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
  const nextBtn = ov.querySelector('#dc-hint-next');

  const renderState = (data, withCooldown = false) => {
    if (!alive || !data?.ok) return;
    const total = Number(data.total) || 3;
    const level = Number(data.level) || 0;
    const revealed = Array.isArray(data.revealed) ? data.revealed : [];

    if (titleEl) titleEl.textContent = `💡 ${data.title || 'Dicas'} (${level}/${total})`;
    if (dotsEl) {
      dotsEl.innerHTML = Array.from({ length: total }, (_, i) =>
        `<i class="dc-hint-dot ${i < level ? 'on' : ''}"></i>`
      ).join('');
    }

    if (listEl) {
      if (revealed.length === 0) {
        listEl.innerHTML = `
          <div class="dc-hint-empty">
            Empacou neste enigma? Você pode revelar até <strong>3 dicas graduais</strong> — da mais sutil até o passo final, sem estragar a solução na sua cara.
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

    if (level >= total) {
      nextBtn.style.display = 'none';
      return;
    }

    nextBtn.style.display = '';
    const targetLabel = `Revelar Dica ${level + 1}/${total}`;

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
    const r = await apiPost('/api/hints', { target, revealNext: true });
    if (!alive || !r?.ok) return;
    if (r.remark && setOperatorRemark) {
      setOperatorRemark(r.remark, { priority: 'action', key: true });
    }
    renderState(r, r.level < r.total);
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
