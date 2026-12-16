// letreiro.ts — núcleo do ARA 845 Letreiros de Vídeo.
//
// Gera lower thirds (terços inferiores) em SVG vetorial a partir de nome,
// cargo, estilo e cores; calcula a caixa do letreiro dentro das áreas
// seguras de broadcast (action safe 3,5%, title safe 5%), estima a
// largura do texto para encolher a fonte quando não cabe, mede o
// contraste WCAG do texto sobre a placa misturada com a cena do vídeo
// (clara, média e escura) e o tempo mínimo de leitura na tela.
//
// Tudo local e determinístico: mesma entrada, mesmo SVG byte a byte.

export type EstiloId =
  | "classico"
  | "minimalista"
  | "noticia"
  | "cinema"
  | "neon"
  | "editorial";

export type Posicao = "esquerda" | "centro" | "direita";

export interface EntradaLetreiro {
  nome: string;
  cargo?: string;
  estilo?: EstiloId;
  posicao?: Posicao;
  largura?: number; // quadro, px (padrão 1920)
  altura?: number; // quadro, px (padrão 1080)
  corFundo?: string; // placa, #rrggbb
  corTexto?: string;
  corAcento?: string;
  opacidade?: number; // da placa, 0..1
  cenaCor?: string; // cor média da cena atrás, p/ contraste atual
  deslocamentoX?: number; // ajuste manual px (pode sair da área segura)
  deslocamentoY?: number;
  guias?: boolean; // desenha áreas seguras no SVG
}

export interface Estilo {
  id: EstiloId;
  rotulo: string;
  descricao: string;
  corFundo: string;
  corTexto: string;
  corAcento: string;
  opacidade: number;
  placa: boolean; // false = texto direto sobre o vídeo
  fonte: string;
  fonteCargo: string;
  pesoNome: number;
  caixaAlta: boolean;
  espacamento: number; // letter-spacing em em
  fatorFonte: number; // multiplicador do tamanho base
  raio: number; // canto da placa (a 1080p)
}

export const ESTILOS: Estilo[] = [
  {
    id: "classico",
    rotulo: "Clássico",
    descricao: "Placa escura arredondada com barra de acento à esquerda; o coringa de entrevista.",
    corFundo: "#14181f",
    corTexto: "#f5f2ea",
    corAcento: "#e8a33d",
    opacidade: 0.92,
    placa: true,
    fonte: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    fonteCargo: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    pesoNome: 700,
    caixaAlta: false,
    espacamento: 0,
    fatorFonte: 1,
    raio: 10,
  },
  {
    id: "minimalista",
    rotulo: "Minimalista",
    descricao: "Sem placa: texto com sombra e um filete de acento sobre o vídeo.",
    corFundo: "#14181f",
    corTexto: "#ffffff",
    corAcento: "#e8a33d",
    opacidade: 0,
    placa: false,
    fonte: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    fonteCargo: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    pesoNome: 600,
    caixaAlta: false,
    espacamento: 0.01,
    fatorFonte: 0.96,
    raio: 0,
  },
  {
    id: "noticia",
    rotulo: "Notícia",
    descricao: "Faixa dupla de telejornal: nome em caixa alta sobre o acento, cargo na faixa escura.",
    corFundo: "#101318",
    corTexto: "#ffffff",
    corAcento: "#c0392b",
    opacidade: 1,
    placa: true,
    fonte: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
    fonteCargo: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
    pesoNome: 800,
    caixaAlta: true,
    espacamento: 0.02,
    fatorFonte: 1.02,
    raio: 0,
  },
  {
    id: "cinema",
    rotulo: "Cinema",
    descricao: "Crédito centrado, serifado e espaçado, entre dois filetes finos.",
    corFundo: "#14181f",
    corTexto: "#f7f3e8",
    corAcento: "#d9c26a",
    opacidade: 0,
    placa: false,
    fonte: "Georgia, 'Times New Roman', serif",
    fonteCargo: "Georgia, 'Times New Roman', serif",
    pesoNome: 400,
    caixaAlta: true,
    espacamento: 0.22,
    fatorFonte: 1.12,
    raio: 0,
  },
  {
    id: "neon",
    rotulo: "Neon",
    descricao: "Placa translúcida com borda luminosa de acento; para lives e games.",
    corFundo: "#0d1220",
    corTexto: "#eaf6ff",
    corAcento: "#22d3ee",
    opacidade: 0.78,
    placa: true,
    fonte: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    fonteCargo: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    pesoNome: 700,
    caixaAlta: false,
    espacamento: 0.03,
    fatorFonte: 1,
    raio: 14,
  },
  {
    id: "editorial",
    rotulo: "Editorial",
    descricao: "Cartão de papel claro com serifada escura e filete; documentário e cultura.",
    corFundo: "#f4efe3",
    corTexto: "#23201a",
    corAcento: "#9a5b2e",
    opacidade: 0.97,
    placa: true,
    fonte: "Georgia, 'Times New Roman', serif",
    fonteCargo: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    pesoNome: 700,
    caixaAlta: false,
    espacamento: 0,
    fatorFonte: 1,
    raio: 2,
  },
];

