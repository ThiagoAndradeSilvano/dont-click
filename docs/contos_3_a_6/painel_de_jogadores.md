PAINEL DE JOGADORES — LIVROS III, IV, V e VI (rodadas 5 e 6)

Quem jogou o papel:
- **Caio**, 22 anos, gamer de PC e console, de São Paulo.
- **Márcia**, 40 anos, professora de Literatura, gosta de cinema e não gosta muito de terror.
- **Rafa**, streamer de jogo indie, joga pro chat.

Fonte consultada (só leitura): `C:\Users\Users\.gemini\antigravity\scratch\dont-click\server\src\index.js`, `/api/cave/solve-book`, linhas 1102–1127. Nenhum arquivo foi alterado.

=====================================================================
## 1. LIVRO III — Hotel Serra Gelada (237)

### Referência
- **Márcia:** pegou O Iluminado no prólogo ("caseiro + hotel fechado no inverno"), em uns 15 segundos. Riu alto do "NEVE. no brasil."
- **Caio:** só viu o filme em meme. Pegou quando chegaram as tias gêmeas e a motoquinha no carpete de hexágono, lá pelos 3 minutos. A cara de RE de PS1 ele não pega pelo RE original, pega pelo terror retrô "estilo PS1" que tá em alta no indie. Funciona do mesmo jeito.
- **Rafa:** "o chat vai gritar REDRUM no primeiro corredor. Ótimo."

### É divertido?
- **Rafa:** a melhor ideia do conjunto é salvar alimentando o hotel. Quem jogou RE sente na pele.
- **Problema 1, câmera fixa.** Com o controle relativo à câmera, quando a câmera corta, o "pra frente" muda e o jogador volta pra sala de onde saiu. É o defeito clássico de RE. Precisa da regra do RE remake: a direção que estava apertada continua valendo até soltar a tecla.
- **Problema 2, contradição no save.** O jogo ensina que salvar é perigoso (o salão acende, o Gradim acorda, ele fica mais rápido). Mas o enigma exige exatamente 5 saves. O jogador cauteloso termina com 3 folhas novas e só descobre na última página que faltou. O "reler capítulo" cobre, mas a sensação é de "o jogo me puniu por jogar bem".
  - Sugestão: a folha que sai da máquina tem que dar vontade de colecionar. Por exemplo, a mão do Gradim no mapa: "a pasta tem que ficar completa".
  - Falta definir o que acontece no 6º e no 7º save (folha 11 em branco? a máquina não imprime mais?).
- **Problema 3, labirinto, mecânica ambígua.** Na câmera de cima, S/↓ significa "andar pra baixo da tela", não "andar de costas". Precisa de uma tecla própria pra "andar de costas" (segurar C ou Ctrl): o boneco trava a direção do rosto, anda mais devagar e só assim a pegada encaixa. Do jeito que está escrito, o jogador vai achar que encaixar pegada é sorte.
- **Márcia:** os 4 primeiros minutos são andar, ler folha e conversar. Pra ela tá ótimo. Pro Caio é lento, mas o primeiro "clac-clac" aos 2:30 salva.

### Enigma
- **Justo?** Sim. 712 no espelho + TIMBERLINE nas folhas → pesquisa → 237. A tinta mais fraca (B4) e o pisca roteirizado (B1/B2) resolvem os dois riscos maiores.
- **Falta um quase-acerto pro 712.** Quem lê o espelho "do jeito que tá" digita 712. Com o 217 vai acontecer muito. Precisa de fala própria do mundo do livro.
- **Os algarismos espelhados** de 2 e 7 com `scale(-1,1)` viram rabisco ("S", "Γ"). Usar fonte de plaquinha bem grossa e testar se a pessoa lê "217 espelhado" em 2s.
- **Dá pra jogar numa IA?** Honestamente, sim: qualquer IA (e qualquer fã) responde 237 pelo tema. O que protege é só a trava de flags. Na prática, o livro vira "junte as pistas" pra quem já sabe, e o "aha" do 217 → 237 fica de bônus pra quem não sabe. Aceitável, mas ver o item de UX da trava na seção 5.
- **Pista demais ou de menos?** Na medida.

### Visual
CG pré-renderizado com dithering, frio. É único no conjunto. Ressalvas:
- O custo é o mais alto (three.js + calibração de câmera).
- Fica próximo do VI no CONCEITO "nostalgia de console", mas não na tela: frio e dithered contra pôr do sol saturado. Pode, desde que nenhum dos dois use o mesmo filtro de CRT/scanline.

=====================================================================
## 2. LIVRO IV — A Peleja do Fole (1912)

