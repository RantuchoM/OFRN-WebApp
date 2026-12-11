#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Extrae el catálogo del Ciclo de Cámara Nueva Música Argentina desde el PDF
«Obras_Festival_Nueva_Musica_Argentina_Rio_Negro.pdf» y genera
scripts/lib/cicloCamaraNmaCatalog.json.

Cada fila de la tabla se casa con su hipervínculo (anotación /Link) por posición
vertical (el Rect del link cae en la fila). Valida: 86 filas, todas con link.

Uso:
  python scripts/extract-ciclo-camara-nma.py [--pdf RUTA] [--out RUTA]

Dependencias: PyMuPDF (fitz) para posiciones de palabras/links; pypdf (opcional)
solo para contrastar la cantidad de links (89 = 86 obras + 3 carpetas raíz).
"""
import argparse
import json
import re
import sys
import unicodedata
from datetime import date
from pathlib import Path

try:
    import fitz  # PyMuPDF
except ImportError:  # pragma: no cover
    sys.exit("Falta PyMuPDF: pip install pymupdf")

DEFAULT_PDF = (
    r"c:\Users\marti\.cursor\projects\c-Proyectos-OFRN-WebApp\attachments"
    r"\688601e5-2dee-4f66-8ae6-ac5a0b92ecea"
    r"\Obras_Festival_Nueva_Musica_Argentina_Rio_Negro.pdf"
)
REPO = Path(__file__).resolve().parent.parent
DEFAULT_OUT = REPO / "scripts" / "lib" / "cicloCamaraNmaCatalog.json"

ORGANICOS = {
    "cuarteto de cuerdas": "cuarteto_cuerdas",
    "quinteto de cuerdas": "quinteto_cuerdas",
    "ensamble de metales": "metales",
    "quinteto de vientos de madera": "vientos",
    "ensamble de percusión": "percusion",
}
EXPECTED_COUNTS = {
    "cuarteto_cuerdas": 26,
    "quinteto_cuerdas": 14,
    "metales": 8,
    "vientos": 27,
    "percusion": 11,
}
INSTITUCIONES_NOMBRE = {
    "AAC": "Asociación Argentina de Compositores (AAC)",
    "FAC": "Foro Argentino de Compositoras (FAC)",
    "UNTREF": "Universidad Nacional de Tres de Febrero (UNTREF)",
}

# Apellido compuesto / partículas que no se pueden inferir ("último token = apellido").
# clave: autor/a tal cual el PDF -> (apellido, nombre)
AUTOR_OVERRIDES = {
    "Rita Ventura de Buligovich": ("Ventura de Buligovich", "Rita"),
    "Adriana Isabel Figueroa Mañas": ("Figueroa Mañas", "Adriana Isabel"),
    "Alejandro Iglesias Rossi": ("Iglesias Rossi", "Alejandro"),
    "María Emilia Sosa Cacace": ("Sosa Cacace", "María Emilia"),
    "Fabián Pérez Tedesco": ("Pérez Tedesco", "Fabián"),
    "Carlos Florit-Servetti": ("Florit-Servetti", "Carlos"),
    "Leandro A. Martin": ("Martin", "Leandro A."),
}


def strip_accents(s: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn"
    )


def split_autor(autor: str):
    if autor in AUTOR_OVERRIDES:
        return AUTOR_OVERRIDES[autor]
    parts = autor.split()
    if len(parts) == 1:
        return parts[0], None
    return parts[-1], " ".join(parts[:-1])


def initials(nombre):
    if not nombre:
        return ""
    ini = []
    for tok in nombre.split():
        tok = tok.strip(".")
        if tok:
            ini.append(tok[0].upper() + ".")
    return "".join(ini)  # convención del archivo: «Hoffmeister, F.A.», «Figueroa Mañas, A.I.»


# ---------------------------------------------------------------- duraciones
_T = r"(\d+)'(?:\s*(\d+)(?:''|\"|”|’’))?"


def _secs(m_min, m_sec):
    return int(m_min) * 60 + (int(m_sec) if m_sec else 0)


def parse_duracion(texto: str):
    """Devuelve dict(duracion_segundos, duracion_aproximada, duracion_fuente, duracion_min_segundos)."""
    t = (texto or "").strip()
    out = {
        "duracion_segundos": None,
        "duracion_min_segundos": None,
        "duracion_aproximada": False,
        "duracion_fuente": "pdf",
    }
    if not t or re.search(r"sin\s+dato", t, re.I):
        out["duracion_fuente"] = None
        return out
    if re.search(r"\(audio\)", t, re.I):
        out["duracion_fuente"] = "audio"
    rng = re.findall(_T, t)
    if not rng:
        out["duracion_fuente"] = None
        return out
    values = [_secs(a, b) for a, b in rng]
    if re.search(r"\bcasi\b|aprox|\bca\.|\ba\b", t, re.I):
        out["duracion_aproximada"] = True
    if len(values) > 1:
        # rango «6' a 7'» -> valor mayor documentado
        out["duracion_aproximada"] = True
        out["duracion_min_segundos"] = min(values)
    out["duracion_segundos"] = max(values)
    return out


# ------------------------------------------------------------------ extracción
def collect_page(page, pidx, carry_org=None):
    """Devuelve (rows, headers) de una página: rows = lista de dicts crudos."""
    d = page.get_text("dict")
    lines = []  # (y0, y1, x0, text)
    for b in d["blocks"]:
        for ln in b.get("lines", []):
            txt = "".join(s["text"] for s in ln["spans"]).strip()
            if txt:
                x0, y0, x1, y1 = ln["bbox"]
                lines.append((y0, y1, x0, txt))
    lines.sort()

    section_lines = []  # (y_center, organico)
    header_y = []  # (y0, y1)
    notas_y = None
    footer_y = None
    for y0, y1, x0, txt in lines:
        m = re.match(r"^(.+?)\s*\((\d+)\s+obras\)$", txt)
        if m and m.group(1).strip().lower() in ORGANICOS:
            section_lines.append(((y0 + y1) / 2, ORGANICOS[m.group(1).strip().lower()], int(m.group(2))))
        if txt.startswith("Notas") and notas_y is None:
            notas_y = y0
        if re.match(r"^Página\s+\d+$", txt):
            footer_y = y0
    words = page.get_text("words")  # x0,y0,x1,y1,word,...
    # cabeceras de tabla: palabra «N.º» (puede venir partida) a la izquierda
    hdr_words = [w for w in words if w[4] in ("N.º",)]
    for w in hdr_words:
        header_y.append((w[1] - 1, w[3] + 1))
    if not hdr_words:
        return [], section_lines, None

    # columnas desde la primera cabecera
    hy0, hy1 = header_y[0]
    hw = [w for w in words if hy0 <= (w[1] + w[3]) / 2 <= hy1]
    col_x = {}
    for w in hw:
        if w[4] in ("N.º", "Obra", "Autor/a", "Duración", "Institución", "Observaciones", "Link"):
            col_x[w[4]] = w[0]
    need = ["N.º", "Obra", "Autor/a", "Duración", "Institución", "Observaciones", "Link"]
    missing = [c for c in need if c not in col_x]
    if missing:
        raise RuntimeError(f"Página {pidx+1}: cabecera incompleta, faltan {missing}")
    bounds = [col_x[c] - 3 for c in need] + [10_000]

    def col_of(w):
        for i in range(len(need)):
            if bounds[i] <= w[0] < bounds[i + 1]:
                return need[i]
        return None

    y_top = min(h[1] for h in header_y) if header_y else 0
    y_bottom = min(v for v in (notas_y, footer_y, 10_000) if v is not None)

    def excluded(w):
        yc = (w[1] + w[3]) / 2
        for h0, h1 in header_y:
            if h0 <= yc <= h1:
                return True
        for sy, _, _ in section_lines:
            if abs(sy - yc) < 6:
                return True
        return False

    body = [
        w
        for w in words
        if w[1] >= y_top - 1 and w[3] <= y_bottom + 1 and not excluded(w)
    ]
    # filas = palabras numéricas en la columna N.º
    nums = []
    for w in body:
        if col_of(w) == "N.º" and re.fullmatch(r"\d+", w[4]):
            nums.append(((w[1] + w[3]) / 2, int(w[4])))
    nums.sort()
    # los links de obras (x≈751, columna Link)
    links = []
    for lk in page.get_links():
        if lk.get("kind") == fitz.LINK_URI and lk["from"].x0 > col_x["Link"] - 5:
            links.append(((lk["from"].y0 + lk["from"].y1) / 2, lk["uri"]))
    links.sort()

    rows = []
    for i, (yc, n) in enumerate(nums):
        lo = (nums[i - 1][0] + yc) / 2 if i > 0 else y_top
        hi = (yc + nums[i + 1][0]) / 2 if i + 1 < len(nums) else y_bottom
        cells = {c: [] for c in need}
        for w in body:
            wy = (w[1] + w[3]) / 2
            if lo <= wy < hi:
                c = col_of(w)
                if c:
                    cells[c].append(w)
        # organico: última sección sobre el número
        org = carry_org
        for sy, so, _ in section_lines:
            if sy < yc:
                org = so
        # link: el más cercano a la fila (dentro de ±9pt)
        near = [(abs(ly - yc), uri) for ly, uri in links if lo - 4 <= ly < hi + 4]
        near.sort()
        uri = near[0][1] if near else None
        texts = {}
        for c in need:
            ws = sorted(cells[c], key=lambda w: (round((w[1] + w[3]) / 2 / 3), w[0]))
            texts[c] = " ".join(w[4] for w in ws).strip()
        rows.append(
            {
                "page": pidx + 1,
                "organico_hint": org,
                "n": n,
                "obra": texts["Obra"],
                "autor": texts["Autor/a"],
                "duracion_texto": texts["Duración"],
                "institucion_texto": texts["Institución"],
                "observaciones": texts["Observaciones"],
                "link_texto": texts["Link"],
                "link": uri,
            }
        )
    return rows, section_lines, notas_y


def root_links(doc):
    """Links de carpetas raíz institucionales (al pie de la última página)."""
    page = doc[len(doc) - 1]
    words = page.get_text("words")
    out = {}
    order = []
    for lk in page.get_links():
        if lk.get("kind") != fitz.LINK_URI or lk["from"].x0 > 600:
            continue
        # texto de la línea para saber institución
        y = (lk["from"].y0 + lk["from"].y1) / 2
        line = " ".join(
            w[4] for w in sorted(words, key=lambda w: w[0]) if abs((w[1] + w[3]) / 2 - y) < 5
        )
        order.append((y, lk["uri"], line))
    order.sort()
    for _, uri, line in order:
        if "Argentina de Compositores" in line:
            out["AAC"] = uri
        elif "Foro" in line:
            out["FAC"] = uri
        elif "UNTREF" in line:
            out["UNTREF"] = uri
    return out


def drive_info(url):
    if not url:
        return None, None
    m = re.search(r"/folders/([A-Za-z0-9_-]+)", url)
    if m:
        return "carpeta", m.group(1)
    m = re.search(r"/file/d/([A-Za-z0-9_-]+)", url)
    if m:
        return "archivo", m.group(1)
    m = re.search(r"[?&]id=([A-Za-z0-9_-]+)", url)
    if m:
        return "desconocido", m.group(1)
    return "desconocido", None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", default=DEFAULT_PDF)
    ap.add_argument("--out", default=str(DEFAULT_OUT))
    args = ap.parse_args()

    doc = fitz.open(args.pdf)
    all_rows = []
    carry = None
    for pi, page in enumerate(doc):
        rows, sections, _ = collect_page(page, pi, carry)
        if sections:
            carry = sections[-1][1]
        all_rows.extend(rows)

    anomalies = []
    catalog = []
    counters = {}
    for r in all_rows:
        org = r["organico_hint"]
        counters[org] = counters.get(org, 0) + 1
        tipo, drive_id = drive_info(r["link"])
        inst_txt = re.sub(r"\s+", " ", r["institucion_texto"]).strip()
        instituciones = [x.strip() for x in re.split(r"/", inst_txt) if x.strip()]
        dur = parse_duracion(r["duracion_texto"])
        apellido, nombre = split_autor(r["autor"])
        obra_row = {
            "id": f"{org}-{r['n']:02d}",
            "organico": org,
            "n": r["n"],
            "titulo": re.sub(r"\s+", " ", r["obra"]).strip(),
            "autor": r["autor"].strip(),
            "autor_apellido": apellido,
            "autor_nombre": nombre,
            "autor_tag": f"{apellido}, {initials(nombre)}".strip().rstrip(","),  # con punto final: «Falla, M.»
            "duracion_texto": r["duracion_texto"].strip(),
            **dur,
            "instituciones": instituciones,
            "observaciones": re.sub(r"\s+", " ", r["observaciones"]).strip() or None,
            "link": r["link"],
            "tipo": tipo,
            "driveId": drive_id,
            "anomalias": [],
        }
        catalog.append(obra_row)

    # ------------------------------------------------------ validaciones
    by_org = {}
    for c in catalog:
        by_org.setdefault(c["organico"], []).append(c)
    for org, exp in EXPECTED_COUNTS.items():
        got = len(by_org.get(org, []))
        if got != exp:
            anomalies.append(f"Orgánico {org}: se esperaban {exp} filas y salieron {got}")
        ns = [c["n"] for c in by_org.get(org, [])]
        if ns != list(range(1, exp + 1)):
            anomalies.append(f"Orgánico {org}: numeración no consecutiva {ns}")
    if len(catalog) != 86:
        anomalies.append(f"Total de filas = {len(catalog)} (esperado 86)")

    seen_ids = {}
    for c in catalog:
        if not c["link"]:
            c["anomalias"].append("sin_link")
            anomalies.append(f"{c['id']} «{c['titulo']}»: sin hipervínculo")
        if c["tipo"] == "desconocido" or not c["driveId"]:
            c["anomalias"].append("link_no_drive")
            anomalies.append(f"{c['id']}: link no reconocido {c['link']}")
        if not c["instituciones"] or any(i not in INSTITUCIONES_NOMBRE for i in c["instituciones"]):
            c["anomalias"].append("institucion_desconocida")
            anomalies.append(f"{c['id']}: institución {c['instituciones']}")
        if c["duracion_segundos"] is None:
            c["anomalias"].append("duracion_sin_dato")
        if c["duracion_aproximada"]:
            c["anomalias"].append("duracion_aproximada")
        if c["duracion_fuente"] == "audio":
            c["anomalias"].append("duracion_desde_audio_del_pdf")
        if c["driveId"]:
            seen_ids.setdefault(c["driveId"], []).append(c["id"])

    for did, ids in seen_ids.items():
        if len(ids) > 1:
            anomalies.append(f"driveId repetido {did}: {ids}")
            for c in catalog:
                if c["id"] in ids:
                    c["anomalias"].append("drive_id_repetido")

    # duplicados de obra (mismo título+autor) en distintos orgánicos
    key_seen = {}
    for c in catalog:
        k = (strip_accents(c["titulo"]).lower(), strip_accents(c["autor"]).lower())
        key_seen.setdefault(k, []).append(c)
    for k, lst in key_seen.items():
        if len(lst) > 1:
            same_link = len({x["driveId"] for x in lst}) == 1
            # «mismos archivos que en Cuarteto» / «También figura en …» => misma obra,
            # dos orgánicos (una sola fila en `obras`, dos filas en el catálogo NMA).
            declared_same = same_link or all(
                re.search(r"mismos archivos|También figura", x["observaciones"] or "", re.I)
                for x in lst[1:]
            ) or any(
                re.search(r"también figura", x["observaciones"] or "", re.I) for x in lst
            )
            for x in lst:
                x["anomalias"].append(
                    "misma_obra_en_dos_organicos" if declared_same else "mismo_titulo_distinta_carpeta"
                )
                if declared_same and x is not lst[0]:
                    x["mismaObraQue"] = lst[0]["id"]
            same_link = declared_same
            anomalies.append(
                f"Título+autor repetido: «{lst[0]['titulo']}» ({lst[0]['autor']}) en "
                + ", ".join(f"{x['id']}" for x in lst)
                + (" (misma obra en dos orgánicos: se crea una sola fila en `obras`)" if same_link else " (obras distintas: versiones distintas)")
            )

    # observaciones que sugieren formación distinta / datos a confirmar
    for c in catalog:
        o = c["observaciones"] or ""
        if re.search(r"a confirmar|solo hay|Estaba guardada|puede adaptarse|También figura|mismos archivos", o, re.I):
            c["anomalias"].append("revisar_observacion")
        if re.search(r"^(Trío|Cuarteto|Para cuarteto|Dúo)", o, re.I) or re.search(r"\+|y cinta|saxof", o, re.I):
            c["anomalias"].append("formacion_distinta_al_organico")

    roots = root_links(doc)
    for k in ("AAC", "FAC", "UNTREF"):
        if k not in roots:
            anomalies.append(f"No se halló link raíz de {k}")

    # contraste con pypdf (89 links)
    try:
        import pypdf

        rd = pypdf.PdfReader(args.pdf)
        n_pypdf = 0
        for pg in rd.pages:
            for an in pg.get("/Annots") or []:
                a = an.get_object()
                if a.get("/A", {}).get("/URI"):
                    n_pypdf += 1
        if n_pypdf != 89:
            anomalies.append(f"pypdf cuenta {n_pypdf} hipervínculos (esperado 89)")
    except Exception as e:  # pragma: no cover
        anomalies.append(f"No se pudo contrastar con pypdf: {e}")

    out = {
        "generado": date.today().isoformat(),
        "fuente_pdf": Path(args.pdf).name,
        "instituciones": INSTITUCIONES_NOMBRE,
        "institucionesRaiz": roots,
        "organicos": EXPECTED_COUNTS,
        "total": len(catalog),
        "obras": catalog,
    }
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Filas extraídas: {len(catalog)}  -> {args.out}")
    for org, exp in EXPECTED_COUNTS.items():
        print(f"  {org:18s} {len(by_org.get(org, []))}/{exp}")
    tipos = {}
    for c in catalog:
        tipos[c["tipo"]] = tipos.get(c["tipo"], 0) + 1
    print("  tipos:", tipos, "| links raíz:", list(roots))
    sin_dur = [c["id"] for c in catalog if c["duracion_segundos"] is None]
    print(f"  duración sin dato ({len(sin_dur)}): {', '.join(sin_dur)}")
    print(f"  duración aproximada: {sum(1 for c in catalog if c['duracion_aproximada'])}")
    print(f"\nAnomalías ({len(anomalies)}):")
    for a in anomalies:
        print("  -", a)
    sys.exit(0 if len(catalog) == 86 and all(c["link"] for c in catalog) else 1)


if __name__ == "__main__":
    main()
