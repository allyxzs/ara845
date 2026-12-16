import assert from "node:assert/strict";
import test from "node:test";
import {
  ESTILOS,
  analisar,
  contraste,
  gerarSvg,
  larguraTexto,
  misturar,
  normalizarCor,
  notaContraste,
  pacoteDeJson,
  relatorioPacote,
  slug,
  tempoLeituraSeg,
} from "../src/letreiro.ts";

test("contraste WCAG: preto×branco = 21, cor×ela mesma = 1", () => {
  assert.ok(Math.abs(contraste("#000000", "#ffffff") - 21) < 0.01);
  assert.ok(Math.abs(contraste("#e8a33d", "#e8a33d") - 1) < 0.001);
  assert.equal(notaContraste(21), "excelente");
  assert.equal(notaContraste(4.6), "boa");
  assert.equal(notaContraste(3.2), "aceitável p/ texto grande");
  assert.equal(notaContraste(2), "fraca");
});

test("mistura alfa e normalização de cor", () => {
  assert.equal(misturar("#000000", "#ffffff", 1), "#000000");
  assert.equal(misturar("#000000", "#ffffff", 0), "#ffffff");
  assert.equal(misturar("#000000", "#ffffff", 0.5), "#808080");
  assert.equal(normalizarCor("#E8A", "cor"), "#ee88aa");
  assert.throws(() => normalizarCor("vermelho", "corFundo"), /corFundo inválida/);
});

test("área segura: caixa nasce dentro do title safe em 1080p", () => {
  const a = analisar({ nome: "Marina Duarte", cargo: "pescadora artesanal" });
  assert.equal(a.areaSeguraTitulo.x, 96); // 5% de 1920
  assert.equal(a.areaSeguraTitulo.y, 54); // 5% de 1080
  assert.equal(a.areaSeguraAcao.x, 67.2); // 3,5%
  assert.equal(a.caixa.x, 96);
  assert.equal(a.caixa.y + a.caixa.altura, 1080 - 54);
  assert.equal(a.dentroAreaSegura, true);
});

test("deslocamento manual pode tirar da área segura e avisa", () => {
  const a = analisar({ nome: "Marina Duarte", deslocamentoX: -80 });
  assert.equal(a.dentroAreaSegura, false);
  assert.ok(a.avisos.some((t) => t.includes("fora da área segura")));
});

test("posições centro e direita respeitam a margem segura", () => {
  const centro = analisar({ nome: "Capítulo 3", estilo: "cinema" });
  assert.equal(centro.posicao, "centro");
  assert.ok(Math.abs(centro.caixa.x + centro.caixa.largura / 2 - 960) < 0.2);
  const direita = analisar({ nome: "Lia Prado", posicao: "direita" });
  assert.equal(direita.caixa.x + direita.caixa.largura, 1920 - 96);
  assert.equal(direita.dentroAreaSegura, true);
});

test("texto longo encolhe a fonte para caber na largura segura", () => {
  const a = analisar({
    nome: "Maria Fernanda Albuquerque Cavalcanti de Souza",
    cargo: "coordenadora-geral do programa estadual de recuperação de margens fluviais",
    largura: 1080,
    altura: 1920, // vertical: fonte escala pela altura, largura segura aperta
  });
  assert.ok(a.fatorEncolhimento < 1);
  assert.ok(a.caixa.largura <= a.areaSeguraTitulo.largura + 0.5);
  assert.ok(a.avisos.some((t) => t.includes("encolheu") || t.includes("caracteres")));
});

test("tempo de leitura cresce com o texto e tem piso de 2,5s", () => {
  assert.equal(tempoLeituraSeg("Ana", ""), 2.5);
  assert.ok(tempoLeituraSeg("Marina Duarte", "pescadora artesanal · foz do rio") > 3.5);
  const a = analisar({ nome: "Marina Duarte", cargo: "pescadora artesanal · foz do rio" });
  assert.equal(a.frames30fps, Math.round(a.tempoLeituraSeg * 30));
});

