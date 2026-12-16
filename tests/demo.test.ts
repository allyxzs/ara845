import assert from "node:assert/strict";
import test from "node:test";
import { PACOTE_DEMO, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";
import { ESTILOS, analisar } from "../src/letreiro.ts";

test("demo determinística com os quatro letreiros", () => {
  assert.equal(relatorioDemo(), relatorioDemo());
  assert.equal(PACOTE_DEMO.letreiros.length, 4);
  const relatorio = relatorioDemo();
  for (const nome of ["Marina Duarte", "Seu Orlando", "Lia Prado", "CAPÍTULO 3"]) {
    assert.ok(relatorio.includes(nome), nome);
  }
  assert.match(relatorio, /tempo de leitura somado: 13\.5s/);
  assert.match(relatorio, /title safe 5%/);
});

test("demo: todos dentro da área segura; sem placa avisa", () => {
  for (const letreiro of PACOTE_DEMO.letreiros) {
    assert.equal(analisar(letreiro).dentroAreaSegura, true, letreiro.nome);
  }
  const lia = analisar(PACOTE_DEMO.letreiros[2]);
  assert.ok(lia.avisos.length >= 1);
});

test("grafico: folha com os seis estilos, determinística", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  for (const estilo of ESTILOS) {
    assert.ok(svg.includes(estilo.rotulo), estilo.rotulo);
    assert.ok(svg.includes(estilo.id), estilo.id);
  }
  assert.match(svg, /folha de estilos/);
  assert.match(svg, /pior cena [\d.]+:1/);
});
