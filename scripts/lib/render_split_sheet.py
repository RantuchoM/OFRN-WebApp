#!/usr/bin/env python3
"""Contact sheet para verificar visualmente un split: primera página de cada PDF de una carpeta.
Uso: render_split_sheet.py CARPETA SALIDA.png [--cols 4] [--width 380] [--pages 1]
  --pages N: renderiza las primeras N páginas de cada pieza (default 1)
Ignora AUDIO - y ORIGINAL - . Imprime nombre y nº de páginas de cada pieza.
"""
import argparse
import os
import sys

import fitz
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("folder")
ap.add_argument("out")
ap.add_argument("--cols", type=int, default=4)
ap.add_argument("--width", type=int, default=380)
ap.add_argument("--pages", type=int, default=1)
a = ap.parse_args()
sys.stdout.reconfigure(encoding="utf-8")

files = []
for root, _, names in os.walk(a.folder):
    for n in sorted(names):
        if n.lower().endswith(".pdf") and not n.startswith(("AUDIO", "ORIGINAL - ")):
            files.append(os.path.join(root, n))
tiles = []
for p in files:
    d = fitz.open(p)
    print(f"{os.path.basename(p)} · {len(d)} pág.")
    for i in range(min(a.pages, len(d))):
        pix = d[i].get_pixmap(matrix=fitz.Matrix(a.width / d[i].rect.width, a.width / d[i].rect.width))
        img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        cap = os.path.basename(p).split(" - ")[0] + (f" (p{i+1}/{len(d)})" if a.pages > 1 else f" ({len(d)}p)")
        tiles.append((cap, img))
if not tiles:
    sys.exit("sin PDFs")
cols = min(a.cols, len(tiles))
rows = (len(tiles) + cols - 1) // cols
h = max(t[1].height for t in tiles) + 22
sheet = Image.new("RGB", (cols * a.width, rows * h), "white")
dr = ImageDraw.Draw(sheet)
for i, (cap, img) in enumerate(tiles):
    x, y = (i % cols) * a.width, (i // cols) * h
    dr.text((x + 4, y + 4), cap, fill="red")
    sheet.paste(img, (x, y + 20))
sheet.save(a.out)
print("OK", a.out)
