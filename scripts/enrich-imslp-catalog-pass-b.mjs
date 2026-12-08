#!/usr/bin/env node
/**
 * Pasada B — Enrich de imslp_catalog (por ficha IMSLP).
 * - InstrDetail → instrumentacion OFRN (tutti shorthand; solistas aparte = Pasada C)
 * - duración, tonalidad, opus
 * - titulo_programa (HTML) + work_title españolizado
 * - copyright fino (WorkNonPD-*)
 * - hasta 3 ediciones (score/partes) candidatas
 * - Reanudable: solo filas con enriched_at IS NULL (o --force)
 * - Mail a ofrn.archivo@gmail.com: solo al final por defecto; cada N con --progress-mail
 *
 * Pasada C (no implementada aquí): solistas marcados aparte del tutti —
 * ver docs/specs/imslp-catalog-repertorio.md («Reglas de producto (pasada C — orgánico / solistas)»).
 *
 * Uso:
 *   SUPABASE_URL=... SUPABASE_ANON_KEY=... node scripts/enrich-imslp-catalog-pass-b.mjs
 *   node scripts/enrich-imslp-catalog-pass-b.mjs --report-every=100 --delay-ms=300
 *   node scripts/enrich-imslp-catalog-pass-b.mjs --limit=20 --no-mail
 *   node scripts/enrich-imslp-catalog-pass-b.mjs --progress-mail   # mails cada N (off por defecto)
 *   node scripts/enrich-imslp-catalog-pass-b.mjs --force
 *
 * Por defecto: sin mails de progreso; solo mail final a ofrn.archivo@gmail.com
 * (salvo --no-mail).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { enrichFromWikitext } from "./lib/imslpEnrichParse.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ARCHIVO_EMAIL = "ofrn.archivo@gmail.com";
const UA = "OFRN-IMSLP-Catalog/0.2 (OFRN WebApp; archival enrich)";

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

async function imslpParse(pageTitle) {
  const url = new URL("https://imslp.org/api.php");
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", pageTitle);
  url.searchParams.set("prop", "wikitext|categories");
  url.searchParams.set("format", "json");
  url.searchParams.set("redirects", "1");
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    signal: AbortSignal.timeout(45000),
  });
  if (res.status === 429) {
    const err = new Error("IMSLP rate limit 429");
    err.code = 429;
    throw err;
  }
  if (!res.ok) throw new Error(`IMSLP HTTP ${res.status}`);
  const data = await res.json();
  if (data?.error) throw new Error(`IMSLP API: ${data.error.info || data.error.code}`);
  return {
    title: data?.parse?.title || pageTitle,
    wikitext: data?.parse?.wikitext?.["*"] || "",
    categories: data?.parse?.categories || [],
  };
}

async function sendProgressMail(supabase, { processed, total, phase, extras }) {
  const titulo = `[IMSLP Catálogo] Pasada B — ${processed}/${total} (${phase})`;
  const observaciones = [
    `Fase: ${phase}`,
    `Progreso: ${processed} / ${total}`,
    extras || "",
    `UTC: ${new Date().toISOString()}`,
  ]
    .filter(Boolean)
    .join("\n");
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: "Cloud Agent · Catálogo IMSLP B",
      gira: null,
      detalle: {
        titulo,
        compositores: "—",
        instrumentacion: "—",
        estado: "Informe",
        observaciones,
        comentarios:
          "Informe automático Pasada B (enrich: orgánico, duración, copyright, ediciones).",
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

async function fetchPendingRows(supabase, { force, limit, genreBucket }) {
  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    let q = supabase
      .from("imslp_catalog")
      .select(
        "id, imslp_page_title, work_title, work_title_alt, has_parts, composer_label, genre_bucket",
      )
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (!force) q = q.is("enriched_at", null);
    if (genreBucket) q = q.eq("genre_bucket", genreBucket);
    const { data, error } = await q;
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
  const progressMail = argFlag("--progress-mail");
  const force = argFlag("--force");
  const reportEvery = Math.max(
    25,
    parseInt(argValue("--report-every", "100"), 10) || 100,
  );
  const delayMs = Math.max(
    100,
    parseInt(argValue("--delay-ms", "300"), 10) || 300,
  );
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const genreBucket = argValue("--genre-bucket", null);

  const url =
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    "https://muxrbuivopnawnxlcjxq.supabase.co";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.IMSLP_SYNC_ANON_KEY;

  if (!key) {
    console.error("Falta SUPABASE_ANON_KEY / SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const rows = await fetchPendingRows(supabase, { force, limit, genreBucket });
  console.log(
    `[pass-b] pendientes: ${rows.length}${force ? " (force)" : ""}${genreBucket ? ` bucket=${genreBucket}` : ""}; delay=${delayMs}ms; reportEvery=${reportEvery}`,
  );

  if (!rows.length) {
    console.log("Nada para enriquecer.");
    return;
  }

  if (!noMail && progressMail) {
    await sendProgressMail(supabase, {
      processed: 0,
      total: rows.length,
      phase: "inicio",
      extras: `Empieza enrich de ${rows.length} fichas IMSLP.`,
    });
  }

  let ok = 0;
  let failed = 0;
  let withInstr = 0;
  let withDuration = 0;
  let withEditions = 0;
  let nonPd = 0;
  const errors = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const n = i + 1;
    try {
      let parsed;
      let attempts = 0;
      while (true) {
        attempts += 1;
        try {
          parsed = await imslpParse(row.imslp_page_title);
          break;
        } catch (e) {
          if (
            (e.code === 429 ||
              e?.name === "TimeoutError" ||
              e?.name === "AbortError" ||
              /429|timeout|aborted|fetch/i.test(String(e?.message || e))) &&
            attempts < 5
          ) {
            const wait = delayMs * attempts * 3;
            console.warn(`[retry] ${row.imslp_page_title} (${attempts}) wait ${wait}ms`);
            await sleep(wait);
            continue;
          }
          throw e;
        }
      }

      if (!parsed.wikitext || parsed.wikitext.length < 40) {
        throw new Error("wikitext vacío / redirect roto");
      }

      const enrich = enrichFromWikitext(parsed.wikitext, parsed.categories, row);
      const now = new Date().toISOString();
      const patch = {
        ...enrich,
        enriched_at: now,
        updated_at: now,
      };

      const { error } = await supabase
        .from("imslp_catalog")
        .update(patch)
        .eq("id", row.id);
      if (error) throw error;

      ok += 1;
      if (enrich.instrumentacion) withInstr += 1;
      if (enrich.duration_seconds) withDuration += 1;
      if (enrich.editions?.length) withEditions += 1;
      if (/NON-PD/i.test(enrich.copyright_status || "")) nonPd += 1;

      if (n % 25 === 0 || n === rows.length) {
        console.log(
          `[enrich] ${n}/${rows.length} ok=${ok} fail=${failed} instr=${withInstr} dur=${withDuration} ed=${withEditions} nonpd=${nonPd} :: ${row.composer_label} — ${enrich.work_title}`,
        );
      }
    } catch (e) {
      failed += 1;
      const msg = e?.message || String(e);
      errors.push(`${row.id} ${row.imslp_page_title}: ${msg}`);
      console.warn(`[fail] ${row.imslp_page_title}: ${msg}`);
      // Páginas inexistentes / irrecuperables: marcar enriched_at para no reintentar en cada resume
      if (/doesn't exist|missing|wikitext vacío/i.test(msg)) {
        const now = new Date().toISOString();
        await supabase
          .from("imslp_catalog")
          .update({
            enriched_at: now,
            updated_at: now,
            instrumentation_raw: `ENRICH_FAIL: ${msg}`.slice(0, 500),
          })
          .eq("id", row.id);
      }
    }

    if (progressMail && n % reportEvery === 0) {
      if (!noMail) {
        await sendProgressMail(supabase, {
          processed: n,
          total: rows.length,
          phase: "enrich",
          extras: [
            `OK: ${ok} · fallos: ${failed}`,
            `Con instrumentacion: ${withInstr}`,
            `Con duración: ${withDuration}`,
            `Con ediciones: ${withEditions}`,
            `NON-PD: ${nonPd}`,
            errors.length
              ? `Últimos errores: ${errors.slice(-3).join(" | ")}`
              : "Sin errores recientes",
          ].join("\n"),
        });
      }
    }

    await sleep(delayMs);
  }

  if (!noMail) {
    await sendProgressMail(supabase, {
      processed: rows.length,
      total: rows.length,
      phase: "fin pasada B",
      extras: [
        `OK: ${ok}`,
        `Fallos: ${failed}`,
        `Con instrumentacion: ${withInstr}`,
        `Con duración: ${withDuration}`,
        `Con ediciones: ${withEditions}`,
        `NON-PD: ${nonPd}`,
        "Siguiente: Pasada C (ranking fino de ediciones) si hace falta.",
      ].join("\n"),
    });
  }

  console.log("OK pasada B", { ok, failed, withInstr, withDuration, withEditions, nonPd });
  if (errors.length) {
    console.log("Errores (max 20):");
    for (const e of errors.slice(0, 20)) console.log(" -", e);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
