"""Gera client/public/story2/negativo_torre_02.png — o enigma em 2 camadas do Livro II.

Camada 1 (imagem): um negativo de filme quase preto. Texto pintado a ~5% de brilho: invisível
a olho nu, legível quando a pessoa sobe brilho/contraste/níveis em qualquer editor.
Camada 2 (bytes): o "verso do negativo" em texto puro ASCII, num chunk tEXt LOGO DEPOIS do IHDR
(aparece nas primeiras linhas quando o .png é aberto como texto) e repetido depois do IEND.

Resposta: ([A] - [B]) - ([C] * 64) = (1634 - 47) - (7 * 64) = 1139
  [A] 1634 — 1º volume de Lo cunto de li cunti (Basile), Nápoles, póstumo. "Sole, Luna e Talia".
  [B] 0x2F = 47 — placa na coleira do dragão ("ele conta em dezesseis, você conta nos dedos").
  [C] 7 — madrinhas do batizado em Perrault 1697 ("il s'en trouva sept").
  64 — casas de um tabuleiro de xadrez.

Uso: python tools/make_negativo_02.py
"""
import os
from PIL import Image, ImageDraw, ImageFont
from PIL.PngImagePlugin import PngInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'client', 'public', 'story2', 'negativo_torre_02.png')
FONTS = r'C:\Windows\Fonts'

W, H = 1280, 720
BG = (4, 3, 6)
FILM = (8, 7, 10)       # faixas e furinhos do rolo: só aparecem com brilho alto
INK = (11, 10, 14)      # texto escondido: ~4% de brilho, some no preto
INK_DIM = (9, 8, 11)


def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


img = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(img)

# Rolo de filme: faixas em cima/embaixo com furinhos e numeração de quadro
band = 62
d.rectangle([0, 0, W, band], fill=(2, 2, 3))
d.rectangle([0, H - band, W, H], fill=(2, 2, 3))
for x in range(26, W, 64):
    d.rounded_rectangle([x, 16, x + 30, 46], radius=6, fill=FILM)
    if 230 < x < W - 200:  # embaixo, as pontas ficam livres pra numeração do quadro
        d.rounded_rectangle([x, H - 46, x + 30, H - 16], radius=6, fill=FILM)
mono = font('consola.ttf', 20)
d.text((W - 160, H - band + 18), '02  >>', font=mono, fill=FILM)
d.text((40, H - band + 18), 'KODAK  5063', font=mono, fill=FILM)
d.rectangle([60, band + 30, W - 60, H - band - 30], outline=(7, 6, 9), width=2)

# Camada 1 — a charada do [A]
head = font('consolab.ttf', 30)
serif_i = font('georgiai.ttf', 38)
serif = font('georgia.ttf', 34)
small = font('consolai.ttf', 22)

y = band + 64
d.text((110, y), 'NEGATIVO 02', font=head, fill=INK)
y += 78
lines = [
    (serif_i, 'não foi fuso. foi uma farpa de linho, debaixo da unha.'),
    (serif, 'Sole, Luna e Talia.'),
    (serif_i, 'quem contou a história morreu antes de vê-la impressa.'),
    (serif_i, 'o ano em que ela acordou no papel é a primeira peça.'),
]
for f, t in lines:
    d.text((110, y), t, font=f, fill=INK)
    y += 70
d.text((110, H - band - 92), 'isto é só o que a luz alcança. o resto foi escrito, não fotografado.', font=small, fill=INK_DIM)

# Camada 2 — o verso do negativo (ASCII puro: abre igual em qualquer editor de texto)
VERSE = '\r\n'.join([
    '',
    '',
    '  ------------------------------------------------',
    '   verso do negativo 02',
    '  ------------------------------------------------',
    '',
    '   do ano em que Talia acordou no papel,',
    '   tire o que o dragao carrega no pescoco.',
    '   ele conta em dezesseis. voce conta nos dedos.',
    '',
    '   do que sobrar, tire as madrinhas de Paris,',
    '   cada uma pesando um tabuleiro inteiro.',
    '',
    '   o que restar fecha o livro.',
    '',
    '  ------------------------------------------------',
    '',
    '',
])
assert VERSE.isascii()

info = PngInfo()
info.add_text('Comment', VERSE)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
img.save(OUT, pnginfo=info, optimize=True)

with open(OUT, 'ab') as fh:
    fh.write(VERSE.encode('ascii'))

raw = open(OUT, 'rb').read()
print('ok', OUT, len(raw), 'bytes; verso no byte', raw.find(b'verso do negativo'), 'e no fim:', raw.rfind(b'verso do negativo'))
