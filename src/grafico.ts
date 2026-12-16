// grafico.ts — folha de estilos determinística do ARA 845.
// Seis mini-monitores (um por estilo) com o mesmo letreiro da demo,
// desenhados pelo próprio núcleo (conteudoSvg) sobre cenas diferentes,
// mais a barra de contraste da pior cena de cada estilo.

import { ESTILOS, analisar, conteudoSvg, escaparXml } from "./letreiro.ts";

const CENAS_MINI = ["#5b7a8c", "#8c6a4a", "#3d5a44", "#2b2f3a", "#1c2438", "#a89a7d"];

export function gerarGrafico(): string {
  const largura = 980;
  const margem = 28;
  const colunas = 2;
  const miniL = (largura - margem * 2 - 20) / colunas; // 452
  const miniA = Math.round((miniL * 9) / 16); // 254
  const rotuloA = 44;
  const linhasGrade = Math.ceil(ESTILOS.length / colunas);
  const topo = 78;
  const altura = topo + linhasGrade * (miniA + rotuloA + 16) + margem;

  const partes: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">`,
    `  <rect width="${largura}" height="${altura}" fill="#14181f"/>`,
    `  <text x="${margem}" y="40" font-family="'Segoe UI', Arial, sans-serif" font-size="26" font-weight="700" fill="#f5f2ea">ARA 845 · Letreiros de Vídeo — folha de estilos</text>`,
    `  <text x="${margem}" y="64" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="#9aa3b2">mesmo letreiro, seis estilos · barra = contraste na pior cena (meta 4,5:1)</text>`,
  ];

  ESTILOS.forEach((estilo, i) => {
    const col = i % colunas;
    const lin = Math.floor(i / colunas);
    const x = margem + col * (miniL + 20);
    const y = topo + lin * (miniA + rotuloA + 16);
    const entrada = {
      nome: "Marina Duarte",
      cargo: "pescadora artesanal · foz do rio",
      estilo: estilo.id,
      largura: 1920,
      altura: 1080,
    } as const;
    const a = analisar(entrada);
    const cena = CENAS_MINI[i % CENAS_MINI.length];
    partes.push(
      `  <rect x="${x}" y="${y}" width="${miniL}" height="${miniA}" rx="8" fill="${cena}"/>`,
      // silhueta simples de margem de rio atrás do letreiro
      `  <path d="M ${x} ${y + miniA * 0.62} Q ${x + miniL * 0.3} ${y + miniA * 0.5} ${x + miniL * 0.55} ${y + miniA * 0.62} T ${x + miniL} ${y + miniA * 0.58} L ${x + miniL} ${y + miniA} L ${x} ${y + miniA} Z" fill="#000000" opacity="0.28"/>`,
      `  <circle cx="${x + miniL * 0.82}" cy="${y + miniA * 0.24}" r="${miniA * 0.09}" fill="#f2d492" opacity="0.9"/>`,
      `  <svg x="${x}" y="${y}" width="${miniL}" height="${miniA}" viewBox="0 0 1920 1080">`,
      `    ${conteudoSvg(entrada, a)}`,
      `  </svg>`,
      `  <rect x="${x}" y="${y}" width="${miniL}" height="${miniA}" rx="8" fill="none" stroke="#2c333f" stroke-width="2"/>`,
      `  <text x="${x}" y="${y + miniA + 24}" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" fill="#f5f2ea">${escaparXml(estilo.rotulo)}</text>`,
      `  <text x="${x + 118}" y="${y + miniA + 24}" font-family="monospace" font-size="13" fill="#9aa3b2">${estilo.id} · pior cena ${a.contrastePiorCena.toFixed(2)}:1 (${a.nota})</text>`,
    );
    // barra de contraste: escala 0..10, marca em 4,5
    const barraY = y + miniA + 32;
    const barraL = miniL;
    const cheio = Math.min(1, a.contrastePiorCena / 10) * barraL;
    const corBarra = a.contrastePiorCena >= 4.5 ? "#7da05c" : a.contrastePiorCena >= 3 ? "#e8a33d" : "#c65d4e";
    partes.push(
      `  <rect x="${x}" y="${barraY}" width="${barraL}" height="7" rx="3" fill="#2c333f"/>`,
      `  <rect x="${x}" y="${barraY}" width="${cheio.toFixed(1)}" height="7" rx="3" fill="${corBarra}"/>`,
      `  <line x1="${(x + barraL * 0.45).toFixed(1)}" y1="${barraY - 3}" x2="${(x + barraL * 0.45).toFixed(1)}" y2="${barraY + 10}" stroke="#f5f2ea" stroke-width="2"/>`,
    );
  });

  partes.push(`</svg>`, ``);
  return partes.join("\n");
}
