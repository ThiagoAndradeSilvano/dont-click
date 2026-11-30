# Livro V — TOCA...! (resposta: 1945)

> Gibi de terror de banca, sexta-feira 13 num boteco cercado de zumbi. Homenagem escondida a um roqueiro baiano: o nome dele **nunca** aparece, nenhuma letra e nenhuma melodia dele toca (as músicas da jukebox e o "lalaiá" do Marquinho são originais, feitas no código).

## A história
- **Bar Saideira, Rua Treze.** Voz e violão com o Juninho, pastel da **Tia Cida**, o **Seu Filó** no caixote de sempre e o **Nonato** (o jogador, dono do bar) atrás do balcão.
- Lá do fundo alguém gritou o pedido de sempre ("TOCAAA—") e virou zumbi no meio da palavra. O Nonato puxou a porta de aço. A rua inteira quer entrar: não querem cérebro, querem um pedido.
- **Marquinho**, o zumbi fã de camiseta preta "ELE NÃO MORREU", espia pelo basculante a noite inteira. Toda sexta ele pede a mesma música e ninguém toca.
- **5h:** o sol vem vindo, a horda para. O Nonato solta a porta, pega o microfone do palquinho e entrega pela fresta. O Marquinho cantarola, a horda faz coro baixinho e no nascer do sol eles vão embora em fila. "CONTINUA... NA PRÓXIMA SEXTA."

## Gameplay
- **Porta de aço (o verbo é SEGURAR):** ESPAÇO ou o botão **SEGURAR**. A horda empurra em pulsos (2-4s empurrando, 1-1,5s descansando). Segurar gasta a FORÇA em 8s; soltar recupera 2x mais rápido. O jeito é segurar no empurrão e soltar no descanso.
- Fresta acima de 40% = zumbi passa por baixo. Porta toda aberta por 3s ou 3 zumbis dentro = **A PÁGINA RASGOU** (recomeça a hora; depois de 2 rasgos o Seu Filó oferece o *modo leitura*, horda 25% mais fraca).
- **Arremesso:** clique na porta (o Nonato mira sozinho) ou arraste a partir do Nonato e solte (estilingue, com arco tracejado nos 3 primeiros). Coxinha (atordoa 2s), coxinha de pedra (4s), garrafa (forte, mas a Tia Cida reclama e a próxima fritura rende menos), taco (atravessa 2). Na fresta de 15-40% o arremesso acerta quem empurra lá fora; porta fechada = CLANG.
- **Calço (C ou botão):** banquinho embaixo da porta segura sozinho por 6s (3 por hora).
- **3 entradas:** porta (o Nonato), basculante do banheiro (o Seu Filó segura se tiver tomado uma dose; senão o Nonato tem que ir lá) e a janela da cozinha (a Tia Cida frita quem aparece com o pastel, até acabar o pastel). A/D, setas ou clique troca de lugar.
- **Jukebox (dedução):** cada tribo se acalma com a sua música e fica mais brava com a dos outros. Abadá = axé, Chapelão = sertanejo, Camisa Florida = pagode, Couro = rock. O **Juninho** (o violeiro, agora zumbi) só se acalma no **silêncio**: com música ele empurra mais. Fichas são poucas; varrendo o chão no bastidor acha mais.
- **Horas:** 22h (tutorial) · 23h (o Marquinho aparece) · meia-noite (jukebox acende, só Abadá) · 2h (o CORO: a horda inteira para e respira... e o ronco corta a palavra) · 3h APAGÃO (o gerador morre, só o isqueiro da Tia Cida e a lanterna do celular; a carteira do Marquinho cai se a porta ficar numa fresta de 15-30% por 1s) · 4h (todas as tribos) · 5h (final).
- **Bastidor (30s entre as horas):** varrer (acha ficha), fritar coxinha (tirar na hora certa: crua / dourada +3 / passou e virou coxinha de pedra +2), espiar a fresta (silhuetas da próxima horda), acender o isqueiro na carteira, e **conversar estilo RPG** (pausa o relógio):
  - Tia Cida: pedir pastel (força cheia), elogiar (+2 na próxima fritura), pedir pra fugir, reclamar do preço (ela sai da janela por 20s), xingar (sai por 60s).
  - Seu Filó: conselho (15 frases), dar uma dose (ele segura o basculante na próxima hora), tirar a garrafa dele (ele não segura nada), xingar.
  - Juninho: perguntar se tá bem, pedir desculpa pela gorjeta de ontem (empurra menos), provocar (empurra mais), xingar (ele chora).
  - Marquinho: **perguntar do ídolo** ("nasceu faz dez mil anos, sabia?"), oferecer cerveja (fica calmo na próxima hora), cantar errado (a horda vem menor), provocar (arranca a moldura do basculante: entram 2 de uma vez), xingar. Se você tacou coxinha nele, ele só diz "cê me tacou coxinha, Nonato."

