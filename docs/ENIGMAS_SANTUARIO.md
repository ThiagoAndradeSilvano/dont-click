# Os enigmas do Santuário — as 6 placas e a porta lá em cima (02/12/2026)

As placas das estátuas deixaram de ser anos. Agora seguem o mesmo estilo da Tela Preta (`docs/ENIGMAS_TELA_PRETA.md`, inspirada em *Do Not Believe His Lies*):
- nenhuma instrução;
- imagem, som ou tempo real (print sozinho não resolve);
- descobrir o tipo de coisa que a placa é já é metade do enigma.

Cada estátua continua com **1 fliperama + 1 brincadeira + 1 placa**. Os dois jogos dão pistas pro caderno que fazem o jogador desconfiar do tipo de enigma, sem explicar.

## A frase
Cada placa responde **um pedaço** de uma frase. O pedaço vai pro caderno ("O que a estátua I disse: dorme"). As estátuas entregam os pedaços **fora de ordem**; montados na ordem certa, viram:

> **dorme que o papai deixa a luz acesa lá em cima pra você**

Dá a entender, sem dizer, que o `log` foi pai (liga com a carta da filha e o bolo do 13/09 do Arquivo) e também que alguém dizia isso pra ele quando era criança.

**Na Junção:** as estátuas viram pó, o lago seca e uma **escada de mármore branco SOBE**, degrau por degrau, do lago até a abertura de luz no teto da gruta. Lá em cima tem uma porta branca sem maçaneta: *"só abre pra quem lembra o que ele dizia."* O jogador digita a frase (sem acento, maiúscula ou vírgula importando). A porta responde:
- **as 6 partes fora de ordem:** "As palavras estão todas aí. A ordem não."
- **3 a 5 partes:** "Ainda falta alguém dizer a parte dele."
- **certa:** a porta abre pra fora e vira luz, com um cheiro de bolo. O que tem depois ainda não existe.

## As 6 placas

| Estátua | Jogos | Na placa | Como resolve | Resposta |
|---|---|---|---|---|
| **I** (6 anos) | tênis de bar + esconde-esconde | "Toda noite a bolinha fazia o mesmo caminho. / Devagar. Como quem não quer acordar ninguém." + uma telinha de fliperama | A bolinha anda pela telinha e o caminho dela escreve em letra de mão. O rastro some em pouco mais de 1 segundo: precisa acompanhar (ou gravar a tela). | **dorme** |
| **II** (9) | naves + pipa voada | "Conta comigo. / Igual a gente contava na janela." + a janela na chuva | Relâmpago, e o trovão chega N segundos depois (a placa treme no trovão, pra quem joga sem som). Segundos = posição no alfabeto: 12 1 5 13 3 9 13 1. | **lá em cima** |
| **III** (12) | labirinto + pega-varetas | "Pintei a parede do quarto com o que sobrou nas latas." + duas amostras de tinta | O código de cada cor (#646569 e #786100), lido de dois em dois, vira letra: 64 65 69 78 61 = d e i x a. | **deixa** |
| **IV** (15) | bloquinhos + amarelinha | "A gente falava assim quando ele estava perto. / Ele nunca entendeu." + uma amarelinha de giz | Sílabas pulam de casa em casa: QUE PE O PO PA PA PAI PAI. É a **língua do pê**; tirando as sílabas do "pê", sobra a frase. | **que o papai** |
| **V** (18) | luta + bolinha de gude | "Tiraram duas fotos daquela noite. / Nenhuma presta sozinha." + duas imagens de chuvisco | **Criptografia visual:** uma imagem sobre a outra (num editor, modo escurecer/multiplicar, ou impressas em transparência) mostra A LUZ ACESA. | **a luz acesa** |
| **VI** (25) | jogo da velha + garra | "Achei isso na gaveta do meu pai. / Ele dizia que as máquinas liam melhor que gente." + um cartão de papel furado | **Cartão perfurado** de 80 colunas (código Hollerith): cada coluna com dois furos é uma letra: P R A · V O C E. | **pra você** |

## As pistas dos jogos (vão pro caderno)

| Jogo | Pista | Aponta pra |
|---|---|---|
| tênis | bilhete do técnico: a bolinha "pegou mania" e faz sempre o mesmo caminho, "igual minha mãe me ensinando a letra de mão no vidro embaçado" | letra de mão |
| esconde-esconde | a última criança, embaixo da cama, de olho fechado: "shhh" | dorme |
| naves | as moedinhas das naves: A=1, B=2, C=3... | número vira letra |
| pipa | "entre um clarão e outro, a gente contava baixinho" | contar os segundos |
| labirinto | a tela quebrada da fase 256 repete **4D 41 51 55 49 4E 41** (= MAQUINA) | código de dois em dois vira letra |
| pega-varetas | duas latas com um código começando com # no fundo | código de cor |
| bloquinhos | cada linha deixa BLO-PO · CO-PO · CA-PA · I-PI · U-PU | língua do pê |
| amarelinha | as casas são "A PA MA PA RE PE LI PI NHA PA" e as pedrinhas dizem "pê" | língua do pê |
| luta | os 5 golpes do dono do fliperama em bandeirinhas soletram **S O B R E** | uma foto sobre a outra |
| bolinha de gude | as bolinhas só param quando uma fica exatamente em cima da outra | sobrepor |
| jogo da velha | (continua) os lances do Cérebro ↖ → ↓ ← ↘, que abrem o menu da garra | a garra |
| garra | o prêmio, um bonequinho sem rosto segurando um cartão de papel furado | cartão perfurado |

As falas das estátuas também mudaram pra empurrar pras placas novas:
- I: "letra de mão no vidro embaçado, some rapidinho";
- III: "pra máquina, até cor tem número";
- IV: "lá em casa a gente tinha uma língua só nossa";
- V: "tem foto que sozinha não mostra nada" e "meu pai guardava tudo em duas vias";
- VI: "a gente conversava com a máquina furando papel".

**Quase-acertos com resposta da estátua (exemplos):**
- "dormir" → "Quase. Do jeito que a mãe falava."
- os segundos 12151339131 → "Isso são os segundos. A pipa não fala em número."
- o código das cores → "Isso é o que está escrito na lata."
- "quepe opo..." → "Tira a parte que era só pra ele não entender."
- "sobre" → "Isso. Agora faz."
- "você" → "Quase. Tem uma palavra antes."

## Código
- `server/src/santuario.js`: `STATUES` (placa, `plaqueFx`, `plaqueAssets`, respostas, `word`, quase-acertos), `CLUES`, `DOOR_PHRASE` e a rota `/api/santuario/door`. O passo `escada` vira `subiu` quando a porta abre.
- `client/src/santuario/plaqueFx.js`: os efeitos de tempo real (`trail`, `storm`, `hop`).
- `client/src/santuario/santuario.js`: a placa com imagem e efeito, e a porta (`climb`).
- `client/src/santuario/cenario.js`: a escada que sobe (`drawStairs`). `juncao.js` faz o som dos degraus.
- `tools/make_riddles.py`: gera `client/public/santuario/enigmas/` (as duas fotos de chuvisco e o cartão).
- DEV: "6.7 As 6 resolvidas → a Junção" e "6.8 Depois da Junção" (a escada e a porta).
