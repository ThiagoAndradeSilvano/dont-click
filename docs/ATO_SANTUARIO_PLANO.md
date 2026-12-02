> **Atualização 02/12/2026:** os enigmas das placas deixaram de ser anos. Agora são no estilo da Tela Preta e formam a frase que abre a porta lá em cima da escada (que agora sobe). Ver `docs/ENIGMAS_SANTUARIO.md`. As respostas em ano descritas abaixo valem só como histórico.

# Ato do Santuário — plano de desenvolvimento

> Fechado com o dono em 30/11/2026.
> **Etapas 1 a 7 PRONTAS em 01/12/2026**: fundação e as 6 estátuas, com os 12 minijogos. O santuário dá pra jogar inteiro até as 6 estátuas acesas. **Etapa 8 PRONTA (01/12/2026): a Junção** (`client/src/santuario/juncao.js`, passo `escada` no servidor via `/api/santuario/join`, DEV '6.8 Depois da Junção'). Era: etapa 8, **a Junção**: as estátuas se juntam e viram o `log`, sem explicar nada. **O Teste foi descartado** pelo dono. Depois vem o Arquivo, com 5 enigmas finais (`docs/ATO_FINAL_PLANO.md`).

## 1. O que é

Depois da Estante Final (`cave_escaped`), o chão da passagem secreta desce até um **santuário de pedra** com **6 estátuas sem rosto em roda**.

**As 6 estátuas são a mesma pessoa em 6 idades:** 6, 9, 12, 15, 18 e 25 anos.
- Ninguém fala isso. O jogador percebe pela roupa, pelo tamanho e pelos brinquedos.
- É a pista mais forte, até aqui, de que existiu um humano por trás do `log`. Não é a revelação.

**Cada estátua tem três desafios:**
1. **Um jogo de fliperama.**
2. **Uma brincadeira de criança.**
3. **Um enigma** estilo *Don't Believe His Lies*: a charada na placa, resolvida com as pistas que os dois jogos deram e com pesquisa na internet.

**Regras de jogo:**
- A ordem é fixa e vai **amadurecendo**: I → II → III → IV → V → VI.
- **Tem que vencer os jogos pra avançar.** Não existe "pular". Pode tentar quantas vezes quiser.
- Os jogos são curtos: **2 a 4 minutos** cada.
- Cada estátua "acorda" e fala numa **caixa de diálogo estilo Undertale**, com opções. Ela lembra como você a tratou.
- Os jogos rodam num **quadro no meio da tela**, como uma batalha.
- As respostas são validadas **só no servidor**, como em todo o jogo.

**Sobre os fliperamas famosos:**
- Pegamos a **mecânica**:
  - naves em formação que mergulham;
  - labirinto com fantasmas;
  - luta 1×1 com golpe especial;
  - peças caindo;
  - duas raquetes;
  - garra.
- O **nome, os personagens, a arte, a música e as fases** são nossos. É homenagem, não cópia. A mesma regra dos contos: a referência nunca é nomeada.

---

## 2. As 6 estátuas

### Estátua I — "O Recado" (6 anos) · tem que dar **1966**
**Fliperama — Tênis de Bar (pegada Pong).**
- Duas raquetes. Ganha quem faz 5 pontos (feito: `client/src/santuario/games/tenis.js`, TV de fósforo verde com linhas de CRT; mouse, dedo, W/S ou setas; a máquina erra mais quanto mais longa a troca; um jogador médio fecha em ~2 a 3 min).
- Ao vencer, a máquina morre com "QUEBRADA". Abrindo, tem uma caixa de leite entupida de fichas.
- Bilhete do técnico: *"o tênis nem era nosso: a gente viu numa caixa que ligava na TV."*
- Na história real, o fliperama de bar copiou o tênis de um console de TV.

