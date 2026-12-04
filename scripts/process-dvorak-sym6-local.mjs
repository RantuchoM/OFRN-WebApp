/**
 * Split + crop + rename Dvořák Sinfonía Nro. 6 Op. 60 (obra 3931).
 *   node scripts/process-dvorak-sym6-local.mjs --dry-run
 *   node scripts/process-dvorak-sym6-local.mjs
 */
import { execSync } from "child_process";
import { existsSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "fs";
import { join } from "path";
import { canonicalPartFilename } from "./lib/pdfPartsRenaming.mjs";
import {
  DVORAK_SYM6_WORK,
  PARA_ACOMODAR_ROOT,
} from "./lib/dvorakSym6Catalog.mjs";

const SPLIT_SCRIPT =
  process.env.SPLIT_PARTS_SCRIPT ||
  "c:\\Users\\marti\\Downloads\\Cursor - Proyectos\\scripts\\split_and_rename_parts.py";

const dryRun = process.argv.includes("--dry-run");
const workDir = join(PARA_ACOMODAR_ROOT, DVORAK_SYM6_WORK.targetFolder);
if (!existsSync(workDir)) throw new Error(`No se encuentra: ${workDir}`);

function targetName(instrument) {
  return canonicalPartFilename(
    instrument,
    DVORAK_SYM6_WORK.workNumber,
    DVORAK_SYM6_WORK.workTitleShort,
    DVORAK_SYM6_WORK.composerTag,
  );
}

function runSplit(split) {
  const pdfPath = join(workDir, split.pdf);
  if (!existsSync(pdfPath)) {
    // Ya procesado: verificar salidas canónicas
    const missing = split.parts.filter(
      (p) => !existsSync(join(workDir, targetName(p.instrument))),
    );
    if (!missing.length) {
      console.log(`  ok ${split.pdf} (ya dividido)`);
      return;
    }
    throw new Error(`Falta ${split.pdf}`);
  }
  if (dryRun) {
    console.log(
      `  [SPLIT] ${split.pdf} → ${split.parts.map((p) => `${p.instrument} (${p.start}-${p.end})`).join(", ")}`,
    );
    return;
  }
  const manifestPath = join(workDir, `${split.pdf}.manifest.json`);
  writeFileSync(manifestPath, JSON.stringify({ parts: split.parts }, null, 2));
  execSync(
    `python "${SPLIT_SCRIPT}" --work-dir "${workDir}" --input "${pdfPath}" --manifest "${manifestPath}" --split-only`,
    { stdio: "inherit" },
  );
  unlinkSync(pdfPath);
  unlinkSync(manifestPath);
  for (const p of split.parts) {
    const raw = [
      join(workDir, `${p.instrument} - raw split.pdf`),
      join(workDir, `${p.instrument}.pdf`),
    ].find((c) => existsSync(c));
    if (!raw) throw new Error(`Sin salida: ${p.instrument}`);
    renameSync(raw, join(workDir, targetName(p.instrument)));
    console.log(`  split ${p.instrument}`);
  }
}

function runCrop(crop) {
  runSplit({
    pdf: crop.pdf,
    parts: [{ instrument: crop.instrument, start: crop.start, end: crop.end }],
  });
}

function runWhole(item) {
  const src = join(workDir, item.pdf);
  const dest = join(workDir, targetName(item.instrument));
  if (!existsSync(src)) {
    if (existsSync(dest)) {
      console.log(`  ok ${item.instrument}`);
      return;
    }
    throw new Error(`Falta ${item.pdf}`);
  }
  if (dryRun) {
    console.log(`  [RENAME] ${item.instrument} ← ${item.pdf}`);
    return;
  }
  renameSync(src, dest);
  console.log(`  ${item.instrument}`);
}

console.log(dryRun ? "=== DRY RUN ===" : "=== APLICANDO ===");
console.log(workDir);

console.log("\n--- Splits ---");
for (const split of DVORAK_SYM6_WORK.splits) runSplit(split);

console.log("\n--- Crops ---");
for (const crop of DVORAK_SYM6_WORK.crops) runCrop(crop);

console.log("\n--- Wholes ---");
for (const item of DVORAK_SYM6_WORK.wholes) runWhole(item);

if (!dryRun) {
  for (const f of readdirSync(workDir)) {
    if (/\.manifest(\.template)?\.json$/i.test(f)) {
      unlinkSync(join(workDir, f));
      console.log(`  del ${f}`);
    }
  }
}

console.log("\nListo");
