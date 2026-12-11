/**
 * Postproceso local (File Stream) de carpetas del Ciclo de Cámara NMA:
 *  - `mergeScore`:     une PDFs por movimiento en un único SCORE (scripts/lib/merge_pdfs.py)
 *  - división de PDFs «score + partes» en SCORE + una parte por silla/instrumento
 *    (scripts/lib/split_pdf_pages.py), según el manifiesto `cicloCamaraNmaSplits.json`
 *    (generado con scripts/analyze-ciclo-camara-nma-pdfs.mjs --write y verificado a mano) o el override `splitCombined`.
 *
 * Overrides (cicloCamaraNmaOverrides.mjs):
 *   mergeScore: ["Sub carpeta/archivo1.pdf", "Sub carpeta/archivo2.pdf", …]          (orden de los movimientos)
 *   splitCombined: { file: "nombre.pdf", pages?: N, parts: [{ instrument: "SCORE", start: 1, end: 12 }, { instrument: "Violín 1", start: 13, end: 16 }, …] }
 *   sinDividir: "motivo"  → no dividir este PDF aunque el manifiesto lo proponga (el motivo va a notas del catálogo)
 * Manifiesto cicloCamaraNmaSplits.json:
 *   { "<id fila>": { file, pages, confianza, verificado, splits: [{instrument,start,end}], nota? } }
 *
 * El PDF combinado original se conserva renombrado «ORIGINAL - <nombre>» (clasificado como «otro»; no es particella).
 * Muta `plan` (agrega ítems sintéticos kind score/parte con el nombre canónico) y devuelve el log de acciones.
 */
import { existsSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync } from "fs";
import { tmpdir } from "os";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { safeFileName } from "./pdfPartsRenaming.mjs";
import { composerTag, fileTitleFor, fileWorkNumberFor, walkLocal } from "./cicloCamaraNmaProcess.mjs";
import { fold } from "./cicloCamaraNmaDrive.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PY = process.env.PYTHON || "python";
export const SPLITS_PATH = join(HERE, "cicloCamaraNmaSplits.json");

export function loadSplits() {
  return existsSync(SPLITS_PATH) ? JSON.parse(readFileSync(SPLITS_PATH, "utf8")) : {};
}

const normPath = (p) => fold(String(p || "").replace(/\\/g, "/"));

export function pdfNameFor(row, instrument) {
  const title = fileTitleFor(row);
  const workNo = fileWorkNumberFor(row);
  const tag = composerTag(row);
  return safeFileName(workNo ? `${instrument} - ${title} - ${workNo} - ${tag}.pdf` : `${instrument} - ${title} - ${tag}.pdf`);
}

