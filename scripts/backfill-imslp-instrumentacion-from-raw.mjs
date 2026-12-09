#!/usr/bin/env node
/**
 * Offline: rellena instrumentacion vacía desde instrumentation_raw
 * (mejora de imslpProseInstrToOfrn: "orchestra" → Orch, listados sin dígitos, etc.).
 *
 *   node scripts/backfill-imslp-instrumentacion-from-raw.mjs --no-mail
 *   node scripts/backfill-imslp-instrumentacion-from-raw.mjs --dry-run --limit=50
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { resolveInstrumentacion } from "./lib/imslpEnrichParse.mjs";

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

function argFlag(name) {
  return process.argv.includes(name);
}
function argValue(name, fallback = null) {
  const hit = process.argv.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : fallback;
}

async function main() {
  const dryRun = argFlag("--dry-run");
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const url =
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    "https://muxrbuivopnawnxlcjxq.supabase.co";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;
  if (!key) {
    console.error("Falta SUPABASE_ANON_KEY");
    process.exit(1);
  }
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("imslp_catalog")
      .select("id, work_title, instrumentation_raw, instrumentacion")
      .not("instrumentation_raw", "is", null)
      .or("instrumentacion.is.null,instrumentacion.eq.")
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data?.length) break;
    for (const r of data) {
      if (r.instrumentacion && String(r.instrumentacion).trim()) continue;
      if (/ENRICH_FAIL/i.test(r.instrumentation_raw || "")) continue;
      rows.push(r);
    }
    if (data.length < pageSize) break;
  }
  const targets = limit ? rows.slice(0, limit) : rows;
  console.log(
    `[backfill-instr] candidatas vacías: ${targets.length}${dryRun ? " (dry-run)" : ""}`,
  );

  let updated = 0;
  let stillEmpty = 0;
  const samples = [];
  for (const row of targets) {
    const next = resolveInstrumentacion(row.instrumentation_raw);
    if (!next) {
      stillEmpty += 1;
      continue;
    }
    if (samples.length < 12) {
      samples.push(
        `${row.work_title?.slice(0, 40)} | ${String(row.instrumentation_raw).slice(0, 40)} → ${next}`,
      );
    }
    if (dryRun) {
      updated += 1;
      continue;
    }
    const { error } = await supabase
      .from("imslp_catalog")
      .update({
        instrumentacion: next,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);
    if (error) throw error;
    updated += 1;
    if (updated % 200 === 0) {
      console.log(`[backfill-instr] updated=${updated} empty=${stillEmpty}`);
    }
  }

  console.log("OK backfill-instr");
  console.log(`Actualizados: ${updated}`);
  console.log(`Siguen vacíos: ${stillEmpty}`);
  for (const s of samples) console.log(" -", s);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