**Brincadeira — Esconde-esconde.**
- Você conta de olhos fechados: a tela escura, o número subindo.
- Enquanto conta, ouve **quatro crianças correndo, cada uma com um som** (as 4 notas do brinquedo de memória de cores).
- Depois procura no quintal, guiado pelo som e pelas risadinhas, com **áudio estéreo**. São 4 crianças em 90s.
- Cada criança achada veste uma cor. A ordem em que elas correram forma a sequência de cores de um brinquedo de memória.
- Feito: `client/src/santuario/games/esconde.js`. Quintal da vó no fim de tarde com 10 esconderijos (lençol no varal, mangueira, banheiro de fora, casinha do cachorro, moita, tanque, tambor, carro velho, engradados, lenha), crianças sorteadas a cada partida, risadinha em estéreo (mais alta com o ponteiro perto) e o esconderijo mexendo; olhar no lugar errado tira 3s; acabou o tempo = "um, dois, três, salve todos!".

**Placa:** *"A máquina do bar copiou o tênis de uma caixa que ligava na TV. O homem da caixa, anos depois, ensinou as crianças a repetir cores no escuro. Em que ano ele escreveu, esperando um ônibus, as quatro páginas que começaram tudo?"*

**Caminho da pesquisa:**
1. O inventor do console de TV também criou o brinquedo das 4 cores.
2. A ideia nasceu na rodoviária e virou um memorando de 4 páginas.
3. Resposta: **1966**.

**Por que é difícil de resolver com IA:** as notas e a ordem só existem no áudio, ao vivo.

---

### Estátua II — "A Tempestade" (9 anos) · tem que dar **1914**
**Fliperama — Naves (pegada Galaga).**
- Naves inimigas entram em formação e mergulham.
- Na última onda, a formação parada é um **número em binário** (nave presente = 1). Você tem que **derrubar só as certas** pra sobrar **1100100 = 100**.
- Quando cai, cada nave solta uma moedinha com um sol nascente.
- Feito: `client/src/santuario/games/naves.js`.
  - Ondas 1 e 2: mariposas, besouros e a mariposa-rainha (2 tiros) entram em curva, ficam balançando e mergulham atirando. São 3 vidas.
  - Onda 3, "a conta do céu": sete naves-lanterna em fila, e o placar **CÉU** lê a fila em binário (a da esquerda vale mais). A moeda de 100 fica boiando no meio.
  - Derrubar uma que precisava ficar faz a fila voltar inteira.
  - CÉU = 100 → venceu.

**Brincadeira — Pipa Voada.**
- Você corre pelos telhados atrás de uma pipa avoada ("quem pegar é dono"), no meio de uma tempestade.
- Na linha da pipa tem uma **chave de metal amarrada**. Uma página de almanaque fica batendo no vento.
- Feito: `client/src/santuario/games/pipa.js`.
  - O menino corre sozinho pelos telhados (telha e laje). Pula com clique, toque, ESPAÇO ou ↑; segurando pula mais alto.
  - Tem vão, caixa d'água e antena pelo caminho. Chove, e o clarão do raio vem antes do trovão, com 1 a 4,5s de diferença.
  - A pipa vai baixando até perto do menino. Pular e agarrar a rabiola = venceu.
  - Perde se cair, enroscar ou se o "moleque da outra rua" chegar antes (80s).
  - A partida dura uns 35 a 50s.

**Placa:** *"Uma centena sumiu dentro das máquinas de um país. Outra centena carrega no rosto quem roubou o raio com uma chave. Desde quando ele mora nela?"*

**Caminho da pesquisa:**
1. A chave na pipa é o experimento do raio, do inventor que também fazia o almanaque.
2. Ele é o rosto da nota de 100 dólares, desde **1914**.

---

### Estátua III — "A Conta" (12 anos) · tem que dar **1703 + o valor das varetas**
**Fliperama — Labirinto (pegada Pac-Man).**
- Come as bolinhas fugindo de 4 fantasmas. São fases curtas e cada vez mais rápidas.
- A placa pede *"a fase que a máquina não sabe contar"*. Um seletor escondido na tela de título deixa ir direto pra **256**.
- Nessa fase, metade da tela vira lixo, e no meio do lixo aparecem **trigramas chineses** (☰ ☷ ☲...).
- Feito: `client/src/santuario/games/labirinto.js`.
  - Você é a **setinha do mouse** comendo os "cliques" do chão, fugindo de 4 **pombos** (cada um caça de um jeito). O milho assusta os pombos, e aí dá pra espantar eles. São 3 vidas.
  - Completar a FASE 001 libera o **seletor de 3 dígitos**, que fica liberado no navegador (`sn_labirinto_seletor`). Qualquer outra fase joga normal e volta pro seletor ("a máquina contou essa").
  - Só a **256** quebra: a metade direita vira lixo colorido com trigramas desenhados, e sobram 2 pombos.
  - Comer os cliques da metade boa trava a máquina ("A MÁQUINA SE PERDEU NA CONTA") → venceu.

