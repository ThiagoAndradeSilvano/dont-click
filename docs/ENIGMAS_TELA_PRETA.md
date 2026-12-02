# A Tela Preta — enigmas a cada 37 minutos (02/12/2026)

Estudo completo do jogo original: `docs/pesquisa/reports/Enigmas de Dont Believe His Lies.md`
(o nome certo é **"Do Not Believe His Lies: The Unforgiving Riddle"**, app de celular de 2014, 48 níveis, nunca zerado oficialmente).

## Como funciona
- O relógio começa na **primeira vez** que o jogador abre o site (`firstSeenAt` no servidor) e marca de **37 em 37 minutos de relógio**, contando também o tempo parado ou com a aba fechada.
- Quando chega a hora, o jogo espera um **momento seguro** (fora de conto, minijogo, abertura de livro, vídeo, cena, fala do `log`) e a página **cai** com um erro de navegador (`ERR_CONNECTION_CLOSED`).
- **Recarregar** leva a uma **página preta** com uma frase. Nenhuma instrução.
- **Errou:** a linha treme em vermelho; alguns quase-acertos têm resposta própria.
- **Não resolveu:** fica preso. F5, fechar e abrir de novo: a página preta volta por cima de tudo.
- **Acertou:** a página preta fecha numa linha branca e o jogo aparece **exatamente onde estava**, porque o jogo nunca saiu do lugar. Tudo acontece por cima, sem recarregar de verdade; o teclado e o som do jogo ficam parados enquanto a página preta está aberta.
- Se ficou fora várias marcas de 37 min, **só um** enigma espera (não acumula fila).
- As respostas ficam **só no servidor** e são comparadas sem acento, sem espaço e sem pontuação.
- **O número 37 está guardado** pra ser resposta de um enigma futuro.

**Código:**
- `server/src/riddles.js`: relógio, rotas `/api/riddle/state|trigger|solve`.
- `server/src/riddlesData.js`: os enigmas.
- `client/src/riddleGate.js` + `.css`: o erro, a página preta e a volta.
- `tools/make_riddles.py`: gera os áudios e as imagens em `client/public/riddles/`.

**DEV:** capítulo "Tela preta (enigmas a cada 37 min)" no ⚙️ DEV.

## A história contada pelas respostas
Lidas em ordem, as respostas são a confissão de alguém que ficou no escuro, numa casa que era dele. Enquanto isso, "ele" atende com a voz dele e não lembra do dia 13 de setembro. Ninguém explica quem é quem (dá a entender o segredo do `log` sem entregar).

> a luz ficou acesa · ninguém [veio apagar] · eu contei os dias · [parei no] mil · [ele atendeu com a] minha voz · [não lembra do] treze de setembro · [ficou tudo] trancado · não conta [pra ele] · eu lembro de tudo · [a casa] era minha · você abriu

A voz da página preta **não é o `log`**: minúscula, calma, frases curtas, sem palavrão.

## Os 11 enigmas

| # | Na tela | Como resolve | Resposta |
|---|---|---|---|
| 01 | "está escuro aqui." | Tem uma segunda linha em preto sobre preto. Aparece com o brilho no máximo ou selecionando a página (Ctrl+A). | **a luz ficou acesa** |
| 02 | "a luz ficou acesa. / e ________ veio apagar." | Um pontinho no canto de baixo pisca sem parar em **Morse**: `-. .. -. --. ..- . --`. Só dá pra ler acompanhando no tempo. | **ninguém** |
| 03 | "ninguém veio. / o resto eu escrevi lá em cima, / onde ninguém olha." | A frase vai sendo escrita letra por letra no **título da aba** do navegador. | **eu contei os dias** |
| 04 | "eu contei os dias. / parei no maior número / que eu sabia escrever com uma letra só." | Algarismos romanos de uma letra só: I V X L C D M. O maior é M. | **mil** (também 1000 ou M) |
| 05 | "parei no mil. / depois disso o telefone tocou. / ele atendeu com a _____ ___." + áudio | **Tons de telefone (DTMF)**, digitados como em celular antigo: 6 · 444 · 66 · 44 · 2 · 0 · 888 · 666 · 9999 = m i n h a (espaço) v o z. | **minha voz** |
| 06 | "ele tem a minha voz. / mas não lembra deste dia: / 1189695600" | **Horário Unix**: 13/09/2007 (dá dia 13 tanto em UTC quanto em Brasília). Prepara o 13/09 do Arquivo. | **13 de setembro** (também 13/09) |
| 07 | "treze de setembro. / ele esqueceu. / agora alguém bate do outro lado da parede, toda noite." + áudio | **Código de batidas dos presos** (grade 5×5 sem K: linha, pausa, coluna): T R A N C A D O. | **trancado** |
| 08 | "ficou tudo trancado. / 11 · 8 · 27 · 7 · 73 / pra ele." | **Números atômicos**: Na · O · Co · N · Ta = NaOCoNTa. | **não conta** |
| 09 | "não conta pra ele. / isso não é chiado." + áudio | O chiado tem a frase escrita no **espectrograma** (abrindo num programa tipo Audacity). | **eu lembro de tudo** |
| 10 | "eu lembro de tudo. / principalmente desta casa." + imagem | **Olho mágico** (estereograma de pontos): relaxando a vista aparece ERA MINHA. | **era minha** |
| 11 | "a casa era minha. / pela fresta da porta, eu só via isso." + imagem | As "estrelas" são **braile**: v o c e · a b r i u. Ao acertar, aparece "...obrigado." | **você abriu** |

**Quase-acertos com resposta própria (exemplos):**
- #02 "alguém" → "se alguém tivesse vindo, estaria escuro."
- #04 "D" → "esse vem antes."
- #05 os números das teclas → "isso são teclas. eu não falo em teclas."
- #06 "12 de setembro" → "o relógio dele está atrasado."
- #11 "estrelas" → "não são estrelas."

## O que vem depois
- O 12º enigma em diante vai junto com o Arquivo, e um deles terá **37** como resposta.
- Ideias do estudo que ainda não usamos (ver o relatório):
  - entrada que só vale num horário;
  - página arquivada achada por data;
  - arquivo baixado com metadados;
  - pista na própria página do jogo na loja ou no site.
