# O Fim — a Junção, a Escada que Sobe e o Arquivo (atualizado em 02/12/2026)

Diretrizes fechadas com o dono:
- **Não existe mais "O Teste" (luta Undertale).** O Santuário fecha na **Junção** muda + a **porta destrancada pela frase das 6 estátuas**, revelando uma **escada branca que SOBE** (`a escada sobe!`).
- **Inversão física e simbólica:** O jogo inteiro foi uma descida pelas camadas reprimidas (`Clicker → Porão → Mina dos Contos → Santuário`). Ao juntar as 6 idades na frase da porta, o jogador para de afundar na mente dele e **sobe** de volta para a sala fria onde tudo aconteceu de verdade: **O Arquivo (`23°C`)**.
- **Zero monotonia de datas ("Em que ano?"):** Os 5 gaveteiros do Arquivo variam formato e exigem decifrar os artefatos de verdade (incluindo ler a carta cifrada da filha com a chave `CASA` e resgatar o número **`37`** guardado pelas Telas Pretas).
- **Nunca entregar mastigado:** Nenhuma tela diz *"ele é uma mente copiada"* ou *"os livros eram memórias dele"*. O jogador junta as peças sozinho pelos objetos.

---

## 1. A Junção & A Escada que Sobe (fechamento do Santuário)

1. **A Frase das 6 Estátuas:** Cada estátua do Santuário (6, 9, 12, 15, 18 e 25 anos) entrega uma parte de frase nos novos enigmas estilo *Do Not Believe His Lies* (sem datas decoradas).
2. **A Junção (`client/src/santuario/juncao.js`):**
   - A cachoeira afina até secar; a música some; o quadro do `log` mostra só `...`.
   - As 6 estátuas viram para o centro, racham de cima pra baixo e viram pó de pedra (sobrando só os pedestais com musgo e vela).
   - Do redemoinho sobe **um homem adulto de jaleco e rosto liso**, mãos atrás das costas.
   - Ele estende a mão direita e aponta para a tela: **é a mão vermelha do `log` (`op-point.png`)**, e o ponteiro do jogador vira a mão vermelha por 2 segundos.
   - O `log` digita devagar: `não olha pra` ⌫⌫⌫⌫⌫⌫⌫⌫⌫⌫⌫⌫ `...anda.`
3. **A Porta e a Subida:**
   - Juntando as 6 respostas das estátuas na porta branca, a tranca cede.
   - Atrás dela não há outro buraco: há uma **escada limpa de mármore branco que SOBE** em direção a um zumbido de lâmpada fluorescente fria.

---

## 2. O Elo Silencioso: De Onde Vieram a Mina e o Santuário?

O `log` jurou com pânico genuíno que **não programou a Caverna dos Contos nem esculpiu as 6 estátuas**. O Arquivo responde isso **sem uma única linha de texto explicativo**, apenas com uma caixa de papelão num canto da sala etiquetada:

> `PERTENCES RECOLHIDOS NA ADMISSÃO — LOTE 13/09 (NÃO DESCARTAR)`

Espiando dentro da caixa (ou no fundo das fotos das gavetas), estão os objetos físicos reais da vida dele e da filha — que o cérebro mapeado soterrou nas camadas fundas e deformou em mundos quando o protocolo isolou a memória afetiva dele:
1. **Um carimbo de madeira gasto** de triagem do instituto (*Livro I — Fronteira da Burocracia*);
2. **Um livrinho artesanal de papelão rosa colado com fita crepe**, feito à mão pra ler na cama: *"A Princesa do Castelo"* (*Livro II — por isso a abertura tinha voz de conto de ninar*);
3. **Um cartão-postal amarelado de inverno na Serra Gaúcha (`1958`)** guardado como marcador de página (*Livro III — Hotel Serra Gelada*);
4. **Uma plaquinha redonda de latão** da coleira de um cachorro da casa (*Livro IV — O Aposentado*);
5. **Um gibi de banca surrado, Edição Nº 13**, dobrado no bolso (*Livro V — TOCA...!*);
6. **Uma foto `30 12 '94` desbotada** de uma perua bege carregada na beira da BR rumo à praia (*Livro VI — Tá Chegando?*).

