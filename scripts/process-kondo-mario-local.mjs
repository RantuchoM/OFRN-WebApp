/**
 * Copia Super Mario Theme Song (cuarteto de vientos) desde Downloads → Para acomodar.
 *
 *   node scripts/process-kondo-mario-local.mjs --dry-run
 *   node scripts/process-kondo-mario-local.mjs
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from "fs";
import { join } from "path";
import { canonicalPartFilename } from "./lib/pdfPartsRenaming.mjs";
import {
  KONDO_MARIO_SOURCE_DEFAULT,
  KONDO_MARIO_WORK,
  PARA_ACOMODAR_ROOT,
} from "./lib/kondoMarioCatalog.mjs";

const dryRun = process.argv.includes("--dry-run");
const replaceFiles = process.argv.includes("--replace");

function foldName(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function findLocalFile(dir, wantedName) {
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir);
  const want = foldName(wantedName);
  return files.find((f) => foldName(f) === want) || null;
}

function copyWorkFiles(sourceDir, targetDir, work) {
  if (!existsSync(targetDir)) {
    if (dryRun) console.log(`  [MKDIR] ${targetDir}`);
    else mkdirSync(targetDir, { recursive: true });
  }

  for (const pdf of work.sourcePdfs || []) {
    const srcName = findLocalFile(sourceDir, pdf);
    if (!srcName) {
      console.warn(`  Fuente ausente: ${pdf}`);
      continue;
    }
    const rename = (work.renames || []).find(
      (r) => foldName(r.pdf) === foldName(pdf),
    );
    const destName = rename
      ? canonicalPartFilename(
          rename.instrument,
          work.workNumber,
          work.titulo,
          work.composerTag,
        )
      : srcName;
    const dst = join(targetDir, destName);
    if (existsSync(dst) && !replaceFiles) {
      console.log(`  OK: ${destName}`);
      continue;
    }
    if (dryRun) {
      console.log(`  [COPY] ${srcName} → ${destName}`);
      continue;
    }
    if (existsSync(dst) && replaceFiles) unlinkSync(dst);
    copyFileSync(join(sourceDir, srcName), dst);
    console.log(`  Copiado: ${srcName} → ${destName}`);
  }

  for (const extra of work.sourceExtras || []) {
    const srcName = findLocalFile(sourceDir, extra);
    if (!srcName) {
      console.warn(`  Extra ausente: ${extra}`);
      continue;
    }
    const rename = (work.extraRenames || []).find(
      (r) => foldName(r.from) === foldName(extra),
    );
    const destName = rename?.to || extra;
    const dst = join(targetDir, destName);
    if (existsSync(dst) && !replaceFiles) {
      console.log(`  OK extra: ${destName}`);
      continue;
    }
    if (dryRun) {
      console.log(`  [COPY extra] ${srcName} → ${destName}`);
      continue;
    }
    if (existsSync(dst) && replaceFiles) unlinkSync(dst);
    copyFileSync(join(sourceDir, srcName), dst);
    console.log(`  Extra: ${srcName} → ${destName}`);
  }
}

const work = KONDO_MARIO_WORK;
const sourceDir = KONDO_MARIO_SOURCE_DEFAULT;
const targetDir = join(PARA_ACOMODAR_ROOT, work.targetFolder);

console.log(dryRun ? "=== DRY RUN ===" : "=== APLICANDO ===");
console.log(`Fuente: ${sourceDir}`);
console.log(`Destino: ${targetDir}`);

if (!existsSync(sourceDir)) {
  throw new Error(`No existe ${sourceDir}`);
}
if (!existsSync(PARA_ACOMODAR_ROOT)) {
  throw new Error(`No existe ${PARA_ACOMODAR_ROOT}`);
}

copyWorkFiles(sourceDir, targetDir, work);

const pdfs = existsSync(targetDir)
  ? readdirSync(targetDir).filter((f) => /\.pdf$/i.test(f))
  : [];
const extras = existsSync(targetDir)
  ? readdirSync(targetDir).filter((f) => /\.mscz$/i.test(f))
  : [];
console.log(`\nListo. ${pdfs.length} PDFs | ${extras.length} MuseScore`);
if (pdfs.length) console.log(pdfs.map((f) => `  - ${f}`).join("\n"));
if (extras.length) console.log(extras.map((f) => `  - ${f}`).join("\n"));
