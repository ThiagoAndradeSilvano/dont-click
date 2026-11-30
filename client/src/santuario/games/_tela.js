// Ajudante comum dos minijogos: um canvas de baixa resolução (pixel) que se encaixa no quadro de batalha
// sem esticar, + laço de animação com dt limitado + limpeza de tudo no fim.
export function makeScreen(mount, W, H, { crt = false } = {}) {
  const wrap = document.createElement('div');
  wrap.className = `sn-game-wrap ${crt ? 'crt' : ''}`;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  cv.className = 'sn-game-cv';
  wrap.appendChild(cv);
  mount.appendChild(wrap);
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  const fit = () => {
    const r = mount.getBoundingClientRect();
    const k = Math.max(0.1, Math.min(r.width / W, r.height / H));
    cv.style.width = `${Math.floor(W * k)}px`;
    cv.style.height = `${Math.floor(H * k)}px`;
  };
  const ro = new ResizeObserver(fit);
  ro.observe(mount);
  fit();
  // posição do ponteiro em coordenadas do jogo
  const toGame = (e) => {
    const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  let raf = 0; let last = 0; let alive = true;
  const cleanups = [];
  return {
    cv, g, W, H, toGame,
    loop(fn) {
      const step = (t) => {
        if (!alive) return;
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
        last = t;
        fn(dt, t / 1000);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      // DEV: avança o jogo N segundos na mão (teste com a aba escondida)
      if (import.meta.env.DEV) {
        let simT = 0;
        window.__snStep = (sec) => { const n = Math.round(sec * 60); for (let i = 0; i < n && alive; i++) { simT += 1 / 60; fn(1 / 60, simT + performance.now() / 1000); } };
      }
    },
    on(target, ev, fn, opt) { target.addEventListener(ev, fn, opt); cleanups.push(() => target.removeEventListener(ev, fn, opt)); },
    later(fn, ms) { const id = setTimeout(() => alive && fn(), ms); cleanups.push(() => clearTimeout(id)); return id; },
    get alive() { return alive; },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      cleanups.forEach((f) => { try { f(); } catch {} });
      wrap.remove();
    },
  };
}