export const RESOLUCOES: Record<string, { largura: number; altura: number; rotulo: string }> = {
  "1080p": { largura: 1920, altura: 1080, rotulo: "1920×1080 (16:9)" },
  "720p": { largura: 1280, altura: 720, rotulo: "1280×720 (16:9)" },
  "4k": { largura: 3840, altura: 2160, rotulo: "3840×2160 (16:9)" },
  vertical: { largura: 1080, altura: 1920, rotulo: "1080×1920 (9:16)" },
  quadrado: { largura: 1080, altura: 1080, rotulo: "1080×1080 (1:1)" },
};

// Áreas seguras de broadcast (fração de cada borda).
export const ACTION_SAFE = 0.035;
export const TITLE_SAFE = 0.05;

// Cenas de referência para o pior caso de legibilidade sobre vídeo.
export const CENAS = {
  clara: "#d9dee3",
  media: "#7a828c",
  escura: "#20242a",
} as const;

export function estiloPorId(id: string | undefined): Estilo {
  const estilo = ESTILOS.find((e) => e.id === id);
  if (!estilo) {
    throw new Error(
      `estilo desconhecido: ${id ?? "(vazio)"} — use ${ESTILOS.map((e) => e.id).join(", ")}`,
    );
  }
  return estilo;
}

// ---------- cor ----------