### Referência
- **Márcia:** Auto da Compadecida na hora. O filme 2 saiu no fim de 2024, então tá fresco. Pegou o cordel e a cantoria. Gonzaga ela só desconfiou na estrofe da Santa Luzia, e confirmou com "ele volta rei". Achou lindo ele nunca ser nomeado.
- **Caio:** pegou a Compadecida e o cordel. Gonzaga só pesquisando "Exu PE", e aí a cidade entrega na primeira busca. Tudo bem, é a pesquisa funcionando.
- **Rafa:** jogador nordestino vai fazer vídeo chorando com esse conto.

### É divertido?
- **Rafa:** é o mais original do conjunto e o mais arriscado. Se o fole for gostoso, vira clipe viral. Se o timbre soar chiptune, todo mundo larga em 2 minutos. O protótipo de 1 dia antes de tudo é obrigatório mesmo.
- **Caio:** tem coisa demais pra aprender em 15 min: 8 teclas, duas notas por botão, sentido do fole, ar e tempo. "É Guitar Hero com embreagem." A rampa precisa ser bem mais lenta:
  - oficina só com 2 botões;
  - bode com 3;
  - mandacaru com 4 + o gêmeo;
  - as 8 teclas só na peleja.
- **Touchpad pela rolagem (A4):** boa ideia, mas tem uma armadilha. A rolagem de touchpad tem INÉRCIA (continua rolando depois que tira o dedo), e a roda de mouse anda em degraus (a pressão falha). Precisa suavizar o `deltaY` e cortar a inércia (ignorar evento com queda exponencial depois de soltar), senão o fole "anda sozinho".
- **Márcia, sobre a peleja (C1):** as palavras só aparecerem nos 2 últimos tempos é pouco. Em baião de ~110 bpm, 2 tempos dão ~1,1s pra ler 3 palavras E tocar. "Minha mãe não consegue, e ela é a público desse conto." Proposta: as palavras aparecem no começo da frase do Tião (o compasso inteiro, ~2,2s). No modo fácil, o tempo dobra.
- **Márcia, a "deixa" provavelmente tá errada.** Pelo que ela conhece de cantoria, a deixa obriga o PRIMEIRO verso de quem responde a rimar com o ÚLTIMO verso do outro. Hoje nenhum primeiro verso do Tião rima com a deixa:
  - "Sou miúdo, mas sou firme";
  - "Emprestada, mas tem dono";
  - "Meu fôlego é miudinho" (rima em -inho, mas a deixa da rodada 3 é -ão).

  Correção que não mexe no jogo: reescrever o 1º verso do Tião pra rimar com a deixa e manter a escolha no último verso, rimando com os versos 2 e 4 dele. O texto do jogo e o doc param de dizer "a resposta tem que rimar com o último verso dele". O cordelista confirma. Exemplo pro 1º verso da rodada 1: "Sou pequeno, mas sozinho" (7 sílabas). Conferi a métrica da rodada 1 do Cão e das respostas certas: tudo em 7.

### Enigma
- **Justo e o melhor dos quatro.** São 3 pistas de 3 sentidos diferentes (físico, som, conversa), e nenhum texto entrega.
- **Risco do carimbo "EXU · PE":** ele aparece no céu da gravura, mas o olho do jogador tá na sanfona e no barbante de notas, lá embaixo. Precisa de um "TOC" de bloco de madeira quando a borda carimba, mais uma tremida leve, senão o jogador passa a cena inteira sem ver.
- **Dá pra jogar numa IA?** Não antes de ter as pistas. Depois de ter "Exu" + "Santa Luzia", sim, mas aí já é mérito do jogador.
- **Pista demais ou de menos?** Na medida.

### Visual
A xilogravura em 2 tons é forte e diferente. Tem 3 sobreposições:
- **(a) Bonecos de papel com giro e pulinho** lembram os recortes que balançam no Conto 2. Melhor: personagem que "carimba" na cena (aparece de uma vez, com um tranco de impressão) em vez de balançar.
- **(b) Carimbo como motivo forte**, e o Conto 1 já tem a gaveta de carimbos. Aceitável, mas o carimbo do IV não pode ter o mesmo som nem a mesma animação do Conto 1.
- **(c) O papel #E8DCC0 do IV e o #F2E4B8 do V são quase a mesma cor**, e os dois livros vêm em sequência. Ver o V.

=====================================================================
## 3. LIVRO V — TOCA...! (1945)

### Referência
Todo mundo do painel pegou em 1 segundo, pelo título. É a referência mais forte do conjunto.
- **Rafa:** "o chat vai completar a palavra antes do zumbi roncar". A fala do log no coro ("eu não vou completar essa frase") acerta em cheio.

