/**
 * Crop score + rename Dvořák Czech Suite Op. 39 (obra 3938).
 *   node scripts/process-dvorak-czech-suite-local.mjs --dry-run
 *   node scripts/process-dvorak-czech-suite-local.mjs
 */
import { execSync } from "child_process";
import { existsSync, renameSync, unlinkSync, writeFileSync } from "fs";
import { join } from "path";
import { canonicalPartFilename } from "./lib/pdfPartsRenaming.mjs";
import {
  DVORAK_CZECH_SUITE_WORK,
  PARA_ACOMODAR_ROOT,
} from "./lib/dvorakCzechSuiteCatalog.mjs";

const SPLIT_SCRIPT =
  process.env.SPLIT_PARTS_SCRIPT ||
  "c:\\Users\\marti\\Downloads\\Cursor - Proyectos\\scripts\\split_and_rename_parts.py";

const dryRun = process.argv.includes("--dry-run");
const work = DVORAK_CZECH_SUITE_WORK;
const workDir = join(PARA_ACOMODAR_ROOT, work.targetFolder);
if (!existsSync(workDir)) throw new Error(`No se encuentra: ${workDir}`);

function targetName(instrument) {
  return canonicalPartFilename(
    instrument,
    work.workNumber,
    work.workTitleShort,
    work.composerTag,
  );
}

function runSplit(split) {
  const pdfPath = join(workDir, split.pdf);
  if (!existsSync(pdfPath)) {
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

console.log("\n--- Crops ---");
for (const crop of work.crops) runCrop(crop);

console.log("\n--- Wholes ---");
for (const item of work.wholes) runWhole(item);

console.log("\nListo");
