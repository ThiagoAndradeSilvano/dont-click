# Livro IV — O Aposentado (resposta: 1912)

> Substitui "A Peleja do Fole" a pedido do dono. Homenagem a filme de matador aposentado (gun-fu, hotel com regras, terno blindado, sommelier de armas) jogada como tiro em primeira pessoa dos anos 90 (DOOM). Nome, rosto e marcas do filme **não** aparecem: tudo é original.

## A história
- **O Aposentado** — "não é o Homem do Saco. é quem você manda pra pegar o Homem do Saco." Guardou o terno faz cinco anos, depois de enterrar a Lúcia. Ficou com o Opala preto e o vira-lata caramelo **Moeda**.
- O filho do velho **Peixoto** roubou o Opala e levou o Moeda de troféu pro iate do pai, o **Gigante II**.
- **Capítulo 1 — O Desmanche.** Tutorial de tiro, porta, derrubada. O **Zé do Desmanche** (conversa RPG: perguntar, ameaçar, xingar, soltar) entrega pra onde levaram o cachorro.
- **Capítulo 2 — Hotel Palácio.** Zona neutra. Regra número 1: nada de trabalho no salão. Gerente (pista da moeda), **Sommelier** (vende munição, escopeta "safra de 87", fuzil "encorpado"), **Alfaiate** (terno blindado, kit de costura). Atirar no salão: 1º tiro = aviso, 2º = **EXCOMUNGADO** (segurança acorda e ataca, loja fecha).
- **Capítulo 3 — Boate Aquário.** Neon, aquários, pista quadriculada, música alta no ritmo (o estrobo é leve), 12 capangas incluindo blindados.
- **Capítulo 4 — Gigante II.** O salão de baile, a banda, o **Peixoto** de terno branco. Na metade da vida ele chama reforço e fica nervoso. Morto, o navio começa a afundar (75s, a tela inclina, água sobe no chão), a cabine destranca, o **Moeda** é resgatado e segue o jogador até o bote.

## Gameplay (gun-fu)
- WASD anda, mouse mira (com olhar pra cima/baixo), clique atira, R recarrega (recarga tática mais rápida com bala na câmara), E usa/derruba, 1-4 armas, Q troca, SHIFT corre, ESC pausa (mostra o "bolso do paletó" com as pistas).
- **Tiro na cabeça mata na hora** (acerto pixel-perfeito: a cabeça do capanga é a faixa de cima do sprite). No chefão vale ×2,5.
- **Blindados** tomam só 35% no corpo: é cabeça ou derrubada.
- **Derrubada (E):** capanga desatento ou zonzo (logo depois de levar tiro, ou com pouca vida) morre na hora e o jogador pega a munição dele no ar; capanga firme só é empurrado e fica zonzo.
- **Lápis (arma 1):** mata quem tá desatento/zonzo, fere quem tá firme.
- **Combo:** mortes em sequência viram "TIRO NA CABEÇA ×3", "GUN-FU ×2"; a cada 4 no combo, +1 moeda de ouro.
- Morreu = recomeça o capítulo (sem game over do livro). Tela de fim de capítulo com abates, tiros na cabeça, gun-fu, tempo e moedas.

## Enigma (1912)
- **Moeda da casa** (gerente, hotel): "de um lado o selo, do outro o dia. a gente nunca põe o ano" → **14 · IV**.
- **Plaquinha do Moeda** (iate): "presente da Lúcia · faz aniversário junto com o **Peixe**" → o Santos (o Peixe) foi fundado em **14 de abril de 1912**.
- **Placa do iate:** réplica do maior navio do mundo em seu tempo, que "achou o gelo numa noite de **14 de abril**" → o Titanic bateu no iceberg na noite de **14 de abril de 1912**.
- Última página (charada): *"A moeda guarda o dia e esconde o ano. Naquele mesmo dia nasceu um Peixe que virou rei na beira da praia; naquela mesma noite, do outro lado do mar, um gigante que não afundava achou o gelo. Os dois sabem o ano."* → **1912** (duas rotas de pesquisa independentes chegam no mesmo ano).

## Arquivos
- `client/src/stories/story4_aposentado.js` (jogo, fases, armas, IA, HUD, conversas, final)
- `client/src/stories/aposentado/engine.js` (raycaster, texturas e sprites procedurais, acerto pixel-perfeito)
- `client/src/stories/aposentado/levels.js` (os 4 mapas + falas)
- `client/src/stories/story4_aposentado.css`
- DEV: `__ap.goto(0..3)`, `__ap.play()`, `__ap.tp(x,y)`, `__ap.lookAt(x,y)`, `__ap.fire()`, `__ap.use()`, `__ap.step(seg)`.

