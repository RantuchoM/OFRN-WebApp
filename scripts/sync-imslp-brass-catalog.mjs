#!/usr/bin/env node
/**
 * Pasada A — Formaciones de bronces → imslp_catalog.
 *
 *   1.2.1.1  Quinteto (Hn.Tpt.Tbn.Tba) — Category:For horn, 2 trumpets, trombone, tuba
 *   2.1.1.0  Cuarteto (2 Hn, Tpt, Tbn) — Category:For 2 horns, trumpet, trombone
 *
 * Filtro: ===Parts=== | ===Scores and Parts=== (como WW5).
 * No re-upserta títulos ya presentes en imslp_catalog (cualquier bucket).
 *
 *   SUPABASE_ANON_KEY=... node scripts/sync-imslp-brass-catalog.mjs
 *   node scripts/sync-imslp-brass-catalog.mjs --no-mail --delay-ms=260
 *   node scripts/sync-imslp-brass-catalog.mjs --formation=1.2.1.1
 *   node scripts/sync-imslp-brass-catalog.mjs --formation=2.1.1.0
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
const UA = "OFRN-IMSLP-Catalog/0.3 (OFRN WebApp; brass sync)";

/** @type {{ id: string, bucket: string, category: string, instrumentacion: string, label: string }[]} */
export const BRASS_FORMATIONS = [
  {
    id: "1.2.1.1",
    bucket: "Brass 1.2.1.1",
    category: "Category:For horn, 2 trumpets, trombone, tuba",
    instrumentacion: "1.2.1.1",
    label: "Quinteto bronces (1.2.1.1)",
    /** Solo Parts / Scores and Parts (estricto como WW5). */
    acceptAnyFile: false,
  },
  {
    id: "2.1.1.0",
    bucket: "Brass 2.1.1.0",
    category: "Category:For 2 horns, trumpet, trombone",
    instrumentacion: "2.1.1.0",
    label: "Cuarteto bronces (2.1.1.0)",
    /**
     * Categoría casi vacía en IMSLP; la ficha existente usa headings viejos
     * sin ===Parts===. Aceptar cualquier #fte:imslpfile.
     */
    acceptAnyFile: true,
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

function hasUsablePartsSection(wikitext, { acceptAnyFile = false } = {}) {
  const wt = String(wikitext || "");
  if (/===Parts===/i.test(wt) || /===Scores and Parts===/i.test(wt)) return true;
  if (acceptAnyFile && /\{\{#fte:imslpfile/i.test(wt)) return true;
  return false;
}

async function sendMail(supabase, extras) {
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: "Cloud Agent · IMSLP Bronces",
      gira: null,
      detalle: {
        titulo: "[IMSLP Catálogo] Bronces — Pasada A fin",
        compositores: "—",
        instrumentacion: "Hn.Tpt.Tbn.Tba",
        estado: "Informe",
        observaciones: extras,
        comentarios: "Sync formaciones bronces 1.2.1.1 / 2.1.1.0.",
      },
    },
  });
  if (error) console.warn("[mail]", error.message || error);
  else console.log("[mail] enviado fin bronces A");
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

async function syncFormation(supabase, formation, ctx) {
  const { delayMs, limit, composers, obrasIndex, existingTitles, suggested_tag_ids } =
    ctx;
  console.log(`[brass ${formation.id}] listando ${formation.category}…`);
  let titles = await fetchCategoryTitles(formation.category);
  console.log(`[brass ${formation.id}] candidatas: ${titles.length}`);
  if (limit) titles = titles.slice(0, limit);

  const now = new Date().toISOString();
  const payload = [];
  let skippedNoParts = 0;
  let skippedAlready = 0;
  let skippedFail = 0;
  let createdComposers = 0;
  let keptParts = 0;
  let keptPackaged = 0;
  let localComposers = composers;

  for (let i = 0; i < titles.length; i++) {
    const pageTitle = titles[i];
    try {
      const parsedPage = await parseWorkPage(pageTitle);
      const wt = parsedPage.wikitext || "";
      const hasPartsLoose = /===Parts===/i.test(wt);
      const hasPackaged = /===Scores and Parts===/i.test(wt);
      const hasScore =
        /===Full Scores===/i.test(wt) || /===Scores===/i.test(wt) || hasPackaged;
      if (!hasUsablePartsSection(wt, { acceptAnyFile: formation.acceptAnyFile })) {
        skippedNoParts += 1;
        if ((i + 1) % 25 === 0) {
          console.log(
            `[brass ${formation.id}] ${i + 1}/${titles.length} new=${payload.length} noParts=${skippedNoParts} already=${skippedAlready}`,
          );
        }
        await sleep(delayMs);
        continue;
      }

      const resolvedTitle = parsedPage.title || pageTitle;
      if (existingTitles.has(resolvedTitle) || existingTitles.has(pageTitle)) {
        skippedAlready += 1;
        if (hasPartsLoose) keptParts += 1;
        else if (hasPackaged) keptPackaged += 1;
        await sleep(Math.min(120, delayMs));
        continue;
      }

      const meta = parseImslpPageTitle(resolvedTitle);
      if (hasPartsLoose) keptParts += 1;
      else if (hasPackaged) keptPackaged += 1;

      let comp = matchComposer(
        localComposers,
        meta.composerApellido,
        meta.composerNombre,
      );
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
          comp = matchComposer(
            again || [],
            meta.composerApellido,
            meta.composerNombre,
          );
          if (!comp) throw error;
        } else {
          comp = inserted;
          localComposers.push(inserted);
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
        genre_bucket: formation.bucket,
        has_parts: true,
        has_full_score: hasScore,
        instrumentacion: formation.instrumentacion,
        suggested_tag_ids,
        id_compositor: comp?.id ?? null,
        id_pais: comp?.id_pais ?? null,
        id_obra_ofrn: obraHit?.id ?? null,
        scraped_at: now,
        updated_at: now,
      });
      existingTitles.add(resolvedTitle);

      if ((i + 1) % 25 === 0 || i + 1 === titles.length) {
        console.log(
          `[brass ${formation.id}] ${i + 1}/${titles.length} new=${payload.length} noParts=${skippedNoParts} already=${skippedAlready} fail=${skippedFail} :: ${meta.composerApellido} — ${meta.workTitle}`,
        );
      }
    } catch (e) {
      skippedFail += 1;
      console.warn(`[fail] ${pageTitle}:`, e.message || e);
    }
    await sleep(delayMs);
  }

  console.log(`[brass ${formation.id}] upsert ${payload.length}…`);
  for (let i = 0; i < payload.length; i += 80) {
    const chunk = payload.slice(i, i + 80);
    const { error } = await supabase.from("imslp_catalog").upsert(chunk, {
      onConflict: "imslp_page_title",
    });
    if (error) throw error;
    console.log(
      `[upsert ${formation.id}] ${Math.min(i + chunk.length, payload.length)}/${payload.length}`,
    );
  }

  return {
    formation: formation.id,
    bucket: formation.bucket,
    category: formation.category,
    candidates: titles.length,
    upserted: payload.length,
    skippedNoParts,
    skippedAlready,
    skippedFail,
    createdComposers,
    keptParts,
    keptPackaged,
    composers: localComposers,
  };
}

async function main() {
  const noMail = argFlag("--no-mail");
  const delayMs = Math.max(150, parseInt(argValue("--delay-ms", "260"), 10) || 260);
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const only = argValue("--formation", null);

  const formations = only
    ? BRASS_FORMATIONS.filter((f) => f.id === only)
    : BRASS_FORMATIONS;
  if (!formations.length) {
    console.error(`Formación desconocida: ${only}. Use 1.2.1.1 o 2.1.1.0`);
    process.exit(1);
  }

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
  for (const name of ["IMSLP", "Cámara"]) {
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
  const suggested_tag_ids = [tagByName.get("IMSLP"), tagByName.get("Cámara")].filter(
    Boolean,
  );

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
  console.log(`[brass] títulos ya en catálogo (global): ${existingTitles.size}`);

  const results = [];
  const ctx = {
    delayMs,
    limit,
    composers,
    obrasIndex,
    existingTitles,
    suggested_tag_ids,
  };
  for (const formation of formations) {
    const r = await syncFormation(supabase, formation, ctx);
    ctx.composers = r.composers;
    results.push(r);
  }

  const summary = [
    `Formaciones: ${formations.map((f) => f.id).join(", ")}`,
    ...results.map(
      (r) =>
        `${r.formation} (${r.bucket}): cat ${r.candidates} → new ${r.upserted}; already ${r.skippedAlready}; noParts ${r.skippedNoParts}; fail ${r.skippedFail}; composers+${r.createdComposers}`,
    ),
    `Siguiente: enrich Pass B --genre-bucket="Brass 1.2.1.1" / "Brass 2.1.1.0"`,
    `UTC: ${new Date().toISOString()}`,
  ].join("\n");
  console.log("OK Bronces Pasada A\n" + summary);
  if (!noMail) await sendMail(supabase, summary);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
