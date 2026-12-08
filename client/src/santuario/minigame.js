// Moldura comum dos 12 minijogos: o quadro de "batalha" no meio da tela, título, tentativas,
// perdeu → tenta de novo (não tem pular: tem que vencer), venceu → avisa o santuário.
// Cada jogo é um módulo em ./games/<id>.js com: export default function start({ mount, win, lose, sfx }) → dispose()
import { SFX } from './sfx.js';
import { playBgm, stopBgm } from '../soundtracks.js';

const ARCADE_GAMES = new Set(['tenis', 'naves', 'labirinto', 'blocos', 'luta', 'garra']);

// os jogos vão entrando aqui conforme ficam prontos (etapas 2 a 7 do plano)
const GAMES = import.meta.glob('./games/*.js');

export function openMinigame({ host, gameId, title, subtitle, attempts = 0, onAttempt, onWin, onClose }) {
  playBgm(ARCADE_GAMES.has(gameId) ? 'santuario_arcade' : 'santuario_kids', { fadeInSec: 0.9 });
  const ov = document.createElement('div');
  ov.className = 'sn-battle';
  ov.innerHTML = `
    <div class="sn-battle-box">
      <div class="sn-battle-head"><b>${title}</b><span>${subtitle || ''}</span><span class="sn-battle-try" id="sn-battle-try"></span></div>
      <div class="sn-battle-stage" id="sn-battle-stage"></div>
      <div class="sn-battle-foot"><button type="button" class="sn-opt ghost" id="sn-battle-leave">◂ sair (volta pro começo do jogo)</button></div>
    </div>`;
  host.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('on'));
  const stage = ov.querySelector('#sn-battle-stage');
  let tries = attempts;
  let dispose = null;
  let closed = false;
  const setTry = () => { ov.querySelector('#sn-battle-try').textContent = tries ? `tentativa ${tries + 1}` : ''; };
  setTry();

  const close = () => {
    if (closed) return;
    closed = true;
    stopBgm(0.5);
    try { dispose?.(); } catch {}
    ov.classList.remove('on');
    setTimeout(() => ov.remove(), 350);
    onClose?.();
  };
  ov.querySelector('#sn-battle-leave').addEventListener('click', close);

  function showRetry(msg) {
    try { dispose?.(); } catch {}
    dispose = null;
    stage.innerHTML = `<div class="sn-battle-msg"><div class="sn-battle-big">${msg || 'PERDEU'}</div><p>Não tem atalho aqui. Tem que vencer.</p><button type="button" class="sn-opt sel" id="sn-retry">de novo</button></div>`;
    const go = () => { window.removeEventListener('keydown', kd); run(); };
    const kd = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    setTimeout(() => window.addEventListener('keydown', kd), 400);
    stage.querySelector('#sn-retry').addEventListener('click', go);
  }

  async function run() {
    if (closed) return;
    stage.innerHTML = '';
    tries += 0;
    onAttempt?.();
    const loader = GAMES[`./games/${gameId}.js`];
    if (!loader) {
      // jogo ainda não feito: a máquina fica desligada (no DEV dá pra vencer pra testar o resto do ciclo)
      stage.innerHTML = `<div class="sn-battle-msg"><div class="sn-battle-big">MÁQUINA DESLIGADA</div><p>A tomada tá fora da parede. Alguém vai ligar ela numa próxima atualização.</p>${import.meta.env.DEV ? '<button type="button" class="sn-opt sel" id="sn-dev-win">✓ vencer (DEV)</button>' : ''}</div>`;
      stage.querySelector('#sn-dev-win')?.addEventListener('click', () => win());
      return;
    }
    const mod = await loader();
    if (closed) return;
    dispose = mod.default({
      mount: stage,
      win,
      lose: (msg) => { tries += 1; setTry(); SFX.erro(); showRetry(msg); },
    });
  }
  async function win() {
    if (closed) return;
    stopBgm(0.6);
    try { dispose?.(); } catch {}
    dispose = null;
    stage.innerHTML = '<div class="sn-battle-msg"><div class="sn-battle-big win">VENCEU</div></div>';
    SFX.ok();
    await new Promise((r) => setTimeout(r, 900));
    if (closed) return;
    closed = true;
    ov.classList.remove('on');
    setTimeout(() => ov.remove(), 350);
    onWin?.();
  }
  run();
  return { close };
}