**Brincadeira — Pega-Varetas.**
- Física de verdade: tirar uma vareta sem mexer nas outras.
- No fim, as varetas que sobram na mesa ficam em **6 linhas, inteiras ou quebradas**: um hexagrama, sempre o mesmo.
- Feito: `client/src/santuario/games/varetas.js`.
  - Na mesa da cozinha (madeira, com a ponta da toalha xadrez) tem 15 varetas coloridas por cima de 6 varetas de madeira crua.
  - Você clica numa vareta e arrasta devagar uns 40 pontos pra fora.
  - **Mexe** (perde uma vez) se tinha outra vareta por cima, ou se puxou rápido demais. Soltar no meio só devolve a vareta pro lugar. 3 vezes = perdeu.
  - Tirou todas as coloridas → sobram as 6 da mesa: inteira, inteira, quebrada, inteira, quebrada, quebrada (de baixo pra cima).

**Placa:** *"A máquina enlouqueceu porque só sabia contar com dois dedos. Quem ensinou o Ocidente a contar assim aprendeu com varetas de um livro chinês. Some o ano em que ele contou isso ao mundo com o que as varetas da mesa dizem na conta dele."*

**Caminho da pesquisa:**
1. A fase 256 quebra por causa da conta em binário.
2. O filósofo que publicou a aritmética binária comparando com os hexagramas fez isso em **1703**.
3. O hexagrama da mesa, lido em binário (quebrada = 0, de baixo pra cima), é somado a 1703.

---

### Estátua IV — "O Irmão" (15 anos) · tem que dar **1948**
**Fliperama — Bloquinhos (pegada Tetris).**
- As peças são as **formas de criança do trote** (estrela, círculo, quadrado...), montadas em blocos de 4.
- Cada linha fechada revela letras em **cirílico**: *"Академия наук · Москва · 06.06.1984"* (Academia de Ciências, Moscou).
- Feito: `client/src/santuario/games/blocos.js`.
  - As peças de 4 blocos têm uma forma do trote em cada bloco (estrela, círculo, triângulo, losango, coração, quadrado, retângulo), e tem uma sombra mostrando onde a peça vai cair.
  - Cada linha fechada escreve uma palavra no papel ao lado: Академия · наук · Москва · 06.06 · 1984.
  - **5 linhas = venceu.** Chegou no teto = perdeu.
  - Controles: teclado, ou os botões de toque desenhados na tela.

**Brincadeira — Amarelinha.**
- Joga a pedrinha (mira e força) e pula num pé só, no ritmo, sem pisar na linha.
- As casas de giz estão numeradas **73, 1, 2, 116, 3, 84, 4, 71...** e algumas têm uma pedrinha com um algarismo.
- Pulando na ordem certa, os algarismos formam **1948**.
- Feito: `client/src/santuario/games/amarelinha.js`. São 4 rodadas.
  - **Jogar a pedra:** o marcador azul sobe e desce pelas casas; clique ou ESPAÇO quando ele estiver na casa acesa.
  - **Pular num pé só, no ritmo:** clique ou ESPAÇO com o ponteiro na faixa verde. A casa da pedra é pulada. No céu, o menino lê o algarismo da pedra.
  - 3 erros (pedra fora ou pisou na linha) = perdeu.
  - As pedras caem nas casas **4 → 1 → 5 → 116** (posições 6, 1, 8, 3) com os algarismos 4, 1, 8, 9.
  - Lendo na ordem do giz (de baixo pro céu) dá **1948**. Lendo pelo número da casa dá 1489, e na ordem em que você jogou, 4189: os dois são quase-acertos com fala própria.

