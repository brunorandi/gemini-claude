# Gemini no Claude

Plugin pessoal que conecta o Google Gemini (chave gratuita do AI Studio) ao app Claude, para segundas opiniões e buscas na web com Google Search.

Este repositório não guarda nenhuma chave. A chave fica só em cada computador, numa variável de ambiente.

## Instalar na conta (uma vez só)

1. No Claude, abra **Plugins** → **Adicionar** → **Adicionar marketplace**.
2. Informe este repositório no formato `usuario/gemini-claude` (ou a URL `https://github.com/usuario/gemini-claude`).
3. Instale o plugin **gemini** que aparece na lista.

O plugin acompanha a sua conta e aparece em todos os computadores em que você usa o app Claude para desktop.

## Preparar cada computador (uma vez por PC)

1. **Node.js 20.19 ou mais novo.** No PowerShell, rode `node -v`. Se der erro ou a versão for menor, instale a versão LTS em https://nodejs.org.
2. **Gravar a chave.** No PowerShell, rode a linha abaixo e cole a chave quando ela for pedida:

   ```powershell
   [Environment]::SetEnvironmentVariable("GEMINI_API_KEY", (Read-Host "Cole a chave do AI Studio"), "User")
   ```

3. **Reiniciar o Claude.** Feche o app pela bandeja do sistema (perto do relógio), não só pelo X, e abra de novo.

## Como usar

Peça no chat, por exemplo:

- "Pede uma segunda opinião ao Gemini sobre essa análise."
- "Pesquisa com o Gemini qual a tarifa atual do Mercado Livre para anúncio Premium."

## Detalhes

- Servidor MCP usado: [@houtini/gemini-mcp](https://github.com/houtini-ai/gemini-mcp), versão 2.x, baixado automaticamente pelo `npx`.
- Todos os modelos estão configurados para `gemini-3-flash-preview`, que tem cota gratuita. Os modelos Pro e o padrão do servidor são pagos e falhariam com chave gratuita.
- A configuração usa `cmd /c npx`, que é o formato do Windows. Num Mac, troque em `plugins/gemini/.mcp.json` o `"command"` para `"npx"` e tire `"/c", "npx"` do início de `"args"`.
- No plano gratuito do AI Studio, o Google pode usar o conteúdo enviado para melhorar os produtos dele. Não mande dados sensíveis.

## Atualizar

Edite os arquivos neste repositório e aumente o campo `version` em `plugins/gemini/.claude-plugin/plugin.json` e em `.claude-plugin/marketplace.json`. O Claude busca a nova versão na próxima sincronização.
