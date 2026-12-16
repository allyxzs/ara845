import assert from "node:assert/strict";
import test from "node:test";
import { criarServidor } from "../src/servidor.ts";
import type { AddressInfo } from "node:net";

async function comServidor(fn: (base: string) => Promise<void>): Promise<void> {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const porta = (servidor.address() as AddressInfo).port;
  try {
    await fn(`http://127.0.0.1:${porta}`);
  } finally {
    servidor.close();
  }
}

test("página é a ilha de edição com monitor e ampliação do letreiro", async () => {
  await comServidor(async (base) => {
    const resposta = await fetch(base + "/");
    assert.equal(resposta.status, 200);
    const html = await resposta.text();
    for (const trecho of [
      "ilha de edição",
      "MONITOR DE PROGRAMA",
      "AMPLIAÇÃO DO LETREIRO",
      "GERADORA DE CARACTERES",
      "Marina Duarte",
      "title safe",
    ]) {
      assert.ok(html.includes(trecho), `página sem ${trecho}`);
    }
    assert.equal(resposta.headers.get("cache-control"), "no-store");
  });
});

test("health e demo JSON", async () => {
  await comServidor(async (base) => {
    const health = (await (await fetch(base + "/api/health")).json()) as Record<string, unknown>;
    assert.equal(health.ok, true);
    assert.equal(health.agente, "ara845");
    assert.equal(health.porta, 8450);
    const demo = (await (await fetch(base + "/api/demo")).json()) as {
      analises: { nome: string; dentroAreaSegura: boolean }[];
      relatorio: string;
    };
    assert.equal(demo.analises.length, 4);
    assert.ok(demo.analises.every((a) => a.dentroAreaSegura));
    assert.match(demo.relatorio, /Rio de papel/);
    const estilos = (await (await fetch(base + "/api/estilos")).json()) as {
      estilos: unknown[];
    };
    assert.equal(estilos.estilos.length, 6);
  });
});

test("POST /api/letreiro analisa, gera SVG e 404 no resto", async () => {
  await comServidor(async (base) => {
    const resposta = await fetch(base + "/api/letreiro", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        nome: "Ana Beatriz",
        cargo: "repórter",
        estilo: "noticia",
        largura: 1920,
        altura: 1080,
      }),
    });
    assert.equal(resposta.status, 200);
    const dados = (await resposta.json()) as {
      analise: { nome: string; contrastePiorCena: number; dentroAreaSegura: boolean };
      svg: string;
    };
    assert.equal(dados.analise.nome, "ANA BEATRIZ"); // notícia é caixa alta
    assert.equal(dados.analise.dentroAreaSegura, true);
    assert.match(dados.svg, /<svg/);
    assert.ok(dados.svg.includes("ANA BEATRIZ"));

    const pacote = await fetch(base + "/api/letreiro", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ letreiros: [{ nome: "Ana" }, { nome: "Beto", estilo: "neon" }] }),
    });
    const dadosPacote = (await pacote.json()) as { svgs: string[]; analises: unknown[] };
    assert.equal(dadosPacote.svgs.length, 2);
    assert.equal(dadosPacote.analises.length, 2);

    const invalido = await fetch(base + "/api/letreiro", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nome: "" }),
    });
    assert.equal(invalido.status, 400);

    const naoAchou = await fetch(base + "/nada");
    assert.equal(naoAchou.status, 404);
  });
});