**Placa:** *"Os blocos caíram no ano do Grande Irmão. Mas quem inventou esse ano pulou casas como na amarelinha: escreveu o fim antes do começo."*

**Caminho da pesquisa:**
1. A sequência das casas é a ordem de leitura do romance argentino chamado "Amarelinha", que se lê pulando capítulos.
2. O ano dos blocos (1984) é o título do livro do Orwell. Diz a história que o título saiu de 1948 com os dois últimos dígitos trocados.

---

### Estátua V — "O Tremor" (18 anos) · tem que dar **1827**
**Fliperama — Luta (pegada Street Fighter).**
- Luta 1×1 contra o dono do fliperama: soco, chute, defesa e um golpe especial de meia-lua.
- Os especiais dele aparecem **ao vivo** como pares de posições do joystick. Cada par é uma letra do **alfabeto de bandeirinhas (semáforo)**.
- Juntando as letras sai **B·R·O·W·N**.
- Feito: `client/src/santuario/games/luta.js`.
  - **Personagens e cenário:** você, de jaqueta jeans, contra o dono do fliperama (bigode, regata e avental de fichas), no salão com neon "FLIPER DO BAIRRO".
  - **Controles:** ←→ anda (andar pra trás defende), ↑ pula, Z soco, X chute, ↓↘→+Z ou C joga uma ficha. No celular tem botões na tela.
  - **Os especiais dele:** quando a vida dele passa de 86, 69, 52, 35 e 18, ele para e levanta as bandeirinhas. Um quadro grande no alto mostra a pose de frente e as setas do joystick. Depois ele solta uma onda (defende ou pula) ou dá uma rasteira (pula).
  - **Pose por pose:** B ↓←, R ←→, O ←↖, W ↗→, N ↙↘. As posições seguem o relógio do alfabeto de bandeirinhas, vistas de frente.
  - **Nocaute:** você ganha quando zera a vida dele, e só dá pra zerar depois das 5 poses. Perde se a sua zerar.

**Brincadeira — Bolinha de Gude.**
- O triângulo: mirar e dar o peteleco, com física.
- Depois de cada jogada, as bolinhas **continuam tremendo sozinhas**, sem ninguém encostar.
- A bolinha-prêmio, a olho-de-gato, tem um **grão de pólen** dentro.
- Feito: `client/src/santuario/games/gude.js`.
  - Chão de terra com o triângulo riscado e 7 bolinhas dentro.
  - Você puxa a sua bolinha (branca) pra trás, tipo estilingue, e solta: é o peteleco. A física é de batida elástica, com atrito na terra.
  - Bolinha que sai do triângulo é sua. São 8 jogadas.
  - Quando tudo para, as bolinhas continuam tremendo de leve (só no desenho).
  - Ganhou: a olho-de-gato aparece de perto com o grãozinho de pólen tremendo dentro.

**Placa:** *"As bolinhas tremem sem ninguém encostar. O lutador sabe o nome de quem viu primeiro, num grão de pólen. Quando?"*

**Caminho da pesquisa:**
1. O tremor é o movimento das partículas na água.
2. Quem viu primeiro foi o botânico do pólen, em **1827**.
3. Quem explicou foi outro, décadas depois. Isso é a pegadinha: quem responder o ano da explicação erra.

---

### Estátua VI — "O Espelho" (25 anos) · tem que dar **1950**
**Brincadeira — Jogo da Velha de Giz.**
- Contra um menino que **nunca perde**. Ele se chama "o Cérebro" e diz que ganhou de todo mundo numa exposição em Toronto.
- Pra vencer, você tem que **forçar o empate três vezes**. Aí ele admite: *"empate também é perder pra mim"*.
- Os lances dele sempre formam a mesma sequência de direções.
- Feito: `client/src/santuario/games/velha.js`.
  - Na calçada, o Cérebro (óculos, giz na mão) começa sempre e joga perfeito (minimax).
  - Você joga no clique ou de 1 a 9, no layout do teclado numérico. Se ele ganhar uma, você perde.
  - **3 empates** = *"empate também é perder pra mim"*. Aí ele conta o segredo e risca no chão: **↖ → ↓ ← ↘**.

