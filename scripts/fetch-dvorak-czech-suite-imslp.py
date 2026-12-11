"""Descarga Dvořák Czech Suite Op.39 (obra 3938) desde IMSLP → Para acomodar.

Edición preferida: Schlesinger first edition reprint (Luck's Music Library)
partes sueltas #407944–#407962 + score Sibley #219276.
Uso: python -u scripts/fetch-dvorak-czech-suite-imslp.py
"""
from __future__ import annotations

import html
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(r"H:\Mi unidad\Archivo General OFRN\Para acomodar")
FOLDER = "Dvorak, A. - Czech Suite, Op. 39"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
COOKIE = "redirectPassed=1; imslpdisclaimeraccepted=yes"

FILES: list[tuple[int, str]] = [
    (219276, "IMSLP219276-SCORE.pdf"),
    (407944, "IMSLP407944-Flute1.pdf"),
    (407945, "IMSLP407945-Flute2.pdf"),
    (407946, "IMSLP407946-Oboe1.pdf"),
    (407947, "IMSLP407947-Oboe2.pdf"),
    (407948, "IMSLP407948-EnglishHorn.pdf"),
    (407949, "IMSLP407949-Clarinet1.pdf"),
    (407950, "IMSLP407950-Clarinet2.pdf"),
    (407951, "IMSLP407951-Bassoon1.pdf"),
    (407952, "IMSLP407952-Bassoon2.pdf"),
    (407953, "IMSLP407953-Horn1.pdf"),
    (407954, "IMSLP407954-Horn2.pdf"),
    (407955, "IMSLP407955-Trumpet1.pdf"),
    (407956, "IMSLP407956-Trumpet2.pdf"),
    (407957, "IMSLP407957-Timpani.pdf"),
    (407958, "IMSLP407958-Violin1.pdf"),
    (407959, "IMSLP407959-Violin2.pdf"),
    (407960, "IMSLP407960-Viola.pdf"),
    (407961, "IMSLP407961-Cello.pdf"),
    (407962, "IMSLP407962-Bass.pdf"),
]


def curl(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(
        ["curl.exe", "-sL", "--compressed", "--max-time", "180", "-A", UA, *args],
        check=False,
        capture_output=True,
    )


def resolve_cdn(imslp_id: int) -> str:
    page = f"https://imslp.org/wiki/Special:ImagefromIndex/{imslp_id}"
    res = curl(["-H", f"Cookie: {COOKIE}", page])
    text = res.stdout.decode("utf-8", "replace")
    match = re.search(r'data-id="([^"]+)"', text)
    if match:
        return html.unescape(match.group(1))
    raise RuntimeError(f"Sin CDN #{imslp_id}")


def download(folder: Path, imslp_id: int, name: str) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    dest = folder / name
    if dest.exists() and dest.stat().st_size > 500 and dest.read_bytes()[:5] == b"%PDF-":
        print(f"  ya esta {name}", flush=True)
        return
    try:
        url = resolve_cdn(imslp_id)
    except RuntimeError:
        url = f"https://imslp.org/wiki/Special:IMSLPDisclaimerAccept/{imslp_id}/nee"
        print(f"  #{imslp_id} -> {name} (disclaimer)", flush=True)
        curl(
            [
                "-H",
                f"Cookie: {COOKIE}",
                "-e",
                "https://imslp.org/",
                "-L",
                "-o",
                str(dest),
                url,
            ]
        )
    else:
        print(f"  #{imslp_id} -> {name}", flush=True)
        print(f"    {url}", flush=True)
        curl(["-e", "https://imslp.org/", "-o", str(dest), url])
    if not dest.exists() or dest.read_bytes()[:5] != b"%PDF-":
        page2 = f"https://imslp.org/wiki/Special:IMSLPDisclaimerAccept/{imslp_id}/nee"
        curl(
            [
                "-H",
                f"Cookie: {COOKIE}",
                "-e",
                "https://imslp.org/",
                "-L",
                "-o",
                str(dest),
                page2,
            ]
        )
    if not dest.exists() or dest.read_bytes()[:5] != b"%PDF-":
        if dest.exists():
            dest.unlink()
        raise RuntimeError(f"No bajo #{imslp_id}")
    print(f"    {dest.stat().st_size} bytes", flush=True)


def main() -> None:
    try:
        sys.stdout.reconfigure(line_buffering=True)  # type: ignore[attr-defined]
    except Exception:
        pass
    dest_dir = ROOT / FOLDER
    print(f"== {FOLDER} ==", flush=True)
    ok = 0
    for imslp_id, name in FILES:
        try:
            download(dest_dir, imslp_id, name)
            ok += 1
        except Exception as exc:
            print(f"  ERROR #{imslp_id}: {exc}", flush=True)
    print(f"DONE {ok}/{len(FILES)}", flush=True)


if __name__ == "__main__":
    main()
