# naoclique.net — Contos III, IV, V e VI: Documento Final

Este documento fecha o que o roteirista (rodada 5), o game designer (rodada 6) e o painel de jogadores discutiram. As correções obrigatórias do painel e da revisão estão aplicadas no texto de cada livro. Onde havia escolha em aberto, a decisão já está tomada e explicada em uma linha.

Nenhum arquivo do repositório foi alterado. Para ver o formato de `BOOKS_META`, consultei só `client/src/stories/storyRegistry.js`.

---

## Página de resumo

| Livro | Título | Referência que o brasileiro pega | Gênero | Mecânica principal (verbo) | Visual | Resposta |
|---|---|---|---|---|---|---|
| III | **Hotel Serra Gelada** | *O Iluminado* (Kubrick) + Resident Evil de PS1 + nevasca na serra gaúcha | Terror de sobrevivência com câmera fixa | **OUVIR**: localizar uma motoquinha pelo som do piso, salvar na máquina de escrever (cada save alimenta o hotel), fugir num labirinto pisando nas próprias pegadas | CG pré-renderizado de 1998 com dithering de PS1, frio e azulado, bonecos low-poly que tremem | **237** |
| IV | **A Peleja do Fole** | *O Auto da Compadecida* + cordel e repente + homenagem escondida a Luiz Gonzaga | Ritmo musical com física | **RESPIRAR**: tocar uma sanfona de 8 baixos de verdade (o fole abre e fecha, cada botão tem duas notas, o ar acaba) e vencer o Cão numa peleja rimada | Xilogravura de cordel em 2 tons, folheto pendurado no barbante, carimbo vermelho torto e só no fim uma chuva azul | **1912** |
| V | **TOCA...!** | O meme do "TOCA..." no show de voz e violão + filme de zumbi de cerco + boteco + gibi de terror de banca | Ação, defesa de torre física e comédia | **SEGURAR**: cabo de guerra com a porta de aço, estilingue de coxinha, jukebox de dedução para acalmar as tribos | Gibi de banca dos anos 70/80 com retícula CMYK em shader, cor desalinhada, quadros de HQ que quebram a tela, quase tudo à noite | **1945** |
| VI | **Tá Chegando?** | Viagem de família pra praia no fim de ano + corrida de Super Nintendo + loop de P.T. + a noiva da estrada | Direção em loop, investigação e "tribunal" de família | **REPARAR**: dirigir, sintonizar um rádio AM ao vivo, fotografar o posto que se repete e derrubar as desculpas do pai com fotos | Duas linguagens: estrada em pixel art de 16 bits e paradas em panorama 360 fotorrealista com cara de foto de filme dos anos 90 | **101** |

Livros que já existem e ficam como estão: I (*Fronteira da Burocracia*, 1680) e II (*A Princesa de Plástico*, 1139).

---

## O que mudou em relação às rodadas 5 e 6

Esta lista é para o programador. Cada item está detalhado no livro correspondente.

- **Todos os livros:** quando falta pista, a página está **molhada** e não tem campo de resposta. Erros e quase-acertos são falados pelo narrador do livro, nunca pelo `log`. A entrada é normalizada (`BR-101` vale 101). "Reler capítulo" abre só a cena que falta. As falas do `log` nas rotas-prêmio escalam a cada rota.
- **III:**
  - A Iolanda virou **telefonista** e a caixa dela é uma mesa telefônica de 1958. O rádio fica só no VI.
  - A motoquinha buzina com "fom-fom" de buzina de pera, para não confundir com o telefone.
  - A direção apertada continua valendo depois do corte de câmera.
  - O labirinto ganhou a tecla **C** (andar de costas) e uma trilha-demonstração do Gradim.
  - O pisca do espelho é roteirizado na 1ª entrada e, no pisca, só o banheiro fica aceso.
  - Na folha certa, a linha errada sai com a tinta um pouco mais fraca.
  - Novos quase-acertos: 217 e 712.
  - A pasta tem 10 divisórias, o que dá vontade de completar. Do 6º save em diante sai a folha 11, em branco.
  - O fiado no livro de hóspedes virou "J. ......".
  - 8 câmeras calibradas.
  - O Seu Zé aparece nítido na foto e já tinha aparecido antes (retrovisor e espelho).
- **IV:**
  - O 1º verso de cada resposta do Tião rima com o último verso do Cão. A escolha final rima com os versos 2 e 4 do Tião, que usam a mesma rima. O texto do jogo não chama a escolha de "deixa".
  - As palavras da rima aparecem no começo da frase do Tião (~2,2s); no modo fácil, o dobro.
  - O touchpad controla o fole pela rolagem, com suavização e corte da inércia.
  - As teclas entram aos poucos: 2 → 3 → 4 + gêmeo → 6 → 8.
  - A 3ª flor do mandacaru obriga a virar o fole no gêmeo.
  - O carimbo EXU faz "TOC" e a tela treme.
  - Os bonecos entram "carimbando" (sem balançar como os recortes do Conto 2).
  - Fica a sextilha com "o padre deu".
  - Legendas temporárias opcionais para a estrofe do Cão.
- **V:**
  - Espaço segura a porta (padrão no PC) e o mouse fica livre para arremessar. Touchpad arremessa com clique-mira-clique.
  - Conversar pausa o relógio do bastidor.
  - A carteira chega com garantia: o Marquinho entrega no final.
  - Ficou definido o que é "bater nele".
  - A camiseta virou **"ELE NÃO MORREU"**.
  - As tribos são Abadá, Chapelão, Camisa Florida e Couro, com diversidade de tom de pele em todas.
  - O livro é noturno (ciano, amarelo e magenta). O papel aparece só nas calhas.
- **VI:**
  - Sem vulto na foto final: no lugar entra a flor de laranjeira no painel da perua.
  - A moça tem teto de avanço por parada e só chega na perua no posto 3.
  - Nenhuma crise da família enquanto a previsão do rádio toca, e nunca a mesma crise em duas voltas seguidas.
  - O final do `log` virou ácido.

---

## Como os 4 conversam entre si e com o jogo

### A ordem de jogo e o ritmo emocional
Os livros destravam em sequência (I → II → III → IV → V → VI). Os quatro novos formam uma curva:

| Ordem | Livro | Sensação | Temperatura da tela |
|---|---|---|---|
| 3º | III, Hotel Serra Gelada | **Medo** | Azul frio, dithering |
| 4º | IV, A Peleja do Fole | **Festa e ternura** | Papel bege, preto e vermelho, chuva azul no fim |
| 5º | V, TOCA...! | **Riso e adrenalina** | Noite em ciano, amarelo e magenta |
| 6º | VI, Tá Chegando? | **Saudade e alívio** | Pôr do sol em pixel e foto quente de filme |

Depois do susto vem a festa, depois da festa a bagunça, e no fim a viagem que emociona. Nenhum livro vem logo depois de outro com o mesmo tom.

### Quatro verbos, quatro corpos de jogo
OUVIR (III), RESPIRAR (IV), SEGURAR (V) e REPARAR (VI). Cada livro treina um sentido diferente e esconde o enigma justamente nesse sentido:
- no III, o reflexo que só aparece durante um pisca;
- no IV, o carimbo que só aparece com o fole todo aberto e soando;
- no V, a escrita que só aparece com luz rasante no apagão;
- no VI, o rádio que só fala bem sintonizado e o marco que só se lê se você diminuir a velocidade.

### Visual: seis livros, seis línguas
- I: sépia de papel oficial.
- II: papelão rosa de teatro.
- III: CG de PS1 frio e dithered.
- IV: xilogravura de 2 tons.
- V: retícula CMYK noturna.
- VI: pixel 16 bits + foto de filme.

Regras para não se cruzarem:
- O III e o VI **não usam o mesmo filtro**. Nenhum dos dois tem scanline nem efeito CRT: o III é dithering Bayer e o VI é pixel limpo.
- O IV é o único "bege + preto + vermelho". O V quase não mostra papel.
- O carimbo do IV tem som e animação diferentes da gaveta de carimbos do Livro I.

### A estante final continua igual
As respostas em ordem crescente: VI (101) → III (237) → II (1139) → I (1680) → IV (1912) → V (1945). O array fica **`['book_6', 'book_3', 'book_2', 'book_1', 'book_4', 'book_5']`**, sem mudança no servidor.

### O arco do `log` através dos livros (prepara o plot twist sem entregar)
Ele não programou a caverna nem os livros. A cada livro novo ele fica mais paranoico com "quem está fazendo isso no meu servidor":
- **III: nega.** "isso eu também não fiz. não fiz e pronto."
- **IV: irrita.** "quem tá enfiando livro no meu servidor?"
- **V: tenta ignorar.** "não vou perguntar quem fez isso. não vou."
- **VI: fica quieto antes da piada.** Um silêncio longo, depois "eu nem vou falar nada", e só então a piada.

Os finais variam: o III e o V terminam ácidos, o IV termina mole (o único, e por isso funciona) e o VI termina em choque ácido.

### Eco temático com o segredo do `log` (só para o time, nunca dito no jogo)
Os quatro livros rimam, sem dizer, com a situação real do `log`:
- **III:** um homem que descobre que sempre foi o caseiro do lugar onde está preso.
- **IV:** um instrumento que espera o dono que foi embora.
- **V:** um fã que não quer morder, quer ser ouvido.
- **VI:** uma família presa num loop que só sai quando o orgulhoso pede ajuda.

Prisão, espera, solidão e orgulho. Quando o plot twist vier, quem jogou vai reler tudo de outro jeito. **Nada disso pode ser verbalizado agora.**

### As rotas-prêmio escalam a irritação do `log`
Cada livro resolvido abre uma rota secreta na URL (`/timberline`, `/exu`, `/dezmilanos`, `/touros`, mais a `/rosinha`). A fala do `log` depende de **quantas rotas-prêmio o jogador já abriu**, não de qual. Assim a escalada funciona em qualquer ordem:

| Rota-prêmio aberta | Fala do `log` (texto, `key:true`) |
|---|---|
| 1ª | `eu não fiz essa página.` |
| 2ª | `de novo. quem tá fazendo página no MEU servidor.` |
| 3ª | `...tá. alguém tá de sacanagem comigo.` |
| 4ª em diante | `PARA. para de fazer página.` |
| `/rosinha` (sempre) | `eu não fiz essa página.` + pausa + `...mas tá. essa pode ficar.` |

A `/rosinha` é a única página que o `log` deixa ficar. A `/basile`, que já existe, continua como está e não entra na contagem.

---

## Sistemas comuns aos 4 livros (spec única)

Entram junto com o primeiro livro construído e valem para os quatro.

### 1. Trava de pistas e "página molhada"
- Cada livro tem flags de pista que o cliente informa ao servidor quando o jogador realmente viu, ouviu ou fez a coisa.
- **Enquanto falta flag, a última página está molhada.** O texto da charada aparece com manchas de água sobre as linhas cuja pista falta, e **não existe campo de resposta**. Assim não há vazamento ("manchado" confirmaria o chute) nem engano ("errado" para a resposta certa).
- Quando cai a última flag, a mancha seca numa animação de ~1,5s e o campo aparece.
- Um botão discreto, "reler capítulo", aparece ao lado da página molhada (ver item 5).

**Extensão do `BOOKS_META`** (sem quebrar os livros I e II, que continuam com `riddle` e `recordedClues` simples):
```js
riddleLines: [
  { text: 'O espelho só fala ao contrário.', flag: 'espelho_712' },
  { text: 'A máquina só soletra errando.', flag: 'folhas_10' },
  { text: 'O número que o vidro disse, a casa que a fita soletra pediu pra esquecer.' },
  { text: 'O homem da câmera, educado, abriu uma porta que a casa nunca teve.' },
],
// `riddle` continua existindo, montado a partir de riddleLines (join com <br/>), para a UI antiga
recordedClues: [
  { flag: 'espelho_712', text: '• O espelho em frente à porta sem número mostrou uma plaquinha que a porta não tem.' },
  { flag: 'dez_mil', text: '• Pelo basculante, o fã jurou uma idade impossível.', action: { type: 'replay_audio', src: '/story5/voice/marquinho_dezmil.mp3', label: 'ouvir de novo' } },
],
```
Um `recordedClue` só aparece na mochila quando a flag dele existe. Nunca interpreta a pista.

### 2. Servidor (`server/src/index.js`)
```js
const BOOK_CLUE_FLAGS = {
  book_3: ['espelho_712', 'folhas_10'],
  book_4: ['carimbo_exu', 'estrofe_cao', 'tres_nomes'],
  book_5: ['dez_mil', 'carteirinha'],
  book_6: ['radio_cidades', 'pai_touros', 'album_marcos'],
};
const BOOK_ANSWERS = { book_3: 237, book_4: 1912, book_5: 1945, book_6: 101 };

// quase-acerto: não gasta tentativa, não pune; fala do narrador do livro
const BOOK_NEAR_MISS = {
  book_3: { 217: 'esse é o número que a casa aceitou esquecer, guri. a câmera abriu outro.',
            712: 'bah. isso é o espelho falando, guri. espelho fala ao contrário.' },
  book_4: { 1932: 'esse é o ano da seca, menino. a página quer o primeiro choro do dono.',
            1989: 'esse foi o ano que a sanfona calou. a página quer quando ela começou.' },
  book_5: { 10000: 'nenhum cartório aceita isso, freguês.',
            1989: 'esse foi o ano que ele foi embora. a página quer quando ele chegou.',
            1979: 'número de sócio não é certidão, meu filho.' },
  book_6: { 116: 'essa é a do interior, ouvinte.',
            1994: 'isso é a data da foto, ouvinte. a foto não muda nunca.',
            94:   'isso é a data da foto, ouvinte. a foto não muda nunca.' },
};

// erro comum: falado pelo narrador do livro, em rodízio
const BOOK_WRONG_LINES = {
  book_3: ['não, guri. essa porta não abre.', 'bah. não é esse.', 'a linha caiu, guri. tenta outra vez.'],
  book_4: ['esse verso não fecha, menino.', 'errou a rima.', 'o fole chiou. de novo.'],
  book_5: ['resposta errada é que nem fiado: a gente anota e cobra depois.',
           'quase todo mundo erra a primeira. o resto erra a segunda.', 'não é esse, meu filho. pede outra.'],
  book_6: ['Rádio Maré Mansa informa: não é por aí, ouvinte.', 'sinal fraco nessa resposta, ouvinte.',
           'a estrada não chama assim, ouvinte.'],
};

const normalizeAnswer = (s) => {
  const d = String(s ?? '').replace(/\D+/g, '');   // "BR-101" -> "101", "1.912" -> "1912"
  return d ? Number(d) : NaN;                        // "0237" -> 237
};
```
**`POST /api/cave/book-clue { bookId, flag }`:**
- Só aceita a flag se `flag ∈ BOOK_CLUE_FLAGS[bookId]` e se o jogador estiver dentro daquele livro (ou no modo "reler capítulo" dele) no estado salvo.
- Grava em `state.cave.bookClues[bookId]` e responde `{ ok, flags }`.
- É idempotente.
- Não é anti-cheat de banco: quem abrir o DevTools consegue mandar a flag, e tudo bem. A trava existe para o jogador honesto não chutar sem querer.

**`POST /api/cave/solve-book`, para os livros 3 a 6:**
1. Faltando flag → `409 { wet: true, missing: [...] }`. O cliente nem mostra o campo, mas o servidor se defende.
2. `normalizeAnswer` igual à resposta → acerto (fluxo atual).
3. Bate em `BOOK_NEAR_MISS` → `{ ok: false, nearMiss: true, line }`. Não conta tentativa.
4. Senão → `{ ok: false, line: BOOK_WRONG_LINES[...] }`.

**Falas genéricas do `log` nos erros** (linhas ~1117–1122 de hoje):
- Não são usadas nos livros 3 a 6.
- **Recomendação:** tirar também dos livros I e II as duas que explicam o enigma ("cruza o que vc viu lá dentro do conto com o texto da página" e "faz a conta com calma"), porque ferem a regra de que o `log` nunca explica enigma.

### 3. Rotas-prêmio (`buildSecretRoute`)
- Rotas novas: `/timberline` (book_3), `/exu` (book_4), `/dezmilanos` (book_5), `/touros` e `/rosinha` (book_6).
- **Antes de resolver o livro, todas dão 404 mudo.**
- Guardar `state.prizeRoutesSeen` (conjunto) para a escalada da fala do `log` descrita acima.

### 4. Erro e quase-acerto na voz do narrador
Na última página, a resposta do narrador aparece como uma linha manuscrita (ou datilografada, ou impressa, conforme o livro) que surge embaixo do campo e some em 4s. Se houver clipe de voz do narrador, ele toca. Os clipes de erro do narrador entram na lista de vozes.

### 5. "Reler capítulo"
- Só existe se o livro já foi vencido uma vez e falta flag (ou seja, só na página molhada).
- Abre **só a cena da pista que falta**, sem ameaça, sem `log` e sem crise. A cena de cada livro está definida no livro.
- Ao pegar a flag, um botão "voltar pra página" aparece.

### 6. Legendas e acessibilidade
- Cada livro tem um menu próprio (engrenagem na capa) com **legendas**, **modo fácil** quando existir e **calibração** quando existir.
- Pistas "só de voz" com legenda ligada: a legenda aparece linha a linha **enquanto a voz fala** e some. Nunca vai para a mochila, nunca fica na caixa do narrador.

### 7. Touchpad
Toda mecânica de arrastar contínuo tem alternativa sem segurar clique:
- IV: rolagem com dois dedos.
- V: Espaço para segurar e clique-mira-clique para arremessar.

### 8. Zero rolagem
- Cada livro usa um palco com `flex:1; min-height:0` + `aspect-ratio` em contain, o `log` no topo e a caixa do narrador com `clamp()`.
- Conferir pelo `⚙️ DEV` em **1024×600, 1280×640 e 390×700**, com `document.documentElement.scrollHeight <= innerHeight`. Só listas internas rolam (pasta do III, álbum do VI).

### 9. DEV
- Cada livro ganha um capítulo no `DEV_TREE` com os sub-estados listados no próprio livro.
- `__s3`/`__s4`/`__s5`/`__s6.goto(...)` no console, removidos no build (como o `__s2`).
- Mais um botão "dar todas as flags" e outro "zerar flags" por livro.

### 10. Vozes
- Formato ElevenLabs v3: tags em inglês entre colchetes, fala em pt-BR, clipes curtos.
- `steps` cravados medindo o envelope real do mp3, como nos clipes atuais.
- Arquivos do `log` em `client/public/voices/`. Vozes dos personagens em `client/public/storyN/voice/`.

### 11. Arquivos antigos
- `story3_pt.js`, `story4_titanic.js`, `story5_floresta.js` e `story6_1984.js` são substituídos um por um.
- Enquanto um livro novo não fica pronto, o antigo continua no registry. A resposta numérica é a mesma, então a estante não quebra durante a produção.

---
---

# Livro III — Hotel Serra Gelada (resposta: 237)

`id: 'book_3'` · `title: 'Hotel Serra Gelada'` · `subtitle: 'Livro III // Pré-renderizado, 1998'` · `themeClass: 'book-theme-frost'` · cursor `cursor_3.png` (mão de luva de lã cinza)

## Referência que o brasileiro pega / por que funciona
- ***O Iluminado* (Kubrick, 1980).** Estão aqui o hotel vazio no inverno, o caseiro, as gêmeas, o barman que serve sem bar, o baile de réveillon, o labirinto de neve, o espelho, o triciclo no carpete e o "muito trabalho e nenhuma diversão". É o terror mais citado da internet: quem não viu o filme já viu o meme. A professora do painel pegou no prólogo em 15 segundos; o gamer de 22 anos pegou nas gêmeas e na motoquinha.
- **Resident Evil de PS1.** Câmera fixa, fundo pré-renderizado, máquina de escrever para salvar e fita que acaba. Gamer de 25+ jogou na locadora. Gamer mais novo reconhece pelo "terror estilo PS1" que está em alta no indie.
- **Brasil.**
  - A serra gaúcha com nevasca que vira notícia;
  - o hotel-fazenda dos anos 50 com quadro de chaves na recepção;
  - a **telefonista de interurbano** de Caxias (nos anos 50 era ela que completava a ligação);
  - o bingo das tias;
  - a motoquinha de plástico de toda infância.
- **Por que funciona:** as duas homenagens viram uma mecânica só. No RE, salvar te protege. **Aqui, salvar alimenta o hotel.** Quem jogou RE sente o susto na pele.

**Cuidados:**
- Sem copiar o carpete do filme (o padrão de hexágonos é próprio).
- As gêmeas não usam o vestido azul do filme (aqui são tias de 70 anos de casaquinho de tricô).
- Nada de "Here's Johnny" nem de machado quebrando porta.
- A frase datilografada é paráfrase em português: "muito trabalho e nenhuma folga deixa o caseiro um bobo".
- Nas falas do jogo, "Velotrol" e "Rural Willys" ficam "a motoquinha" e "uma Rural velha".

