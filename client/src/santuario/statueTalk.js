// Caixa de diálogo das estátuas (pegada Undertale, visual nosso): borda branca grossa, fundo preto,
// retrato da estátua à esquerda, texto letra por letra com o "blip" da voz de cada idade e opções embaixo.
// Teclado: ←/→/↑/↓ escolhem, ENTER/Z/espaço confirmam e também pulam o texto. Mouse/toque também.
import { blip, SFX } from './sfx.js';

export function createTalk(host) {
  const box = document.createElement('div');
  box.className = 'sn-talk';
  box.innerHTML = `
    <div class="sn-talk-frame">
      <div class="sn-talk-portrait" id="sn-talk-portrait"></div>
      <div class="sn-talk-main">
        <div class="sn-talk-name" id="sn-talk-name"></div>
        <div class="sn-talk-text" id="sn-talk-text"></div>
        <div class="sn-talk-opts" id="sn-talk-opts"></div>
      </div>
    </div>`;
  host.appendChild(box);
  const $ = (id) => box.querySelector(`#${id}`);
  let alive = true;
  let voice = 3;
  let skipNow = null;

  const isAdv = (e) => e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'z';

  async function say(text) {
    const el = $('sn-talk-text');
    el.textContent = '';
    $('sn-talk-opts').innerHTML = '';
    let skip = false;
    skipNow = () => { skip = true; };
    for (let i = 0; i < text.length; i++) {
      if (!alive) return;
      if (skip) { el.textContent = text; break; }
      el.textContent += text[i];
      if (text[i] !== ' ' && i % 2 === 0) blip(voice);
      const ch = text[i];
      await new Promise((r) => setTimeout(r, ch === '.' || ch === '?' || ch === '!' ? 260 : ch === ',' ? 120 : 34));
    }
    skipNow = null;
  }
  // fala uma sequência; o jogador passa cada frase (clique/ENTER). A última fica na tela.
  async function lines(list) {
    for (let i = 0; i < list.length; i++) {
      await say(list[i]);
      if (!alive) return;
      if (i < list.length - 1) await waitNext();
    }
  }
  function waitNext() {
    return new Promise((resolve) => {
      const el = $('sn-talk-opts');
      el.innerHTML = '<span class="sn-talk-next">▾</span>';
      const done = () => { window.removeEventListener('keydown', kd); box.removeEventListener('click', ck); el.innerHTML = ''; resolve(); };
      const kd = (e) => { if (isAdv(e)) { e.preventDefault(); done(); } };
      const ck = () => done();
      setTimeout(() => { window.addEventListener('keydown', kd); box.addEventListener('click', ck); }, 120);
    });
  }
  // opções: [{ label, value, danger }] → devolve o value escolhido
  function choose(options) {
    return new Promise((resolve) => {
      const el = $('sn-talk-opts');
      let sel = 0;
      el.innerHTML = options.map((o, i) => `<button type="button" class="sn-opt ${o.danger ? 'danger' : ''}" data-i="${i}">${o.label}</button>`).join('');
      const btns = [...el.querySelectorAll('.sn-opt')];
      const mark = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
      mark();
      const pick = (i) => { window.removeEventListener('keydown', kd); SFX.menu(); resolve(options[i].value); };
      const kd = (e) => {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) { e.preventDefault(); sel = (sel + 1) % btns.length; mark(); SFX.menu(); }
        else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); sel = (sel - 1 + btns.length) % btns.length; mark(); SFX.menu(); }
        else if (isAdv(e)) { e.preventDefault(); pick(sel); }
        else if (e.key === 'Escape') { const q = options.findIndex((o) => o.value === 'sair'); if (q >= 0) { e.preventDefault(); pick(q); } }
      };
      btns.forEach((b, i) => {
        b.addEventListener('mouseenter', () => { sel = i; mark(); });
        b.addEventListener('click', (e) => { e.stopPropagation(); pick(i); });
      });
      setTimeout(() => window.addEventListener('keydown', kd), 150);
    });
  }
  // clique/tecla durante a digitação = completa a frase
  const onSkip = (e) => { if (skipNow && (e.type === 'click' || isAdv(e))) skipNow(); };
  box.addEventListener('click', onSkip);
  window.addEventListener('keydown', onSkip);

  return {
    el: box,
    setSpeaker(name, portraitHtml, n) { voice = n; $('sn-talk-name').textContent = name; $('sn-talk-portrait').innerHTML = portraitHtml || ''; },
    say, lines, choose, waitNext,
    show() { box.classList.add('on'); },
    hide() { box.classList.remove('on'); },
    destroy() { alive = false; window.removeEventListener('keydown', onSkip); box.remove(); },
  };
}
