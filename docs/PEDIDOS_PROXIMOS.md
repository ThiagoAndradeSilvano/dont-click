# O que falta e o que pedir (01/12/2026)

## 1. Onde cada frente está

| Frente | Pronto | Falta |
|---|---|---|
| **Porta, trote, clicker, despertar, subsolo, caverna** | tudo jogável | — |
| **Contos I a VI** | jogáveis, com voz do `log` e toda a arte do GPT | — |
| **Livros e ponteiros** | arte nova no jogo | — |
| **Santuário** | etapas 1 a 8 com a arte do GPT: salão, save, volta do jogador, as 6 estátuas jogáveis e a Junção | Só as vozes (pedidos abaixo) |
| **O Arquivo (depois da escada)** | plano em `docs/ATO_FINAL_PLANO.md` | Os 5 enigmas: o dono vai pensar com calma (nome do `log`, a filha, os temas). Hoje a escada termina numa porta trancada. |
| **O final** | — | Desenhar depois do Arquivo. |
| **Publicar (naoclique.net)** | — | Conferir o build de produção com todas as imagens novas (o pacote ficou bem maior) antes de subir. |

---

## 2. Pedidos pro GPT (imagens)

**Nada pendente.** Tudo que foi pedido já chegou e está no jogo:
- **Santuário** (`client/public/santuario/`): `salao.webp`, `frente.png`, `estatua_1..6.png`, `juncao_figura.png`, `juncao_mao.png`. Na Junção, a cachoeira pintada seca (faixa de pedra emendada no código) e as estátuas desmancham só até o pedestal pintado (`ART_PEDESTAL_TOP` em `estatuas.js`).
- **Conto V** (`client/public/story5/`): `capa.webp`, os 16 personagens em `chars/` e os 9 quadros em `paineis/`.
- **Conto VI**: as 153 imagens dos contos 3 a 6 entraram em 30/11. O posto 360° fica como está.

O próximo pedido de imagem vai ser o do Arquivo, quando os 5 enigmas estiverem fechados.

---

## 3. Pedidos pro ElevenLabs (vozes)

Mesma voz do `log` (Vagner, Sharp and Sarcastic), v3: tags em inglês, fala em português. Salve em `client/public/voices/` e me avisa que eu sincronizo com o texto.
**Regra:** ninguém fala idade. Nem o `log`, nem as estátuas.

### 3.1 O `log` (prioridade)

| Arquivo | Quando | Texto pro ElevenLabs |
|---|---|---|
| `escaped_descida.mp3` | saiu da mina, na escada | `[exhales] saiu vivo. [short pause] sorte pura. [pause] [suspicious] agora me explica uma coisa... [short pause] [angry] quem caralhos enfiou uma mina inteira embaixo da minha casa?` |
| `sant_entrada.mp3` | entra no santuário | `[uneasy] ...pera. [short pause] isso aqui não tá no meu mapa. [long pause] seis estátuas. [short pause] sem cara. [pause] [disturbed] quem faz estátua sem cara, mano? [long pause] [quietly] ...anda logo. não gosto daqui.` |
| `sant_resolvida_1.mp3` | resolveu a I | `[mocking] apanhou de um pirralho de pedra esse tempo todo. [short pause] que vergonha, cara.` |
| `sant_resolvida_2.mp3` | resolveu a II | `[distracted] ...eu tinha uma pipa igualzinha. [short pause] [quickly] todo mundo tinha. esquece.` |
| `sant_resolvida_3.mp3` | resolveu a III | `[puzzled] essa conta aí eu fazia de cabeça. [short pause] [quietly] sei lá por quê.` |
| `sant_resolvida_4.mp3` | resolveu a IV | `[annoyed] esse aí é insuportável. [short pause] [mutters] conheço o tipo.` |
| `sant_resolvida_5.mp3` | resolveu a V | `[uncomfortable] ...para de olhar pra mim assim, estátua.` |
| `sant_resolvida_6.mp3` | resolveu a VI | `[long pause] [quietly] ...essa eu não quero olhar. [short pause] vamo embora daqui.` |
| `juncao_anda.mp3` (opcional) | a Junção, depois da mão vermelha | `[whispers] não olha pra... [long pause] [very quietly] ...anda.` |

### 3.2 Sons do santuário

| Arquivo (`client/public/santuario/sfx/`) | O quê | Como pedir |
|---|---|---|
| `garra_coro.mp3` | as pelúcias da garra, maravilhadas, quando a garra desce | várias vozinhas agudas de brinquedo, em coro, devagar e cheias de admiração: `ooooooo... a gaaaarraaaaa...` |
| `risada_1.mp3` a `risada_3.mp3` | criança escondida tentando não rir (esconde-esconde) | risadinha curta de criança pequena, abafada pela mão |
| `salve_todos.mp3` | as crianças quando acaba o tempo | 4 crianças gritando juntas, felizes: `um, dois, três, salve todos!` |
| `cerebro_risada.mp3` | o menino do jogo da velha que nunca perde | risadinha de menino se achando: `hehe. empate também é perder pra mim.` |

### 3.3 As estátuas falando (opcional, bem bonito)
A primeira fala de cada estátua. Hoje elas "falam" com bip de texto. A voz muda de uma pra outra porque é a mesma pessoa crescendo. Isso fica só na voz, nunca no texto.

| Arquivo (`santuario/voz/`) | Voz (só pra escolher no ElevenLabs) | Texto |
|---|---|---|
| `estatua_1.mp3` | criança pequena, animada | `[excited] Oi! Você veio brincar comigo? [short pause] Faz um tempão que ninguém desce aqui. Eu fiquei contando. [short pause] Cheguei no mil e esqueci o que vem depois.` |
| `estatua_2.mp3` | menino, atrevido | `[cheeky] Você falou com o pequeno, né? Ele fala pelos cotovelos. [short pause] [whispers] Eu subo no telhado escondido. Se contar pra alguém, nunca mais falo com você.` |
| `estatua_3.mp3` | menino sabichão | `[proud] Sete vezes oito, cinquenta e seis. Pode perguntar qualquer uma. [short pause] De trás pra frente também.` |
| `estatua_4.mp3` | adolescente emburrado | `[annoyed] ...Que foi? Tá olhando o quê? [pause] [sighs] Eu não pedi pra estar aqui. Ninguém nunca pergunta o que eu quero.` |
| `estatua_5.mp3` | rapaz, sério | `[flat] Tirei a carteira semana passada. [short pause] Achei que ia me sentir diferente. [pause] Não senti nada.` |
| `estatua_6.mp3` | homem adulto, cansado e calmo | `[tired] Você chegou no último. [pause] Eu trabalho com máquinas. Elas fazem tudo o que eu mando. [short pause] [quietly] Quase tudo.` |

> A voz da estátua 6 pode ser **parecida com a do `log`, só mais calma**. É de propósito (pista do final), mas sem ser igual.

## 4. Decisões que são suas (pro Arquivo)
1. **O nome do `log`** (o enigma 5 depende dele).
2. **A filha:** só em foto, desenho e carta, ou mais espaço?
3. **Os 5 enigmas** (`docs/ATO_FINAL_PLANO.md` §2): manter, trocar ou refazer.