## Enigma (1945)
- **O exagero:** o Marquinho jura que o ídolo dele "nasceu faz dez mil anos" (só aparece na conversa).
- **A carteirinha:** o verso da carteira do fã-clube parece em branco. É escrita sem tinta, só o sulco da caneta. Com o **isqueiro** baixinho (luz rasante) o sulco faz sombra e aparece: "festa do aniversário dele: **28 de junho** — **Salvador / BA** — levar bolo".
- Última página (charada): *"Ele jurava uma idade que nenhum cartório aceita. O fogo baixo leu na carteira onde e em que dia ele fazia festa. Junta o exagero com a festa e pergunta pro cartório: o ano dele é a resposta."* → o roqueiro baiano que cantava ter nascido há dez mil anos nasceu em Salvador, em 28/06/**1945**.
- Quase-acertos com resposta própria no servidor: `10000`, `1989`, `1979`, `2806`.

## Arquivos
- `client/src/stories/story5_toca.js` (jogo inteiro: cena em canvas, porta, arremesso, jukebox, horas, bastidor, conversas, isqueiro, final)
- `client/src/stories/story5_toca.css`
- `server/src/index.js`: `BOOK_NEAR_MISS.book_5`
- DEV (só no `npm run dev`): `__s5.goto(0..6)`, `__s5.backstage()`, `__s5.final()`, `__s5.step(seg, segurando)`, `__s5.lighter()`, `__s5.draw()`.

## O que o dono pode gerar (opcional: tudo já roda com arte feita no código)
Basta salvar com o nome certo que o jogo troca sozinho.

### Cenário — `client/public/story5/`
Prompt-base: `brazilian horror comic book panel, 1980s newsstand comic, thick black ink outlines, flat colors cyan #2AA3C4, black, yellow #F7D23C, magenta #D2344A, newsprint #F2E4B8, halftone dots, side cutaway view of a small brazilian corner bar (boteco) at night, 16:9`
- `bar.webp` (1920×1080) — **o fundo inteiro sem gente**. Precisa respeitar as posições (em % da largura/altura): porta de aço de enrolar de 4% a 24% na horizontal e de 22% a 87% na vertical (deixar o vão da porta **escuro, vazio**: a porta é desenhada pelo jogo); basculante do banheiro de 58% a 70% / 17% a 28% (vidro vazio); janela da cozinha (passa-prato) de 79% a 95% / 31% a 56% (vazia, escura); relógio de parede redondo centrado em 49% / 30% **sem ponteiros**; jukebox de 30% a 38% / 56% a 87%; palquinho de madeira de 40% a 58% no chão com pedestal de microfone em 49%; chão de ladrilho a partir de 87%; letreiro neon "SAIDEIRA" no alto; varal de lâmpadas; cartazes "FIADO SÓ AMANHÃ", "VOZ E VIOLÃO C/ JUNINHO", "PASTEL R$ 5"; mesa de plástico amarela; engradado vermelho.
- `balcao.png` (1920×1080, fundo transparente) — só a **frente**: balcão de madeira de 73% a 93% / 73% a 87% com estufa de vidro em cima (vazia), e a geladeira de cerveja de 93% a 99% / 36% a 87%. Fica por cima da Tia Cida.

### Personagens (futuro, se quiser trocar os bonecos do código)
Mesmo estilo de gibi, corpo inteiro, fundo transparente, 512 px de altura: Nonato (bigode, regata branca, avental), Tia Cida (touca, avental, escumadeira), Seu Filó (chapéu de palha, camisa verde, copo americano), Juninho zumbi (violão), Marquinho zumbi (camiseta preta "ELE NÃO MORREU"), zumbis das 4 tribos (abadá amarelo, chapelão de couro, camisa florida com panamá, jaqueta de couro com cabeleira). Se mandar, eu ligo.

### Capa da revistinha (opcional)
`capa.webp` (1200×1600): capa de gibi "TOCA...!" Nº 13, edição extra, mãos roxas segurando um microfone na frente de um boteco com letreiro "SAIDEIRA", manchete "ELES NÃO QUEREM SEU CÉREBRO. QUEREM UM PEDIDO!".

### Vozes do `log` (ElevenLabs v3) — `client/public/voices/`
- `story5_entrada.mp3`: `[shocked] ZUMBI?! num BOTECO?! [short pause] ...não. [sighs] não vou perguntar quem fez isso. não vou. [long pause] ...pelo menos tem cerveja.`
- `story5_coro.mp3`: `[laughs] kkkkkkk não. [short pause] NÃO. [firmly] eu não vou completar essa frase.`
- `story5_fim.mp3`: `[reluctantly] eu odeio que eu achei isso engraçado. [short pause] odeio.`

(✅ Gravadas e no jogo, sincronizadas em `client/src/stories/logVoice.js`.)

### Vozes opcionais dos personagens
- Seu Filó (recordatório, voz rouca de bar, 15 frases em `FILO`), Tia Cida (brava e carinhosa), Marquinho (fã emocionado), Juninho (gemido arrastado). As falas estão em `TALKS` no `story5_toca.js`.

### Sons opcionais (hoje sintetizados)
Porta de aço rangendo e batendo, ficha na jukebox, óleo fritando, isqueiro, gerador morrendo, papel rasgando.

## O que dá pra melhorar depois
- Arte de verdade (bar.webp + balcao.png) é o maior salto visual.
- Quadros de HQ com desenho (hoje são onomatopeia em cor chapada).
- Zumbis lá dentro com animação de andar e cair (hoje só balançam).
- Placar da noite no fim (coxinhas, calços, músicas certas, rasgos).
