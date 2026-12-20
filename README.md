# CIRCUS — Criado por Adriano e Arthur

Um jogo só, jogável em qualquer lugar, em três modos: **telão + celulares** (o computador ligado no projetor cria a sala e cada artista entra pelo celular com o código de 4 letras), **online, cada um em sua casa** (qualquer pessoa cria a sala do próprio aparelho, compartilha o código e todos veem o tabuleiro público junto da própria mão de cartas, sem projetor) e **sozinho contra robôs** (1 a 5 robôs jogam automaticamente no servidor, com pausas, pra testar sem depender de ninguém). A profissão é sempre sorteada e o segredo fica só no aparelho do dono.

## Publicar (uma vez só, grátis)

1. **GitHub:** crie um repositório novo (ex.: `circus`) e suba todos os arquivos desta pasta para ele (pelo site do GitHub: *Add file → Upload files*, arrastando tudo, incluindo a pasta `public`).
2. **Render:** crie a conta gratuita em render.com (sem cartão), clique em **New → Web Service**, conecte o repositório `circus`.
   - Runtime: **Node** · Plano: **Free**
   - Build Command: deixe vazio
   - Start Command: `node server.js`
   - (Ou use o `render.yaml` desta pasta: **New → Blueprint** e aponte para o repositório.)
3. Pronto: o Render gera um link público (ex.: `https://circus.onrender.com`). É esse link único para todo mundo, em qualquer casa.

## Jogar

1. No computador do projetor, abra o link e toque em **Criar sala no telão**. Aparece o código de 4 letras bem grande.
2. Cada celular abre o mesmo link, toca em **Entrar com código**, digita código e nome; a profissão é sempre sorteada (2 a 6 artistas).
3. O telão toca em **Começar o espetáculo** (e em **Modo projetor** para tela cheia).
4. Se alguém recarregar a página, volta para a sala com o mesmo código e nome.

## Apresentação dos artistas (opcional)

Ao criar a sala (telão, online ou solo) ou no lobby, quem criou pode ligar **🎤 Apresentação dos artistas antes da partida**. Com ela ligada, depois que todos entrarem e o jogo começar, cada artista é apresentado um por vez no telão (e na área pública online/solo): bonequinho pixel art grande, "Jogador 1, a Cigana!", nome do jogador, habilidade explicada por escrito, "cuidado, pessoal" e narração engraçada do apresentador. Botões **Próximo artista** e **Pular apresentação**; se ninguém apertar, avança sozinho ao fim de cada narração. Sem apresentação, o jogo começa direto.

As 13 narrações são fixas e substituíveis depois por vozes melhores: ficam embutidas em `public/assets-apresentacao-1.js` a `-7.js` com os nomes `audios/apresentacao-<profissao>.mp3` (ex.: `audios/apresentacao-cigana.mp3`). Para trocar, basta gerar novos MP3 com os mesmos nomes e reembutir nos assets. Os roteiros (versão bem engraçada, com piadas de circo e do dia a dia, sem mudar regras) estão documentados em `ROTEIROS-NARRACOES.md`, incluindo as narrações de evento (abertura, próximo jogador, entrada no picadeiro, sabotagem, trinca, compra de tesouro e vitória), embutidas em `public/assets-audios-1.js` a `-7.js` com os nomes `audios/<evento>.mp3`.

## Avisos honestos

- No plano gratuito do Render, o jogo **dorme após 15 minutos parado**: a primeira abertura espera cerca de 1 minuto. Abra o link no computador do projetor uns minutos antes da partida. Durante o jogo, não dorme.
- As salas vivem na memória do servidor: se ele reiniciar, as salas somem e é só criar outra. Não precisa de banco de dados.
- Custo: **zero** (áudios fixos já gravados em `public/audios`, sem API paga, sem dependências externas).

## Áudios

Narração fixa de apresentador e sons de público já vão no pacote (`public/audios`): abertura, regras completas, vez do próximo, entrada no picadeiro, sabotagem, trinca, compra de tesouro, vitória, frase de entrada de cada uma das 13 profissões (no máximo uma vez por profissão por partida) e aplausos/risada/espanto/vaia. O botão **Som ligado/desligado** no topo controla tudo. O botão **Ouvir as regras** (tela inicial e aba de regras) toca a narração no aparelho que clicar — no telão, sai na caixinha de som pra todo mundo. Os eventos da partida tocam no telão.

## Atualizar o jogo depois

Suba os arquivos novos no mesmo repositório do GitHub: o Render republica sozinho no mesmo link. Alterações futuras chegam em pacote novo (ver `PROMPT-PARA-O-CLAUDE.md`).

## Rodar no seu computador (opcional)

Com Node instalado: `node server.js` e abra `http://localhost:3000`.

## Tela do celular
Cada artista vê só a própria carta em destaque, a mão de cartas (segredo e tesouros) selecionável, vida/talento/negociação discretos e, na sua vez de rolar, a tela troca para os dados grandes. O telão mostra o espetáculo completo.

## Cartas de segredo oficiais
Baralho com as 20 cartas de segredo oficiais do PDF, embaralhado sem repetir na partida; após o uso vai para o descarte e, se a pilha acabar, o descarte é reembaralhado. O segredo fica só no celular do dono, como carta na mão (segurar para espiar, botão Usar segredo no gatilho). Cartas automáticas: Carta Explosiva, A Fênix, Ainda Não! e Chega de Gracinhas.


## Versão texto-puro (GitHub MCP)

Esta cópia não contém binários: cartas de profissão, cartas de segredo, as 51 cartas de tesouro oficiais (arte e custo impresso do baralho completo) e áudios MP3 estão embutidos em base64 em `public/assets-cartas-*.js`, `public/assets-segredos-*.js`, `public/assets-tesouros-*.js` e `public/assets-audios-*.js` e `public/assets-apresentacao-*.js` (partes menores que 900 KB, carregadas em ordem), referenciados pelo cliente como data URIs. O restante (server.js, render.yaml, package.json) é igual ao pacote original.
