# O que falta e o que pedir (01/12/2026)

## 1. Onde cada frente está

| Frente | Pronto | Falta |
|---|---|---|
| **Porta, trote, clicker, despertar, subsolo, caverna** | tudo jogável | — |
| **Contos I a VI** | jogáveis, com voz do `log` e arte do GPT | Conto V: personagens e quadrinhos ainda desenhados no código (pedido 2.2) · Conto VI: emenda da foto 360° (pedido 2.3, opcional) |
| **Livros e ponteiros** | arte nova no jogo | — |
| **Santuário** | etapas 1 a 6: salão (gruta com água e verde), save, volta do jogador, estátuas I a V jogáveis | **Etapa 7:** Estátua VI (jogo da velha + garra) — código, eu faço · **Etapa 8:** fechamento (os 6 rostos se juntando + O Teste) — precisa fechar o desenho com você · **Etapa 9:** arte e vozes (pedidos abaixo) |
| **Depois do santuário** | — | O grande final (a revelação do `log`). Ainda não foi desenhado; é a próxima conversa de criação. |
| **Publicar (naoclique.net)** | — | Conferir o build de produção com todas as imagens novas (o pacote ficou bem maior) antes de subir. |

---

## 2. Pedidos pro GPT (imagens)

Salve com o nome e a pasta exatos. Os itens marcados **[entra sozinho]** aparecem no jogo sem mexer no código; nos outros, me avisa que eu ligo.

### 2.1 Santuário — `client/public/santuario/`

**a) As 6 estátuas** `estatua_1.png` a `estatua_6.png` **[entra sozinho]**
- 400×880 (proporção 100:220), fundo transparente, estátua em pé no pedestal, encostada na borda de baixo.
- Prompt: `weathered grey stone statue of the same person at age {IDADE}, standing on a square stone pedestal, holding {BRINQUEDO} against the chest, the face is completely smooth and blank (no eyes, no nose, no mouth), moss growing on the shoulders and pedestal, small cracks, soft top light, transparent background, game art, highly detailed`
- `{IDADE}` / `{BRINQUEDO}`:
  1. 6 / two small paddles and a little ball
  2. 9 / a diamond kite
  3. 12 / a handful of thin sticks
  4. 15 / a small hopscotch stone
  5. 18 / three glass marbles
  6. 25 / a small slate with a tic-tac-toe grid
- **Importante:** é a mesma pessoa crescendo (mesmo cabelo e jeito de ficar em pé), cada vez mais alta, com a cabeça proporcionalmente menor. Gere a 1 primeiro e peça "a mesma pessoa, mais velha" pras outras.

**b) O salão** `salao.webp` 1920×1080 **[entra sozinho]**
- Prompt: `hidden underground sanctuary cave, painterly game background, a round opening in the rocky ceiling lets in golden-green light rays, a thin waterfall falls from a crack in the back wall into a small round pool in the center, a small mossy stone island in the middle of the pool, wet stone floor with an engraved circle around the pool, moss everywhere, hanging vines, ferns, glowing fireflies, mystical and calm, no statues, no people, no text`
- **Posições pra bater com o jogo:**
  - o lago redondo no centro, a 74% da altura (ocupa uns 34% da largura e 12% da altura);
  - a cachoeira no meio (50%), descendo de uns 16% até o lago;
  - o chão livre nos pontos onde as estátuas ficam: 9%, 25%, 39%, 61%, 75% e 91% da largura, pisando entre 70% e 92% da altura.

**c) A moldura da frente** `frente.png` 1920×1080, fundo transparente **[entra sozinho]**
- Prompt: `transparent overlay frame for a cave scene: hanging green vines and leaves along the top edge, lush ferns in the two bottom corners, everything else fully transparent, painterly, matches a mossy underground sanctuary`

**d) O rosto que se forma no final** `rosto.png` 512×512, fundo transparente (etapa 8, eu ligo)
- Prompt: `a single carved stone human face, adult man around 25, calm expression, eyes closed, assembled from six pieces with thin visible seams between them, moss in the seams, soft golden light from above, transparent background`