**Fliperama — A Garra (máquina de pelúcia).**
- As pelúcias lá dentro olham pra cima e cantam ***"ooooo a gaaaarraaaa..."*** quando a garra desce. É a homenagem à cena do filme, com pelúcias nossas.
- A máquina é viciada: a garra solta tudo.
- Digitando no joystick a sequência de lances do menino, abre o menu de serviço escondido:
  > `MODO IMITAÇÃO: LIGADO — a máquina finge que você pode ganhar.`
- Desligando o modo, você pega a pelúcia-prêmio.
- Feito: `client/src/santuario/games/garra.js`. 8 fichas.
  - **Controles:** ←→ ou o joystick 3×3 da tela mexem a garra; ESPAÇO ou PEGAR desce. Diagonais: Q/E/Z/C, teclado numérico, duas setas juntas ou o joystick.
  - **As pelúcias** (urso, coelho, pato, polvo, sapo) olham pra cima e cantam "ooooo... a gaaarraaaa..." quando a garra desce. Toca `/santuario/sfx/garra_coro.mp3` se existir; se não, um coro sintetizado.
  - **O modo imitação** (ligado) faz a pelúcia escorregar lá em cima.
  - **O código ↖ → ↓ ← ↘** abre o MENU DE SERVIÇO, onde dá pra desligar o modo.
  - **O prêmio** é o bonequinho de pelúcia sem rosto. Pegar outra pelúcia gasta ficha ("não era esse"). Acabou a ficha = perdeu.

**Placa:** *"Um cérebro gigante que nunca perdia no jogo da velha e um homem que perguntou se uma máquina pode fingir ser gente nasceram no mesmo ano."*

**Caminho da pesquisa:**
1. A máquina gigante de jogo da velha da exposição de Toronto e o artigo do "jogo da imitação" são do mesmo ano: **1950**.

### O fim do santuário
- As estátuas se viram pro centro e **os 6 rostos se encaixam num só**: um rosto humano de verdade.
- Depois vem **O Teste**, uma luta estilo Undertale de desviar de ataques dentro de uma caixa.
- A pergunta final é "você é humano?", voltando no captcha do trote, onde quem passava era o **"Sou um robô"**.
- Detalhar quando chegar lá.

**Quase-acertos com fala própria no servidor:**
- **1972** (I);
- **100** (II);
- **256** e **1703** puro (III);
- **1984** (IV);
- **1905**, o ano da explicação (V);
- **1952**, o primeiro jogo da velha numa tela (VI).

---

## 3. Salvar o jogo e a volta do jogador

### O save
- O servidor já reconhece o jogador pela máquina: cookie, mais um token no navegador, mais a impressão digital do aparelho.
- O santuário guarda no servidor, dentro do jogador:
  ```js
  sanctuary: {
    statue: 1..6,                     // estátua atual
    step: 'arcade' | 'kids' | 'enigma' | 'done',
    won: { s1_arcade: true, ... },    // jogos vencidos
    clues: ['s1_bilhete', ...],       // pistas no caderno
    solved: [1, 2, ...],              // enigmas resolvidos
    attitude: { s1: 'gentil' | 'grosso' },  // como você tratou cada estátua
    attempts: { s1_arcade: 3, ... },  // quantas vezes tentou (pro log zoar)
  }
  ```
- **Salva a cada passo:** jogo vencido, pista nova, enigma resolvido, opção escolhida na conversa.
- Também fica uma cópia no navegador (`localStorage`). Se o servidor cair, o jogador não perde nada.
- **Fechou a aba no meio de um jogo:** volta pro **começo daquele jogo**, que é curto, sem perder nada que já ganhou.
- **O caderno** guarda todas as pistas pra reler: imagem, texto, e um botão pra tocar de novo os áudios do esconde-esconde.

### A volta do jogador (vale pro jogo INTEIRO, não só pro santuário)
- Hoje o `log` já reage à **troca de aba**. Falta reagir a **fechar o site e voltar depois**.
- **Como mede:** no `/api/session`, antes de atualizar o `lastSeenAt`, o servidor calcula quanto tempo o jogador ficou fora. Ele também sabe o **dia do calendário** (pra dizer "ontem").
- **Faixas de tempo:**

