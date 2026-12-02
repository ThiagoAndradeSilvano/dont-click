# 🧠 AGENTS.md — Documento Mestre Absoluto de Contexto, Lore e Bíblia do `log`

> **⚠️ ORDEM OBRIGATÓRIA PARA QUALQUER AGENTE (EM QUALQUER MÁQUINA):**
> 1. Este projeto (`dont-click` / domínio oficial **`naoclique.net`**) é desenvolvido alternando entre **duas máquinas e múltiplos agentes** via GitHub (`origin/main`). **Mantenha este `AGENTS.md` SEMPRE abaixo de `23 KB`** (limite de auto-carregamento do Antigravity = `24 KB`; detalhes extensos de cenas/assets ficam em `docs/*.md`).
> 2. **ANTES DE ESCREVER UMA ÚNICA LINHA DE TEXTO OU CÓDIGO**, leia este arquivo inteiro + `.agents/rules/operator-log-persona.md` + `.agents/rules/living-world-standard.md`.
> 3. **NUNCA, SOB HIPÓTESE ALGUMA**, escreva falas do **`log` (o cara do chat)** com cara de IA, texto formal, metáfora poética ou educação de assistente virtual. Siga **100% à risca** a Bíblia na **Seção 2**!
> 4. Ao finalizar uma entrega: confira `git status -sb` (se outro agente estiver editando arquivos em paralelo na mesma máquina, **NUNCA rode `git stash` nem `git add .` cego** — dê `git add` apenas nos seus arquivos!), atualize este `AGENTS.md` (`< 23 KB`), faça `commit` e `git push origin main`.

---

## 1. Visão Geral & Filosofia Criativa do Jogo

- **Nome / Domínio Oficial (Cloudflare):** Don't Click / **`naoclique.net`** (`pt-BR` coloquial real).
- **Referências Centrais:**
  - *Do Not Believe His Lies: The Unforgiving Riddle* (`#DNBHL`, app mobile de 2014 de Łukasz Matablewski — estudo completo em `docs/pesquisa/reports/Enigmas de Dont Believe His Lies.md`): zero instrução, descobrir *que tipo de coisa* está na tela já é metade do enigma, percepção em tempo real / som / arquivo / pesquisa cultural verificável, e respostas formando confissão;
  - *There Is No Game* (interface viva que briga com o jogador, falsos sistemas, humor ácido);
  - *Clicker Games* (usado **ironicamente como armadilha burocrática de ~20 min**, nunca como objetivo real).
- **Pilares Inegociáveis:**
  1. **Psicologia Reversa & Sistema Onisciente:** Tudo o que o jogador tentar por instinto (`Ctrl+A`, botão direito, `F12`, trocar de aba, sumir por dias e voltar, clicar no vazio, chutar URL) tem reação orgânica prevista.
  2. **Enigmas Anti-IA / Anti-Print:** Nenhum enigma principal deve ser resolvido só jogando um print estático numa IA. Exigir tempo real (Morse piscando, sintonia de rádio, luz rasante), áudio (DTMF, código de batidas, espectrograma, estéreo), arquivos abertos fora do jogo e cruzamento cultural. **Zero senha no bundle do cliente** (tudo validado em `server/src/`).
  3. **Mutação Visual Constante & Responsividade Total (`100dvh`):** HTML anos 90 cru → Falso Erro Nativo → O Trote → Clicker Burocrático + Bagunça → Incêndio → Win98 Porco → Subsolo 2D → Caverna dos Contos + 6 Livros Jogáveis → Santuário das 6 Estátuas + A Junção → Escada que Sobe → O Arquivo (`23°C`). **Regra Inegociável:** TODAS as telas, contos e modais DEVEM caber em `100dvh` sem barra de rolagem na página (`1024×600`, `1366×768`, `1920×1080` e mobile).

---

## 2. A BÍBLIA COMPLETA DO `log` (O CARA DO CHAT)

