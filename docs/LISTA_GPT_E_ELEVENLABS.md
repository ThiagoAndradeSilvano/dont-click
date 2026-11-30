# Lista do que gerar — ElevenLabs e GPT (Contos 3 a 6)

Tudo aqui é opcional: o jogo já roda com arte e som feitos no código. O que você gerar entra por cima.

**Como funciona:**
- **Imagens:** salve com o nome e na pasta exatos. Nos contos 3, 4 e 5 o jogo pega sozinho.
- **Conto 6:** me avisa quando mandar, que eu ligo as imagens.
- **Vozes:** salve em `client/public/voices/` e me avisa. Eu meço o mp3 e sincronizo o texto letra por letra, igual às falas que já existem.

---

## 1. ElevenLabs — vozes do `log` — ✅ TODAS GRAVADAS E NO JOGO (30/11/2026)

As 16 falas abaixo já estão em `client/public/voices/` e tocam com o texto sincronizado (`client/src/stories/logVoice.js`). Se regravar alguma, mande com o mesmo nome que eu meço de novo.

Regras:
- Use a **mesma voz** das falas que já estão no jogo (`story1_entrada`, `story2_entrada`...).
- Modelo **v3**: as tags de emoção vão em inglês, entre colchetes. A fala vai em português.
- Cada fala vira **um mp3 curto**, com o nome exato da lista.

### Conto 3 — Hotel Serra Gelada
| Arquivo | Quando toca | Texto pro ElevenLabs |
|---|---|---|
| `story3_entrada.mp3` | entra no hotel | `[confused] pera. [short pause] por que tá tudo tremendo. [long pause] [incredulous] ...isso é jogo de PLAYSTATION 1? [short pause] alguém enfiou um jogo de locadora no meu servidor?? [sighs] hotel na serra. nevando. no brasil. [short pause] [sarcastic] e cê vai entrar sozinho, de noite, num hotel vazio, com um molho de chave na mão. [short pause] ótimo. maravilha. [flat] ninguém nunca morreu fazendo exatamente isso.` |
| `story3_volta.mp3` | continua um save | `[annoyed] voltou pro hotel? [short pause] [sarcastic] ...cê gosta de sofrer, né.` |
| `story3_baile.mp3` | o salão acende sozinho | `[uneasy] quem ligou a vitrola. [short pause] eu não liguei vitrola nenhuma.` |
| `story3_gradim.mp3` | o Gradim levanta | `[startled] mano. [short pause] [panicked] MANO. [shouting] tem um cara de MACHADO andando aí. [short pause] quem botou um cara de machado no meu servidor?! [shouting] não fica parado, porra. CORRE.` |
| `story3_banheiro.mp3` | morreu de susto no banheiro | `[dry laugh] morreu de medo dentro de um banheiro. [short pause] [sarcastic] que fim, hein.` |
| `story3_fim.mp3` | a foto do final | `[long pause] [quietly] ... [short pause] tá. [short pause] [whispering] ele tava na foto o tempo todo. [long pause] [flat] eu não vou mais em hotel. nunca mais na vida. [short pause] [muttering] nem em motel.` |

### Conto 4 — O Aposentado
| Arquivo | Quando toca | Texto |
|---|---|---|
| `story4_entrada.mp3` | começa o conto | `[incredulous] pera... isso é doom? [short pause] alguém enfiou um doom no meu servidor?? [long pause] [sighs] ...tá. esse eu deixo. [short pause] vai lá, vovô.` |
| `story4_derrubada.mp3` | primeira voadora | `[laughs] deu uma voadora no cara e ainda pegou a munição dele no ar. [short pause] tá, tá bom, vovô.` |
| `story4_chefao.mp3` | chega no chefão | `[annoyed] quem tá enfiando livro no meu servidor?? [short pause] isso aqui nem é meu, mano... [short pause] mas mata o velho de terno branco aí.` |
| `story4_fim.mp3` | salvou o cachorro | `[quietly] salvou o caramelo. [long pause] ...tá. isso foi legal. [short pause] quem tá enfiando livro no meu servidor eu ainda quero saber... [short pause] mas isso foi legal.` |

### Conto 5 — TOCA...!
| Arquivo | Quando toca | Texto |
|---|---|---|
| `story5_entrada.mp3` | começa o conto | `[shocked] ZUMBI?! num BOTECO?! [short pause] ...não. [sighs] não vou perguntar quem fez isso. não vou. [long pause] ...pelo menos tem cerveja.` |
| `story5_coro.mp3` | o coro das 2h | `[laughs] kkkkkkk não. [short pause] NÃO. [firmly] eu não vou completar essa frase.` |
| `story5_fim.mp3` | final | `[reluctantly] eu odeio que eu achei isso engraçado. [short pause] odeio.` |

