/**
 * Detecta PDFs «score + partes» en las carpetas ya copiadas a «Para acomodar» y propone el corte
 * (SCORE y una parte por instrumento/silla) con scripts/lib/analyze_score_parts.py.
 *
 *   node scripts/analyze-ciclo-camara-nma-pdfs.mjs --organico cuarteto_cuerdas [--obra 3,5] [--write] [--min-pages 5]
 *
 * Con --write guarda las propuestas (confianza alta/media con al menos una parte) en
 * scripts/lib/cicloCamaraNmaSplits.json, que consume el pipeline (applyPostprocess). Las entradas ya marcadas
 * `"verificado": true` no se pisan. Revisar visualmente con scripts/lib/render_split_sheet.py antes de marcarlas.
 */
import { existsSync, readFileSync, writeFileSync } from "fs";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { folderNameFor, loadCatalog, localFolderFor, selectRows, walkLocal } from "./lib/cicloCamaraNmaProcess.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SPLITS_PATH = join(HERE, "lib", "cicloCamaraNmaSplits.json");
const argv = process.argv.slice(2);
const opt = (k, d = null) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const write = argv.includes("--write");
const minPages = Number(opt("--min-pages", 5));
const organico = opt("--organico");
if (!organico) {
  console.error("Falta --organico");
  process.exit(2);
}
const splits = existsSync(SPLITS_PATH) ? JSON.parse(readFileSync(SPLITS_PATH, "utf8")) : {};
const rows = selectRows(loadCatalog(), { organico, obra: opt("--obra") });

for (const row of rows) {
  if (row.mismaObraQue) continue;
  const dir = localFolderFor(folderNameFor(row));
  if (!existsSync(dir)) {
    console.log(`${row.id}: (sin carpeta local)`);
    continue;
  }
  const pdfs = walkLocal(dir).filter((f) => /\.pdf$/i.test(f.name) && !/^AUDIO\b/i.test(f.name) && !/^ORIGINAL - /i.test(f.name));
  for (const f of pdfs) {
    const r = spawnSync(
      process.env.PYTHON || "python",
      [join(HERE, "lib", "analyze_score_parts.py"), f.abs, "--title", row.titulo, "--author", row.autor_apellido, "--json"],
      { encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" }, maxBuffer: 64 * 1024 * 1024 },
    );
    let a;
    try {
      a = JSON.parse(r.stdout);
    } catch {
      console.log(`${row.id}: ${f.name}: ERROR análisis ${String(r.stderr).slice(0, 150)}`);
      continue;
    }
    const parts = a.proposal.filter((p) => p.instrument !== "SCORE");
    const tag = parts.length ? "DIVIDE" : a.pages > minPages ? "¿?" : "único";
    console.log(
      `${row.id}: [${tag}] ${f.name} · ${a.pages}p · conf ${a.confidence}` +
        (parts.length ? ` · ${a.proposal.map((p) => `${p.instrument} ${p.start}-${p.end}`).join(", ")}` : "") +
        (a.notes.length ? ` · ${a.notes.join("; ")}` : ""),
    );
    if (write && parts.length && ["alta", "media"].includes(a.confidence)) {
      if (splits[row.id]?.verificado) continue;
      splits[row.id] = { file: f.name, pages: a.pages, confianza: a.confidence, verificado: false, splits: a.proposal };
    }
  }
}
if (write) {
  writeFileSync(SPLITS_PATH, JSON.stringify(splits, null, 2) + "\n", "utf8");
  console.log(`\nManifiesto escrito: ${SPLITS_PATH} (${Object.keys(splits).length} obras)`);
}
