# Livros e ponteiros — visual novo (lista pro GPT)

> ✅ **ENTREGUE E NO JOGO (01/12/2026):** 30 artes de livros + 12 ponteiros (normal e hover).
>
> **Livros:**
> - `book_N_closed/open.png` substituíram os antigos: mapa, mochila e bandeja da estante.
> - `book_N_cover.webp` é a capa do livro que flutua e abre (`.bk2.has-cover`).
> - `book_N_spread.webp` é o fundo do leitor do enigma (`.book-open-spread.has-spread`). O texto vai nas áreas indicadas pelo GPT, só em telas de 681px ou mais; no celular fica o leitor antigo.
> - `book_N_spine.png` é o livro em pé nos nichos da estante final.
>
> **Ponteiros:**
> - Reduzidos pra 44×44 (os de 64 ficam em `cursors/_64/`), com a ponta em 0,0.
> - Os contos III a VI agora têm ponteiro (`story-mode-3sg/4ap/5t/6tc`).
> - O `_hover` aparece em cima de botão.
>
> **Cores:** `BOOK_SKINS` segue as capas novas.

## Por que refazer
- Os 6 livros de hoje (`client/public/cave/book_N_closed/open.png`) são da época dos contos antigos:
  - o III tem arranhão de garra;
  - o IV tem o timão do Titanic coberto de gelo;
  - o V tem marca de garra;
  - o VI tem números binários.
- Os contos III a VI foram refeitos e os livros não combinam mais com nada.
- Os ponteiros dos contos III a VI nem aparecem: os contos novos usam outra classe no `<body>`.

## A ideia: cada livro é um OBJETO da história, não um livro genérico de couro
| Livro | Vira | Cor principal |
|---|---|---|
| I — Fronteira da Burocracia | Livro-ponto do Ministério: capa de lona verde-cinza militar, cantos de metal, carimbo vermelho, arame farpado, plaquinha "POSTO 04" | verde-oliva + vermelho carimbo |
| II — A Princesa de Plástico | Livro de conto de fadas feito de PAPELÃO: rosa, colado com fita crepe, tiara de plástico, purpurina, castelinho recortado | rosa + dourado de purpurina |
| III — Hotel Serra Gelada | Livro de hóspedes de hotel de 1958: couro verde-escuro com friso dourado, geada nos cantos, chave de latão pendurada com etiqueta em branco | verde-garrafa + latão + branco-neve |
| IV — O Aposentado | Livro de couro preto de matador: moeda de ouro cravada na capa, furo de bala, fita de cetim vermelha | preto + ouro |
| V — TOCA...! | Não é livro, é um GIBI de banca dos anos 80: capa em CMYK com retícula, mão roxa de zumbi segurando um microfone, título "TOCA...!" | ciano, amarelo, magenta, papel-jornal |
| VI — Tá Chegando? | Guia rodoviário de 1994, de espiral: capa bege com estrada, coqueiro, sol se pondo e a perua bege; adesivos de viagem | bege + laranja do pôr do sol + azul do mar |

**Regra de ouro:** NENHUMA imagem pode mostrar o número da resposta do enigma (101, 237, 1139, 1680, 1912, 1945) nem dica dele. Etiqueta, placa e marco ficam em branco ou com "?".

---

## Imagens pedidas (por livro)

O que pedir, em ordem de prioridade:

| # | Arquivo | Tamanho | Onde aparece |
|---|---|---|---|
| A | `client/public/cave/book_N_closed.png` | 512×512, fundo transparente | mapa da caverna (portal), mochila, estante final, emblema do livro flutuando |
| B | `client/public/cave/book_N_open.png` | 512×384, fundo transparente | mochila, quando você abre o livro |
| C | `client/public/cave/book_N_cover.webp` | 600×800, capa reta de frente, sem fundo | o livro que flutua no escuro e abre girando a capa, na entrada do conto |
| D | `client/public/cave/book_N_spread.webp` | 1600×1000, livro aberto visto de cima, páginas vazias | tela do "enigma da última página" (o texto do jogo vai por cima) |
| E | `client/public/cave/book_N_spine.png` | 128×512, fundo transparente, a lombada em pé | estante final (os livros ficam em pé nos nichos) — opcional |