**e) A escada de descida** `escada.webp` 1920×1080 (eu ligo)
- Prompt: `view from the top of a narrow ancient stone staircase going down into darkness, behind a broken wooden bookshelf, cold air, faint golden-green light far below, moss on the steps, painterly game background, no text`

### 2.2 Conto V — TOCA...! — `client/public/story5/` (eu ligo)
Mesmo estilo do `bar.webp` (gibi de banca anos 80, tinta preta grossa, ciano, amarelo, magenta, papel-jornal, retícula).

**a) Personagens** — `chars/<nome>.png`, corpo inteiro, fundo transparente, 512 de altura:

| Arquivo | Personagem |
|---|---|
| `nonato_segura.png`, `nonato_joga.png`, `nonato_cansado.png` | Nonato, dono do bar: bigode, regata branca, avental. Segurando a porta de aço / arremessando / ofegante. |
| `cida.png`, `cida_brava.png` | Tia Cida: touca, avental, escumadeira na mão, na janelinha da cozinha. |
| `filo.png` | Seu Filó: chapéu de palha, camisa verde, copo americano, aparecendo no basculante. |
| `zumbi_comum.png`, `zumbi_comum_cai.png` | zumbi comum (pele verde-acinzentada) |
| `zumbi_abada.png`, `zumbi_chapelao.png`, `zumbi_florida.png`, `zumbi_couro.png` | as 4 tribos: abadá amarelo / chapelão de couro / camisa florida com panamá / jaqueta de couro com cabeleira |
| `juninho.png` | Juninho zumbi com o violão |
| `marquinho.png` | Marquinho zumbi, camiseta preta escrita "ELE NÃO MORREU" |
| `horda.png` | (1920×600) a horda amontoada empurrando a porta, mãos roxas pela fresta |

**b) Os quadrinhos** — `paineis/<nome>.webp`, 960×540, um quadro de gibi cada (sem balão de fala; o texto vai por cima):

| Arquivo | Cena |
|---|---|
| `violao.webp` | o Juninho tocando voz e violão no palquinho, gente entediada |
| `tocaaa.webp` | lá do fundo, um cara levanta o copo e grita |
| `krak.webp` | o cara do fundo vira zumbi, KRAK |
| `clang.webp` | o Nonato puxando a porta de aço com tudo, CLANG |
| `gerador.webp` | no quintal, o gerador tossindo fumaça e morrendo |
| `coro.webp` | a horda inteira enchendo o peito pra gritar |
| `ronco.webp` | a horda roncando, um ronco coletivo enorme |
| `amanhecer.webp` | no nascer do sol, os zumbis indo embora em fila, calmos |
| `joinha.webp` | o Juninho, por último, olhando pra trás e fazendo joinha |

**c) A capa da revistinha** `capa.webp` 1200×1600 — `TOCA...!` Nº 13, mãos roxas segurando um microfone na frente do boteco SAIDEIRA, manchete `ELES NÃO QUEREM SEU CÉREBRO. QUEREM UM PEDIDO!`

### 2.3 Conto VI — o posto de novo (opcional)
`story6/foto/posto_tarde.webp` e `posto_noite.webp` 4096×1024, **com a lanchonete no MEIO da imagem** (e não nas pontas), pra emenda do 360° ficar escondida no mar. Me avisa, que eu giro no código.

---

## 3. Pedidos pro ElevenLabs (vozes)

Mesma voz do `log` (Vagner, Sharp and Sarcastic), v3: tags em inglês, fala em português. Salve em `client/public/voices/` e me avisa que eu sincronizo.

### 3.1 O `log` (prioridade)

