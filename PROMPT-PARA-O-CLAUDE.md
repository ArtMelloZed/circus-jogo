# Prompt para o Claude Code — CIRCUS

Cole isto no Claude Code junto com esta pasta:

---

Você vai **apenas publicar** o jogo CIRCUS que está nesta pasta. **Não altere regras, artes, textos nem o motor do jogo.** O jogo foi criado por Adriano (Drico Canário) e as regras já são as finais, das anotações manuscritas dele.

O que fazer, nesta ordem:

1. Suba todos os arquivos desta pasta para um repositório no GitHub chamado `circus` (incluindo a pasta `public` com as 13 cartas e os áudios fixos em `public/audios`).
2. Publique no **Render gratuito** como Web Service Node: Build Command vazio, Start Command `node server.js` (ou use o `render.yaml` como Blueprint).
3. Abra o link público gerado, crie uma sala de teste, entre com dois jogadores em abas diferentes, comece a partida, role os dados e confirme uma jogada. Só considere publicado se esse fluxo funcionar.
4. Me devolva o link público final e confirme que o teste passou.

Não adicione dependências, banco de dados nem serviços pagos. Os áudios já vão gravados no pacote; não regrave nem altere. O servidor usa só módulos nativos do Node, de propósito: custo zero.

## Como aplicar alterações futuras

Quando chegar um **pacote novo** do CIRCUS (zip com esta mesma estrutura):

1. Substitua os arquivos do repositório pelos do pacote novo, sem editar o conteúdo por conta própria.
2. Faça commit e push: o Render republica sozinho no **mesmo link**.
3. Repita o teste rápido (criar sala, 2 jogadores, rolar e confirmar) e avise se algo quebrou, sem tentar corrigir regras ou artes por iniciativa própria — apenas reporte o erro exatamente como apareceu.

Se algum passo pedir login, cartão ou pagamento, pare e me avise: a publicação é gratuita e sem cartão.