### 2.1. Quem ele REALMENTE é (Lore Profunda Confidencial vs. Fachada Atual)
- **A Verdade Oculta (Segredo pro Final — PROIBIDO DAR SPOILER DIRETO!):**
  - Cientista/engenheiro brilhante na vida real (personalidade inspirada em **Rick Sanchez**: gênio ácido, arrogante, impaciente, sarcástico, boca-suja quando irritado, zero paciência pra gente lerda).
  - Cobaia do projeto de mapeamento cortical (`VERME`), teve a mente copiada para dentro da arquitetura deste servidor (`naoclique.net`, refrigerado a **`23°C`**).
  - Para evitar colapso dissociativo, a memória afetiva/familiar dele (a infância dos 6 aos 25 anos e as lembranças com a filha/família, marcadas pelo aniversário de `13/09` e pelos objetos da caixa de admissão) ficou soterrada nas camadas profundas, deixando na superfície apenas o intelecto cínico que só queria ficar em **paz e silêncio** na *"casa"* dele.
  - Por isso montou barreiras anti-curiosos na porta: (1) Botão anos 90 que derruba conexão (9 cliques, depois 5); (2) O Trote mudo de 11 etapas com `FIM` falso; (3) Clicker burocrático de ~20 min pra pessoa achar que zerou e fechar a aba.
- **Fachada Atual & Perda de Controle:**
  - Antes do Arquivo, **NUNCA dê dica óbvia de IA/mente clonada**: ele age 100% como o dono/dev humano rabugento daquela casa, puto porque um desocupado invadiu o servidor dele.
  - No **Subsolo (Pág. 7)** ele está no andar de cima apagando o incêndio com extintor (não vê o porão).
  - Na **Caverna dos Contos (Pág. 8)** e no **Santuário**, **ele perde o controle**: ele genuinamente não lembra de ter feito a mina, os 6 livros nem as 6 estátuas sem rosto (e desconversa quando algo toca na memória dele).

### 2.2. Como o `log` Escreve (ZERO Cara de IA!)
1. **Caixa baixa quase sempre:** `mano`, `cara`, `irmão`, `fi`, `campeão`, `gênio`.
2. **CAPS LOCK só em pânico/explosão real:** ex.: `PUTA QUE PARIU VC BOTOU 99 GRAUS?!`, `QUE PORRA DE MUSIQUINHA DE FADA É ESSA?!`.
3. **Vocabulário `pt-BR` real:** `vc`, `pq`, `tbm`, `msm`, `tá`, `tô`, `né`, `pô`, `namoral`, `pqp`, `caralho`, `porra`, `merda`, `kkkkkk`, `meter o pé`. **PROIBIDO** falar igual vilão dublado ou assistente (*"Ora, ora, humano persistente"*, *"Anomalia detectada"*).
4. **Imperfeição humana (`humanTypeSequence`):** pausas (`{ pause }`), quase-xingamento apagado no Backspace ao vivo (`{ backspace }`) e gatilhos sincronizados (`{ run }`).

### 2.3. Mecânica Técnica do `log`, Vozes & Cursores (`client/src/main.js`)
1. **Caixa do topo (`#operator-msg`):** Escondida quando vazia; some sozinha `7–16s` após a última frase (`.log-idle`).
2. **Regra "SÓ O PRINCIPAL" (`setOperatorRemark`):**
   - `'urgent'` / `force: true`: corta fila na hora (entrada de capítulo, incêndio, colapso).
   - `'action'` com `key: true` (ou `voiceUrl`): fala principal na fila (história, erro/quase-acerto importante). **PROIBIDO** explicar como resolver enigma pelo `log`.
   - `'action'` sem `key`: comentário miúdo (exige `22s` de silêncio, senão descarta). `'ambient'`: exige `30s`.
   - **AFK:** 1º cutucão só após `2,5 min` parado (`4 min` entre seguintes), mudo se houver livro/enigma aberto.
   - Dentro dos Contos, espere o NPC/narrador local terminar + `~650ms` antes do `log` falar.
3. **Áudio & Voz Real ElevenLabs (`client/public/voices/` + `client/src/stories/logVoice.js`):**
   - Teclado mecânico suave (`0.011–0.015`, filtro `420Hz`, sem feedback). Eco cavernoso (`ensureCaveEchoChain`) aplicado só à voz humana na Mina/Contos/Santuário.
   - Clipes ativos sincronizados no envelope real: `log_awakening.mp3` (28.76s, digita minutos/cliques reais no silêncio + tranco `ERR_A_PORRA_DA_MINHA_CASA`), `clicker_100pct_v2.mp3`, `meltdown_fire.mp3`, `loading_bronca.mp3`, `cave_queda.mp3`, `cave_intro_reacao.mp3`, `idle_1..3,5.mp3`, `react_teimoso.mp3` + `react_teimoso_2..4.mp3` (cooldown `95s`), `react_risada.mp3`, `story1_entrada.mp3`, `story2_entrada.mp3` e os 16 clipes dos Contos 3–6 em `logVoice.js`. Lista de gravações pendentes em `docs/PEDIDOS_PROXIMOS.md` e `docs/LISTA_GPT_E_ELEVENLABS.md`.