### É divertido?
- **Caio:** o mais divertido dos quatro. A porta de aço, o estilingue de coxinha e a jukebox de dedução são ótimos. A coxinha de pedra virando vantagem é ótima.
- **Márcia:** sistema demais ao mesmo tempo: porta, arremesso, 2 ajudantes, jukebox, varrer, fritar, conversar com 4 pessoas e isqueiro. Ela se perde na onda das 2h. Pedidos:
  - **Conversa pausa o relógio do bastidor.** Ouvir o Marquinho "até o fim" com 30s de relógio andando é estresse ruim, e a pista `dez_mil` está aí.
  - **Explicar no doc o que é "sem ter batido nele naquele bastidor".** Não ficou claro o que é "bater" (arremesso que acertou? taco?).
  - **Rede de segurança da carteira:** se ela não entrou às 3h nem às 4h, às 5h ela tem que estar no meio-fio, com garantia. Senão o jogador termina o livro sem a pista e não sabe que ela existia.
- **Conflito de controle:** segurar a porta com o mouse na alça impede arremessar com o mouse. O doc tem Espaço como alternativa. Ela tem que ser o controle PADRÃO no PC, com o mouse livre pro arremesso, e o arraste da alça fica como opção.
- **Márcia, sobre as tribos:** a "pandeirada" com camisa de time é o estereótipo mais perigoso (pode ler como "periferia"). Pedidos:
  - diversidade de tom de pele dentro de TODAS as tribos;
  - nenhuma tribo com cara de "favela";
  - a piada é sobre o gosto musical, nunca sobre quem a pessoa é.
- **"ELE VIVE" (pergunta da R6):** o painel votou contra os dois.
  - "ELE VIVE" é a frase gospel mais forte do país, num zumbi = piada de ressurreição. Vai ofender gente e não é a piada que vocês querem.
  - "FÃ Nº 1" é seco demais.
  - Proposta: **"ELE NÃO MORREU"**. É o grito real de fã ("Raul não morreu"), num zumbi a piada é dupla (o próprio Marquinho morreu) e não tem leitura religiosa.

### Enigma
- **Justo.** A luz rasante é a mecânica mais bonita de enigma do conjunto e é bem anti-print.
- **Quem barra é só a trava.** Pelo título, qualquer brasileiro sabe quem é, e a resposta é uma busca. O doc já admite isso, e o painel concorda que é a intenção do dono.
- **Números-isca:** "Sócio nº 1979", "Nº 13", "Rua Treze" e "Cr$ 15,00" são boas iscas. O 1979 vai ser digitado. Não precisa de quase-acerto, mas o "errado" tem que ser do mundo do livro (ver a seção 5).
- **A carteirinha tem que ser legível** pra quem tem vista cansada. Testar com gente de 40+ antes de fechar o raio da chama e o ruído.

### Visual
A retícula CMYK com quadro de HQ é inconfundível. O único problema é o papel bege igual ao do IV. Correção:
- o V é quase todo NOITE (ciano, preto e o amarelo do bar);
- o papel jornal aparece só nas calhas, nas bordas e no recordatório;
- de miniatura, o IV fica "bege + preto + vermelho" e o V fica "ciano + amarelo + magenta".

=====================================================================
## 4. LIVRO VI — Tá Chegando? (101)

### Referência
- **Márcia:** chorou só de ler o prólogo. "Isopor no colo da mãe" e "o pai não pergunta" são o Brasil inteiro.
- **Caio:** pegou Top Gear pela paleta (ele conhece pelo synthwave/outrun) e o loop de P.T.
- **Todos:** pegaram a noiva da estrada e o "tá chegando?". É o livro com mais chance de emocionar.

### É divertido?
- **Rafa:** dirigir com o teclado e cuidar do painel com o mouse é ouro de stream.
- **Risco 1, repetição.** Na volta 3 e na 4 as crises viram tarefa ("simulador de babá"). Manter as voltas curtas (≤1:40) e nunca repetir a mesma crise duas voltas seguidas.
- **Risco 2, a moça avança fora da vista.** Com o FOV de 90°, ela avança toda vez que o jogador vira pra fotografar o marco. Do jeito que está, ela pode chegar na perua no posto 1 ou 2. O avanço tem que ser calibrado pra ela pedir carona NO POSTO 3 (onde a história pede), com teto de avanço por parada.
- **O chefão "MAS, PAI..." com foto como prova:** o gamer pega "Ace Attorney sem tribunal" e adora. A desculpa 4 (a data) é a melhor cena dos 4 livros.

