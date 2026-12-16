// demo.ts — demonstração determinística do ARA 845 (dados fictícios fixos).
// Documentário fictício "Rio de papel": quatro entrevistados, quatro
// estilos, um deles propositalmente apertado para mostrar os avisos.

import { analisar, relatorioPacote } from "./letreiro.ts";
import type { Pacote } from "./letreiro.ts";

export const PACOTE_DEMO: Pacote = {
  titulo: "Rio de papel — documentário",
  resolucao: "1080p",
  letreiros: [
    {
      nome: "Marina Duarte",
      cargo: "pescadora artesanal · foz do rio",
      estilo: "classico",
      largura: 1920,
      altura: 1080,
    },
    {
      nome: "Seu Orlando",
      cargo: "barqueiro há 47 anos",
      estilo: "editorial",
      largura: 1920,
      altura: 1080,
    },
    {
      nome: "Lia Prado",
      cargo: "bióloga · projeto Margens Vivas",
      estilo: "minimalista",
      largura: 1920,
      altura: 1080,
    },
    {
      nome: "Capítulo 3",
      cargo: "a cheia de 1983",
      estilo: "cinema",
      largura: 1920,
      altura: 1080,
    },
  ],
};

export function relatorioDemo(): string {
  const linhas: string[] = [
    "ARA 845 · Letreiros de Vídeo — demonstração",
    "Documentário fictício \"Rio de papel\" (dados fixos, 100% offline)",
    "",
    relatorioPacote(PACOTE_DEMO).trimEnd(),
    "",
    "Áreas seguras (1920×1080): action safe 3,5% · title safe 5% " +
      "(margem de 96px nas laterais e 54px em cima/embaixo).",
    "",
  ];
  const primeiro = analisar(PACOTE_DEMO.letreiros[0]);
  linhas.push(
    `Exemplo: "${primeiro.nome}" ocupa ${primeiro.ocupacaoLarguraPct}% da largura, ` +
      `contraste ${primeiro.contrastePiorCena.toFixed(2)}:1 na pior cena (${primeiro.nota}), ` +
      `fica ${primeiro.tempoLeituraSeg.toFixed(1)}s na tela.`,
    "Gere o SVG de cada um com: ./bin/ara845 letreiro exemplo/letreiros-demo.json --svg",
    "Ou abra a ilha de edição: ./bin/ara845 serve  →  http://127.0.0.1:8450/",
  );
  return linhas.join("\n") + "\n";
}