function python(args) {
  const r = spawnSync(PY, args, { encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  return { ok: r.status === 0, out: `${r.stdout || ""}${r.stderr || ""}`.trim() };
}

function syntheticItem(name, kind, instrument) {
  return { file: { name, path: name, dir: "", mimeType: "application/pdf", synthetic: true }, kind, instrument, targetName: name, warnings: [] };
}

/** Especificación de división para la fila (override > manifiesto), o null. */
export function splitSpecFor(row, ov) {
  if (ov.sinDividir) return null;
  if (ov.splitCombined) {
    const s = ov.splitCombined;
    return { file: s.file, pages: s.pages ?? null, parts: s.parts };
  }
  const m = loadSplits()[row.id];
  if (m && m.splits?.some((p) => p.instrument !== "SCORE")) return { file: m.file, pages: m.pages ?? null, parts: m.splits };
  return null;
}

/** @returns {Array<{action:string, detail:string, warning?:string}>} */
export function applyPostprocess(row, ov, plan, localDir) {
  const log = [];
  let local = walkLocal(localDir);

  // mergeSplit: un PDF «score + partes» por movimiento → SCORE y una parte por silla, cada una unida (en orden de movimientos)
  if (ov.mergeSplit?.sources?.length) {
    const sources = ov.mergeSplit.sources;
    const instruments = [...new Set(sources.flatMap((s) => s.parts.map((p) => p.instrument)))];
    const abs = [];
    for (const s of sources) {
      const hit = local.find((l) => normPath(join(l.dir, l.name)) === normPath(s.file));
      if (!hit) {
        log.push({ action: "merge-split-error", detail: `no se encontró localmente «${s.file}»`, warning: `mergeSplit: falta «${s.file}»` });
        return log;
      }
      abs.push(hit.abs);
    }
    const tmp = mkdtempSync(join(tmpdir(), "nma-mergesplit-"));
    for (const inst of instruments) {
      const target = pdfNameFor(row, inst);
      const dst = join(localDir, target);
      if (existsSync(dst) && statSync(dst).size > 0) {
        log.push({ action: "merge-split-ya-existe", detail: target });
      } else {
        const pieces = [];
        for (let i = 0; i < sources.length; i++) {
          const p = sources[i].parts.find((x) => x.instrument === inst);
          if (!p) continue;
          const piece = join(tmp, `${inst.replace(/\W+/g, "_")}_${i}.pdf`);
          const args = [join(HERE, "split_pdf_pages.py"), abs[i], piece, String(p.start), String(p.end)];
          if (sources[i].pages) args.push(String(sources[i].pages));
          const r = python(args);
          if (!r.ok) {
            log.push({ action: "merge-split-error", detail: `${inst} (${sources[i].file}): ${r.out}`, warning: `mergeSplit ${inst}: ${r.out}` });
            return log;
          }
          pieces.push(piece);
        }
        const r = python([join(HERE, "merge_pdfs.py"), dst, ...pieces]);
        log.push({ action: r.ok ? "merge-split" : "merge-split-error", detail: `${target} · ${r.out}`, ...(r.ok ? {} : { warning: `mergeSplit ${inst}: ${r.out}` }) });
        if (!r.ok) return log;
      }
      plan.push(syntheticItem(target, inst === "SCORE" ? "score" : "parte", inst));
    }
    rmSync(tmp, { recursive: true, force: true });
    for (const it of plan) {
      if (!it.file.synthetic && instruments.some((inst) => fold(pdfNameFor(row, inst)) === fold(it.file.name))) {
        it.kind = "otro"; // ya renombrado en una pasada anterior: lo reemplaza el ítem sintético del mismo nombre
        it.warnings = ["ignorado por override: reemplazado por el ítem generado por mergeSplit"];
      } else if (!it.file.synthetic && sources.some((s) => normPath(s.file) === normPath(it.file.path || it.file.name))) {
        it.kind = "otro";
        it.warnings = ["ignorado por override: PDF de movimiento dividido y unido por silla (se conserva el original)"];
      }
    }
    return log;
  }

  if (ov.mergeScore?.length) {
    const target = pdfNameFor(row, "SCORE");
    const dst = join(localDir, target);
    const inputs = [];
    for (const rel of ov.mergeScore) {
      const hit = local.find((l) => normPath(join(l.dir, l.name)) === normPath(rel));
      if (!hit) {
        log.push({ action: "merge-error", detail: `no se encontró localmente «${rel}»`, warning: `mergeScore: falta «${rel}»` });
        return log;
      }
      inputs.push(hit.abs);
    }
    if (existsSync(dst) && statSync(dst).size > 0) {
      log.push({ action: "merge-ya-existe", detail: target });
    } else {
      const r = python([join(HERE, "merge_pdfs.py"), dst, ...inputs]);
      log.push({ action: r.ok ? "merge" : "merge-error", detail: r.out, ...(r.ok ? {} : { warning: `mergeScore falló: ${r.out}` }) });
      if (!r.ok) return log;
    }
    for (const it of plan) {
      if (ov.mergeScore.some((rel) => normPath(rel) === normPath(it.file.path || it.file.name))) {
        it.kind = "otro";
        it.warnings = ["ignorado por override: PDF de movimiento unido en el SCORE (se conserva el original)"];
      }
    }
    plan.push(syntheticItem(target, "score"));
    return log;
  }

  const spec = splitSpecFor(row, ov);
  if (spec) {
    const scoreName = pdfNameFor(row, "SCORE");
    const base = spec.file.replace(/^ORIGINAL - /i, "");
    // el original puede estar con su nombre de origen, ya renombrado a SCORE (pasada anterior) o ya como ORIGINAL - …
    // (orden: ORIGINAL - … antes que scoreName, porque scoreName también es el SCORE ya dividido de una pasada anterior)
    const cands = [spec.file, `ORIGINAL - ${base}`, `ORIGINAL - ${scoreName}`, scoreName];
    let src = null;
    for (const c of cands) {
      src = local.find((l) => fold(l.name) === fold(c));
      if (src) break;
    }
    if (!src) {
      log.push({ action: "split-error", detail: `no se encontró «${spec.file}»`, warning: `división: no se encontró «${spec.file}» en la carpeta local` });
      return log;
    }
    // conservar el original como «ORIGINAL - …» (libera el nombre SCORE para la partitura dividida)
    if (!/^ORIGINAL - /i.test(src.name)) {
      const kept = join(dirname(src.abs), `ORIGINAL - ${src.name}`);
      if (!existsSync(kept)) renameSync(src.abs, kept);
      log.push({ action: "original-conservado", detail: `${src.name} → ORIGINAL - ${src.name}` });
      src = { ...src, name: `ORIGINAL - ${src.name}`, abs: kept };
    }
    // el ítem del plan que representaba al combinado (SCORE por nombre de origen o ya renombrado) deja de ser particella
    for (const it of plan) {
      if (!it.file.synthetic && (it.kind === "score" || fold(it.file.name) === fold(spec.file) || fold(it.file.name) === fold(base))) {
        it.kind = "otro";
        it.warnings = ["ignorado por override: original combinado ya dividido por silla, se conserva (ORIGINAL - …)"];
      }
    }
    for (const p of spec.parts) {
      const target = pdfNameFor(row, p.instrument);
      const dst = join(localDir, target);
      if (existsSync(dst) && statSync(dst).size > 0) {
        log.push({ action: "split-ya-existe", detail: target });
      } else {
        // `ranges: "1-11,22-27"` → páginas no contiguas (p. ej. partitura o parte repartida por movimientos)
        const args = p.ranges
          ? [join(HERE, "split_pdf_pages.py"), src.abs, dst, String(p.ranges)]
          : [join(HERE, "split_pdf_pages.py"), src.abs, dst, String(p.start), String(p.end)];
        if (spec.pages) args.push(String(spec.pages));
        const r = python(args);
        log.push({ action: r.ok ? "split" : "split-error", detail: `${target} · ${r.out}`, ...(r.ok ? {} : { warning: `split ${p.instrument}: ${r.out}` }) });
        if (!r.ok) return log;
      }
      plan.push(syntheticItem(target, p.instrument === "SCORE" ? "score" : "parte", p.instrument));
    }
  }
  return log;
}
