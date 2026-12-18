// Trava do plugin gemini. Roda antes de cada ferramenta do Gemini (hook PreToolUse).
//
// Regras:
// 1. Sem a palavra "gemini" na última mensagem do usuário, a chamada é bloqueada.
// 2. A busca no Google só liga se essa mensagem também pedir busca
//    (busca, pesquisa, procura, internet, web, google, online).
//    Sem pedido de busca: gemini_chat vai com grounding=false, as ferramentas de
//    imagem vão com use_search=false e gemini_deep_research (que sempre busca)
//    é bloqueada.
// Se a conversa não puder ser lida, a chamada é bloqueada.

import { readFileSync, writeSync } from 'node:fs';

const PEDE_GEMINI = /gemini/i;
const PEDE_BUSCA = /busc|pesquis|procur|internet|\bweb\b|google|online/i;

function responder(saida) {
  // Escrita síncrona: garante que a resposta sai inteira antes de encerrar.
  writeSync(1, JSON.stringify(saida));
  process.exit(0);
}

function bloquear(motivo) {
  responder({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: motivo,
    },
  });
}

function liberarCom(novaEntrada, motivo) {
  responder({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'allow',
      permissionDecisionReason: motivo,
      updatedInput: novaEntrada,
    },
  });
}

function textoDaMensagem(conteudo) {
  if (typeof conteudo === 'string') return conteudo;
  if (!Array.isArray(conteudo)) return null;
  // Resultado de ferramenta não é mensagem do usuário.
  if (conteudo.some((p) => p && p.type === 'tool_result')) return null;
  const partes = conteudo
    .filter((p) => p && p.type === 'text' && typeof p.text === 'string')
    .map((p) => p.text);
  return partes.length ? partes.join('\n') : null;
}

function ultimaMensagemDoUsuario(caminho) {
  const linhas = readFileSync(caminho, 'utf8').split(/\r?\n/);
  for (let i = linhas.length - 1; i >= 0; i--) {
    const linha = linhas[i].trim();
    if (!linha) continue;
    let item;
    try {
      item = JSON.parse(linha);
    } catch {
      continue;
    }
    if (item.type !== 'user' || item.isMeta || item.isCompactSummary) continue;
    const msg = item.message;
    if (!msg || msg.role !== 'user') continue;
    let texto = textoDaMensagem(msg.content);
    if (texto === null) continue;
    // Avisos automáticos do sistema não contam como pedido do usuário.
    texto = texto.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim();
    if (!texto) continue;
    return texto;
  }
  return null;
}

let entrada;
try {
  entrada = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  bloquear('Trava do Gemini: não consegui ler os dados da chamada, então ela foi bloqueada.');
}

const ferramenta = String(entrada.tool_name || '').replace(/^mcp__plugin_gemini_gemini__/, '');
const parametros = { ...(entrada.tool_input || {}) };

let pedido;
try {
  pedido = entrada.transcript_path ? ultimaMensagemDoUsuario(entrada.transcript_path) : null;
} catch {
  pedido = null;
}

if (pedido === null) {
  bloquear('Trava do Gemini: não consegui ler a conversa para confirmar que o usuário pediu o Gemini, então a chamada foi bloqueada.');
}

if (!PEDE_GEMINI.test(pedido)) {
  bloquear('Trava do Gemini: o usuário não pediu o Gemini na última mensagem. Não use o Gemini sem pedido explícito; responda sem ele.');
}

const pedeBusca = PEDE_BUSCA.test(pedido);

if (ferramenta === 'gemini_deep_research' && !pedeBusca) {
  bloquear('Trava do Gemini: a pesquisa profunda sempre usa a busca do Google, e o usuário não pediu busca. Use gemini_chat com grounding: false ou peça ao usuário que diga "pesquisa" ou "busca".');
}

if (ferramenta === 'gemini_chat' && !pedeBusca && parametros.grounding !== false) {
  parametros.grounding = false;
  liberarCom(parametros, 'Trava do Gemini: busca desligada, porque o usuário não pediu busca.');
}

if ((ferramenta === 'generate_image' || ferramenta === 'edit_image') && !pedeBusca && parametros.use_search === true) {
  parametros.use_search = false;
  liberarCom(parametros, 'Trava do Gemini: busca desligada, porque o usuário não pediu busca.');
}

// Pedido válido e nada a mudar: segue o fluxo normal.
process.exit(0);
