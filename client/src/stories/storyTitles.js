// ============================================================================
// Aberturas caprichadas dos Livros IV, V e VI (tela de título + fundo da historinha).
// Cada tema: { font, res, imgs, music, draw(g, w, h, t, _img, X) }
//   X.imgs[chave] = imagem carregada (ou undefined enquanto carrega)
//   X.mode = 'title' | 'pages', X.page = página da historinha, X.pageAt = segundo em que ela entrou
//   X.sfx(nome) = som curto (trovao, pagina, batida, clique, vs)
// Tudo se adapta ao formato da janela (w × h muda com a tela; nada esticado).
// ============================================================================

const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// imagem cobrindo um retângulo (corta as sobras), com zoom em volta do centro
function cover(g, im, x, y, w, h, zoom = 1, fx = 0.5, fy = 0.5) {
  const k = Math.max(w / im.width, h / im.height) * zoom;
  const dw = im.width * k; const dh = im.height * k;
  g.drawImage(im, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
}
// grão de filme: 3 quadros de ruído pequenos, sorteados a cada frame
const GRAIN = [];
function grain(g, w, h, t, alpha) {
  if (!GRAIN.length) {
    for (let k = 0; k < 3; k++) {
      const c = document.createElement('canvas'); c.width = 160; c.height = 160;
      const cx = c.getContext('2d'); const d = cx.createImageData(160, 160);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255; }
      cx.putImageData(d, 0, 0); GRAIN.push(c);
    }
  }
  const c = GRAIN[Math.floor(t * 24) % 3];
  g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = 'overlay';
  const ox = (Math.floor(t * 24) * 53) % 160; const oy = (Math.floor(t * 24) * 97) % 160;
  for (let y = -oy; y < h; y += 160) for (let x = -ox; x < w; x += 160) g.drawImage(c, x, y);
  g.restore();
}
function pixel(g, im, x, y, w, h) {
  const s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  g.drawImage(im, x, y, w, h); g.imageSmoothingEnabled = s;
}