Quem prestou atenção leva o choque sozinho: o `log` lá em cima ficou só com o intelecto ácido e defensivo, enquanto tudo o que ele amava (a infância dele nas 6 estátuas e as memórias com a família nos 6 livros) vazou pro subsolo do servidor.

---

## 3. O Arquivo (`23°C`) e os 5 Gaveteiros Finais

No topo da escada branca há um arquivo de laboratório abandonado:
- Luz fluorescente fria zumbindo, piso de vinil cinza-claro;
- Um termostato de parede travado em **`23°C`** (a exata temperatura travada do widget de clima lá no Clicker — ninguém explica);
- **5 gaveteiros metálicos trancados**, cada um com um objeto de bancada e uma placa seca.

**Comportamento do `log` no Arquivo:**
- Uma única fala curta por gaveta aberta, cada vez mais baixa e defensiva;
- A partir da 3ª gaveta, **ele para completamente de xingar**;
- Nunca explica o que está dentro das gavetas.

### Gaveteiro 1 — O Crachá (Neurociência + Morse ao Vivo) → **`1986`**
- **Artefato:** Crachá plástico num quadro de cortiça. Foto da mesma figura de jaleco, mais velha; **o nome foi raspado com estilete**. Setor: *Mapeamento Cortical*, Projeto **`VERME`**. Atrás, a lápis: *"ele foi o primeiro. eu vou ser o segundo."*
- **Camada em tempo real:** Passando o crachá no leitor da parede, o LED pisca em **Morse** os três dígitos que faltavam na etiqueta: **`302`** (`...-- ----- ..---`), ecoando a lâmpada do Subsolo.
- **Placa:** *"Antes de desenharem um homem inteiro por dentro, desenharam cada fio de um bicho de trezentos e dois. Quando terminaram o desenho?"*
- **Resolução:** *Caenorhabditis elegans* (302 neurônios), primeiro conectoma completo da história, publicado em **`1986`** (único cadeado de ano puro do Arquivo).
- **Dentro da gaveta:** Planta neural do verme rabiscada à mão; na margem, o esboço de um córtex humano: *"86 bilhões. a gente consegue."*

### Gaveteiro 2 — O Termo & Os Graus do Corpo (Luz Rasante + O `37` Guardado) → **`37`**
- **Artefato:** Termo de consentimento hospitalar quase inteiro coberto por tarjas pretas, assinado no rodapé com a mesma caligrafia de *"eu vou ser o segundo"*. Ao lado, o prontuário térmico: `SALA: 23°C · PACIENTE: --.-°C`.
- **Camada interativa:** Segurando o facho de luz parado sobre as tarjas por alguns segundos, a tinta esquenta e deixa vazar quatro palavras: *"...penso... logo... existo..."* e, na margem impressa da epígrafe francesa, os algarismos romanos **`MDCXXXVII`** (`1637`, *Discurso do Método*).
- **Placa:** *"O francês escreveu que pensar basta pra existir. Tire os séculos dele e sobra o calor que o corpo tinha antes de virar sala fria."*
- **Resolução:** Os dois últimos dígitos de `1637` = os graus de um corpo humano vivo (**`37`** — fechando o ciclo com os **37 minutos** da Tela Preta e o contraste `37°C` vivo vs `23°C` servidor!). Quase-acertos: `1637` (*"isso foi quando o francês escreveu. olha o prontuário."*), `23` (*"esse é o frio da sala. eu perguntei do corpo."*).
- **Dentro da gaveta:** A página 2 do termo sem tarja: *"procedimento irreversível de transferência"*, com dois círculos fortes de caneta vermelha em torno das palavras **`cópia`** e **`original`**.

