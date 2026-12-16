import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const RAIZ = new URL("..", import.meta.url).pathname;

function rodar(...args: string[]): string {
  return execFileSync("./bin/ara845", args, { cwd: RAIZ, encoding: "utf-8" });
}

test("CLI: versão, demo, estilos, letreiro do exemplo e ajuda", () => {
  assert.match(rodar("--version"), /ara845-letreiros-de-video 1\.0\.0/);
  assert.match(rodar("demo"), /Marina Duarte/);
  assert.match(rodar("demo"), /tempo de leitura somado: 13\.5s/);
  assert.match(rodar("estilos"), /minimalista/);
  const relatorio = rodar("letreiro", "exemplo/letreiros-demo.json");
  assert.match(relatorio, /4 letreiro\(s\)/);
  assert.match(relatorio, /área segura de título: dentro/);
  assert.match(rodar("--help"), /ilha de edição/);
  assert.match(rodar("grafico"), /folha de estilos/);
});

test("CLI: --svg grava um SVG por letreiro do exemplo", () => {
  const pasta = mkdtempSync(join(tmpdir(), "ara845-cli-"));
  const saida = rodar("letreiro", "exemplo/letreiros-demo.json", "--svg", pasta);
  assert.match(saida, /01-marina-duarte\.svg/);
  const arquivos = readdirSync(pasta).sort();
  assert.deepEqual(arquivos, [
    "01-marina-duarte.svg",
    "02-seu-orlando.svg",
    "03-lia-prado.svg",
    "04-capitulo-3.svg",
  ]);
  const primeiro = readFileSync(join(pasta, arquivos[0]), "utf-8");
  assert.match(primeiro, /width="1920" height="1080"/);
  assert.ok(primeiro.includes("Marina Duarte"));
});
