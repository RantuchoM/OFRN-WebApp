#!/usr/bin/env node
/**
 * Pasada A — Catálogo IMSLP orquesta+partes → imslp_catalog.
 * - Listas IMSLP (~5k)
 * - Crea/linkeá compositores
 * - Tags sugeridos (bucket + tag IMSLP)
 * - Match obras OFRN
 * - Informe por mail a ofrn.archivo@gmail.com cada N filas
 *
 * Uso:
 *   SUPABASE_URL=... SUPABASE_ANON_KEY=... node scripts/sync-imslp-orchestra-catalog.mjs
 *   node scripts/sync-imslp-orchestra-catalog.mjs --report-every=150
 *   node scripts/sync-imslp-orchestra-catalog.mjs --no-mail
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
const UA = "OFRN-IMSLP-Catalog/0.1 (OFRN WebApp; archival tooling)";
const NOCOMP_RE = /\{\{NoComp\|([^}|]+)\|([^}|]+)(?:\|[^}]*)?\}\}/g;

const LIST_PAGES = [
  { page: "List_of_Orchestra_Pieces_with_Parts_Available/Symphonies", bucket: "Symphonies" },
  {
    page: "List_of_Orchestra_Pieces_with_Parts_Available/Overtures,_Suites,_Variations,_Serenades",
    bucket: "Overtures/Suites",
  },
  {
    page: "List_of_Orchestra_Pieces_with_Parts_Available/Miscellaneous_Orchestral",
    bucket: "Miscellaneous",
  },
  { page: "List_of_Orchestra_Pieces_with_Parts_Available/Concertante", bucket: "Concertante" },
  {
    page: "List_of_Orchestra_Pieces_with_Parts_Available/String_Orchestra",
    bucket: "String Orchestra",
  },
  {
    page: "List_of_Orchestra_Pieces_with_Parts_Available/Vocal_and_Choral_Works_with_Orchestra",
    bucket: "Vocal/Choral",
  },
];

const BUCKET_TAG_NAMES = {
  Symphonies: ["Sinfonía", "IMSLP"],
  "Overtures/Suites": ["Obertura", "Suite", "IMSLP"],
  Miscellaneous: ["Instrumental", "IMSLP"],
  Concertante: ["Concierto", "IMSLP"],
  "String Orchestra": ["Cámara", "IMSLP"],
  "Vocal/Choral": ["Coral", "IMSLP"],
};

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

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function imslpApi(params) {
  const url = new URL("https://imslp.org/api.php");
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`IMSLP HTTP ${res.status}`);
  return res.json();
}

async function fetchListWorks() {
  const out = new Map();
  for (const { page, bucket } of LIST_PAGES) {
    const data = await imslpApi({ action: "parse", page, prop: "wikitext" });
    const text = data?.parse?.wikitext?.["*"] || "";
    let n = 0;
    for (const m of text.matchAll(NOCOMP_RE)) {
      const workTitle = m[1].trim();
      const composerLabel = m[2].trim();
      const pageTitle = `${workTitle} (${composerLabel})`;
      const parsed = parseImslpPageTitle(pageTitle);
      out.set(pageTitle, {
        imslp_page_title: pageTitle,
        imslp_url: buildImslpWorkUrl(pageTitle),
        work_title: parsed.workTitle || workTitle,
        composer_label: parsed.composerLabel || composerLabel,
        composer_apellido: parsed.composerApellido || null,
        composer_nombre: parsed.composerNombre || null,
        genre_bucket: bucket,
        has_parts: true,
        has_full_score: false,
      });
      n += 1;
    }
    console.log(`[lists] ${bucket}: ${n}`);
    await sleep(250);
  }
  return [...out.values()];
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
    same.find(
      (c) => fold(c.nombre).includes(n) || n.includes(fold(c.nombre)),
    ) ||
    same[0]
  );
}

function matchExistingObra(obrasIndex, workTitle, composerApellido) {
  const t = fold(workTitle);
  const a = fold(composerApellido);
  if (!t || t.length < 3) return null;
  const hits = obrasIndex.filter((o) => {
    const ot = fold(o.titulo_plain);
    if (!ot.includes(t) && !t.includes(ot)) return false;
    if (!a) return true;
    return (o.compositores || []).some((c) => fold(c.apellido) === a);
  });
  return hits[0] || null;
}

async function sendProgressMail(supabase, { processed, total, phase, extras }) {
  const titulo = `[IMSLP Catálogo] Pasada A — ${processed}/${total} (${phase})`;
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
      nombre: "Cloud Agent · Catálogo IMSLP",
      gira: null,
      detalle: {
        titulo,
        compositores: "—",
        instrumentacion: "—",
        estado: "Informe",
        observaciones,
        comentarios: "Informe automático de la pasada A (listas + compositores + tags).",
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

async function upsertBatches(supabase, rows, chunkSize = 100) {
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const { error } = await supabase.from("imslp_catalog").upsert(chunk, {
      onConflict: "imslp_page_title",
    });
    if (error) throw error;
    console.log(`[upsert] ${Math.min(i + chunk.length, rows.length)}/${rows.length}`);
  }
}

async function main() {
  const noMail = argFlag("--no-mail");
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
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.IMSLP_SYNC_ANON_KEY;

  if (!key) {
    console.error("Falta SUPABASE_ANON_KEY / SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Tags
  const { data: tags, error: tagErr } = await supabase
    .from("palabras_clave")
    .select("id, tag");
  if (tagErr) throw tagErr;
  const tagByName = new Map((tags || []).map((t) => [t.tag, t.id]));
  const ensureTags = [
    ...new Set(["IMSLP", ...Object.values(BUCKET_TAG_NAMES).flat()]),
  ];
  for (const name of ensureTags) {
    if (tagByName.has(name)) continue;
    const { data: created, error } = await supabase
      .from("palabras_clave")
      .insert({ tag: name })
      .select("id, tag")
      .single();
    if (error) throw error;
    tagByName.set(created.tag, created.id);
  }

  const listRows = await fetchListWorks();
  console.log(`[lists] unique: ${listRows.length}`);
  if (!noMail) {
    await sendProgressMail(supabase, {
      processed: 0,
      total: listRows.length,
      phase: "inicio",
      extras: `Listas IMSLP leídas: ${listRows.length} obras únicas. Empieza upsert + compositores.`,
    });
  }

  // Compositores existentes
  let { data: composers, error: cErr } = await supabase
    .from("compositores")
    .select("id, apellido, nombre, id_pais");
  if (cErr) throw cErr;
  composers = composers || [];

  const uniqueComposers = new Map();
  for (const row of listRows) {
    const keyName = `${fold(row.composer_apellido)}|${fold(row.composer_nombre)}`;
    if (!row.composer_apellido || uniqueComposers.has(keyName)) continue;
    uniqueComposers.set(keyName, {
      apellido: row.composer_apellido,
      nombre: row.composer_nombre || null,
    });
  }

  let createdComposers = 0;
  const composerEntries = [...uniqueComposers.values()];
  for (let i = 0; i < composerEntries.length; i++) {
    const entry = composerEntries[i];
    let hit = matchComposer(composers, entry.apellido, entry.nombre);
    if (!hit) {
      const { data: inserted, error } = await supabase
        .from("compositores")
        .insert({
          apellido: entry.apellido,
          nombre: entry.nombre,
        })
        .select("id, apellido, nombre, id_pais")
        .single();
      if (error) {
        // carrera / duplicado: re-fetch
        const { data: again } = await supabase
          .from("compositores")
          .select("id, apellido, nombre, id_pais")
          .ilike("apellido", entry.apellido);
        hit =
          matchComposer(again || [], entry.apellido, entry.nombre) || null;
        if (!hit) throw error;
      } else {
        hit = inserted;
        composers.push(inserted);
        createdComposers += 1;
      }
    }
    if ((i + 1) % reportEvery === 0 || i + 1 === composerEntries.length) {
      console.log(
        `[composers] ${i + 1}/${composerEntries.length} (nuevos ${createdComposers})`,
      );
      if (!noMail) {
        await sendProgressMail(supabase, {
          processed: i + 1,
          total: composerEntries.length,
          phase: "compositores",
          extras: `Compositores únicos en listas: ${composerEntries.length}. Creados en esta corrida: ${createdComposers}.`,
        });
      }
    }
  }

  // Obras index for match
  const { data: obras, error: oErr } = await supabase
    .from("obras")
    .select(
      "id, titulo, obras_compositores ( rol, compositores ( apellido, nombre ) )",
    );
  if (oErr) throw oErr;
  const obrasIndex = (obras || []).map((o) => ({
    id: o.id,
    titulo_plain: stripHtml(o.titulo),
    compositores: (o.obras_compositores || [])
      .filter((x) => x.rol === "compositor" || !x.rol)
      .map((x) => x.compositores)
      .filter(Boolean),
  }));

  const now = new Date().toISOString();
  const payload = listRows.map((row) => {
    const comp = matchComposer(
      composers,
      row.composer_apellido,
      row.composer_nombre,
    );
    const obra = matchExistingObra(
      obrasIndex,
      row.work_title,
      row.composer_apellido,
    );
    const tagNames = BUCKET_TAG_NAMES[row.genre_bucket] || ["IMSLP"];
    // Overtures/Suites: si el título dice suite → Suite; si overture → Obertura; si no, ambos
    let names = [...tagNames];
    const t = fold(row.work_title);
    if (row.genre_bucket === "Overtures/Suites") {
      names = ["IMSLP"];
      if (/suite/.test(t)) names.push("Suite");
      else if (/overture|ouverture|obertura/.test(t)) names.push("Obertura");
      else {
        names.push("Obertura", "Suite");
      }
    }
    if (row.genre_bucket === "Vocal/Choral") {
      if (/oratorio/.test(t)) names.push("Oratorio");
      if (/aria/.test(t)) names.push("Aria");
      if (/mass|misa|requiem/.test(t)) names.push("Oratorio");
    }
    const suggested_tag_ids = [
      ...new Set(names.map((n) => tagByName.get(n)).filter(Boolean)),
    ];
    return {
      ...row,
      id_compositor: comp?.id ?? null,
      id_pais: comp?.id_pais ?? null,
      id_obra_ofrn: obra?.id ?? null,
      suggested_tag_ids,
      scraped_at: now,
      updated_at: now,
    };
  });

  for (let i = 0; i < payload.length; i += reportEvery) {
    const chunk = payload.slice(i, i + reportEvery);
    await upsertBatches(supabase, chunk, 100);
    const processed = Math.min(i + chunk.length, payload.length);
    const linked = payload
      .slice(0, processed)
      .filter((r) => r.id_compositor).length;
    const inOfrn = payload.slice(0, processed).filter((r) => r.id_obra_ofrn).length;
    if (!noMail) {
      await sendProgressMail(supabase, {
        processed,
        total: payload.length,
        phase: "upsert catálogo",
        extras: [
          `Compositores linkeados en lote: ${linked}/${processed}`,
          `Ya en OFRN (match): ${inOfrn}/${processed}`,
          `Compositores nuevos esta corrida: ${createdComposers}`,
          `Últimas: ${chunk
            .slice(-3)
            .map((r) => `${r.composer_apellido} — ${r.work_title}`)
            .join(" · ")}`,
        ].join("\n"),
      });
    }
  }

  if (!noMail) {
    await sendProgressMail(supabase, {
      processed: payload.length,
      total: payload.length,
      phase: "fin pasada A (datos)",
      extras: [
        `Total obras en catálogo upsert: ${payload.length}`,
        `Compositores nuevos: ${createdComposers}`,
        `Con id_compositor: ${payload.filter((r) => r.id_compositor).length}`,
        `Con match obra OFRN: ${payload.filter((r) => r.id_obra_ofrn).length}`,
        "Siguiente: UI Repertorio + botón Solicitar (si aún no está).",
      ].join("\n"),
    });
  }

  console.log("OK pasada A datos");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
