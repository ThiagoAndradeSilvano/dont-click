# Enigmas de "Don't Believe His Lies": padrões de design

> **CORREÇÃO DA PREMISSA (importante):** não achei nenhum jogo de PC/Steam chamado "Don't Believe His Lies" lançado em 2016-2017. A busca na Steam não retornou esse título (só jogos sem relação, como *BrokenLore: DON'T LIE* e *Her Lie I Tried To Believe*). O jogo que corresponde à descrição é **"Do Not Believe His Lies: The Unforgiving Riddle"** (sigla da comunidade: DNBHL), um app **mobile gratuito (iOS e Android)** lançado em **10/07/2014**, publicado por **theM Dev** e feito pelo designer polonês solo **Łukasz Matablewski**. "Don't Believe His Lies" é o nome que alguns blogs usam. Fontes: [Wikipedia](https://en.wikipedia.org/wiki/Do_Not_Believe_His_Lies); [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004); busca Steam sem resultado (ver Gaps). Tudo abaixo se refere a esse app de 2014.

## 1. Técnicas recorrentes dos enigmas (com exemplos e respostas)

### Takeaway
DNBHL é uma corrente linear de "códigos": cada fase é uma tela mínima, e a única tarefa é descobrir a palavra/frase que destrava a próxima. As técnicas vão de truque de tela (brilho no máximo) e Morse nas primeiras fases até cadeias de vários passos que exigem conhecimento de fora (latim, química, teoria musical, constelações, linguagem Brainfuck), mídia externa (áudio desacelerado, vídeo quadro a quadro, YouTube não listado) e até coisas **fora do app** (a página da loja). Cada resposta é um pedaço de uma história de terror.

### Cited Findings
- **Fase 1, dica escondida no próprio aparelho:** a resposta só aparece com o brilho da tela no máximo. Resposta: **"the first time"**. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004); [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles)
- **Fase 2, Morse:** a mensagem em Morse se traduz em **"I saw him there"**. — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles); [Puzzle Culture](https://puzzculture.com/tag/matablewski/)
- **Fase 3, imagem embaralhada em quadradinhos:** um jogador inverteu as cores, imprimiu, recortou os quadrados e remontou o texto: "The first time I saw him there, I was just a child." O app não dá nenhuma ferramenta pra girar ou mexer na imagem: o jogador tem que tirar print, imprimir e recortar no papel. — [Puzzle Culture](https://puzzculture.com/tag/matablewski/); [Taylor Holmes](https://taylorholmes.com/?p=7594); [Sspai](https://sspai.com/post/29274) (o autor sugere imprimir e recortar)
- **Lista de técnicas citadas pela imprensa:** QR codes, áudio desacelerado, assistir vídeo, quebrar códigos, outros idiomas, procurar mensagem escondida em sites, constelações, química e teoria musical. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004)
- **Mais técnicas:** anagramas, braile, criptografia, palavras onduladas que na verdade são fórmulas matemáticas, um enigma com cara de constelação. — [Puzzle Culture](https://puzzculture.com/tag/matablewski/)
- **Mais técnicas:** um vídeo de câmera de segurança (CCTV) que precisa ser visto segundo a segundo pra achar palavras, um autoestereograma (imagem "olho mágico") e código em Brainfuck. — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles)
- **Cadeia de vários passos (fase 37):** um código leva a um arquivo de música → imagem → outro áudio → código de barras com mensagem escondida → download. A comunidade levou ~5 meses nela. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004)
- **Latim + algarismos romanos + referência literária (fase 38):** a comunidade leu "PRIDIE KALENDAS IANVARIAS MMXV" como 31/12/2015 (véspera das calendas de janeiro) e ligou isso a uma citação de Ovídio e à palavra "TERMINUS". — [Taylor Holmes](https://taylorholmes.com/?p=7594) (relato de thread do Reddit; leitura da comunidade, não confirmada pelo dev)
- **Truque meta, fora do app (fase 14, achado da comunidade, NÃO CONFIRMADO):** a pista estaria na 1ª captura de tela da página do app na App Store; com brilho no máximo e cores invertidas aparece uma teia de aranha. Resposta relatada: **"SPIDER WEB"**. — comentário de leitor no walkthrough do [AppUnwrapper](https://www.appunwrapper.com/2015/01/07/do-not-believe-his-lies-the-unforgiving-riddle-walkthrough-guide/) (página bloqueada pro fetch; conteúdo visto só pelo resumo da busca)
- **Fase 48, a última conhecida:** uma imagem leva a 5 vídeos não listados no YouTube; os jogadores acharam que tinham que mandar um número por e-mail pro dev em um de cinco endereços, e ninguém confirmou solução. — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles); a comunidade "acha que resolveu a #48 mas não tem certeza" — [Puzzle Culture](https://puzzculture.com/tag/matablewski/)
- **Respostas viram frases da história:** entre as 47 respostas conhecidas estão "The first time", "Budapest Hungary", "Ursa major", "Devil door death" e sequências numéricas como "5916172443". — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles)
- Um enigma chamado "Claritas Candor" é citado como exemplo de resposta escondida bem à vista (sem detalhes da solução). — [Engadget](https://www.engadget.com/2015/01/15/crack-the-code-in-do-not-believe-his-lies/)
- Alguns enigmas exigem usar recursos do próprio aparelho celular. — [Wikipedia](https://en.wikipedia.org/wiki/Do_Not_Believe_His_Lies)

### Inferences
- As fases seguem uma rampa clara: (1) truque de tela/aparelho → (2) cifra clássica (Morse) → (3) manipulação física fora do jogo (imprimir/recortar) → (4) conhecimento de fora + pesquisa → (5) cadeias de várias mídias e pistas fora do app (loja, YouTube, e-mail). As duas primeiras ensinam o "idioma" do jogo sem tutorial: a resposta está na tela, mas não do jeito que você está olhando.
- A "assinatura" DNBHL não é uma técnica só; é a combinação de **interface sem ferramenta nenhuma** + **resposta em texto livre** + **a solução mora fora do app** (no brilho, no papel, no Google, na loja, no YouTube).
- Pro naoclique: o que já existe (Morse da lâmpada, PNG aberto como texto, Tesla/Schabowski/Perrault) está bem alinhado com as fases do meio do DNBHL. O truque da App Store (pista na vitrine, fora do jogo) é o paralelo mais direto das rotas secretas na URL do naoclique.

### Gaps
- Não achei uma lista completa e confiável das ~48 fases com respostas: o site oficial e o banco de dados saíram do ar em 2018 ([Wikipedia](https://en.wikipedia.org/wiki/Do_Not_Believe_His_Lies)), o Reddit (r/dnbhl) não pôde ser lido pela ferramenta e o walkthrough do AppUnwrapper deu 403.
- Respostas exatas de "Budapest Hungary", "Ursa major" etc.: não sei a que fases correspondem nem como eram resolvidas.

## 2. Quanto as pistas são escondidas, orientação, dicas, entrada de resposta e erro

### Takeaway
Quase zero orientação: tela preta com texto branco, um campo pra digitar o código e nenhuma instrução. Havia dicas **pagas** (compra no app) que davam pistas parciais, nunca a resposta. Resposta errada mostrava **anúncio**. O design também empurrava de propósito pra solução em grupo.

### Cited Findings
- O jogo dá pouquíssima instrução; o jogador tem que descobrir qual é o código que destrava o próximo enigma. — [Engadget](https://www.engadget.com/2015/01/15/crack-the-code-in-do-not-believe-his-lies/)
- Visual mínimo: texto branco em fundo preto; um cronômetro no canto superior esquerdo conta o tempo desde que você começou. — [Sspai](https://sspai.com/post/29274); abertura com texto branco "sinistro" no preto — [Puzzle Culture](https://puzzculture.com/tag/matablewski/)
- **Dicas:** cada enigma oferece dicas pagas, que não são a solução completa. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004); dicas como compra no app nas fases menos óbvias — [Engadget](https://www.engadget.com/2015/01/15/crack-the-code-in-do-not-believe-his-lies/); na fase 3 a dica vem em 6 pedaços — [Sspai](https://sspai.com/post/29274); a fase 1 não tem dica nenhuma — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles)
- **Resposta errada:** mostra um anúncio. Digitar o código da fase atual leva você de volta direto pra ela. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004)
- **Entrada:** códigos/frases digitados (as respostas conhecidas são frases curtas em inglês ou números). — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles); [Puzzle Culture](https://puzzculture.com/tag/matablewski/)
- Na fase 3 o app não tem como girar ou manipular a imagem ("Zero" ferramentas), então tudo acontece fora do jogo. — [Taylor Holmes](https://taylorholmes.com/?p=7594)
- A comunidade calculou que tentar todas as combinações levaria 36 anos (anti força bruta). — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles)
- Um contador "Puzzle Solved" no site oficial era atualizado à mão, sinal de que o dev ainda acompanhava. — [Puzzle Culture](https://puzzculture.com/tag/matablewski/)

### Inferences
- A orientação vem só da **forma da resposta anterior**: como cada resposta é um pedaço de frase, o jogador sabe que tipo de coisa procura (uma continuação da história). Isso substitui o tutorial.
- O modelo de dica paga + anúncio no erro é o ponto mais criticado (ver seção 4) e não faz sentido pro naoclique. A ideia que dá pra aproveitar é a de **dica em pedaços** (pista parcial, não resposta), entregue pelo mundo do jogo em vez da loja. Isso é compatível com a regra do naoclique de que o `log` nunca explica enigma.
- O naoclique já faz melhor no erro: quase-acertos com fala própria do servidor (`BOOK_NEAR_MISS`) dão retorno sem entregar nada, coisa que o DNBHL não tinha.

### Gaps
- Não confirmei se a comparação de resposta ignorava maiúsculas/espaços nem se havia limite de tentativas.

## 3. Tom e apresentação

### Takeaway
Minimalista e inquietante: tela preta, texto branco, nenhum personagem visível. A narrativa não vem em cutscenes; ela é **montada pelas próprias respostas**, que formam frases de uma história de terror sobre alguém ("him") que persegue o narrador desde criança.

### Cited Findings
- As respostas formam uma história: "The first time I saw him there, I was just a child", "I cannot escape him now". — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004)
- Cada código parece formar um tipo de história, o que aumenta o mistério. — [Engadget](https://www.engadget.com/2015/01/15/crack-the-code-in-do-not-believe-his-lies/); o TUAW elogiou a narrativa — [Wikipedia](https://en.wikipedia.org/wiki/Do_Not_Believe_His_Lies)
- Linhas sinistras como "He is watching you"; o resenhista diz que ler as respostas dá arrepio. — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles)
- Tom descrito como misterioso, minimalista e perturbador. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004)
- Cada solução acrescenta algo a uma narrativa de terror contínua. — [Puzzle Culture](https://puzzculture.com/tag/matablewski/)
- O enigma 38 está em latim formal ("PRIDIE KALENDAS IANVARIAS MMXV"), o que mostra que o texto de algumas fases é curto, críptico e "antigo", não instrução. — [Taylor Holmes](https://taylorholmes.com/?p=7594)

### Inferences
- A frase "Do not believe his lies" no título já é o tom: um aviso em primeira pessoa, curto, sem explicação. Pro naoclique: a "voz" do enigma (charada curta, sem verbo de instrução) é o que dá a sensação DBHL, mais do que a técnica.
- A recompensa de cada enigma ser **uma frase da história** é uma ideia forte e barata: o jogador resolve pra ler o próximo pedaço, não só pra passar de fase. O naoclique pode usar isso nos gaveteiros do Arquivo (cada resposta revela um pedaço de quem o `log` era sem entregar).
- Não há registro de música/áudio ambiente fora dos enigmas de áudio; a atmosfera vem do vazio.

### Gaps
- Não achei descrição de trilha sonora/ambiente sonoro do app.
- O texto exato de cada tela de enigma (as "charadas") não está nas fontes acessíveis.

## 4. Recepção: elogios, reclamações, tempo e dificuldade

### Takeaway
Recebido como fascinante e assustador, famoso por ser "o jogo que ninguém zerou": centenas de milhares de jogadores e zero conclusões. Elogios: mistério, comunidade e narrativa por respostas. Reclamações: dicas pagas e anúncios, saltos impossíveis, história que não fecha e suspeita de que não existe final. Não há tempo de conclusão: ninguém concluiu.

### Cited Findings
- Kotaku (2015): mais de 40.000 downloads e ninguém zerou; a fase 37 levou ~5 meses; a maioria desiste bem antes. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004); ~40.000 tentando e jogadores presos ~8 meses na #37 — [Pocket Gamer](https://www.pocketgamer.com/do-not-believe-his-lies/do-not-believe-his-lies-the-unforgivable-riddle-is-hard)
- Números do site oficial: 321.366 participantes desde 10/07/2014 e 0 conclusões em 14/04/2015 — [Sspai](https://sspai.com/post/29274); a Wikipedia cita +275.000 e zero conclusões (data incerta) — [Wikipedia](https://en.wikipedia.org/wiki/Do_Not_Believe_His_Lies). **Os números divergem** conforme a data da fonte.
- Kotaku deu avaliação mista por causa das dicas pagas, mas chamou o jogo de "pretty damn good". — [Wikipedia](https://en.wikipedia.org/wiki/Do_Not_Believe_His_Lies); o autor da Kotaku suspeitou que parte da dificuldade existia pra vender dica — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004)
- Engadget: jornada "mind-bending", frustra com frequência mas continua divertido; algumas respostas fazem pouco sentido. — [Engadget](https://www.engadget.com/2015/01/15/crack-the-code-in-do-not-believe-his-lies/)
- Pocket Gamer chamou o jogo de coisa rara que une a internet. — [Pocket Gamer](https://www.pocketgamer.com/do-not-believe-his-lies/do-not-believe-his-lies-the-unforgivable-riddle-is-hard)
- Taylor Holmes: "uber hard", ótimo exercício mental, comunidade "fantastic"; uma thread de uma única fase passou de ~20.000 palavras. — [Taylor Holmes](https://taylorholmes.com/?p=7594)
- QooApp (crítico, ~2016-2017): fase 1 sem dica, fases finais muito confusas, a #48 parece impossível, as 47 respostas não formam história coerente, respostas vagas do dev, e sugere que as "mentiras" do título seriam do próprio dev (que teria prometido um final que talvez não exista; isso é especulação do resenhista). — [QooApp](https://news.qoo-app.com/en/post/5323/qoo-review-are-we-fooled-by-the-developer-or-are-we-just-too-stupid-to-solve-puzzles)
- Em 2018 o dev tirou do ar o site e o banco de dados, encerrando o jogo na prática; nunca voltou. — [Wikipedia](https://en.wikipedia.org/wiki/Do_Not_Believe_His_Lies)
- A comunidade se organizou no Reddit (r/dnbhl) e IRC; teorias de que a próxima etapa iria pro mundo real, com local físico e data marcada (não resolvível antes de 31/12). — [Puzzle Culture](https://puzzculture.com/tag/matablewski/)

### Inferences
- A lição de design é dupla: (a) a obscuridade extrema gerou comunidade e fama; (b) sem um final garantido e com monetização no erro, a mesma obscuridade virou desconfiança ("o dev está mentindo"). Pro naoclique, que é single player e precisa ser zerável, vale o DNBHL das fases 1 a ~30 (difícil, mas justo e verificável), não o das fases 37-48 (cadeias que dependem de comunidade e do dev).
- A crítica "as respostas não formam história coerente" mostra que, se a resposta for a narrativa, ela precisa fechar. O naoclique já resolve isso com o enredo do `log`.

### Gaps
- Não há dados de tempo médio de conclusão (ninguém concluiu oficialmente).
- Não achei nota agregada de loja (App Store/Google Play), nem resenhas de usuários Steam (o jogo não está na Steam).
- Não confirmei se alguém concluiu depois de 2017 antes do encerramento de 2018.

## 5. Intenções declaradas do desenvolvedor

### Takeaway
Matablewski falou pouco e de propósito: recusou entrevistas pra preservar o mistério. O que disse foi que o jogo foi feito pra ser resolvido **em grupo** e **devagar**, com a conclusão prevista pro ano seguinte.

### Cited Findings
- Recusou responder perguntas da Kotaku pra preservar o mistério; disse que o jogo foi desenhado pra pessoas trabalharem juntas. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004)
- Esperava que fosse resolvido "someday next year"; citação curta: "it's not how it has been designed" (sobre não ser zerado naquele ano). — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004); mesma declaração atribuída ao io9 — [Puzzle Culture](https://puzzculture.com/tag/matablewski/)
- Disse que fez o jogo pra unir os jogadores na resolução. — [Pocket Gamer](https://www.pocketgamer.com/do-not-believe-his-lies/do-not-believe-his-lies-the-unforgivable-riddle-is-hard)
- Matablewski publicou muitos outros apps, nenhum parecido com esse. — [Kotaku](https://kotaku.com/the-disturbing-puzzle-game-that-nobody-can-solve-1691388004)

### Inferences
- O ritmo era controlado por datas (a leitura de 31/12/2015 na fase 38) e por dificuldade crescente, como um ARG. Um jogo single player como o naoclique não pode depender disso; pode, porém, imitar a sensação com pistas que dependem de tempo real (o Morse da lâmpada já faz isso) e pistas em lugares fora da tela (rotas na URL, metadados de arquivo).

### Gaps
- Nenhum devlog, postmortem ou entrevista longa de Matablewski encontrado. Sem explicação oficial do encerramento de 2018.