export function normalizarCor(cor: string, campo: string): string {
  const limpa = cor.trim().toLowerCase();
  const curta = /^#([0-9a-f]{3})$/.exec(limpa);
  if (curta) {
    const [r, g, b] = curta[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  if (/^#[0-9a-f]{6}$/.test(limpa)) return limpa;
  throw new Error(`${campo} inválida: ${cor} (esperado #rrggbb)`);
}

function rgb(cor: string): [number, number, number] {
  const hex = normalizarCor(cor, "cor");
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function paraHex(r: number, g: number, b: number): string {
  const parte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${parte(r)}${parte(g)}${parte(b)}`;
}

/** Mistura `frente` sobre `fundo` com a opacidade dada (composição alfa). */
export function misturar(frente: string, fundo: string, opacidade: number): string {
  const a = Math.max(0, Math.min(1, opacidade));
  const [fr, fg, fb] = rgb(frente);
  const [br, bg, bb] = rgb(fundo);
  return paraHex(fr * a + br * (1 - a), fg * a + bg * (1 - a), fb * a + bb * (1 - a));
}

function luminancia(cor: string): number {
  const canal = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const [r, g, b] = rgb(cor);
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

/** Razão de contraste WCAG 2.x entre duas cores (1..21). */
export function contraste(corA: string, corB: string): number {
  const la = luminancia(corA);
  const lb = luminancia(corB);
  const [maior, menor] = la >= lb ? [la, lb] : [lb, la];
  return (maior + 0.05) / (menor + 0.05);
}

export function notaContraste(razao: number): string {
  if (razao >= 7) return "excelente";
  if (razao >= 4.5) return "boa";
  if (razao >= 3) return "aceitável p/ texto grande";
  return "fraca";
}

// ---------- texto ----------

/**
 * Largura estimada do texto em px para um tamanho de fonte, por classe de
 * caractere (sem medir fonte de verdade — margem conservadora de ~4%).
 */
export function larguraTexto(texto: string, tamanhoFonte: number, espacamentoEm = 0): number {
  let soma = 0;
  for (const ch of texto) {
    if (ch === " ") soma += 0.32;
    else if ("ilj.,:;'!|".includes(ch)) soma += 0.3;
    else if ("mwMW".includes(ch)) soma += 0.94;
    else if (ch >= "0" && ch <= "9") soma += 0.58;
    else if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) soma += 0.72;
    else if ("-–—/()".includes(ch)) soma += 0.4;
    else soma += 0.56;
  }
  const espacos = Math.max(0, texto.length - 1) * espacamentoEm;
  return (soma + espacos) * tamanhoFonte * 1.04;
}

/** Tempo mínimo na tela: base de entrada + leitura a ~15 caracteres/s. */
export function tempoLeituraSeg(nome: string, cargo: string): number {
  const caracteres = nome.trim().length + cargo.trim().length;
  const bruto = 1 + caracteres / 15;
  return Math.round(Math.max(2.5, bruto) * 10) / 10;
}

export function escaparXml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function slug(texto: string): string {
  const limpo = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return limpo === "" ? "letreiro" : limpo;
}

// ---------- análise ----------

export interface Analise {
  nome: string;
  cargo: string;
  estilo: EstiloId;
  rotuloEstilo: string;
  posicao: Posicao;
  quadro: { largura: number; altura: number };
  areaSeguraTitulo: { x: number; y: number; largura: number; altura: number };
  areaSeguraAcao: { x: number; y: number; largura: number; altura: number };
  caixa: { x: number; y: number; largura: number; altura: number };
  fonteNome: number;
  fonteCargo: number;
  fatorEncolhimento: number;
  dentroAreaSegura: boolean;
  ocupacaoLarguraPct: number;
  cores: { fundo: string; texto: string; acento: string; opacidade: number; placa: boolean };
  contrastePlaca: number; // texto sobre a placa pura
  contrasteCenas: { clara: number; media: number; escura: number };
  contrastePiorCena: number;
  contrasteCenaAtual: number;
  nota: string;
  tempoLeituraSeg: number;
  frames30fps: number;
  avisos: string[];
}

const arred = (v: number, casas = 1) => {
  const f = 10 ** casas;
  return Math.round(v * f) / f;
};

function area(largura: number, altura: number, fracao: number) {
  return {
    x: arred(largura * fracao),
    y: arred(altura * fracao),
    largura: arred(largura * (1 - 2 * fracao)),
    altura: arred(altura * (1 - 2 * fracao)),
  };
}

export function analisar(entrada: EntradaLetreiro): Analise {
  const nomeBruto = (entrada.nome ?? "").trim();
  if (nomeBruto === "") throw new Error("nome é obrigatório no letreiro");
  const cargoBruto = (entrada.cargo ?? "").trim();
  const estilo = estiloPorId(entrada.estilo ?? "classico");
  const largura = entrada.largura ?? 1920;
  const altura = entrada.altura ?? 1080;
  if (!Number.isFinite(largura) || !Number.isFinite(altura) || largura < 320 || altura < 240) {
    throw new Error(`quadro inválido: ${largura}×${altura} (mínimo 320×240)`);
  }
  const posicao: Posicao =
    entrada.posicao ?? (estilo.id === "cinema" ? "centro" : "esquerda");
  if (!["esquerda", "centro", "direita"].includes(posicao)) {
    throw new Error(`posição desconhecida: ${posicao}`);
  }
  const corFundo = normalizarCor(entrada.corFundo ?? estilo.corFundo, "corFundo");
  const corTexto = normalizarCor(entrada.corTexto ?? estilo.corTexto, "corTexto");
  const corAcento = normalizarCor(entrada.corAcento ?? estilo.corAcento, "corAcento");
  const opacidade = Math.max(
    0,
    Math.min(1, entrada.opacidade ?? estilo.opacidade),
  );
  const cenaCor = normalizarCor(entrada.cenaCor ?? CENAS.media, "cenaCor");

  const nome = estilo.caixaAlta ? nomeBruto.toUpperCase() : nomeBruto;
  const cargo = estilo.id === "noticia" ? cargoBruto.toUpperCase() : cargoBruto;

  const escala = altura / 1080;
  const seguraTitulo = area(largura, altura, TITLE_SAFE);
  const seguraAcao = area(largura, altura, ACTION_SAFE);

  // Fonte base e encolhimento para caber na largura segura de título.
  let fonteNome = 54 * escala * estilo.fatorFonte;
  let fonteCargo = 30 * escala * estilo.fatorFonte;
  const padX = 30 * escala;
  const barra = estilo.id === "classico" || estilo.id === "editorial" ? 10 * escala : 0;
  const larguraMaxima = seguraTitulo.largura;
  const larguraNecessaria = () =>
    padX * 2 +
    barra +
    Math.max(
      larguraTexto(nome, fonteNome, estilo.espacamento),
      cargo === "" ? 0 : larguraTexto(cargo, fonteCargo, estilo.espacamento / 2),
    );
  let fator = 1;
  if (larguraNecessaria() > larguraMaxima) {
    fator = Math.max(0.5, larguraMaxima / larguraNecessaria());
    fonteNome *= fator;
    fonteCargo *= fator;
  }

  const larguraCaixa = Math.min(
    larguraMaxima,
    Math.max(340 * escala, larguraNecessaria()),
  );
  const padY = 20 * escala;
  const alturaCaixa =
    padY * 2 + fonteNome * 1.12 + (cargo === "" ? 0 : fonteCargo * 1.45);

  let x: number;
  if (posicao === "centro") x = (largura - larguraCaixa) / 2;
  else if (posicao === "direita") x = largura - seguraTitulo.x - larguraCaixa;
  else x = seguraTitulo.x;
  x += entrada.deslocamentoX ?? 0;
  const y =
    altura - seguraTitulo.y - alturaCaixa + (entrada.deslocamentoY ?? 0);

  const caixa = {
    x: arred(x),
    y: arred(y),
    largura: arred(larguraCaixa),
    altura: arred(alturaCaixa),
  };
  const dentroAreaSegura =
    caixa.x >= seguraTitulo.x - 0.5 &&
    caixa.y >= seguraTitulo.y - 0.5 &&
    caixa.x + caixa.largura <= seguraTitulo.x + seguraTitulo.largura + 0.5 &&
    caixa.y + caixa.altura <= seguraTitulo.y + seguraTitulo.altura + 0.5;

  // Legibilidade: placa misturada com cada cena de referência.
  const opacidadeEfetiva = estilo.placa ? opacidade : 0;
  const contrasteSobre = (cena: string) =>
    arred(contraste(corTexto, misturar(corFundo, cena, opacidadeEfetiva)), 2);
  const contrasteCenas = {
    clara: contrasteSobre(CENAS.clara),
    media: contrasteSobre(CENAS.media),
    escura: contrasteSobre(CENAS.escura),
  };
  const pior = Math.min(contrasteCenas.clara, contrasteCenas.media, contrasteCenas.escura);
  const tempo = tempoLeituraSeg(nomeBruto, cargoBruto);

  const avisos: string[] = [];
  if (!dentroAreaSegura) {
    avisos.push("caixa fora da área segura de título (5%) — pode cortar em TV/overscan");
  }
  if (fator < 0.85) {
    avisos.push(
      `texto longo: fonte encolheu para ${Math.round(fator * 100)}% para caber na área segura`,
    );
  }
  if (nomeBruto.length > 36) avisos.push("nome com mais de 36 caracteres — considere abreviar");
  if (cargoBruto.length > 52) avisos.push("cargo com mais de 52 caracteres — leitura difícil");
  if (pior < 3) {
    avisos.push(
      `contraste fraco na pior cena (${pior.toFixed(2)}:1) — escureça a placa ou troque o texto`,
    );
  } else if (pior < 4.5) {
    avisos.push(
      `contraste ${pior.toFixed(2)}:1 na pior cena — ok p/ texto grande, apertado p/ o cargo`,
    );
  }
  if (estilo.placa && opacidade < 0.65) {
    avisos.push("placa muito transparente: a cena atrás compete com o texto");
  }
  if (!estilo.placa) {
    avisos.push("estilo sem placa: confira o fundo real do plano antes de exportar");
  }
  if (caixa.largura / largura > 0.72) {
    avisos.push("letreiro ocupa mais de 72% da largura do quadro");
  }

  return {
    nome,
    cargo,
    estilo: estilo.id,
    rotuloEstilo: estilo.rotulo,
    posicao,
    quadro: { largura, altura },
    areaSeguraTitulo: seguraTitulo,
    areaSeguraAcao: seguraAcao,
    caixa,
    fonteNome: arred(fonteNome),
    fonteCargo: arred(fonteCargo),
    fatorEncolhimento: arred(fator, 3),
    dentroAreaSegura,
    ocupacaoLarguraPct: arred((caixa.largura / largura) * 100),
    cores: { fundo: corFundo, texto: corTexto, acento: corAcento, opacidade, placa: estilo.placa },
    contrastePlaca: arred(contraste(corTexto, corFundo), 2),
    contrasteCenas,
    contrastePiorCena: pior,
    contrasteCenaAtual: contrasteSobre(cenaCor),
    nota: notaContraste(pior),
    tempoLeituraSeg: tempo,
    frames30fps: Math.round(tempo * 30),
    avisos,
  };
}

// ---------- SVG ----------

const fmt = (v: number) => {
  const s = v.toFixed(1);
  return s.endsWith(".0") ? s.slice(0, -2) : s;
};

/** Conteúdo interno do SVG (sem a tag raiz) — reusado no gráfico. */
export function conteudoSvg(entrada: EntradaLetreiro, analise?: Analise): string {
  const a = analise ?? analisar(entrada);
  const estilo = estiloPorId(a.estilo);
  const { caixa } = a;
  const escala = a.quadro.altura / 1080;
  const padX = 30 * escala;
  const padY = 20 * escala;
  const barra = estilo.id === "classico" || estilo.id === "editorial" ? 10 * escala : 0;
  const centrado = a.posicao === "centro";
  const textoX = centrado
    ? caixa.x + caixa.largura / 2
    : a.posicao === "direita" && estilo.id !== "noticia"
      ? caixa.x + caixa.largura - padX
      : caixa.x + padX + barra;
  const ancora = centrado ? "middle" : a.posicao === "direita" && estilo.id !== "noticia" ? "end" : "start";
  const baseNome = caixa.y + padY + a.fonteNome * 0.92;
  const baseCargo = baseNome + a.fonteCargo * 1.45;
  const sombra = estilo.placa
    ? ""
    : ` style="paint-order:stroke" stroke="rgba(0,0,0,0.55)" stroke-width="${fmt(4 * escala)}" stroke-linejoin="round"`;

  const partes: string[] = [];
  if (entrada.guias) {
    const t = a.areaSeguraTitulo;
    const ac = a.areaSeguraAcao;
    partes.push(
      `<rect x="${fmt(ac.x)}" y="${fmt(ac.y)}" width="${fmt(ac.largura)}" height="${fmt(ac.altura)}" fill="none" stroke="#22d3ee" stroke-width="${fmt(2 * escala)}" stroke-dasharray="${fmt(14 * escala)} ${fmt(10 * escala)}" opacity="0.8"/>`,
      `<rect x="${fmt(t.x)}" y="${fmt(t.y)}" width="${fmt(t.largura)}" height="${fmt(t.altura)}" fill="none" stroke="#e8a33d" stroke-width="${fmt(2 * escala)}" stroke-dasharray="${fmt(14 * escala)} ${fmt(10 * escala)}" opacity="0.9"/>`,
      `<text x="${fmt(t.x + 8 * escala)}" y="${fmt(t.y + 30 * escala)}" font-family="monospace" font-size="${fmt(24 * escala)}" fill="#e8a33d">title safe 5%</text>`,
    );
  }

  if (estilo.id === "noticia") {
    const alturaFaixaNome = padY + a.fonteNome * 1.12;
    partes.push(
      `<rect x="${fmt(caixa.x)}" y="${fmt(caixa.y)}" width="${fmt(caixa.largura)}" height="${fmt(alturaFaixaNome)}" fill="${a.cores.acento}"/>`,
    );
    if (a.cargo !== "") {
      partes.push(
        `<rect x="${fmt(caixa.x)}" y="${fmt(caixa.y + alturaFaixaNome)}" width="${fmt(caixa.largura)}" height="${fmt(caixa.altura - alturaFaixaNome)}" fill="${a.cores.fundo}" fill-opacity="${a.cores.opacidade}"/>`,
      );
    }
  } else if (estilo.placa) {
    const borda =
      estilo.id === "neon"
        ? ` stroke="${a.cores.acento}" stroke-width="${fmt(3 * escala)}"`
        : "";
    partes.push(
      `<rect x="${fmt(caixa.x)}" y="${fmt(caixa.y)}" width="${fmt(caixa.largura)}" height="${fmt(caixa.altura)}" rx="${fmt(estilo.raio * escala)}" fill="${a.cores.fundo}" fill-opacity="${a.cores.opacidade}"${borda}/>`,
    );
    if (barra > 0) {
      partes.push(
        `<rect x="${fmt(caixa.x)}" y="${fmt(caixa.y)}" width="${fmt(barra)}" height="${fmt(caixa.altura)}" fill="${a.cores.acento}"/>`,
      );
    }
    if (estilo.id === "editorial") {
      partes.push(
        `<line x1="${fmt(textoX)}" y1="${fmt(baseNome + 10 * escala)}" x2="${fmt(textoX + 72 * escala)}" y2="${fmt(baseNome + 10 * escala)}" stroke="${a.cores.acento}" stroke-width="${fmt(3 * escala)}"/>`,
      );
    }
  } else if (estilo.id === "minimalista") {
    const yLinha = caixa.y + padY * 0.4;
    const x1 = ancora === "end" ? textoX - 84 * escala : textoX;
    partes.push(
      `<line x1="${fmt(x1)}" y1="${fmt(yLinha)}" x2="${fmt(x1 + 84 * escala)}" y2="${fmt(yLinha)}" stroke="${a.cores.acento}" stroke-width="${fmt(5 * escala)}"/>`,
    );
  } else if (estilo.id === "cinema") {
    const meio = caixa.x + caixa.largura / 2;
    const meiaLinha = Math.min(caixa.largura / 2, 260 * escala);
    partes.push(
      `<line x1="${fmt(meio - meiaLinha)}" y1="${fmt(caixa.y + 6 * escala)}" x2="${fmt(meio + meiaLinha)}" y2="${fmt(caixa.y + 6 * escala)}" stroke="${a.cores.acento}" stroke-width="${fmt(2 * escala)}"/>`,
      `<line x1="${fmt(meio - meiaLinha)}" y1="${fmt(caixa.y + caixa.altura - 6 * escala)}" x2="${fmt(meio + meiaLinha)}" y2="${fmt(caixa.y + caixa.altura - 6 * escala)}" stroke="${a.cores.acento}" stroke-width="${fmt(2 * escala)}"/>`,
    );
  }

  partes.push(
    `<text x="${fmt(textoX)}" y="${fmt(baseNome)}" text-anchor="${ancora}" font-family="${estilo.fonte}" font-size="${fmt(a.fonteNome)}" font-weight="${estilo.pesoNome}" letter-spacing="${fmt(estilo.espacamento * a.fonteNome)}" fill="${a.cores.texto}"${sombra}>${escaparXml(a.nome)}</text>`,
  );
  if (a.cargo !== "") {
    const corCargo =
      estilo.id === "noticia" || estilo.id === "editorial"
        ? a.cores.texto
        : a.cores.acento === a.cores.texto
          ? a.cores.texto
          : misturar(a.cores.texto, a.cores.fundo, 0.82);
    partes.push(
      `<text x="${fmt(textoX)}" y="${fmt(baseCargo)}" text-anchor="${ancora}" font-family="${estilo.fonteCargo}" font-size="${fmt(a.fonteCargo)}" font-weight="500" letter-spacing="${fmt((estilo.espacamento / 2) * a.fonteCargo)}" fill="${corCargo}"${sombra}>${escaparXml(a.cargo)}</text>`,
    );
  }
  return partes.join("\n  ");
}

/** SVG completo do quadro (fundo transparente, pronto p/ sobrepor). */
export function gerarSvg(entrada: EntradaLetreiro): string {
  const a = analisar(entrada);
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${a.quadro.largura}" height="${a.quadro.altura}" viewBox="0 0 ${a.quadro.largura} ${a.quadro.altura}">`,
    `  <!-- ARA 845 Letreiros de Vídeo · ${escaparXml(a.nome)} · estilo ${a.estilo} · contraste pior cena ${a.contrastePiorCena.toFixed(2)}:1 -->`,
    `  ${conteudoSvg(entrada, a)}`,
    `</svg>`,
    ``,
  ].join("\n");
}

// ---------- pacote (vários letreiros) ----------

export interface Pacote {
  titulo: string;
  resolucao: string;
  letreiros: EntradaLetreiro[];
}

export function pacoteDeJson(dados: unknown): Pacote {
  if (typeof dados !== "object" || dados === null) {
    throw new Error("JSON do pacote precisa ser um objeto");
  }
  const bruto = dados as Record<string, unknown>;
  // Aceita um letreiro solto {nome, cargo, ...} como pacote de um.
  const lista = Array.isArray(bruto.letreiros)
    ? bruto.letreiros
    : typeof bruto.nome === "string"
      ? [bruto]
      : null;
  if (!lista || lista.length === 0) {
    throw new Error("pacote sem letreiros: informe {letreiros:[{nome,...}]} ou {nome,...}");
  }
  const resolucao = typeof bruto.resolucao === "string" ? bruto.resolucao : "1080p";
  const preset = RESOLUCOES[resolucao];
  if (!preset) {
    throw new Error(
      `resolução desconhecida: ${resolucao} — use ${Object.keys(RESOLUCOES).join(", ")}`,
    );
  }
  const letreiros = lista.map((item, i) => {
    if (typeof item !== "object" || item === null) {
      throw new Error(`letreiro ${i + 1} não é um objeto`);
    }
    const l = item as Record<string, unknown>;
    if (typeof l.nome !== "string" || l.nome.trim() === "") {
      throw new Error(`letreiro ${i + 1} sem nome`);
    }
    return {
      nome: l.nome,
      cargo: typeof l.cargo === "string" ? l.cargo : undefined,
      estilo: typeof l.estilo === "string" ? (l.estilo as EstiloId) : undefined,
      posicao: typeof l.posicao === "string" ? (l.posicao as Posicao) : undefined,
      largura: typeof l.largura === "number" ? l.largura : preset.largura,
      altura: typeof l.altura === "number" ? l.altura : preset.altura,
      corFundo: typeof l.corFundo === "string" ? l.corFundo : undefined,
      corTexto: typeof l.corTexto === "string" ? l.corTexto : undefined,
      corAcento: typeof l.corAcento === "string" ? l.corAcento : undefined,
      opacidade: typeof l.opacidade === "number" ? l.opacidade : undefined,
      cenaCor: typeof l.cenaCor === "string" ? l.cenaCor : undefined,
      deslocamentoX: typeof l.deslocamentoX === "number" ? l.deslocamentoX : undefined,
      deslocamentoY: typeof l.deslocamentoY === "number" ? l.deslocamentoY : undefined,
      guias: l.guias === true,
    } satisfies EntradaLetreiro;
  });
  // Valida estilos/cores já na leitura (erro cedo, mensagem clara).
  for (const l of letreiros) analisar(l);
  return {
    titulo: typeof bruto.titulo === "string" ? bruto.titulo : "Letreiros sem título",
    resolucao,
    letreiros,
  };
}

export function relatorioPacote(pacote: Pacote): string {
  const preset = RESOLUCOES[pacote.resolucao];
  const linhas: string[] = [
    `Pacote "${pacote.titulo}" — ${pacote.letreiros.length} letreiro(s), ${preset.rotulo}`,
    "",
  ];
  let tempoTotal = 0;
  pacote.letreiros.forEach((l, i) => {
    const a = analisar(l);
    tempoTotal += a.tempoLeituraSeg;
    linhas.push(
      `[${i + 1}] ${a.nome}${a.cargo ? ` — ${a.cargo}` : ""}`,
      `    estilo ${a.estilo} (${a.rotuloEstilo}) · ${a.posicao} · caixa ${a.caixa.largura}×${a.caixa.altura}px em (${a.caixa.x}, ${a.caixa.y}) · ${a.ocupacaoLarguraPct}% da largura`,
      `    área segura de título: ${a.dentroAreaSegura ? "dentro ✓" : "FORA ✗"} · fonte ${a.fonteNome}px/${a.fonteCargo}px`,
      `    contraste texto×placa ${a.contrastePlaca.toFixed(2)}:1 · pior cena ${a.contrastePiorCena.toFixed(2)}:1 (${a.nota}) · cena atual ${a.contrasteCenaAtual.toFixed(2)}:1`,
      `    tempo mínimo na tela: ${a.tempoLeituraSeg.toFixed(1)}s (${a.frames30fps} frames a 30fps) · arquivo: ${String(i + 1).padStart(2, "0")}-${slug(a.nome)}.svg`,
    );
    for (const aviso of a.avisos) linhas.push(`    ⚠ ${aviso}`);
  });
  linhas.push("", `tempo de leitura somado: ${tempoTotal.toFixed(1)}s`);
  return linhas.join("\n") + "\n";
}

export function catalogoEstilos(): string {
  const linhas = ["Estilos de letreiro do ARA 845:", ""];
  for (const e of ESTILOS) {
    linhas.push(
      `  ${e.id.padEnd(12)} ${e.rotulo} — ${e.descricao}`,
      `  ${"".padEnd(12)} fundo ${e.corFundo} · texto ${e.corTexto} · acento ${e.corAcento} · opacidade ${e.opacidade}`,
    );
  }
  linhas.push(
    "",
    "Resoluções: " +
      Object.entries(RESOLUCOES)
        .map(([id, r]) => `${id} (${r.rotulo})`)
        .join(" · "),
  );
  return linhas.join("\n") + "\n";
}
