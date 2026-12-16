// main.ts — CLI do ARA 845 Letreiros de Vídeo.
//
//   bin/ara845 demo                     demonstração determinística
//   bin/ara845 serve [--porta N]        ilha de edição em http://127.0.0.1:8450
//   bin/ara845 grafico [arquivo]        folha de estilos SVG
//   bin/ara845 letreiro [pacote.json]   relatório de legibilidade do pacote
//   bin/ara845 letreiro [pacote.json] --svg [pasta]
//                                       grava um SVG por letreiro
//   bin/ara845 estilos                  catálogo de estilos e resoluções
//   bin/ara845 --help / --version
//
// Sem arquivo, `letreiro` usa o pacote fictício da demo.
// Tudo local: nenhum byte sai desta máquina.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { PACOTE_DEMO, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import {
  catalogoEstilos,
  gerarSvg,
  pacoteDeJson,
  relatorioPacote,
  slug,
} from "./letreiro.ts";
import type { Pacote } from "./letreiro.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 845 · Letreiros de Vídeo ${VERSAO}
O nome entra, a cena continua.

Lower thirds (terços inferiores) em SVG vetorial, 100% locais
(TypeScript no Node 22+, zero dependências): seis estilos, áreas
seguras de broadcast (action safe 3,5% / title safe 5%), contraste
WCAG do texto sobre a cena do vídeo e tempo mínimo de leitura.

Uso:
  ./bin/ara845 demo                   demonstração com "Rio de papel"
  ./bin/ara845 serve                  ilha de edição em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara845 serve --porta 8450
  ./bin/ara845 grafico                imprime a folha de estilos SVG
  ./bin/ara845 grafico arq.svg        grava a folha em arq.svg
  ./bin/ara845 letreiro               relatório do pacote da demo
  ./bin/ara845 letreiro pacote.json   relatório do seu pacote
  ./bin/ara845 letreiro pacote.json --svg        grava SVGs em ./letreiros/
  ./bin/ara845 letreiro pacote.json --svg pasta  grava SVGs na pasta
  ./bin/ara845 estilos                catálogo de estilos e resoluções
  ./bin/ara845 help                   esta ajuda

Formato do pacote: veja exemplo/letreiros-demo.json.
`;

function carregarPacote(args: string[]): Pacote {
  const arquivo = args.find((a) => !a.startsWith("--") && a.endsWith(".json"));
  if (!arquivo) return PACOTE_DEMO;
  return pacoteDeJson(JSON.parse(readFileSync(arquivo, "utf-8")));
}

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "versao":
        console.log(`ara845-letreiros-de-video ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(relatorioDemo());
        return 0;
      case "grafico": {
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) {
          writeFileSync(destino, gerarGrafico());
          console.log(`gráfico gravado em ${destino}`);
        } else {
          process.stdout.write(gerarGrafico());
        }
        return 0;
      }
      case "serve":
      case "servir": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          console.error("erro: porta inválida");
          return 2;
        }
        servir(porta);
        return 0;
      }
      case "estilos":
        process.stdout.write(catalogoEstilos());
        return 0;
      case "letreiro":
      case "letreiros": {
        const pacote = carregarPacote(args);
        const iSvg = args.indexOf("--svg");
        if (iSvg >= 0) {
          const pasta =
            args[iSvg + 1] && !args[iSvg + 1].startsWith("--")
              ? args[iSvg + 1]
              : "letreiros";
          mkdirSync(pasta, { recursive: true });
          pacote.letreiros.forEach((l, i) => {
            const nome = `${String(i + 1).padStart(2, "0")}-${slug(l.nome)}.svg`;
            writeFileSync(join(pasta, nome), gerarSvg(l));
            console.log(`gravado ${join(pasta, nome)}`);
          });
          return 0;
        }
        process.stdout.write(relatorioPacote(pacote));
        return 0;
      }
      default:
        console.error(`erro: comando desconhecido: ${comando}\n`);
        console.error(AJUDA);
        return 2;
    }
  } catch (erro) {
    console.error(`erro: ${(erro as Error).message}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
