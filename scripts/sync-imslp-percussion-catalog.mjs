#!/usr/bin/env node
/**
 * Pasada A — Percusión (dúos + tríos) → imslp_catalog (genre_bucket = Percussion).
 *
 * Fuentes (una sola pestaña UI):
 *   Category:For 2 percussion
 *   Category:For 3 percussion
 *
 * Filtro: ===Parts=== | ===Scores and Parts=== | cualquier #fte:imslpfile
 * (casi no hay sección Parts en estas fichas IMSLP).
 *
 *   SUPABASE_ANON_KEY=... node scripts/sync-imslp-percussion-catalog.mjs
 *   node scripts/sync-imslp-percussion-catalog.mjs --no-mail --delay-ms=250
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  buildImslpWorkUrl,
  parseImslpPageTitle,
} from "./lib/imslpInstrDetail.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ARCHIVO_EMAIL = "ofrn.archivo@gmail.com";
const UA = "OFRN-IMSLP-Catalog/0.3 (OFRN WebApp; percussion sync)";
const BUCKET = "Percussion";

/** @type {{ id: string, category: string, instrumentacion: string }[]} */
const SOURCES = [
  {
    id: "duo",
    category: "Category:For 2 percussion",
    instrumentacion: "2 Perc",
  },
  {
    id: "trio",
    category: "Category:For 3 percussion",
    instrumentacion: "3 Perc",
  },
];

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
function fold(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function imslpApi(params) {
  const url = new URL("https://imslp.org/api.php");
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (res.status === 429) {
    const err = new Error("IMSLP 429");
    err.code = 429;
    throw err;
  }
  if (!res.ok) throw new Error(`IMSLP HTTP ${res.status}`);
  return res.json();
}

async function fetchCategoryTitles(category) {
  const titles = [];
  let cont = null;
  do {
    const params = {
      action: "query",
      list: "categorymembers",
      cmtitle: category,
      cmlimit: "500",
      cmnamespace: "0",
    };
    if (cont) params.cmcontinue = cont;
    const data = await imslpApi(params);
    for (const m of data?.query?.categorymembers || []) {
      if (m.title) titles.push(m.title);
    }
    cont = data?.continue?.cmcontinue || null;
    await sleep(200);
  } while (cont);
  return titles;
}

async function parseWorkPage(pageTitle) {
  let attempts = 0;
  while (true) {
    attempts += 1;
    try {
      const data = await imslpApi({
        action: "parse",
        page: pageTitle,
        prop: "wikitext|categories",
        redirects: "1",
      });
      if (data?.error) throw new Error(data.error.info || data.error.code);
      return {
        title: data?.parse?.title || pageTitle,
        wikitext: data?.parse?.wikitext?.["*"] || "",
        categories: data?.parse?.categories || [],
      };
    } catch (e) {
      if ((e.code === 429 || /429|fetch|timeout/i.test(String(e))) && attempts < 5) {
        await sleep(800 * attempts);
        continue;
      }
      throw e;
    }
  }
}

function matchComposer(composers, apellido, nombre) {
  const a = fold(apellido);
  if (!a) return null;
  const n = fold(nombre);
  const same = composers.filter((c) => fold(c.apellido) === a);
  if (!same.length) return null;
  if (!n) return same[0];
  return (
    same.find((c) => fold(c.nombre) === n) ||
    same.find((c) => fold(c.nombre).includes(n) || n.includes(fold(c.nombre))) ||
    same[0]
  );
}

function hasUsableFile(wikitext) {
  const wt = String(wikitext || "");
  return (
    /===Parts===/i.test(wt) ||
    /===Scores and Parts===/i.test(wt) ||
    /\{\{#fte:imslpfile/i.test(wt)
  );
}

async function sendMail(supabase, extras) {
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: "Cloud Agent · IMSLP Percusión",
      gira: null,
      detalle: {
        titulo: "[IMSLP Catálogo] Percusión — Pasada A fin",
        compositores: "—",
        instrumentacion: "2/3 Perc",
        estado: "Informe",
        observaciones: extras,
        comentarios: "Sync dúos+tríos percusión (una pestaña).",
      },
    },
  });
  if (error) console.warn("[mail]", error.message || error);
  else console.log("[mail] enviado fin percusión A");
}