Eu reduzo pro tamanho certo no jogo (pixel art com reescala sem borrar).

### Estilo base — cola no começo de TODO prompt de A, B e E
`16-bit pixel art game item, crisp pixels, no anti-aliasing, limited palette, dark outline, soft top-left light, 3/4 view from slightly above, transparent background, centered, no text unless asked`

### Estilo base pra C (capa) e D (livro aberto)
`hand-painted game illustration with a slight pixel-art finish, rich texture, soft warm light from the top-left, high detail, no extra text, no watermark`

**Dica pra ficarem iguais:**
1. Gere o **A** primeiro.
2. Na mesma conversa, peça "o mesmo livro" pro B, C, D e E.
3. Se puder, mande a imagem atual (`book_N_closed.png`) como referência de ângulo e tamanho.

---

### Livro I — Fronteira da Burocracia
- **A:** `a thick government logbook with a grey-green military canvas cover, riveted metal corners, a strip of barbed wire wrapped around it, a big red rubber-stamp mark on the cover, a small brass plate reading "POSTO 04", snow dust on top`
- **B:** `the same logbook lying open: ruled pages full of rows of tiny stamps, a passport photo clipped with a paperclip, a red "NEGADO" stamp and a green "APROVADO" stamp`
- **C:** `front cover, flat and straight-on: grey-green canvas, metal corners, a red rubber-stamp seal in the center, brass plate "POSTO 04" at the top, barbed wire along the edge, cold blue light`
- **D:** `top view of the same logbook open on a cold metal desk, two empty ruled pages with faint grid, a few stamp marks only on the margins, coffee ring, pages left blank in the middle for text`
- **E:** `the spine of the same logbook standing upright, grey-green canvas, metal bands, a red tab`

### Livro II — A Princesa de Plástico
- **A:** `a children's fairy-tale book made of pink cardboard, edges held with beige masking tape, a small plastic tiara glued on the cover, glitter, a tiny cut-out cardboard castle popping up from the top`
- **B:** `the same cardboard book open as a pop-up: a paper castle and a paper dragon standing up from the pages, a ruler painted silver like a sword, glitter falling`
- **C:** `front cover, flat and straight-on: pink corrugated cardboard, gold glitter frame drawn with glue, plastic tiara in the center, masking tape on the corners, a hand-drawn moon hanging on a string`
- **D:** `top view of the same cardboard book open on a stage floor, two empty pink-paper pages with glitter borders, tape on the corners, empty in the middle for text`
- **E:** `the spine of the same book standing upright, pink cardboard, masking tape, a little crown sticker`

### Livro III — Hotel Serra Gelada
- **A:** `a 1950s hotel guest register book, dark bottle-green leather with a thin gold border, frost and snow on the corners, an old brass room key hanging from a red ribbon bookmark, the key tag is blank`
- **B:** `the same guest register lying open: typewritten pages with repeated lines (unreadable), a black-and-white photo slipped between the pages, frost creeping from the edges`
- **C:** `front cover, flat and straight-on: dark green leather, gold art-deco frame, embossed mountain hotel silhouette in gold, frost on the edges, brass key hanging from the bookmark ribbon, blank key tag`
- **D:** `top view of the same register open on a hotel reception desk, two empty yellowed pages with faint typewriter ruling, a little snow on the paper edges, empty in the middle for text`
- **E:** `the spine of the same register standing upright, green leather, gold bands, frost`

### Livro IV — O Aposentado
- **A:** `a black leather book with a gold coin embedded in the center of the cover, one bullet hole through the corner, a red satin bookmark ribbon, worn edges`
- **B:** `the same black book open: pages with a pressed gold coin, an old hotel key card, a small photo of a caramel mutt dog, a red pen circle on a city map`
- **C:** `front cover, flat and straight-on: black leather, gold coin embedded in the center (no numbers on it), a single bullet hole, gold thin border, neon pink reflection from the side`
- **D:** `top view of the same book open on a dark wooden bar counter, two empty cream pages, a gold coin and a shell casing on the margin, neon reflection, empty in the middle for text`
- **E:** `the spine of the same book standing upright, black leather, gold coin on the spine, red ribbon hanging`