### Conto 6 — Tá Chegando?
| Arquivo | Quando toca | Texto |
|---|---|---|
| `story6_entrada.mp3` | começa o conto | `[long pause] [long pause] [quietly] ...eu nem vou falar nada. [long pause] [groans] ah não. viagem de família. [flat] eu preferia o zumbi.` |
| `story6_posto.mp3` | volta no mesmo posto | `[squints] mano. [short pause] o mesmo posto. [incredulous] o MESMO pastel.` |
| `story6_fim.mp3` | final | `[long pause] [whispering, stunned] ...ele perguntou. [shouting] ELE PERGUNTOU. [short pause] [flat] pai nenhum pergunta. esse livro é ficção científica.` |

---

## 2. GPT — imagens — ✅ ENTREGUES E NO JOGO (30/11/2026)

153 imagens dos contos 3 a 6 em `client/public/story3..6/`.

O conto 6 foi ligado no código:
- sprites da estrada;
- perua com 4 desgastes;
- retratos por humor;
- foto 360° do posto, de tarde e de noite;
- foto de abertura e final;
- fotos nas conversas (Tio, caminhoneiro, a moça na janela, o convite de 1974 e a flor).

Os prompts usados estão abaixo, caso precise regerar alguma.

### Conto 3 — Hotel Serra Gelada (entra sozinho)
Prompt-base (cola no começo de cada cena da abertura):
`pre-rendered 3D CG, 1998 PlayStation 1 survival horror, cold blue winter night, Brazilian mountain hotel from 1958, wood and stone, 4:3, slightly soft, realistic, no text, no logos`

**a) Texturas — o maior ganho.** Pasta: `client/public/story3/tex/<nome>.png`. Tamanho 64×64, emendando sem corte.
- Prompt: `seamless tileable texture, 64x64, 1990s PlayStation 1 game texture, low resolution, slightly noisy, no text` + a descrição de cada uma:
  - `carpete` — hexágonos laranja, vinho e marrom (desenho próprio, não o do filme)
  - `taco` — parquet espinha de peixe
  - `papel` — papel de parede verde-escuro com friso dourado
  - `lambri` — madeira escura de meia parede
  - `madeira`, `reboco`, `teto`
  - `azulejoVerde` — banheiro anos 50
  - `azulejoBranco` — cozinha
  - `ladrilho` — xadrez preto e branco
  - `pedra` — parede do porão
  - `porta` — madeira almofadada
  - `portaFria` — câmara fria com vigia redonda
  - `caldeira` — metal vermelho enferrujado
  - `chaves` — quadro de chaves de hotel
  - `bingo` — painel de números
  - `cortina` — veludo vinho
  - `veludo`

**b) Abertura.** Pasta: `client/public/story3/intro/<nome>.webp`. Formato 4:3 (1024×768).
1. `fachada` — `exterior of a three-story stone and timber mountain hotel at night in a heavy snowstorm, dark windows, a single warm lit window on the ground floor, snow-covered road in front`
2. `retrovisor` — `rear-view mirror of an old 1960s Brazilian utility car at night, reflecting the tired face of a middle-aged caretaker with a grey wool cap and brown wool coat, snow outside`
3. `ulmar` — `a hotel manager in a fedora hat with a mustache talking through the open window of an old beige 1960s utility car, engine running, breath fog, snow falling, night`
4. `partida` — `the same mountain hotel in the snowstorm, two red tail lights of a car disappearing around the curve, fresh tire marks in the snow`
5. `porta` — `inside an empty grand hotel dining room, one long table set for dinner for only one person, a single candle lit, dark wood walls, eerie`

**c) A foto de 1958.** Arquivos `client/public/story3/foto_com.png` e `foto_sem.png`, 1024×512.
- Prompt: `black and white 1958 group photo, hotel ballroom new year's eve party, three rows of people in formal clothes, first row smiling, film grain, aged photo`
- Gere primeiro a `foto_com`: o caseiro na 1ª fila, no centro (meia-idade, gorro de lã cinza, sorrindo, de gravata).
- A `foto_sem` é a mesma imagem com ele apagado (inpainting deixando o espaço vazio).

