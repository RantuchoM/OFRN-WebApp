#!/usr/bin/env node
/**
 * Deduce instrumentacion OFRN desde la sección ===Parts=== / Scores and Parts
 * (File Name + File Description + Misc. Notes), con fallback a InstrDetail/prosa.
 *
 *   node scripts/backfill-imslp-instrumentacion-from-parts.mjs --no-mail
 *   node scripts/backfill-imslp-instrumentacion-from-parts.mjs --delay-ms=200 --limit=50
 *   node scripts/backfill-imslp-instrumentacion-from-parts.mjs --offline-only
 *   node scripts/backfill-imslp-instrumentacion-from-parts.mjs --also-generic
 *     (también reescribe Orch/Band/Str/Key genéricos si Parts aporta más)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  instrumentacionFromPartsEvidence,
  resolveInstrumentacion,
  resolveInstrumentacionWithParts,
} from "./lib/imslpEnrichParse.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const UA = "OFRN-IMSLP-Catalog/0.6 (OFRN WebApp; parts-to-organico)";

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
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function isGenericInstr(s) {
  return !s || /^(Orch|Band|Str|Key)$/i.test(String(s).trim());
}

function fromEditionsOffline(row) {
  const fileNames = [];
  const notes = [];
  for (const ed of row.editions || []) {
    for (const f of ed?.partsFiles || []) fileNames.push(f);
    for (const f of ed?.fileNames || []) fileNames.push(f);
    if (ed?.notes) notes.push(ed.notes);
  }
  const fromParts = instrumentacionFromPartsEvidence({
    fileNames,
    notes: notes.join(" | "),
  });
  const fromRaw = resolveInstrumentacion(row.instrumentation_raw || "");
  if (fromParts && (isGenericInstr(fromRaw) || fromParts.length >= (fromRaw || "").length)) {
    return fromParts;
  }
  return fromRaw || fromParts || "";
}

async function imslpParse(pageTitle) {
  const url = new URL("https://imslp.org/api.php");
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", pageTitle);
  url.searchParams.set("prop", "wikitext");
  url.searchParams.set("redirects", "1");
  url.searchParams.set("format", "json");
  let attempts = 0;
  while (true) {
    attempts += 1;
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        signal: AbortSignal.timeout(45000),
      });
      if (res.status === 429) {
        const err = new Error("IMSLP 429");
        err.code = 429;
        throw err;
      }
      if (!res.ok) throw new Error(`IMSLP HTTP ${res.status}`);
      const data = await res.json();
      if (data?.error) throw new Error(data.error.info || data.error.code);
      return {
        title: data?.parse?.title || pageTitle,
        wikitext: data?.parse?.wikitext?.["*"] || "",
      };
    } catch (e) {
      const msg = String(e?.message || e || "");
      const retryable =
        e?.code === 429 ||
        e?.name === "TimeoutError" ||
        e?.name === "AbortError" ||
        /429|timeout|aborted|fetch failed/i.test(msg);
      if (retryable && attempts < 5) {
        await sleep(900 * attempts);
        continue;
      }
      throw e;
    }
  }
}

async function fetchTargets(supabase, { alsoGeneric, limit }) {
  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    let q = supabase
      .from("imslp_catalog")
      .select(
        "id, imslp_page_title, work_title, instrumentation_raw, instrumentacion, editions",
      )
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (!alsoGeneric) {
      q = q.or("instrumentacion.is.null,instrumentacion.eq.");
    }
    const { data, error } = await q;
    if (error) throw error;
    if (!data?.length) break;
    for (const r of data) {
      if (/ENRICH_FAIL/i.test(r.instrumentation_raw || "")) continue;
      const cur = (r.instrumentacion || "").trim();
      if (!alsoGeneric && cur) continue;
      if (alsoGeneric && cur && !isGenericInstr(cur)) continue;
      rows.push(r);
    }
    if (data.length < pageSize) break;
  }
  return limit ? rows.slice(0, limit) : rows;
}

async function main() {
  const offlineOnly = argFlag("--offline-only");
  const alsoGeneric = argFlag("--also-generic");
  const delayMs = Math.max(
    100,
    parseInt(argValue("--delay-ms", "200"), 10) || 200,
  );
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const reportEvery = Math.max(
    25,
    parseInt(argValue("--report-every", "50"), 10) || 50,
  );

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

  const targets = await fetchTargets(supabase, { alsoGeneric, limit });
  console.log(
    `[parts→instr] targets=${targets.length}; offlineOnly=${offlineOnly}; alsoGeneric=${alsoGeneric}; delay=${delayMs}ms`,
  );

  let updated = 0;
  let offlineHits = 0;
  let fetchHits = 0;
  let stillEmpty = 0;
  let failed = 0;

  for (let i = 0; i < targets.length; i++) {
    const row = targets[i];
    const prev = (row.instrumentacion || "").trim();
    let next = fromEditionsOffline(row);

    if (
      !offlineOnly &&
      (!next || isGenericInstr(next) || (alsoGeneric && isGenericInstr(prev)))
    ) {
      try {
        const parsed = await imslpParse(row.imslp_page_title);
        next =
          resolveInstrumentacionWithParts(
            row.instrumentation_raw || "",
            parsed.wikitext,
            row.editions,
          ) || next;
        if (next && !isGenericInstr(next)) fetchHits += 1;
        await sleep(delayMs);
      } catch (e) {
        failed += 1;
        console.warn(
          `[fail] ${row.imslp_page_title}: ${e.message || e}`,
        );
      }
    } else if (next) {
      offlineHits += 1;
    }

    if (!next || next === prev) {
      if (!next) stillEmpty += 1;
      if ((i + 1) % reportEvery === 0) {
        console.log(
          `[parts→instr] ${i + 1}/${targets.length} upd=${updated} empty=${stillEmpty} fail=${failed} :: ${row.work_title?.slice(0, 40)}`,
        );
      }
      continue;
    }

    const { error } = await supabase
      .from("imslp_catalog")
      .update({
        instrumentacion: next,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);
    if (error) {
      failed += 1;
      console.warn(`[db] ${row.imslp_page_title}:`, error.message || error);
    } else {
      updated += 1;
      if (updated <= 15 || updated % reportEvery === 0) {
        console.log(
          `[ok] ${row.work_title?.slice(0, 42)} → ${next}`,
        );
      }
    }

    if ((i + 1) % reportEvery === 0) {
      console.log(
        `[parts→instr] ${i + 1}/${targets.length} upd=${updated} offline=${offlineHits} fetch=${fetchHits} empty=${stillEmpty} fail=${failed}`,
      );
    }
  }

  console.log("OK parts→instr");
  console.log(
    JSON.stringify(
      { updated, offlineHits, fetchHits, stillEmpty, failed, targets: targets.length },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
