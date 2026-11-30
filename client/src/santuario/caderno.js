// O caderno: todas as pistas que os jogos deram, por estátua, pra reler quando quiser.
// Pista com som (as notas das crianças) tem botão pra tocar de novo.
import { playKidTones, SFX } from './sfx.js';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

export function openCaderno(host, clues, { onClose } = {}) {
  const ov = document.createElement('div');
  ov.className = 'sn-caderno';
  const byStatue = {};
  for (const c of clues) (byStatue[c.statue] ||= []).push(c);
  const body = Object.keys(byStatue).length
    ? Object.entries(byStatue).map(([n, list]) => `
        <section><h3>Estátua ${ROMAN[n]}</h3>
          ${list.map((c) => `<div class="sn-clue"><b>${c.title}</b><p>${c.text.replace(/\n/g, '<br>')}</p>${c.tones ? `<button type="button" class="sn-opt ghost" data-tones="${c.tones.join(',')}">♪ ouvir de novo</button>` : ''}</div>`).join('')}
        </section>`).join('')
    : '<p class="sn-caderno-empty">Nada anotado ainda. Os jogos deixam coisas pra trás. Presta atenção neles.</p>';
  ov.innerHTML = `<div class="sn-caderno-paper"><div class="sn-caderno-h">CADERNO</div><div class="sn-caderno-body">${body}</div><button type="button" class="sn-opt" id="sn-cad-x">fechar</button></div>`;
  host.appendChild(ov);
  SFX.pano();
  requestAnimationFrame(() => ov.classList.add('on'));
  ov.querySelectorAll('[data-tones]').forEach((b) => b.addEventListener('click', () => playKidTones(b.dataset.tones.split(','))));
  const close = () => { window.removeEventListener('keydown', kd); ov.classList.remove('on'); setTimeout(() => ov.remove(), 300); onClose?.(); };
  const kd = (e) => { if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close(); } };
  window.addEventListener('keydown', kd);
  ov.querySelector('#sn-cad-x').addEventListener('click', close);
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  return { close };
}

// cartão que aparece quando um jogo entrega uma pista nova
export function showClueCard(host, clue) {
  return new Promise((resolve) => {
    const ov = document.createElement('div');
    ov.className = 'sn-cluecard';
    ov.innerHTML = `<div class="sn-cluecard-paper"><div class="sn-cluecard-k">✎ anotado no caderno</div><b>${clue.title}</b><p>${clue.text.replace(/\n/g, '<br>')}</p>${clue.tones ? '<button type="button" class="sn-opt ghost" id="sn-cc-tones">♪ ouvir</button>' : ''}<button type="button" class="sn-opt sel" id="sn-cc-ok">guardar</button></div>`;
    host.appendChild(ov);
    SFX.pista();
    if (clue.tones) setTimeout(() => playKidTones(clue.tones), 500);
    requestAnimationFrame(() => ov.classList.add('on'));
    ov.querySelector('#sn-cc-tones')?.addEventListener('click', () => playKidTones(clue.tones));
    const done = () => { window.removeEventListener('keydown', kd); ov.classList.remove('on'); setTimeout(() => ov.remove(), 300); resolve(); };
    const kd = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); done(); } };
    setTimeout(() => window.addEventListener('keydown', kd), 500);
    ov.querySelector('#sn-cc-ok').addEventListener('click', done);
  });
}