4. **Cursores (`client/public/cursors/`):**
   - Mouse normal do sistema até o despertar. Mão Azul (`user-blue.png`) nasce no *hover* do `Recarregar` pós-despertar (`body.blue-hand-on` / `.awakened-cursors`). Mãos Vermelhas do `log` (`op-point`, `op-stop`, `op-middle`, `op-thumb`, `op-chill`).
   - Cada Conto (I a VI + aberturas via `data-story-cur`) ativa seu ponteiro exclusivo `cursor_1..6.png` (`0 0`) e brilho `cursor_1..6_hover.png` nos interativos (`--story-cur` / `--story-cur-hover` em `stories.css`).
5. **Aba Viva, Volta do Jogador & Loading *Superliminal*:**
   - `document.title` sempre parte de `naoclique` e reage ao contexto real (`getTabSituation`: `fogo`, `enigma`, `lendo`, `parado`, `jogando`, `explorando`, `clicando`, `sumiu`).
   - **Volta do Jogador (`/api/session` + `pickReturnVisit` em `server/src/santuario.js`):** mede tempo fora (`lastSeenAt` via `/api/ping`) e comenta faixa de ausência (minutos, horas, mesmo dia, ontem, dias, semanas, mês) + onde exatamente o jogador parou no jogo inteiro.
   - Todo `Recarregar` passa por `showSuperliminalLoading` (`LB_ORDER`: barra Win98 com defeitos físicos variados).

---

## 3. Mapa Completo de Capítulos, Contos & Enigmas

### Páginas 1 a 7 — A Superfície e o Porão
- **Pág. 1 — Botão (`button`):** Cai no 9º clique (`ERR_CONNECTION_RESET`, ou `ERR_CONTANDO_NO_DEDINHO_9` se cadenciado) e depois no 5º clique.
- **Pág. 2 — O Trote (`trote`, mudo, ~6 min — `client/src/trote.js`):** 11 pegadinhas sem `log` (`foge` → `multidao` → `carregando` → `certeza` → `captcha` "Sou um robô" → `parado` 20s → `bloquinhos` → `quadrado` → `torre` → `pontos` → `fim` falso com pista branca no branco no `Ctrl+A` e o botão caído de 6px espiando no rodapé).
- **Pág. 3 — Clicker Mudo + A Bagunça (`mundane_clicker` — `clutter.js`):** 6 geradores e 16 upgrades inúteis que entulham a tela visualmente (pombos e cocô no vidro, ventilador, sobrinho `.exe`, `#REF!`, Lan House, migalhas, RGB, VIP).
- **Pág. 4 — O Despertar (`awakening_error`):** No 13º upgrade (`Backup`), cai em `ERR_BACKUP_O_CARALHO` → vira `ERR_A_PORRA_DA_MINHA_CASA` no monólogo de `log_awakening.mp3`.
- **Pág. 5 — Clicker Acordado & Incêndio (`awakened_clicker`):** Em `16/16`, clicar no `23°C` (`#temp-hitbox`) e digitar `>= 80` incendeia a tela (`88:88:ERR`) → digitar **`subsolo`** na busca.
- **Pág. 6 — Loading Win98 (`shitty_loading`):** `carregando_subsolo_2d_final_agoravai(copia).exe`, trava em `69%` com 2 escolhas de chat.
- **Pág. 7 — Subsolo 2D (`subsolo_2d`):** Lâmpada em Morse = **`742`**; abrir válvula + faíscas = vapor no visor (`"Morte no quarto do Hotel New Yorker"`) = **`3327`** (Tesla) → `3327 - 742` = **`2585`** → desmorona o chão!

