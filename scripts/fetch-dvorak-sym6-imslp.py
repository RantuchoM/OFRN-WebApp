"""Descarga Sinfonía Nro. 6 Op.60 (Dvořák) desde IMSLP → Para acomodar.

Set Simrock/Kalmus Orchestra Parts Project + score Simrock #26977.
Uso: python -u scripts/fetch-dvorak-sym6-imslp.py
"""
from __future__ import annotations

import html
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(r"H:\Mi unidad\Archivo General OFRN\Para acomodar")
FOLDER = "Dvorak, A. - Sinfonia Nro 6, Op. 60"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
COOKIE = "redirectPassed=1; imslpdisclaimeraccepted=yes"

# Score Simrock + partes OPP (publicadas como Symphony No.1)
FILES: list[tuple[int, str]] = [
    (26977, "IMSLP26977-SCORE.pdf"),
    (43262, "IMSLP43262-Flute.pdf"),
    (43263, "IMSLP43263-Oboe.pdf"),
    (20013, "IMSLP20013-Clarinet.pdf"),
    (43264, "IMSLP43264-Bassoon.pdf"),
    (43265, "IMSLP43265-Horn.pdf"),
    (43266, "IMSLP43266-Trumpet.pdf"),
    (43267, "IMSLP43267-TromboneTuba.pdf"),
    (19923, "IMSLP19923-Timpani.pdf"),
    (43268, "IMSLP43268-Violin1.pdf"),
    (43269, "IMSLP43269-Violin2.pdf"),
    (43270, "IMSLP43270-Viola.pdf"),
    (27318, "IMSLP27318-CelloBass.pdf"),
]


def curl(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(
        ["curl.exe", "-sL", "--compressed", "--max-time", "120", "-A", UA, *args],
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
    if dest.exists() and dest.stat().st_size > 1000 and dest.read_bytes()[:5] == b"%PDF-":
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