| Arquivo | Quando | Texto |
|---|---|---|
| `escaped_descida.mp3` | a escada depois da mina | `[relieved] sobreviveu por pura sorte. [short pause] [suspicious] mas me diz uma coisa... [short pause] [annoyed] como caralhos existia uma mina inteira compilada abaixo da camada zero do meu sistema?` |
| `sant_entrada.mp3` | entra no santuário | `[uneasy] ...pera. [short pause] isso aqui não tá no meu mapa. [long pause] seis estátuas. sem cara. [short pause] [disturbed] quem faz estátua sem cara, mano? [long pause] [quietly] ...anda logo. eu não gosto daqui.` |
| `sant_resolvida_1.mp3` | resolveu a I | `[mocking] o moleque de seis anos te deu trabalho. [short pause] que vergonha.` |
| `sant_resolvida_2.mp3` | resolveu a II | `[distracted] ...eu tinha uma pipa dessa. [short pause] [quickly] todo mundo tinha. esquece.` |
| `sant_resolvida_3.mp3` | resolveu a III | `[puzzled] essa conta aí eu fazia de cabeça. [short pause] sei lá por quê.` |
| `sant_resolvida_4.mp3` | resolveu a IV | `[annoyed] quinze anos. a pior idade de todas. [short pause] pula essa.` |
| `sant_resolvida_5.mp3` | resolveu a V | `[uncomfortable] ...para de olhar pra mim assim, estátua.` |
| `sant_resolvida_6.mp3` | resolveu a VI | `[long pause] [quietly] ...essa eu não quero olhar. [short pause] vamo embora daqui.` |

### 3.2 Sons e vozes do santuário (pra etapa 7 e acabamento)

| Arquivo (`client/public/santuario/sfx/`) | O quê | Como pedir |
|---|---|---|
| `garra_coro.mp3` | as pelúcias da máquina de garra, maravilhadas, quando a garra desce | várias vozinhas agudas de brinquedo, em coro, devagar e cheias de admiração: `ooooooo... a gaaaarraaaaa...` |
| `risada_1.mp3` a `risada_3.mp3` | criança escondida dando risadinha abafada (esconde-esconde) | risadinha curta de criança de 6 a 8 anos tentando não rir, abafada pela mão |
| `salve_todos.mp3` | as crianças quando acaba o tempo | 4 crianças gritando juntas, felizes: `um, dois, três, salve todos!` |
| `cerebro_risada.mp3` | o menino do jogo da velha que nunca perde | risadinha de menino de 10 anos se achando: `hehe. empate também é perder pra mim.` |

### 3.3 As estátuas falando (opcional, bem bonito)
A primeira fala de cada estátua, numa voz da idade dela. Hoje elas "falam" com bip de texto.

| Arquivo (`santuario/voz/`) | Voz | Texto |
|---|---|---|
| `estatua_1.mp3` | menino de 6 anos, animado | `Oi. Você veio brincar? Ninguém vem aqui faz tempo. Eu contei. Contei até mil e depois esqueci o número.` |
| `estatua_2.mp3` | menino de 9, atrevido | `Você passou pelo pequeno. Ele fala demais. Eu tenho nove anos. Já subo no telhado sozinho. Ninguém sabe.` |
| `estatua_3.mp3` | menino de 12, sabichão | `Doze anos. Já sei a tabuada inteira. De trás pra frente também.` |
| `estatua_4.mp3` | adolescente de 15, emburrado | `...Que foi. Nunca viu ninguém de quinze anos? Eu não queria estar aqui. Ninguém pergunta o que eu quero.` |
| `estatua_5.mp3` | rapaz de 18, sério | `Dezoito. Achei que ia sentir alguma coisa. Não senti nada.` |
| `estatua_6.mp3` | homem de 25, cansado e calmo | `Vinte e cinco. Último da fila. Eu trabalhava com máquinas. Elas faziam tudo o que eu mandava. Quase tudo.` |

> A voz da estátua 6 pode ser **parecida com a do `log`, só mais calma e mais nova**. É de propósito (pista do final), mas sem ser igual.

---

## 4. Decisões que são suas (pra etapa 8 e o final)
1. **O Teste:** a luta estilo Undertale de desviar de ataques dentro de uma caixa, com a pergunta "você é humano?" (volta do captcha do trote). Quem ataca? As 6 estátuas juntas? O próprio `log`?
2. **O rosto que se forma:** mostra que é o `log` de uma vez, ou fica só a dúvida?
3. **Depois do santuário:** o `log` descobre o que ele é. É o fim do jogo ou abre mais um ato?