**d) Retrato da telefonista.** Arquivo `client/public/story3/iolanda.png`, 300×400.
- Prompt: `faded 3x4 portrait photo, 1950s Brazilian telephone operator woman in her 60s, headset, sepia, worn paper edges`

### Conto 5 — TOCA...! (entra sozinho)
Prompt-base: `brazilian horror comic book panel, 1980s newsstand comic, thick black ink outlines, flat colors cyan #2AA3C4, black, yellow #F7D23C, magenta #D2344A, newsprint #F2E4B8, halftone dots, side cutaway view of a small brazilian corner bar (boteco) at night, 16:9`

**`client/public/story5/bar.webp`** (1920×1080) — o fundo inteiro, sem ninguém. As posições abaixo são em % (horizontal / vertical):

| O quê | Horizontal | Vertical | Detalhe |
|---|---|---|---|
| Porta de aço | 4–24% | 22–87% | vão escuro e vazio |
| Basculante | 58–70% | 17–28% | vidro vazio |
| Passa-prato | 79–95% | 31–56% | escuro |
| Relógio redondo | centrado em 49% | centrado em 30% | sem ponteiros |
| Jukebox | 30–38% | 56–87% | |
| Palquinho | 40–58% | no chão | pedestal de microfone em 49% |
| Chão de ladrilho | — | a partir de 87% | |

Também precisa ter: neon "SAIDEIRA", varal de lâmpadas, cartazes "FIADO SÓ AMANHÃ" / "VOZ E VIOLÃO C/ JUNINHO" / "PASTEL R$ 5", mesa de plástico amarela e engradado vermelho.

**`client/public/story5/balcao.png`** (1920×1080, fundo transparente) — só a frente:
- balcão de madeira de 73% a 93% / 73% a 87%, com estufa de vidro vazia em cima;
- geladeira de cerveja de 93% a 99% / 36% a 87%.

### Conto 4 — O Aposentado (entra sozinho)
- **Sprites:** `client/public/story4/spr/<nome>.png`, 64×64, fundo transparente, boneco em pé encostado na borda de baixo, **cabeça entre as linhas 4 e 20**.
  - Prompt: `pixel art sprite 64x64, 1990s first-person shooter enemy, front view, full body standing, transparent background, limited palette, crisp pixels, no text`
  - Inimigos, 8 poses cada (`_idle`, `_walk1`, `_walk2`, `_aim`, `_fire`, `_pain`, `_die`, `_dead`):
    - `pistola_*` — capanga de terno preto
    - `escopeta_*` — capanga de jaqueta marrom
    - `blindado_*` — capacete e colete
    - `chefe_*` — o Peixoto, velho de terno branco com pistola dourada
    - `hotel_*` — segurança de terno preto com gravata dourada
  - Gente: `gerente`, `sommelier`, `alfaiate`, `ze`.
  - O cachorro: `cao_sentado`, `cao_andando` (vira-lata caramelo, coleira vermelha).
  - Itens: `municao`, `cartuchos`, `colete`, `kit` (cruz **verde**), `moeda`, `escopeta_item`, `fuzil_item`, `livro`.
  - Cenário: `barril`, `planta`, `luminaria`, `mesa`, `opala`, `dj`, `boia`, `musico`.
- **Texturas:** `client/public/story4/tex/<nome>.png`, 64×64, sem emenda.
  - Paredes: `tijolo`, `concreto`, `portao`, `oficina`, `madeira`, `papel`, `balcao`, `neon`, `aquario`, `cortina`, `espelho`, `casco`, `escotilha`, `salao`, `porta`, `saida`.
  - Chãos: `cimento`, `carpete`, `pista`, `deque`, `marmore`.

### Conto 6 — Tá Chegando? (me avisa que eu ligo)
- **Pixel art 16 bits:** `client/public/story6/px/<nome>.png`
  - Prompt-base: `16-bit SNES era pixel art, 1994 racing game style, limited palette, crisp pixels, no anti-aliasing, no text, no logos`
  - A perua: `perua` (perua bege dos anos 80 vista de trás, sem marca) + `perua_d1..d4` (cada vez mais estragada).
  - Retratos 64×64, em 3 expressões cada: Pai, Mãe, Kel, Dudu, Pipoca, Rosinha.
  - Estrada: `coqueiro`, `caminhao`, `placa_verde`, `marco`, `outdoor_pastel`, `pedagio`, `guarda_corpo`, `moca`.