test("legibilidade: placa opaca protege, sem placa sofre na cena clara", () => {
  const classico = analisar({ nome: "Marina Duarte", estilo: "classico" });
  assert.ok(classico.contrastePiorCena >= 7);
  assert.equal(classico.nota, "excelente");
  const minimalista = analisar({ nome: "Lia Prado", estilo: "minimalista" });
  assert.ok(minimalista.contrasteCenas.clara < 2);
  assert.ok(minimalista.contrasteCenas.escura > 10);
  assert.ok(minimalista.avisos.some((t) => t.includes("sem placa")));
  const translucida = analisar({ nome: "X", estilo: "classico", opacidade: 0.3 });
  assert.ok(translucida.contrastePiorCena < classico.contrastePiorCena);
  assert.ok(translucida.avisos.some((t) => t.includes("transparente")));
});

test("todos os estilos geram SVG do quadro com o nome escapado", () => {
  assert.equal(ESTILOS.length, 6);
  for (const estilo of ESTILOS) {
    const svg = gerarSvg({ nome: "A & B <Teste>", cargo: "cargo", estilo: estilo.id });
    assert.match(svg, /<svg[^>]+width="1920" height="1080"/);
    assert.ok(svg.includes("A &amp; B &lt;Teste&gt;") || svg.includes("A &amp; B &lt;TESTE&gt;"), estilo.id);
    assert.ok(!svg.includes("<Teste>"), estilo.id);
  }
});

test("SVG determinístico e guias de área segura opcionais", () => {
  const entrada = { nome: "Marina Duarte", cargo: "pescadora", estilo: "neon" as const };
  assert.equal(gerarSvg(entrada), gerarSvg(entrada));
  assert.ok(!gerarSvg(entrada).includes("title safe"));
  assert.ok(gerarSvg({ ...entrada, guias: true }).includes("title safe 5%"));
});

test("vertical 1080×1920 escala fonte e margem", () => {
  const a = analisar({ nome: "Lia Prado", largura: 1080, altura: 1920 });
  assert.equal(a.areaSeguraTitulo.x, 54);
  assert.ok(a.fonteNome > 54);
  assert.equal(a.dentroAreaSegura, true);
});

test("largura de texto: maiúsculas e m ocupam mais que i", () => {
  assert.ok(larguraTexto("MMMM", 50) > larguraTexto("iiii", 50));
  assert.ok(larguraTexto("MARINA", 50) > larguraTexto("marina", 50));
  assert.ok(larguraTexto("Cinema", 50, 0.22) > larguraTexto("Cinema", 50, 0));
});

test("pacoteDeJson valida, aplica resolução e aceita letreiro solto", () => {
  const pacote = pacoteDeJson({
    titulo: "T",
    resolucao: "720p",
    letreiros: [{ nome: "Ana", estilo: "noticia" }],
  });
  assert.equal(pacote.letreiros[0].largura, 1280);
  assert.equal(pacote.letreiros[0].altura, 720);
  const solto = pacoteDeJson({ nome: "Ana" });
  assert.equal(solto.letreiros.length, 1);
  assert.throws(() => pacoteDeJson({ letreiros: [] }), /sem letreiros/);
  assert.throws(() => pacoteDeJson({ resolucao: "8k", letreiros: [{ nome: "A" }] }), /resolução/);
  assert.throws(() => pacoteDeJson({ letreiros: [{ nome: "A", estilo: "x" }] }), /estilo desconhecido/);
  assert.throws(() => analisar({ nome: "  " }), /nome é obrigatório/);
});

test("relatório do pacote e slug de arquivo", () => {
  const pacote = pacoteDeJson({
    titulo: "Rio de papel",
    letreiros: [{ nome: "Marina Duarte", cargo: "pescadora", estilo: "classico" }],
  });
  const relatorio = relatorioPacote(pacote);
  assert.match(relatorio, /01-marina-duarte\.svg/);
  assert.match(relatorio, /tempo de leitura somado/);
  assert.equal(slug("Capítulo 3 — A Cheia!"), "capitulo-3-a-cheia");
  assert.equal(slug("!!!"), "letreiro");
});