### Livro V — TOCA...! (gibi)
- **A:** `a 1980s Brazilian horror comic magazine, slightly rolled and worn, cover in CMYK colors with halftone dots: a purple zombie hand holding a microphone in front of a small corner bar with a neon sign, big title "TOCA...!", issue "Nº 13"`
- **B:** `the same comic magazine open: comic panels with onomatopoeias and zombies at a metal roll-up door, no speech text`
- **C:** `front cover, flat and straight-on, comic cover art: thick black ink, cyan, yellow, magenta and newsprint colors, halftone dots, purple zombie hand holding a microphone, neon "SAIDEIRA" in the background, title "TOCA...!" at the top, "Nº 13"`
- **D:** `top view of the same comic open, two pages with empty comic panel borders and halftone texture, newsprint paper, empty in the middle for text`
- **E:** `the spine of the same comic standing upright, thin, staples visible, yellow and magenta`

### Livro VI — Tá Chegando?
- **A:** `a 1994 spiral-bound road atlas, beige cover with a painted road going to the sea at sunset, coconut trees, a little beige station wagon with luggage on the roof, travel stickers, coffee stain`
- **B:** `the same road atlas open: a road map of a coastline with a hand-drawn route, a polaroid photo of a family on the beach clipped to the page, receipts and a toll ticket`
- **C:** `front cover, flat and straight-on: beige cardboard with a retro painted illustration of a coastal highway at sunset, a beige station wagon, coconut trees, sun in orange stripes, spiral binding on the left, title space empty`
- **D:** `top view of the same atlas open on a car dashboard, two empty map-paper pages with faint contour lines and a blank road shield, empty in the middle for text`
- **E:** `the spine of the same atlas standing upright, spiral binding, beige and orange stripes`

---

## Ponteiros — `client/public/cursors/`
Tamanho **64×64**, fundo transparente, pixel art. A **ponta tem que ficar no canto de cima à esquerda** (é ali que o clique acontece). Eu reduzo pra 40/48 no jogo.

Estilo: `16-bit pixel art mouse cursor, 64x64, transparent background, the tip at the top-left corner pointing up-left, dark outline, readable at small size`

| Arquivo | Ponteiro | Prompt (depois do estilo) |
|---|---|---|
| `cursor_1.png` | caneta-tinteiro de carimbar | `a black fountain pen nib with a drop of red ink at the tip` |
| `cursor_2.png` | a espada de régua do herói | `a wooden ruler painted silver like a sword, with a small gold star on the handle` |
| `cursor_3.png` | chave de latão de hotel antigo | `an old brass skeleton key with a little red tassel, the key tip pointing up-left` |
| `cursor_4.png` | dedo de luva de couro preta | `a black leather-gloved hand pointing with the index finger, gold cufflink` |
| `cursor_5.png` | dedo roxo de zumbi de gibi | `a purple comic-book zombie finger pointing, thick black ink outline, yellow halftone shadow` |
| `cursor_6.png` | setinha de pastel | `a classic arrow cursor shaped and textured like a golden fried pastel pastry, crispy bubbles` |
| `cursor_N_hover.png` (opcional) | o mesmo, quando passa em cima de algo clicável | `the same cursor, slightly tilted, with a small sparkle` |

No conto IV o ponteiro só aparece nos menus e nas conversas: no jogo, a mira é o próprio tiro.

---

## Também muda no código (eu faço quando as imagens chegarem)
- **Cores do livro que flutua** (`BOOK_SKINS`): passam a seguir a capa nova. A capa C entra no lugar do couro desenhado.
- **Ponteiros dos contos III a VI:** ligar `story-mode-3sg`, `-4ap`, `-5t`, `-6tc` aos ponteiros novos.
- **Tela do enigma:** usa a imagem D de fundo, com o texto do jogo por cima nas duas páginas.
- **Estante final:** se vierem as lombadas (E), os livros ficam em pé nos nichos.
- **Mapa da caverna:** os portais continuam usando o A, reduzido.
