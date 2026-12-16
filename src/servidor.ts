// servidor.ts — HTTP local do ARA 845, só em 127.0.0.1:8450.
// Sem log de acesso, Cache-Control: no-store, sem rede externa.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { PACOTE_DEMO } from "./demo.ts";
import { analisar, gerarSvg, pacoteDeJson, relatorioPacote, ESTILOS } from "./letreiro.ts";
import type { EntradaLetreiro } from "./letreiro.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 8450;
const LIMITE_CORPO = 512 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new Error("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  return JSON.parse(Buffer.concat(pedacos).toString("utf-8"));
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    void tratar(req, res).catch((erro: Error) => {
      responderJson(res, 400, { ok: false, erro: erro.message });
    });
  });
}

async function tratar(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  const caminho = url.pathname;

  if (caminho === "/" && req.method === "GET") {
    res.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "no-referrer",
      "content-security-policy":
        "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'self'",
    });
    res.end(paginaHtml());
    return;
  }
  if (caminho === "/api/health" && req.method === "GET") {
    responderJson(res, 200, {
      ok: true,
      agente: "ara845",
      porta: PORTA_PADRAO,
      nome: "Letreiros de Vídeo",
      versao: "1.0.0",
    });
    return;
  }
  if (caminho === "/api/demo" && req.method === "GET") {
    responderJson(res, 200, {
      pacote: PACOTE_DEMO,
      analises: PACOTE_DEMO.letreiros.map((l) => analisar(l)),
      relatorio: relatorioPacote(PACOTE_DEMO),
    });
    return;
  }
  if (caminho === "/api/estilos" && req.method === "GET") {
    responderJson(res, 200, { estilos: ESTILOS });
    return;
  }
  if (caminho === "/api/letreiro" && req.method === "POST") {
    const corpo = await lerJson(req);
    // Aceita um letreiro solto ou um pacote {letreiros:[...]}.
    if (
      typeof corpo === "object" &&
      corpo !== null &&
      Array.isArray((corpo as Record<string, unknown>).letreiros)
    ) {
      const pacote = pacoteDeJson(corpo);
      responderJson(res, 200, {
        pacote,
        analises: pacote.letreiros.map((l) => analisar(l)),
        svgs: pacote.letreiros.map((l) => gerarSvg(l)),
        relatorio: relatorioPacote(pacote),
      });
      return;
    }
    const entrada = corpo as EntradaLetreiro;
    responderJson(res, 200, { analise: analisar(entrada), svg: gerarSvg(entrada) });
    return;
  }
  responderJson(res, 404, { ok: false, erro: "rota não encontrada nesta ilha de edição" });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(
      `ARA 845 — ilha de edição acesa em http://127.0.0.1:${porta} (só nesta máquina; Ctrl+C desliga a geradora de caracteres)`,
    );
  });
  return servidor;
}