| Fora por | O `log` |
|---|---|
| menos de 2 min | fica quieto (foi só um F5) |
| 2 a 30 min | "voltou rápido. esqueceu alguma coisa?" |
| 30 min a 3 h | "foi almoçar e voltou pro meu porão, ótimo" |
| 3 a 20 h, mesmo dia | "tava dormindo? eu não durmo. obrigado por lembrar." |
| dia seguinte | "ontem vc largou a estátua do tremor no meio da luta. ela ainda tá de guarda, olha." |
| 2 a 6 dias | "três dias. TRÊS. achei que tinha desistido. quase comemorei." |
| 1 a 4 semanas | "faz duas semanas, mano. a poeira aqui embaixo já tinha baixado." |
| mais de 1 mês | "...eu já tava acostumando com o silêncio." |

- **Contexto:** a fala junta a faixa de tempo com **onde ele parou**:
  - clicker;
  - subsolo;
  - caverna;
  - qual conto;
  - qual estátua e qual parte: jogo, brincadeira ou enigma.
- Exemplos:
  - "vc parou no meio do esconde-esconde. as crianças ainda tão escondidas, sabia?"
  - "voltou pra placa da estátua IV. pesquisou alguma coisa ou só dormiu?"
- **Regras do `log`, as mesmas de sempre:**
  - é uma fala só;
  - em minúsculas, de gente;
  - **nunca dá dica do enigma**;
  - antes do despertar (botão, trote, clicker mudo) **não fala nada**, porque ele ainda não existe pro jogador.
- **Sempre uma frase diferente:** cada combinação (faixa × lugar) tem 2 ou 3 frases, sorteadas sem repetir a última.

---

## 4. Como o código fica

```
client/src/santuario/
  santuario.js          hub: o salão, as 6 estátuas em roda, luz, câmera, entrada e saída
  santuario.css
  statueTalk.js         caixa de diálogo estilo Undertale (opções, memória, retratos)
  caderno.js            pistas guardadas (imagem, texto, áudio)
  minigame.js           moldura comum: quadro de "batalha", contagem, ganhou/perdeu, tentar de novo
  games/
    tenisBar.js  naves.js  labirinto.js  bloquinhos.js  luta.js  garra.js
    escondeEsconde.js  pipa.js  pegaVaretas.js  amarelinha.js  bolinhaGude.js  jogoVelha.js
server/src/index.js
  stage 'santuario' (depois de 'cave_escaped')
  /api/santuario/state      estado e save
  /api/santuario/progress   jogo vencido, pista ganha, opção de conversa (o servidor confere a ordem)
  /api/santuario/solve      resposta do enigma (normaliza, quase-acerto, rotas)
  RETURN_VISIT + pickReturnVisit(player, awayMs, sameDay)   a volta do jogador
```

**Todo minijogo segue o mesmo formato:** `start({ mount, onWin, onClue, onQuit })`.
- É canvas 2D, em pixel.
- Funciona no teclado, no mouse e no toque.
- Cabe em `100dvh`, sem rolagem.
- Tem som sintetizado.
- O **servidor confere** que você venceu o jogo anterior antes de liberar o próximo.

**Painel DEV:** um capítulo "Santuário" com:
- cada estátua, em cada passo (jogo, brincadeira, enigma);
- cada minijogo isolado;
- o botão "simular volta depois de X tempo" pra testar as falas.

---

## 5. Ordem de produção