## O que o dono pode gerar (tudo é opcional: o jogo já roda com arte feita no código)
Basta salvar com o nome certo: o jogo troca sozinho.

### Sprites — `client/public/story4/spr/<nome>.png` (64×64, fundo transparente, pixel art, personagem em pé encostado na borda de baixo, **cabeça entre as linhas 4 e 20** pra o tiro na cabeça continuar certo)
Prompt-base: `pixel art sprite 64x64, 1990s first-person shooter enemy, front view, full body standing, transparent background, limited palette, crisp pixels, no text`
- Capanga de terno preto (pistola): `pistola_idle`, `pistola_walk1`, `pistola_walk2`, `pistola_aim`, `pistola_fire`, `pistola_pain`, `pistola_die`, `pistola_dead`
- Capanga de jaqueta marrom (escopeta): `escopeta_*` (mesmos 8)
- Segurança blindado de capacete e colete tático: `blindado_*` (mesmos 8)
- **Peixoto** — velho de terno branco, gravata e pistola douradas: `chefe_*` (mesmos 8)
- Segurança do hotel (terno preto, gravata dourada): `hotel_*` (mesmos 8)
- Gente: `gerente` (senhor grisalho elegante), `sommelier`, `alfaiate`, `ze` (mecânico assustado de macacão)
- O Moeda (vira-lata caramelo, coleira vermelha com plaquinha dourada): `cao_sentado`, `cao_andando`
- Itens: `municao`, `cartuchos`, `colete`, `kit` (caixa branca com cruz **verde**), `moeda` (moeda de ouro), `escopeta_item`, `fuzil_item`, `livro`
- Cenário: `barril`, `planta`, `luminaria`, `mesa`, `opala` (Opala preto visto de trás), `dj`, `boia`, `musico`

### Texturas — `client/public/story4/tex/<nome>.png` (64×64, sem emenda / tileable)
`tijolo`, `concreto` (com pichação), `portao` (porta de aço de enrolar), `oficina` (azulejo encardido), `madeira` (lambri com friso dourado), `papel` (papel de parede art déco verde e dourado), `balcao`, `neon`, `aquario`, `cortina`, `espelho`, `casco` (casco branco com rebites), `escotilha`, `salao` (lambri creme e dourado), `porta`, `saida`; chãos: `cimento`, `carpete` (vermelho com losango dourado), `pista` (pista de dança), `deque`, `marmore`.

### Vozes do `log` (ElevenLabs v3) — `client/public/voices/`
- `story4_entrada.mp3`: `[incredulous] pera... isso é doom? [short pause] alguém enfiou um doom no meu servidor?? [long pause] [sighs] ...tá. esse eu deixo. [short pause] vai lá, vovô.`
- `story4_derrubada.mp3`: `[laughs] deu uma voadora no cara e ainda pegou a munição dele no ar. [short pause] tá, tá bom, vovô.`
- `story4_chefao.mp3`: `[annoyed] quem tá enfiando livro no meu servidor?? [short pause] isso aqui nem é meu, mano... [short pause] mas mata o velho de terno branco aí.`
- `story4_fim.mp3`: `[quietly] salvou o caramelo. [long pause] ...tá. isso foi legal. [short pause] quem tá enfiando livro no meu servidor eu ainda quero saber... [short pause] mas isso foi legal.`

(Hoje as falas saem em texto; quando os mp3 chegarem eu meço e sincronizo.)

### Vozes opcionais dos personagens
- Gerente (calmo, grave, educadíssimo), Peixoto (velho debochado), Zé (mecânico apavorado), Sommelier e Alfaiate (secos, elegantes) — as falas estão em `levels.js` (`TALK`).

## O que dá pra melhorar depois
- Arte de verdade (sprites e texturas acima) é o maior salto visual.
- Caminho dos inimigos com busca em grade (hoje eles vão em linha reta e desviam; não abrem portas).
- Som posicional (tiro mais alto do lado de onde veio).
- Segredos nas fases (paredes falsas com moeda de ouro), e um capítulo extra no Hotel com a "regra quebrada" por outro matador.
- Placar de estilo no fim de cada capítulo com nota (S, A, B...).
