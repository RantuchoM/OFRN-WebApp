#!/usr/bin/env node
/**
 * Pasada D — audio de referencia en imslp_catalog.
 * Preferir {{#fte:imslpaudio}} (ogg/mp3 en IMSLP); YouTube como fallback / link_youtube.
 *
 * Reanudable: audio_enriched_at IS NULL (salvo --force).
 *
 * Uso:
 *   node scripts/enrich-imslp-catalog-pass-d.mjs --no-mail
 *   node scripts/enrich-imslp-catalog-pass-d.mjs --limit=50 --delay-ms=250
 *   node scripts/enrich-imslp-catalog-pass-d.mjs --titles="The Planets (Holst, Gustav)"
 *   node scripts/enrich-imslp-catalog-pass-d.mjs --force --genre-bucket=Winds --limit=100
 *
 * Spec: docs/specs/imslp-catalog-repertorio.md (Pasada D).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  extractImslpAudioBlocks,
  parseImslpAudioFileEntries,
  resolveImslpFileUrls,
  buildPassDFromParsed,
} from "./lib/imslpPassD.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ARCHIVO_EMAIL = "ofrn.archivo@gmail.com";
const UA = "OFRN-IMSLP-Catalog/0.3 (OFRN WebApp; archival audio Pass D)";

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

async function imslpApi(params) {
  const url = new URL("https://imslp.org/api.php");
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params)) {
    if (v != null) url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (res.status === 429) {
    const err = new Error("IMSLP rate limit 429");
    err.code = 429;
    throw err;
  }
  if (!res.ok) throw new Error(`IMSLP HTTP ${res.status}`);
  const data = await res.json();
  if (data?.error) throw new Error(`IMSLP API: ${data.error.info || data.error.code}`);
  return data;
}

async function imslpParse(pageTitle) {
  const data = await imslpApi({
    action: "parse",
    page: pageTitle,
    prop: "wikitext",
    redirects: "1",
  });
  return {
    title: data?.parse?.title || pageTitle,
    wikitext: data?.parse?.wikitext?.["*"] || "",
  };
}

async function sendFinalMail(supabase, extras) {
  const titulo = `[IMSLP Catálogo] Pasada D — fin`;
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: "Cloud Agent · Catálogo IMSLP D",
      gira: null,
      detalle: {
        titulo,
        compositores: "—",
        instrumentacion: "—",
        estado: "Informe",
        observaciones: extras,
        comentarios:
          "Informe automático Pasada D (audio IMSLP imslpaudio + YouTube fallback).",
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

async function fetchPendingRows(supabase, { force, limit, genreBucket, titles }) {
  const pageSize = 1000;
  const rows = [];
  const titleSet = titles?.length
    ? new Set(titles.map((t) => t.trim()).filter(Boolean))
    : null;

  for (let from = 0; ; from += pageSize) {
    let q = supabase
      .from("imslp_catalog")
      .select(
        "id, imslp_page_title, work_title, composer_label, genre_bucket",
      )
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (!force && !titleSet) q = q.is("audio_enriched_at", null);
    if (genreBucket) q = q.eq("genre_bucket", genreBucket);
    if (titleSet) {
      // Filtrar en cliente si lista corta; si una sola, filtrar en query
      const arr = [...titleSet];
      if (arr.length === 1) q = q.eq("imslp_page_title", arr[0]);
      else if (arr.length <= 80) q = q.in("imslp_page_title", arr);
    }
    const { data, error } = await q;
    if (error) throw error;
    if (!data?.length) break;
    let chunk = data;
    if (titleSet && titleSet.size > 80) {
      chunk = data.filter((r) => titleSet.has(r.imslp_page_title));
    }
    rows.push(...chunk);
    if (limit && rows.length >= limit) return rows.slice(0, limit);
    if (data.length < pageSize) break;
    if (titleSet && titleSet.size <= 80) break;
  }
  return limit ? rows.slice(0, limit) : rows;
}

async function processRow(row, { delayMs }) {
  let parsed;
  let attempts = 0;
  while (true) {
    attempts += 1;
    try {
      parsed = await imslpParse(row.imslp_page_title);
      break;
    } catch (e) {
      if ((e.code === 429 || /429|timeout|fetch/i.test(String(e))) && attempts < 5) {
        const wait = delayMs * attempts * 3;
        console.warn(`[retry] ${row.imslp_page_title} (${attempts}) wait ${wait}ms`);
        await sleep(wait);
        continue;
      }
      throw e;
    }
  }

  if (!parsed.wikitext || parsed.wikitext.length < 20) {
    throw new Error("wikitext vacío / redirect roto");
  }

  const fileNames = [];
  for (const block of extractImslpAudioBlocks(parsed.wikitext)) {
    for (const entry of parseImslpAudioFileEntries(block)) {
      fileNames.push(entry.fileName);
    }
  }

  let resolved = new Map();
  if (fileNames.length) {
    resolved = await resolveImslpFileUrls(fileNames, imslpApi, { batchSize: 40 });
  }

  return buildPassDFromParsed({
    wikitext: parsed.wikitext,
    resolvedFiles: resolved,
  });
}

async function main() {
  const noMail = argFlag("--no-mail");
  const force = argFlag("--force");
  const delayMs = Math.max(
    100,
    parseInt(argValue("--delay-ms", "280"), 10) || 280,
  );
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const genreBucket = argValue("--genre-bucket", null);
  const titlesRaw = argValue("--titles", "");
  const titles = titlesRaw
    ? titlesRaw.split("|").map((s) => s.trim()).filter(Boolean)
    : null;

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

  const rows = await fetchPendingRows(supabase, {
    force,
    limit,
    genreBucket,
    titles,
  });
  console.log(
    `[pass-d] pendientes: ${rows.length}${force ? " (force)" : ""}${genreBucket ? ` bucket=${genreBucket}` : ""}${titles ? ` titles=${titles.length}` : ""}; delay=${delayMs}ms`,
  );

  if (!rows.length) {
    console.log("Nada para enriquecer (audio).");
    return;
  }

  let ok = 0;
  let failed = 0;
  let withImslpAudio = 0;
  let withYoutube = 0;
  let withAnyRef = 0;
  const errors = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const n = i + 1;
    try {
      const built = await processRow(row, { delayMs });
      const now = new Date().toISOString();
      const patch = {
        audio_refs: built.audio_refs,
        link_youtube: built.link_youtube,
        audio_enriched_at: now,
        updated_at: now,
      };
      const { error } = await supabase
        .from("imslp_catalog")
        .update(patch)
        .eq("id", row.id);
      if (error) throw error;

      ok += 1;
      if (built.stats.imslpFiles > 0) withImslpAudio += 1;
      if (built.stats.youtube > 0) withYoutube += 1;
      if (built.stats.refs > 0) withAnyRef += 1;

      if (n % 25 === 0 || n === rows.length || built.stats.refs > 0) {
        console.log(
          `[audio] ${n}/${rows.length} ok=${ok} fail=${failed} imslp=${withImslpAudio} yt=${withYoutube} refs=${withAnyRef} :: ${row.composer_label} — ${row.work_title} (imslpFiles=${built.stats.imslpFiles}, yt=${built.stats.youtube})`,
        );
      }
    } catch (e) {
      failed += 1;
      const msg = e?.message || String(e);
      errors.push(`${row.id} ${row.imslp_page_title}: ${msg}`);
      console.warn(`[fail] ${row.imslp_page_title}: ${msg}`);
      if (/doesn't exist|missing|wikitext vacío/i.test(msg)) {
        const now = new Date().toISOString();
        await supabase
          .from("imslp_catalog")
          .update({
            audio_refs: [],
            link_youtube: null,
            audio_enriched_at: now,
            updated_at: now,
          })
          .eq("id", row.id);
      }
    }
    await sleep(delayMs);
  }

  const summary = [
    `OK: ${ok}`,
    `Fallos: ${failed}`,
    `Con audio IMSLP: ${withImslpAudio}`,
    `Con YouTube detectado: ${withYoutube}`,
    `Con algún audio_refs: ${withAnyRef}`,
  ].join("\n");

  if (!noMail) {
    await sendFinalMail(supabase, summary);
  }

  console.log("OK pasada D", {
    ok,
    failed,
    withImslpAudio,
    withYoutube,
    withAnyRef,
  });
  if (errors.length) {
    console.log("Errores (max 20):");
    for (const e of errors.slice(0, 20)) console.log(" -", e);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