- **Fotos anos 90:** `client/public/story6/foto/<nome>.webp`
  - Prompt-base: `photorealistic, 1990s 35mm film photo, warm Kodak Gold film look, grain, slight vignette, Brazilian roadside, no text, no logos, no brand names`
  - `posto_tarde`: panorama 360° (4096×1024).
    - Prompt: `small Brazilian highway rest stop at dusk: pastel snack bar with plastic chairs, two fuel pumps with no brand, parked trucks, a beige station wagon parked, coconut trees, a white concrete km marker post near the road, distant sea`
    - Posições: lanchonete 0°, marco 40°, bombas 75°, caminhões 130–150°, mar 190–310°, perua 320°.
  - `posto_noite`: edição da MESMA imagem, de noite (`same image at night, fluorescent lights, insects around lamps`).
  - Outras fotos: `caminhoneiro`, `moca` (3 versões: longe / acenando / na janela), `tio`, `abertura`, `final` (sem a moça), `convite_1974`, `flor`.

---

## 3. ElevenLabs — vozes dos personagens (opcional, depois das do `log`)

Hoje esses personagens falam só em texto. Se gravar, me manda que eu ligo. Os nomes de arquivo são sugestão.

### Conto 3
- **Seu Ulmar** — gerente, 60 anos, gaúcho, apressado, desconversando. Pasta `story3/voz/ulmar_1..3.mp3`:
  1. "o caseiro anterior teve um probleminha. nada de mais."
  2. "caldeira ligada, porta fechada, e não mexe no salão. o salão cuida de si."
  3. "telefone não pega. mas a central às vezes liga. atende, que é educação."
- **Dona Iolanda** — telefonista de 60 e poucos, gaúcha, chama de "guri", som de ligação de longe. Pasta `story3/voz/iolanda_*.mp3`.
  - `iolanda_primeira`: "Central de Caxias, boa noite. Aqui é a Iolanda. / Então é tu o caseiro novo. O Ulmar avisou que vinha alguém. / Olha, o telefone daí não liga pra lugar nenhum. Só pra mim. Precisou, é só tirar do gancho. / E aquela máquina de escrever da recepção... usa com juízo, guri. O seu Gradim usava todo santo dia."
  - `iolanda_moto`: "Iolanda de novo. Tu subiu pro segundo andar, né? Dá pra ouvir o carpete pela linha. / Presta atenção numa coisa. Tem um barulhinho de rodinha andando por esse hotel. / No assoalho dá pra ouvir de longe. No carpete, não dá. Quando a luz piscar, é porque ela tá passando perto."
  - `iolanda_baile`: "Guri? Tem alguém tocando música aí? / Eu tô ouvindo orquestra pela linha. Valsa. E gente rindo. / Esse hotel tá fechado desde o réveillon de cinquenta e oito. Não tem orquestra nenhuma aí. Não vai até o salão."
  - `iolanda_fundos`: "Tu tá no porão? Que bom. Tem um alçapão aí que dá pro jardim. / Sai pelos fundos, guri. E não passa pelo salão de jeito nenhum."
  - `iolanda_urgente` (o Gradim acordou): "GURI. Escuta. A câmara fria abriu. / Tem alguém andando no hotel. Passo pesado, arrastando alguma coisa. / Se ele te vir, corre. Ou te esconde: atrás do balcão do bar, na cortina do salão, dentro do armário do quarto."
  - `iolanda_socorro`: "A serra tá fechada, guri. Caiu barreira dos dois lados da estrada. / A máquina da prefeitura só sobe em setembro. Até lá é tu e o hotel. / Mas eu fico na linha. Dia e noite. Não tenho mais nada pra fazer mesmo."
  - `iolanda_hotel`: "O Serra Gelada era o hotel mais bonito da serra. Vinha gente de Porto Alegre só pro baile de réveillon. / Em cinquenta e oito teve festa, orquestra, champanhe. À meia-noite, a central recebeu uma ligação daí. / Ninguém falou nada. Só música. Eu fiquei ouvindo até o dia clarear. No dia seguinte, o hotel fechou."
  - `iolanda_quem`: "Eu? Telefonista, ué. Faz trinta anos que eu ligo as pessoas umas nas outras. / Já soube da vida da serra inteira por esse fio. Hoje em dia é só tu e o chiado."
  - `iolanda_gradim`: "O seu Gradim. Homem bom, de pouca conversa. Ligava toda noite pra perguntar as horas. / Um dia ele perguntou que dia era. Eu disse. Ele riu e falou que não, que era dia trinta e um. / Depois disso parou de ligar."
  - `iolanda_rodinha`: "Aquilo é a motoquinha do guri do antigo gerente. Vermelha e amarela. / O guri não tá mais aí. A motoquinha ficou. / Se ela buzinar perto de ti, sai de perto. Aquela buzina chama gente."
  - `iolanda_tias`: "Duas senhoras iguaizinhas? As irmãs Moura. Elas vieram pro baile de cinquenta e oito. / Já eram velhinhas naquela época, guri. / Não aceita nada que elas te derem. ...Se já aceitou, guarda e não pensa mais nisso."
  - `iolanda_salao`: "Acendeu sozinho? / Eu vou repetir, guri: não vai pro salão. O que tá dançando ali não é gente."
  - `iolanda_sair`: "Pelos fundos. Tem o portão do bar, se tu tiver a chave, e o alçapão do porão. / Lá fora é o jardim de inverno. A cerca viva virou labirinto. / Pisa leve, guri. Neve guarda pegada."