### Enigma
- **Justo.** Rádio sintonizado ao vivo + escolha de conversa + fotos que o próprio jogador tirou. É bem anti-IA.
- **"Touros" é pouco conhecido**, mas a busca "estrada começa em Touros" acha a BR-101 na hora. Os quase-acertos 116 e BR-101 normalizado estão certos.
- **O que fica difícil de verdade** é a flag do rádio: 6 cidades com clareza ≥0,8 até o fim do clipe, dirigindo e cuidando de crise. Como a lista inteira é relida a cada volta, é justo, desde que as crises NÃO apareçam enquanto a previsão toca.

### Visual
O pixel 16 bits com a foto de filme fotorrealista é o mais bonito no papel. Distinto de todos.

=====================================================================
## 5. O QUE VALE PROS 4 LIVROS

### 5.1. Repetições entre os livros (o painel achou 4)
- **III e VI têm narrador de RÁDIO** (a Iolanda num painel de rádio de válvula; o locutor AM no mostrador). Dois livros com a mesma caixa de narrador. O rádio do VI é a mecânica do enigma, então quem muda é o III. Proposta:
  - a Iolanda vira a TELEFONISTA da cidade;
  - fala pelo telefone da recepção que "estava mudo" e só toca pra ela;
  - a caixa vira uma mesa telefônica de 1958, com cabos e pinos (a cara do hotel);
  - o sotaque gaúcho e as falas continuam iguais.
- **III e VI terminam com foto revelando uma figura** (o Seu Zé em 1958; o vulto branco no fundo da praia). É o mesmo truque de final duas vezes, e o do III é o mais forte (é a homenagem ao filme). No VI, tirar o vulto da foto. No lugar dele, a florzinha de laranjeira no painel da perua, dentro da foto. Mais sutil e mais bonito.
- **Rota secreta com a mesma fala do log.** "eu não fiz essa página. quem tá fazendo página no MEU servidor" se repete em /timberline, /exu, /dezmilanos e /touros (e o /basile já tem a mesma ideia). Na 3ª vez vira piada gasta. Fazer escalar:
  - /timberline: "eu não fiz essa página."
  - /exu: "de novo. quem tá fazendo página no MEU servidor."
  - /dezmilanos: "...tá. alguém tá de sacanagem comigo."
  - /touros: "PARA. para de fazer página."
  - /rosinha: "...essa pode ficar." Continua sendo a única exceção, e fica mais forte.
- **Os finais do log são todos "relutante, amoleceu".** "não vou mais em hotel", "foi bonito, não conta", "odeio que achei engraçado" e "eu vi um milagre hoje" é amolecer 4 vezes seguidas, e o log é Rick Sanchez. Pedidos:
  - manter UM final mole (o do IV, que é raro e por isso funciona);
  - deixar o do VI ácido, mais na linha de: `[whispering, stunned] ...ele perguntou. [shouting] ELE PERGUNTOU. [short pause] [flat] pai nenhum pergunta. esse livro é ficção científica.`
  - o do III e o do V estão no tom.

### 5.2. O log, em geral
- **Tom certo e falando pouco:** 3 a 4 falas por livro, só entrada, virada e fim, e nunca toca em enigma.
- **Caps:** "NEVE", "ZUMBI?!", "BOTECO?!" e "MANO" são choque, então estão dentro da regra. "ELE PERGUNTOU" é comemoração e fica no limite; com a troca acima, o caps vira choque.
- **Arco sugerido entre os livros:** a reação de entrada de cada livro devia mostrar o log ficando mais paranoico com "quem tá fazendo isso no meu servidor":
  - III: nega;
  - IV: irrita;
  - V: tenta ignorar;
  - VI: fica quieto antes da piada.

  Isso prepara o plot twist sem entregar.

### 5.3. UX da trava de pistas (o painel achou isso grave)
- **Se o campo de resposta aceita número com flag faltando,** existem duas saídas e as duas são ruins:
  - responder "errado" pra resposta certa: a Márcia digitou 237 no minuto 1, levou "errado" e passou meia hora procurando outro número;
  - responder "manchado": confirma o chute.
- **Correção:** enquanto faltar flag, a página está MOLHADA e não dá pra escrever. Sem campo de resposta, só as manchas mostrando o trecho que falta. O campo aparece quando a última flag cai. Assim não tem vazamento nem engano.
- **As falas de erro atuais não servem pros livros novos.** Hoje elas são do log (`server/src/index.js`, linhas 1117–1122) e duas explicam o enigma ("cruza o que vc viu lá dentro do conto com o texto da página", "faz a conta com calma").
  - Isso fere a regra "o log nunca explica enigma".
  - "faz a conta" é falso no III, no V e no VI, que não têm conta.
  - Nos livros novos, o erro tem que ser dito pelo narrador do livro, junto com os quase-acertos.

