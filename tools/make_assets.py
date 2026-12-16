#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (960x540) a partir da saída
REAL de `./bin/ara845 demo` — nome, cargo, contraste e tempo desenhados
são os que o programa imprime, parseados na hora. A cena é a ilha de
edição: monitor de programa com o letreiro sobre a margem do rio,
ampliação do letreiro e rack da geradora de caracteres. No GIF o
letreiro entra deslizando, como numa entrevista."""
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
L, A = 960, 540
FD = "/usr/share/fonts/truetype/dejavu/"


def fonte(nome, tam):
    return ImageFont.truetype(FD + nome, tam)


SANS = lambda t: fonte("DejaVuSans.ttf", t)            # noqa: E731
SANS_B = lambda t: fonte("DejaVuSans-Bold.ttf", t)     # noqa: E731
SERIF_B = lambda t: fonte("DejaVuSerif-Bold.ttf", t)   # noqa: E731
MONO = lambda t: fonte("DejaVuSansMono.ttf", t)        # noqa: E731
MONO_B = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)  # noqa: E731

FUNDO = (16, 19, 24)
PAINEL = (26, 31, 40)
LINHA = (51, 60, 77)
TEXTO = (240, 234, 217)
FRACO = (154, 163, 178)
AMBAR = (232, 163, 61)
VERDE = (125, 160, 92)


def ler_demo():
    saida = subprocess.run(
        [str(RAIZ / "bin" / "ara845"), "demo"],
        capture_output=True, text=True, check=True, cwd=RAIZ,
    ).stdout
    linhas = saida.splitlines()
    i = next((n for n, l in enumerate(linhas) if l.startswith("[1] ")), None)
    if i is None:
        sys.exit("demo inesperada: sem o primeiro letreiro")
    cab = re.match(r"\[1\] (.+?) — (.+)", linhas[i])
    caixa = re.search(r"estilo (\w+) .*?caixa ([\d.]+)×([\d.]+)px", linhas[i + 1])
    contraste = re.search(r"pior cena ([\d.]+):1 \((\w+)\)", linhas[i + 3])
    tempo = re.search(r"tempo mínimo na tela: ([\d.]+)s", linhas[i + 4])
    if not (cab and caixa and contraste and tempo):
        sys.exit("demo inesperada: não consegui parsear o primeiro letreiro")
    nome, cargo = cab.groups()
    estilo, cx, cy = caixa.groups()
    contraste_v, nota = contraste.groups()
    tempo_v = tempo.group(1)
    primeiro = (nome, cargo, estilo, cx, cy, contraste_v, nota, tempo_v)
    total = re.search(r"tempo de leitura somado: ([\d.]+)s", saida)
    if not total:
        sys.exit("demo inesperada: sem tempo somado")
    nome, cargo, estilo, cx, cy, contraste, nota, tempo = primeiro
    return {"nome": nome, "cargo": cargo, "estilo": estilo,
            "caixa": f"{float(cx):.0f}×{float(cy):.0f}",
            "contraste": contraste, "nota": nota, "tempo": tempo,
            "total": total.group(1)}


def cena_rio(d, x, y, w, h):
    """Margem de rio estilizada dentro do monitor."""
    for i in range(h):
        t = i / h
        if t < 0.55:
            cor = (int(127 - 30 * t), int(163 - 35 * t), int(184 - 40 * t))
        else:
            cor = (int(91 - 55 * (t - 0.55)), int(122 - 60 * (t - 0.55)),
                   int(114 - 55 * (t - 0.55)))
        d.line([(x, y + i), (x + w, y + i)], fill=cor)
    d.ellipse([x + w * 0.78, y + h * 0.10, x + w * 0.78 + 52, y + h * 0.10 + 52],
              fill=(242, 212, 146))
    d.polygon([(x, y + h * 0.66), (x + w * 0.34, y + h * 0.54),
               (x + w * 0.58, y + h * 0.64), (x + w, y + h * 0.58),
               (x + w, y + h), (x, y + h)], fill=(51, 82, 75))
    # barco com vela
    bx, by = x + w * 0.60, y + h * 0.60
    d.polygon([(bx, by), (bx + 92, by), (bx + 76, by + 13), (bx + 14, by + 13)],
              fill=(42, 31, 22))
    d.line([(bx + 44, by), (bx + 44, by - 52)], fill=(42, 31, 22), width=4)
    d.polygon([(bx + 48, by - 50), (bx + 48, by - 4), (bx + 82, by - 4)],
              fill=(245, 242, 234))


def letreiro(d, dados, x, y, escala=1.0, entrada=1.0):
    """Placa clássica deslizando da esquerda (entrada 0..1)."""
    w = int(392 * escala)
    h = int(78 * escala)
    desloc = int((1 - entrada) * (w + 40))
    px = x - desloc
    if px + w < x - 30:
        return
    d.rounded_rectangle([px, y, px + w, y + h], radius=int(8 * escala),
                        fill=(20, 24, 31))
    d.rectangle([px, y, px + int(9 * escala), y + h], fill=AMBAR)
    d.text((px + int(26 * escala), y + int(10 * escala)), dados["nome"],
           font=SANS_B(int(27 * escala)), fill=(245, 242, 234))
    d.text((px + int(26 * escala), y + int(46 * escala)), dados["cargo"],
           font=SANS(int(16 * escala)), fill=(216, 205, 184))


def quadro(dados, entrada=1.0, progresso=0.45):
    img = Image.new("RGB", (L, A), FUNDO)
    d = ImageDraw.Draw(img, "RGBA")
    d.text((30, 20), "ARA 845 — Letreiros de Vídeo", font=SANS_B(27), fill=TEXTO)
    d.text((930, 28), "ilha de edição · 127.0.0.1:8450", font=MONO(13),
           fill=FRACO, anchor="ra")
    d.line([(30, 60), (930, 60)], fill=AMBAR, width=3)

    # monitor de programa
    mx, my, mw, mh = 30, 78, 612, 344
    d.rounded_rectangle([mx - 8, my - 8, mx + mw + 8, my + mh + 8],
                        radius=14, fill=(5, 7, 10), outline=LINHA)
    cena_rio(d, mx, my, mw, mh)
    # guias de área segura
    d.rectangle([mx + mw * 0.05, my + mh * 0.05, mx + mw * 0.95, my + mh * 0.95],
                outline=AMBAR + (170,), width=2)
    d.text((mx + mw * 0.05 + 7, my + mh * 0.05 + 5), "title safe 5%",
           font=MONO(11), fill=AMBAR)
    # recorte do deslize dentro do monitor
    mascara = Image.new("L", (L, A), 0)
    ImageDraw.Draw(mascara).rectangle([mx, my, mx + mw, my + mh], fill=255)
    camada = Image.new("RGBA", (L, A), (0, 0, 0, 0))
    letreiro(ImageDraw.Draw(camada, "RGBA"), dados,
             mx + int(mw * 0.05), my + mh - int(mh * 0.05) - 78,
             entrada=entrada)
    img.paste(Image.alpha_composite(img.convert("RGBA"), camada).convert("RGB"),
              (0, 0), mascara)
    d = ImageDraw.Draw(img, "RGBA")
    d.text((mx + mw - 168, my + 8), "● REC 00:00:07:12", font=MONO_B(13),
           fill=(255, 184, 77))

    # ampliação do letreiro
    ay = my + mh + 14
    d.text((30, ay), "AMPLIAÇÃO DO LETREIRO ×1,75", font=MONO_B(12), fill=AMBAR)
    d.rounded_rectangle([30, ay + 18, 642, ay + 18 + 50], radius=9,
                        fill=(51, 82, 75), outline=LINHA)
    letreiro(d, dados, 48, ay + 18 + 3, escala=0.56, entrada=entrada)

    # rack da geradora de caracteres
    rx, ry, rw = 672, 78, 258
    d.rounded_rectangle([rx, ry, rx + rw, ry + 344], radius=14,
                        fill=PAINEL, outline=LINHA)
    d.text((rx + 18, ry + 16), "GERADORA DE CARACTERES", font=MONO_B(12), fill=AMBAR)
    estilos = [("Clássico", True), ("Minimalista", False), ("Notícia", False),
               ("Cinema", False), ("Neon", False), ("Editorial", False)]
    for i, (rotulo, ativo) in enumerate(estilos):
        ex = rx + 18 + (i % 2) * 116
        ey = ry + 44 + (i // 2) * 44
        d.rounded_rectangle([ex, ey, ex + 108, ey + 36], radius=8,
                            fill=(34, 41, 54),
                            outline=AMBAR if ativo else LINHA,
                            width=2 if ativo else 1)
        d.text((ex + 10, ey + 9), rotulo, font=SANS_B(13) if ativo else SANS(13),
               fill=TEXTO if ativo else FRACO)
    metricas = [
        ("contraste pior cena", dados["contraste"].replace(".", ",") + ":1", VERDE),
        ("legibilidade", dados["nota"], VERDE),
        ("tempo na tela", dados["tempo"].replace(".", ",") + "s", TEXTO),
        ("caixa (1080p)", dados["caixa"] + "px", TEXTO),
        ("área segura", "dentro ✓", VERDE),
    ]
    for i, (rotulo, valor, cor) in enumerate(metricas):
        myy = ry + 188 + i * 30
        d.text((rx + 18, myy), rotulo, font=SANS(13), fill=FRACO)
        d.text((rx + rw - 18, myy - 3), valor, font=SANS_B(16), fill=cor,
               anchor="ra")

    # timeline fina
    ty = 508
    d.rounded_rectangle([30, ty, 930, ty + 28], radius=8, fill=PAINEL,
                        outline=LINHA)
    d.rounded_rectangle([38, ty + 6, 400, ty + 23], radius=5, fill=(46, 74, 90))
    d.text((48, ty + 10), "entrevista_marina.mp4", font=MONO(12), fill=TEXTO)
    d.rounded_rectangle([406, ty + 6, 610, ty + 23], radius=5, fill=AMBAR)
    d.text((416, ty + 10), f"LETREIRO · {dados['nome']}", font=MONO_B(12),
           fill=(28, 20, 5))
    d.rounded_rectangle([616, ty + 6, 922, ty + 23], radius=5, fill=(61, 90, 68))
    d.text((626, ty + 10), "b-roll_margem.mp4", font=MONO(12), fill=TEXTO)
    px = 38 + progresso * (922 - 38)
    d.line([(px, ty - 4), (px, ty + 32)], fill=(198, 93, 78), width=3)
    return img


def main():
    dados = ler_demo()
    assets = RAIZ / "assets"
    assets.mkdir(exist_ok=True)
    quadro(dados, entrada=1.0, progresso=0.45).save(assets / "print.png")
    quadros = []
    for i in range(28):
        if i < 10:  # entra deslizando com easing
            t = i / 9
            entrada = 1 - (1 - t) ** 3
        elif i < 24:
            entrada = 1.0
        else:  # sai no fim do clipe
            entrada = 1 - (i - 23) / 4
        quadros.append(quadro(dados, entrada=max(0.0, entrada),
                              progresso=0.18 + 0.64 * i / 27))
    quadros[0].save(assets / "demo.gif", save_all=True,
                    append_images=quadros[1:], duration=110, loop=0)
    print(f"print.png e demo.gif gerados ({dados['nome']}, "
          f"contraste {dados['contraste']}:1, {dados['tempo']}s)")


if __name__ == "__main__":
    main()
