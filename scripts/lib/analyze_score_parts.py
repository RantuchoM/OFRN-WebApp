#!/usr/bin/env python3
"""Analiza un PDF «score + partes» y propone cortes (SCORE y una parte por instrumento/silla).

Señales (por página, con PyMuPDF; sin texto → needs_visual):
  1. título de la obra repetido en tamaño grande (>= TITLE_MIN_SIZE) arriba
  2. UNA sola etiqueta de instrumento (Flauta, Violín I, Viola…) en la mitad superior
     (el score lista varias etiquetas / abreviaturas en cada sistema)
  3. cantidad de pentagramas dibujados (diagnóstico)
La página 1 siempre abre el primer segmento (SCORE, o una parte si ya empieza con una sola etiqueta + título grande).

Uso:
  analyze_score_parts.py PDF --title "Título" [--author "Apellido"] [--json] [--verbose]
Salida --json: {"pages":N,"has_text":bool,"proposal":[{"instrument","start","end"}],"notes":[...],"confidence":"alta|media|baja|ninguna","per_page":[...]}
"""
import argparse
import json
import re
import sys
import unicodedata

import fitz

TITLE_MIN_SIZE = 13.0
CH = r"(?:\s*(i{1,3}|iv|v|[1-5])(?:\s*(?:y|&|/|-)\s*(i{1,3}|iv|v|[1-5]))?)?"
SUFFIX = r"(?:\s+(?:in|en)\s+[a-z#b♭♯ ]{1,12})?(?:\s*\(.*\))?"
LABELS = [
    ("Violín", rf"(?:violin|violine|violino|vln|vl|violins){CH}"),
    ("Viola", rf"(?:viola|vla|viole){CH}"),
    ("Violoncello", rf"(?:violoncello|violonchelo|violoncelo|violonchelle|cello|vc|vcl|violonchelos){CH}"),
    ("Contrabajo", rf"(?:contrabajo|contrabass|contrabbasso|double ?bass|doublebass|bass|cb|c b|kontrabass){CH}"),
    ("Flauta", rf"(?:flauta|flute|fl|flauto|flauta travesera){CH}{SUFFIX}"),
    ("Fl Piccolo", rf"(?:piccolo|flauta piccolo|flautin){CH}"),
    ("Oboe", rf"(?:oboe|ob|oboi){CH}"),
    ("Clarinete", rf"(?:clarinete|clarinet|clarinetto|cl|klarinette){CH}{SUFFIX}"),
    ("Fagot", rf"(?:fagot|bassoon|fagott|fagotto|fg|bsn){CH}"),
    ("Corno", rf"(?:corno|trompa|horn|french horn|hn|cor|corno francese){CH}{SUFFIX}"),
    ("Trompeta", rf"(?:trompeta|trumpet|tpt|tromba|tp){CH}{SUFFIX}"),
    ("Trombón", rf"(?:trombon|trombone|tbn|tbn){CH}"),
    ("Tuba", rf"(?:tuba|tb){CH}"),
    ("Saxofón", rf"(?:saxofon|saxophone|sax|saxo|sax alto|alto sax|alto saxophone|saxofon alto){CH}"),
    ("Piano", r"(?:piano|pno|klavier)"),
    ("Perc Marimba", r"(?:marimba)"),
    ("Perc Vibráfono", r"(?:vibrafono|vibraphone|vibes|vibr)"),
    ("Perc Xilófono", r"(?:xilofono|xylophone|xil)"),
    ("Percusión", r"(?:percusion|percussion|perc|timbales|bombo|batería|bateria)"),
]
LABEL_RES = [(name, re.compile(rf"^{pat}$")) for name, pat in LABELS]
ROMAN = {"i": 1, "ii": 2, "iii": 3, "iv": 4, "v": 5}