async function loadExistingTitles(supabase) {
  const existing = new Set();
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("imslp_catalog")
      .select("imslp_page_title")
      .range(from, from + pageSize - 1);
    if (error) throw error;
    for (const r of data || []) existing.add(r.imslp_page_title);
    if (!data?.length || data.length < pageSize) break;
  }
  return existing;
}

async function main() {
  const noMail = argFlag("--no-mail");
  const delayMs = Math.max(150, parseInt(argValue("--delay-ms", "250"), 10) || 250);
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

  const { data: tags } = await supabase.from("palabras_clave").select("id, tag");
  const tagByName = new Map((tags || []).map((t) => [t.tag, t.id]));
  for (const name of ["IMSLP", "Percusión", "Cámara"]) {
    if (!tagByName.has(name)) {
      const { data: created, error } = await supabase
        .from("palabras_clave")
        .insert({ tag: name })
        .select("id, tag")
        .single();
      if (error) throw error;
      tagByName.set(created.tag, created.id);
    }
  }
  const suggested_tag_ids = [
    tagByName.get("IMSLP"),
    tagByName.get("Percusión"),
    tagByName.get("Cámara"),
  ].filter(Boolean);

  let { data: composers } = await supabase
    .from("compositores")
    .select("id, apellido, nombre, id_pais");
  composers = composers || [];

  const { data: obras } = await supabase
    .from("obras")
    .select("id, titulo, obras_compositores ( rol, compositores ( apellido ) )");
  const obrasIndex = (obras || []).map((o) => ({
    id: o.id,
    titulo_plain: String(o.titulo || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
    compositores: (o.obras_compositores || [])
      .filter((x) => x.rol === "compositor" || !x.rol)
      .map((x) => x.compositores)
      .filter(Boolean),
  }));

  const existingTitles = await loadExistingTitles(supabase);
  console.log(`[perc] títulos ya en catálogo (global): ${existingTitles.size}`);

  // Unión dedupe: título → source (duo gana si aparece en ambos; se puede pisar a 3 Perc)
  /** @type {Map<string, { sourceId: string, instrumentacion: string }>} */
  const wanted = new Map();
  for (const src of SOURCES) {
    console.log(`[perc ${src.id}] listando ${src.category}…`);
    let titles = await fetchCategoryTitles(src.category);
    console.log(`[perc ${src.id}] candidatas: ${titles.length}`);
    if (limit) titles = titles.slice(0, limit);
    for (const t of titles) {
      const prev = wanted.get(t);
      if (!prev) wanted.set(t, { sourceId: src.id, instrumentacion: src.instrumentacion });
      else if (src.id === "trio") {
        // Si está en dúo y trío, marcar trío (más estricto) en placeholder
        wanted.set(t, { sourceId: "duo+trio", instrumentacion: "2–3 Perc" });
      }
    }
  }

  const pageTitles = [...wanted.keys()];
  console.log(`[perc] unicas a procesar: ${pageTitles.length}`);

  const now = new Date().toISOString();
  const payload = [];
  let skippedNoParts = 0;
  let skippedAlready = 0;
  let skippedFail = 0;
  let createdComposers = 0;

  for (let i = 0; i < pageTitles.length; i++) {
    const pageTitle = pageTitles[i];
    const srcMeta = wanted.get(pageTitle);
    try {
      const parsedPage = await parseWorkPage(pageTitle);
      const wt = parsedPage.wikitext || "";
      const hasScore =
        /===Full Scores===/i.test(wt) ||
        /===Scores===/i.test(wt) ||
        /===Scores and Parts===/i.test(wt);
      if (!hasUsableFile(wt)) {
        skippedNoParts += 1;
        await sleep(delayMs);
        continue;
      }

      const resolvedTitle = parsedPage.title || pageTitle;
      if (existingTitles.has(resolvedTitle) || existingTitles.has(pageTitle)) {
        skippedAlready += 1;
        await sleep(Math.min(120, delayMs));
        continue;
      }

      const meta = parseImslpPageTitle(resolvedTitle);
      let comp = matchComposer(composers, meta.composerApellido, meta.composerNombre);
      if (!comp && meta.composerApellido) {
        const { data: inserted, error } = await supabase
          .from("compositores")
          .insert({
            apellido: meta.composerApellido,
            nombre: meta.composerNombre || null,
          })
          .select("id, apellido, nombre, id_pais")
          .single();
        if (error) {
          const { data: again } = await supabase
            .from("compositores")
            .select("id, apellido, nombre, id_pais")
            .ilike("apellido", meta.composerApellido);
          comp = matchComposer(again || [], meta.composerApellido, meta.composerNombre);
          if (!comp) throw error;
        } else {
          comp = inserted;
          composers.push(inserted);
          createdComposers += 1;
        }
      }

      const tFold = fold(meta.workTitle);
      const aFold = fold(meta.composerApellido);
      const obraHit =
        obrasIndex.find((o) => {
          const ot = fold(o.titulo_plain);
          if (!tFold || tFold.length < 3) return false;
          if (!ot.includes(tFold) && !tFold.includes(ot)) return false;
          if (!aFold) return true;
          return (o.compositores || []).some((c) => fold(c.apellido) === aFold);
        }) || null;

      payload.push({
        imslp_page_title: resolvedTitle,
        imslp_url: buildImslpWorkUrl(resolvedTitle),
        work_title: meta.workTitle || resolvedTitle,
        composer_label: meta.composerLabel || "",
        composer_apellido: meta.composerApellido || null,
        composer_nombre: meta.composerNombre || null,
        genre_bucket: BUCKET,
        has_parts: true,
        has_full_score: hasScore,
        instrumentacion: srcMeta?.instrumentacion || "Perc",
        suggested_tag_ids,
        id_compositor: comp?.id ?? null,
        id_pais: comp?.id_pais ?? null,
        id_obra_ofrn: obraHit?.id ?? null,
        scraped_at: now,
        updated_at: now,
      });
      existingTitles.add(resolvedTitle);

      if ((i + 1) % 10 === 0 || i + 1 === pageTitles.length) {
        console.log(
          `[perc] ${i + 1}/${pageTitles.length} new=${payload.length} noFile=${skippedNoParts} already=${skippedAlready} fail=${skippedFail} :: ${meta.composerApellido} — ${meta.workTitle}`,
        );
      }
    } catch (e) {
      skippedFail += 1;
      console.warn(`[fail] ${pageTitle}:`, e.message || e);
    }
    await sleep(delayMs);
  }

  console.log(`[perc] upsert ${payload.length}…`);
  for (let i = 0; i < payload.length; i += 80) {
    const chunk = payload.slice(i, i + 80);
    const { error } = await supabase.from("imslp_catalog").upsert(chunk, {
      onConflict: "imslp_page_title",
    });
    if (error) throw error;
    console.log(`[upsert] ${Math.min(i + chunk.length, payload.length)}/${payload.length}`);
  }

  const summary = [
    `Bucket: ${BUCKET}`,
    `Fuentes: For 2 percussion + For 3 percussion`,
    `Únicas procesadas: ${pageTitles.length}`,
    `Nuevas upsert: ${payload.length}`,
    `Ya estaban: ${skippedAlready}`,
    `Sin archivo: ${skippedNoParts}`,
    `Fallos: ${skippedFail}`,
    `Compositores nuevos: ${createdComposers}`,
    `Siguiente: enrich Pass B --genre-bucket=Percussion`,
    `UTC: ${new Date().toISOString()}`,
  ].join("\n");
  console.log("OK Percusión Pasada A\n" + summary);
  if (!noMail) await sendMail(supabase, summary);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
