#!/usr/bin/env node
/**
 * Pasada C — refine offline (solistas OFRN + ranking ediciones).
 * No re-scrape IMSLP; usa instrumentation_raw / editions de Pasada B.
 *
 *   SUPABASE_ANON_KEY=... node scripts/refine-imslp-catalog-pass-c.mjs
 *   node scripts/refine-imslp-catalog-pass-c.mjs --limit=50 --no-mail
 *   node scripts/refine-imslp-catalog-pass-c.mjs --dry-run
 *
 * Mail Archivo: solo final (salvo --no-mail).
 * Spec: docs/specs/imslp-catalog-repertorio.md (Pasada C).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { refinePassCRow } from "./lib/imslpPassC.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ARCHIVO_EMAIL = "ofrn.archivo@gmail.com";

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

async function sendFinalMail(supabase, extras) {
  const titulo = `[IMSLP Catálogo] Pasada C — fin`;
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: "Cloud Agent · Catálogo IMSLP C",
      gira: null,
      detalle: {
        titulo,
        compositores: "—",
        instrumentacion: "—",
        estado: "Informe",
        observaciones: extras,
        comentarios:
          "Informe automático Pasada C (solistas en orgánico + ranking ediciones).",
      },
    },
  });
  if (error) {
    console.warn("[mail] fail:", error.message || error);
    return false;
  }
  console.log(`[mail] enviado a ${ARCHIVO_EMAIL}: ${titulo}`);
  return true;
}

async function fetchAllRows(supabase, limit) {
  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1;
    const { data, error } = await supabase
      .from("imslp_catalog")
      .select(
        "id, work_title, genre_bucket, instrumentation_raw, instrumentacion, editions",
      )
      .order("id", { ascending: true })
      .range(from, to);
    if (error) throw error;
    if (!data?.length) break;
    rows.push(...data);
    if (limit && rows.length >= limit) return rows.slice(0, limit);
    if (data.length < pageSize) break;
  }
  return limit ? rows.slice(0, limit) : rows;
}

async function main() {
  const noMail = argFlag("--no-mail");
  const dryRun = argFlag("--dry-run");
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const reportEvery = Math.max(
    50,
    parseInt(argValue("--report-every", "150"), 10) || 150,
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

  const rows = await fetchAllRows(supabase, limit);
  console.log(`[pass-c] filas: ${rows.length}${dryRun ? " (dry-run)" : ""}`);

  let changedSolo = 0;
  let changedEd = 0;
  let withSolo = 0;
  let updated = 0;
  let failed = 0;
  const samples = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    try {
      if (/ENRICH_FAIL/i.test(row.instrumentation_raw || "")) {
        continue;
      }
      const refined = refinePassCRow(row);
      if (refined.soloists.length) withSolo += 1;
      if (refined.changedSolo) changedSolo += 1;
      if (refined.changedEd) changedEd += 1;

      if (
        samples.length < 8 &&
        refined.soloists.length &&
        refined.changedSolo
      ) {
        samples.push(
          `${row.id} ${row.work_title?.slice(0, 40)} → ${refined.instrumentacion}`,
        );
      }

      if (!dryRun && (refined.changedSolo || refined.changedEd)) {
        const { error } = await supabase
          .from("imslp_catalog")
          .update({
            instrumentacion: refined.instrumentacion,
            editions: refined.editions,
            updated_at: new Date().toISOString(),
          })
          .eq("id", row.id);
        if (error) throw error;
        updated += 1;
      }

      const n = i + 1;
      if (n % reportEvery === 0 || n === rows.length) {
        console.log(
          `[pass-c] ${n}/${rows.length} updated=${updated} soloChanges=${changedSolo} edChanges=${changedEd} withSolo=${withSolo}`,
        );
      }
    } catch (e) {
      failed += 1;
      console.warn(`[fail] id=${row.id}:`, e.message || e);
    }
  }

  console.log("Samples solistas:");
  for (const s of samples) console.log(" ", s);

  const summary = [
    `Filas: ${rows.length}`,
    `Updates: ${updated}`,
    `Cambios orgánico (solistas): ${changedSolo}`,
    `Filas con solista detectado: ${withSolo}`,
    `Cambios ranking ediciones: ${changedEd}`,
    `Fallos: ${failed}`,
    dryRun ? "DRY-RUN (sin escribir BD)" : "Escrito en BD",
    `UTC: ${new Date().toISOString()}`,
    samples.length ? `Ejemplos:\n${samples.join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  console.log("OK pasada C\n" + summary);

  if (!noMail && !dryRun) {
    await sendFinalMail(supabase, summary);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