def norm(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.lower().replace("♭", "b").replace("♯", "#")
    s = re.sub(r"[\u2018\u2019´`]", "'", s)
    s = re.sub(r"[.:;,]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def match_label(text):
    t = norm(text)
    if not t or len(t) > 40:
        return None
    for name, rx in LABEL_RES:
        m = rx.match(t)
        if m:
            chairs = [g for g in m.groups() if g]
            nums = [ROMAN.get(g, int(g) if g.isdigit() else None) for g in chairs]
            nums = [n for n in nums if n]
            return name, nums
    return None


def tokens(s):
    return [w for w in re.findall(r"[a-z0-9]+", norm(s)) if len(w) > 2]


def count_staves(page):
    """Pentagramas por página: grupos de 5 líneas horizontales equiespaciadas."""
    ys = []
    w = page.rect.width
    try:
        drawings = page.get_drawings()
    except Exception:
        return None
    for d in drawings:
        for it in d.get("items", []):
            if it[0] == "l":
                p1, p2 = it[1], it[2]
                if abs(p1.y - p2.y) < 0.6 and abs(p1.x - p2.x) > 0.25 * w:
                    ys.append(round((p1.y + p2.y) / 2, 1))
            elif it[0] == "re":
                r = it[1]
                if r.height < 1.2 and r.width > 0.25 * w:
                    ys.append(round((r.y0 + r.y1) / 2, 1))
    ys = sorted(set(ys))
    staves = 0
    i = 0
    while i + 4 < len(ys):
        seg = ys[i : i + 5]
        gaps = [seg[k + 1] - seg[k] for k in range(4)]
        if max(gaps) - min(gaps) <= 0.35 * max(gaps) and max(gaps) < 20:
            staves += 1
            i += 5
        else:
            i += 1
    return staves


def analyze_page(page, title_toks, author_toks):
    d = page.get_text("dict")
    H = page.rect.height
    lines = []
    for b in d.get("blocks", []):
        for l in b.get("lines", []):
            spans = [s for s in l.get("spans", []) if s.get("text", "").strip()]
            if not spans:
                continue
            text = " ".join(s["text"].strip() for s in spans)
            size = max(s["size"] for s in spans)
            x0, y0, x1, y1 = l["bbox"]
            lines.append({"text": text, "size": size, "y": y0 / H, "x": x0 / page.rect.width})
    nwords = sum(len(l["text"].split()) for l in lines)
    big_text = " ".join(l["text"] for l in lines if l["size"] >= TITLE_MIN_SIZE and l["y"] < 0.45)
    bt = set(tokens(big_text))
    title_hit = (len([t for t in title_toks if t in bt]) / len(title_toks)) if title_toks else 0.0
    author_hit = bool(author_toks and any(t in bt for t in author_toks)) or any(
        any(t in set(tokens(l["text"])) for t in author_toks) and l["y"] < 0.3 for l in lines
    ) if author_toks else False
    labels_top, labels_all = [], []
    for l in lines:
        m = match_label(l["text"])
        if m:
            labels_all.append((m, l["y"], l["size"], l["x"]))
            if l["y"] < 0.55:
                labels_top.append((m, l["y"], l["size"], l["x"]))
    distinct_top = {(m[0], tuple(m[1])) for (m, _, _, _) in labels_top}
    distinct_all = {(m[0], tuple(m[1])) for (m, _, _, _) in labels_all}
    return {
        "nwords": nwords,
        "title_hit": round(title_hit, 2),
        "author_hit": bool(author_hit),
        "labels_top": sorted({f"{n}{''.join(map(str, c))}" for (n, c) in distinct_top}),
        "n_labels_all": len(labels_all),
        "n_distinct_all": len(distinct_all),
        "labels_top_raw": [(m[0], m[1]) for (m, _, _, _) in labels_top],
        "staves": count_staves(page),
    }


def chair_suffix(nums):
    nums = sorted(set(nums))
    return " " + "y".join(str(n) for n in nums) if nums else ""


def propose(pages_info, has_text):
    notes = []
    n = len(pages_info)
    if not has_text:
        return [], ["PDF sin capa de texto (escaneado): requiere inspección visual/OCR"], "ninguna"
    starts = []  # (page, instrument)
    for i, p in enumerate(pages_info, start=1):
        one_label = len(set((m[0], tuple(m[1])) for m in p["labels_top_raw"])) == 1
        big_title = p["title_hit"] >= 0.5
        if one_label and big_title and p["n_distinct_all"] <= 2:
            name, nums = p["labels_top_raw"][0]
            starts.append((i, name + chair_suffix(nums)))
    # página 1 abre SCORE salvo que ya sea una parte
    segs = []
    if not starts or starts[0][0] != 1:
        segs.append(["SCORE", 1])
    for pg, inst in starts:
        # misma etiqueta consecutiva = continuación (encabezado repetido), no un corte nuevo
        if segs and segs[-1][0] == inst:
            continue
        segs.append([inst, pg])
    out = []
    for k, (inst, st) in enumerate(segs):
        en = (segs[k + 1][1] - 1) if k + 1 < len(segs) else n
        out.append({"instrument": inst, "start": st, "end": en})
    parts = [s for s in out if s["instrument"] != "SCORE"]
    if not parts:
        notes.append("sin cortes detectados: SCORE único (o partes no detectables)")
        return out, notes, "media" if n <= 12 else "baja"
    conf = "alta" if all(p["end"] >= p["start"] for p in out) and len({o["instrument"] for o in out}) == len(out) else "media"
    if len({o["instrument"] for o in out}) != len(out):
        notes.append("etiquetas repetidas: revisar (¿misma parte en varias hojas o corte falso?)")
    return out, notes, conf


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("--title", default="")
    ap.add_argument("--author", default="")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--verbose", action="store_true")
    a = ap.parse_args()
    doc = fitz.open(a.pdf)
    title_toks = tokens(a.title)
    author_toks = tokens(a.author)
    infos = []
    total_words = 0
    for page in doc:
        info = analyze_page(page, title_toks, author_toks)
        total_words += info["nwords"]
        infos.append(info)
    has_text = total_words > 20 * max(1, len(doc)) * 0.2
    proposal, notes, conf = propose(infos, has_text)
    res = {"pages": len(doc), "has_text": has_text, "proposal": proposal, "notes": notes, "confidence": conf}
    if a.verbose:
        res["per_page"] = [
            {k: v for k, v in p.items() if k != "labels_top_raw"} | {"p": i} for i, p in enumerate(infos, start=1)
        ]
    if a.json:
        sys.stdout.reconfigure(encoding="utf-8")
        print(json.dumps(res, ensure_ascii=False))
    else:
        sys.stdout.reconfigure(encoding="utf-8")
        print(f"pages={res['pages']} text={has_text} conf={conf}")
        for p in (res["per_page"] if a.verbose else []):
            print(f"  p{p['p']:>3} w={p['nwords']:>4} title={p['title_hit']:.2f} auth={int(p['author_hit'])} stv={p['staves']} lab_top={p['labels_top']} all={p['n_distinct_all']}")
        for s in proposal:
            print(f"  -> {s['instrument']}: {s['start']}-{s['end']}")
        for nn in notes:
            print("  !", nn)


if __name__ == "__main__":
    main()
