// PIPA VOADA (estátua II) — tempestade chegando, uma pipa avoada passa por cima dos telhados:
// "pipa voada não tem dono, é de quem pegar". Você corre sozinho pelos telhados (pula com clique, toque,
// ESPAÇO ou ↑; segurar pula mais alto) por cima de vão, caixa d'água e antena. A pipa vai baixando com o
// vento; pula e agarra a rabiola. Tem um moleque da outra rua correndo também: se ele chegar antes, perdeu.
// Raio e trovão de verdade (o trovão chega uns segundos depois do clarão). Na linha da pipa: uma chave.
import { makeScreen } from './_tela.js';
import { tone, noise, pnoise } from '../sfx.js';

const W = 320; const H = 200;
const PX = 74; // posição do menino na tela
const RIVAL_TIME = 80; // segundos até o moleque da outra rua alcançar a pipa

export default function start({ mount, win, lose }) {
  const S = makeScreen(mount, W, H);
  const { g, cv } = S;
  // mundo: telhados gerados pra frente
  const roofs = []; // { x, w, y, kind, obs: [{x, kind}] }
  let genX = 0;
  function genRoof(first = false) {
    const prev = roofs[roofs.length - 1];
    const gap = first ? 0 : 26 + Math.random() * 30;
    const w = first ? 560 : 90 + Math.random() * 90; // a primeira laje é comprida: dá tempo de ler a instrução
    const y = first ? 150 : Math.max(128, Math.min(166, (prev ? prev.y : 150) + (Math.random() - 0.5) * 34));
    const x = genX + gap;
    const obs = [];
    if (!first && w > 110 && Math.random() < 0.65) obs.push({ x: x + 30 + Math.random() * (w - 70), kind: Math.random() < 0.5 ? 'caixa' : 'antena' });
    roofs.push({ x, w, y, kind: Math.random() < 0.5 ? 'telha' : 'laje', obs });
    genX = x + w;
  }
  genRoof(true);
  while (genX < 1400) genRoof();

  let camX = 0; let speed = 92;
  const kid = { y: 150 - 14, vy: 0, onGround: true, anim: 0 };
  let holding = false; let jumpHold = 0;
  let time = 0; let ended = false; let caught = 0;
  const kite = { x: 300, y: 34, sway: 0 }; // em coordenadas de tela
  let flash = 0; let nextBolt = 3 + Math.random() * 3; const thunders = [];
  const drops = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 260 + Math.random() * 120 }));

  const jump = () => {
    if (ended || caught) return;
    if (kid.onGround) { kid.vy = -205; kid.onGround = false; jumpHold = 0.18; tone(300, 520, 0.12, { type: 'square', vol: 0.04 }); }
  };
  S.on(cv, 'pointerdown', (e) => { holding = true; jump(); try { cv.setPointerCapture(e.pointerId); } catch {} });
  S.on(window, 'pointerup', () => { holding = false; });
  S.on(window, 'keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'enter') { e.preventDefault(); if (!holding) { holding = true; jump(); } }
  });
  S.on(window, 'keyup', (e) => { const k = e.key.toLowerCase(); if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'enter') holding = false; });

  const groundAt = (wx) => {
    for (const r of roofs) if (wx >= r.x && wx <= r.x + r.w) return r;
    return null;
  };

  S.loop((dt, t) => {
    time += dt;
    // tempestade: clarão agora, trovão depois (a distância conta)
    nextBolt -= dt;
    if (nextBolt <= 0) {
      flash = 0.35; nextBolt = 5 + Math.random() * 6;
      const delay = 1 + Math.random() * 3.5;
      thunders.push(delay);
    }
    for (let i = thunders.length - 1; i >= 0; i--) {
      thunders[i] -= dt;
      if (thunders[i] <= 0) { thunders.splice(i, 1); noise(1.6, { f: 140, vol: 0.45 }); noise(0.6, { f: 500, vol: 0.12, t: 0.05 }); }
    }
    if (flash > 0) flash -= dt;
    for (const d of drops) { d.y += d.v * dt; d.x -= 40 * dt; if (d.y > H) { d.y = -4; d.x = Math.random() * (W + 40); } }

    if (!ended && !caught) {
      speed = Math.min(128, 92 + time * 0.6);
      camX += speed * dt;
      while (genX < camX + W + 300) genRoof();
      // física do menino
      if (holding && jumpHold > 0 && kid.vy < 0) { kid.vy -= 340 * dt; jumpHold -= dt; }
      kid.vy += 620 * dt;
      kid.y += kid.vy * dt;
      const foot = camX + PX;
      const r = groundAt(foot) || groundAt(foot - 5) || groundAt(foot + 5);
      kid.onGround = false;
      if (r && kid.vy >= 0 && kid.y + 14 >= r.y && kid.y + 14 <= r.y + 12) { kid.y = r.y - 14; kid.vy = 0; kid.onGround = true; }
      // bateu de frente num telhado mais alto: escorrega pra trás (cai)
      if (r && kid.y + 14 > r.y + 12) { /* já tá caindo no vão */ }
      kid.anim += dt * (kid.onGround ? 12 : 0);
      if (kid.onGround && Math.random() < dt * 6) pnoise(0.04, { f: 700, type: 'lowpass', vol: 0.05 });
      // obstáculos
      for (const ro of roofs) for (const o of ro.obs) {
        const sx = o.x - camX;
        const hgt = o.kind === 'caixa' ? 14 : 18; const wdt = o.kind === 'caixa' ? 14 : 4;
        // caixinha de colisão perdoando um pouco (o pé pode raspar)
        if (sx > PX - 3 - wdt && sx < PX + 3 && kid.y + 14 > ro.y - hgt + 4) {
          ended = true; noise(0.4, { f: 300, vol: 0.3 });
          S.later(() => lose(o.kind === 'caixa' ? 'TROPEÇOU NA CAIXA D\'ÁGUA' : 'ENROSCOU NA ANTENA'), 900);
        }
      }
      if (kid.y > H + 20 && !ended) { ended = true; noise(0.5, { f: 200, vol: 0.3 }); S.later(() => lose('CAIU DO TELHADO'), 500); }
      // a pipa vai baixando e chegando perto, balançando no vento
      const k = Math.min(1, time / 34);
      kite.sway += dt;
      kite.x = 300 - k * 212 + Math.sin(kite.sway * 0.7) * 22; // chega até perto do menino e fica indo e voltando no vento
      kite.y = 30 + k * 30 + Math.sin(kite.sway * 1.3) * 10 + (flash > 0 ? -6 : 0);
      // pegou a rabiola: ponta do rabo perto da mão do menino
      const tail = { x: kite.x - 6, y: kite.y + 48 };
      const hand = { x: PX + 2, y: kid.y - 4 };
      if (Math.hypot(tail.x - hand.x, tail.y - hand.y) < 12) {
        caught = 0.01; [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.25, { type: 'triangle', vol: 0.07, t: i * 0.09 }));
      }
      if (time >= RIVAL_TIME && !ended) { ended = true; S.later(() => lose('O MOLEQUE DA OUTRA RUA PEGOU A PIPA'), 600); }
    }
    if (caught) { caught += dt; if (caught > 2.4 && !ended) { ended = true; win(); } }
    draw(t);
  });

  // ---------------------------------------------------------- desenho
  function draw(t) {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#2a2f44'); sky.addColorStop(0.6, '#4a4f62'); sky.addColorStop(1, '#5a5a66');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // nuvens pesadas
    g.fillStyle = '#1e2232';
    for (let i = 0; i < 7; i++) { const x = ((i * 70 - camX * 0.1) % (W + 80) + W + 80) % (W + 80) - 40; g.beginPath(); g.ellipse(x, 14 + (i % 3) * 6, 46, 14, 0, 0, Math.PI * 2); g.fill(); }
    // cidade ao fundo (parallax)
    g.fillStyle = '#3a3c4a';
    for (let i = 0; i < 18; i++) {
      const bx = ((i * 41 - camX * 0.3) % (W + 60) + W + 60) % (W + 60) - 30;
      const bh = 30 + ((i * 37) % 40);
      g.fillRect(bx, 150 - bh, 34, bh + 60);
      g.fillStyle = '#2c2e3a'; g.fillRect(bx + 6, 150 - bh - 8, 12, 8); g.fillStyle = '#3a3c4a';
    }
    // telhados
    for (const r of roofs) {
      const sx = r.x - camX;
      if (sx > W + 10 || sx + r.w < -10) continue;
      if (r.kind === 'telha') {
        g.fillStyle = '#a5502e'; g.fillRect(sx, r.y, r.w, H - r.y);
        g.fillStyle = '#7e3a20';
        for (let yy = r.y + 4; yy < H; yy += 6) for (let xx = sx + ((yy / 6) % 2) * 5; xx < sx + r.w; xx += 10) g.fillRect(xx, yy, 6, 2);
        g.fillStyle = '#c86a3e'; g.fillRect(sx, r.y, r.w, 2);
      } else {
        g.fillStyle = '#8a8a86'; g.fillRect(sx, r.y, r.w, H - r.y);
        g.fillStyle = '#6a6a66'; g.fillRect(sx, r.y, r.w, 3);
        g.fillStyle = '#5a7a9a'; for (let xx = sx + 12; xx < sx + r.w - 10; xx += 34) g.fillRect(xx, r.y + 14, 10, 12);
      }
      for (const o of r.obs) {
        const ox = o.x - camX;
        if (o.kind === 'caixa') { g.fillStyle = '#3a6ab0'; g.fillRect(ox - 14, r.y - 14, 14, 14); g.fillStyle = '#2a4a80'; g.fillRect(ox - 15, r.y - 15, 16, 3); }
        else { g.fillStyle = '#9a9a9a'; g.fillRect(ox - 2, r.y - 18, 2, 18); g.fillRect(ox - 9, r.y - 16, 16, 1); g.fillRect(ox - 7, r.y - 12, 12, 1); }
      }
    }
    // pipa: losango colorido, rabiola com laços, linha com a chave e a página de almanaque
    const kx = kite.x; const ky = kite.y;
    g.strokeStyle = 'rgba(240,240,240,0.7)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(kx, ky + 12); g.lineTo(kx + 60, ky + 120); g.stroke();
    g.fillStyle = '#e8c040'; g.fillRect(kx + 22, ky + 52, 3, 5); g.fillRect(kx + 21, ky + 51, 5, 2); // a chave na linha
    g.fillStyle = '#f0c040'; g.beginPath(); g.moveTo(kx, ky - 12); g.lineTo(kx + 10, ky); g.lineTo(kx, ky + 12); g.lineTo(kx - 10, ky); g.fill();
    g.fillStyle = '#d0302a'; g.beginPath(); g.moveTo(kx, ky - 12); g.lineTo(kx + 10, ky); g.lineTo(kx, ky); g.fill();
    g.fillStyle = '#2a60c0'; g.beginPath(); g.moveTo(kx, ky + 12); g.lineTo(kx - 10, ky); g.lineTo(kx, ky); g.fill();
    g.strokeStyle = '#ddd'; g.beginPath(); g.moveTo(kx, ky + 12);
    for (let i = 1; i <= 6; i++) g.lineTo(kx - 1 + Math.sin(t * 6 + i) * 3, ky + 12 + i * 6);
    g.stroke();
    for (let i = 1; i <= 6; i++) { g.fillStyle = i % 2 ? '#e04040' : '#40c040'; g.fillRect(kx - 3 + Math.sin(t * 6 + i) * 3, ky + 11 + i * 6, 4, 2); }
    g.fillStyle = '#f4eedc'; g.fillRect(kx - 8 + Math.sin(t * 6 + 6) * 3, ky + 46, 6, 7); // pedaço de página
    // menino
    if (!(ended && kid.y > H)) {
      const x = PX; const y = kid.y;
      const leg = Math.sin(kid.anim) * 3;
      g.fillStyle = '#2a3a6a'; g.fillRect(x - 3, y + 8, 2, 6 + leg * 0.3); g.fillRect(x + 1, y + 8, 2, 6 - leg * 0.3);
      g.fillStyle = '#e8e2d0'; g.fillRect(x - 4, y, 8, 8);
      g.fillStyle = '#c8946a'; g.beginPath(); g.arc(x, y - 4, 4, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c03030'; g.fillRect(x - 4, y - 8, 8, 3); g.fillRect(x + 2, y - 6, 4, 1);
      g.fillStyle = '#c8946a'; g.fillRect(x + 3, y - (kid.onGround ? 0 : 6), 2, 6); // braço levantado no pulo
    }
    if (caught) {
      g.fillStyle = 'rgba(255,240,200,0.6)'; g.font = 'bold 18px monospace'; g.textAlign = 'center';
      g.fillText('PEGUEI!', W / 2, 90);
      g.font = '9px monospace'; g.fillText('tem uma chave amarrada na linha...', W / 2, 106);
    }
    // chuva e clarão
    g.strokeStyle = 'rgba(200,210,230,0.35)'; g.beginPath();
    for (const d of drops) { g.moveTo(d.x, d.y); g.lineTo(d.x - 2, d.y + 6); }
    g.stroke();
    if (flash > 0) {
      g.fillStyle = `rgba(255,255,255,${flash * 1.6})`; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath();
      let bx = 60 + ((t * 97) % 200); g.moveTo(bx, 0);
      for (let yy = 0; yy < 110; yy += 14) { bx += (Math.random() - 0.5) * 24; g.lineTo(bx, yy); }
      g.stroke(); g.lineWidth = 1;
    }
    // HUD: quanto falta pro moleque da outra rua
    const left = Math.max(0, RIVAL_TIME - time);
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 0, W, 12);
    g.fillStyle = '#fff'; g.font = '8px monospace'; g.textAlign = 'left';
    g.fillText('pipa voada é de quem pegar', 5, 9);
    g.textAlign = 'right'; g.fillText(`o moleque da outra rua chega em ${Math.ceil(left)}s`, W - 5, 9);
    if (time < 4) { g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '9px monospace'; g.fillText('clique / toque / ESPAÇO pra pular (segura = mais alto)', W / 2, 190); }
  }

  if (import.meta.env.DEV) window.__pipa = { kid, kite, get time() { return time; }, get caught() { return caught; }, get camX() { return camX; }, roofs, groundAt };
  return () => S.dispose();
}