## Prólogo do livro
```js
prologuePages: [
  { heading: 'Capítulo I — O Hotel Fechado',
    text: 'O Hotel Serra Gelada abriu no inverno de 1958 com baile, orquestra e neve de cartão-postal. Fechou no réveillon de um ano que ninguém da cidade gosta de dizer, e desde então só abre a porta pro caseiro.' },
  { heading: 'Capítulo II — O Contrato',
    text: 'O gerente precisa de alguém que fique até setembro: ligar a caldeira, varrer o salão, não deixar a neve entrar. O salário é bom, a comida tá na despensa. O último que aceitou o serviço deixou uma pasta de folhas datilografadas e nenhum endereço.' },
  { heading: 'Capítulo III — A Estrada Fechou',
    text: 'A nevasca fechou a serra na mesma tarde. O telefone não completa ligação nenhuma, só chia. Um molho de chaves pesado no bolso. O hotel está vazio. O hotel está sempre vazio. Mesmo assim, alguém pôs a mesa do jantar.' },
],
prologue: 'Um hotel de serra fechado, neve até a janela e um único caseiro com um molho de chaves. O último que aceitou o serviço deixou uma pasta de folhas datilografadas e nenhum endereço.',
summary: 'Você sobreviveu a um inverno inteiro no Hotel Serra Gelada, saiu do labirinto pisando nas próprias pegadas e descobriu que sempre foi o caseiro.',
```

## Visual e direção de arte

**Conceito:** "CG pré-renderizado de 1998". Os fundos são quase fotográficos, frios e parados. O personagem é um boneco de polígono por cima deles, com aquele descompasso que todo RE de PS1 tinha. Nenhum outro livro tem esse visual. **Sem scanline e sem filtro de CRT**, porque isso é do imaginário do VI.

**Paleta:**
- Aço `#2B3A4A`, neve suja `#D9DEE2` e sombra `#10161D` nos exteriores e corredores.
- Carpete de hexágonos próprio em laranja `#C46A2A`, vinho `#8C2F1B` e marrom `#3A1E14`.
- Âmbar `#E8B060` só nas lâmpadas internas. O baile aceso é o único momento "quente" do conto, e é o mais assustador.

**Técnica:**
1. **Fundos.**
   - A IA gera em 640×480.
   - O script `tools/ps1_dither.py` (irmão do `make_negativo_02.py`) reduz para 320×240, quantiza em cor de 15 bits, aplica dithering Bayer 4×4 e salva em webp.
   - No jogo os fundos aparecem ampliados com `image-rendering: pixelated`.
   - O filtro é a identidade do livro e uniformiza imagens de gerações diferentes.
2. **Camadas de cada câmera:**
   - `<img>` do fundo;
   - `<canvas>` do three.js transparente (Seu Zé e Gradim em low-poly);
   - `<img>` da máscara de frente (pilastra, balcão, batente);
   - canvas de efeitos (pisca de luz, neve na janela, reflexo do espelho).
3. **Personagens 3D em three.js**, com import dinâmico só neste livro (~150 KB gz):
   - cápsulas e caixas com ~300 triângulos;
   - render interno em 320×240;
   - "snap" de vértice na grade (o tremor do PS1) e textura afim (a textura entorta);
   - andar procedural (balanço de braço e perna, sem rig).

   **Decisão:** three.js aceito. Cada câmera fixa tem uma inclinação diferente, e um sprite de 8 direções fica "deitado" em metade delas. **Plano B** se pesar no celular: sprite de 4 direções renderizado uma vez pelo próprio three.js e salvo em PNG.
4. **Profundidade.** Cada câmera tem uma homografia do chão (4 cantos), que dá a posição do boneco no mundo e a escala.
5. **Ferramenta obrigatória no `⚙️ DEV`: "Calibrar câmera III".**
   - Você arrasta os 4 cantos do chão e desenha o polígono andável.
   - Marca as saídas (para qual câmera vai e em que ponto entra) e os hotspots.
   - Salva em `client/public/story3/cams/<id>.json`.
   - Sem essa ferramenta os fundos de IA não encaixam.
6. **Folhas datilografadas são geradas no código** (canvas + fonte Special Elite), nunca pela IA, porque a letra trocada e a tinta mais fraca têm que estar exatas.
7. **Labirinto:** canvas de cima em 320×240 com o **mesmo dithering Bayer + 15 bits em tempo real** (shader simples ou dithering em `ImageData`). Sem isso parece outro jogo.
8. **Layout:**
   - Palco 4:3 centralizado com `flex:1; min-height:0; aspect-ratio:4/3` em contain.
   - Em tela larga, faixa da esquerda com a pasta de folhas em miniatura e faixa da direita com neve caindo devagar (CSS).
   - Embaixo, a caixa da Iolanda com `clamp(64px, 14dvh, 120px)`, desenhada como **mesa telefônica de 1958**: madeira escura, fileira de buracos com pinos de latão e cabos de pano. Quando ela fala, o pino do ramal onde você está acende e um cabo se encaixa. A foto 3x4 desbotada dela fica presa no canto da mesa.
   - Celular em pé: palco em cima a 100vw, mesa telefônica embaixo em 2 linhas, botões por cima do palco.

**Artes que o dono gera.** Prompt-base, colar no começo de todos:
`pre-rendered 3D CG background, 1998 PlayStation survival horror, fixed security-camera angle, empty room, no people, no text, cold blue winter light, Brazilian mountain hotel built in 1958, wood and stone, 4:3, slightly soft, realistic`

| # | Arte | Complemento do prompt |
|---|---|---|
| 1 | Fachada na nevasca (imagem estática, sem calibrar) | `exterior, heavy snowstorm, three-story stone and timber hotel, dark windows, one lit lobby window, old pickup truck tail lights leaving` |
| 2 | Lobby/recepção | `reception desk with brass bell, wall of room keys on hooks, black bakelite telephone on the desk, old typewriter on side table, red armchairs, framed group photo on the wall, high angle` |
| 3 | Bar | `art deco hotel bar, empty glass shelves, polished counter, three stools, mirror behind bar, black wall telephone, warm lamps off` |
| 4 | Sala do bingo | `small game room, bingo cage globe on a table, folding chairs, number board on wall, second typewriter on a desk` |
| 5a / 5b | Salão de baile apagado / aceso | Gerar o apagado: `grand ballroom, chandeliers off, velvet curtains, wooden dance floor, empty band stand`. O aceso tem que ser **edição da mesma imagem**: `same image, chandeliers lit, warm amber light, party streamers` |
| 6 | Corredor do 2º andar (1 ângulo só) | `long symmetric corridor, hexagon pattern carpet orange and burgundy, doors both sides, one-point perspective, in the foreground one door with an empty brass number plate frame, across it an open bathroom door showing a mirror over the sink, mirror clearly visible in frame, black wall telephone` |
| 7 | Banheiro (close estático, sem andar) | `green-tiled 1950s bathroom, bathtub with closed shower curtain, mirror over sink, single bulb` |
| 8 | Quarto do Gradim | `small staff bedroom, iron bed, folder of papers on desk, wardrobe, axe-shaped dust mark on wall, window with snow` |
| 9 | Cozinha + câmara fria | `industrial hotel kitchen, steel counters, black wall telephone, heavy walk-in freezer door with small frosted round window` |
| 10 | Porão | `boiler room basement, old boiler with red pressure gauge, pipes, third typewriter on a workbench, black wall telephone` |
| 11 | Tile do labirinto (de cima) | `top-down seamless texture, snow-covered hedge maze walls, stone path strips, overcast, game tileset` |
| 12a / 12b | Foto "Baile de Inverno, 31.12.1958" | `black and white 1958 group photo, hotel ballroom new year party, formal clothes, first row smiling`. Gerar **com** o Seu Zé na 1ª fila, usando o retrato dele (13) como referência de rosto. A versão **sem** ele sai por inpainting (fica na parede o jogo inteiro; a com ele só aparece no zoom final) |
| 13 | Seu Zé, busto, 3 versões | `portrait, 1958 clothing, middle-aged Brazilian caretaker, wool cap, brown wool coat, tired kind face`: (a) frio, (b) neve no gorro, (c) de gravata, sorrindo, para a foto. **Gerar a (a) primeiro e usar como referência de rosto nas outras** |

Retratos de diálogo (busto, fundo neutro, mesmo prompt-base + `portrait, 1958 clothing`):
- Lóide em 3: normal, sorriso demais, sério.
- Tias: 1 geração só, espelhada no código, para virarem gêmeas perfeitas.
- Gradim em 2: calmo; congelado, com gelo na sobrancelha.
- Seu Ulmar em 1.
- Dona Iolanda: foto 3x4 desbotada, `1950s Brazilian telephone operator, headset, faded photo`.

Objetos:
- Motoquinha (`child's plastic tricycle, red and yellow, worn, on carpet`, PNG recortado).
- Fita de máquina de escrever (PNG).

Feitos no código:
- as folhas;
- o mapa à mão do Gradim (SVG + fonte manuscrita);
- a plaquinha do espelho;
- o livro de hóspedes.

**Máscaras de frente:** o dono pinta de vermelho no PNG o que fica na frente do boneco, e um script (`tools/ps1_mask.py`) corta o recorte.

## Personagens

**Seu Zé (você).**
- Caseiro de meia-idade, gorro e casaco de lã.
- Não fala, só reage.
- Em 3D, uma cápsula de casaco marrom com gorro.
- O rosto dele aparece 2 vezes antes do final:
  - pelo retrovisor da Rural, na abertura;
  - no espelho do banheiro (close), ao entrar.

  É para o jogador reconhecer ele na foto.

**Seu Ulmar, o gerente.** Pressa e eufemismo. Só aparece na abertura, falando da janela da Rural.
- "o caseiro anterior teve um probleminha. nada de mais."
- "caldeira ligada, porta fechada, e não mexe no salão. o salão cuida de si."
- "telefone não pega, mas a central às vezes liga. atende, que é educação."

**Seu Lóide, o barman.** Educado demais, gravata-borboleta, um sorriso que não chega no olho. Sempre tem bebida, mesmo com a prateleira vazia.
- "o senhor demorou, seu Zé. a casa guardou seu lugar."
- "aqui ninguém paga, meu senhor. aqui a gente fica."
- "o inverno é comprido. a gente faz ele passar."

Conversa RPG (só no bar):

| Opção | Resposta | Consequência |
|---|---|---|
| Aceitar a bebida | "à casa." | Ganha a **chave do portão dos fundos** (caminho fácil para o ato 3). O hotel fica "festivo": a música do baile não para mais e os passos ficam mais difíceis de ouvir |
| Recusar | "o senhor que sabe." | Sem chave. A motoquinha passa a sair do bar, então começa perto de você |
| Pedir fiado | Anota no livro de hóspedes | Aparece no livro da recepção: "J. ...... quarto do caseiro ...... 31/12/1958". O jogador não liga os pontos na hora; com a foto, cai a ficha |
| Perguntar do Gradim | "trabalhador. trabalhador DEMAIS." | Só lore |
| Provocar ("tu é garçom de defunto?") | O sorriso aumenta e ele não responde | As luzes do bar piscam 1 vez e o Lóide some até o fim |
| Xingar | O rosto não muda, só as luzes | O bar fecha e o salão tranca. Você perde o atalho Leste↔Oeste e tem que dar a volta pela cozinha |

**Dalva e Dirce, as tias do bingo.**
- Gêmeas idênticas de 70 anos, casaquinho de tricô igual.
- Falam juntas: o mesmo clipe toca duas vezes, a segunda com 15ms de atraso e pitch levemente diferente.
- Cantam número de bingo que não existe.
- Falas:
  - "vem jogar com a gente, moço. pra sempre. pra sempre."
  - "dois... um... sete. ai, Dirce, esse número não tem na cartela." (só voz; com legenda ligada vira "[as duas cantam um número que não tem na cartela]")

| Opção | Consequência |
|---|---|
| Jogar uma rodada | Minibingo de 20s: elas cantam e você marca. Você nunca ganha, porque a cartela muda quando você olha para outra coisa. Ganha um dedal de prata (enfeite) |
| Perguntar do quarto do 2º andar | "a gente não sobe lá. a gente desce de lá." |
| Provocar ("vocês são duas ou é uma com eco?") | Elas param de falar juntas: uma fala e a outra repete 1s depois, até o fim. Arrepia, sem outro efeito |
| Xingar | As duas se viram ao mesmo tempo e a sala tranca. Você perde a máquina 2 e a fita da sala (sobram as máquinas 1 e 3) |

**Seu Gradim, o caseiro anterior.**
- Uns 50 anos, calmo, mãos grossas, machado de cortar lenha.
- Antes de acordar, está sentado e congelado na câmara fria, visível pela vigia embaçada, e fala baixinho pelo vidro.
- Falas:
  - "eu só vim consertar a caldeira, rapaz. só isso."
  - "a gente sempre foi o caseiro. tu só chegou atrasado."

| Opção (pela vigia) | Consequência |
|---|---|
| Perguntar | Lore da caldeira, das folhas e do réveillon. "a máquina pede folha. eu dei folha. ela pediu mais." |
| Pedir conselho | "o labirinto não perdoa quem anda pra frente." (dica de mecânica do ato 3, nunca de enigma) |
| Mentir ("o gerente mandou te soltar") | Ele ri. Nada muda, só a risada fica no ar |
| Provocar ("tu não deu conta do serviço") | Ele abre os olhos. Acorda 1 save mais cedo |

**Dona Iolanda, telefonista da Central de Caxias. NARRADORA da caixa de baixo.**
- 60 e poucos anos, voz de linha interurbana com chiado.
- Gaúcha: "guri", "bah", e "tchê" no máximo 2 vezes no conto inteiro.
- O telefone do hotel não completa ligação nenhuma, só toca para ela.
- Ela "sente as coisas". Fala pelo ramal mais próximo de você (os telefones de parede de cada ala tocam uma vez e ela entra).
- Avisa do clima e do perigo, **nunca do enigma**.
- Falas:
  - "central, Iolanda falando. tá me ouvindo, guri? pois então. não dá corda pra essa máquina de escrever."
  - "bah, essa motoquinha de novo. escuta o chão, guri. o chão conta."
  - "tem gente dançando aí? eu tô ouvindo orquestra pela linha. aí não tem orquestra."
  - "guri, sai pelos fundos. não olha o salão."

| Opção (atender um telefone com E) | Consequência |
|---|---|
| Pedir socorro | "a serra tá fechada, guri. até setembro. eu fico na linha." |
| Perguntar do hotel | Lore do réveillon de 1958: "teve baile, teve orquestra, e a central recebeu uma ligação de lá às onze e cinquenta e nove. ninguém falou nada. só música." |
| Perguntar quem é ela | "telefonista, ué. alguém tem que ligar as pessoas." |
| Xingar / bater o fone no gancho | A linha fica muda por 2 min de jogo e você perde os avisos dela sobre a motoquinha |

**A motoquinha.**
- Triciclo de plástico vermelho e amarelo que anda sozinho.
- Não mata: **chama o Gradim**.
- Buzina com "fom-fom" de buzina de pera de borracha. É um som diferente do telefone, para não confundir.

## Cenários / fases
- **Ala Leste:**
  - fachada (estática, só abertura);
  - lobby/recepção, com a máquina 1, o telefone da recepção, o quadro de chaves, a foto de 1958 e o livro de hóspedes;
  - bar.
- **Ala Oeste:**
  - sala do bingo (máquina 2);
  - salão de baile;
  - cozinha + câmara fria.
- **2º andar:**
  - corredor com a porta sem número e o banheiro em frente com espelho (1 câmera);
  - banheiro (close estático, sem andar);
  - quarto do Gradim.
- **Porão:** caldeira + máquina 3 + ramal do porão.
- **Labirinto de cerca viva:** câmera de cima seguindo o jogador, igual à da caverna, com o dithering do livro.

**Câmeras calibradas: 8** (lobby, bar, bingo, salão, corredor, quarto, cozinha, porão). Se apertar, bar e bingo viram uma câmera só ("sala de jogos com balcão"), e a máquina 2 e as tias vão para lá.

Chão de cada câmera, que define o som da motoquinha:
- taco no lobby, bar, bingo e salão;
- carpete no 2º andar;
- ladrilho na cozinha, banheiro e porão.

## Gameplay
**Verbo: OUVIR.**

**Controles (PC):**
- **WASD/setas** andam relativo à câmera.
- **Regra do RE remake:** quando a câmera corta, a direção que estava apertada continua valendo até você soltar a tecla. Isso impede voltar sem querer para a sala de onde saiu.
- "Controle clássico" de tanque fica opcional no menu do livro.
- **Shift** corre. Correr no taco faz barulho que atrai a motoquinha.
- **E** interage (porta, máquina, telefone, esconderijo).
- **Tab** abre a pasta (`preventDefault`).
- **Clicar no chão** anda até lá, com caminho calculado por A* numa grade de 8px dentro do polígono andável.
- **No labirinto:**
  - **C segurado** = andar de costas: o boneco trava a direção do rosto e anda a 50% da velocidade;
  - **Espaço** = pulo de lado;
  - **S/↓** continua sendo só "para baixo na tela".

**Celular:**
- Tocar para andar, toque duplo corre.
- Botão de mão aparece perto do que dá para usar.
- Pasta no canto.
- No labirinto, botão "de costas" segurado + tocar para onde ir.

**Motoquinha:**
- Rota fixa pelos corredores, com 3 variações sorteadas.
- Som posicional com `StereoPanner` + volume pela distância. O som muda com o piso:
  - taco = "clac-clac" de roda de plástico na junta da madeira;
  - ladrilho = chocalho;
  - carpete = **quase mudo**. O 2º andar é o lugar mais perigoso, e lá só a luz piscando avisa.
- **Quando ela entra na câmera onde você está, a luz pisca por 2s.** No corredor do 2º andar o pisca é invertido: o corredor apaga e só o banheiro em frente fica aceso.
- Se ela fica 3s na mesma sala que você, buzina "fom-fom". Com o Gradim acordado, ele vai até lá.
- Esconderijos (3): atrás do balcão do bar, armário do quarto do Gradim, cortina do salão. Escondido, a motoquinha passa reto.
- Legenda posicional opcional: "[rodinhas no taco, à esquerda]".

**Máquina de escrever (save):**
- **7 fitas** pelo hotel, e cada save gasta 1. Pelo menos 5 ficam em áreas que **nunca trancam**: 2 no lobby, 1 no corredor, 1 no quarto do Gradim e 1 no porão. As outras ficam no bar e no bingo.
- **A máquina 1 (lobby) nunca tranca.**
- Cada save imprime uma **folha nova**, que vai para a pasta. As folhas 01 a 05 já vêm na pasta do Gradim; os saves do jogador imprimem as folhas 06 a 10.
- **Do 6º save em diante** sai uma "FOLHA 11" com uma linha só: "a casa guardou seu lugar." O save continua funcionando como checkpoint, mas não sai letra nova.
- **Motivo para colecionar:**
  - a pasta é um fichário com **10 divisórias numeradas de latão**, e 5 estão vazias desde o começo;
  - no mapa à mão do Gradim, na margem: "pasta pela metade o hotel não perdoa".

  É motivação dentro do mundo, sem instrução de enigma.
- **O 2º save** acende o salão de baile.
- **O 3º save, ou 9:00 de jogo (o que vier primeiro),** faz as tias abrirem a câmara fria, e o Gradim acorda. Ser cauteloso e não salvar não impede ele de acordar. Isso desfaz a sensação de "o jogo me puniu por jogar bem".
- Cada save depois que ele acorda deixa o Gradim ~8% mais rápido, até +24%.

**Gradim:**
- Patrulha por waypoints (sem pathfinding de verdade) e vai até onde a buzina tocou.
- Te pega: fade para **branco frio**, sem sangue. Aparece datilografado "a casa guardou seu lugar." e você volta ao último save.
- As folhas já impressas ficam: a folha é o próprio save.
- Se você nunca salvou, volta ao começo do ato.

**Labirinto (ato 3):**
- Cada passo grava uma pegada numa camada de canvas e entra numa lista. **O Gradim segue a lista, ponto por ponto.**
- **De costas (C)**, se o passo cai a ~6px de uma pegada sua (10px no celular), nenhuma pegada nova é marcada. Toca um estalinho diferente e a pegada brilha de leve ("encaixou").
- **Espaço** = pulo de lado para uma faixa de pedra/gelo, que não marca pegada.
- A neve cobre pegadas velhas em ~90s, então ficar parado não adianta.
- **Ensino sem texto:** na entrada do labirinto tem uma trilha **velha do próprio Gradim**, meio coberta de neve, que entra num beco, volta pisando nas mesmas pegadas e termina num salto para a faixa de pedra. Quem olha entende.
- Quando a trilha do Gradim termina num beco sem saída (porque você voltou de costas e saiu pela pedra), ele gira, senta e a neve cobre. O portão fica livre.
- A entrada do labirinto é um **checkpoint automático**, que não gasta fita.

**Falha:** só ser pego, e aí volta ao save. Nada trava para sempre.
**Teste obrigatório no DEV:** "xingar todo mundo e ainda dá para completar as 10 folhas e sair".

**Duração:** ~16 min.

## História passo a passo
1. **0:00–0:40. Abertura.**
   - Fachada na nevasca.
   - Pelo retrovisor da Rural vemos o rosto do Seu Zé no banco de trás.
   - Ele desce e o Seu Ulmar fala da janela. A Rural vai embora.
   - **LOG ENTRADA** (~0:10).
2. **0:40–2:30. Lobby.**
   - Na recepção, a pasta do Gradim (fichário com folhas 01 a 05 + mapa à mão).
   - Abrir uma folha dá zoom no papel: 12 linhas da mesma frase.
   - A máquina 1 ensina a salvar. Sai a "FOLHA 06", porque o contador continua de onde o Gradim parou.
   - O telefone da recepção toca: primeira fala da Iolanda.
   - A foto de 1958 na parede, com um espaço vazio na primeira fila.
3. **2:30–4:30. Bar e bingo.**
   - RPG com o Lóide e com as tias ("dois... um... sete", só voz).
   - Primeiro "clac-clac" no taco, ao longe.