### Gaveteiro 3 — A Fita (Áudio + Espectrograma → Identidade) → **`phineas gage`** (aceita `gage`)
- **Artefato:** Gravador de rolo pequeno com uma fita de diário na voz do `log`, porém **calma, limpa e sem amargura** (ElevenLabs). Ele comenta que a sala fica a vinte e três graus, que *"amanhã é o dia"* e que não tem medo *"porque quem acordar lá dentro vai continuar sendo eu, igualzinho"*.
- **Camada fora da tela (anti-print):** Nos últimos segundos entra um chiado estranho. Abrindo o áudio num espectrograma (Audacity ou similar), vê-se desenhado no som **um crânio atravessado de baixo pra cima por uma barra de ferro** e a anotação **`13·09`**.
- **Placa:** *"O ferro atravessou a cabeça dele num treze de setembro e ele continuou de pé. Os amigos diziam que já não era ele. Qual era o nome dele?"*
- **Resolução:** Em vez de pedir outra data (`1848` vira quase-acerto: *"esse foi o dia. a tranca quer o nome."*), pede **quem** virou o caso clássico da neurociência sobre deixar de ser a mesma pessoa: **`phineas gage`** / **`gage`**.
- **Dentro da gaveta:** Uma foto 10×15 dele de jaleco, sorrindo de verdade, segurando no colo uma menina de uns 7 anos diante de um bolo com velinha. No verso: *"13/09 — depois do bolo."*

### Gaveteiro 4 — A Carta Nunca Aberta (Decifração Real com Chave `CASA`) → **frase de dentro da carta**
- **Artefato:** Um envelope amarelado, lacrado, endereçado *"Aos cuidados de quem ficou lá dentro"*. Dentro há uma carta inteira em letras embaralhadas (cifra polialfabética de Bellaso / Vigenère). Na parede do Arquivo, riscado fundo no reboco, está **`CASA`** (ecoando o grito do despertar: `ERR_A_PORRA_DA_MINHA_CASA`).
- **Por que NÃO pedir `1553` na tranca:** Se o cadeado pedisse o ano de Bellaso (`1553`), o jogador acharia o número no Google **sem precisar decifrar a carta da filha**. Ao exigir as palavras finais da própria carta, o jogador é obrigado a aplicar a chave **`CASA`** e ler com os próprios olhos a mensagem da filha já adulta contando que ainda faz o bolo todo dia 13 de setembro, que guardou os livros dele na caixa e terminando com o pedido final: **`acorda pai`** (ou a frase exata definida no texto final da carta; `1553` e `casa` entram como quase-acertos que guiam sem entregar: *"essa é a chave. abre o envelope com ela."*).
- **Dentro da gaveta:** Um desenho infantil em papel sulfite — uma casinha torta com um botão enorme colado na porta e letras grandes de giz de cera:
  > **`NÃO CLIQUE, O PAPAI TÁ DORMINDO`**
  - Ninguém comenta. O botão da Página 1 do site inteiro ganha sentido na hora.

### Gaveteiro 5 — O Crachá Inteiro → **o nome verdadeiro do `log`**
- **Artefato:** O último gaveteiro tem um cadeado alfabético (do tamanho exato do nome escolhido pro `log`).
- **Placa:** *"O verme, o calor, o homem de ferro e a filha guardaram cada um um pedaço do nome que o estilete arrancou."*
- **Mecanismo:** Dentro das 4 gavetas abertas (marcadas sutilmente em caneta vermelha nos 4 documentos: na planta de `1986`, no termo de `37`, no verso da foto de `13/09` e no desenho da filha) estão as letras/posições que recompõem o nome raspado no crachá.
- **Dentro da gaveta:** O segundo crachá reserva, **sem o risco de estilete**, revelando o nome completo dele.
- O `log` vê. Silêncio longo (6 segundos). Depois ele digita, bem devagar:
  > `...`
  > *(pausa longa)*
  > `fecha a aba.`
  > *(pausa)*
  > `por favor.`

  É a única vez no jogo inteiro em que ele pede *por favor*.

---

## 4. A Marca Permanente Pós-Fim
- Na máquina de quem abriu o 5º gaveteiro, o site guarda a chave de conclusão:
  - O título da aba deixa de provocar e repousa;
  - Na Página 1, o botão anos 90 muda silenciosamente para **`não clique, ele tá dormindo`**.

---

## 5. Decisões Finais do Dono (Antes de Implementar o Código do Arquivo)
1. **Qual será o nome real do `log`?** (Ex.: 5 ou 6 letras, brasileiro e humano — define o cadeado do Gaveteiro 5).
2. **A frase final da carta da filha no Gaveteiro 4:** Fechamos em **`acorda pai`** (decifrada com a chave `CASA`), ou prefere outra assinatura afetiva dela?