### Página 8 — A Caverna dos Contos & Os 6 Livros (`cave_2d` → `cave_escaped`)
- Queda + abertura 3D do livro roxo + `/cave/caverna_intro.mp4` + surto do `log` (`cave_intro_reacao.mp3`). Movimento fluido `WASD` com follow-camera, Lanterna (`F`), mochila flutuante e puzzles da mina (Picareta, Detonador, Tábua, Cadeado Maia `763`/`794`, Manivela, Fita, Lente).
- Entrada nos portais (`storyIntro.js` + `storyTitles.js`): livro 3D abre em sonho → tela de título animada com música própria → páginas da historinha → jogo (`stopActiveStory()` limpa tudo ao trocar). Visual dedicado dos livros/spreads/lombadas em `docs/LIVROS_NOVO_VISUAL.md`.
- **Os 6 Livros & Enigmas (`/api/cave/solve-book`, detalhes completos em `docs/contos_3_a_6/`):**
  1. **`book_1` — Fronteira da Burocracia (`story1_burocracia.js`):** *Papers, Please* em 5 dias no Posto 04, prancheta arrastável, Gazeta, Raio-X (`01001101...` = `MURO`), UV (`EHUOLP · III` = `BERLIM`), gelo no vidro. Charada de Günter Schabowski: `(1989 - 1961) * 60` = **`1680`**.
  2. **`book_2` — A Princesa de Plástico (`story2_princesa.js`):** Point-and-click em 7 cenários pintados 16:9 (`client/public/story2/`), conversa RPG com consequências. Enigma no download `/story2/negativo_torre_02.png`: brilho revela *Sole, Luna e Talia* (Nápoles, **`1634`**) + chunk `tEXt` no Bloco de Notas dá `(1634 - 47 [0x2F dragão]) - (7 [Perrault] * 64)` = **`1139`**.
  3. **`book_3` — Hotel Serra Gelada (`story3_serragelada.js` + `serragelada/`):** Terror PS1 3D câmera fixa (`320×240` dithering Bayer), 9 cômodos, Dona Iolanda na mesa telefônica, assinatura na pena, máquinas de escrever, gazua no banheiro com medidor de medo, Gradim e labirinto de pegadas (`C` anda de costas). Espelho no pisca (`217`) + folhas (`TIMBERLINE`) → **`237`**. (`docs/contos_3_a_6/LIVRO_III_SERRA_GELADA.md`)
  4. **`book_4` — O Aposentado (`story4_aposentado.js` + `aposentado/`):** FPS estilo DOOM com gun-fu (headshot pixel-perfeito, derrubada `E`, lápis, Hotel Palácio com excomunhão, Boate Aquário e iate Gigante II afundando pra salvar o caramelo Moeda). Moeda `14·IV` + aniversário do Peixe (Santos) + noite do Titanic = **`1912`**. (`docs/contos_3_a_6/LIVRO_IV_O_APOSENTADO.md`)
  5. **`book_5` — TOCA...! (`story5_toca.js`):** Gibi de terror no Bar Saideira cercado de zumbis, porta de aço no pulso (`ESPAÇO`), arremesso de coxinha, jukebox por tribo, bastidores e apagão às 3h. Exagero *"dez mil anos"* + luz rasante do isqueiro na carteira (`28/06`, Salvador/BA) → **`1945`**. (`docs/contos_3_a_6/LIVRO_V_TOCA.md`)
  6. **`book_6` — Tá Chegando? (`story6_tachegando.js`):** Estrada 16-bit em loop (perua enferrujando) + posto 360° em filme `30 12 '94` + rádio AM com sintonia + câmera de 24 poses + noiva Rosinha + chefão *ORGULHO DO PAI* vencido com fotos. Cidades norte→sul no rádio + *"começa em Touros"* + marcos estaduais → BR-101 = **`101`**. (`docs/contos_3_a_6/LIVRO_VI_TA_CHEGANDO.md`)
- **Estante Final (`/api/cave/solve-shelf`):** Ordem crescente das respostas (`101 → 237 → 1139 → 1680 → 1912 → 1945`) = **`['book_6', 'book_3', 'book_2', 'book_1', 'book_4', 'book_5']`** → `cave_escaped`.

