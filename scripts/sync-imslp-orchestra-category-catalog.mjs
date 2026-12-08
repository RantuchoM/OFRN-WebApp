#!/usr/bin/env node
/**
 * Pasada A ampliada — Orquesta desde Category:For orchestra → imslp_catalog.
 *
 * Reanudable (scripts/.cache/imslp-orch-category/):
 *   done.txt + meta.json + progress.log
 * Upsert por lotes; [REPORT] cada 100 subidas.
 *
 *   node scripts/sync-imslp-orchestra-category-catalog.mjs --no-mail
 *   node scripts/sync-imslp-orchestra-category-catalog.mjs --delay-ms=180
 *   node scripts/sync-imslp-orchestra-category-catalog.mjs --reset-progress --no-mail
 *   node scripts/sync-imslp-orchestra-category-catalog.mjs --titles=Jota_Aragonesa_(Glinka,_Mikhail) --no-mail
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runOrchestraCategorySync } from "./lib/orchCategorySyncMain.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let val = m[2];
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[m[1]] == null || process.env[m[1]] === "") {
      process.env[m[1]] = val;
    }
  }
}
loadEnvFile(path.join(ROOT, ".env.local"));
loadEnvFile(path.join(ROOT, ".env"));

runOrchestraCategorySync().catch((e) => {
  console.error(e);
  process.exit(1);
});