### 5.4. Os 4 visuais
Entre si e com os contos 1 e 2: aprovados como diferentes. Ajustes:
- o papel do IV e o do V (ver o V);
- os bonecos do IV versus os recortes do Conto 2;
- nenhum filtro de CRT em comum entre o III e o VI.

### 5.5. Escopo
- **Dias de código:** III 10–12, IV 9–10, V 8–9, VI 11–13, total de ~40 dias.
- **Produção do dono:** ~270 clipes de voz e ~80 artes.
- **Rafa:** "um conto mal acabado é pior que três bons."
- **Ordem IV → V → III → VI aprovada.** Mas cada livro tem que estar jogável do começo ao fim com arte provisória antes de gerar arte final, porque o fole e a porta podem mudar tudo.

=====================================================================
## 6. LISTA PRIORIZADA DE MUDANÇAS OBRIGATÓRIAS

1. **Trava sem vazamento:** com flag faltando, a página não aceita resposta (sem campo). Os erros e os quase-acertos dos livros novos são falados pelo narrador do livro, e saem as falas genéricas do log que explicam o enigma ("faz a conta", "cruza com a página").
2. **IV, a deixa:** reescrever o 1º verso de cada resposta do Tião pra rimar com o último verso do Cão. Não chamar a escolha final de "deixa". O cordelista confirma antes de gravar.
3. **IV, o tempo da escolha da rima:** as palavras aparecem no começo da frase do Tião (~2,2s), não só nos 2 últimos tempos. No modo fácil, o dobro.
4. **IV, o touchpad:** suavizar o `deltaY` e cortar a inércia da rolagem, senão o fole anda sozinho.
5. **IV, a rampa das teclas:** 2 → 3 → 4 + gêmeo → 8 só na peleja.
6. **IV, o carimbo EXU:** som de bloco de madeira + tremida leve quando carimba, porque o olho está na sanfona.
7. **III, a câmera fixa:** a direção apertada continua valendo depois do corte de câmera, até soltar a tecla.
8. **III, o labirinto:** tecla própria de "andar de costas" (trava o rosto e anda devagar). S/↓ continua sendo só "pra baixo".
9. **III, o quase-acerto do 712** e a plaquinha espelhada testada pra leitura em 2s.
10. **III, os saves:** dar motivo de colecionar folha (o mapa do Gradim pede a pasta completa) e definir o que acontece depois da folha 10.
11. **III, o narrador:** a Iolanda passa a falar pelo telefone. A caixa deixa de ser painel de rádio e vira mesa telefônica de 1958. O rádio fica só pro VI.
12. **VI, o final:** tirar o vulto branco da foto da praia (o truque é do III) e trocar pela flor de laranjeira no painel da perua.
13. **VI, a moça:** limitar o avanço por parada, pra ela chegar na perua só no posto 3.
14. **VI, as crises:** nenhuma crise enquanto a previsão do rádio estiver tocando. A mesma crise nunca em duas voltas seguidas.
15. **V, o relógio:** conversar pausa o relógio do bastidor. A carteira tem garantia de aparecer no meio-fio às 5h se não entrou antes. Explicar no doc o que é "bater nele".
16. **V, o controle:** Espaço segura a porta (padrão no PC) e o mouse fica livre pro arremesso.
17. **V, a camiseta:** trocar "ELE VIVE" por "ELE NÃO MORREU".
18. **V, as tribos:** diversidade de tom de pele em todas e nenhuma com código de "periferia".
19. **V e IV, o papel:** o V é noite (ciano, amarelo, magenta), com o papel só nas calhas. O IV fica com o bege e o vermelho.
20. **IV, os bonecos:** entram "carimbando" na cena, sem o balanço de recorte do Conto 2. O som e a animação do carimbo são diferentes dos do Conto 1.
21. **Log, as rotas:** a fala escala de rota em rota. Não repetir a mesma.
22. **Log, os finais:** só o IV termina mole. O VI vira choque ácido ("pai nenhum pergunta. esse livro é ficção científica.").
23. **Produção:** cada livro jogável de ponta a ponta com arte provisória antes da arte final. Protótipo do fole (IV) e da porta (V) primeiro, como já estava.

Avaliação geral do painel:
- **VI:** o que mais emociona.
- **V:** o mais divertido.
- **IV:** o mais original e o mais arriscado.
- **III:** o mais caro, e o mais "gamer".

Os quatro valem a pena com as correções acima.