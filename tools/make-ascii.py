#!/usr/bin/env python3
"""
make-ascii.py — gera o retrato ASCII do neofetch (roda uma vez; a saída vai pro repo).

Uso:  python3 tools/make-ascii.py [assets/pedro.jpg]

Pipeline:
  1. abre a foto (ou, se não existir, sintetiza um BUSTO GENÉRICO placeholder)
  2. recorta em quadrado em volta do centro/rosto (ajuste CROP se precisar)
  3. cinza -> autocontraste + equalização -> realce de bordas (olhos/contorno)
  4. vinheta: escurece o fundo pro rosto "sair" do vazio
  5. redimensiona respeitando a célula da JetBrains Mono (~0.5 largura/altura)
  6. brilho -> rampa de caracteres
Saída: assets/face-desktop.txt, assets/face-mobile.txt e js/face-data.js
"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "assets", "pedro.jpg")

# Rampa do escuro (fundo) pro claro. Fundo é escuro, então pixel claro = caractere denso.
RAMP = " .`:-=+*cox%#&@"
CELL = 0.5            # largura/altura da célula na JetBrains Mono (~0.6) corrigida p/ line-height
CROP = (0.0, 0.0, 1.0, 1.0)  # recorte relativo (x0, y0, x1, y1) caso o rosto não esteja centrado
SIZES = {"desktop": 100, "mobile": 50}


def placeholder():
    """Busto genérico (cabeça + ombros) — NÃO é o Pedro. Substituir pela foto."""
    W = 400
    im = Image.new("L", (W, W), 0)
    d = ImageDraw.Draw(im)
    d.ellipse((40, 290, 360, 560), fill=120)           # ombros
    d.rectangle((165, 230, 235, 320), fill=150)        # pescoço
    d.ellipse((115, 50, 285, 270), fill=200)           # cabeça
    d.chord((110, 35, 290, 200), 180, 360, fill=90)    # cabelo
    for x in (160, 222):                               # olhos
        d.ellipse((x, 150, x + 20, 162), fill=40)
    d.line((200, 165, 194, 205, 206, 207), fill=110, width=4)  # nariz
    d.arc((170, 205, 230, 238), 20, 160, fill=60, width=5)     # boca
    return im.filter(ImageFilter.GaussianBlur(6))


def load():
    if os.path.exists(SRC):
        im = ImageOps.exif_transpose(Image.open(SRC)).convert("L")
        w, h = im.size
        im = im.crop((int(CROP[0]*w), int(CROP[1]*h), int(CROP[2]*w), int(CROP[3]*h)))
        s = min(im.size)  # quadrado central (rosto costuma estar no terço superior)
        x0, y0 = (im.width - s)//2, max(0, int((im.height - s)*0.3))
        return im.crop((x0, y0, x0 + s, y0 + s)), True
    return placeholder(), False


def process(im):
    im = ImageOps.autocontrast(im, cutoff=2)
    im = ImageOps.equalize(im)
    edges = im.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(1))
    im = ImageChops.add(im, edges, scale=1.6)          # realce leve de bordas
    # vinheta radial: escurece cantos/fundo
    W, H = im.size
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).ellipse((-W*.05, -H*.02, W*1.05, H*1.15), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(W/10))
    return ImageChops.multiply(im, mask)


def to_ascii(im, cols):
    rows = max(1, int(cols * (im.height / im.width) * CELL))
    small = im.resize((cols, rows), Image.LANCZOS)
    px = small.load()
    n = len(RAMP) - 1
    return ["".join(RAMP[px[x, y] * n // 255] for x in range(cols)).rstrip() for y in range(rows)]


def main():
    im, real = load()
    im = process(im)
    os.makedirs(os.path.join(ROOT, "assets"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "js"), exist_ok=True)
    out = {}
    for name, cols in SIZES.items():
        lines = to_ascii(im, cols)
        out[name] = lines
        with open(os.path.join(ROOT, "assets", f"face-{name}.txt"), "w") as f:
            f.write("\n".join(lines) + "\n")
    import json
    with open(os.path.join(ROOT, "js", "face-data.js"), "w") as f:
        f.write("// GERADO por tools/make-ascii.py — não editar à mão.\n")
        f.write(f"window.FACE = {json.dumps({'placeholder': not real, 'ramp': RAMP, **out}, ensure_ascii=False)};\n")
    print("foto:" if real else "SEM FOTO — placeholder gerado. Coloque assets/pedro.jpg e rode de novo.")
    print("\n".join(out["mobile"]))


if __name__ == "__main__":
    main()
