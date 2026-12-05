#!/usr/bin/env node
/**
 * Pasada E — links directos a PDF(s) del Full Score (abrir en pestaña).
 * Resuelve File: → /images/…pdf vía imageinfo. Varias ediciones → score_refs[].
 * Sin candidato en editions → parse wikitext (Complete Score también fuera de
 * ===Full Scores===). Tag "Sin Score" cuando no hay URL.
 *
 *   node scripts/enrich-imslp-catalog-pass-e.mjs --no-mail
 *   node scripts/enrich-imslp-catalog-pass-e.mjs --null-url --force --no-mail
 *   node scripts/enrich-imslp-catalog-pass-e.mjs --limit=100 --force
 *   node scripts/enrich-imslp-catalog-pass-e.mjs --genre-bucket=Symphonies --null-url --force
 *
 * Spec: docs/specs/imslp-catalog-repertorio.md
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { resolveImslpFileUrls } from "./lib/imslpPassD.mjs";
import {
  collectScoreCandidatesFromEditions,
  extractScoreCandidatesFromWikitext,
  mergeScoreCandidates,
  buildPassEScoreRefs,
  editionsWithScoreRefs,
  applySinScoreTag,
} from "./lib/imslpPassE.mjs";

const SIN_SCORE_TAG = "Sin Score";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ARCHIVO_EMAIL = "ofrn.archivo@gmail.com";
const UA = "OFRN-IMSLP-Catalog/0.3 (OFRN WebApp; score Pass E)";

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
    const err = new Error("IMSLP 429");
    err.code = 429;
    throw err;
  }
  if (!res.ok) throw new Error(`IMSLP HTTP ${res.status}`);
  const data = await res.json();
  if (data?.error) throw new Error(data.error.info || data.error.code);
  return data;
}

async function imslpParse(pageTitle) {
  const data = await imslpApi({
    action: "parse",
    page: pageTitle,
    prop: "wikitext",
    redirects: "1",
  });
  return data?.parse?.wikitext?.["*"] || "";
}

async function sendMail(supabase, extras) {
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: "Cloud Agent · IMSLP Pass E Score",
      gira: null,
      detalle: {
        titulo: "[IMSLP Catálogo] Pasada E — score PDF",
        compositores: "—",
        instrumentacion: "—",
        estado: "Informe",
        observaciones: extras,
        comentarios:
          "Links directos /images/…pdf al Full Score; UI abre en pestaña nueva.",
      },
    },
  });
  if (error) console.warn("[mail]", error.message || error);
  else console.log("[mail] enviado");
}

async function ensureSinScoreTagId(supabase) {
  const { data: existing, error } = await supabase
    .from("palabras_clave")
    .select("id, tag")
    .eq("tag", SIN_SCORE_TAG)
    .maybeSingle();
  if (error) throw error;
  if (existing?.id) return existing.id;
  const { data: created, error: insErr } = await supabase
    .from("palabras_clave")
    .insert({ tag: SIN_SCORE_TAG })
    .select("id, tag")
    .single();
  if (insErr) throw insErr;
  console.log(`[pass-e] tag creado: ${SIN_SCORE_TAG} id=${created.id}`);
  return created.id;
}

async function main() {
  const noMail = argFlag("--no-mail");
  const force = argFlag("--force");
  const nullUrl = argFlag("--null-url");
  // --refetch: forzar parse aunque haya candidato en editions (raro);
  // sin candidato siempre se parsea wikitext.
  const refetch = argFlag("--refetch");
  const delayMs = Math.max(
    50,
    parseInt(argValue("--delay-ms", "120"), 10) || 120,
  );
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const genreBucket = argValue("--genre-bucket", null);
  const titlesRaw = argValue("--titles", "");
  const titles = titlesRaw
    ? titlesRaw.split("|").map((s) => s.trim()).filter(Boolean)
    : [];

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

  const sinScoreId = await ensureSinScoreTagId(supabase);

  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    let q = supabase
      .from("imslp_catalog")
      .select(
        "id, imslp_page_title, work_title, editions, has_full_score, score_enriched_at, suggested_tag_ids, score_url",
      )
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (nullUrl) q = q.is("score_url", null);
    else if (!force) q = q.is("score_enriched_at", null);
    if (genreBucket) q = q.eq("genre_bucket", genreBucket);
    if (titles.length) q = q.in("imslp_page_title", titles);
    const { data, error } = await q;
    if (error) throw error;
    if (!data?.length) break;
    rows.push(...data);
    if (data.length < pageSize) break;
  }
  const targets = limit ? rows.slice(0, limit) : rows;
  console.log(
    `[pass-e] pendientes: ${targets.length}; null-url=${nullUrl}; force-parse=${refetch}; delay=${delayMs}ms`,
  );

  // Fase 1: todos los scores de editions; sin ninguno → parse wikitext
  const pending = [];
  for (const row of targets) {
    const fromEditions = collectScoreCandidatesFromEditions(row.editions);
    const needParse = refetch || fromEditions.length === 0;
    pending.push({ row, candidates: fromEditions, needParse });
  }

  let parsed = 0;
  for (const item of pending) {
    if (!item.needParse) continue;
    try {
      let attempts = 0;
      let wt = "";
      while (true) {
        attempts += 1;
        try {
          wt = await imslpParse(item.row.imslp_page_title);
          break;
        } catch (e) {
          if (e.code === 429 && attempts < 5) {
            await sleep(delayMs * attempts * 3);
            continue;
          }
          throw e;
        }
      }
      const fromWt = extractScoreCandidatesFromWikitext(wt);
      item.candidates = mergeScoreCandidates(item.candidates, fromWt);
      parsed += 1;
      if (parsed % 25 === 0) {
        console.log(`[pass-e] refetch parse ${parsed}`);
      }
    } catch (e) {
      console.warn(`[parse-fail] ${item.row.imslp_page_title}: ${e.message}`);
    }
    await sleep(delayMs);
  }

  const fileNames = [
    ...new Set(
      pending.flatMap((p) => (p.candidates || []).map((c) => c.fileName)).filter(Boolean),
    ),
  ];
  console.log(`[pass-e] resolviendo ${fileNames.length} File: únicos…`);

  let resolved = new Map();
  try {
    resolved = await resolveImslpFileUrls(fileNames, imslpApi, {
      batchSize: 40,
    });
  } catch (e) {
    if (e.code === 429) {
      await sleep(2000);
      resolved = await resolveImslpFileUrls(fileNames, imslpApi, {
        batchSize: 20,
      });
    } else throw e;
  }
  console.log(`[pass-e] imageinfo OK: ${resolved.size} URLs`);

  let withUrl = 0;
  let without = 0;
  let multi = 0;
  let failed = 0;
  let taggedSin = 0;
  const now = new Date().toISOString();

  for (let i = 0; i < pending.length; i++) {
    const { row, candidates } = pending[i];
    try {
      const built = buildPassEScoreRefs(candidates, resolved);
      const editions = built.found
        ? editionsWithScoreRefs(row.editions, built.score_refs)
        : row.editions;
      const suggested_tag_ids = applySinScoreTag(
        row.suggested_tag_ids,
        sinScoreId,
        built.found,
      );
      if (!built.found) taggedSin += 1;
      if (built.score_refs.length > 1) multi += 1;
      const { error } = await supabase
        .from("imslp_catalog")
        .update({
          score_url: built.score_url,
          score_file_name: built.score_file_name,
          score_refs: built.score_refs,
          editions,
          has_full_score: built.found,
          suggested_tag_ids,
          score_enriched_at: now,
          updated_at: now,
        })
        .eq("id", row.id);
      if (error) throw error;
      if (built.found) withUrl += 1;
      else without += 1;
      if ((i + 1) % 100 === 0 || i + 1 === pending.length) {
        console.log(
          `[pass-e] ${i + 1}/${pending.length} withUrl=${withUrl} multi=${multi} without=${without} sinScoreTag=${taggedSin} fail=${failed}`,
        );
      }
    } catch (e) {
      failed += 1;
      console.warn(`[fail] ${row.imslp_page_title}: ${e.message}`);
    }
  }

  const summary = [
    `Procesados: ${pending.length}`,
    `Con score_url: ${withUrl}`,
    `Con varios Scores (score_refs>1): ${multi}`,
    `Sin score (tag "${SIN_SCORE_TAG}"): ${without}`,
    `Fallos update: ${failed}`,
    `Files únicos resueltos: ${resolved.size}/${fileNames.length}`,
    `Wikitext parse: ${parsed}`,
  ].join("\n");

  if (!noMail) await sendMail(supabase, summary);
  console.log("OK pass-e\n" + summary);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
