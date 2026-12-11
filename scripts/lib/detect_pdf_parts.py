#!/usr/bin/env python3
"""Diagnóstico por página de un PDF «score + partes» (PyMuPDF).

Uso: detect_pdf_parts.py IN.pdf [--json]

Por página imprime: n.º, tamaño, cantidad de pentagramas detectados (grupos de 5 líneas horizontales largas),
primeras palabras de texto y marca «INICIO?» cuando la página parece abrir una parte nueva
(título de la obra + autor arriba y un solo pentagrama / un nombre de instrumento aislado).
Sirve para armar el manifiesto `splitCombined` de cicloCamaraNmaOverrides.mjs.
"""
import json
import sys

import fitz

INSTR = [
    "flauta", "flute", "piccolo", "oboe", "corno ingles", "clarinete", "clarinet", "fagot", "bassoon", "contrafagot",
    "corno", "trompa", "horn", "saxo", "sax", "trompeta", "trombon", "tuba", "percusion", "marimba", "vibrafono",
    "violin", "viola", "violoncello", "cello", "contrabajo", "piano",
]


def fold(s):
    import unicodedata
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")


def staff_count(page):
    """Cuenta pentagramas: líneas horizontales largas agrupadas de a 5 con separación similar."""
    w = page.rect.width
    ys = []
    for d in page.get_drawings():
        for it in d["items"]:
            if it[0] == "l":
                p1, p2 = it[1], it[2]
                if abs(p1.y - p2.y) < 0.6 and abs(p2.x - p1.x) > w * 0.25:
                    ys.append(round((p1.y + p2.y) / 2, 1))
            elif it[0] == "re":
                r = it[1]
                if r.height < 1.5 and r.width > w * 0.25:
                    ys.append(round((r.y0 + r.y1) / 2, 1))
    ys = sorted(set(ys))
    # agrupar líneas cercanas (<20pt) en pentagramas de ~5 líneas
    staves, cur = [], []
    for y in ys:
        if cur and y - cur[-1] > 14:
            staves.append(cur)
            cur = []
        cur.append(y)
    if cur:
        staves.append(cur)
    return sum(1 for s in staves if len(s) >= 4)


def main():
    path = sys.argv[1]
    as_json = "--json" in sys.argv
    doc = fitz.open(path)
    out = []
    for i, page in enumerate(doc, 1):
        text = page.get_text("text") or ""
        flat = " ".join(text.split())
        low = fold(flat)
        first_lines = [l.strip() for l in text.splitlines() if l.strip()][:6]
        instr_hits = [k for k in INSTR if k in low[:200]]
        out.append({
            "page": i,
            "w": round(page.rect.width),
            "h": round(page.rect.height),
            "staves": staff_count(page),
            "chars": len(flat),
            "head": " | ".join(first_lines)[:140],
            "instr": instr_hits[:3],
        })
    if as_json:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(f"{path} · {len(doc)} páginas")
    for p in out:
        print(f"p{p['page']:>3} {p['w']}x{p['h']} stv={p['staves']:>2} ch={p['chars']:>5} {','.join(p['instr']):<22} {p['head']}")


if __name__ == "__main__":
    main()
