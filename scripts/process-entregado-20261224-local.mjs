/**
 * Rename canónico de las dos obras Entregado (2026-12-24).
 *   node scripts/process-entregado-20261224-local.mjs --dry-run
 *   node scripts/process-entregado-20261224-local.mjs
 *   node scripts/process-entregado-20261224-local.mjs --archive
 */
import { existsSync, readdirSync, renameSync } from "fs";
import { join } from "path";
import {
  canonicalPartFilename,
  renameAudioFilesInFolder,
  renameFolderIfNeeded,
} from "./lib/pdfPartsRenaming.mjs";
import {
  ARCHIVO_ROOT,
  ENTREGADO_20261224,
  PARA_ACOMODAR_ROOT,
} from "./lib/entregado20261224Catalog.mjs";

const dryRun = process.argv.includes("--dry-run");
const archive = process.argv.includes("--archive");

function foldName(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function findLocalFile(dir, wantedName) {
  if (!existsSync(dir)) return null;
  const want = foldName(wantedName);
  return readdirSync(dir).find((f) => foldName(f) === want) || null;
}

function workDir(work) {
  const target = join(PARA_ACOMODAR_ROOT, work.targetFolder);
  if (existsSync(target)) return target;
  const source = join(PARA_ACOMODAR_ROOT, work.sourceFolder);
  if (existsSync(source)) return source;
  return null;
}

function processWork(work) {
  const sourcePath = join(PARA_ACOMODAR_ROOT, work.sourceFolder);
  const targetPath = join(PARA_ACOMODAR_ROOT, work.targetFolder);
  if (!existsSync(sourcePath) && !existsSync(targetPath)) {
    throw new Error(`No está la carpeta ${work.sourceFolder}`);
  }

  if (work.sourceFolder !== work.targetFolder && existsSync(sourcePath)) {
    if (dryRun) {
      console.log(`  [RENAME DIR] ${work.sourceFolder} → ${work.targetFolder}`);
    } else {
      renameFolderIfNeeded(
        PARA_ACOMODAR_ROOT,
        work.sourceFolder,
        work.targetFolder,
        false,
      );
    }
  }

  const dir = dryRun && existsSync(sourcePath) ? sourcePath : workDir(work);
  if (!dir) throw new Error(`Sin carpeta local para ${work.targetFolder}`);
  console.log(`\n=== ${work.targetFolder} ===`);
  console.log(dir);

  console.log("--- Rename PDFs ---");
  for (const rename of work.renames) {
    const destName = canonicalPartFilename(
      rename.instrument,
      work.workNumber,
      work.workTitle,
      work.composerTag,
    );
    const srcName =
      findLocalFile(dir, rename.pdf) || findLocalFile(dir, destName);
    if (!srcName) {
      console.warn(`  Ausente: ${rename.pdf}`);
      continue;
    }
    if (srcName === destName) {
      console.log(`  ok ${destName}`);
      continue;
    }
    const dst = join(dir, destName);
    if (existsSync(dst) && foldName(srcName) !== foldName(destName)) {
      throw new Error(`Colisión: ${destName}`);
    }
    if (dryRun) console.log(`  [RENAME] ${srcName} → ${destName}`);
    else {
      renameSync(join(dir, srcName), dst);
      console.log(`  ${srcName} → ${destName}`);
    }
  }

  console.log("--- Audio ---");
  const audio = renameAudioFilesInFolder(dir, { dryRun });
  for (const r of audio) {
    if (r.action === "rename") console.log(`  ${r.from} → ${r.to}`);
    else console.log(`  ${r.action} ${r.file || r.target}`);
  }

  if (!dryRun && work.expectedPdfs) {
    const n = readdirSync(dir).filter((f) => /\.pdf$/i.test(f)).length;
    if (n !== work.expectedPdfs) {
      console.warn(`  Esperaba ${work.expectedPdfs} PDFs, hay ${n}`);
    } else {
      console.log(`  ${n} PDFs canónicos`);
    }
  }
}

function archiveWork(work) {
  const src = join(PARA_ACOMODAR_ROOT, work.targetFolder);
  const destParent = join(ARCHIVO_ROOT, work.archiveFolder);
  const dest = join(destParent, work.targetFolder);
  if (!existsSync(src)) throw new Error(`No existe origen: ${src}`);
  if (existsSync(dest)) throw new Error(`Ya existe destino: ${dest}`);
  if (dryRun) {
    console.log(`  [ARCHIVE] ${src} → ${dest}`);
    return;
  }
  renameSync(src, dest);
  console.log(`Movida a ${dest} (mismo id de Drive)`);
}

console.log(dryRun ? "=== DRY RUN ===" : "=== APLICANDO ===");
if (archive) {
  for (const work of ENTREGADO_20261224) archiveWork(work);
} else {
  for (const work of ENTREGADO_20261224) processWork(work);
  console.log(
    "\nListo. Esperá sync de Drive y corré generate-entregado-20261224-sync.mjs",
  );
}