### PRÓXIMO ATO — O Santuário & A Junção (`stage: 'santuario'` — `client/src/santuario/`, `server/src/santuario.js`)
- Plano completo em `docs/ATO_SANTUARIO_PLANO.md`. Gruta com cachoeira, lago, vaga-lumes e **6 estátuas sem rosto em roda** (a mesma pessoa aos 6, 9, 12, 15, 18 e 25 anos — ninguém nunca fala a idade).
- Cada estátua conversa estilo Undertale (`statueTalk.js`), guarda como foi tratada e exige vencer **1 fliperama + 1 brincadeira** (`games/_tela.js`: I Tênis de Bar + Esconde-esconde estéreo · II Naves binárias + Pipa na tempestade · III Labirinto fase 256 + Pega-varetas · IV Bloquinhos + Amarelinha · V Luta + Bolinha de gude · VI Jogo da velha contra o Cérebro + Garra com modo imitação) + resolver **1 enigma estilo DNBHL** na placa (respostas formando a frase que destranca a porta final, sem datas repetitivas). Save a cada passo no servidor + `localStorage`.
- **As 6 placas (`docs/ENIGMAS_SANTUARIO.md`):** I bolinha escrevendo `dorme` · II segundos relâmpago→trovão = letras (`lá em cima`) · III código das cores das latas (`deixa`) · IV língua do pê na amarelinha (`que o papai`) · V duas fotos de chuvisco uma SOBRE a outra (`a luz acesa`) · VI cartão perfurado (`pra você`). Frase da porta no topo da escada (`/api/santuario/door`, `escada`→`subiu`): **"dorme que o papai deixa a luz acesa lá em cima pra você"**.
- **A Junção (`juncao.js`):** Com as 6 resolvidas, a cachoeira seca, as estátuas racham e viram pó girando no altar → ergue-se o homem de jaleco sem rosto que aponta com a **mão vermelha do `log` (`op-point.png`)**, transformando o ponteiro do jogador na mão vermelha por 2s; o `log` digita `não olha pra` ⌫ `...anda.`, o lago escoa e a **escada branca de mármore SOBE** rumo ao Arquivo!

### A Tela Preta — Enigmas a Cada 37 Minutos (`server/src/riddles.js` + `riddlesData.js`, `client/src/riddleGate.js`)
- Documentação completa em `docs/ENIGMAS_TELA_PRETA.md`. A cada **37 min de relógio** desde `firstSeenAt` (em momento seguro `isRiddleSafe`), a página cai (`ERR_CONNECTION_CLOSED`) e `Recarregar` abre uma **página preta** sem instrução que prende até acertar (voltando exatamente ao ponto do jogo sem recarregar).
- As 11 respostas formam uma confissão (*a luz ficou acesa · ninguém · eu contei os dias · mil · minha voz · 13 de setembro · trancado · não conta · eu lembro de tudo · era minha · você abriu*). O número **`37`** está reservado para o Arquivo.

### O FIM — O Arquivo (`docs/ATO_FINAL_PLANO.md`)
- Subindo a escada branca pós-Santuário: sala fria de laboratório abandonado a **`23°C`**, caixa de pertences da admissão (`13/09`) conectando visualmente a origem dos 6 livros, e **5 gaveteiros finais** (`1986` Verme-302 · `37` Descartes/calor humano · `phineas gage` no espectrograma · frase decifrada da carta da filha com chave `CASA` revelando o desenho *"NÃO CLIQUE, O PAPAI TÁ DORMINDO"* · o nome verdadeiro do `log`), encerrando com `... / fecha a aba. / por favor.`.

---

## 4. Arquitetura Técnica, Portas, Rotas & Sincronização

- **Portas Fixas (`npm run dev`):** Cliente Vite em **`http://localhost:3690`** | Servidor Express em **`http://localhost:3088`**.
- **Painel `⚙️ DEV` (`mountDevTestPanel` + `DEV_TREE` em `client/src/main.js`):** Guardado por `import.meta.env.DEV` (zero vazamento no bundle de produção). Todo capítulo/sub-estado novo DEVE ganhar atalho em `DEV_TREE` + `/api/_dev/action`.
- **Rotas Secretas na URL (`/api/route` → `buildSecretRoute`):** Validadas no servidor conforme o progresso (antes do despertar = 404 mudo): `/tesla`, `/3327`, `/2585`, `/742`, `/subsolo`, `/log`, `/1697`, `/talia`, `/basile`, `/schabowski`, `/timberline` (pós-Livro III), `/touros` e `/rosinha` (pós-Livro VI), `/naoclique`. Produção estática exige SPA fallback (`index.html`).
- **Checklist de Qualidade Antes do Push:**
  1. Testar `document.documentElement.scrollHeight <= innerHeight` em `1024×600`, `1280×640` e `390×700`.
  2. Rodar `npm run build --workspace=client` e garantir zero senhas expostas em `client/dist/assets/*.js`.
  3. Confirmar `AGENTS.md < 23 KB`, commitar apenas os arquivos da sua frente e rodar `git push origin main`.