4. **4:30–8:00. 2º andar.**
   - O carpete abafa tudo. O telefone do corredor toca e a Iolanda avisa: "bah, essa motoquinha de novo. escuta o chão, guri."
   - **Em até 15s da primeira entrada na câmera, a motoquinha passa (roteirizado).** O corredor apaga e só o banheiro fica aceso. **No espelho aparece uma plaquinha na porta sem número, que a porta de verdade não tem, com números espelhados** (a pista). Fora do pisca, o espelho mostra a moldura vazia. Depois disso, toda passagem com você na câmera repete o pisca.
   - Banheiro (close):
     - a banheira de cortina fechada;
     - no espelho, o rosto do Seu Zé, de relance;
     - a porta do banheiro tranca e só abre quando a motoquinha passa de novo (no máximo 25s).
   - Quarto do Gradim:
     - diário curto ("a máquina pediu mais folha");
     - chave do porão;
     - fita;
     - armário-esconderijo.
5. **~6:00. 2º save.**
   - O salão de baile acende sozinho, com orquestra dos anos 50 e ninguém dançando.
   - O Lóide aparece servindo no salão.
   - *LOG (opcional, só texto, miúdo).*
6. **8:00–11:00. 3º save, ou 9:00.**
   - As tias abrem a câmara fria e o Gradim levanta. **LOG VIRADA.**
   - Objetivo: o portão dos fundos. Com a chave do Lóide, vai pelo bar. Sem ela, pela cozinha, com o Gradim patrulhando.
   - Porão: máquina 3, e no ramal a Iolanda: "guri, sai pelos fundos. não olha o salão."
7. **11:00–15:00. Labirinto.**
   - A trilha-demonstração na entrada.
   - Perseguição com as pegadas.
   - O Gradim senta e congela. Você sai pelo portão.
8. **15:00–16:00. Final.**
   - Corte para o lobby, vazio e quieto.
   - Zoom lento na foto "Baile de Inverno — Hotel Serra Gelada — 31.12.1958". Na primeira fila, onde antes tinha um espaço vazio, sorrindo e de gravata: **o Seu Zé**.
   - 2s de silêncio. **LOG FIM.**

## Enigma (237)

**A referência real:**
- No livro de Stephen King, o quarto é o **217**.
- A fachada do filme é o **Timberline Lodge** (Oregon). O hotel pediu para não usarem o 217, com medo de que hóspede nenhum quisesse dormir lá.
- Kubrick trocou por **237**, um quarto que o Timberline não tem.

**Pista 1: TEMPO e OLHAR (o espelho) → 217**
- A plaquinha refletida é desenhada no código com `scale(-1,1)`: no espelho se lê "712" ao contrário.
- Usar fonte de plaquinha bem grossa (ex.: Alfa Slab One, ou números desenhados em vetor). **Testar com 3 pessoas se dá para ler em 2s.** O 2 e o 7 espelhados não podem virar "S" e "Γ".
- Aparece **só nos 2s do pisca**, com você na câmera do corredor. Nesse momento o espelho é o único ponto aceso da tela, e o olho vai sozinho até ele.
- Flag `espelho_712`: o pisca aconteceu com o jogador nessa câmera e a área do espelho ficou visível na tela por ≥1s.
- Reforço só em voz: as tias cantando "dois... um... sete".

**Pista 2: AÇÃO REPETIDA (as folhas) → TIMBERLINE**
- Cada folha tem ~12 linhas de "muito trabalho e nenhuma folga deixa o caseiro um bobo".
- Em cada folha, **uma linha tem uma letra trocada**. A posição da linha é sorteada a cada impressão; a letra trocada é sempre a mesma para aquele número de folha.
- A linha com erro sai com a **fita 15% mais fraca** (tinta a 85%), como quando a datilógrafa hesita. Quem compara percebe; quem só passa o olho, não.
- O número da folha (cabeçalho "FOLHA 07") é a posição da letra na palavra.

| Folha | Linha com erro | Letra |
|---|---|---|
| 01 | muito trabalho e nenhuma fol**t**a deixa o caseiro um bobo | T |
| 02 | muito trabalho e nenh**i**ma folga deixa o caseiro um bobo | I |
| 03 | muito trabalho e ne**m**huma folga deixa o caseiro um bobo | M |
| 04 | muito trabal**b**o e nenhuma folga deixa o caseiro um bobo | B |
| 05 | muito t**e**abalho e nenhuma folga deixa o caseiro um bobo | E |
| 06 | muito trabalho e nenhuma folga d**r**ixa o caseiro um bobo | R |
| 07 | muito trabalho e nenhuma folga deixa o caseiro um bo**l**o | L |
| 08 | muit**i** trabalho e nenhuma folga deixa o caseiro um bobo | I |
| 09 | muito tra**n**alho e nenhuma folga deixa o caseiro um bobo | N |
| 10 | muito trabalho e nenhuma folga deixa o ca**e**eiro um bobo | E |

- Todas as trocas são de tecla vizinha no QWERTY, menos a 07 ("um bolo"). Ela é a piada que faz o jogador perceber o jogo dos erros.
- As folhas 06 a 10 só existem salvando, e a 08, a 09 e a 10 são impressas com o Gradim acordado.
- Flag `folhas_10` quando a 10ª folha entra na pasta.

**Cruzamento:** um número que só o reflexo do 2º andar mostra, mais uma palavra que só as máquinas soletram errando.
**Pesquisa:** "Timberline 217" → o hotel da fachada do filme pediu para trocar o 217 do livro → o filme usou o 237.
**Solução:** 217 (espelho) + TIMBERLINE (folhas) → pesquisa → **237**. Não tem conta.

**Por que é anti-IA:**
- O número só existe em 2s de pisca, numa câmera específica.
- A palavra só existe juntando 10 folhas, e 5 delas só nascem salvando sob ameaça.
- Print de uma folha não diz nada, e print da última página também não.
- **Honestidade:** o tema entrega O Iluminado e o 237 é famoso. Quem barra o chute é a página molhada. Para quem não conhece a história, o "aha" do 217 → 237 é o prêmio.

**Última página:**
```js
riddleLines: [
  { text: 'O espelho só fala ao contrário.', flag: 'espelho_712' },
  { text: 'A máquina só soletra errando.', flag: 'folhas_10' },
  { text: 'O número que o vidro disse, a casa que a fita soletra pediu pra esquecer.' },
  { text: 'O homem da câmera, educado, abriu uma porta que a casa nunca teve.' },
],
```
**Quase-acertos** (narradora Iolanda):
- 217 → "esse é o número que a casa aceitou esquecer, guri. a câmera abriu outro."
- 712 → "bah. isso é o espelho falando, guri. espelho fala ao contrário."

**recordedClues** (só com a flag, sem interpretar):
- `espelho_712`: "• O espelho em frente à porta sem número mostrou uma plaquinha que a porta não tem."
- `folhas_10`: "• A pasta do caseiro está completa. Dez folhas, a mesma frase, nenhuma igual."

A pasta fica na mochila como **imagem das folhas**, nunca com as letras já separadas.

**Reler capítulo:**
- Faltando `espelho_712`: só o corredor do 2º andar, com a motoquinha passando a cada 20s e sem Gradim.
- Faltando `folhas_10`: o lobby e a máquina 1, com o Gradim dormindo e 5 fitas na mesa.

**Rota secreta `/timberline`** (só depois de resolver; antes, 404 mudo):
- Ficha de hotel datilografada: "TIMBERLINE LODGE — MOUNT HOOD, OREGON. Quarto 217: disponível. Quarto 237: não consta." Embaixo, à mão: "o homem da câmera foi educado."
- **Payoff extra:** depois de resolvido, se o jogador reabrir o livro, a porta do 2º andar tem plaquinha **237** de verdade, e o espelho mostra a moldura **vazia**.
- O `log` segue a escalada das rotas.

## Momentos do log (topo, fora do livro)
1. **Entrada**
   - Quando: ~0:10.
   - Como: `priority:'urgent'`, arquivo `story3_entrada.mp3`.
   - Fala: `[flat] hotel de serra. [short pause] [incredulous] NEVE. [short pause] no brasil. [sighs] [annoyed] tá. isso eu também não fiz. [short pause] não fiz e pronto.`
2. **Baile acende** (opcional)
   - Como: só texto, `action` sem `key`.
   - Fala: `quem ligou a vitrola. eu não liguei vitrola nenhuma.`
3. **O Gradim levanta**
   - Quando: 650ms depois da porta da câmara fria abrir.
   - Como: `key:true`, arquivo `story3_gradim.mp3`.
   - Fala: `[startled] mano. [short pause] MANO. [panicked] por que tem um cara de machado. [shouting] quem botou um cara de machado aí.`
4. **Fim**
   - Quando: 2s depois do zoom na foto.
   - Como: arquivo `story3_fim.mp3`.
   - Fala: `[long pause] [quietly] tá. [short pause] eu não vou mais em hotel. nunca. [short pause] [muttering] nem em motel.`

O `log` nunca fala de espelho, folha, número, máquina ou salvar.

## Escopo técnico e riscos
**Arquivos:**
- `client/src/stories/story3_serragelada.js` (entrada) e `story3_serragelada.css`.
- `client/src/stories/story3/`:
  - `cams.js`: carrega os JSON, homografia, polígono, A*, regra de direção persistente.
  - `actors3d.js`: three.js, snap PS1, render em 320×240.
  - `motoquinha.js`: rota + áudio posicional por piso + pisca + buzina.
  - `gradim.js`: waypoints, velocidade por save, perseguição de pegada.
  - `typewriter.js`: gera as folhas no canvas (letra trocada, tinta 85%), fitas, saves, folha 11.
  - `labirinto.js`: canvas de cima, pegadas, encaixe com C, pulo, neve, dithering em tempo real.
  - `dialogs.js`: RPG + consequências + travas.
  - `telefonista.js`: mesa telefônica, ramais, filtro passa-banda de linha telefônica no Web Audio.
- `tools/ps1_dither.py` e `tools/ps1_mask.py`.
- Assets em `client/public/story3/` (`bg/`, `cams/`, `chars/`, `voice/`, `sfx/`).

**Servidor:** flags `book_3`, quase-acertos e rota `/timberline`.

**DEV:**
- Capítulo "Livro III" com: chegada, lobby, 2º andar (pisca), 2º save (baile), Gradim acordado, labirinto, final, "todas as folhas", "xingar todo mundo".
- Ferramenta "Calibrar câmera III".
- `__s3.goto('corredor')`.

**Estimativa:** 10–12 dias de código + calibração das 8 câmeras.

**Vozes:**
- Ulmar 3, Lóide ~12, tias ~8 (gravadas uma vez e duplicadas no código), Gradim ~6, Iolanda ~15 + 5 da última página (erros e quase-acertos), `log` 3.

**SFX** (ElevenLabs Sound Effects):
- motoquinha em 3 pisos;
- buzina de pera;
- telefone de baquelite tocando;
- máquina de escrever (tecla, sino de fim de linha, puxar folha);
- vento, neve pisada;
- porta da câmara fria;
- orquestra de baile **original** de 30s em loop.

**Riscos e cortes:**
- **Calibração:** se apertar, bar e bingo viram uma câmera.
- **Peso do three.js no celular:** sprite pré-renderizado de 4 direções.
- **Legibilidade do espelho:** testar antes de fechar a fonte.
- **IA do Gradim:** só waypoints e pegadas.
- **Opcional cortável:** a caldeira apitando como relógio do ato 3.
- **Medo leve:** sem sangue, a morte é fade branco.

---
---

# Livro IV — A Peleja do Fole (resposta: 1912)

`id: 'book_4'` · `title: 'A Peleja do Fole'` · `subtitle: 'Livro IV // Folheto de Feira'` · `themeClass: 'book-theme-cordel'` · cursor `cursor_4.png` (mão em xilogravura, preto sobre papel)

## Referência que o brasileiro pega / por que funciona
- ***O Auto da Compadecida*.** O malandro pobre do sertão que enrola o Diabo na conversa. Todo brasileiro viu, e o filme 2 deixou isso fresco.
- **Peleja de repente e cordel.** O folheto pendurado no barbante da feira e o duelo de viola em sextilha.
- **A homenagem escondida: Luiz Gonzaga, o Rei do Baião.** Estão no livro:
  - a sanfona de 8 baixos;
  - o pai consertador de sanfona;
  - Exu;
  - a seca;
  - o menino que foi embora (e entrou para o Exército) antes de virar rei.

  Ele **nunca aparece e nunca é nomeado**. O jogo inteiro é a sanfona emprestada dele esperando o dono voltar.
- **Por que funciona:**
  - o nordestino reconhece tudo e se sente homenageado;
  - o resto do Brasil reconhece Compadecida, cordel e sanfona;
  - o gamer encontra um jogo de ritmo que não é Guitar Hero: é um instrumento de verdade, com fôlego.

**Cuidados fixos:**
- Zero melodia ou letra do Gonzaga. O baião é 100% original.
- "Exu" aparece só como cidade ("EXU · PE"), nunca perto do Cão e nunca em piada. A cidade tem o nome do orixá e não pode ser associada ao Diabo.
- A seca de 32 aparece só como seca, sem os campos de concentração.
- Xilogravura "no estilo", sem copiar gravura de nenhum artista.
- **Fato conferido, para ninguém "corrigir" depois:** o Gonzaga saiu de Exu em 1930, então na seca de 32 ele já tinha ido embora. A sanfona "esperando o dono voltar" bate com a história real.
- **Sanfona simplificada:** na sanfona de 8 baixos real, os 8 botões ficam do lado do baixo, e a melodia tem uns 21 botões. Aqui são 8 botões de melodia e o baixo toca sozinho. É simplificação de propósito; visualmente a sanfona continua sendo uma pé de bode certinha.

## Prólogo do livro
```js
prologuePages: [
  { heading: 'Capítulo I — O Céu Esqueceu o Caminho',
    text: 'Num ano em que o céu esqueceu o caminho do sertão, o açude virou chão rachado e o bode aprendeu a comer papel. Na vila, ninguém lembrava a última vez que tinha ouvido trovão.' },
  { heading: 'Capítulo II — A Aposta do Coronel',
    text: 'O coronel jurou que ganhava qualquer coisa no truco. Apostou a chuva com um forasteiro de terno branco e perdeu na última mão. O forasteiro guardou a chuva no bolso, tirou o chapéu e disse que voltava na próxima seca.' },
  { heading: 'Capítulo III — O Fole Emprestado',
    text: 'Um menino de pouco fôlego pegou emprestada a sanfona de quem tinha ido embora e saiu atrás de quem ganhou a chuva no baralho. Não sabia rimar direito. Não sabia o caminho. Sabia abrir e fechar o fole.' },
],
prologue: 'Num ano em que o céu esqueceu o caminho do sertão, um menino de pouco fôlego pegou emprestada a sanfona de quem tinha ido embora, e saiu atrás de quem ganhou a chuva no baralho.',
summary: 'Você atravessou o sertão na força do fole, fez mandacaru florir, venceu o Cão na peleja da meia-noite e fez chover azul.',
```

## Visual e direção de arte

**Conceito:** xilogravura de cordel animada.
- Tudo em preto chapado sobre papel de folheto.
- Duas cores de carimbo: o **vermelho** (sol, lenço, chapéu, carimbos) e, só no fim, o **azul** da chuva. O azul é a única cor fria do conto inteiro.
- O IV é o único livro "bege + preto + vermelho" do conjunto.

**Paleta:**
- Papel `#E8DCC0`, tinta `#1A1612`.
- Vermelho de carimbo `#B3261E`, sempre desalinhado 2–3px, como carimbo de verdade.
- Azul `#2F5FA8`, **proibido antes da chuva final**.

**Técnica:**
1. **Cenas.**
   - A IA gera.
   - O script `tools/woodcut.py` aplica **limiar adaptativo** (por região, tipo Sauvola) em 2 tons (preto/papel, sem cinza), engrossa o traço, faz **abertura morfológica** para limpar pontinho solto e salva PNG de 2 cores.
   - O dono revisa cada cena: às vezes apagar um borrão à mão é melhor que mexer no script.
   - No jogo, `mix-blend-mode: multiply` sobre a textura de papel de folheto.
   - A borda "borrada de tinta" vem de um filtro SVG (`feTurbulence` + `feDisplacementMap`) aplicado uma vez.
2. **Personagens como TACOS DE MADEIRA que carimbam:**
   - Cada personagem tem 3 poses recortadas.
   - **Não balançam** (isso é dos recortes do Conto 2). Entram e trocam de pose **carimbando**: aparecem de uma vez, com 1 quadro deslocado 3px e tinta borrada, e assentam.
   - Andar = carimbar a pose seguinte 20px adiante.
   - Som de "TOC" de taco de madeira em papel. É diferente do carimbo do Livro I, que é metal e almofada de tinta.
3. **O folheto de verdade:**
   - No notebook, a cena é o folheto ABERTO (duas páginas ≈ 3:2), pendurado num barbante no topo do palco.
   - Transição de cena: o folheto balança no cordão (CSS 3D, `rotateX` amortecido) e vira a página.
   - No celular em pé, uma página só, recortada na metade importante da gravura.
4. **A sanfona da interface é desenhada no código** (SVG):
   - o fole estica e encolhe de verdade com o comprimento L;
   - as dobras são em preto e branco;
   - os 8 botões são ícones carimbados.
5. **Fontes:**
   - miolo e caixa do narrador em **IM Fell DW Pica** (Google Fonts, cara de tipo de chumbo);
   - títulos de capa gerados como imagem;
   - o carimbo "EXU · PE" é feito **no código**, com fonte entalhada + máscara de ruído, porque a IA erra texto.
6. **Layout sem rolagem:**
   - **Notebook:** `log` no topo; folheto (cena) com `flex:1; min-height:0; aspect-ratio:3/2`; embaixo, numa faixa só, a caixa do Firmino à esquerda e a sanfona (fole + 8 botões) à direita, com `clamp(96px, 22dvh, 170px)`.
   - **Celular em pé:** cena 16:9 em cima, caixa do Firmino, e embaixo a faixa vertical do fole à esquerda (polegar) e a grade 2×4 de botões à direita.
   - **Altura menor que 720:** a caixa do Firmino vira **uma linha** sobreposta à base do palco (fundo de papel 85% opaco), e a sanfona fica com a altura que sobrar.
   - Testar em 1024×600, 1280×640 e 390×700.

**Artes que o dono gera.** Prompt-base:
`Brazilian cordel woodcut print (xilogravura), carved woodblock look, thick black ink lines, wide gouge marks, pure black on white, no gray, no shading gradients, folk art, flat, no text, no letters`

| # | Arte | Complemento |
|---|---|---|
| 1 | Vila / oficina do consertador (3:2) | `small adobe house workshop in the Brazilian backlands, accordions hanging on the wall, wooden gate with a goat, cracked ground, big sun, wide empty sky` (o céu vazio recebe o carimbo) |
| 2 | Estrada da seca (3:2) | `dry riverbed, cow skull, cacti, cracked earth, huge round sun, empty road` |
| 3 | Acampamento do cangaço (3:2) | `outlaw camp at dusk, campfire, leather hats with star shapes, rifles leaning, cacti` |
| 4 | Romaria (3:2), corte opcional | `small white chapel on a hill, pilgrims with candles, wooden votive offerings hanging` |
| 5 | Feira (3:2) | `crowded market fair, stalls, cordel booklets hanging on strings, clay figurines, hats, bottles` |
| 6 | Terreiro da peleja à meia-noite (3:2) | `night yard, full moon, bonfire, two wooden chairs facing, crowd of people and animals watching in a circle` |
| 7 | Tião, 3 poses | `skinny boy 12 years old, leather hat, oversized 8-bass button accordion`: parado / tocando / sem fôlego, curvado |
| 8 | O Cão, 3 poses | `elegant devil disguised as a gentleman, white suit, white hat, thin mustache, small horns hidden under hat, pointed shoes`: malandro / cantando / perdendo e rindo |
| 9 | Rosa Brava, 2 poses | `woman bandit of the backlands, leather hat, bullet belts, scarf`: normal / brava |
| 10 | Seu Firmino | `old blind man with dark round glasses playing a viola, sitting on a stool` |
| 11 | Coronel | `fat colonel in white linen, embarrassed, holding his boots` |
| 12 | Consertador velho | `old accordion repairman with tools, kind face` |
| 13 | Bode, 2 poses | `goat`: bravo / calmo |
| 14 | Bando de cangaceiros em silhueta | 2 quadros de dança |
| 15 | Mandacaru, 3 estágios | `cactus`: seco / botão / flor branca grande |
| 16 | Chapéu de couro, 4 estados | inteiro → sem 1, 2, 3 pedaços |
| 17 | Sanfona de frente | Referência para desenhar a UI em SVG |
| 18 | Capa do folheto | `cordel booklet cover, boy with accordion facing a man in white suit under a moon` (título no código) |
| 19 | Romeiro esquisito | `pilgrim in a long robe with a hood, candle, suspicious smile` (só se a romaria ficar) |

**Vermelho e azul não vão nas imagens.** O código pinta por máscara.

## Personagens

**Tião Fôlego (você).**
- 12 anos, asmático, teimoso e afinado. Aprendiz do consertador.
- Fala pouco.
- Quando o fole acaba no meio de uma frase, ele tosse (som curto).

**O Cão.** De terno branco na feira e chapéu branco. Educado e cheio de lábia. Nunca grita e ri de tudo. Não é assustador: é irritante.
- "eu não roubei nada, menino. o coronel apostou e perdeu. sou um diabo honesto, olha o terno."
- "toca aí. se errar a rima, fico com teu chapéu. se acertar... fico com o chapéu do mesmo jeito, mas devolvo a chuva."
- Perdendo: "volto na próxima seca."