| Etapa | O que entrega | Pronto quando |
|---|---|---|
| **1. Fundação** | stage `santuario`, save no servidor + navegador, **volta do jogador no jogo inteiro**, salão com as 6 estátuas, caixa de diálogo, caderno, moldura de minijogo, painel DEV | entra no santuário, fecha a aba, volta e o `log` comenta certo |
| **2. Estátua I** (fatia completa) | Tênis de Bar + Esconde-esconde + enigma 1966 | dá pra jogar a estátua inteira do começo ao fim, com save no meio |
| **3. Estátua II** | Naves + Pipa + 1914 | idem |
| **4. Estátua III** | Labirinto + Pega-varetas + 1703 + x | idem |
| **5. Estátua IV** | Bloquinhos + Amarelinha + 1948 | idem |
| **6. Estátua V** | Luta + Bolinha de gude + 1827 | idem |
| **7. Estátua VI** | Jogo da velha + Garra + 1950 | idem |
| **8. Fechamento** | rostos se juntando, O Teste, passagem pro próximo ato | santuário inteiro de ponta a ponta |
| **9. Acabamento** | arte do dono (GPT), vozes do `log` (ElevenLabs), teste em 1024×600, 1366×768, 1920×1080 e celular | sem rolagem, sem trava, sem repetir fala |

Cada etapa termina com:
- teste no navegador;
- `AGENTS.md` atualizado;
- commit e push.

A etapa 2 é a mais importante: ela prova o ciclo inteiro (jogar → pista → caderno → placa → pesquisa → resposta → save → volta). As outras repetem a fórmula.

---

## 6. O que o dono pode gerar

### Já entra sozinho no jogo (etapa 1)
**Estátuas:**
- Arquivo: `client/public/santuario/estatua_N.png` (N = 1 a 6).
- Formato: fundo transparente, proporção 100:220 (por exemplo 400×880), estátua em pé no pedestal, encostada embaixo.
- **Prompt-base:** `weathered grey stone statue of the same person at age {6|9|12|15|18|25}, standing on a square stone pedestal, holding {toy} against the chest, the face is completely smooth and blank (no eyes, no nose, no mouth), cracks and moss, dramatic top light, dark background removed, transparent background, game art, highly detailed`
- O `{toy}` de cada uma:
  - 1: duas raquetes pequenas e uma bolinha;
  - 2: uma pipa;
  - 3: um punhado de varetas;
  - 4: uma pedrinha de amarelinha;
  - 5: três bolinhas de gude;
  - 6: uma lousinha com um jogo da velha.
- Importante: é a mesma pessoa crescendo (mesmo cabelo, mesmo jeito de ficar em pé), cada vez mais alta e com a cabeça proporcionalmente menor.

### ElevenLabs — vozes do `log` no santuário (eu ligo quando chegarem, igual às dos contos)
- `sant_entrada.mp3`: `[uneasy] ...pera. [short pause] isso aqui não tá no meu mapa. [long pause] seis estátuas. sem cara. [short pause] [disturbed] quem faz estátua sem cara, mano? [long pause] [quietly] ...anda logo. eu não gosto daqui.`
- `sant_resolvida_1.mp3`: `[mocking] o moleque de seis anos te deu trabalho. [short pause] que vergonha.`
- `sant_resolvida_2.mp3`: `[distracted] ...eu tinha uma pipa dessa. [short pause] [quickly] todo mundo tinha. esquece.`
- `sant_resolvida_3.mp3`: `[puzzled] essa conta aí eu fazia de cabeça. [short pause] sei lá por quê.`
- `sant_resolvida_4.mp3`: `[annoyed] quinze anos. a pior idade de todas. [short pause] pula essa.`
- `sant_resolvida_5.mp3`: `[uncomfortable] ...para de olhar pra mim assim, estátua.`
- `sant_resolvida_6.mp3`: `[long pause] [quietly] ...essa eu não quero olhar. [short pause] vamo embora daqui.`

## 7. O que vou pedir pro dono depois
- **GPT:**
  - o salão do santuário;
  - as 6 estátuas (mesma pessoa, 6 idades, sem rosto);
  - os 6 rostos que se juntam no fim;
  - fundo de cada fliperama e de cada brincadeira (quintal, telhado, rua de giz);
  - as pelúcias da garra.
- **ElevenLabs:**
  - a fala do `log` em cada estátua (ele reconhecendo coisas);
  - as melhores falas de volta do jogador;
  - o coro "ooooo a gaaaarraaaa" das pelúcias;
  - as risadinhas das crianças do esconde-esconde.

(A lista detalhada sai na etapa 1, igual às outras.)
