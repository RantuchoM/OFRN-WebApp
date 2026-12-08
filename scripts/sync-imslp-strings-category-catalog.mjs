#!/usr/bin/env node
/**
 * Pasada A — Cuerdas desde Category:For strings → imslp_catalog
 * (genre_bucket fijo = String Orchestra → pestaña Cuerdas).
 *
 * Reanudable: scripts/.cache/imslp-strings-category/
 *
 *   node scripts/sync-imslp-strings-category-catalog.mjs --no-mail
 *   node scripts/sync-imslp-strings-category-catalog.mjs --delay-ms=180
 *   node scripts/sync-imslp-strings-category-catalog.mjs --reset-progress --no-mail
 *   node scripts/sync-imslp-strings-category-catalog.mjs --titles="Adagietto_for_Strings_(Kajanus,_Robert)" --no-mail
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

runOrchestraCategorySync({
  category: "Category:For strings",
  cacheName: "imslp-strings-category",
  logPrefix: "strings-cat",
  fixedBucket: "String Orchestra",
  ua: "OFRN-IMSLP-Catalog/0.5 (OFRN WebApp; strings category sync)",
  arrCategory: "for strings (arr)",
  origCategory: "for strings",
  mailNombre: "Cloud Agent · IMSLP Cuerdas Categoría",
  mailTitulo: "[IMSLP Catálogo] Cuerdas Category — Pasada A fin",
  mailInstr: "For strings + Parts",
  mailComentarios:
    "Sync Category:For strings → bucket String Orchestra. Luego Pass B enriched_at IS NULL.",
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