// ============================================================================ LIVRO IV — O APOSENTADO
// pôster de filme noir: hotel de tijolo com néon falhando, cartaz do Moeda colado na parede, Opala
// debaixo do poste, o aposentado de costas na chuva, relâmpago, poças refletindo o néon, faixas de cinema
const NOIR_CACHE = { pat: null, patW: 0 };
function noirBrick(g, im, size) {
  if (!NOIR_CACHE.pat || NOIR_CACHE.patW !== size) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const cx = c.getContext('2d'); cx.imageSmoothingEnabled = false; cx.drawImage(im, 0, 0, size, size);
    NOIR_CACHE.pat = g.createPattern(c, 'repeat'); NOIR_CACHE.patW = size;
  }
  return NOIR_CACHE.pat;
}
function neonText(g, txt, x, y, size, color, on, font = 'Bebas Neue') {
  g.save();
  g.font = `${size}px "${font}", Impact, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (on) {
    g.shadowColor = color; g.shadowBlur = size * 0.6; g.fillStyle = color; g.fillText(txt, x, y);
    g.shadowBlur = size * 0.2; g.fillStyle = '#fff2f2'; g.globalAlpha = 0.85; g.fillText(txt, x, y);
  } else { g.fillStyle = 'rgba(70,20,26,0.9)'; g.fillText(txt, x, y); }
  g.restore();
}

const noir = {
  font: 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Special+Elite&display=swap',
  res: 960,
  imgs: { opala: '/story4/spr/opala.png', cao: '/story4/spr/cao_sentado.png', tijolo: '/story4/tex/tijolo.png' },
  music: { drone: [41.2, 61.7], droneType: 'sawtooth', cutoff: 200, notes: [52, 0, 55, 0, 50, 0, 47, 0, 52, 0, 59, 0, 57, 0, 55, 0], noteType: 'triangle', every: 0.75, vol: 0.055, pulse: true },
  draw(g, w, h, t, _img, X) {
    const I = X.imgs;
    const tall = h > w;
    const gy = h * 0.74; // linha da calçada
    // relâmpago: duas piscadas a cada ~9s, trovão logo depois
    const P = 9.3; const ph = t % P;
    const flash = (ph < 0.09 ? 1 : ph > 0.2 && ph < 0.27 ? 0.7 : 0) * (t > 2 ? 1 : 0);
    if (flash && !X.flashing) { X.flashing = true; X.sfx?.('trovao'); }
    if (!flash && ph > 0.3) X.flashing = false;

    // céu de nuvens baixas, avermelhadas pelo néon
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#05060c'); sky.addColorStop(0.55, '#0d0f1c'); sky.addColorStop(1, '#2a1018');
    g.fillStyle = sky; g.fillRect(0, 0, w, gy);
    g.save(); g.globalAlpha = 0.35;
    for (let i = 0; i < 7; i++) {
      const cx = ((i * 0.19 + t * 0.006 * (1 + (i % 3))) % 1.3 - 0.15) * w; const cy = h * (0.08 + (i % 4) * 0.06);
      const cg = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.22);
      cg.addColorStop(0, 'rgba(60,40,60,0.8)'); cg.addColorStop(1, 'rgba(60,40,60,0)');
      g.fillStyle = cg; g.fillRect(cx - w * 0.25, cy - w * 0.25, w * 0.5, w * 0.5);
    }
    g.restore();
    if (flash) { g.fillStyle = `rgba(190,200,255,${0.45 * flash})`; g.fillRect(0, 0, w, gy); }

    // prédios ao fundo (duas camadas) com janelas acesas
    const layer = (n, top, col, win, seed) => {
      for (let i = 0; i < n; i++) {
        const bx = hash(i + seed) * w * 1.1 - w * 0.05; const bw = w * (0.06 + hash(i + seed + 7) * 0.08);
        const bh = (gy - h * top) * (0.45 + hash(i + seed + 3) * 0.55);
        g.fillStyle = flash ? `rgba(70,80,120,${0.6 + 0.4 * (1 - flash)})` : col; g.fillRect(bx, gy - bh, bw, bh);
        for (let r = 0; r < bh / (h * 0.03); r++) for (let c = 0; c < bw / (w * 0.016); c++) {
          if (hash(i * 31 + r * 7 + c * 3 + seed) > win) continue;
          const on = hash(Math.floor(t * 0.2) + i + r * c) > 0.08;
          g.fillStyle = on ? 'rgba(232,180,100,0.55)' : 'rgba(40,40,50,0.6)';
          g.fillRect(bx + w * 0.005 + c * w * 0.016, gy - bh + h * 0.012 + r * h * 0.03, w * 0.006, h * 0.012);
        }
      }
    };
    layer(14, 0.18, '#0b0c14', 0.12, 3);
    layer(10, 0.32, '#08080e', 0.2, 41);

    // ---- o Hotel Palácio (esquerda): parede de tijolo, letreiro de néon, porta acesa
    const fw = w * (tall ? 0.44 : 0.3); const ft = h * (tall ? 0.56 : 0.4);
    if (I.tijolo) { g.fillStyle = noirBrick(g, I.tijolo, Math.max(24, Math.round(w * 0.07))); g.fillRect(0, ft, fw, gy - ft); }
    else { g.fillStyle = '#3a1a14'; g.fillRect(0, ft, fw, gy - ft); }
    const sh = g.createLinearGradient(0, 0, fw, 0);
    sh.addColorStop(0, 'rgba(4,4,8,0.88)'); sh.addColorStop(0.7, 'rgba(10,6,10,0.62)'); sh.addColorStop(1, 'rgba(60,8,16,0.45)');
    g.fillStyle = sh; g.fillRect(0, ft, fw, gy - ft);
    if (flash) { g.fillStyle = `rgba(180,190,255,${0.25 * flash})`; g.fillRect(0, ft, fw, gy - ft); }
    g.fillStyle = '#060608'; g.fillRect(fw - w * 0.006, ft, w * 0.008, gy - ft); // quina
    // porta com luz quente e marquise
    const dx = fw * 0.38; const dw = fw * 0.3; const dt = Math.max(gy - h * 0.2, ft + h * 0.08);
    const dl = g.createLinearGradient(0, dt, 0, gy); dl.addColorStop(0, '#f0b860'); dl.addColorStop(1, '#8a4a18');
    g.fillStyle = dl; g.fillRect(dx, dt, dw, gy - dt);
    g.fillStyle = 'rgba(20,10,6,0.85)'; g.fillRect(dx + dw * 0.46, dt, dw * 0.08, gy - dt);
    g.save(); g.globalCompositeOperation = 'lighter';
    const spill = g.createRadialGradient(dx + dw / 2, gy, 0, dx + dw / 2, gy, dw * 1.6);
    spill.addColorStop(0, 'rgba(240,170,80,0.35)'); spill.addColorStop(1, 'rgba(240,170,80,0)');
    g.fillStyle = spill; g.fillRect(dx - dw, gy - dw * 1.2, dw * 3, dw * 2.4); g.restore();
    g.fillStyle = '#1a0a0c'; g.beginPath(); g.moveTo(dx - dw * 0.3, dt - h * 0.01); g.lineTo(dx + dw * 1.3, dt - h * 0.01); g.lineTo(dx + dw * 1.2, dt - h * 0.045); g.lineTo(dx - dw * 0.2, dt - h * 0.045); g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#6a1018' : '#2a0a0e'; g.fillRect(dx - dw * 0.3 + (i * dw * 1.6) / 6, dt - h * 0.012, (dw * 1.6) / 6, h * 0.012); }
    neonText(g, 'HÁ VAGAS', dx + dw / 2, Math.max(ft + h * 0.03, dt - h * 0.07), h * 0.03, '#40ff90', hash(Math.floor(t * 3)) > 0.12);
    // parapeito e letreiro de néon no telhado: HOTEL pequeno, PALÁCIO grande (o Á falha)
    g.fillStyle = '#0a0608'; g.fillRect(0, ft - h * 0.012, fw + w * 0.006, h * 0.016);
    const signS = Math.min(h * 0.07, fw * 0.16); const signY = ft - h * 0.03 - signS * 0.45;
    g.strokeStyle = '#1a1014'; g.lineWidth = 2; g.beginPath();
    for (let k = 0; k < 6; k++) { const xx = fw * (0.1 + k * 0.16); g.moveTo(xx, ft - h * 0.012); g.lineTo(xx, signY - signS * 0.4); }
    g.moveTo(fw * 0.08, signY - signS * 0.2); g.lineTo(fw * 0.92, signY - signS * 0.2); g.stroke();
    const word = 'PALÁCIO';
    for (let i = 0; i < word.length; i++) {
      const lx = fw * 0.1 + (i + 0.5) * (fw * 0.8 / word.length);
      const flick = i === 3 ? hash(Math.floor(t * 9)) > 0.45 : hash(Math.floor(t * 5) + i * 13) > 0.03;
      neonText(g, word[i], lx, signY, signS, '#ff2a48', flick);
    }
    neonText(g, 'HOTEL', fw * 0.22, signY - signS * 0.85, signS * 0.42, '#ff7a3a', Math.sin(t * 13) > -0.92);
    // o cartaz do Moeda colado no tijolo, molhado, ponta descolando no vento
    const pw = Math.min(fw * 0.24, (gy - ft) * 0.42); const ph2 = pw * 1.32; const px = fw * 0.07; const py = gy - ph2 - h * 0.05;
    g.save(); g.translate(px + pw / 2, py + ph2 / 2); g.rotate(-0.05); g.translate(-pw / 2, -ph2 / 2);
    g.fillStyle = flash ? '#f4efe2' : '#cfc6ae'; g.fillRect(0, 0, pw, ph2);
    g.fillStyle = 'rgba(80,60,30,0.25)'; g.fillRect(pw * 0.1, ph2 * 0.62, pw * 0.5, ph2 * 0.2);
    g.fillStyle = '#9a1a1a'; g.font = `${pw * 0.2}px "Bebas Neue", Impact, sans-serif`; g.textAlign = 'center'; g.fillText('PROCURA-SE', pw / 2, pw * 0.22);
    if (I.cao) pixel(g, I.cao, pw * 0.18, pw * 0.26, pw * 0.64, pw * 0.64);
    g.fillStyle = '#1a1410'; g.font = `${pw * 0.2}px "Bebas Neue", Impact, sans-serif`; g.fillText('MOEDA', pw / 2, pw * 1.07);
    g.font = `${pw * 0.075}px "Special Elite", monospace`; g.fillText('vira-lata caramelo', pw / 2, pw * 1.18); g.fillText('atende por assobio', pw / 2, pw * 1.27);
    const peel = (Math.sin(t * 2.3) + 1) * 0.5;
    g.fillStyle = '#e6dcc2'; g.beginPath(); g.moveTo(pw, ph2); g.lineTo(pw - pw * (0.18 + peel * 0.08), ph2); g.lineTo(pw, ph2 - pw * (0.18 + peel * 0.08)); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, pw, ph2 * 0.03);
    g.restore();

    // ---- chão molhado com reflexos
    const gr = g.createLinearGradient(0, gy, 0, h); gr.addColorStop(0, '#121018'); gr.addColorStop(1, '#040406');
    g.fillStyle = gr; g.fillRect(0, gy, w, h - gy);
    g.fillStyle = '#1c1a22'; g.fillRect(0, gy, w, h * 0.012); // meio-fio
    g.save(); g.globalCompositeOperation = 'lighter';
    const refl = (x, col, wid, a) => {
      for (let k = 0; k < 26; k++) {
        const yy = gy + h * 0.016 + k * (h - gy) * 0.035; const fade = 1 - k / 26;
        const jx = Math.sin(t * 2.4 + k * 1.3) * wid * 0.08;
        g.fillStyle = col.replace('A', (a * fade * (0.6 + 0.4 * Math.sin(k * 2.1 + t * 5))).toFixed(3));
        g.fillRect(x - (wid * (0.5 + 0.5 * fade)) / 2 + jx, yy, wid * (0.5 + 0.5 * fade), Math.max(1, h * 0.004));
      }
    };
    refl(fw * 0.5, 'rgba(255,40,72,A)', fw * 0.7, 0.5);
    refl(dx + dw / 2, 'rgba(240,170,80,A)', dw * 0.9, 0.4);
    g.restore();

    // ---- o poste e o cone de luz
    const lx = w * (tall ? 0.86 : 0.8); const lampY = h * (tall ? 0.42 : 0.36);
    g.fillStyle = '#0a0a0e'; g.fillRect(lx - w * 0.004, lampY, w * 0.008, gy - lampY);
    g.fillRect(lx - w * 0.05, lampY - h * 0.005, w * 0.05, h * 0.01);
    const lsx = lx - w * 0.045;
    g.fillStyle = '#ffe9b0'; g.beginPath(); g.ellipse(lsx, lampY + h * 0.012, w * 0.016, h * 0.008, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter';
    const cone = g.createLinearGradient(0, lampY, 0, gy + h * 0.06);
    cone.addColorStop(0, 'rgba(255,225,160,0.32)'); cone.addColorStop(1, 'rgba(255,225,160,0.04)');
    g.fillStyle = cone; g.beginPath(); g.moveTo(lsx - w * 0.012, lampY + h * 0.012); g.lineTo(lsx + w * 0.012, lampY + h * 0.012); g.lineTo(lsx + w * 0.15, gy + h * 0.06); g.lineTo(lsx - w * 0.15, gy + h * 0.06); g.closePath(); g.fill();
    const pool = g.createRadialGradient(lsx, gy + h * 0.06, 0, lsx, gy + h * 0.06, w * 0.17);
    pool.addColorStop(0, 'rgba(255,215,150,0.22)'); pool.addColorStop(1, 'rgba(255,215,150,0)');
    g.fillStyle = pool; g.beginPath(); g.ellipse(lsx, gy + h * 0.06, w * 0.17, h * 0.05, 0, 0, Math.PI * 2); g.fill();
    // chuva brilhando dentro do cone
    g.strokeStyle = 'rgba(255,240,210,0.5)'; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i < 60; i++) { const yy = lampY + ((i * 47 + t * 700) % (gy - lampY)); const spread = ((yy - lampY) / (gy - lampY)) * w * 0.13; const xx = lsx - spread + hash(i) * spread * 2; g.moveTo(xx, yy); g.lineTo(xx - 2, yy + h * 0.025); }
    g.stroke(); g.restore();
    refl(lx - w * 0.045, 'rgba(255,225,160,A)', w * 0.05, 0.45);

    // ---- o Opala parado debaixo do poste (e o reflexo dele)
    if (I.opala) {
      const ow = w * (tall ? 0.42 : 0.3); const ground = gy + h * 0.055; const ox = lsx - ow * 0.45; const oy = ground - ow;
      g.save(); g.globalAlpha = 0.2; g.translate(0, ground * 2); g.scale(1, -1); pixel(g, I.opala, ox, oy, ow, ow); g.restore();
      g.save(); g.filter = flash ? 'brightness(1.3)' : 'brightness(0.62) contrast(1.1)'; pixel(g, I.opala, ox, oy, ow, ow); g.restore();
    }

    // ---- poças com pingos
    for (let i = 0; i < 14; i++) {
      const life = (t * 1.3 + hash(i) * 3) % 1.4; const xx = hash(i * 3.3) * w; const yy = gy + h * 0.04 + hash(i * 5.1) * (h - gy) * 0.85;
      g.strokeStyle = `rgba(200,200,230,${0.3 * (1 - life / 1.4)})`; g.lineWidth = 1;
      g.beginPath(); g.ellipse(xx, yy, life * w * 0.02, life * h * 0.006, 0, 0, Math.PI * 2); g.stroke();
    }

    // ---- o aposentado, de costas, arma baixa (contorno vermelho do néon e quente do poste)
    const fx = w * (tall ? 0.62 : 0.6); const feet = gy + h * 0.14; const fh = h * (tall ? 0.3 : 0.38);
    const sway = Math.sin(t * 1.6) * fh * 0.012;
    // a névoa iluminada atrás dele recorta a silhueta
    g.save(); g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(fx, feet - fh * 0.6, 0, fx, feet - fh * 0.6, fh * 0.7);
    halo.addColorStop(0, 'rgba(255,210,160,0.2)'); halo.addColorStop(1, 'rgba(255,210,160,0)');
    g.fillStyle = halo; g.fillRect(fx - fh, feet - fh * 1.4, fh * 2, fh * 1.6); g.restore();
    const man = (dx2, col) => {
      g.save(); g.translate(fx + dx2, feet); g.fillStyle = col; const s = fh;
      g.beginPath();
      g.ellipse(0, -s * 0.93, s * 0.055, s * 0.07, 0, 0, Math.PI * 2); // cabeça
      g.rect(-s * 0.03, -s * 0.87, s * 0.06, s * 0.05); // pescoço
      // casaco comprido, ombros largos, barra balançando
      g.moveTo(-s * 0.15, -s * 0.8); g.quadraticCurveTo(0, -s * 0.86, s * 0.15, -s * 0.8);
      g.lineTo(s * 0.17, -s * 0.55); g.lineTo(s * 0.15 + sway, -s * 0.28); g.lineTo(-s * 0.14 + sway, -s * 0.28); g.lineTo(-s * 0.17, -s * 0.55); g.closePath();
      g.rect(-s * 0.1, -s * 0.3, s * 0.08, s * 0.3); g.rect(s * 0.02, -s * 0.3, s * 0.08, s * 0.3); // pernas
      // braços: o esquerdo solto, o direito com a pistola apontada pro chão
      g.moveTo(-s * 0.15, -s * 0.78); g.lineTo(-s * 0.21, -s * 0.5); g.lineTo(-s * 0.17, -s * 0.44); g.lineTo(-s * 0.12, -s * 0.72);
      g.moveTo(s * 0.15, -s * 0.78); g.lineTo(s * 0.21, -s * 0.5); g.lineTo(s * 0.17, -s * 0.44); g.lineTo(s * 0.12, -s * 0.72);
      g.rect(s * 0.17, -s * 0.47, s * 0.025, s * 0.12); g.rect(s * 0.165, -s * 0.47, s * 0.045, s * 0.03);
      g.fill(); g.restore();
    };
    man(-1.5, flash ? 'rgba(200,210,255,0.9)' : 'rgba(255,40,70,0.7)');
    man(1.5, 'rgba(255,210,140,0.7)');
    man(0, '#020203');
    // sombra dele no chão molhado, puxada pela luz do poste
    g.save(); g.globalAlpha = 0.5; g.fillStyle = '#000'; g.beginPath(); g.ellipse(fx - fh * 0.12, feet, fh * 0.28, fh * 0.03, 0, 0, Math.PI * 2); g.fill(); g.restore();

    // ---- chuva (duas camadas, vento torto)
    g.lineWidth = 1; g.strokeStyle = 'rgba(170,180,210,0.28)'; g.beginPath();
    for (let i = 0; i < 230; i++) { const x = ((i * 71.3 + t * 140) % (w + 60)) - 30; const y = (i * 37.7 + t * h * 1.3) % h; g.moveTo(x, y); g.lineTo(x - w * 0.006, y + h * 0.03); }
    g.stroke();
    g.lineWidth = 2; g.strokeStyle = 'rgba(200,210,235,0.22)'; g.beginPath();
    for (let i = 0; i < 50; i++) { const x = ((i * 113.7 + t * 260) % (w + 80)) - 40; const y = (i * 61.3 + t * h * 2.2) % h; g.moveTo(x, y); g.lineTo(x - w * 0.012, y + h * 0.07); }
    g.stroke();

    if (flash) { g.fillStyle = `rgba(220,225,255,${0.18 * flash})`; g.fillRect(0, 0, w, h); }
    grain(g, w, h, t, 0.22);
    // faixas de cinema
    const bar = h * 0.065; g.fillStyle = '#000'; g.fillRect(0, 0, w, bar); g.fillRect(0, h - bar, w, bar);
  },
};

// ============================================================================ LIVRO V — TOCA...!
// página de gibi de banca: papel-jornal com retícula, cabeçalho da revistinha e, a cada página da
// historinha, um quadro pintado entra com impacto (violão → TOCAAA → CLANG)
const GIBI = { dots: null };
function gibiDots(g) {
  if (!GIBI.dots) {
    const c = document.createElement('canvas'); c.width = 14; c.height = 14;
    const cx = c.getContext('2d'); cx.fillStyle = 'rgba(210,52,74,0.12)'; cx.beginPath(); cx.arc(3.5, 3.5, 2.2, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = 'rgba(42,163,196,0.12)'; cx.beginPath(); cx.arc(10.5, 10.5, 2.2, 0, Math.PI * 2); cx.fill();
    GIBI.dots = g.createPattern(c, 'repeat');
  }
  return GIBI.dots;
}
const GIBI_PANELS = ['violao', 'tocaaa', 'clang'];
const GIBI_ROT = [-0.012, 0.016, -0.01];

function burst(g, x, y, r, n, fill, ink) {
  g.beginPath();
  for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2; const rr = i % 2 ? r * 0.62 : r; const px = x + Math.cos(a) * rr; const py = y + Math.sin(a) * rr * 0.75; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
  g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = Math.max(3, r * 0.05); g.strokeStyle = ink; g.stroke();
}

const gibi = {
  font: 'https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap',
  res: 1280,
  imgs: { violao: '/story5/paineis/violao.webp', tocaaa: '/story5/paineis/tocaaa.webp', clang: '/story5/paineis/clang.webp', bar: '/story5/bar.webp' },
  music: { drone: [], notes: [64, 67, 69, 67, 64, 62, 60, 62, 64, 67, 72, 71, 69, 67, 64, 62], noteType: 'square', every: 0.38, vol: 0.022, bass: true },
  draw(g, w, h, t, _img, X) {
    const I = X.imgs; const ink = '#141414';
    // papel-jornal amarelado com retícula e fibras
    g.fillStyle = '#efe3c2'; g.fillRect(0, 0, w, h);
    g.fillStyle = gibiDots(g); g.fillRect(0, 0, w, h);
    const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
    vg.addColorStop(0, 'rgba(120,90,40,0)'); vg.addColorStop(1, 'rgba(120,90,40,0.35)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);

    const m = Math.min(w, h) * 0.035;
    // cabeçalho da revistinha
    const mh = Math.min(h * 0.09, w * 0.08);
    g.save(); g.translate(m, m + mh * 0.85); g.rotate(-0.03);
    g.font = `${mh}px Bangers, Impact, sans-serif`; g.textBaseline = 'alphabetic';
    g.lineWidth = mh * 0.14; g.strokeStyle = ink; g.fillStyle = '#d2344a'; g.strokeText('TOCA...!', mh * 0.06, mh * 0.06); g.fillText('TOCA...!', mh * 0.06, mh * 0.06);
    g.strokeText('TOCA...!', 0, 0); g.fillStyle = '#f7d23c'; g.fillText('TOCA...!', 0, 0);
    const tw = g.measureText('TOCA...!').width;
    g.font = `${mh * 0.32}px Bangers, Impact, sans-serif`;
    const strip = '#13 · EDIÇÃO EXTRA · CR$ 15,00'; const sw = g.measureText(strip).width;
    g.fillStyle = ink; g.fillRect(tw + mh * 0.25, -mh * 0.55, sw + mh * 0.22, mh * 0.44);
    g.fillStyle = '#efe3c2'; g.fillText(strip, tw + mh * 0.36, -mh * 0.22);
    g.restore();

    // o quadro da página atual entra com impacto
    const page = X.mode === 'pages' ? Math.max(0, Math.min(2, X.page)) : 0;
    const since = t - (X.pageAt || 0);
    if (X.mode === 'pages' && X.lastPage !== page) { X.lastPage = page; X.sfx?.('batida'); }
    const top = m * 2 + mh * 1.1; const avH = h * 0.66 - top; const avW = w - m * 2;
    const asp = h > w ? 1.05 : 16 / 9; // tela em pé: quadro quase quadrado (a pintura é cortada pelos lados)
    let pw = avW; let ph = pw / asp; if (ph > avH) { ph = avH; pw = ph * asp; }
    const px = (w - pw) / 2; const py = top;
    const enter = ease(since / 0.4);
    const shake = (1 - enter) * Math.min(w, h) * 0.012;
    const drawPanel = (k, alpha, sc, rot, offX, offY) => {
      const im = I[GIBI_PANELS[k]] || I.bar;
      g.save(); g.globalAlpha = alpha;
      g.translate(px + pw / 2 + offX, py + ph / 2 + offY); g.rotate(rot); g.scale(sc, sc); g.translate(-pw / 2, -ph / 2);
      g.fillStyle = ink; g.fillRect(pw * 0.012, pw * 0.016, pw, ph); // sombra de tinta
      g.fillStyle = '#fff'; g.fillRect(-pw * 0.008, -pw * 0.008, pw * 1.016, ph + pw * 0.016);
      g.save(); g.beginPath(); g.rect(0, 0, pw, ph); g.clip();
      if (im) cover(g, im, 0, 0, pw, ph, 1 + Math.min(1, since / 14) * 0.07, 0.5, 0.45);
      else { g.fillStyle = '#2aa3c4'; g.fillRect(0, 0, pw, ph); }
      g.fillStyle = gibiDots(g); g.globalAlpha = alpha * 0.5; g.fillRect(0, 0, pw, ph);
      g.restore();
      g.lineWidth = Math.max(4, pw * 0.007); g.strokeStyle = ink; g.strokeRect(0, 0, pw, ph);
      g.restore();
    };
    if (page > 0 && enter < 1) drawPanel(page - 1, 1 - enter, 1 - enter * 0.05, GIBI_ROT[page - 1], -enter * w * 0.06, 0);
    drawPanel(page, Math.min(1, enter * 1.6), 1 + (1 - enter) * 0.12, GIBI_ROT[page], Math.sin(since * 70) * shake, Math.cos(since * 60) * shake);
    if (enter < 1) { g.fillStyle = `rgba(255,255,255,${(1 - enter) * 0.7})`; g.fillRect(0, 0, w, h); }

    // detalhes vivos em cima do quadro
    if (page === 0) {
      for (let i = 0; i < 5; i++) {
        const life = (t * 0.45 + i / 5) % 1;
        g.save(); g.globalAlpha = Math.sin(life * Math.PI);
        g.font = `${pw * 0.04}px Bangers, sans-serif`; g.fillStyle = '#f7d23c'; g.strokeStyle = ink; g.lineWidth = pw * 0.006;
        const nx = px + pw * (0.3 + i * 0.05) + Math.sin(life * 6 + i) * pw * 0.02; const ny = py + ph * (0.55 - life * 0.4);
        g.strokeText(i % 2 ? '♪' : '♫', nx, ny); g.fillText(i % 2 ? '♪' : '♫', nx, ny); g.restore();
      }
    }
    if (page === 1 && since > 0.5) {
      const pop = ease((since - 0.5) / 0.25); const r = pw * 0.11 * pop;
      const tallP = h > w; // o corte do quadro muda onde fica a boca dele
      const bx = px + pw * (tallP ? 0.5 : 0.86); const by = py + ph * (tallP ? 0.1 : 0.2);
      const mouth = tallP ? [0.8, 0.4] : [0.69, 0.33];
      // rabinho do grito apontando pra boca dele
      g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = Math.max(3, r * 0.05);
      g.beginPath(); g.moveTo(bx - r * 0.5, by + r * 0.15); g.lineTo(px + pw * mouth[0], py + ph * mouth[1]); g.lineTo(bx - r * 0.3, by + r * 0.45); g.closePath(); g.fill(); g.stroke();
      burst(g, bx, by, r * 1.15, 14, '#fff', ink);
      g.save(); g.translate(bx, by); g.rotate(-0.08 + Math.sin(t * 9) * 0.02);
      g.font = `${r * 0.5}px Bangers, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#d2344a'; g.strokeStyle = ink; g.lineWidth = r * 0.05; g.strokeText('TOCAAA—', 0, 0); g.fillText('TOCAAA—', 0, 0); g.restore();
    }
    if (page === 2) {
      // mãos roxas tremendo embaixo do quadro
      for (let i = 0; i < 6; i++) {
        const hx = px + pw * (0.08 + i * 0.07); const reach = (Math.sin(t * 5 + i * 1.7) + 1) * 0.5;
        g.fillStyle = '#9a7aba'; g.strokeStyle = ink; g.lineWidth = Math.max(2, pw * 0.004);
        g.beginPath(); g.roundRect(hx, py + ph - pw * 0.01, pw * 0.025, pw * (0.03 + reach * 0.02), pw * 0.01); g.fill(); g.stroke();
      }
    }
    // número da página no canto, como gibi
    g.font = `${Math.min(w, h) * 0.03}px Bangers, sans-serif`; g.fillStyle = ink; g.textAlign = 'right';
    g.fillText(`pág. ${page + 1}`, w - m, m + mh * 0.6); g.textAlign = 'left';
    grain(g, w, h, t, 0.08);
  },
};

