"""Descarga Borodin — En las estepas del Asia Central (IMSLP Bobo CC0 + score).

Uso: python -u scripts/fetch-borodin-estepas-imslp.py
"""
from __future__ import annotations

import html
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(r"H:\Mi unidad\Archivo General OFRN\Para acomodar")
FOLDER = "Borodin, A. - En las estepas del Asia Central"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
COOKIE = "redirectPassed=1; imslpdisclaimeraccepted=yes"

# Score + partes tipográficas Richard Steele Bobo (CC0), ya separadas
FILES: list[tuple[int, str]] = [
    (1016329, "IMSLP1016329-SCORE.pdf"),
    (1016445, "IMSLP1016445-Flute1.pdf"),
    (1016446, "IMSLP1016446-Flute2.pdf"),
    (1016447, "IMSLP1016447-Oboe.pdf"),
    (1016448, "IMSLP1016448-EnglishHorn.pdf"),
    (1016449, "IMSLP1016449-Clarinet1.pdf"),
    (1016450, "IMSLP1016450-Clarinet2.pdf"),
    (1016451, "IMSLP1016451-Bassoon1.pdf"),
    (1016452, "IMSLP1016452-Bassoon2.pdf"),
    (1016453, "IMSLP1016453-Horn1.pdf"),
    (1016454, "IMSLP1016454-Horn2.pdf"),
    (1016455, "IMSLP1016455-Horn3.pdf"),
    (1016456, "IMSLP1016456-Horn4.pdf"),
    (1016457, "IMSLP1016457-Trumpet1.pdf"),
    (1016458, "IMSLP1016458-Trumpet2.pdf"),
    (1016459, "IMSLP1016459-Trombone1.pdf"),
    (1016460, "IMSLP1016460-Trombone2.pdf"),
    (1016461, "IMSLP1016461-Trombone3.pdf"),
    (1016337, "IMSLP1016337-Timpani.pdf"),
    (1016338, "IMSLP1016338-Violin1.pdf"),
    (1016339, "IMSLP1016339-Violin2.pdf"),
    (1016340, "IMSLP1016340-Viola.pdf"),
    (1016341, "IMSLP1016341-Cello.pdf"),
    (1016342, "IMSLP1016342-Bass.pdf"),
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
