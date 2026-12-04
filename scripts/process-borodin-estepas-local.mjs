/**
 * Rename particellas Borodin — En las estepas del Asia Central (obra 3926).
 *   node scripts/process-borodin-estepas-local.mjs [--dry-run]
 */
import { existsSync, renameSync } from "fs";
import { join } from "path";
import { canonicalPartFilename } from "./lib/pdfPartsRenaming.mjs";
import {
  BORODIN_ESTEPAS_WORK,
  PARA_ACOMODAR_ROOT,
} from "./lib/borodinEstepasCatalog.mjs";

const dryRun = process.argv.includes("--dry-run");
const workDir = join(PARA_ACOMODAR_ROOT, BORODIN_ESTEPAS_WORK.targetFolder);
if (!existsSync(workDir)) throw new Error(`No se encuentra: ${workDir}`);

function targetName(instrument) {
  return canonicalPartFilename(
    instrument,
    BORODIN_ESTEPAS_WORK.workNumber,
    BORODIN_ESTEPAS_WORK.workTitleShort,
    BORODIN_ESTEPAS_WORK.composerTag,
  );
}

console.log(dryRun ? "=== DRY RUN ===" : "=== APLICANDO ===");
console.log(workDir);

for (const item of BORODIN_ESTEPAS_WORK.wholes) {
  const src = join(workDir, item.pdf);
  const dest = join(workDir, targetName(item.instrument));
  if (!existsSync(src)) {
    if (existsSync(dest)) {
      console.log(`  ok ${item.instrument}`);
      continue;
    }
    throw new Error(`Falta ${item.pdf}`);
  }
  if (dryRun) {
    console.log(`  [RENAME] ${item.instrument} ← ${item.pdf}`);
    continue;
  }
  renameSync(src, dest);
  console.log(`  ${item.instrument}`);
}

console.log("Listo");
