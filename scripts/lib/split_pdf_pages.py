#!/usr/bin/env python3
"""Extrae páginas (1-based, inclusivo) de un PDF.
Uso: split_pdf_pages.py IN.pdf OUT.pdf START END [PAGINAS_ESPERADAS]
     split_pdf_pages.py IN.pdf OUT.pdf "1-11,22-27,37-47" [PAGINAS_ESPERADAS]   (rangos no contiguos, en ese orden)
PAGINAS_ESPERADAS (opcional): aborta si el PDF de origen no tiene esa cantidad de páginas.
"""
import sys
from pypdf import PdfReader, PdfWriter

src, out = sys.argv[1], sys.argv[2]
if "-" in sys.argv[3] or "," in sys.argv[3]:
    ranges = []
    for tok in sys.argv[3].split(","):
        a, _, b = tok.strip().partition("-")
        ranges.append((int(a), int(b or a)))
    expected = int(sys.argv[4]) if len(sys.argv) > 4 else None
else:
    ranges = [(int(sys.argv[3]), int(sys.argv[4]))]
    expected = int(sys.argv[5]) if len(sys.argv) > 5 else None
reader = PdfReader(src)
n = len(reader.pages)
if expected is not None and n != expected:
    sys.exit(f"El PDF tiene {n} páginas y se esperaban {expected}")
writer = PdfWriter()
total = 0
for start, end in ranges:
    if start < 1 or end > n or start > end:
        sys.exit(f"Rango inválido {start}-{end} (el PDF tiene {n} páginas)")
    for i in range(start - 1, end):
        writer.add_page(reader.pages[i])
        total += 1
with open(out, "wb") as f:
    writer.write(f)
print(f"OK {total} páginas ({','.join(f'{a}-{b}' for a, b in ranges)}) → {out}")
