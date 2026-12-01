/**
 * Split Puttin brass quintet + flatten/rename Danzón y Christmas Festival [sexteto].
 *   node scripts/process-solicitudes-20261201-local.mjs --dry-run
 *   node scripts/process-solicitudes-20261201-local.mjs
 */
import { execSync } from "child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  unlinkSync,
  writeFileSync,
  rmSync,
} from "fs";
import { join } from "path";
import {
  CHRISTMAS_SEXTETO_WORK,
  DANZON_WORK,
  PARA_ACOMODAR_ROOT,
  PUTTIN_WORK,
} from "./lib/solicitudes20261201Catalog.mjs";
import {
  renameFolderIfNeeded,
  renamePdfFilesInFolder,
} from "./lib/pdfPartsRenaming.mjs";

const SPLIT_SCRIPT =
  process.env.SPLIT_PARTS_SCRIPT ||
  "c:\\Users\\marti\\Downloads\\Cursor - Proyectos\\scripts\\split_and_rename_parts.py";

const dryRun = process.argv.includes("--dry-run");

function flattenPdfSubdirs(workDir) {
  const moved = [];
  for (const entry of readdirSync(workDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".")) continue;
    const sub = join(workDir, entry.name);
    for (const file of readdirSync(sub)) {
      if (!/\.pdf$/i.test(file)) continue;
      const src = join(sub, file);
      const dst = join(workDir, file);
      if (existsSync(dst)) {
        if (dryRun) {
          console.log(`  [SKIP DUP] ${entry.name}/${file}`);
        } else {
          unlinkSync(src);
          console.log(`  borrado duplicado ${entry.name}/${file}`);
        }
        continue;
      }
      if (dryRun) console.log(`  [MOVE] ${entry.name}/${file} → .`);
      else {
        renameSync(src, dst);
        moved.push(file);
      }
    }
    if (!dryRun) {
      const left = readdirSync(sub);
      if (!left.length) rmSync(sub, { recursive: true, force: true });
    }
  }
  return moved;
}

function runSplit(workDir, split) {
  const pdfPath = join(workDir, split.pdf);
  if (!existsSync(pdfPath)) {
    console.warn(`  Omitido (no existe): ${split.pdf}`);
    return;
  }
  const manifest = { parts: split.parts };
  const manifestPath = join(workDir, `${split.pdf}.manifest.json`);
  if (dryRun) {
    console.log(
      `  [SPLIT] ${split.pdf} → ${split.parts
        .map((p) => `${p.instrument} (${p.start}-${p.end})`)
        .join(", ")}`,
    );
    return;
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  execSync(
    `python "${SPLIT_SCRIPT}" --work-dir "${workDir}" --input "${pdfPath}" --manifest "${manifestPath}" --split-only`,
    { stdio: "inherit" },
  );
  unlinkSync(pdfPath);
  unlinkSync(manifestPath);
}

function preRenameHints(workDir, hints = {}) {
  for (const [from, instrument] of Object.entries(hints)) {
    const src = join(workDir, from);
    if (!existsSync(src)) continue;
    const dst = join(workDir, `${instrument} - temp.pdf`);
    if (dryRun) {
      console.log(`  [HINT] ${from} → ${instrument}`);
      continue;
    }
    if (existsSync(dst)) unlinkSync(dst);
    renameSync(src, dst);
  }
}

function processWork(work, { split = false } = {}) {
  const sourcePath = join(PARA_ACOMODAR_ROOT, work.sourceFolder);
  const targetPath = join(PARA_ACOMODAR_ROOT, work.targetFolder);
  if (!existsSync(sourcePath) && !existsSync(targetPath)) {
    throw new Error(`No está la carpeta ${work.sourceFolder}`);
  }

  if (work.sourceFolder !== work.targetFolder) {
    if (dryRun) {
      console.log(
        `  [RENAME DIR] ${work.sourceFolder} → ${work.targetFolder}`,
      );
    } else {
      renameFolderIfNeeded(
        PARA_ACOMODAR_ROOT,
        work.sourceFolder,
        work.targetFolder,
        false,
      );
    }
  }

  const workDir = existsSync(targetPath) ? targetPath : sourcePath;
  console.log(`\n=== ${work.targetFolder} ===`);
  console.log(workDir);

  if (work.flattenSubdirs) {
    console.log("--- Aplanar subcarpetas ---");
    flattenPdfSubdirs(workDir);
  }

  if (split && work.splits?.length) {
    console.log("--- Split ---");
    for (const s of work.splits) runSplit(workDir, s);
  }

  if (work.renameHints) {
    console.log("--- Hints ---");
    preRenameHints(workDir, work.renameHints);
  }

  const meta = {
    workNumber: work.workNumber,
    workTitle: work.workTitle,
    composerTag: work.composerTag,
  };
  console.log("--- Rename ---");
  const results = renamePdfFilesInFolder(workDir, meta, { dryRun });
  for (const r of results) {
    if (r.action === "rename") console.log(`  ${r.from} → ${r.to}`);
    else if (r.action === "ok") console.log(`  ok ${r.file}`);
    else console.log(`  ${r.action} ${r.file || r.from}`);
  }

  if (!dryRun && work.expectedPdfs) {
    const n = readdirSync(workDir).filter((f) => /\.pdf$/i.test(f)).length;
    if (n !== work.expectedPdfs) {
      console.warn(`  Esperaba ${work.expectedPdfs} PDFs, hay ${n}`);
    } else {
      console.log(`  ${n} PDFs canónicos`);
    }
  }
}

console.log(dryRun ? "=== DRY RUN ===" : "=== APLICANDO ===");
if (!existsSync(PARA_ACOMODAR_ROOT)) {
  mkdirSync(PARA_ACOMODAR_ROOT, { recursive: true });
}

processWork(DANZON_WORK);
processWork(PUTTIN_WORK, { split: true });
processWork(CHRISTMAS_SEXTETO_WORK);

console.log("\nListo. Esperá sync de Drive y corré generate-solicitudes-20261201-sync.mjs");