| Opção (na feira, antes da peleja) | Consequência |
|---|---|
| Pedir a chuva de volta, educado | "educação não enche açude, menino." Nada muda |
| Perguntar de onde conhece a sanfona | Ele canta a **estrofe do dia** (pista). Se já cantou: "só canto uma vez por feira. ...tá bom, mais uma." (replay) |
| Provocar ("teu terno é alugado") | Ele ri e aumenta a aposta: cada rodada sem rima custa 2 pedaços de chapéu em vez de 1, e as frases ficam um pouco mais curtas |
| Xingar | "olha a boca, que eu sou do ramo." O preço da chuva engarrafada sobe e você perde o lenço vermelho, se tinha |
| Oferecer a sanfona | Ele quase aceita, mas o Firmino grita "NÃO!" e a opção some |

**Rosa Brava, cangaceira.** 30 anos, voz grossa, impaciente, humor seco.
- "bonita essa sanfona. quanto tu quer nela? responde ligeiro, que eu tenho pouca paciência e muita bala."
- Provocada: "dança mal? então toca, que o bando vai dançar até tu cair."

| Opção | Consequência |
|---|---|
| Negociar ("não é minha, é de quem foi embora") | Ela respeita: "quem guarda o que é dos outros é gente." Dá o **lenço vermelho**, amarrado na sanfona, que perdoa 1 erro na peleja |
| Provocar | **Dança do bando** (opcional): 30s de baião sustentado enquanto eles dançam. Errou o tempo, perde 1 pedaço do chapéu. Acertou, ganha o lenço também |
| Vender | O Firmino canta um "fim triste" e o folheto volta ao começo do ato 2 |
| Xingar | Ela atira no chapéu (perde 1 pedaço, sem violência no Tião) e vai embora rindo. Você passa sem lenço |

**Seu Firmino, cego violeiro. NARRADOR da caixa de baixo.** 70 anos, óculos escuros redondos, viola. Fala em sextilha nos momentos-chave e em prosa no resto. Corrige o Tião com carinho.
- "eu não enxergo, menino, mas escuto teu fole chiando. fecha isso que tu tá gastando vento."
- "quem não tem fôlego vira o fole no meio da palavra." (A LIÇÃO, no ato 1)
- Na romaria: "esse romeiro tem cheiro de enxofre."

| Opção | Consequência |
|---|---|
| Perguntar do dono da sanfona | Ele recita a **sextilha dos três nomes** (pista) |
| Pedir para costurar o chapéu | Na feira, ele costura e devolve o chapéu inteiro antes da peleja (1 vez) |
| Zombar da cegueira | "eu não enxergo, mas tu não escuta. qual dos dois é pior?" Ele se recusa a costurar o chapéu |
| Pedir desculpa depois de zombar | "tá desculpado. mas a linha acabou." Ele aprende, mas você não recupera a costura |

**Coronel Zé Pinto.** Na feira, vendendo as próprias botas para pagar dívida com o Cão. "não conta pra ninguém que fui eu, menino."

**O consertador velho.** Pai do dono da sanfona, sem nome. Abre e fecha o conto. No fim, só voz: "fica com ela até ele voltar. ele volta rei."

## Cenários / fases
1. **Vila e oficina:** tutorial do fole com 2 botões, bode, aboio, carimbo.
2. **Estrada da seca:** o mandacaru vira ponte (4 botões + o gêmeo).
3. **Acampamento do cangaço:** Rosa Brava, dança opcional (6 botões).
4. **Romaria:** o Cão disfarçado. Corte opcional; se cortar, ele aparece direto na feira.
5. **Feira:** o Cão revelado, o Coronel, o Firmino costura.
6. **Terreiro da peleja à meia-noite:** 3 rodadas, 8 botões.

## Gameplay
**Verbo: RESPIRAR.**

**O fole (modelo físico):**
- Comprimento L de 0 (fechado) a 1 (todo aberto).
- **Só sai som com o fole em movimento**, como numa sanfona real. Parado = mudo.
- Velocidade |dL/dt| = pressão = volume:
  - abaixo de **0,12 L/s**, a nota falha (chiado);
  - entre 0,12 e **0,32 L/s** é a zona estável;
  - acima disso a nota sai alta e o ar acaba logo;
  - L=1 e ainda abrindo: o fole range e a nota morre (o mesmo com L=0 e ainda fechando).
- Uma nota de 3s abrindo cabe com folga: precisa de ≤0,33 L/s.
- O fole desenhado estica e encolhe junto. O ar é visível, sem barra.

**Entradas do fole:**
- **Mouse:** segurar o botão dentro da faixa do fole (~400px). A posição X do mouse é o L: direita abre, esquerda fecha. Uma nota de 3s = arrastar ~130px/s, devagar e constante. Usar `setPointerCapture` para não perder o arraste.
- **Touchpad / roda do mouse:** rolagem com dois dedos.
  - Rolar para baixo abre, para cima fecha.
  - O `deltaY` é a velocidade, normalizado por `deltaMode`.
  - **Suavização:** passa-baixa exponencial (τ ≈ 60ms) no `deltaY`.
  - **Corte de inércia:** depois de 80ms sem eventos o fole para. Uma sequência de eventos com queda exponencial e sem reversão, logo depois de uma pausa, é inércia e é ignorada.
  - A roda de mouse em degraus é suavizada pelo mesmo filtro.
- **Celular:** faixa vertical à esquerda para o polegar (subir abre, descer fecha, mesma física) e grade 2×4 de botões grandes à direita.
- **Modo fácil** (menu do livro): o fole anda sozinho em velocidade estável. **Espaço** inverte o sentido. Você só aperta os botões e vira na hora certa. Todas as janelas de tempo dobram.

**Botões bissonoros** (o mesmo botão dá uma nota abrindo e outra fechando). Tom de sol, com o fá natural do lado de abrir, a cor do baião:

| Tecla | Ícone carimbado | Fechando | Abrindo | Entra em |
|---|---|---|---|---|
| A | sol | sol | lá | Oficina |
| S | lua | si | dó | Oficina |
| D | bode | ré | mi | Bode/aboio |
| J | peixe (CINZA, gêmeo) | ré | ré | Mandacaru |
| F | mandacaru | sol (agudo) | fá | Mandacaru |
| G | chapéu | si (agudo) | lá (agudo) | Cangaço/romaria |
| H | estrela | ré (agudo) | dó (agudo) | Cangaço/romaria |
| K | vela (CINZA, gêmea) | lá | lá | Peleja |

**Rampa das teclas:** 2 (oficina) → 3 (bode) → 4 + o gêmeo J (mandacaru) → 6 (cangaço/romaria) → as 8 só na peleja. Os botões que ainda não entraram aparecem apagados na sanfona.

O baixo e o ritmo (zabumba + triângulo no padrão de baião) tocam sozinhos no andamento da cena: ~90 bpm na oficina, ~110 bpm na peleja.

**Notação sem teoria musical:**
- A frase aparece como ícones pendurados num barbante que passa da direita para a esquerda.
- Fundo claro = tocar abrindo. Fundo preto = tocar fechando. Fundo cinza = qualquer sentido (gêmeo).
- **O quebra-cabeça:** uma frase longa num sentido só estoura o ar. A saída é usar a nota cinza para virar o fole no meio.

**Ritmo:**
- Janela de acerto de **±120ms**.
- **Calibração de latência** no menu do livro: bater junto com o triângulo 8 vezes.

**Som 100% sintetizado** (Web Audio):
- **Sanfona:** duas serras desafinadas ±6 cents (o "musette") → passa-baixa + pico em ~1,2 kHz → ganho pela pressão + ataque curto de palheta.
- **Zabumba:** seno grave com queda de tom + ruído curto.
- **Triângulo:** seno agudo + parcial metálico.
- **Fallback**, se o timbre soar "chiptune": 1 ou 2 samples de sanfona real com o tom ajustado por `playbackRate`.

**Vida = chapéu de couro (3 pedaços):**
- Perde pedaço na dança do cangaço e nas rodadas da peleja.
- O Firmino costura uma vez na feira (a não ser que você tenha zombado dele).
- O lenço vermelho perdoa 1 erro na peleja.
- **Chapéu zerado na peleja:** o Cão ri, "volta amanhã, menino", e a peleja recomeça da rodada 1. Não existe game over do livro.

**A peleja (regra de jogo):**
1. Em cada rodada, o Cão canta a sextilha dele (voz) e toca uma frase no fole dele.
2. O Tião ecoa a frase. **No começo da frase do Tião** (o compasso inteiro, ~2,2s a 110 bpm; 4,4s no modo fácil), **3 botões recebem uma palavra carimbada em vermelho**.
3. A frase termina obrigatoriamente num desses 3 botões. **O botão que você toca na batida final é a palavra escolhida.**
4. Depois de escolher, a voz do Tião canta a sextilha inteira dele, com o final escolhido.
5. Pontuação (o "termômetro da plateia" é uma roda de gente e bichos em volta que se anima):
   - **Rima + insulto** = cheio, +2 na plateia.
   - **Só rima** = meio, +1. O Cão ri e você não perde pedaço.
   - **Sem rima, ou sem resposta no tempo** = 0, e você perde 1 pedaço de chapéu.
   - Se você errou mais de 40% das notas da frase, a escolha cai um degrau (cheio vira meio).
6. **Vence com ≥4 pontos nas 3 rodadas.** Com menos, o Cão: "empate não devolve chuva, menino. de novo?" e recomeça da rodada 1, mantendo o chapéu como está.
7. **A rodada 3 só sai virando o fole na nota cinza:** a frase dele precisa de mais ar do que o fole tem.

**Duração:** ~15 min.

## História passo a passo
1. **0:00–0:30. Abertura.** O folheto pendurado gira e abre. O Firmino recita (voz + texto):
   > Vou contar pra quem tá perto
   > a peleja de um menino
   > que saiu da terra seca
   > debaixo de um sol a pino
   > carregando uma sanfona
   > pra brigar com o Cão ladino.

   **LOG ENTRADA** (~0:20).
2. **0:30–2:00. Oficina (2 botões).**
   - O consertador ensina abrindo e fechando: "o mesmo botão tem duas vozes, menino. uma de ida, uma de volta."
   - O bode da porteira só acalma com uma frase de 4 notas que **termina fechando** (entra o botão D).
   - O Firmino dá a lição: "quem não tem fôlego vira o fole no meio da palavra."
3. **2:00–3:30. O aboio.**
   - O bode foge. Para chamar de volta é preciso uma **nota longa abrindo**.
   - Quando o fole passa de ~85% e **ainda está tocando**, o carimbo "EXU · PE" vai se imprimindo no céu da gravura da vila, como bloco de madeira apertado cada vez mais forte: primeiro as bordas, depois as letras.
   - Quando a borda encosta, toca um **"TOC" de bloco de madeira** e a tela dá uma **tremida leve** (2px, 120ms), porque o olho do jogador está na sanfona.
   - Soltou a nota, o carimbo some como tinta secando ao contrário.
   - A cena deixa repetir à vontade: o bode foge de novo.
4. **3:30–5:30. Estrada da seca (4 botões + gêmeo).**
   - Flor 1 e flor 2: nota longa **abrindo** de ≥3s com pressão estável. Se o fole tremer, falha.
   - **Flor 3:** uma frase mais longa que o ar do fole. **Só floresce se você virar no peixe cinza (J).** O Firmino lembra: "vira no meio da palavra, menino."
   - 3 flores = a ponte sobre o riacho seco.
5. **5:30–7:30. Cangaço (6 botões).** RPG com a Rosa Brava: negociar, provocar (dança), vender ou xingar.
6. **7:30–8:45. Romaria** (cortável).
   - Um romeiro esquisito pede "um baião bem animado, desses de festa".
   - Você toca, e as velas dos romeiros se apagam uma a uma conforme a música.
   - O Firmino: "esse romeiro tem cheiro de enxofre."
7. **8:45–10:30. Feira.**
   - Banca de "chuva engarrafada" (vidrinho com nuvem preta dentro, caro).
   - O Coronel vendendo as botas.
   - O homem de terno branco tira o chapéu e se revela. Ele canta a estrofe do dia **só em voz**: a caixa mostra "♪ ... ♪" e o boneco cantando. Com legendas ligadas, linha por linha, e some.
     > Esse fole que tu toca
     > eu conheço de outro chão:
     > o dono nasceu no dia
     > que o povo faz procissão
     > pra santa que leva os olhos
     > num pratinho, em sua mão.
   - **LOG VIRADA.**
   - Desafio marcado: meia-noite no terreiro.
   - Aqui, ou em qualquer momento antes, perguntar ao Firmino pelo dono da sanfona solta a sextilha dos nomes (voz + caixa):
     > Na pia do batizado
     > o padre deu, meu freguês,
     > primeiro a santa do dia,
     > depois o santo da vez,
     > e o terceiro ele tirou
     > do Natal, dono do mês.
   - O Firmino costura o chapéu.
8. **10:30–14:30. A peleja (8 botões, 3 rodadas).**
9. **14:30–15:00. Final.**
   - O Cão tira o chapéu, rindo: "volto na próxima seca."
   - Trovão. Pela primeira vez cai **chuva azul**: partículas azuis caindo sobre a gravura preta e branca, e o papel do folheto escurece onde molha.
   - O consertador, só voz: "fica com ela até ele voltar. ele volta rei."
   - Última gravura: a sanfona pendurada na parede da oficina, esperando o dono.
   - **LOG FIM.**

### Os 3 versos da peleja (sextilha de 7 sílabas poéticas, ABCBDB)

Regra aplicada (da cantoria): **o 1º verso do Tião rima com o último verso do Cão**. Nas 3 rodadas, a rima B do Tião (versos 2, 4 e 6) é **a mesma rima da deixa**. Assim a estrofe está certa nas duas leituras da regra que circulam entre cantadores. O texto do jogo **não chama a escolha final de "deixa"**. Métrica conferida verso a verso, contando até a última tônica, com elisão. **A revisão por um cordelista ou repentista antes de gravar continua obrigatória.**

**Rodada 1. Cão:**
> Ô menino tão franzino,
> tem peito de passarinho,
> essa sanfona é maior
> que tu, teu pai e o vizinho;
> volta pra casa da mãe
> e vai tomar teu chazinho.

**Tião:**
> Sou pequeno, mas sozinho
> eu conheço o meu caminho;
> quem ganhou chuva no truco
> deixou seco o meu vizinho;
> de terno branco e de rabo
> [último verso]

- **DIABINHO** (rima + insulto, CHEIO): "não passa de um diabinho."
- **PADRINHO** (só rima, MEIO; o Cão: "aceito o convite!"): "vai ser o meu bom padrinho."
- **SUJEITO** (não rima): "não passa de um mau sujeito."

**Rodada 2. Cão:**
> Essa sanfona é de outro,
> tu pegou ela emprestada,
> o dono foi pra bem longe
> e não te deixou mais nada;
> quem toca o fole dos outros
> termina sem a toada.

**Tião:**
> Pode ser coisa emprestada,
> mas tem dono e tem morada;
> quem guarda o fole dos outros
> guarda a promessa empenhada;
> já tu, que ganhou no truco,
> [último verso]

- **FURADA** (CHEIO): "tem a palavra furada."
- **NADA** (MEIO; o Cão: "obrigado!"): "joga bem, não digo nada."
- **FEIRA** (insulta, mas não rima): "é ladrão de toda feira."

**Rodada 3. Cão** (a frase dele só sai virando nas notas cinzas):
> Teu peito chia, menino,
> igual fole de carvão,
> tu não tem ar pra peleja,
> nem tem chuva no sertão;
> quem nasce de pouco fôlego
> morre de boca no chão.

**Tião:**
> Pode rir, meu caro Cão,
> que eu viro o fole na mão:
> o vento que falta ao peito
> eu tiro da precisão;
> devolve a chuva do povo
> [último verso]

- **LADRÃO** (CHEIO): "e vai pro inferno, ladrão."
- **PATRÃO** (MEIO; o Cão: "gostei do patrão!"): "e faz o favor, patrão."
- **FEIA** (não rima): "senão vai ter briga feia."

São 9 clipes do Tião, um por final possível.

## Enigma (1912)

**A referência real:**
- Luiz Gonzaga do Nascimento nasceu em **Exu (PE)**, em **13 de dezembro de 1912**, dia de Santa Luzia.
- Os nomes: "Luiz" pela santa do dia, "Gonzaga" pelo santo sugerido pelo padre, "Nascimento" pelo mês do Natal.
- O pai, Januário, consertava e tocava sanfona de 8 baixos.

**Pista 1: FÍSICA e TEMPO (onde)**
- "EXU · PE" só existe na gravura enquanto o fole está acima de ~85% **e soando**.
- Flag `carimbo_exu` com ≥1,2s de carimbo totalmente visível.
- O nome da vila não aparece em nenhum outro lugar do livro.

**Pista 2: SOM (o dia)**
- A estrofe do Cão, só voz: a santa que leva os olhos num pratinho é Santa Luzia, e a procissão é em 13 de dezembro.
- Flag `estrofe_cao` quando o clipe toca até o fim.
- Na mochila, um botão "ouvir de novo" (só áudio, nunca texto).

**Pista 3: CONVERSA (o nome)**
- A sextilha do Firmino, que só sai se você perguntar: santa do dia = Luzia → "Luiz"; o santo da vez = "Gonzaga"; o Natal = "Nascimento".
- Flag `tres_nomes`.

