// pagina.ts — ilha de edição do ARA 845 (geradora de caracteres / CG).
// Monitor de programa GRANDE com o letreiro sobre a cena, faixa de
// ampliação do letreiro logo abaixo (o foco é o título, não a timeline),
// rack de controles à direita e timeline fina no rodapé. Sem CDN,
// sem fonte externa: tudo inline, servido só em 127.0.0.1.

import { PACOTE_DEMO } from "./demo.ts";
import { ESTILOS, gerarSvg } from "./letreiro.ts";

export function paginaHtml(): string {
  const svgInicial = gerarSvg(PACOTE_DEMO.letreiros[0]);
  const botoesEstilo = ESTILOS.map(
    (e) =>
      `<button type="button" class="estilo" data-estilo="${e.id}" title="${e.descricao}"><span class="amostra" style="background:${e.corFundo};color:${e.corTexto};border-left:6px solid ${e.corAcento}">Aa</span>${e.rotulo}</button>`,
  ).join("\n          ");
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 845 · Letreiros de Vídeo — ilha de edição</title>
<style>
  :root{--fundo:#101318;--painel:#1a1f28;--painel2:#222936;--linha:#333c4d;
    --texto:#f0ead9;--fraco:#9aa3b2;--ambar:#e8a33d;--verde:#7da05c;--vermelho:#c65d4e;--ciano:#22d3ee}
  *{box-sizing:border-box}
  body{margin:0;background:var(--fundo);color:var(--texto);
    font-family:"Segoe UI","Helvetica Neue",Arial,sans-serif}
  header{display:flex;align-items:baseline;gap:16px;padding:14px 22px 10px;
    border-bottom:3px solid var(--ambar);background:linear-gradient(180deg,#1c222e,#141922)}
  header h1{margin:0;font-size:24px;letter-spacing:.02em}
  header h1 .num{color:var(--ambar)}
  header .slogan{color:var(--fraco);font-style:italic}
  header .tc{margin-left:auto;font-family:ui-monospace,Menlo,Consolas,monospace;
    background:#000;color:#ffb84d;padding:6px 12px;border-radius:4px;border:1px solid var(--linha);
    font-size:18px;letter-spacing:.12em}
  .rec{color:var(--vermelho);animation:pulsa 1.6s infinite}
  @keyframes pulsa{50%{opacity:.25}}
  main{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:18px;padding:18px 22px}
  @media(max-width:900px){main{grid-template-columns:1fr}}
  .monitor-moldura{background:#05070a;border:1px solid var(--linha);border-radius:14px;
    padding:14px 14px 10px;box-shadow:0 18px 40px rgba(0,0,0,.55)}
  .monitor-topo{display:flex;justify-content:space-between;color:var(--fraco);
    font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;padding:0 2px 8px}
  .monitor{position:relative;aspect-ratio:16/9;border-radius:8px;overflow:hidden;
    background:linear-gradient(180deg,#7fa3b8 0%,#a8bfc4 46%,#5b7a72 62%,#33524b 100%)}
  .monitor.cena-escura{background:linear-gradient(180deg,#232a38 0%,#2e3a44 48%,#1d2b2a 64%,#101a18 100%)}
  .monitor.cena-clara{background:linear-gradient(180deg,#e8eef2 0%,#d9dee3 48%,#b9c4bd 64%,#8fa398 100%)}
  .monitor .sol{position:absolute;right:13%;top:13%;width:74px;height:74px;border-radius:50%;
    background:#f2d492;box-shadow:0 0 60px 22px rgba(242,212,146,.55)}
  .monitor .margem{position:absolute;left:0;right:0;bottom:0;height:38%;
    background:radial-gradient(120% 150% at 18% 0%,#47665c 0 42%,transparent 43%),
               radial-gradient(120% 160% at 88% 0%,#3c5a52 0 46%,transparent 47%),
               linear-gradient(180deg,#42635a,#243d37)}
  .monitor .barco{position:absolute;left:58%;bottom:31%;width:120px;height:14px;
    background:#2a1f16;border-radius:0 0 60px 60px}
  .monitor .barco::after{content:"";position:absolute;left:52px;bottom:12px;width:5px;height:52px;background:#2a1f16}
  .monitor .vela{position:absolute;left:calc(58% + 60px);bottom:calc(31% + 16px);
    border-left:34px solid rgba(245,242,234,.92);border-top:20px solid transparent;border-bottom:26px solid transparent}
  #sobreposicao{position:absolute;inset:0}
  #sobreposicao svg{width:100%;height:100%;display:block}
  .guia{position:absolute;border:2px dashed var(--ambar);inset:5%;pointer-events:none;display:none}
  .guia.acao{border-color:var(--ciano);inset:3.5%}
  .guia span{position:absolute;top:4px;left:8px;font-family:ui-monospace,monospace;
    font-size:11px;color:var(--ambar);background:rgba(0,0,0,.55);padding:1px 6px;border-radius:3px}
  .guia.acao span{color:var(--ciano)}
  body.com-guias .guia{display:block}
  .ampliacao{margin-top:14px;background:#05070a;border:1px solid var(--linha);
    border-radius:12px;padding:10px 14px 12px}
  .ampliacao h2{margin:0 0 8px;font-size:12px;letter-spacing:.22em;color:var(--ambar);
    font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:600}
  .lupa{position:relative;height:118px;overflow:hidden;border-radius:8px;
    background:linear-gradient(180deg,#5b7a72,#33524b)}
  .lupa .conteudo{position:absolute;left:0;bottom:0;width:175%;aspect-ratio:16/9;
    transform:translateY(4%)}
  .lupa .conteudo svg{width:100%;height:100%;display:block}
  .metricas{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
  .metrica{background:var(--painel);border:1px solid var(--linha);border-radius:10px;
    padding:9px 14px;min-width:138px}
  .metrica b{display:block;font-size:20px}
  .metrica span{color:var(--fraco);font-size:12px;text-transform:uppercase;letter-spacing:.08em}
  .metrica.ok b{color:var(--verde)} .metrica.alerta b{color:var(--ambar)} .metrica.ruim b{color:var(--vermelho)}
  #avisos{margin:12px 0 0;padding:0;list-style:none}
  #avisos li{background:#2a2113;border:1px solid #6b5322;color:#f2d492;
    border-radius:8px;padding:8px 12px;margin-top:7px;font-size:14px}
  .rack{background:var(--painel);border:1px solid var(--linha);border-radius:14px;
    padding:16px 18px;align-self:start}
  .rack h2{margin:2px 0 12px;font-size:13px;letter-spacing:.22em;color:var(--ambar);
    font-family:ui-monospace,Menlo,Consolas,monospace}
  .rack label{display:block;font-size:13px;color:var(--fraco);margin:13px 0 5px;
    text-transform:uppercase;letter-spacing:.07em}
  .rack input[type=text],.rack select{width:100%;background:var(--painel2);color:var(--texto);
    border:1px solid var(--linha);border-radius:8px;padding:9px 11px;font-size:16px}
  .rack input[type=range]{width:100%;accent-color:var(--ambar)}
  .rack input[type=color]{width:52px;height:34px;border:1px solid var(--linha);
    border-radius:8px;background:var(--painel2);padding:2px;vertical-align:middle}
  .estilos{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .estilo{display:flex;align-items:center;gap:8px;background:var(--painel2);color:var(--texto);
    border:1px solid var(--linha);border-radius:9px;padding:7px 9px;cursor:pointer;font-size:14px;text-align:left}
  .estilo .amostra{padding:2px 7px;border-radius:3px;font-weight:700;font-size:13px}
  .estilo.ativo{border-color:var(--ambar);outline:2px solid rgba(232,163,61,.35)}
  .linha-cores{display:flex;gap:14px;align-items:center}
  .linha-cores div{text-align:center;font-size:12px;color:var(--fraco)}
  .interruptores{display:flex;gap:16px;margin-top:14px;font-size:14px}
  .interruptores label{margin:0;text-transform:none;letter-spacing:0;color:var(--texto);
    display:flex;gap:7px;align-items:center;cursor:pointer}
  .baixar{width:100%;margin-top:18px;background:var(--ambar);color:#1c1405;border:0;
    border-radius:10px;padding:13px;font-size:16px;font-weight:700;cursor:pointer}
  .baixar:hover{filter:brightness(1.08)}
  .nota{color:var(--fraco);font-size:12.5px;line-height:1.5;margin-top:12px}
  .timeline{margin:0 22px 22px;background:var(--painel);border:1px solid var(--linha);
    border-radius:12px;padding:12px 16px 14px;position:relative;overflow:hidden}
  .timeline h2{margin:0 0 9px;font-size:12px;letter-spacing:.22em;color:var(--fraco);
    font-family:ui-monospace,Menlo,Consolas,monospace}
  .trilha{display:flex;gap:4px;height:34px}
  .clipe{border-radius:6px;padding:7px 10px;font-size:12.5px;white-space:nowrap;overflow:hidden;
    font-family:ui-monospace,Menlo,Consolas,monospace}
  .clipe.video{background:#2e4a5a;flex:3}
  .clipe.titulo{background:var(--ambar);color:#1c1405;font-weight:700;flex:1.4}
  .clipe.broll{background:#3d5a44;flex:2.2}
  .playhead{position:absolute;top:34px;bottom:8px;width:2px;background:var(--vermelho);
    animation:toca 14s linear infinite alternate}
  @keyframes toca{from{left:16px}to{left:calc(100% - 18px)}}
  footer{padding:0 22px 26px;color:var(--fraco);font-size:13px}
  code{color:var(--ambar)}
</style>
</head>
<body>
<header>
  <h1><span class="num">ARA 845</span> · Letreiros de Vídeo</h1>
  <span class="slogan">o nome entra, a cena continua.</span>
  <span class="tc"><span class="rec">●</span> <span id="timecode">00:00:07:12</span></span>
</header>
<main>
  <section>
    <div class="monitor-moldura">
      <div class="monitor-topo"><span>MONITOR DE PROGRAMA · CG-1</span><span id="resolucao">1920×1080 · title safe 5%</span></div>
      <div class="monitor" id="monitor">
        <div class="sol"></div><div class="margem"></div>
        <div class="barco"></div><div class="vela"></div>
        <div id="sobreposicao">${svgInicial}</div>
        <div class="guia acao"><span>action safe 3,5%</span></div>
        <div class="guia"><span>title safe 5%</span></div>
      </div>
    </div>
    <div class="ampliacao">
      <h2>AMPLIAÇÃO DO LETREIRO ×1,75 — confira a leitura de perto</h2>
      <div class="lupa"><div class="conteudo" id="lupa">${svgInicial}</div></div>
    </div>
    <div class="metricas">
      <div class="metrica" id="m-contraste"><b>—</b><span>contraste pior cena</span></div>
      <div class="metrica" id="m-nota"><b>—</b><span>legibilidade</span></div>
      <div class="metrica" id="m-tempo"><b>—</b><span>tempo na tela</span></div>
      <div class="metrica" id="m-caixa"><b>—</b><span>caixa do letreiro</span></div>
      <div class="metrica" id="m-segura"><b>—</b><span>área segura</span></div>
    </div>
    <ul id="avisos"></ul>
  </section>
  <aside class="rack">
    <h2>GERADORA DE CARACTERES</h2>
    <label for="nome">Nome</label>
    <input type="text" id="nome" value="Marina Duarte" maxlength="60">
    <label for="cargo">Cargo / linha 2</label>
    <input type="text" id="cargo" value="pescadora artesanal · foz do rio" maxlength="80">
    <label>Estilo</label>
    <div class="estilos">
          ${botoesEstilo}
    </div>
    <label for="posicao">Posição</label>
    <select id="posicao">
      <option value="esquerda" selected>esquerda (padrão entrevista)</option>
      <option value="centro">centro</option>
      <option value="direita">direita</option>
    </select>
    <label for="resolucao-sel">Quadro</label>
    <select id="resolucao-sel">
      <option value="1920x1080" selected>1920×1080 · 16:9</option>
      <option value="1280x720">1280×720 · 16:9</option>
      <option value="3840x2160">3840×2160 · 4K</option>
      <option value="1080x1920">1080×1920 · vertical</option>
      <option value="1080x1080">1080×1080 · quadrado</option>
    </select>
    <label for="cena">Cena atrás (teste de legibilidade)</label>
    <select id="cena">
      <option value="media" selected>média — margem do rio</option>
      <option value="clara">clara — céu estourado</option>
      <option value="escura">escura — entardecer</option>
    </select>
    <label for="opacidade">Opacidade da placa · <span id="opacidade-valor">92%</span></label>
    <input type="range" id="opacidade" min="0" max="100" value="92">
    <label>Cores</label>
    <div class="linha-cores">
      <div><input type="color" id="cor-fundo" value="#14181f"><br>placa</div>
      <div><input type="color" id="cor-texto" value="#f5f2ea"><br>texto</div>
      <div><input type="color" id="cor-acento" value="#e8a33d"><br>acento</div>
    </div>
    <div class="interruptores">
      <label><input type="checkbox" id="guias"> áreas seguras</label>
      <label><input type="checkbox" id="cores-do-estilo" checked> cores do estilo</label>
    </div>
    <button type="button" class="baixar" id="baixar">Baixar letreiro.svg</button>
    <p class="nota">O SVG sai com fundo transparente, no tamanho do quadro,
    pronto para sobrepor no editor. Tudo é calculado nesta máquina
    (127.0.0.1:8450) — nenhum nome digitado sai daqui.</p>
  </aside>
</main>
<section class="timeline">
  <h2>TIMELINE · V2 TÍTULOS / V1 ENTREVISTA</h2>
  <div class="trilha">
    <div class="clipe video">entrevista_marina.mp4</div>
    <div class="clipe titulo" id="clipe-titulo">LETREIRO · Marina Duarte</div>
    <div class="clipe broll">b-roll_margem.mp4</div>
  </div>
  <div class="playhead"></div>
</section>
<footer>ARA 845 · família 8xx Criação &amp; Mídia · API local em <code>/api/health</code>,
<code>/api/demo</code> e <code>POST /api/letreiro</code> · CLI: <code>./bin/ara845 demo</code></footer>
<script>
  const $ = (id) => document.getElementById(id);
  let estilo = "classico";
  let svgAtual = "";
  let temporizador = null;
  const coresCena = { clara: "#d9dee3", media: "#7a828c", escura: "#20242a" };

  function entrada() {
    const [largura, altura] = $("resolucao-sel").value.split("x").map(Number);
    const dados = {
      nome: $("nome").value || "Sem nome",
      cargo: $("cargo").value,
      estilo,
      posicao: $("posicao").value,
      largura, altura,
      opacidade: Number($("opacidade").value) / 100,
      cenaCor: coresCena[$("cena").value],
    };
    if (!$("cores-do-estilo").checked) {
      dados.corFundo = $("cor-fundo").value;
      dados.corTexto = $("cor-texto").value;
      dados.corAcento = $("cor-acento").value;
    }
    return dados;
  }

  async function atualizar() {
    try {
      const resposta = await fetch("/api/letreiro", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(entrada()),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || "erro");
      svgAtual = dados.svg;
      $("sobreposicao").innerHTML = svgAtual;
      $("lupa").innerHTML = svgAtual;
      const a = dados.analise;
      $("resolucao").textContent = a.quadro.largura + "×" + a.quadro.altura + " · title safe 5%";
      $("clipe-titulo").textContent = "LETREIRO · " + a.nome;
      const mc = $("m-contraste");
      mc.querySelector("b").textContent = a.contrastePiorCena.toFixed(2).replace(".", ",") + ":1";
      mc.className = "metrica " + (a.contrastePiorCena >= 4.5 ? "ok" : a.contrastePiorCena >= 3 ? "alerta" : "ruim");
      $("m-nota").querySelector("b").textContent = a.nota;
      $("m-tempo").querySelector("b").textContent = a.tempoLeituraSeg.toFixed(1).replace(".", ",") + "s";
      $("m-caixa").querySelector("b").textContent = Math.round(a.caixa.largura) + "×" + Math.round(a.caixa.altura);
      const ms = $("m-segura");
      ms.querySelector("b").textContent = a.dentroAreaSegura ? "dentro ✓" : "FORA ✗";
      ms.className = "metrica " + (a.dentroAreaSegura ? "ok" : "ruim");
      $("avisos").innerHTML = a.avisos.map((t) => "<li>⚠ " + t + "</li>").join("");
    } catch (erro) {
      $("avisos").innerHTML = "<li>⚠ " + erro.message + "</li>";
    }
  }
  function agendar() { clearTimeout(temporizador); temporizador = setTimeout(atualizar, 160); }

  document.querySelectorAll(".estilo").forEach((botao) => {
    if (botao.dataset.estilo === estilo) botao.classList.add("ativo");
    botao.addEventListener("click", () => {
      estilo = botao.dataset.estilo;
      document.querySelectorAll(".estilo").forEach((b) => b.classList.toggle("ativo", b === botao));
      if (estilo === "cinema") $("posicao").value = "centro";
      agendar();
    });
  });
  for (const id of ["nome","cargo","posicao","resolucao-sel","cena","cor-fundo","cor-texto","cor-acento","cores-do-estilo"]) {
    $(id).addEventListener("input", agendar);
    $(id).addEventListener("change", agendar);
  }
  $("opacidade").addEventListener("input", () => {
    $("opacidade-valor").textContent = $("opacidade").value + "%";
    agendar();
  });
  $("cena").addEventListener("change", () => {
    $("monitor").className = "monitor" + ($("cena").value === "media" ? "" : " cena-" + $("cena").value);
  });
  $("guias").addEventListener("change", () => {
    document.body.classList.toggle("com-guias", $("guias").checked);
  });
  $("baixar").addEventListener("click", () => {
    const blob = new Blob([svgAtual], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "letreiro.svg";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  // timecode correndo a 30fps a partir de 00:00:07:12
  let frames = 7 * 30 + 12;
  setInterval(() => {
    frames += 1;
    const f = frames % 30, s = Math.floor(frames / 30) % 60, m = Math.floor(frames / 1800) % 60;
    const p = (n) => String(n).padStart(2, "0");
    $("timecode").textContent = "00:" + p(m) + ":" + p(s) + ":" + p(f);
  }, 1000 / 30);
  atualizar();
</script>
</body>
</html>
`;
}
