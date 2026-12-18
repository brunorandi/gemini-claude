---
name: gemini-segunda-opiniao
description: Consulta o Google Gemini para pedir uma segunda opinião sobre uma análise, decisão, texto ou código, ou para fazer buscas na web com Google Search. Use quando o usuário disser "pergunta ao Gemini", "segunda opinião", "o que o Gemini acha", "confere com o Gemini", "pesquisa no Gemini", "busca com o Gemini", ou quando uma decisão importante se beneficiar de um revisor independente.
---

# Gemini: segunda opinião e busca

O servidor MCP `gemini` deste plugin expõe ferramentas do Google Gemini. As principais:

- `gemini_chat`: conversa com o Gemini. A busca no Google (parâmetro `grounding`) vem **desligada por padrão**, porque tem cota própria. Passe `grounding: true` explicitamente só quando precisar de informação atual.
- `gemini_deep_research`: várias buscas seguidas de um relatório. Demora de 2 a 3 minutos; use só quando o usuário pedir uma pesquisa profunda.
- `gemini_list_models`: lista os modelos disponíveis para a chave.

Os nomes podem aparecer com prefixo (por exemplo `mcp__plugin_gemini_gemini__gemini_chat`). Procure por `gemini_chat` com ToolSearch se a ferramenta não estiver carregada.

## Segunda opinião

1. Formule a sua própria resposta ou análise primeiro.
2. Chame `gemini_chat` com uma mensagem que contenha: a pergunta original do usuário, o contexto relevante e a sua resposta completa. Peça ao Gemini, em português, que aja como revisor crítico e independente: apontar erros, premissas fracas, riscos e o que faltou, e dizer onde concorda. Se a busca estiver ligada, peça também que cheque os fatos atuais e liste as fontes.
3. A busca vem desligada por padrão. Passe `grounding: true` explicitamente só quando a revisão depender de informação atual (preços, taxas, regras, notícias). Para revisar raciocínio puro, texto ou código, não passe nada (ou passe `grounding: false`).
4. Não envie dados sensíveis (CPF, dados de clientes, senhas, chaves) para o Gemini. Se o pedido exigir isso, avise o usuário antes e envie só o necessário.
5. Apresente ao usuário, separadamente: onde o Gemini concorda, onde discorda e o que acrescentou. Diga qual das posições você considera mais sólida e por quê. Corrija a sua resposta se o Gemini apontar um erro real.

## Busca na web

1. Chame `gemini_chat` passando `grounding: true` explicitamente (a busca vem desligada por padrão; sem esse parâmetro o Gemini responde só de memória) e a pergunta em português, pedindo resposta objetiva, com a data das informações e a lista de fontes com links.
2. Confira se a resposta traz fontes. Sem fontes, trate o resultado como não verificado e diga isso.
3. Responda ao usuário com as fontes que o Gemini retornou, deixando claro que a busca foi feita pelo Gemini.

## Erros comuns

- Ferramentas do Gemini ausentes: o servidor não iniciou. Peça ao usuário para confirmar que o Node.js 20.19 ou mais novo está instalado e que a variável `GEMINI_API_KEY` foi gravada neste computador, e então reiniciar o app Claude (fechar pela bandeja do sistema).
- Erro de cota ou 429: o limite gratuito do AI Studio foi atingido. Avise o usuário e tente de novo mais tarde.
- Erro de modelo indisponível: chame `gemini_list_models` e repita a chamada com o parâmetro `model` apontando para um modelo Flash disponível.
