# Gera os arquivos dos enigmas da tela preta (server/src/riddlesData.js) em client/public/riddles/.
# Só Python puro + Pillow. Rodar: python -I tools/make_riddles.py
# NÃO escrever a resposta no nome do arquivo. As respostas moram só no servidor.
import math
import os
import random
import struct
import wave

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(__file__), '..', 'client', 'public', 'riddles')
os.makedirs(OUT, exist_ok=True)
SR = 22050
FONT_BOLD = 'C:/Windows/Fonts/arialbd.ttf'


def write_wav(path, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    k = 0.89 / peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s * k)) * 32767)) for s in samples))
    print('ok', os.path.basename(path), f'{len(samples) / SR:.1f}s')


def silence(sec):
    return [0.0] * int(SR * sec)


def hiss(n, amp, seed):
    rnd = random.Random(seed)
    out, last = [], 0.0
    for _ in range(n):
        last = last * 0.92 + (rnd.random() * 2 - 1) * 0.08
        out.append(last * amp)
    return out


# ---------------------------------------------------------------- r05: ligação (tons de telefone, digitação de celular antigo)
DTMF = {
    '1': (697, 1209), '2': (697, 1336), '3': (697, 1477),
    '4': (770, 1209), '5': (770, 1336), '6': (770, 1477),
    '7': (852, 1209), '8': (852, 1336), '9': (852, 1477),
    '*': (941, 1209), '0': (941, 1336), '#': (941, 1477),
}
MULTITAP = {
    'a': '2', 'b': '22', 'c': '222', 'd': '3', 'e': '33', 'f': '333', 'g': '4', 'h': '44', 'i': '444',
    'j': '5', 'k': '55', 'l': '555', 'm': '6', 'n': '66', 'o': '666', 'p': '7', 'q': '77', 'r': '777', 's': '7777',
    't': '8', 'u': '88', 'v': '888', 'w': '9', 'x': '99', 'y': '999', 'z': '9999', ' ': '0',
}


def tone(freqs, sec, amp=0.4):
    n = int(SR * sec)
    out = []
    for i in range(n):
        env = min(1, i / 120, (n - i) / 120)
        out.append(sum(math.sin(2 * math.pi * f * i / SR) for f in freqs) * amp * env / len(freqs))
    return out


def make_ligacao(text):
    s = []
    s += hiss(int(SR * 0.4), 0.02, 1)
    s += [x * 0.5 for x in tone((350, 440), 1.6, 0.3)]  # sinal de linha
    s += silence(0.5)
    for ch in text:
        presses = MULTITAP[ch]
        for k, key in enumerate(presses):
            s += tone(DTMF[key], 0.11)
            s += silence(0.11 if k < len(presses) - 1 else 0.55)
    s += silence(0.4)
    s += hiss(int(SR * 0.8), 0.03, 2)
    # chiado de linha baixinho por baixo de tudo
    h = hiss(len(s), 0.015, 3)
    return [a + b for a, b in zip(s, h)]


# ---------------------------------------------------------------- r07: batidas na parede (código dos presos, grade 5×5, sem K)
GRID = ['abcde', 'fghij', 'lmnop', 'qrstu', 'vwxyz']


def tap_of(ch):
    ch = 'c' if ch == 'k' else ch
    for r, row in enumerate(GRID):
        if ch in row:
            return r + 1, row.index(ch) + 1
    raise ValueError(ch)


def knock(seed):
    rnd = random.Random(seed)
    n = int(SR * 0.16)
    out, last = [], 0.0
    for i in range(n):
        env = math.exp(-i / (SR * 0.018))
        last = last * 0.6 + (rnd.random() * 2 - 1) * 0.4
        thump = math.sin(2 * math.pi * (95 - i * 0.004) * i / SR)
        out.append((last * 0.5 + thump) * env * (0.85 + rnd.random() * 0.15))
    return out


def make_parede(word):
    s = hiss(int(SR * 0.8), 0.01, 7)
    seed = 0
    for ch in word:
        r, c = tap_of(ch)
        for group, count in enumerate((r, c)):
            for k in range(count):
                seed += 1
                s += knock(seed)
                s += silence(0.13)
            s += silence(0.42 if group == 0 else 1.15)
    s += silence(0.6)
    h = hiss(len(s), 0.008, 9)
    return [a + b for a, b in zip(s, h)]


