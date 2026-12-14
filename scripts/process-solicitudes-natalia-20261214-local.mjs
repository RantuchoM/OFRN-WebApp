/**
 * Rename canónico Turkish March Frackenpohl (obra 4040).
 *   node scripts/process-solicitudes-natalia-20261214-local.mjs --dry-run
 *   node scripts/process-solicitudes-natalia-20261214-local.mjs
 */
import { existsSync, readdirSync, renameSync } from "fs";
import { join } from "path";
import {
  PARA_ACOMODAR_ROOT,
  TURKISH_FRACKENPOHL_WORK,
} from "./lib/solicitudesNatalia20261214Catalog.mjs";
import { canonicalPartFilename } from "./lib/pdfPartsRenaming.mjs";

const dryRun = process.argv.includes("--dry-run");
const work = TURKISH_FRACKENPOHL_WORK;
const workDir = join(PARA_ACOMODAR_ROOT, work.targetFolder);

if (!existsSync(workDir)) {
  console.error(`No existe ${workDir}`);
  process.exit(1);
}

const pdfs = readdirSync(workDir).filter((f) => /\.pdf$/i.test(f));
console.log(`${work.targetFolder}: ${pdfs.length} PDFs`);

for (const file of pdfs) {
  const base = file.replace(/\.pdf$/i, "");
  const suffix = base.split(" - ").pop()?.trim();
  const instrument = work.renameBySuffix[suffix];
  if (!instrument) {
    console.warn(`  Sin mapeo de sufijo «${suffix}»: ${file}`);
    continue;
  }
  const target = canonicalPartFilename(
    instrument,
    work.workNumber,
    work.workTitle,
    work.composerTag,
  );
  if (file === target) {
    console.log(`  ok ${target}`);
    continue;
  }
  const src = join(workDir, file);
  const dst = join(workDir, target);
  if (existsSync(dst)) {
    console.warn(`  Colisión: ${file} → ${target}`);
    continue;
  }
  if (dryRun) console.log(`  [RENAME] ${file} → ${target}`);
  else {
    renameSync(src, dst);
    console.log(`  ${file} → ${target}`);
  }
}

console.log(
  dryRun
    ? "\nDry-run listo."
    : "\nListo. Esperá sync y corré generate-solicitudes-natalia-20261214-sync.mjs",
);