// ============================================================================ LIVRO VI — TÁ CHEGANDO?
// tela de título de jogo de corrida 16 bits: pôr do sol com retícula, mar brilhando, estrada com curva,
// coqueiros, guard-rail, outdoor do pastel, placa verde e a perua da família. Na historinha, fotos de filme
// com data carimbada (e o PAI × MÃE de jogo de luta).
const CART = { buf: null, sky: null, key: '' };
const SKY = ['#1d1238', '#3a1a5a', '#6a2a6e', '#b2406f', '#e8685a', '#f6a050', '#ffd27a'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function hexRgb(hx) { const n = parseInt(hx.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function buildSky(LW, hy) {
  const c = document.createElement('canvas'); c.width = LW; c.height = hy;
  const cx = c.getContext('2d'); const d = cx.createImageData(LW, hy);
  const cols = SKY.map(hexRgb);
  for (let y = 0; y < hy; y++) {
    const f = (y / hy) * (cols.length - 1); const i = Math.floor(f); const fr = f - i;
    for (let x = 0; x < LW; x++) {
      const th = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      const col = cols[Math.min(cols.length - 1, fr > th ? i + 1 : i)];
      const o = (y * LW + x) * 4; d.data[o] = col[0]; d.data[o + 1] = col[1]; d.data[o + 2] = col[2]; d.data[o + 3] = 255;
    }
  }
  cx.putImageData(d, 0, 0);
  // estrelas no topo
  for (let i = 0; i < 40; i++) { cx.fillStyle = 'rgba(255,240,220,0.8)'; cx.fillRect(Math.floor(hash(i) * LW), Math.floor(hash(i + 50) * hy * 0.35), 1, 1); }
  return c;
}
const ROADSIDE = [
  // side: -1 esquerda, 1 direita; every: a cada quantas unidades; img; tamanho relativo
  { img: 'coqueiro', side: -1, every: 2.4, off: 0, size: 1.3, dist: 1.5 },
  { img: 'coqueiro', side: 1, every: 3.1, off: 1.2, size: 1.4, dist: 1.7 },
  { img: 'guarda', side: 1, every: 1.2, off: 0.3, size: 0.55, dist: 1.12, wide: true },
  { img: 'outdoor', side: -1, every: 23, off: 9, size: 1.5, dist: 1.9 },
  { img: 'placa', side: 1, every: 17, off: 5, size: 1.1, dist: 1.35 },
  { img: 'marco', side: 1, every: 7, off: 3.5, size: 0.42, dist: 1.2 },
];

const cartucho = {
  font: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap',
  res: 960,
  imgs: {
    perua: '/story6/px/perua.png', coqueiro: '/story6/px/coqueiro.png', guarda: '/story6/px/guarda_corpo.png', outdoor: '/story6/px/outdoor_pastel.png',
    placa: '/story6/px/placa_verde.png', marco: '/story6/px/marco.png', caminhao: '/story6/px/caminhao.png',
    abertura: '/story6/foto/abertura.webp', tio: '/story6/foto/tio.webp', pai: '/story6/px/pai_irritado.png', mae: '/story6/px/mae_preocupada.png',
  },
  music: { drone: [], notes: [69, 72, 76, 74, 72, 69, 67, 64, 69, 72, 76, 79, 77, 76, 74, 72], noteType: 'square', every: 0.2, vol: 0.026, bass: true },
  draw(g, w, h, t, _img, X) {
    const I = X.imgs;
    const LW = 320; const LH = Math.max(120, Math.round((LW * h) / w));
    const hy = Math.round(LH * (h > w ? 0.46 : 0.5));
    const key = `${LW}x${LH}`;
    if (CART.key !== key) { CART.key = key; CART.buf = document.createElement('canvas'); CART.buf.width = LW; CART.buf.height = LH; CART.sky = buildSky(LW, hy); }
    const b = CART.buf.getContext('2d'); b.imageSmoothingEnabled = false;
    const pages = X.mode === 'pages';
    const speed = pages ? 2.2 : 6; // na historinha a estrada anda devagar
    X.dist = (X.dist || 0) + speed * (X.dt || 0.016);
    const z0 = X.dist;
    // céu + sol de faixas
    b.drawImage(CART.sky, 0, 0);
    const sr = LH * 0.2; const sx = LW / 2; const sy = hy - 2;
    const sg = b.createLinearGradient(0, sy - sr, 0, sy); sg.addColorStop(0, '#fff2a0'); sg.addColorStop(1, '#ff6a7a');
    b.fillStyle = sg; b.beginPath(); b.arc(sx, sy, sr, Math.PI, 0); b.fill();
    for (let k = 0; k < 6; k++) { const yy = Math.floor(sy - sr * 0.5 + ((k * 5 + t * 6) % (sr * 0.55))); const th = 1 + Math.floor(k / 2); b.drawImage(CART.sky, 0, yy, LW, th, 0, yy, LW, th); }
    // morros dos lados
    b.fillStyle = '#2a1640';
    b.beginPath(); b.moveTo(0, hy); for (let x = 0; x <= LW * 0.4; x += 4) b.lineTo(x, hy - LH * 0.12 * Math.sin((x / (LW * 0.4)) * Math.PI) - LH * 0.03 * Math.sin(x * 0.2)); b.lineTo(LW * 0.4, hy); b.fill();
    b.beginPath(); b.moveTo(LW * 0.62, hy); for (let x = LW * 0.62; x <= LW; x += 4) b.lineTo(x, hy - LH * 0.09 * Math.sin(((x - LW * 0.62) / (LW * 0.38)) * Math.PI)); b.lineTo(LW, hy); b.fill();
    // mar com o rastro do sol
    b.fillStyle = '#3a5aa0'; b.fillRect(0, hy - 3, LW, 3);
    for (let i = 0; i < 9; i++) { const yy = hy - 3 + (i % 3); const ww = 6 + ((i * 7 + Math.floor(t * 6)) % 9); b.fillStyle = i % 2 ? '#ffd27a' : '#fff2c0'; b.fillRect(sx - ww / 2 + Math.sin(t * 3 + i) * 3, yy, ww, 1); }

    // estrada pseudo-3D com curva que vai e volta
    const curve = Math.sin(t * 0.32) * 0.9 + Math.sin(t * 0.11) * 0.5;
    const rows = LH - hy;
    const centerAt = (p) => LW / 2 + curve * (1 - p) * (1 - p) * LW * 0.35 - curve * LW * 0.04;
    for (let y = hy; y < LH; y++) {
      const p = (y - hy + 1) / rows; // 0 no horizonte, 1 embaixo
      const zz = 1 / p; const stripe = Math.floor((zz * 0.6 + z0) * 2.4) % 2; // mesma escala do mundo dos coqueiros
      const cx = centerAt(p); const rw = LW * 0.04 + p * LW * 0.62;
      b.fillStyle = stripe ? '#3e8a3a' : '#357a33'; b.fillRect(0, y, LW, 1);
      b.fillStyle = stripe ? '#e8e0d0' : '#c8302a'; b.fillRect(cx - rw * 0.56, y, rw * 1.12, 1);
      b.fillStyle = stripe ? '#5a5a66' : '#55555f'; b.fillRect(cx - rw / 2, y, rw, 1);
      if (stripe) { b.fillStyle = '#f2f2e8'; b.fillRect(cx - Math.max(0.5, rw * 0.012), y, Math.max(1, rw * 0.024), 1); }
    }
    // coisas na beira da estrada, de trás pra frente
    const objs = [];
    for (const o of ROADSIDE) {
      for (let k = 0; k < 14; k++) {
        const zw = Math.ceil((z0 - o.off) / o.every) * o.every + o.off + k * o.every; // posição no mundo
        const dz = zw - z0 + 0.6; if (dz <= 0.55 || dz > 16) continue;
        objs.push({ o, dz });
      }
    }
    objs.sort((a, c) => c.dz - a.dz);
    for (const { o, dz } of objs) {
      const im = I[o.img]; if (!im) continue;
      const p = Math.min(1.4, 0.6 / dz); const y = hy + p * rows; if (y > LH + 40) continue;
      const rw = LW * 0.04 + p * LW * 0.62; const cx = centerAt(Math.min(1, p));
      const size = o.size * rw * 0.42; const x = cx + o.side * rw * 0.5 * o.dist;
      const ww = o.wide ? size * 2 : size; const hh = o.wide ? size * 0.5 : size;
      b.drawImage(im, x - ww / 2, y - hh, ww, hh);
    }
    // a perua da família (balança com a estrada e inclina na curva)
    if (I.perua) {
      const pw = LW * 0.3; const bob = Math.sin(t * 18) > 0.6 ? 1 : 0;
      const pxx = LW / 2 - pw / 2 - curve * LW * 0.03; const pyy = LH - pw * 0.92 + bob;
      b.save(); b.translate(pxx + pw / 2, pyy + pw); b.rotate(-curve * 0.04); b.drawImage(I.perua, -pw / 2, -pw, pw, pw); b.restore();
      // fumacinha do escapamento
      for (let i = 0; i < 4; i++) { const life = (t * 1.8 + i / 4) % 1; b.fillStyle = `rgba(220,220,230,${0.55 * (1 - life)})`; const s2 = 2 + life * 5; b.fillRect(pxx + pw * 0.3 - life * 10, pyy + pw * 0.82 + life * 4, s2, s2); }
    }
    // joga o buffer pequeno na tela, em pixel grosso
    g.imageSmoothingEnabled = false; g.drawImage(CART.buf, 0, 0, w, h); g.imageSmoothingEnabled = true;

    // ---- historinha: fotos de filme com data carimbada / PAI × MÃE
    if (pages) {
      const page = Math.max(0, Math.min(2, X.page));
      const since = t - (X.pageAt || 0);
      if (X.lastPage !== page) { X.lastPage = page; X.sfx?.(page === 1 ? 'vs' : 'clique'); }
      g.fillStyle = 'rgba(20,10,34,0.5)'; g.fillRect(0, 0, w, h);
      const drop = ease(since / 0.55);
      const cw = Math.min(w * 0.62, h * 0.6 * (4 / 3)); const ch = cw * 0.75;
      const cx = w / 2; const cy = h * 0.06 + ch / 2 + cw * 0.04 - (1 - drop) * h * 0.7;
      const rot = [-0.035, 0, 0.03][page] * drop + (1 - drop) * 0.25;
      if (page === 1) {
        // PAI × MÃE, tela de luta
        const sz = Math.min(w * 0.3, h * 0.36); const gap = sz * 0.35;
        const slide = ease(since / 0.45);
        const cy = h * 0.07 + sz / 2; // fica em cima, longe da caixa de texto
        const box = (im, x, label, col) => {
          g.fillStyle = '#0a0614'; g.fillRect(x - 6, cy - sz / 2 - 6, sz + 12, sz + 12);
          g.fillStyle = col; g.fillRect(x - 3, cy - sz / 2 - 3, sz + 6, sz + 6);
          if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, x, cy - sz / 2 + (1 - drop) * h * 0.7, sz, sz); g.imageSmoothingEnabled = true; }
          g.font = `${sz * 0.11}px "Press Start 2P", monospace`; g.textAlign = 'center'; g.fillStyle = '#0a0614'; g.fillText(label, x + sz / 2 + 3, cy + sz / 2 + sz * 0.17 + 3); g.fillStyle = col; g.fillText(label, x + sz / 2, cy + sz / 2 + sz * 0.17); g.textAlign = 'left';
        };
        box(I.pai, w / 2 - gap / 2 - sz - (1 - slide) * w * 0.6, 'PAI', '#ffd27a');
        box(I.mae, w / 2 + gap / 2 + (1 - slide) * w * 0.6, 'MÃE', '#ff8ac8');
        if (since > 0.4) {
          const vs = ease((since - 0.4) / 0.2); const s = sz * 0.42 * (1.6 - vs * 0.6);
          g.save(); g.translate(w / 2, cy); g.rotate(Math.sin(t * 12) * 0.04);
          g.font = `${s}px "Press Start 2P", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillStyle = '#2b1b4a'; g.fillText('VS', 5, 5);
          const vgd = g.createLinearGradient(0, -s / 2, 0, s / 2); vgd.addColorStop(0, '#fff2a0'); vgd.addColorStop(0.5, '#ff9a3a'); vgd.addColorStop(1, '#e8303a');
          g.fillStyle = vgd; g.fillText('VS', 0, 0); g.restore();
        }
      } else {
        const im = page === 0 ? I.abertura : I.tio;
        g.save(); g.translate(cx, cy); g.rotate(rot);
        g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(-cw / 2 + cw * 0.02, -ch / 2 + cw * 0.03, cw * 1.06, ch + cw * 0.12);
        g.fillStyle = '#f6f1e4'; g.fillRect(-cw / 2 - cw * 0.03, -ch / 2 - cw * 0.03, cw * 1.06, ch + cw * 0.12);
        if (im) { g.save(); g.beginPath(); g.rect(-cw / 2, -ch / 2, cw, ch); g.clip(); cover(g, im, -cw / 2, -ch / 2, cw, ch, 1 + Math.min(1, since / 12) * 0.06); g.restore(); }
        // a foto "revelando" nos primeiros segundos
        const dev = Math.max(0, 1 - since / 1.6);
        if (dev > 0) { g.fillStyle = `rgba(250,245,230,${dev * 0.9})`; g.fillRect(-cw / 2, -ch / 2, cw, ch); }
        // data carimbada laranja, igual câmera de filme
        g.font = `${cw * 0.045}px VT323, monospace`; g.textAlign = 'right'; g.shadowColor = '#ff7a20'; g.shadowBlur = cw * 0.012;
        g.fillStyle = '#ffa040'; g.fillText(page === 0 ? "30 12 '94  04:02" : "30 12 '94  16:47", cw / 2 - cw * 0.03, ch / 2 - cw * 0.03);
        g.shadowBlur = 0; g.textAlign = 'left';
        g.restore();
      }
      if (since < 0.12) { g.fillStyle = `rgba(255,255,255,${0.8 * (1 - since / 0.12)})`; g.fillRect(0, 0, w, h); } // flash da câmera
    }
    // linhas de TV de tubo
    g.fillStyle = 'rgba(0,0,0,0.16)';
    const step = Math.max(2, Math.round(h / LH));
    for (let y = 0; y < h; y += step * 2) g.fillRect(0, y, w, step);
  },
};

export const TITLE_THEMES = { noir, gibi, cartucho };