# ---------------------------------------------------------------- r09: chiado (as palavras aparecem no espectrograma)
def make_chiado(text, sec=9.0):
    W, H = 420, 64
    img = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(img)
    font = ImageFont.truetype(FONT_BOLD, 40)
    bb = d.textbbox((0, 0), text, font=font)
    d.text(((W - (bb[2] - bb[0])) // 2 - bb[0], (H - (bb[3] - bb[1])) // 2 - bb[1]), text, fill=255, font=font)
    px = img.load()
    fmin, fmax = 1800.0, 7600.0
    freqs = [fmin + (H - 1 - y) * (fmax - fmin) / (H - 1) for y in range(H)]
    n = int(SR * sec)
    per = n / W
    out = [0.0] * n
    phase = [0.0] * H
    for x in range(W):
        a = int(x * per)
        b = int((x + 1) * per)
        rows = [y for y in range(H) if px[x, y] > 100]
        for y in rows:
            f = freqs[y]
            w = 2 * math.pi * f / SR
            ph = phase[y]
            for i in range(a, b):
                out[i] += math.sin(ph + w * (i - a)) * 0.06
            phase[y] = ph + w * (b - a)
    # chiado de rádio por cima (mais forte nos graves, pra soar só como barulho)
    h1 = hiss(n, 0.5, 11)
    rnd = random.Random(12)
    for i in range(n):
        out[i] += h1[i] + (rnd.random() * 2 - 1) * 0.05
    return out


# ---------------------------------------------------------------- r10: olho mágico (estereograma de pontos aleatórios)
def make_estereograma(text, W=960, H=380):
    # SIRDS clássico (Thimbleby, Inglis & Witten, 1994): pontos aleatórios ligados aos pares; sem rastro do texto
    dm = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(dm)
    font = ImageFont.truetype(FONT_BOLD, 130)
    bb = d.textbbox((0, 0), text, font=font)
    d.text(((W - (bb[2] - bb[0])) // 2 - bb[0], (H - (bb[3] - bb[1])) // 2 - bb[1]), text, fill=255, font=font)
    dpx = dm.load()
    E = 180  # separação dos olhos em pixels (2,5 pol a 72 dpi)
    mu = 1 / 3
    out = Image.new('RGB', (W, H))
    op = out.load()
    rnd = random.Random(21)
    palette = [(rnd.randint(40, 120), rnd.randint(8, 30), rnd.randint(10, 34)) for _ in range(16)] + [(150, 140, 128)] * 2
    for y in range(H):
        same = list(range(W))
        for x in range(W):
            z = 1.0 if dpx[x, y] > 127 else 0.0
            sep = int(round((1 - mu * z) * E / (2 - mu * z)))
            left = x - (sep + (sep & y & 1)) // 2
            right = left + sep
            if 0 <= left and right < W:
                k = same[left]
                while k != left and k != right:
                    if k < right:
                        left = k
                    else:
                        left, right = right, k
                    k = same[left]
                same[left] = right
        row = [None] * W
        for x in range(W - 1, -1, -1):
            row[x] = palette[rnd.randrange(len(palette))] if same[x] == x else row[same[x]]
            op[x, y] = row[x]
    return out


# ---------------------------------------------------------------- r11: estrelas pela fresta (braile)
BRAILLE = {
    'a': '1', 'b': '12', 'c': '14', 'd': '145', 'e': '15', 'f': '124', 'g': '1245', 'h': '125', 'i': '24', 'j': '245',
    'k': '13', 'l': '123', 'm': '134', 'n': '1345', 'o': '135', 'p': '1234', 'q': '12345', 'r': '1235', 's': '234',
    't': '2345', 'u': '136', 'v': '1236', 'w': '2456', 'x': '1346', 'y': '13456', 'z': '1356',
}
DOT_POS = {'1': (0, 0), '2': (0, 1), '3': (0, 2), '4': (1, 0), '5': (1, 1), '6': (1, 2)}


def make_fresta(text, W=900, H=260):
    img = Image.new('RGB', (W, H), (0, 0, 0))
    glow = Image.new('L', (W, H), 0)
    g = ImageDraw.Draw(glow)
    rnd = random.Random(31)
    step = 15  # distância entre pontos da mesma cela
    cell = step * 2 + 22
    total = len(text) * cell
    x0 = (W - total) // 2 + 10
    y0 = H // 2 - step
    for i, ch in enumerate(text):
        if ch == ' ':
            continue
        for dot in BRAILLE[ch]:
            cx, cy = DOT_POS[dot]
            x = x0 + i * cell + cx * step + rnd.uniform(-0.8, 0.8)
            y = y0 + cy * step + rnd.uniform(-0.8, 0.8)
            r = rnd.uniform(1.6, 2.8)
            g.ellipse((x - r, y - r, x + r, y + r), fill=int(rnd.uniform(170, 255)))
    # umas poucas estrelas de verdade, bem mais fracas, longe das letras
    for _ in range(26):
        x = rnd.uniform(0, W)
        y = rnd.choice([rnd.uniform(0, y0 - 30), rnd.uniform(y0 + step * 2 + 30, H)])
        r = rnd.uniform(0.6, 1.2)
        g.ellipse((x - r, y - r, x + r, y + r), fill=int(rnd.uniform(40, 90)))
    blur = glow.filter(ImageFilter.GaussianBlur(2.2))
    sharp = glow
    base = Image.merge('RGB', (blur, blur, blur))
    star = Image.merge('RGB', (sharp, sharp, sharp))
    img = Image.blend(base, star, 0.65)
    return img.point(lambda v: min(255, int(v * 1.25)))


# ================================================================ SANTUÁRIO (placas das estátuas)
OUT_S = os.path.join(os.path.dirname(__file__), '..', 'client', 'public', 'santuario', 'enigmas')
os.makedirs(OUT_S, exist_ok=True)


# ---------------------------------------------------------------- estátua V: duas fotos de chuvisco (criptografia visual)
# cada pixel do segredo vira um bloquinho 2×2 com 2 pretos. Branco: as duas fotos têm o mesmo bloquinho.
# Preto: bloquinhos opostos. Uma por cima da outra (escurecer/multiplicar), o texto aparece. Sozinhas, são só chuvisco.
def make_cripto(text, W=380, H=96):
    sec = Image.new('L', (W, H), 255)
    d = ImageDraw.Draw(sec)
    font = ImageFont.truetype(FONT_BOLD, 46)
    bb = d.textbbox((0, 0), text, font=font)
    d.text(((W - (bb[2] - bb[0])) // 2 - bb[0], (H - (bb[3] - bb[1])) // 2 - bb[1]), text, fill=0, font=font)
    sp = sec.load()
    a = Image.new('L', (W * 2, H * 2), 255)
    b = Image.new('L', (W * 2, H * 2), 255)
    ap, bp = a.load(), b.load()
    rnd = random.Random(51)
    pats = [((0, 0), (1, 1)), ((1, 0), (0, 1)), ((0, 0), (1, 0)), ((0, 1), (1, 1)), ((0, 0), (0, 1)), ((1, 0), (1, 1))]
    cells = [(0, 0), (1, 0), (0, 1), (1, 1)]
    for y in range(H):
        for x in range(W):
            pa = rnd.choice(pats)
            comp = tuple(c for c in cells if c not in pa)
            pb = pa if sp[x, y] > 127 else comp
            for (cx, cy) in pa:
                ap[x * 2 + cx, y * 2 + cy] = 0
            for (cx, cy) in pb:
                bp[x * 2 + cx, y * 2 + cy] = 0
    return a, b


# ---------------------------------------------------------------- estátua VI: cartão perfurado (código Hollerith, 80 colunas)
HOLLERITH = {}
for i, ch in enumerate('ABCDEFGHI'):
    HOLLERITH[ch] = ('12', str(i + 1))
for i, ch in enumerate('JKLMNOPQR'):
    HOLLERITH[ch] = ('11', str(i + 1))
for i, ch in enumerate('STUVWXYZ'):
    HOLLERITH[ch] = ('0', str(i + 2))
for i in range(10):
    HOLLERITH[str(i)] = (str(i),)


def make_cartao(text, start_col=4):
    S = 3  # escala
    W, H = 738 * S // 3, 330 * S // 3  # proporção do cartão de verdade (7 3/8 × 3 1/4 pol)
    img = Image.new('RGB', (W, H), (0, 0, 0))
    d = ImageDraw.Draw(img)
    # cartão creme com o canto cortado
    d.polygon([(18, 0), (W, 0), (W, H), (0, H), (0, 18)], fill=(236, 226, 196))
    rows = ['12', '11'] + [str(i) for i in range(10)]
    top = 26
    rh = (H - top - 10) / 12
    cw = (W - 30) / 80
    fnt = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 9)
    for ri, r in enumerate(rows):
        if ri < 2:
            continue
        for c in range(80):
            x = 15 + c * cw + cw / 2
            y = top + ri * rh + rh / 2
            d.text((x - 2.5, y - 5), r, fill=(150, 130, 100), font=fnt)
    for c in range(80):
        if c % 10 == 9:
            d.text((15 + c * cw - 2, H - 12), str(c + 1), fill=(150, 130, 100), font=fnt)
    for k, ch in enumerate(text.upper()):
        if ch == ' ':
            continue
        c = start_col + k
        for r in HOLLERITH[ch]:
            ri = rows.index(r)
            x = 15 + c * cw + cw / 2
            y = top + ri * rh + rh / 2
            d.rectangle((x - cw * 0.3, y - rh * 0.33, x + cw * 0.3, y + rh * 0.33), fill=(6, 6, 6))
    # manchas de tempo
    rnd = random.Random(61)
    for _ in range(14):
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(8, 40)
        d.ellipse((x - r, y - r, x + r, y + r), fill=None, outline=(222, 208, 170))
    return img


def make_papel_telefone(number_text='(11) 90000-1309', W=720, H=480):
    rnd = random.Random(1309)
    # Fundo escuro de escrivaninha de madeira gasta sob luz baixa
    bg = Image.new('RGB', (W, H), (14, 13, 12))
    bg_px = bg.load()
    for y in range(H):
        streak = int(3 * math.sin(y * 0.09) + 2 * math.sin(y * 0.023))
        for x in range(W):
            dx = (x - W * 0.5) / (W * 0.65)
            dy = (y - H * 0.48) / (H * 0.65)
            vig = max(0.35, 1.0 - 0.52 * (dx * dx + dy * dy))
            n = rnd.randint(-3, 3)
            r = int(max(6, min(36, (25 + streak + n) * vig)))
            g = int(max(5, min(32, (21 + streak + n) * vig)))
            b = int(max(5, min(28, (18 + streak + n) * vig)))
            bg_px[x, y] = (r, g, b)

    # Máscara irregular de pedaço de papel arrancado de caderno
    pw, ph = 500, 275
    ox, oy = (W - pw) // 2, (H - ph) // 2
    pts = []
    # Topo rasgado
    for i in range(41):
        t = i / 40
        x = ox + int(t * pw)
        jag = int(7 * math.sin(t * 29) + 4 * math.cos(t * 53) + rnd.randint(-3, 3))
        pts.append((x, oy + 10 + jag))
    # Direita
    for i in range(1, 22):
        t = i / 22
        y = oy + 10 + int(t * (ph - 20))
        pts.append((ox + pw - 6 + rnd.randint(-2, 2), y))
    # Base rasgada na diagonal leve
    for i in range(41):
        t = 1.0 - i / 40
        x = ox + int(t * pw)
        jag = int(6 * math.sin(t * 23 + 1.4) + 3 * math.cos(t * 47) + rnd.randint(-3, 3))
        pts.append((x, oy + ph - 12 + jag - int((1.0 - t) * 8)))
    # Esquerda (borda reta com furos de espiral rasgados)
    for i in range(1, 22):
        t = 1.0 - i / 22
        y = oy + 10 + int(t * (ph - 20))
        notch = 8 if (i % 4 == 2) else 0
        pts.append((ox + 8 + notch + rnd.randint(-1, 2), y))

    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)

    # Sombra projetada na mesa
    shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).polygon([(x + 9, y + 13) for (x, y) in pts], fill=(0, 0, 0, 175))
    shadow = shadow.filter(ImageFilter.GaussianBlur(12))
    canvas = bg.convert('RGBA')
    canvas = Image.alpha_composite(canvas, shadow)

    # Textura do papel amarelado + dobras de bolso
    paper = Image.new('RGB', (W, H), (229, 221, 202))
    p_px = paper.load()
    for y in range(oy - 10, oy + ph + 15):
        for x in range(ox - 10, ox + pw + 15):
            if 0 <= x < W and 0 <= y < H:
                # Vinco diagonal e vinco vertical de papel dobrado na carteira
                d1 = abs((x - W * 0.49) * 0.96 + (y - H * 0.5) * 0.22)
                d2 = abs((x - W * 0.5) * 0.14 - (y - H * 0.51) * 0.98)
                crease = 0
                if d1 < 7:
                    crease += int((7 - d1) * (2.6 if (x < W * 0.49) else -2.2))
                if d2 < 6:
                    crease += int((6 - d2) * (2.1 if (y < H * 0.51) else -1.8))
                # Escurecimento nas bordas e leve sujeira de tempo
                edx = (x - W * 0.5) / (pw * 0.55)
                edy = (y - H * 0.5) / (ph * 0.55)
                age = int(-14 * (edx * edx + edy * edy))
                grain = rnd.randint(-5, 5)
                p_px[x, y] = (
                    max(170, min(244, 232 + crease + age + grain)),
                    max(162, min(236, 223 + crease + age + grain)),
                    max(142, min(216, 200 + crease + age + grain)),
                )

    pd = ImageDraw.Draw(paper)
    # Pautas horizontais desbotadas de caderno + margem rosada
    for ly in range(oy + 38, oy + ph - 22, 34):
        pd.line([(ox + 4, ly), (ox + pw - 4, ly + 2)], fill=(184, 194, 198), width=1)
    pd.line([(ox + 54, oy), (ox + 52, oy + ph)], fill=(208, 174, 168), width=1)

    # Escrita à caneta esferográfica azul-escura gasta, caractere por caractere com leve tremor humano
    font_path = 'C:/Windows/Fonts/Inkfree.ttf'
    if not os.path.exists(font_path):
        font_path = FONT_BOLD
    ink_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    cursor_x = ox + 64
    base_y = oy + 110
    for idx, ch in enumerate(number_text):
        fsize = 45 + rnd.randint(-2, 2)
        fnt = ImageFont.truetype(font_path, fsize)
        glyph = Image.new('RGBA', (90, 100), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glyph)
        alpha = rnd.randint(215, 248)
        ink_col = (22, 34, 86, alpha)
        gd.text((14, 12), ch, font=fnt, fill=ink_col)
        # Segunda passada mínima para espessura de esferográfica
        gd.text((15, 12), ch, font=fnt, fill=(18, 28, 76, alpha // 2))
        rot = glyph.rotate(rnd.uniform(-3.2, 3.2), resample=Image.BICUBIC, expand=False)
        jy = rnd.randint(-3, 4) + int(idx * 0.25)
        ink_layer.alpha_composite(rot, (cursor_x - 10, base_y + jy - 12))
        bb = gd.textbbox((0, 0), ch, font=fnt)
        adv = max(14, (bb[2] - bb[0])) + (10 if ch == ' ' else 2)
        cursor_x += adv

    # Falhas microscópicas de esfera da caneta no papel
    ipx = ink_layer.load()
    for y in range(oy + 80, oy + 200):
        for x in range(ox + 60, ox + pw - 20):
            r, g, b, a = ipx[x, y]
            if a > 0 and rnd.random() < 0.11:
                ipx[x, y] = (r, g, b, int(a * 0.55))

    paper_rgba = paper.convert('RGBA')
    paper_rgba = Image.alpha_composite(paper_rgba, ink_layer)

    # Recorta pelo contorno rasgado e gira levemente sobre a mesa
    cut = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    cut.paste(paper_rgba, (0, 0), mask)
    final = Image.alpha_composite(canvas, cut).rotate(-1.8, resample=Image.BICUBIC, expand=False, fillcolor=(12, 11, 10, 255))
    return final.convert('RGB')


def make_santuario():
    a, b = make_cripto('A LUZ ACESA')
    a.save(os.path.join(OUT_S, 'v_foto1.png'), optimize=True)
    b.save(os.path.join(OUT_S, 'v_foto2.png'), optimize=True)
    print('ok v_foto1.png v_foto2.png')
    card = make_cartao('PRA VOCE')
    card.save(os.path.join(OUT_S, 'vi_cartao.png'), optimize=True)
    card.save(os.path.join(OUT_S, 'cartao_ibm_80colunas.png'), optimize=True)
    print('ok cartao_ibm_80colunas.png')


if __name__ == '__main__':
    s05 = make_ligacao('minha voz')
    write_wav(os.path.join(OUT, 'r05.wav'), s05)
    write_wav(os.path.join(OUT, 'dtmf_sms_tijolao.wav'), s05)
    s07 = make_parede('trancado')
    write_wav(os.path.join(OUT, 'r07.wav'), s07)
    write_wav(os.path.join(OUT, 'batidas_grade_5x5.wav'), s07)
    s09 = make_chiado('eu lembro de tudo')
    write_wav(os.path.join(OUT, 'r09.wav'), s09)
    write_wav(os.path.join(OUT, 'olhe_o_espectro.wav'), s09)
    im10 = make_estereograma('ERA MINHA')
    im10.save(os.path.join(OUT, 'r10.png'), optimize=True)
    im10.save(os.path.join(OUT, 'olho_magico.png'), optimize=True)
    print('ok olho_magico.png')
    im11 = make_fresta('voce abriu')
    im11.save(os.path.join(OUT, 'r11.png'), optimize=True)
    im11.save(os.path.join(OUT, 'tato_no_escuro.png'), optimize=True)
    print('ok tato_no_escuro.png')
    im_tel = make_papel_telefone('(11) 90000-1309')
    im_tel.save(os.path.join(OUT, 'papel_telefone.png'), optimize=True)
    print('ok papel_telefone.png')
    make_santuario()