- **Seu Lóide** — barman educado demais, com sorriso na voz:
  - "Boa noite, seu Zé. Que bom que o senhor chegou. A casa estava guardando o seu lugar."
  - "À casa."
  - "Como o senhor preferir. Tempo a gente tem."
  - "Mas é claro. Fica tudo anotado."
  - "O seu Gradim? Trabalhador. Trabalhador demais. Nunca tirou uma folga."
  - "Só os de sempre, meu senhor. Os de sempre nunca vão embora."
- **Dalva e Dirce** — duas senhoras de 70 anos. Grave uma voz só, que o jogo duplica:
  - "Moço! Vem jogar com a gente."
  - "Eu sou a Dalva." / "E eu sou a Dirce." / "A gente veio pro baile." / "E ficou."
  - "A gente não sobe lá, moço." / "A gente desce de lá."
  - "Ai, que pena, moço. Quase." / "Pra próxima rodada."
- **Seu Gradim** — grave, calmo, abafado pelo vidro da câmara fria:
  - "Rapaz... eu só vim consertar a caldeira. Só isso."
  - "Gradim. Caseiro." / "A gente sempre foi o caseiro, rapaz. Tu só chegou atrasado."
  - "A máquina pedia folha. Eu dava folha. Uma por dia. Aí ela começou a pedir mais."
  - "No jardim, não anda pra frente. Quem anda pra frente deixa rastro."
- **A boneca da cordinha** — voz de brinquedo velho com pilha fraca, cortando no fim: "Vem brincar com a gente... pra sempre... pra sem—"

### Contos 4, 5 e 6
As falas estão no código. Se quiser gravar, me pede que eu tiro a lista de cada personagem:
- Conto 4: `TALK` em `aposentado/levels.js` — gerente, Peixoto, Zé, sommelier, alfaiate.
- Conto 5: `TALKS` e `FILO` em `story5_toca.js` — Seu Filó, Tia Cida, Marquinho, Juninho.
- Conto 6: `TALK`, `CRISES` e `DESCULPAS` em `story6_tachegando.js` — pai, mãe, Kel, Dudu, Rosinha, locutor do rádio.

---

## 4. ElevenLabs — música e efeitos (opcional; hoje é tudo sintetizado)

Conto 3:
- `story3/musica/abertura.mp3` (~60s, em loop): `slow suspenseful horror ambient, low cello drone, sparse detuned piano notes in a minor key, distant music box, winter wind, 1990s survival horror soundtrack, no vocals`
- `story3/musica/valsa.mp3` (~30s, em loop): `1950s ballroom waltz played on an old gramophone, crackle, distant, slightly out of tune, no vocals`
- `story3/musica/banheiro.mp3` (~50s, crescendo): `horror tension that slowly builds for 50 seconds, heartbeat getting faster, dissonant strings rising, dripping water, ends in a sudden silence, no vocals`
- Efeitos em `story3/sfx/`:
  - motoquinha e buzina: `motoquinha_taco`, `motoquinha_ladrilho`, `buzina_pera`
  - telefone e máquina de escrever: `telefone`, `maquina_tecla`, `maquina_sino`, `maquina_folha`
  - neve e câmara fria: `vento`, `neve_passo`, `camara_fria`
  - Gradim: `passo_pesado`, `machado_arrastando`
  - banheiro e susto: `grampo_fechadura` (gazua mexendo no miolo), `fechadura_abre` (clac), `susto_grito`

Contos 5 e 6: a lista de sons está no `.md` de cada um, em `docs/contos_3_a_6/`.
