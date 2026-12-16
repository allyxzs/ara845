# ARA 845 · Letreiros de Vídeo

![Demonstração do ARA 845: o letreiro de Marina Duarte entra deslizando no monitor da ilha de edição](assets/demo.gif)

<img src="assets/logo.svg" width="96" align="left" alt="Logo do ARA 845: monitor com letreiro sobre a margem do rio">

**O nome entra, a cena continua.** Geradora de caracteres local para
lower thirds (terços inferiores): você digita nome e cargo, escolhe um
dos seis estilos e recebe um **SVG vetorial com fundo transparente** no
tamanho do quadro, pronto para sobrepor no editor — já conferido contra
as **áreas seguras de broadcast**, o **contraste sobre a cena do vídeo**
e o **tempo mínimo de leitura** na tela.

100% local e privado: TypeScript no Node 22+ (type stripping nativo),
zero dependências, servidor só em `127.0.0.1:8450`, sem CDN, sem
telemetria. Nenhum nome digitado sai da sua máquina.

<br clear="left">

## O que ele faz

- **Seis estilos de letreiro**, cada um com placa, fonte e acento próprios:
  - `classico` — placa escura arredondada com barra de acento (entrevista);
  - `minimalista` — sem placa, texto com sombra e filete sobre o vídeo;
  - `noticia` — faixa dupla de telejornal, nome em caixa alta;
  - `cinema` — crédito centrado, serifado e espaçado, entre filetes;
  - `neon` — placa translúcida com borda luminosa (lives e games);
  - `editorial` — cartão de papel claro com serifada (documentário).
- **Áreas seguras de broadcast**: action safe 3,5% e title safe 5%. A caixa
  do letreiro nasce dentro do title safe; deslocamento manual que sai da
  área gera aviso (risco de corte em TV/overscan).
- **Fonte que encolhe para caber**: a largura do texto é estimada por
  classe de caractere; nome/cargo longos reduzem a fonte até caber na
  largura segura, com aviso do fator aplicado.
- **Legibilidade sobre vídeo de verdade**: a placa (com a opacidade
  escolhida) é misturada por composição alfa com três cenas de referência
  — clara, média e escura — e o contraste WCAG do texto é medido em cada
  uma. Estilo sem placa sobre céu claro, por exemplo, reprova na hora.
- **Tempo mínimo na tela**: base de entrada + leitura a ~15 caracteres/s,
  com piso de 2,5s e conversão para frames a 30fps.
- **Quadros**: 1080p, 720p, 4K, vertical 1080×1920 e quadrado 1080×1080
  (ou largura/altura livres no JSON).
- **Pacotes**: um JSON com vários letreiros gera relatório completo e,
  com `--svg`, um arquivo SVG por pessoa (`01-marina-duarte.svg`, …).

## A ilha de edição

![Print da ilha de edição: monitor de programa com o letreiro, ampliação do título e geradora de caracteres](assets/print.png)

```sh
./bin/ara845 serve          # http://127.0.0.1:8450/
```

Monitor de programa grande com a cena, **ampliação do letreiro** logo
abaixo para conferir a leitura de perto, rack da geradora de caracteres
(nome, cargo, estilo, posição, quadro, cena de teste, opacidade e cores),
guias de área segura ligáveis, métricas ao vivo (contraste, tempo, caixa)
e botão para baixar o `letreiro.svg`.

## Folha de estilos

![Folha com os seis estilos e a barra de contraste na pior cena](assets/grafico.svg)

Gerada pelo próprio código (`./bin/ara845 grafico`), byte a byte
determinística — o `make check` faz o diff. Repare: minimalista e cinema
(sem placa) têm contraste fraco na pior cena clara; é o aviso funcionando,
não um defeito — sobre fundo escuro eles passam folgados, e o relatório
mostra os três cenários.

## Exemplo conferido (demo)

`./bin/ara845 demo` — documentário fictício "Rio de papel", dados fixos:

```text
Pacote "Rio de papel — documentário" — 4 letreiro(s), 1920×1080 (16:9)

[1] Marina Duarte — pescadora artesanal · foz do rio
    estilo classico (Clássico) · esquerda · caixa 575.4×144px em (96, 882) · 30% da largura
    área segura de título: dentro ✓ · fonte 54px/30px
    contraste texto×placa 15.91:1 · pior cena 13.22:1 (excelente) · cena atual 14.59:1
    tempo mínimo na tela: 4.0s (120 frames a 30fps) · arquivo: 01-marina-duarte.svg
[2] Seu Orlando — barqueiro há 47 anos
    estilo editorial (Editorial) · esquerda · caixa 405.8×144px em (96, 882) · 21.1% da largura
    ...
[3] Lia Prado — bióloga · projeto Margens Vivas
    estilo minimalista (Minimalista) · esquerda · caixa 540.7×139.8px em (96, 886.2) · 28.2% da largura
    contraste texto×placa 17.79:1 · pior cena 1.35:1 (fraca) · cena atual 3.89:1
    ⚠ contraste fraco na pior cena (1.35:1) — escureça a placa ou troque o texto
    ⚠ estilo sem placa: confira o fundo real do plano antes de exportar
[4] CAPÍTULO 3 — a cheia de 1983
    estilo cinema (Cinema) · centro · caixa 603.4×156.5px em (658.3, 869.5) · 31.4% da largura
    ...

tempo de leitura somado: 13.5s
```

## Como rodar

Pré-requisito: Node 22.18+ (type stripping nativo). Sem `npm install`,
sem build.

```sh
./bin/ara845 demo                                   # demonstração
./bin/ara845 serve                                  # ilha em 127.0.0.1:8450
./bin/ara845 estilos                                # catálogo de estilos
./bin/ara845 letreiro exemplo/letreiros-demo.json   # relatório do pacote
./bin/ara845 letreiro exemplo/letreiros-demo.json --svg          # SVGs em ./letreiros/
./bin/ara845 letreiro meu-pacote.json --svg titulos/             # SVGs na pasta
./bin/ara845 grafico assets/grafico.svg             # folha de estilos
./bin/ara845 --version
```

### Formato do pacote

```json
{
  "titulo": "Rio de papel — documentário",
  "resolucao": "1080p",
  "letreiros": [
    { "nome": "Marina Duarte", "cargo": "pescadora artesanal · foz do rio", "estilo": "classico" },
    { "nome": "Lia Prado", "cargo": "bióloga", "estilo": "minimalista", "posicao": "direita" }
  ]
}
```

Campos por letreiro: `nome` (obrigatório), `cargo`, `estilo`, `posicao`
(`esquerda`/`centro`/`direita`), `corFundo`, `corTexto`, `corAcento`
(`#rrggbb`), `opacidade` (0–1), `cenaCor`, `largura`, `altura`,
`deslocamentoX/Y` e `guias` (desenha as áreas seguras no SVG).

## API local

| Rota | O que devolve |
|---|---|
| `GET /` | a ilha de edição |
| `GET /api/health` | `{"ok":true,"agente":"ara845","porta":8450,...}` |
| `GET /api/demo` | pacote da demo + análises + relatório |
| `GET /api/estilos` | catálogo dos seis estilos |
| `POST /api/letreiro` | `{nome, cargo, estilo, ...}` → `{analise, svg}`; ou pacote `{letreiros:[...]}` → `{analises, svgs, relatorio}` |

## Testes

```sh
make check    # testes + gráfico determinístico (diff) + demo + exemplo
make test     # só os testes (node --test tests/*.test.ts)
```

22 testes cobrindo contraste WCAG, mistura alfa, áreas seguras,
encolhimento de fonte, tempo de leitura, os seis estilos, SVG
determinístico com escape de XML, demo/gráfico e o servidor
(health/demo/POST/página).

## Privacidade

Tudo roda na sua máquina: o servidor escuta só em `127.0.0.1`, não há
chamada externa, fonte remota, analytics ou log de acesso. Os nomes dos
seus entrevistados nunca saem daqui.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).

---

Família ARA 8xx · Criação & Mídia. Agente local e privado, como todos os ARA.