**Cruzamento:** onde (Exu) + dia (13/12) + nome (Luiz... Nascimento) → Luiz Gonzaga do Nascimento.
**Pesquisa:** "nasceu em Exu no dia de Santa Luzia" ou "Luiz Gonzaga do Nascimento" → 13/12/**1912**.
**Solução:** o ano de nascimento do dono da sanfona = **1912**.

**Por que é anti-IA:**
- O lugar só aparece com o fole num estado físico específico, segurando a nota.
- O dia só existe em áudio.
- Os nomes exigem uma escolha de conversa.
- Nenhum texto do livro (prólogo, caixa, última página) diz Exu, Luzia, rei, Gonzaga ou o ano.
- O tema faz o nordestino desconfiar, e isso é a homenagem. Quem barra o chute é a página molhada.

**Última página:**
```js
riddleLines: [
  { text: 'O fole aberto disse onde.', flag: 'carimbo_exu' },
  { text: 'O Cão, cantando, disse o dia, mas guardou o ano.', flag: 'estrofe_cao' },
  { text: 'O cego contou os três nomes que a pia deu.', flag: 'tres_nomes' },
  { text: 'Junta os três e acha o dono da sanfona: o ano do primeiro choro dele abre esta página.' },
],
```
**Quase-acertos** (narrador Firmino):
- 1932 → "esse é o ano da seca, menino. a página quer o primeiro choro do dono."
- 1989 → "esse foi o ano que a sanfona calou. a página quer quando ela começou."

**recordedClues:**
- `carimbo_exu`: "• Com o fole todo aberto, a gravura da vila ganhou um carimbo." O carimbo não é transcrito: o jogador anota ou volta lá.
- `estrofe_cao`: "• O Cão cantou o dia em que o dono nasceu. [ouvir de novo]"
- `tres_nomes`: "• O Firmino contou de onde vieram os três nomes do dono."

**Reler capítulo** (nenhum tem peleja nem cangaço):
- Faltando `carimbo_exu`: só a vila com o bode do aboio.
- Faltando `estrofe_cao`: só a feira com o Cão cantando.
- Faltando `tres_nomes`: só o Firmino na feira.

**Rota secreta `/exu`** (só depois de resolver; antes, 404 mudo):
- Página de folheto em homenagem à **cidade** e ao menino. Sem nenhum Diabo, sem foto, sem nome.
- O epílogo do Firmino em sextilha, que confere o ano pelo Titanic:
  > No mesmo ano em que chorou
  > a primeira vez no mundo,
  > lá do outro lado do mar
  > um navio foi pro fundo;
  > o que nem Deus afundava
  > foi dormir no mar profundo.
- Embaixo, carimbado: "Exu, Pernambuco. 13 de dezembro de 1912." Mais nada.
- O `log` segue a escalada das rotas.

## Momentos do log
1. **Entrada**
   - Quando: ~0:20, depois da abertura do Firmino.
   - Como: `urgent`, arquivo `story4_entrada.mp3`.
   - Fala: `[groans] pqp, agora é cordel. [short pause] [annoyed] quem tá enfiando livro no meu servidor? [short pause] [flat] eu tô dentro de um folheto de feira, mano.`
2. **Vendeu a sanfona** (opcional)
   - Como: só texto, `action` sem `key`.
   - Fala: `vendeu a sanfona dos outros. bonito. muito bonito, campeão.`
3. **O Cão se revela na feira**
   - Quando: 650ms depois do fim da estrofe.
   - Como: `key:true`, arquivo `story4_cao.mp3`.
   - Fala: `[nervous laugh] olha, eu já negociei com gente pior. [short pause] [quietly] ...mentira, não negociei.`
4. **Fim, com a chuva azul**
   - Quando: depois da fala do consertador.
   - Como: arquivo `story4_fim.mp3`.
   - Fala: `[long pause] [softly, reluctant] ...tá. foi bonito. [short pause] não conta pra ninguém.`

É o **único final mole** dos quatro livros. O `log` nunca fala de santa, data, nome, carimbo ou cidade.

## Escopo técnico e riscos
**Arquivos:**
- `client/src/stories/story4_peleja.js` + `story4_peleja.css`.
- `client/src/stories/story4/`:
  - `fole.js`: mouse, roda/touchpad e toque → L, pressão, suavização, corte de inércia, estados de range e falha.
  - `synth.js`: sanfona, zabumba e triângulo + calibração de latência.
  - `phrases.js`: notação no barbante, avaliação de tempo e sentido, rampa de teclas.
  - `scenes.js`: folheto 3D, virar página, máscaras de vermelho/azul, carimbo EXU com TOC e tremida, personagens carimbando.
  - `peleja.js`: rodadas, palavras-carimbo, plateia, chapéu, lenço.
  - `dialogs.js`.
- `tools/woodcut.py`.
- Assets em `client/public/story4/`.

**Servidor:** flags `book_4`, quase-acertos, rota `/exu`.

**DEV:**
- Capítulo "Livro IV" com: oficina, aboio, mandacaru (flor 3), cangaço, romaria, feira, peleja rodadas 1/2/3, final com chuva.
- Sliders ao vivo para 0,12/0,32 L/s e para a janela de ±120ms.
- `__s4.goto('feira')`.

**Estimativa:** 1 dia de **protótipo do fole** antes de qualquer arte (se não for gostoso de tocar, o conto não existe), depois 8–9 dias.

**Vozes:**
- Firmino ~25 + abertura + sextilha dos nomes + 5 da última página.
- Cão ~15 + estrofe do dia + 3 sextilhas da peleja + "volto na próxima seca".
- Rosa ~8; Tião 9 (respostas da peleja) + tosse; Coronel 2; consertador 2; `log` 3.

**Música:** zero asset. Tudo sintetizado, baião original.

**Riscos e cortes:**
- **Timbre soando videogame:** prototipar primeiro; o fallback é o sample.
- **Latência no celular:** a calibração resolve, e a janela de 120ms é generosa.
- **Touchpad andando sozinho:** testar o corte de inércia em Windows (Precision) e em Mac.
- **Sotaque nordestino fajuto no ElevenLabs:** escolher vozes com sotaque real ou gravar com gente de lá. Nordestino perdoa história inventada, sotaque de novela não.
- **Métrica:** o cordelista revisa antes de gravar.
- **Romaria:** é o primeiro corte e não mexe no enigma.

---
---

# Livro V — TOCA...! (resposta: 1945)

`id: 'book_5'` · `title: 'TOCA...!'` · `subtitle: 'Livro V // Edição Extra de Banca'` · `themeClass: 'book-theme-gibi'` · cursor `cursor_5.png` (mão de gibi com contorno preto grosso e retícula magenta)

## Referência que o brasileiro pega / por que funciona
- **O meme do "TOCA...".** Em todo show de voz e violão, em todo bar, alguém grita o pedido de sempre. Aqui o grito **nunca termina**: o ronco do zumbi corta a palavra, e o cérebro do brasileiro completa sozinho. Essa é a piada inteira. O painel inteiro pegou em 1 segundo, pelo título.
- **Filme de zumbi de cerco** (*A Noite dos Mortos-Vivos*, *Madrugada dos Mortos*, *Todo Mundo Quase Morto*): sobreviventes trancados num lugar só, segurando a porta até o sol nascer.
- **Boteco de bairro:** porta de aço de enrolar, tia do pastel, bêbado filósofo, jukebox de ficha, frase de para-choque de caminhão.
- **Gibi de terror de banca dos anos 70/80:** formatinho, cor desalinhada, papel jornal, capa escandalosa com preço em cruzeiro.
- **Por que funciona:** é o único livro de comédia e ação, entre dois mais ternos e um de terror. O gamer pega a defesa de torre física; todo mundo pega o meme, o boteco e o gibi. E o fim é carinhoso: o zumbi chefão não queria morder ninguém, queria ser ouvido.

**Cuidados fixos (jurídico e respeito):**
- O nome do homenageado **nunca aparece**: nem escrito, nem falado, nem em sussurro.
- Nenhum verso de música dele, nem melodia parecida. O "dez mil anos" aparece só **parafraseado** na fala do Marquinho, nunca no formato do verso.
- A camiseta do Marquinho é preta desbotada com **"ELE NÃO MORREU"** (feito no código), sem rosto e sem óculos. É o grito real de fã, sem leitura religiosa, e num zumbi a piada fica dupla.
- **As tribos são sobre gosto musical, nunca sobre quem a pessoa é.** Diversidade de tom de pele dentro de todas. Nenhuma tribo com código de "periferia". Nenhuma religião, etnia ou região zoada.
- Gore em nível de gibi: mão roxa, baba verde, nada de víscera.

## Prólogo do livro
```js
prologuePages: [
  { heading: 'Capítulo I — Sexta-feira 13 no Saideira',
    text: 'O Bar Saideira fica na esquina da Rua Treze, num bairro onde o ônibus para de passar às onze. Sexta tem voz e violão, pastel saindo e uma jukebox de ficha que ninguém usa faz anos. O Juninho já tinha tocado a mesma música quatro vezes.' },
  { heading: 'Capítulo II — O Pedido',
    text: 'Lá pelas dez, alguém do fundo levantou o copo e gritou o pedido de sempre. O grito não terminou. No lugar do fim da palavra veio um ronco molhado, e depois mais um, e mais um, lá da rua.' },
  { heading: 'Capítulo III — A Madrugada',
    text: 'Sobraram o dono do bar, a tia do pastel e um bêbado que só fala em frase de caminhão. A porta de aço ainda desce. O sol nasce lá pelas cinco. O músico já não aceita pedidos.' },
],
prologue: 'Sexta-feira 13, voz e violão, pastel saindo. Aí alguém da plateia gritou o pedido de sempre e o mundo acabou. A madrugada é longa e o músico já não aceita pedidos.',
summary: 'Você segurou a porta de aço do Bar Saideira das dez da noite às cinco da manhã, acalmou quatro tribos na jukebox e entregou o microfone pro único fã que só queria ser ouvido.',
```

## Visual e direção de arte

**Conceito:** um gibi de terror de banca lido por dentro.
- Retícula de pontos, cor de gráfica barata desalinhada, onomatopeia gigante.
- Nos momentos fortes a tela **quebra em quadros**, como uma página de HQ.
- A abertura é a capa da revistinha virando.
- **É um livro noturno:** ciano, preto, amarelo do bar e magenta. O papel jornal aparece **só nas calhas**, nas bordas e no recordatório. De miniatura, o IV é "bege + preto + vermelho" e o V é "ciano + amarelo + magenta".

**Paleta** (gráfica barata, 4 cores + papel):
- Ciano `#2AA3C4`: noite, luz de poste. É a cor dominante.
- Preto `#141414`: nanquim.
- Amarelo `#F7D23C`: luz do bar, recordatório, nascer do sol.
- Magenta sujo `#D2344A`: sangue de gibi, placa do bar, letreiro.
- Papel jornal `#F2E4B8`: só calhas, bordas e recordatório.
- Toda cor sai com 2px de registro desalinhado (o magenta "escapa" do contorno).
- **No apagão:** preto + o laranja do isqueiro `#F28A2E`, a única cor quente.

**Técnica:**
1. O jogo inteiro é desenhado num `<canvas>` 2D (cenário, sprites, projéteis), com resolução interna de 960×540.
2. Esse canvas passa por um **shader WebGL de pós-processamento** (~80 linhas) que:
   - transforma a luminância em pontos de retícula por canal: C 15°, M 75°, Y 0°, K 45°;
   - desloca 1–2px os canais C e M (registro torto);
   - multiplica por uma textura de papel jornal com fibra.

   É o que uniformiza imagens de IA vindas de gerações diferentes. **Fallback sem WebGL**, ou se cair de 30 fps: assets pré-retinados por `tools/halftone.py` + overlay CSS de pontos, e só os quadros de HQ ficam dinâmicos.
3. **Animação dura de gibi:** 2–4 quadros por ação, sem interpolação lisa. Ao levar golpe, o zumbi troca de pose e treme 2px.
4. **Quadros de HQ nos momentos fortes:**
   - o palco vira um grid CSS com `clip-path` de calhas inclinadas (3 a 5 quadros);
   - o **mesmo canvas** é desenhado em cada quadro com zoom e recorte diferentes (`drawImage` com fonte diferente);
   - usado no coro do "TOOOCAAA—", no gerador morrendo e no nascer do sol.
5. **Onomatopeias:** fonte Bangers (Google Fonts), contorno preto de 3px, rotação aleatória de ±8°, entrada com "pop" de 1 quadro. BLAM, KRAK, NHAC, CLANG (porta), FSSHH (óleo), TUM (coxinha), GRRR (tribo errada).
6. **A caixa do narrador é um RECORDATÓRIO AMARELO de HQ** do Seu Filó: retângulo amarelo, borda preta, Comic Neue em caixa alta. Os diálogos dos outros vão em **balão** por cima do palco.
7. **Capa de abertura:** "TOCA...! — EDIÇÃO EXTRA — Nº 13 — Cr$ 15,00", com título e preço feitos no código. Ela vira como página de papel (CSS 3D) e mostra o primeiro quadro.
8. **Layout sem rolagem:**
   - **Notebook:** `log` no topo (~40px); palco 16:9 com `flex:1; min-height:0; aspect-ratio:16/9` em contain; embaixo, o recordatório do Filó com `clamp(56px, 12dvh, 100px)`; à direita do recordatório, a jukebox em miniatura (4 discos + DESLIGAR + fichas).
   - **Celular em pé:** o palco vira uma **página de gibi vertical** com 3 quadros empilhados, um por entrada (porta de aço, basculante, janela da cozinha). Tocar num quadro leva o Nonato até ali, e o quadro ativo fica maior. A jukebox vira uma gaveta no canto do recordatório.
   - Testar em 1024×600, 1280×640 e 390×700.

**Artes que o dono gera.** Prompt-base:
`1970s Brazilian horror comic book art, cheap newsprint comic, bold black brush ink, crosshatching, flat cheap printing colors, halftone dots, slightly misregistered colors, night scene, cyan and black dominant, no text, no letters, no speech balloons, no logos`

| # | Arte | Complemento |
|---|---|---|
| 1 | Capa da revistinha (sem título) | `comic cover, zombie hands reaching for a microphone stand in front of a small Brazilian corner bar at night, metal roll-up door half open, dramatic angle` |
| 2 | Boteco em corte frontal, tipo casa de bonecas (16:9) | `cutaway view of a small Brazilian corner bar interior, front wall removed, metal roll-up shutter door on the left wall, tiny stage with stool and microphone, jukebox, counter with pastry display, bathroom with small high window in the back right, kitchen with window on the right, tiled floor, bottle caps on floor` |
| 3 | Rua externa (faixa larga) | `cobblestone street at night, flickering street lamp, payphone, closed shops, mist` |
| 4 | Painel: o coro | `huge crowd of zombies screaming upward in front of a bar, mouths open, dramatic perspective from above` |
| 5 | Painel: o gerador morrendo | `old generator sparking and dying in a dark backyard, smoke` |
| 6 | Painel: nascer do sol com a fila | `line of calm zombies walking away down a street at sunrise, seen from behind, peaceful, yellow sky` |
| 7 | Quadro final | `bar at sunrise, metal door half open, three tired survivors sitting on the curb` (o "CONTINUA..." vai no código) |

Personagens, corpo inteiro em fundo branco, com o mesmo prompt-base + pose. **Em todas as tribos, gerar 2 variações com tons de pele diferentes** (`vary skin tone`):
- **Nonato** (dono, 50 anos, bigode, camiseta regata, avental): segurando a porta / arremessando / andando (2 quadros).
- **Tia Cida** (60 anos, touca de cabelo, avental com óleo, braço forte): fritando / brava com escumadeira.
- **Seu Filó** (70 anos, magro, chapéu de palha, copo americano na mão): sentado / filosofando com o dedo para cima.
- **Juninho zumbi** (músico jovem, camisa xadrez, violão nas costas, pele roxa): andando (2 quadros) / encostado na porta / sentado.
- **4 tribos zumbis**, cada uma em andando (2 quadros), dançando calmo (2 quadros) e bravo:
  - **Abadá** (axé): `zombie wearing a colorful carnival tank top and a sweatband`;
  - **Chapelão** (sertanejo): `zombie wearing a big cowboy hat, boots, plaid shirt`;
  - **Camisa Florida** (pagode): `zombie wearing a flowered button-up shirt and a panama hat, holding a tambourine`;
  - **Couro** (rock): `zombie wearing a black leather jacket, long hair`.
- **Marquinho, o Zumbi Fã** (40 anos, barriga, camiseta preta desbotada **sem estampa**; o texto entra no código): normal / chorando / cantando de olho fechado.

Objetos (recorte): garrafa, coxinha (normal e "de pedra", queimada), taco de sinuca, banquinho de boteco, microfone com fio, ficha de jukebox, isqueiro, tampinha, vassoura, carteira de couro gasta.

Feitos no código (têm texto ou relevo): a carteirinha do fã-clube (frente e verso com mapa de altura), o relógio de parede de gibi, os letreiros, as onomatopeias e a estampa da camiseta.

## Personagens

**Nonato (você).** Dono do Saideira, 50 anos, bigode, cansado e teimoso. Fala pouco, em balão curto: "hoje não, hoje não." Quando arremessa: "TOMA!"

**Tia Cida.** Fritadeira do bar há 20 anos, durona e mão-de-vaca, não larga o óleo quente por nada. Segura a janela da cozinha com escumadeira e óleo enquanto tiver pastel na estufa.
- "larga essa garrafa, Nonato, que garrafa é dinheiro! joga a coxinha, coxinha eu faço outra."
- "zumbi ou não, ninguém sai daqui sem pagar o pastel."
- "eu já enfrentei fiscal da vigilância sanitária. isso aí é criança."

| Opção | Resposta | Consequência |
|---|---|---|
| Pedir um pastel | "cinco conto, Nonato. tu é o dono, mas paga." | Recupera toda a força da porta (1 vez por bastidor) |
| Elogiar o pastel | "finalmente alguém com paladar nesse bar." | Ela frita +2 coxinhas no próximo bastidor |
| Pedir para ela fugir pelos fundos | "e deixar o óleo sozinho? nunca." | Só caráter |
| Reclamar do preço | "então frita tu." | Na próxima onda a janela fica sem ela por 20s |
| Xingar | (só a escumadeira batendo no balcão) | Ela não segura a janela na onda seguinte e volta depois, emburrada |

**Seu Filó. NARRADOR do recordatório amarelo.** Bêbado filósofo de 70 anos, chapéu de palha. Só fala em frase de para-choque de caminhão, inventadas por ele. Segura o basculante do banheiro **se tiver tomado a dele**. Sóbrio, só filosofa.

As 15 frases (todas originais; algumas escondem dica de **mecânica**, nunca de enigma):
1. "porta que segura muito, enferruja. porta que solta um pouco, dura a noite toda." (dica: soltar recupera força)
2. "o pastel é de vento, mas a saudade é recheada."
3. "quem bebe pra esquecer paga a conta lembrando."
4. "minha sogra não é zumbi. zumbi pelo menos vai embora de manhã." (prepara o final)
5. "freio de mão não segura coração em ladeira."
6. "a madrugada é comprida, mas o fiado é mais."
7. "cada um com sua música. quem não tem música, tem silêncio." (dica: o Juninho)
8. "o homem que pede música não quer música. quer que alguém escute ele." (dica: o final do Marquinho)
9. "o bar fecha. a saudade faz hora extra."
10. "não é a horda que tá lá fora, meu filho. é a gente que tá aqui dentro."
11. "boteco sem fiado é igreja sem santo."
12. "coxinha congelada também é argumento."
13. "quem dança não morde. quem morde é porque não deixaram dançar." (dica: a jukebox)
14. "amanhece pra todo mundo. até pra quem já morreu."
15. "a vida é um show de voz e violão: ninguém escuta, mas todo mundo pede."

| Opção | Consequência |
|---|---|
| Pedir conselho | Uma frase, na ordem da lista. As frases-dica saem antes da hora em que são úteis |
| Dar uma dose | "à saúde dos que já foram." Segura o basculante na próxima onda |
| Tirar a garrafa dele | "sóbrio eu não seguro nem minha vida." Fica inútil por 1 onda |
| Xingar | "xingamento é que nem buzina: alivia quem aperta e ninguém escuta." Nada muda (ele é inabalável, e por isso é engraçado) |

**Juninho (zumbi).**
- O músico da noite, mordido no primeiro minuto.
- Fica rondando a porta de aço com o violão pendurado.
- Não é mau, é magoado.
- Fica **mais bravo com qualquer música da jukebox**, porque "música de máquina tirou o emprego dele", e só se acalma com **silêncio** (jukebox desligada). É dedução pura, ninguém explica.
- Falas:
  - "aceita... pedido...?"
  - "música... de máquina... tirou... meu... emprego..." (só se perguntar)
  - Calmo, no silêncio, sentado do lado de fora: "...quatro vezes... eu toquei quatro vezes..."

| Opção (pela fresta, com a porta fechada) | Consequência |
|---|---|
| Perguntar se ele tá bem | Solta a fala do "emprego" (a dica do silêncio) |
| Pedir desculpa pela gorjeta de ontem | "...dois... reais..." Ele empurra menos na próxima onda |
| Provocar ("tu tocava mal") | Ele bate na porta com o violão, e a próxima onda vem com +1 empurrão forte |
| Xingar | Ele senta e chora; não muda nada mecânico, só dá dó |

**Marquinho, o Zumbi Fã (chefão).**
- 40 anos, barriga, camiseta preta desbotada com "ELE NÃO MORREU". Sócio do fã-clube desde sempre.
- Aparece no basculante do banheiro a partir das 23h.
- Dá para **conversar** com ele nos bastidores. Não quer morder: quer entrar para pedir.
- Falas:
  - "toda sexta eu peço. toda sexta ninguém toca."
  - "o homem nasceu faz dez mil anos, sabia? dez mil. eu tava lá. [pausa] mentira, eu nasci em noventa e um." (A PISTA, só voz)
  - "minha carteirinha é a número mil novecentos e setenta e nove. plastificada, viu."
  - Com a cerveja: "...gelada. ele também gostava de gelada. acho."
  - Provocado: "fala mal dele de novo. FALA."
  - No fim: "eu não quero entrar pra morder, Nonato. eu quero entrar pra pedir."

**O que é "bater nele":** acertar o Marquinho com qualquer projétil ou com o taco na **onda imediatamente anterior**. Se isso aconteceu, no bastidor seguinte ele só diz "cê me tacou coxinha, Nonato." e não conversa. A conversa volta no outro bastidor.

| Opção (pelo basculante, só nos bastidores) | Consequência |
|---|---|
| Perguntar do ídolo | Ele conta, e **no fim da conversa** sai a fala dos "dez mil anos". Flag `dez_mil` quando o clipe termina |
| Oferecer cerveja | Ele se acalma por uma onda (não empurra o basculante) |
| Cantar errado de propósito (o Nonato assobia qualquer coisa) | Ele chora: "não é assim... não é assim que vai..." A onda seguinte vem com 30% menos zumbi |
| Provocar ("teu ídolo era chato") | Ele quebra a moldura do basculante, e daí até o fim entram 2 zumbis de uma vez por ali (o Filó sozinho não dá conta) |
| Xingar ele | "pode xingar EU. ele não." Nada muda, mas ele não conversa mais até o próximo bastidor |

## Cenários / fases
- **Salão do Saideira** (o centro): palquinho com banquinho e microfone, jukebox, balcão com estufa de pastel, mesas de lata, chão de ladrilho com tampinha.
- **Porta de aço de enrolar** (parede da esquerda, dá para a rua): entrada principal, a mais forte e a mais perigosa.
- **Basculante do banheiro** (alto, no fundo, dá para o beco): pequeno, entra 1 zumbi por vez. É onde o Marquinho fica.
- **Janela da cozinha** (parede da direita, dá para o quintal do gerador): a Tia Cida segura.
- **Rua da Treze** (fora): de onde a horda vem. Antes de cada onda dá para espiar pela fresta e ver quem vem (as silhuetas mostram as tribos pelo chapéu e pela roupa).
- **Bastidor escuro** (das 3h em diante): o mesmo salão no breu, só com o isqueiro e a lanterna do celular.

## Gameplay
**Verbo: SEGURAR.**

**Controles (PC):**
- **Espaço segurado = segurar a porta. É o padrão.** O mouse fica livre para o resto.
- **A/D**, ou clicar numa entrada: o Nonato anda entre as 3 entradas.
- **Arremesso com mouse:** clicar no Nonato e arrastar para trás; soltando, ele joga (estilingue).
- **Arremesso com touchpad:** clique no Nonato (arma), mova o ponteiro para mirar, clique de novo (joga). Funciona também no mouse.
- **Opcional:** segurar a alça da porta com o mouse e arrastar para baixo.
- Clicar num ajudante e arrastar até uma entrada; clicar num disco da jukebox.

**Celular:**
- Tocar no quadro de uma entrada leva o Nonato até ela.
- Botão grande de SEGURAR (polegar direito).
- Arrastar a partir do Nonato para arremessar.
- Jukebox na gaveta do recordatório.

**A porta de aço (cabo de guerra físico):**
- A porta tem altura `h` de 0 (fechada no chão) a 1 (toda aberta).
- A horda empurra para cima em pulsos de 2–4s, com força de 0,6 a 1,4 conforme quantos e quais zumbis empurram.
- A tua força vale 1,0.
- A barra de **FORÇA** esvazia em ~8s de segurada contínua. Soltar recupera **2x mais rápido** do que gasta, mas a porta sobe enquanto você solta.
- O dilema do jogo inteiro: **soltar um pouquinho na hora certa** (entre um pulso e outro) é a técnica. A frase 1 do Filó é a dica.
- `h > 0,4`: um zumbi passa por baixo e entra. Precisa ser derrubado com o taco (clicar nele 3 vezes) ou com arremesso.
- **Banquinho de calço:** arrastar um banquinho de boteco para baixo da porta segura sozinho por 6s, enquanto você arremessa ou atende outra entrada. Quebra depois de 3 usos; no bastidor tem banquinho novo.

**Arremesso:**
- O arco tracejado aparece só nos 3 primeiros arremessos. Depois é no olho.
- Física própria: projétil com gravidade + colisão de círculo, sem biblioteca.
- Munição:
  - **coxinha congelada:** atordoa 2s, barata, a Tia Cida faz mais;
  - **coxinha de pedra** (queimada no bastidor): atordoa 4s. A piada vira vantagem;
  - **garrafa:** derruba 1 zumbi, mas a Tia Cida grita "GARRAFA É DINHEIRO!" e no bastidor seguinte frita 1 coxinha a menos;
  - **taco de sinuca:** um arremesso só, atravessa e derruba 2.
- Arremessar pela fresta só funciona com `h` entre 0,15 e 0,4. Com fresta menor, a coxinha bate no aço com CLANG.

**Ajudantes (as 3 entradas):**
- **Tia Cida na janela da cozinha:** segura com óleo enquanto tiver pastel na estufa (cada zumbi repelido gasta 1). Sem pastel, larga e volta para o fogão.
- **Seu Filó no basculante:** só segura se tiver tomado a dose. Senão, fica lá recitando frase.

**Jukebox de dedução:**
- 4 discos com capa-ícone: abadá, chapéu, pandeiro e jaqueta. Mais o botão **DESLIGAR**.
- Cada ficha toca ~20s de um trecho **original** (axé, sertanejo, pagode, rock).
- **A música vale para a rua inteira:** a tribo certa para de empurrar e dança no lugar, e as outras ficam mais bravas (empurram 1,5x).
- O Juninho só se acalma com a jukebox **desligada**; qualquer música deixa ele mais bravo.
- Com horda misturada, você escolhe: acalmar quem está na porta de aço e aguentar o resto com os ajudantes, ou desligar tudo pelo Juninho?
- Nada disso é explicado:
  - antes de cada onda dá para espiar as silhuetas pela fresta;
  - música errada solta "GRRR!" na tribo errada;
  - música certa faz a tribo dançar (2 quadros, bobinhos).
- Fichas: começa com 3. Mais só varrendo o chão no bastidor.

**Bastidor (30s entre as ondas):**
- **Varrer:** arrastar a vassoura em círculos no chão. As tampinhas se espalham, e às vezes tem ficha embaixo (no máximo 2 por bastidor).
- **Fritar coxinha:** arrastar a coxinha para o óleo e tirar quando dourar (barra de cor, timing). Cedo demais = crua, não serve. Tarde demais = coxinha de pedra, que serve melhor.
- **Conversar** com qualquer um: Cida, Filó, Juninho pela fresta, Marquinho pelo basculante. **Conversar pausa o relógio do bastidor**; o relógio de parede de gibi para de andar enquanto há balão aberto.
- Fora da conversa, os 30s são reais.

**Falha:**
- 3 zumbis dentro do bar ao mesmo tempo, **ou** a porta toda aberta por 3s → quadro "A PÁGINA RASGOU" (a página do gibi rasga no meio) e a hora atual recomeça.
- Depois de 2 falhas na mesma hora, o Filó oferece um "modo leitura" opcional, com horda 25% mais fraca: "não tem vergonha em ler devagar, meu filho."
- Não existe game over do livro.

**Duração:** ~15 min, com 6 ondas + o final.

## História passo a passo
1. **0:00–0:40. A capa.**
   - A revistinha "TOCA...! Nº 13" vira.
   - 1º quadro: o Juninho no banquinho, plateia de bar. Alguém do fundo grita "TOCAAA—" e um ronco molhado corta a palavra. KRAK. O cara do fundo era zumbi.
   - Em 3 quadros rápidos: o Juninho é mordido, a plateia foge, e o Nonato puxa a porta de aço com CLANG.
   - **LOG ENTRADA** (~0:15).
2. **0:40–2:30. 22h, tutorial.**
   - Só a porta de aço e o arremesso, com poucos zumbis comuns (sem tribo).
   - A Tia Cida grita as instruções do jeito dela: "SEGURA NO ESPAÇO, NONATO! SOLTA UM POUCO QUE TU TÁ ROXO!"
3. **2:30–3:00. Bastidor 1.**
   - Aprende a fritar e a varrer.
   - O Juninho aparece na fresta pela primeira vez: "aceita... pedido...?"
4. **3:00–4:30. 23h.**
   - O basculante do banheiro abre de supetão e aparece a cara do Marquinho, presa no vidro: "boa noite! tá aberto?"
   - O Filó é apresentado como ajudante.
5. **4:30–5:00. Bastidor 2.** A conversa com o Marquinho fica liberada.
6. **5:00–6:45. 0h. As tribos.**
   - A primeira horda de abadás.
   - A jukebox acende sozinha, com 3 fichas no tampo. Entra a mecânica de dedução.
7. **6:45–7:15. Bastidor 3.** Recordatório amarelo: "UMA HORA DEPOIS...". A 1h é pulada na própria página, piada de gibi.
8. **7:15–8:45. 2h. O CORO.**
   - A horda inteira para, respira e grita "TOOOOCAAAA—" em coro.
   - A tela **quebra** num painel gigante de HQ e o ronco coletivo corta a palavra.
   - **LOG VIRADA.**
   - Depois do coro a onda vem mista (2 tribos + Juninho). É a primeira escolha difícil na jukebox.
9. **8:45–9:15. Bastidor 4.**
10. **9:15–10:45. 3h. O apagão.**
    - Painel: o gerador morre no quintal.
    - A luz passa a cair em intervalos irregulares (~8s acesa, ~5s apagada). No escuro, só o isqueiro da Tia Cida na cozinha e a lanterna do celular do Nonato (cone pequeno).
    - No meio da onda, o Marquinho deixa o basculante e vai bater na **porta de aço**, chorando: "deixa eu entrar... deixa eu pedir..." A carteira dele cai do bolso.
    - **Ela só escorrega para dentro se você deixar a porta subir um palmo** (`h` entre 0,15 e 0,3 por 1s). Mãos roxas entram pela fresta junto: risco por recompensa.
    - Se perder, ele tenta de novo às 4h.
11. **10:45–11:15. Bastidor escuro.** Se a carteira entrou: a carteirinha do fã-clube e o isqueiro (ver Enigma).
12. **11:15–13:30. 4h. Horda máxima.**
    - Todas as tribos + o Juninho. O Marquinho empurra a porta junto.
    - Nenhuma ficha acalma ele: jukebox nele = "NÃO É ESSA!"
    - Se você já tem a carteira dele: "cê guardou minha carteira? ...tá." Ele empurra com metade da força.
    - A frase 8 do Filó cai nesse bastidor (ou antes, se pediram conselho).
13. **13:30–15:00. 5h. O final.**
    - O céu fica amarelo na fresta. A horda para de empurrar de uma vez. Recordatório: "E ENTÃO, SILÊNCIO."
    - O microfone do palquinho, com fio, ganha um brilho de retícula amarela.
    - **A solução:** SOLTAR a porta que você segurou o jogo inteiro e arrastar o microfone até a mão do Marquinho.
    - **Sem softlock:** se o jogador continua segurando por 20s, o Filó: "solta, Nonato. ninguém aguenta segurar pra sempre." Mais 20s e a porta sobe um palmo sozinha; aparece a mão aberta do Marquinho, pedindo.
    - O Marquinho pega o microfone, fecha os olhos e cantarola uma melodia **original** ("lalaiá", sem letra). A horda faz coro baixinho.
    - **Garantia da carteira:** se ela não entrou às 3h nem às 4h, o Marquinho, antes de ir, entrega na mão do Nonato: "guarda pra mim. eu volto sexta que vem." Assim ninguém termina o livro sem saber que a carteira existia. Ler o verso vai precisar da mini-cena do isqueiro na mochila.
    - Painel: todos vão embora em fila, calmos, no nascer do sol. O Juninho, por último, olha para trás e faz joinha.
    - Último quadro: Nonato, Tia Cida e Filó sentados no meio-fio. Letreiro: "CONTINUA... NA PRÓXIMA SEXTA."
    - **LOG FIM.**

## Enigma (1945)

**A referência:** o homenageado nasceu em Salvador (BA) em **28 de junho de 1945** e, numa música famosa, dizia ter nascido "há dez mil anos". O nome dele nunca aparece.

**Pista 1: VOZ (o exagero)**
- Só conversando com o Marquinho pelo basculante, nos bastidores (opção "Perguntar do ídolo" até o fim), e sem ter acertado ele na onda anterior.
- O clipe: "o homem nasceu faz dez mil anos, sabia? dez mil. eu tava lá. mentira, eu nasci em noventa e um."
- Flag `dez_mil` quando o clipe termina.
- Na mochila: "[ouvir de novo]", só áudio. Com legendas ligadas, a legenda aparece enquanto ele fala e some.

**Pista 2: LUZ RASANTE (onde e quando ele fazia festa)**
- A carteirinha "FÃ-CLUBE DO HOMEM — SÓCIO Nº 1979" tem a frente impressa, feita no código.
- No verso, alguém escreveu com caneta falhando, só apertando: a tinta não saiu e sobrou só o **sulco** no papel. O texto: "festa do aniversário dele: 28 de junho — Salvador/BA — levar bolo".
- Com luz normal o verso é branco de retícula estourada e não se lê nada.
- **No escuro, com o isqueiro perto e baixo, a sombra dos sulcos aparece.** Ela muda com a posição da chama: de um lado aparecem os traços de um sentido, do outro lado os do outro sentido. É a técnica real de perícia com luz oblíqua.
- **Implementação** (roda no mesmo WebGL do filtro):
  1. mapa de altura do texto (texto renderizado + blur) → normais;
  2. luz pontual na posição do mouse, com altura baixa;
  3. sombreamento `dot(N, L)` + queda de luz pelo raio da chama (~80px);
  4. ruído de fibra de papel em alta frequência, para que luz chapada não mostre nada.
- O isqueiro tem gás limitado por apagão (~25s de chama). Soltou, apaga e precisa esperar.
- Flag `carteirinha` quando ≥70% da área do texto foi iluminada com contraste suficiente (grade de 16×10 células).
- Na mochila, a carteirinha fica como **item** e abre a mesma mini-cena do isqueiro, no escuro, com gás infinito. É assim que lê quem só recebeu a carteira no final. **Nunca é transcrita.**
- **Testar a legibilidade com gente de 40+** antes de fechar o raio da chama e o ruído.

**Cruzamento:** o basculante (voz, conversa) + a porta de aço (risco, apagão, luz) = o exagero + a festa.
**Pesquisa:** "nasceu há dez mil anos" + "28 de junho Salvador" → o cantor → nasceu em 1945.
**Solução:** dez mil anos (exagero) + 28/06 + Salvador (festa) → quem é → certidão de nascimento → **1945**.

**Por que é anti-IA:**
- O exagero só existe em áudio, e só depois de uma escolha de conversa.
- A data e a cidade só existem como sombra que muda com a luz, por poucos segundos. Um print pega um pedaço de texto torto.
- A última página não tem nome, cidade, data nem ano.
- **Honestidade:** o título entrega o homenageado para qualquer brasileiro, e o dono quer isso. Quem barra o chute é a página molhada.
- Iscas numéricas: "Sócio nº 1979", "Nº 13", "Rua Treze", "Cr$ 15,00".

**Última página:**
```js
riddleLines: [
  { text: 'Ele jurava uma idade que nenhum cartório aceita.', flag: 'dez_mil' },
  { text: 'O fogo baixo leu na carteira onde e em que dia ele fazia festa.', flag: 'carteirinha' },
  { text: 'Junta o exagero com a festa e pergunta pro cartório: o ano dele é a resposta.' },
],
```
**Quase-acertos e iscas** (narrador Filó):
- 10000 → "nenhum cartório aceita isso, freguês."
- 1989 → "esse foi o ano que ele foi embora. a página quer quando ele chegou."
- 1979 → "número de sócio não é certidão, meu filho."

**recordedClues:**
- `dez_mil`: "• Pelo basculante, o fã jurou uma idade impossível. [ouvir de novo]"
- `carteirinha`: "• A carteirinha do fã-clube guarda uma escrita sem tinta. [acender o isqueiro]"

**Reler capítulo:**
- Faltando `dez_mil`: só o banheiro, com o Marquinho calmo no basculante, sem horda.
- Faltando `carteirinha`: o salão no escuro, com a carteira no balcão e o isqueiro.

**Rota secreta `/dezmilanos`** (só depois de resolver; antes, 404 mudo):
- A carteirinha inteira, frente e verso, agora com tinta. Frente: "FÃ-CLUBE DO HOMEM — SÓCIO Nº 1979 — Marcos 'Marquinho' — validade: dez mil anos." Verso legível: "festa: 28.06 — Salvador/BA. ele faz 1945 de idade. ops. nasceu em 1945." Serve de conferência.
- Carimbo em magenta: "PEDIDO ATENDIDO — SAIDEIRA, 5h12".
- O `log` segue a escalada das rotas.

## Momentos do log (topo, fora do livro)
1. **Entrada**
   - Quando: ~0:15.
   - Como: `urgent`, arquivo `story5_entrada.mp3`.
   - Fala: `[shouting] ZUMBI?! [short pause] num BOTECO?! [long pause] [flat] não. não vou perguntar quem fez isso. [short pause] não vou. [sighs] ...pelo menos tem cerveja.`
2. **O coro**
   - Quando: 650ms depois do fim do "TOOOCAAA—".
   - Como: `key:true`, arquivo `story5_coro.mp3`.
   - Fala: `[laughs] kkkkkkk não. [short pause] [shouting] NÃO. [annoyed] eu não vou completar essa frase.`
3. **Fim**
   - Quando: 2s depois do "CONTINUA...".
   - Como: arquivo `story5_fim.mp3`.
   - Fala: `[sighs] [annoyed] eu odeio que eu achei isso engraçado. [short pause] odeio.`

O `log` nunca fala de carteira, isqueiro, idade, data, cidade ou do ídolo.

## Escopo técnico e riscos
**Arquivos:**
- `client/src/stories/story5_toca.js` + `story5_toca.css`.
- `client/src/stories/story5/`:
  - `door.js`: física da porta, força, banquinho, Espaço/alça.
  - `throw.js`: estilingue e clique-mira-clique, projéteis, colisão.
  - `horde.js`: ondas, tribos, empurrão, entrada de zumbi.
  - `jukebox.js`: dedução, fichas, música vale para a rua toda, Juninho no silêncio.
  - `backstage.js`: varrer, fritar, relógio que pausa na conversa.
  - `lighter.js`: luz rasante, mapa de altura, cobertura, gás.
  - `comic.js`: shader de retícula, quadros com `clip-path`, onomatopeias, capa.
  - `dialogs.js`: balões + recordatório + RPG + regra de "bater nele".
- `tools/halftone.py` (fallback sem WebGL).
- Assets em `client/public/story5/`.

**Servidor:** flags `book_5`, quase-acertos e iscas, rota `/dezmilanos`.

**DEV:**
- Capítulo "Livro V" com: capa, 22h, 23h, 0h tribos, 2h coro, 3h apagão, bastidor escuro com carteira, 4h, 5h final, "final sem carteira".
- Sliders da força, do tempo da barra e dos pulsos.
- `__s5.goto('3h')`.

**Estimativa:** 1 dia de **protótipo da porta + arremesso** (se segurar a porta não for gostoso, a força muda antes de qualquer arte), depois 7–8 dias.

**Vozes:**
- Horda: "TOOOCAAA—" cortado por ronco (8 variações) + murmúrio em loop.
- Juninho 5, Marquinho ~12 (incluindo o cantarolar), Cida ~10, Filó 15 frases + 4 + 5 da última página, Nonato 4 grunhidos, `log` 3.

**Música:**
- 4 trechos **originais** de ~20s (axé, sertanejo, pagode, rock);
- a melodia do Marquinho;
- 10s de violão do Juninho na abertura.

Dá para fazer no ElevenLabs Music, conferindo a licença de uso comercial. Nada pode lembrar música existente, principalmente a do homenageado.

**SFX:** CLANG da porta, rangido de enrolar, FSSHH do óleo, garrafa quebrando, coxinha batendo (TUM), ficha caindo, vassoura e tampinhas, isqueiro, gerador morrendo.

**Riscos e cortes:**
- **Jurídico:** zero nome, zero letra, zero melodia, camiseta sem rosto. Revisar todas as falas com essa lista antes de gravar.
- **Equilíbrio da porta:** é o coração do conto. Prototipar primeiro, com os números ajustáveis no DEV.
- **Sistemas demais** (a professora do painel se perdeu às 2h): a conversa pausa o relógio, a rampa é de 1 sistema novo por hora, e o "modo leitura" fica disponível.
- **Shader no celular fraco:** fallback pré-retinado.
- **Se apertar:** 5 ondas (some a de 23h e o Marquinho estreia à 0h), sai a coxinha de pedra, e as tribos caem para 3 (sai o Couro).

---
---

# Livro VI — Tá Chegando? (resposta: 101)

`id: 'book_6'` · `title: 'Tá Chegando?'` · `subtitle: 'Livro VI // Cartucho de 16 bits + Foto de Filme'` · `themeClass: 'book-theme-cartucho'` · cursor `cursor_6.png` (mãozinha em pixel art 16 bits com sombra dura de 1px)

## Referência que o brasileiro pega / por que funciona
- **A viagem de família para a praia no fim de ano:**
  - perua lotada saindo de madrugada;
  - isopor no colo da mãe, sanduíche de mortadela, farofa;
  - cachorro no banco de trás;
  - criança perguntando "tá chegando?";
  - o pai que **nunca** pede informação.

  É a memória mais compartilhada da classe média brasileira dos anos 90. A professora do painel chorou no prólogo.
- **Corrida de Super Nintendo** (estilo Top Gear / OutRun): estrada listrada, pôr do sol de cartucho, velocímetro em pixel. Gamer de 25+ reconhece pela paleta; o mais novo, pelo synthwave.
- **P.T. / loop de horror:** o mesmo lugar voltando, cada vez mais errado.
- **A moça de branco da estrada:** a lenda da noiva que pede carona na BR, contada em todo posto do país.
- **Por que funciona:** é o último livro, e a ternura fecha o conjunto. O medo vem do loop e da moça, mas o "chefão" é o orgulho do pai, e todo brasileiro já teve um pai assim. O enigma é a estrada de verdade que todo mundo já pegou ou ouviu falar.

**Cuidados fixos:**
- Perua bege genérica, sem marca e sem logo (todo mundo vai achar que é a do tio, e é isso que a gente quer).
- Posto "Pastel do Tio" sem bandeira de distribuidora.
- Sem "Kodak" nem "Walkman" no texto do jogo: é "a máquina da mãe", "foto de filme" e "toca-fitas". Nos prompts dá para usar "Kodak Gold" como referência de estilo.
- Música 100% original, nada que lembre a trilha do Top Gear.
- A moça não é vilã nem monstro, sem susto barato e sem sangue.
- **Sem scanline nem CRT** (o III também não usa; os dois não compartilham filtro).

## Prólogo do livro
```js
prologuePages: [
  { heading: 'Capítulo I — Quatro da Manhã',
    text: 'Trinta de dezembro, quatro da manhã. A perua bege tá carregada até o teto: isopor, guarda-sol, uma bicicleta amarrada atrás e uma cachorra caramelo que já enjoou antes de sair da garagem. O Júnior tirou a carta faz três semanas. O pai machucou o pé, então hoje quem dirige é o Júnior.' },
  { heading: 'Capítulo II — O Atalho',
    text: 'O pai não precisa de mapa. Ele conhece cada buraco dessa estrada, ele mesmo diz. Depois do pedágio tem um atalho que corta duas horas. A mãe pediu pra perguntar no posto. O pai disse que perguntar é pra quem não sabe.' },
  { heading: 'Capítulo III — Logo Ali',
    text: 'O rádio AM chia previsão do tempo, o caçula pergunta se tá chegando, e a placa do pastel diz dois quilômetros. A praia fica logo ali. Fica sempre logo ali.' },
],
prologue: 'Carta de motorista com três semanas, perua lotada, isopor no colo da mãe e um pai que jura conhecer um atalho. A praia fica logo ali. Fica sempre logo ali.',
summary: 'Você dirigiu a perua da família a noite inteira sem sair do lugar, colecionou fotos que o pai não conseguiu negar e chegou na praia no primeiro dia do ano, com uma carona que nunca tinha chegado.',
```

## Visual e direção de arte

**Conceito: duas línguas visuais de propósito.**
1. **A estrada em 16 bits:** pixel art de cartucho, pôr do sol em faixas, estrada listrada pseudo-3D. É a memória bonita e mentirosa.
2. **As paradas no posto em panorama fotorrealista**, com cara de foto de filme dos anos 90: quente, granulado, data laranja no canto. É o "super realista" do conjunto e a realidade que o jogador tem que **reparar**.

A transição entre as duas é o clique da máquina da mãe: a tela pisca branco de flash e a pixel art vira foto.

**Paleta da estrada** (troca por volta, no código):
- **Tarde (volta 1):** céu em faixas `#2B1B4A` → `#C2457A` → `#F29B4B` → `#FFD27A`; asfalto `#3C3C46`/`#4A4A55`; zebra vermelha e branca; coqueiro `#1F6B3A`.
- **Chuva de verão (volta 2):** céu `#5A6470`/`#8A949E`, asfalto molhado com reflexo, gotas em pixel diagonal.
- **Noite (volta 3):** `#0E1030`, faixa central amarelada, só os faróis iluminam (cone).
- **Madrugada roxa (volta 4):** `#1E1438` → `#4A2A5A`, neblina em faixa.
- **Final:** nascer do sol no mar, `#FFD27A` → `#F7A24B` → azul `#4FA3D9`.

**Técnica:**
1. **Estrada pseudo-3D** pela técnica clássica de segmentos projetados: curva por deslocamento acumulado, morros pela altura dos segmentos, sprites escalados pela profundidade. Render interno em 320×180, ampliado com `image-rendering: pixelated`. Canvas 2D puro, sem WebGL.
2. **Parallax de 3 camadas** no horizonte: nuvens, morros e mar. O mar aparece e some, e é pista visual do litoral.
3. **Pixel art de IA unificada por `tools/pixel16.py`:** reduz por vizinho mais próximo, quantiza numa paleta fixa de 64 cores do conto e remove anti-aliasing. Retratos em 64×64.
4. **A perua envelhece por camadas:** 1 sprite base visto de trás + 4 PNGs de desgaste (ferrugem, tinta desbotada, para-choque pendurado, lanterna quebrada), somados a cada volta.
5. **Panorama do posto:**
   - Imagem cilíndrica 4:1 (~4096×1024), arrastável em Canvas 2D: desenha a fatia visível, com volta ao redor do 0°. FOV ~90°.
   - A **versão noite é edição da base**, não geração nova; senão a geometria muda e a comparação de fotos quebra.
   - Chuva, desgaste do posto, caminhoneiro e moça entram por camada.
6. **A máquina da mãe:**
   - Recorta o que você está vendo e aplica no código o filtro de filme: curva quente, grão, vinheta, flash estourado se for de noite.
   - Data laranja em fonte de 7 segmentos (DSEG, licença OFL): `30 12 '94`.
   - A foto sai com moldura branca, como copiada no laboratório.
7. **Layout sem rolagem:**
   - **Notebook:** `log` no topo; palco 16:9 (`flex:1; min-height:0; aspect-ratio:16/9`); embaixo, uma faixa de painel do carro com `clamp(84px, 18dvh, 150px)`:
     - à esquerda, o **rádio AM** (dial arrastável + mostrador onde aparece o texto do narrador);
     - à direita, os 4 retratos da família + a Pipoca, com o isopor como tampa que abre por cima.
   - **Celular em pé:** palco em cima a 100vw; embaixo, o rádio numa linha (dial horizontal) e os retratos numa linha; o isopor vira gaveta.
   - Testar em 1024×600, 1280×640 e 390×700.
8. **Fontes:** HUD em Press Start 2P (só números e rótulos curtos); a caixa do rádio em VT323 (cara de visor).

**Artes que o dono gera.**

Prompt-base pixel:
`16-bit SNES era pixel art, 1994 racing game style, limited palette, crisp pixels, no anti-aliasing, no text, no logos`

| # | Arte | Complemento |
|---|---|---|
| 1 | Perua base vista de trás | `beige 1980s Brazilian station wagon seen from behind, roof rack with luggage and a beach umbrella, bicycle on the back, generic no brand` |
| 2 | 4 camadas de desgaste | Gerar a perua acabada e recortar as manchas por cima da base (ou pintar à mão) |
| 3 | Retratos 64×64, 3 expressões cada | **Pai Valdir** (50, bigode, camisa de botão aberta, pé enfaixado): normal / teimoso / quebrado. **Mãe Neide** (cabelo armado, viseira): normal / brava / aliviada. **Kel** (13, franja, fone de toca-fitas): tédio / sarcástica / gritando. **Dudu** (7, boné): enjoado / perguntando / dormindo. **Pipoca** (vira-lata caramelo): normal / latindo / dormindo. **Rosinha** (noiva de 1974, véu): serena / triste / sorrindo |
| 4 | Sprites de estrada | Coqueiro ×2, placa verde em branco, marco de km em branco (texto no código), caminhão de traseira ×2, outdoor "PASTEL DO TIO 2 KM" (texto no código), cabine de pedágio, guarda-corpo |
| 5 | Parallax | Mar, morros com mata, nuvens (3 camadas em tile horizontal) |
| 6 | Moça na beira da estrada (sprite) | `woman in white 1970s wedding dress standing on the roadside at night, tiny figure, pixel art` |

Prompt-base foto:
`photorealistic, 1990s 35mm film photo, warm Kodak Gold film look, grain, slight vignette, Brazilian roadside, no text, no logos, no brand names`

| # | Arte | Complemento |
|---|---|---|
| 7 | Panorama do posto (4:1, emenda sem corte) | `360 cylindrical panorama of a small Brazilian highway rest stop at dusk: pastel snack bar with plastic chairs, two fuel pumps with no brand, parked trucks, a beige station wagon parked, coconut trees, a white concrete km marker post near the road, dirt shoulder, distant sea`. Gerar o centro em 16:9, fazer outpainting para os lados até 4:1 e depois outpainting na emenda (a borda direita encostando na esquerda) |
| 8 | Panorama noite | **Edição da 7:** `same image at night, fluorescent lights, insects around lamps` |
| 9 | Caminhoneiro acenando (PNG recortado) | `truck driver in a torn tank top and cap waving, full body, plain background` |
| 10 | Moça em 3 poses (PNG) | Longe, de pé, olhando / acenando pedindo carona / de perto na janela do carro (`bride in 1974 wedding dress and veil, calm sad face`) |
| 11 | Tio do pastel (PNG) | `old man frying pastel behind a counter, apron` |
| 12 | Foto de abertura | `family of five loading a beige station wagon in front of a house at 4am, flash photo, sleepy faces, dog` |
| 13 | Foto final | `beige station wagon parked on a beach at sunrise, family hugging at the shore, dog running`. **Sem vulto.** A florzinha de laranjeira no painel da perua (visível pelo para-brisa) entra por camada no código |
| 14 | Convite de 1974 (rota `/rosinha`) | `1974 wedding invitation card, ornate paper, aged, no text` (texto no código) |
| 15 | Flor de laranjeira (PNG pequeno) | `single orange blossom from a bridal bouquet, white, isolated, photo` |

## Personagens

**Júnior (você).** 18 anos, carta de três semanas, no volante. Mudo como o Seu Zé, mas "fala" pelas escolhas no painel.

**Pai Valdir.** 50 anos, pé machucado, navegador sem mapa. Orgulhoso, engraçado e incapaz de admitir erro. Não é mau: é pai.
- "mapa? MAPA? eu conheço cada buraco dessa estrada, Júnior."
- "não é o mesmo posto. é uma REDE. tem vários igual."
- "pega a direita. a OUTRA direita."
- Quando quebra: "...tá. tá bom. [pausa] eu acho... que eu errei a entrada."

| Opção | Resposta | Consequência |
|---|---|---|
| Perguntar o caminho | "confia no teu pai." | Nada |
| Provocar ("cê sabe mesmo o caminho?") | "se eu sei? essa estrada começa lá em Touros, Júnior! eu conheço cada buraco dela!" | **Pista.** Flag `pai_touros` quando o clipe termina |
| Pedir uma história | Ele conta a lenda da noiva da estrada, que em 74 sumiu a caminho do próprio casamento na praia | Lore. O Dudu escuta e depois é o primeiro a ver a moça |
| Sugerir parar e perguntar | "perguntar é pra quem não sabe." | A "barra de orgulho" dele ganha +1 desculpa no chefão |
| Xingar ("pai, cê é teimoso pra caralho") | A mãe: "RESPEITA TEU PAI!" | Ela confisca o rádio até o próximo posto, e as previsões dessa volta se perdem (voltam na seguinte, porque a lista inteira é relida) |

**Mãe Neide.** Dona do isopor, que é o recurso do jogo: sanduíche de mortadela, guaraná, farofa, bolacha de água e sal, saco plástico. Prática, cansada do marido, ama todo mundo.
- "ninguém abre esse isopor antes do pedágio!"
- "Valdir, pergunta pro moço. só pergunta."
- "Júnior, foto custa dinheiro. o filme tem vinte e quatro poses, não é cinema."

| Opção | Consequência |
|---|---|
| Pedir comida antes do pedágio | "NINGUÉM abre esse isopor." Nada |
| Perguntar se o pai sabe o caminho | "teu pai sabe tudo. menos pedir informação." Só humor |
| Pedir para ela convencer o pai | "Valdir, pergunta pro moço." Ele ignora, mas a fala volta no chefão e conta 1 ponto de ajuda (derruba uma desculpa sem foto) |
| Pedir foto ("mãe, tira foto!") | Tira a foto (ver Gameplay) |
| Xingar | "Júnior, eu troquei tua fralda." Ela fecha o isopor por 1 volta |

**Kel.** 13 anos, toca-fitas sem pilha, sarcástica e observadora. É a testemunha da família: **conta** as coisas.
- "pai, a gente passou por esse caminhão três vezes. eu contei. eu tô sem pilha, eu tenho tempo."
- "a placa do pastel tá dizendo dois quilômetros faz duas horas."
- No chefão: "PAI!"

| Opção | Consequência |
|---|---|
| Perguntar o que ela acha | Ela diz quantas vezes viu cada coisa (caminhão, posto, pastel). É a dica de que tem loop |
| Dar pilha (comprada no posto com o troco da mãe) | Ela volta a ouvir fita e nunca mais briga com o Dudu (as crises de briga somem). **Mas** para de contar e não te socorre no chefão se faltar foto. Dilema de verdade |
| Provocar ("tu é muito chata") | Briga com o Dudu (crise imediata) |
| Pedir desculpa | "tá. mas eu tô contando." |
| Xingar | "vou contar pra mãe." A mãe confisca o rádio até o próximo posto |

**Dudu.** 7 anos, enjoa em curva e pergunta se tá chegando.
- "tá chegando?", em 15 variações: manhoso, bravo, cantado, sussurrado, desesperado, dormindo...
- "manhê, a moça de branco tá olhando pra mim."

| Opção (quando ele pergunta) | Consequência |
|---|---|
| "tá chegando" (mentira) | Ele pergunta 2x mais vezes |
| "não sei" | Ele chora 5s e depois dorme 1 volta (paz) |
| "conta os coqueiros" | Ele conta em voz alta e para de perguntar por 1 volta (às vezes conta certo os coqueiros, uma piadinha) |

**Pipoca.** Cachorra caramelo. Late para quem não devia: no panorama, late virada para a direção onde a moça está (som com pan esquerda/direita). É ajuda opcional para quem ouve.

**Rosinha, a moça de branco.** Noiva de 1974 que pegou a estrada para casar na praia e nunca chegou. Não é vilã: também está perdida na estrada. Fala baixo, educada e triste, com um humor seco.
- "carona até a praia, moço? faz tanto tempo que eu tô indo."
- "tão me esperando. a festa é na praia."
- "eu não tô morta, moço. eu tô atrasada. é diferente."

| Opção | Consequência |
|---|---|
| Dar carona | Ela senta entre a Kel e o Dudu. O Dudu para de enjoar (ela segura a mão dele) e a Pipoca dorme no colo dela |
| Não dar carona | Ela aparece mais perto em cada panorama seguinte, e duas vezes de pé na beira da estrada |
| Perguntar para onde ela vai (a bordo) | "a festa. na praia. o Toninho tá me esperando no altar." Lore |
| "a senhora tá morta?" | "eu não tô morta, moço. eu tô atrasada. é diferente." |
| Provocar ("noiva que foge, é?") | Ela some do banco e reaparece mais perto no próximo posto, sem raiva, só triste |

**O locutor da Rádio Maré Mansa AM. NARRADOR da caixa de baixo.**
- Locutor de madrugada, voz grave, calmo, meio poético.
- **A caixa do narrador É o mostrador do rádio:** quanto melhor a sintonia, mais legível o texto. Fora de sintonia, o texto embaralha (letras trocadas por ruído) e o áudio vira chiado. O narrador depende do verbo REPARAR.
- Falas:
  - "Rádio Maré Mansa, AM, sua companheira de estrada. são quatro e dez da manhã, e o mar tá esperando vocês."
  - "previsão pra quem tá na estrada: na altura de Natal, céu limpo, vento leste."
  - "pra você que tá dirigindo sozinho nessa madrugada: você não tá sozinho. a gente também não sabe onde fica a praia."

**Tio do pastel.** Sempre o mesmo, com a mesma frase e a mesma piscadinha em toda volta: "pastel de queijo saindo. o de carne acabou."

**O caminhoneiro.** Mesma camiseta rasgada no ombro, mesmo boné, mesmo aceno, em todas as paradas.

## Cenários / fases
- **Garagem de casa, 4h:** só a foto de abertura.
- **Estrada (pseudo-3D):** saída da cidade → pedágio → "o atalho" → o loop (4 voltas: tarde, chuva, noite, madrugada).
- **Posto "Pastel do Tio"** (panorama 360): o mesmo posto em todas as paradas, cada vez mais decadente (tinta, letreiro, ferrugem). O marco de km ao lado da pista mostra **um estado diferente** a cada parada.
- **Acostamento:** o chefão, dentro do carro, de noite.
- **A praia:** o final, nascer do sol, foto.

## Gameplay
**Verbo: REPARAR.**

**Dirigir (PC):**
- **←/→ ou A/D** = volante. **↑/W** acelera. **↓/S** freia.
- O **mouse** fica livre para o painel de baixo: girar o dial, arrastar comida do isopor até o retrato de alguém, clicar num retrato para conversar.
- Caminhão e buraco não têm colisão real. Bater faz desacelerar, a mãe grita, o isopor tomba e você perde 1 item. Nunca é game over.

**Celular:** aceleração automática; arrastar no palco troca de faixa; o painel fica embaixo.

**Crises da família:**
- Só aparecem **nas retas**, e **nunca enquanto a previsão do rádio estiver tocando**.
- A **mesma crise nunca aparece em duas voltas seguidas**.
- Cada crise é um balão com relógio em cima do retrato. Resolve com o item certo do isopor ou a frase certa. Ignorar tem consequência mecânica:

| Crise | Resolve com | Se ignorar |
|---|---|---|
| Dudu enjoado (curvas) | bolacha de água e sal, ou "abre a janela" | Se ele vomitar, a janela fica aberta 1 volta e o **vento aumenta o chiado do rádio** (sintonizar fica mais difícil) |
| Kel × Dudu brigando | guaraná dividido, ou mandar o Dudu contar coqueiro | A Kel fica de mal e para de contar por 1 volta |
| Pipoca quer descer | farofa | Ela late sem parar e, no próximo panorama, não indica a moça |
| Pai mandando entrar "à direita" | — | Se você obedece, nada muda (o loop é o mesmo). Se não obedece, ele emburra 1 volta e a barra de orgulho ganha +1 |

- As voltas são curtas (≤1:40), para a crise não virar "simulador de babá".

**Rádio AM (o dial):**
- Dial de 530 a 1600 kHz, arrastável (mouse ou toque).
- Ruído sintetizado (ruído branco + passa-banda + zumbido de 60 Hz) com a voz do locutor mixada por cima.
- `clareza = 1 − |f − f_estação| / largura`. A estação também **deriva** devagar (é AM de madrugada), então precisa de reajuste ao vivo.
- A cada volta a Maré Mansa muda de frequência. O locutor anuncia ("agora em 1020", "agora em 680"), mas só bem sintonizado dá para ouvir o anúncio.
- A caixa de texto acompanha a clareza.
- Com legendas ligadas, a legenda só aparece com clareza ≥0,8. A mecânica fica igual.

**A máquina da mãe (fotos):**
- No posto, "Mãe, tira foto!" recorta o que você está vendo no panorama.
- Na estrada, só dá para tirar foto nas retas. Acima de **40 km/h a foto sai tremida** e o marco fica ilegível. Reparar = diminuir.
- Filme de 24 poses. Abaixo de 6 a mãe briga; com 0 acabou. Dá para comprar 1 filme no posto **uma vez**, com o troco.
- **O álbum é o inventário:** cada foto guarda internamente o que estava no quadro (`caminhoneiro`, `pastel`, `marco_PE`, `perua_desgaste2`, `moca`, `data`...). É isso que vale no chefão.

**Posto (panorama 360):**
- Arrastar para olhar em volta (ou setas). FOV ~90°.
- **A moça** está num ângulo do panorama e **nunca se mexe enquanto está na tela**. Se fica ≥3s fora da tua vista, avança 15° na direção da perua e cresce.
- **Teto de avanço por parada**, para a história acontecer no lugar certo:
  - Posto 1: no máximo 25% do caminho até a perua (fica sempre longe, perto do mar).
  - Posto 2: no máximo 60%.
  - Posto 3: chega na perua. Se o jogador não virou as costas o bastante, depois de 40s ou da primeira foto ela já está na janela, pedindo carona (sem susto, sem barulho alto).
  - Posto 4: se não está a bordo, está do lado da perua.
- A Pipoca late na direção dela.
- No balcão do Tio: pastel (recupera o isopor), pilha (o dilema da Kel), 1 filme extra.
- Voltar para o carro: clicar na perua.

**Progressão:** 4 voltas. Cada uma acrescenta mais cidades na previsão, mais um estado nos marcos, mais uma camada de ferrugem e uma mudança de clima. **A data na foto nunca muda.**

**Falha:** não existe falha dura. O "erro" é perder pista, e o chefão e o "reler capítulo" cobrem isso.

**Duração:** ~15 min (4 voltas de ~1:40 + 4 postos de ~1 min + chefão de ~2:30).

## História passo a passo
1. **0:00–0:30. Foto de abertura.**
   - A foto da família às 4h carrega devagar, como foto de laboratório.
   - Flash. Vira pixel art: a perua saindo da garagem.
   - **LOG ENTRADA** (~0:10).
2. **0:30–2:30. Saída e pedágio.**
   - Tutorial de direção, rádio e isopor. No pedágio a mãe finalmente abre o isopor e paga com a moeda do porta-luvas.
   - As conversas liberam. **Provocar o pai solta o "começa lá em Touros"** (flag `pai_touros`).
   - Depois do pedágio, o pai manda entrar no atalho: placa verde em branco, estradinha de terra que vira asfalto.
   - Aparece a placa do Pastel do Tio: "2 KM".
3. **2:30–3:30. Posto 1 (tarde).**
   - Tutorial do panorama e da foto.
   - O marco ao lado do posto: "PE · km 47". O número da BR está coberto por um adesivo do Pastel do Tio.
   - O caminhoneiro acena.
   - A moça está longe, no fundo, quase um ponto branco perto do mar.
   - O Tio: "pastel de queijo saindo. o de carne acabou."
4. **3:30–5:00. Volta 1 (tarde).**
   - A placa do pastel: "2 KM" de novo. A Kel: "a placa tá dizendo dois quilômetros faz meia hora."
   - A Maré Mansa lê a previsão: Natal, João Pessoa.
   - Marcos na estrada: PB, PE.
5. **5:00–6:00. Posto 2.**
   - O **mesmo** posto, o **mesmo** caminhoneiro acenando igual, o Tio igual.
   - O marco: "AL · km 112".
   - A perua estacionada no panorama já tem a 1ª camada de ferrugem.
   - **LOG VIRADA** (650ms depois da fala do Tio).
6. **6:00–7:30. Volta 2 (chuva de verão).**
   - O Dudu enjoa nas curvas molhadas.
   - A previsão: + Recife, Maceió.
   - Marcos: AL, SE.
7. **7:30–8:30. Posto 3 (fim de tarde chuvosa).**
   - **A moça pede carona** (escolha).
   - Marco: "SE · km 88".
   - Se a carona for recusada, ela fica no acostamento olhando a perua sair.
8. **8:30–10:00. Volta 3 (noite).**
   - Só os faróis. A perua enferruja mais.
   - A previsão: + Aracaju, Vitória.
   - Marcos: ES, RJ.
   - Se a moça está a bordo, ela conversa (lore do casamento). Se não está, aparece de pé na beira da estrada, duas vezes.
9. **10:00–11:00. Posto 4 (noite, decadente).**
   - Letreiro com lâmpada falhando, cadeira de plástico tombada, o caminhoneiro acenando com a mesma camiseta.
   - Marco: "RJ · km 201".
   - Se a moça não está a bordo, está do lado da perua.
10. **11:00–12:30. Volta 4 (madrugada roxa).**
    - A previsão fecha a lista: + Rio de Janeiro, Joinville, Florianópolis.
    - Marco: SC.
    - No fim da volta, o pai: "para aqui. para no acostamento."
11. **12:30–15:00. Chefão: "MAS, PAI..."**
    - O carro parado no acostamento, de noite.
    - O pai ganha uma **barra de ORGULHO** em pixel no topo do retrato, como vida de chefão de cartucho (a piada visual).
    - São 4 desculpas, + 1 se ele emburrou durante a viagem. Para cada uma, você arrasta **uma foto** do álbum até o retrato dele. A Kel grita "PAI!" quando acerta (nada de "objeção", nada de tribunal).
    - Foto errada: "tá vendo? nada a ver." A barra sobe um pouco.
    - **Se falta a foto certa:** a Kel cobre ("eu contei, pai") se estiver contando (sem pilha e sem briga ativa). Senão, a mãe cobre ("Valdir...") e demora mais. A fala guardada da mãe ("Valdir, pergunta pro moço") também derruba uma desculpa. **Nunca trava.**
    - Quando a barra zera, ele quebra: "...tá. tá bom. eu acho... que eu errei a entrada." A mãe segura a mão dele.
    - Ele baixa o vidro e pergunta o caminho... **para a moça de branco**. Se ela está a bordo, ele se vira para o banco de trás; senão, ela está no acostamento, na luz do farol.
    - Ela: "é só seguir reto, moço. eu nunca cheguei. vocês vão."
    - Ela some, e onde estava sobra uma **florzinha de laranjeira** (de buquê de noiva). A mãe pega e põe no painel.
    - A estrada abre para o mar no nascer do sol, e a música vira a única faixa em tom maior do conto.
    - Flash. A última foto: "01 01 95", a perua na areia e a família na beira do mar. **Pelo para-brisa, a flor de laranjeira no painel.**
    - **LOG FIM.**

### As desculpas do pai e a foto que derruba cada uma

| # | Desculpa do pai | Foto que derruba (tag) | Quando acerta |
|---|---|---|---|
| 1 | "não é o mesmo posto. é uma REDE. tem vários igual." | O caminhoneiro acenando em 2 paradas diferentes (mesma camiseta rasgada, mesmo boné, mesma mão). Tag `caminhoneiro` em ≥2 postos | Kel: "PAI! rede de caminhoneiro também?" |
| 2 | "o carro tá ótimo. isso aí é poeira de estrada." | A perua estacionada no posto com desgaste maior que na foto de abertura. Tag `perua_desgasteN`, N ≥ 1 | Kel: "PAI! poeira não come lata!" |
| 3 | "a gente tá ANDANDO, Júnior. olha, já mudou de estado não sei quantas vezes." | Um marco de estado com o MESMO posto ao fundo (`marco_XX` + `pastel` na mesma foto) | Kel: "PAI! mudou o estado e não mudou o pastel?!" |
| 4 | "eu não errei nada. o mapa é que tá errado." / mãe: "Valdir, não tem mapa." | Qualquer foto de posto: a data laranja é sempre "30 12 '94". O jogador arrasta 1 foto e as outras se abrem em leque sozinhas, mostrando a mesma data | Mãe, baixinho: "Valdir... faz quanto tempo que é dia trinta?" |
| 5 (só se ele emburrou) | "é que eu tava esperando vocês pedirem desculpa." | A foto de abertura (a família às 4h, todo mundo junto) | Dudu: "pai... tá chegando?" |

A desculpa 4 é a que dói, e é ela que quebra ele. Fica sempre por último.

## Enigma (101)

**A referência:** a **BR-101** é a rodovia litorânea que nasce em **Touros (RN)** e corre pelo litoral até São José do Norte (RS), passando na altura de Natal, João Pessoa, Recife, Rio de Janeiro, Florianópolis... A família está, literalmente, dirigindo a 101 inteira numa noite só, sem sair do lugar.

**Pista 1: SOM e TEMPO (a ordem)**
- A previsão "pra quem tá na estrada, na altura de..." cresce a cada volta, sempre de norte para sul:
  - volta 1: Natal, João Pessoa;
  - volta 2: + Recife, Maceió;
  - volta 3: + Aracaju, Vitória;
  - volta 4: + Rio de Janeiro, Joinville, Florianópolis.
- **A lista inteira é relida a cada volta**, com as cidades novas no fim.
- "Na altura de" é a forma honesta: a 101 passa pelas regiões metropolitanas e nem sempre pelo centro da cidade.
- Só se ouve sintonizando **ao vivo**, porque a estação muda de frequência e deriva.
- Flag `radio_cidades` com ≥6 cidades diferentes ouvidas com clareza ≥0,8 até o fim do clipe de cada uma.
- Para quem vai fundo: não tem Salvador (a 101 passa pelo Recôncavo, não pela capital) e não tem cidade do Paraná (lá a 101 praticamente não existe). São ausências que confirmam a resposta para quem já desconfiou.

**Pista 2: CONVERSA (onde ela nasce)**
- "essa estrada começa lá em Touros!" só sai se você **provocar** o pai (na saída e no pedágio, ou no "reler capítulo").
- Flag `pai_touros` quando o clipe termina. Só voz, com "[ouvir de novo]" na mochila.

**Pista 3: FOTO (o caminho)**
- Os marcos de km mostram **só a sigla do estado e o km** (PB, PE, AL, SE, ES, RJ, SC). O número da BR, onde ficaria, está coberto por lama ou por um adesivo do Pastel do Tio.
- Comparando as fotos, dá para ver que a sequência é de estados do litoral, na ordem da costa.
- Flag `album_marcos` com fotos **legíveis** de ≥4 estados diferentes (foto tremida não conta).

**Cruzamento:** rádio (a ordem das cidades) + pai (o ponto de partida) + álbum (os estados e o fato de o número nunca aparecer).
**Pesquisa:** "rodovia que começa em Touros" ou "estrada Natal João Pessoa Recife Maceió litoral" → BR-101.
**Solução:** Touros + a costa de norte para sul + a placa que nunca se lê → BR-101 → **101**.

**Por que é anti-IA:**
- As cidades só existem em áudio, numa estação que precisa ser sintonizada ao vivo e que muda de lugar.
- O ponto de partida só existe em áudio, atrás de uma escolha de conversa.
- Os estados estão em fotos que o **jogador** tirou, e só existem se ele reparou e diminuiu a velocidade.
- A última página não tem cidade, estado nem número.
- **Honestidade:** "estrada do litoral" + "101" é chutável para quem pensa em BR famosa. Quem barra é a página molhada.

**Última página:**
```js
riddleLines: [
  { text: 'O homem do rádio sabe a ordem da estrada melhor que o pai.', flag: 'radio_cidades' },
  { text: 'O pai sabe onde ela nasce.', flag: 'pai_touros' },
  { text: 'Juntos, sabem o nome que vocês nunca leram na placa.', flag: 'album_marcos' },
],
```
**Quase-acertos** (narrador locutor):
- 116 → "essa é a do interior, ouvinte."
- 1994 ou 94 → "isso é a data da foto, ouvinte. a foto não muda nunca."

"BR-101", "br 101" e "Br101" normalizam para 101 e valem.

**recordedClues:**
- `radio_cidades`: "• O rádio leu a previsão pra quem tá na estrada, sempre na mesma ordem. [ouvir as que você sintonizou]". Toca os clipes que o jogador pegou, **na ordem**, com chiado leve.
- `pai_touros`: "• O pai jurou de onde a estrada começa. [ouvir de novo]"
- `album_marcos`: "• O álbum tem marcos de estados diferentes. O número da estrada nunca aparece." O álbum abre as fotos de verdade.

**Reler capítulo:**
- Faltando `radio_cidades`: uma estrada curta, de noite, em loop, com o rádio passando a lista inteira e a estação derivando. Sem crises.
- Faltando `pai_touros`: a perua parada na fila do pedágio, só conversa.
- Faltando `album_marcos`: uma volta curta de dia, com marcos na estrada + o posto, e filme novo.

**Rota secreta `/touros`** (só depois de resolver; antes, 404 mudo):
- A foto de um marco **limpo**, sem lama: "BR-101 · KM 0 · TOUROS/RN". Embaixo, com a data laranja: "01 01 95".
- Legenda de rádio: "Rádio Maré Mansa, encerrando a transmissão. boa viagem."
- O `log` segue a escalada das rotas.

**Rota secreta `/rosinha`** (só depois de resolver):
- O convite de casamento de 1974, em papel envelhecido: "Rosa Maria & Antônio Carlos convidam para o enlace, a realizar-se às 19h do dia 31 de dezembro de 1974, na capelinha da praia."
- Carimbo de 1974 em tinta roxa: "NOIVA NÃO COMPARECEU".
- Embaixo, à mão, em caneta azul nova: "cheguei. desculpa a demora. — R."
- `log`: `eu não fiz essa página.` + pausa + `...mas tá. essa pode ficar.` É a única página que ele deixa ficar.

## Momentos do log (topo, fora do livro)
1. **Entrada**
   - Quando: ~0:10.
   - Como: `urgent`, arquivo `story6_entrada.mp3`.
   - Fala: `[long pause] [long pause] [quietly] ...eu nem vou falar nada. [long pause] [groans] ah não. viagem de família. [flat] eu preferia o zumbi.`
2. **Posto 2**
   - Quando: 650ms depois da fala do Tio.
   - Como: `key:true`, arquivo `story6_posto.mp3`.
   - Fala: `[squints] mano. [short pause] o mesmo posto. [incredulous] o MESMO pastel.`
3. **A moça aparece pela 1ª vez** (opcional)
   - Como: só texto, `action` sem `key`.
   - Fala: `quem é a noiva. eu não convidei noiva nenhuma.`
4. **Fim**
   - Quando: 2s depois da foto da praia.
   - Como: arquivo `story6_fim.mp3`.
   - Fala: `[long pause] [whispering, stunned] ...ele perguntou. [shouting] ELE PERGUNTOU. [short pause] [flat] pai nenhum pergunta. esse livro é ficção científica.`

O `log` nunca fala de rádio, cidade, estado, Touros, número ou estrada.

## Escopo técnico e riscos
**Arquivos:**
- `client/src/stories/story6_tachegando.js` + `story6_tachegando.css`.
- `client/src/stories/story6/`:
  - `road.js`: pseudo-3D, segmentos, sprites, clima por volta, foto tremida pela velocidade.
  - `car.js`: perua + camadas de desgaste.
  - `family.js`: crises (sem sobrepor o rádio, sem repetir em voltas seguidas), isopor, retratos, RPG.
  - `radio.js`: dial, ruído AM, clareza, deriva, frequência por volta, caixa embaralhada, lista crescente montada por clipes.
  - `panorama.js`: cilíndrico, moça que avança fora da vista com teto por parada, Pipoca.
  - `camera.js`: foto, filtro de filme, data, álbum com tags.
  - `boss.js`: barra de orgulho, desculpas, fotos, socorro da Kel e da mãe.
  - `chiptune.js`: sintetizador de 4 canais para as faixas originais.
- `tools/pixel16.py`.
- Assets em `client/public/story6/`.

**Servidor:** flags `book_6`, quase-acertos, normalização de "BR-101", rotas `/touros` e `/rosinha`.

**DEV:**
- Capítulo "Livro VI" com: pedágio, postos 1–4, voltas 1–4, carona sim/não, chefão com álbum cheio, chefão com álbum vazio, final.
- Botão "ver emenda do panorama".
- `__s6.goto('posto', { volta: 3 })`.

**Estimativa:** é o conto mais caro. 1 dia de protótipo (estrada + panorama com a moça), depois 11–13 dias.

**Vozes:**
- Pai ~20 (5 desculpas + quebra + Touros + lenda + bordões).
- Mãe ~12, Kel ~12, Dudu 15 "tá chegando?" + 6, Rosinha ~8, Tio 2, caminhoneiro 1 ("bom dia!").
- Locutor: 9 cidades em clipes separados (para montar a lista crescente) + 6 vinhetas + 4 anúncios de frequência + 5 da última página.
- Latidos da Pipoca (4), `log` 3.

**Música:** chiptune **original** em 3 faixas (dia, chuva, noite) + o tema em tom maior do nascer do sol, no sintetizador do código.

**SFX:** motor, freio, pedágio (moeda), clique e flash da máquina, rebobinar filme, isopor abrindo, latido, chuva no teto, chiado AM.

**Riscos e cortes:**
- **Escopo:** ficam os cortes já feitos (4 voltas, 1 panorama base + edição noturna + camadas, moça com 3 poses, sem colisão real, carona ou não levando ao mesmo final). Se apertar mais:
  - as crises caem de 4 para 3 (sai a Pipoca querendo descer);
  - a volta 2 perde a chuva (a paleta muda, o efeito não).
- **Emenda do panorama:** o dono confere arrastando no DEV. Se ficar costura, uma árvore ou um caminhão por camada cobre.
- **Áudio no celular:** o Web Audio só destrava com toque. O toque em "Abrir o Livro" já destrava.
- **Flag do rádio difícil:** mitigada pela lista relida a cada volta e pela ausência de crises durante a previsão.
- **Acessibilidade:** legenda do rádio só com clareza ≥0,8; as fotos têm texto alternativo pelas tags.

---
---

# Ordem de produção sugerida

**Regra geral:** cada livro fica **jogável do começo ao fim com arte provisória** (quadrados, recortes rabiscados, voz de rascunho) antes de gerar qualquer arte final, porque o fole e a porta podem mudar tudo. Nenhuma arte final é gerada antes de o protótipo da mecânica ser aprovado.

| Etapa | O quê | Dias (código) |
|---|---|---|
| 0 | **Infra comum**, junto com o primeiro livro: `BOOK_CLUE_FLAGS`, `POST /api/cave/book-clue`, página molhada + `riddleLines`, `BOOK_NEAR_MISS`, `BOOK_WRONG_LINES`, normalização, "reler capítulo", rotas-prêmio com a escalada do `log`, menu do livro (legendas/fácil/calibração), botões de flag no DEV | 2 |
| 1 | **IV — A Peleja do Fole.** Dia 1: protótipo do fole (mouse + touchpad + celular + síntese). Só segue se for gostoso de tocar. Depois as cenas, a peleja e o folheto | 1 + 8–9 |
| 2 | **V — TOCA...!** Dia 1: protótipo da porta + arremesso com números ajustáveis no DEV. Depois as ondas, a jukebox, os bastidores, o isqueiro e o shader | 1 + 7–8 |
| 3 | **III — Hotel Serra Gelada.** Primeiro a ferramenta "Calibrar câmera III" + three.js com snap PS1. Depois as câmeras, a motoquinha, as máquinas, o Gradim e o labirinto | 10–12 |
| 4 | **VI — Tá Chegando?** Dia 1: estrada pseudo-3D + panorama com a moça. Depois o rádio, as fotos, a família e o chefão | 1 + 11–13 |

**Total:** ~42–48 dias de código.

**Por que essa ordem:**
- O IV e o V são os de maior risco de mecânica e os mais baratos de arte. Se um deles não funcionar, a gente descobre cedo.
- O III depende de ferramenta própria.
- O VI é o maior e se beneficia de tudo que já estiver pronto (sistemas comuns, padrões de voz, testes de rolagem).
- Durante a produção, o livro antigo continua no registry até o novo ficar pronto. A resposta é a mesma, então a estante não quebra.

**Pipeline do dono por livro:**
1. Gerar a arte com o prompt-base.
2. Passar no script do livro:
   - III: `ps1_dither.py`, `ps1_mask.py`;
   - IV: `woodcut.py`;
   - V: `halftone.py` (só fallback);
   - VI: `pixel16.py`.
3. Revisar à mão.
4. Conferir no DEV nos 3 tamanhos de tela.

**Antes de gravar voz:**
- IV: cordelista/repentista revisa as 5 sextilhas e as 9 respostas.
- V: revisão jurídica das falas (zero nome, letra ou melodia).
- Gravar o `log` por último em cada livro, com `steps` medidos no envelope real.

---

# Lista total de artes e vozes para o dono gerar

## Artes

### Livro III — Hotel Serra Gelada (~27 imagens)
- **Fundos (11):**
  - fachada (estática);
  - lobby, bar, bingo;
  - salão apagado + salão aceso (edição da mesma imagem);
  - corredor com porta sem número + banheiro e espelho;
  - banheiro (close);
  - quarto do Gradim;
  - cozinha + câmara fria;
  - porão.
- **Labirinto (1):** tile.
- **Foto de 1958 (2):** com o Seu Zé + sem ele (inpainting).
- **Seu Zé (3):** busto frio, com neve no gorro, de gravata para a foto.
- **Retratos (8):** Lóide ×3, tias ×1 (espelhada no código), Gradim ×2, Ulmar ×1, foto 3x4 da Iolanda.
- **Objetos (2):** motoquinha PNG, fita de máquina PNG.
- **Máscaras de frente:** o dono pinta de vermelho em cada câmera que precisar (estimativa de 5).
- **Feitos no código (não gerar):** folhas datilografadas, mapa do Gradim, plaquinha do espelho, livro de hóspedes, mesa telefônica.

### Livro IV — A Peleja do Fole (~30 imagens)
- **Cenas 3:2 (6):** vila/oficina, estrada da seca, cangaço, romaria, feira, terreiro.
- **Personagens (17 poses):** Tião ×3, Cão ×3, Rosa ×2, Firmino ×1, Coronel ×1, consertador ×1, bode ×2, bando em silhueta ×2, romeiro ×1, capa do folheto ×1.
- **Objetos/estados (8):** mandacaru ×3, chapéu ×4, sanfona de frente (referência).
- **Feitos no código (não gerar):** carimbo EXU · PE, título da capa, cor vermelha e azul, a sanfona da UI.

### Livro V — TOCA...! (~45 imagens)
- **Cenas e painéis (7):** capa, boteco em corte, rua, coro, gerador, nascer do sol com a fila, quadro final.
- **Personagens:**
  - Nonato ×4, Cida ×2, Filó ×2, Juninho ×4, Marquinho ×3;
  - 4 tribos × 5 poses × 2 tons de pele (~40 recortes, ou ~20 se gerar uma pose por variação e espelhar).
- **Objetos (11):** garrafa, coxinha ×2, taco, banquinho, microfone, ficha, isqueiro, tampinha, vassoura, carteira.
- **Feitos no código (não gerar):** carteirinha frente e verso, estampa "ELE NÃO MORREU", relógio, letreiros, onomatopeias, título e preço da capa.

### Livro VI — Tá Chegando? (~40 imagens)
- **Pixel (~30):**
  - perua base + 4 camadas de desgaste;
  - 18 retratos 64×64 (6 personagens × 3);
  - ~10 sprites de estrada;
  - 3 camadas de parallax;
  - moça na estrada.
- **Foto (10):**
  - panorama tarde + panorama noite (edição);
  - caminhoneiro;
  - moça ×3;
  - Tio;
  - foto de abertura;
  - foto final (sem vulto);
  - convite de 1974;
  - flor de laranjeira.
- **Feitos no código (não gerar):** textos dos marcos e placas, data laranja, moldura de foto, HUD, mostrador do rádio.

**Total aproximado: ~140 imagens** (cerca de 100 se as tribos do V forem geradas com espelhamento e menos variações).

## Vozes (ElevenLabs v3: tags em inglês, fala em pt-BR)

| Livro | Personagens e clipes | Total aprox. |
|---|---|---|
| III | Ulmar 3; Lóide ~12; tias ~8 (duplicadas no código); Gradim ~6; Iolanda ~15 + 5 da última página; `log` 3 (`story3_entrada`, `story3_gradim`, `story3_fim`) | ~52 |
| IV | Firmino ~25 + abertura + sextilha dos nomes + 5 da última página; Cão ~15 + estrofe do dia + 3 sextilhas + "volto na próxima seca"; Rosa ~8; Tião 9 respostas + tosse; Coronel 2; consertador 2; `log` 3 (`story4_entrada`, `story4_cao`, `story4_fim`) | ~82 |
| V | Horda 8 "TOCA—" cortados + murmúrio; Juninho 5; Marquinho ~12 (com o cantarolar); Cida ~10; Filó 15 frases + 4 + 5 da última página; Nonato 4; `log` 3 (`story5_entrada`, `story5_coro`, `story5_fim`) | ~67 |
| VI | Pai ~20; Mãe ~12; Kel ~12; Dudu 21; Rosinha ~8; Tio 2; caminhoneiro 1; locutor 9 cidades + 6 vinhetas + 4 frequências + 5 da última página; Pipoca 4 latidos; `log` 3 (`story6_entrada`, `story6_posto`, `story6_fim`) | ~107 |
| Rotas | Opcional: as 5 falas da escalada do `log` em voz (hoje previstas como texto) | 5 |

**Total: ~310 clipes**, dos quais **12 do `log`** (+5 opcionais das rotas).

## Música e efeitos

**Música:**
- **III:** orquestra de baile original de 30s em loop.
- **IV:** nada. Tudo sintetizado no código.
- **V:** 4 trechos de ~20s (axé, sertanejo, pagode, rock), a melodia do Marquinho e 10s de violão. Conferir a licença comercial do ElevenLabs Music.
- **VI:** nada. Chiptune no código.

**SFX** (ElevenLabs Sound Effects):
- **III (~14):** motoquinha em 3 pisos, buzina de pera, telefone de baquelite, máquina de escrever (3), vento, neve pisada, câmara fria, folha, campainha do balcão, rangido.
- **IV (~6):** TOC de taco de madeira, trovão, chuva, bode, tosse, plateia. Os instrumentos são sintetizados.
- **V (~10):** CLANG, rangido da porta, óleo, garrafa, TUM, ficha, vassoura/tampinhas, isqueiro, gerador, papel rasgando.
- **VI (~10):** motor, freio, moeda, clique e flash, rebobinar filme, isopor, chuva no teto, chiado AM, porta de carro, mar.

## Para o dono decidir antes de começar (opcional, nada trava)
1. **III:** confirmar se aceita o three.js (recomendado) ou se prefere já ir de sprite pré-renderizado.
2. **V:** confirmar "ELE NÃO MORREU" (escolha do painel) ou outra frase.
3. **IV:** escolher o cordelista ou repentista que revisa os versos, e definir se a voz do Firmino e do Cão será gravada com gente do Nordeste ou só com vozes do ElevenLabs que tenham sotaque real.
