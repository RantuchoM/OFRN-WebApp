/**
 * Sync IMSLP Category:* → imslp_catalog (reanudable + reporte cada 100).
 * Orquesta: Category:For orchestra (buckets inferidos).
 * Cuerdas: Category:For strings (bucket fijo String Orchestra).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  buildImslpWorkUrl,
  parseImslpPageTitle,
} from "./imslpInstrDetail.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const ARCHIVO_EMAIL = "ofrn.archivo@gmail.com";
const DEFAULT_UA = "OFRN-IMSLP-Catalog/0.5 (OFRN WebApp; category sync)";
export const CATEGORY = "Category:For orchestra";
export const CACHE_DIR = path.join(ROOT, "scripts", ".cache", "imslp-orch-category");
const UPSERT_EVERY = 40;
const REPORT_EVERY = 100;
const CHECKPOINT_EVERY = 25;

/** @type {{ category: string, cacheDir: string, donePath: string, metaPath: string, reportPath: string, ua: string, logPrefix: string, fixedBucket: string|null, mailNombre: string, mailTitulo: string, mailInstr: string, mailComentarios: string, arrCategory: string, origCategory: string }} */
let CTX = null;

function initCtx(opts = {}) {
  const category = opts.category || CATEGORY;
  const cacheName = opts.cacheName || "imslp-orch-category";
  const cacheDir = path.join(ROOT, "scripts", ".cache", cacheName);
  CTX = {
    category,
    cacheDir,
    donePath: path.join(cacheDir, "done.txt"),
    metaPath: path.join(cacheDir, "meta.json"),
    reportPath: path.join(cacheDir, "progress.log"),
    ua: opts.ua || DEFAULT_UA,
    logPrefix: opts.logPrefix || "orch-cat",
    fixedBucket: opts.fixedBucket || null,
    mailNombre: opts.mailNombre || "Cloud Agent · IMSLP Orquesta Categoría",
    mailTitulo: opts.mailTitulo || "[IMSLP Catálogo] Orquesta Category — Pasada A fin",
    mailInstr: opts.mailInstr || "For orchestra + Parts",
    mailComentarios:
      opts.mailComentarios ||
      "Sync Category:For orchestra (complemento a listas curadas). Luego Pass B enriched_at IS NULL.",
    arrCategory: opts.arrCategory || "for orchestra (arr)",
    origCategory: opts.origCategory || "for orchestra",
  };
  return CTX;
}

const BUCKET_TAG_NAMES = {
  Symphonies: ["Sinfonía", "IMSLP"],
  "Overtures/Suites": ["Obertura", "Suite", "IMSLP"],
  Miscellaneous: ["Instrumental", "IMSLP"],
  Concertante: ["Concierto", "IMSLP"],
  "String Orchestra": ["Cámara", "IMSLP"],
  "Vocal/Choral": ["Coral", "IMSLP"],
};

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

function ensureCacheDir() {
  fs.mkdirSync(CTX.cacheDir, { recursive: true });
}

function loadDoneSet() {
  ensureCacheDir();
  const done = new Set();
  if (!fs.existsSync(CTX.donePath)) return done;
  for (const line of fs.readFileSync(CTX.donePath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (t) done.add(t);
  }
  return done;
}

function appendDone(title) {
  ensureCacheDir();
  fs.appendFileSync(CTX.donePath, `${title}\n`, "utf8");
}

function loadMeta() {
  ensureCacheDir();
  if (!fs.existsSync(CTX.metaPath)) {
    return {
      version: 1,
      category: CTX.category,
      finished: false,
      updatedAt: null,
      stats: {
        upserted: 0,
        skippedNoParts: 0,
        skippedAlready: 0,
        skippedArr: 0,
        skippedFail: 0,
        createdComposers: 0,
        keptParts: 0,
        keptPackaged: 0,
      },
      bucketCounts: {},
    };
  }
  try {
    return JSON.parse(fs.readFileSync(CTX.metaPath, "utf8"));
  } catch {
    return {
      version: 1,
      category: CTX.category,
      finished: false,
      updatedAt: null,
      stats: {},
      bucketCounts: {},
    };
  }
}

function saveMeta(meta) {
  ensureCacheDir();
  const tmp = `${CTX.metaPath}.${process.pid}.tmp`;
  const payload = {
    ...meta,
    version: 1,
    category: CTX.category,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), "utf8");
  fs.renameSync(tmp, CTX.metaPath);
}

function resetProgress() {
  ensureCacheDir();
  for (const p of [CTX.donePath, CTX.metaPath, CTX.reportPath]) {
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  console.log(`[${CTX.logPrefix}] progreso reseteado en ${CTX.cacheDir}`);
}

function writeReport(line) {
  ensureCacheDir();
  const msg = `[REPORT] ${line}`;
  console.log(msg);
  fs.appendFileSync(CTX.reportPath, `${msg}\n`, "utf8");
}

async function imslpApi(params) {
  const url = new URL("https://imslp.org/api.php");
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  let attempts = 0;
  while (true) {
    attempts += 1;
    try {
      // Timeout evita hang infinito; reintento en abort/429 (listado de categoría puede ser lento).
      const res = await fetch(url, {
        headers: { "User-Agent": CTX.ua, Accept: "application/json" },
        signal: AbortSignal.timeout(45000),
      });
      if (res.status === 429) {
        const err = new Error("IMSLP 429");
        err.code = 429;
        throw err;
      }
      if (!res.ok) throw new Error(`IMSLP HTTP ${res.status}`);
      return res.json();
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

function nextCmContinue(data) {
  return (
    data?.continue?.cmcontinue ||
    data?.continue?.categorymembers?.cmcontinue ||
    data?.["query-continue"]?.categorymembers?.cmcontinue ||
    null
  );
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
    cont = nextCmContinue(data);
    await sleep(200);
  } while (cont);
  return [...new Set(titles)];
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

function categoryNames(categories) {
  return (categories || [])
    .map((c) => String(c?.["*"] || c?.category || c || "").trim())
    .filter(Boolean);
}

function isArrangementOnlyPage(pageTitle, categories) {
  const title = String(pageTitle || "");
  if (/\(arr\.?\)/i.test(title)) return true;
  const cats = categoryNames(categories).map((c) => c.toLowerCase());
  const hasArr = cats.some((c) => c === CTX.arrCategory);
  const hasOrig = cats.some((c) => c === CTX.origCategory);
  return hasArr && !hasOrig;
}

function hasUsablePartsSection(wikitext) {
  const wt = String(wikitext || "");
  return /===Parts===/i.test(wt) || /===Scores and Parts===/i.test(wt);
}

export function inferOrchestraGenreBucket(pageTitle, categories, wikitext = "") {
  const cats = categoryNames(categories).map((c) => c.toLowerCase());
  const blob = `${cats.join(" | ")} | ${pageTitle} | ${String(wikitext).slice(0, 4000)}`.toLowerCase();

  if (/\bsymphon/.test(blob) || cats.some((c) => /^symphon/.test(c))) {
    return "Symphonies";
  }
  if (
    cats.some((c) => /concerto|concertante/.test(c)) ||
    /\bconcertos?\b|\bconcerti\b|\bconcertante\b/.test(blob)
  ) {
    return "Concertante";
  }
  if (
    cats.some((c) =>
      /voices?|choral|cantatas?|oratorios?|masses|operas?|songs with orchestra/.test(
        c,
      ),
    ) ||
    /\bfor (voices|chorus|choir)/.test(blob)
  ) {
    return "Vocal/Choral";
  }
  if (
    cats.some((c) => c === "for string orchestra" || c === "for strings") ||
    (/\bstring orchestra\b/.test(blob) &&
      !/\bflute|oboe|clarinet|bassoon|horn|trumpet|trombone\b/.test(blob))
  ) {
    return "String Orchestra";
  }
  if (
    cats.some((c) =>
      /overtures?|suites?|variations?|serenades?|caprices?|fantasias?|rhapsodies?/.test(
        c,
      ),
    ) ||
    /\b(overture|ouverture|suite|variation|serenade|caprice|fantasia|rhapsod)/.test(
      blob,
    )
  ) {
    return "Overtures/Suites";
  }
  return "Miscellaneous";
}

function tagNamesForBucket(bucket, workTitle) {
  const base = BUCKET_TAG_NAMES[bucket] || ["IMSLP"];
  const t = fold(workTitle);
  let names = [...base];
  if (bucket === "Overtures/Suites") {
    names = ["IMSLP"];
    if (/suite/.test(t)) names.push("Suite");
    else if (/overture|ouverture|obertura|caprice|jota/.test(t)) names.push("Obertura");
    else names.push("Obertura", "Suite");
  }
  if (bucket === "Vocal/Choral") {
    if (/oratorio/.test(t)) names.push("Oratorio");
    if (/aria/.test(t)) names.push("Aria");
    if (/mass|misa|requiem/.test(t)) names.push("Oratorio");
  }
  return [...new Set(names)];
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

async function sendMail(supabase, extras) {
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: CTX.mailNombre,
      gira: null,
      detalle: {
        titulo: CTX.mailTitulo,
        compositores: "—",
        instrumentacion: CTX.mailInstr,
        estado: "Informe",
        observaciones: extras,
        comentarios: CTX.mailComentarios,
      },
    },
  });
  if (error) console.warn("[mail]", error.message || error);
  else console.log(`[mail] enviado fin ${CTX.category}`);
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

function parseTitlesArg(raw) {
  if (!raw) return null;
  return String(raw)
    .split(/[|;]+/)
    .map((t) => t.trim().replace(/_/g, " "))
    .filter(Boolean);
}

function markProcessed(doneSet, pageTitle, resolvedTitle = null) {
  const titles = [pageTitle, resolvedTitle].filter(Boolean);
  for (const t of titles) {
    if (doneSet.has(t)) continue;
    doneSet.add(t);
    appendDone(t);
  }
}

async function flushPending(supabase, pending, doneSet) {
  if (!pending.length) return 0;
  const rows = pending.map((p) => p.row);
  for (let i = 0; i < rows.length; i += 80) {
    const chunk = rows.slice(i, i + 80);
    const { error } = await supabase.from("imslp_catalog").upsert(chunk, {
      onConflict: "imslp_page_title",
    });
    if (error) throw error;
  }
  for (const p of pending) {
    markProcessed(doneSet, p.pageTitle, p.resolvedTitle);
  }
  const n = pending.length;
  pending.length = 0;
  return n;
}

export async function runOrchestraCategorySync(opts = {}) {
  initCtx(opts);
  const noMail = argFlag("--no-mail");
  const delayMs = Math.max(80, parseInt(argValue("--delay-ms", "180"), 10) || 180);
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const titlesOnly = parseTitlesArg(argValue("--titles", null));
  if (argFlag("--reset-progress")) resetProgress();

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

  const { data: tags } = await supabase.from("palabras_clave").select("id, tag");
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

  let { data: composers } = await supabase
    .from("compositores")
    .select("id, apellido, nombre, id_pais");
  composers = composers || [];

  const { data: obras } = await supabase
    .from("obras")
    .select("id, titulo, obras_compositores ( rol, compositores ( apellido ) )");
  const obrasIndex = (obras || []).map((o) => ({
    id: o.id,
    titulo_plain: stripHtml(o.titulo),
    compositores: (o.obras_compositores || [])
      .filter((x) => x.rol === "compositor" || !x.rol)
      .map((x) => x.compositores)
      .filter(Boolean),
  }));

  const existingTitles = await loadExistingTitles(supabase);
  const doneSet = titlesOnly?.length ? new Set() : loadDoneSet();
  const meta = loadMeta();
  meta.finished = false;
  meta.stats = {
    upserted: Number(meta.stats?.upserted) || 0,
    skippedNoParts: Number(meta.stats?.skippedNoParts) || 0,
    skippedAlready: Number(meta.stats?.skippedAlready) || 0,
    skippedArr: Number(meta.stats?.skippedArr) || 0,
    skippedFail: Number(meta.stats?.skippedFail) || 0,
    createdComposers: Number(meta.stats?.createdComposers) || 0,
    keptParts: Number(meta.stats?.keptParts) || 0,
    keptPackaged: Number(meta.stats?.keptPackaged) || 0,
  };
  meta.bucketCounts = meta.bucketCounts || {};

  console.log(`[${CTX.logPrefix}] títulos ya en catálogo: ${existingTitles.size}`);
  console.log(`[${CTX.logPrefix}] checkpoint done: ${doneSet.size} (${CTX.donePath})`);

  let titles;
  if (titlesOnly?.length) {
    titles = titlesOnly;
    console.log(`[${CTX.logPrefix}] --titles: ${titles.length}`);
  } else {
    console.log(`[${CTX.logPrefix}] listando ${CTX.category}…`);
    titles = await fetchCategoryTitles(CTX.category);
    console.log(`[${CTX.logPrefix}] candidatas: ${titles.length}`);
  }
  if (limit) titles = titles.slice(0, limit);

  const now = new Date().toISOString();
  /** @type {{ row: object, pageTitle: string, resolvedTitle: string }[]} */
  const pending = [];
  let sessionUpserted = 0;
  let sessionNoParts = 0;
  let sessionAlready = 0;
  let sessionArr = 0;
  let sessionFail = 0;
  let sessionCheckpoint = 0;
  let createdComposers = 0;
  let keptParts = 0;
  let keptPackaged = 0;
  let processedSinceMeta = 0;
  let nextReportAt = REPORT_EVERY;

  const persistMeta = (force = false) => {
    if (!force && processedSinceMeta < CHECKPOINT_EVERY) return;
    saveMeta(meta);
    processedSinceMeta = 0;
  };

  const afterUpsert = (n, i, titlesLen) => {
    sessionUpserted += n;
    meta.stats.upserted += n;
    console.log(`[upsert] +${n} (sesión ${sessionUpserted})`);
    while (sessionUpserted >= nextReportAt) {
      writeReport(
        `subidas=${sessionUpserted} acum=${meta.stats.upserted} idx=${i + 1}/${titlesLen} noParts=${sessionNoParts} already=${sessionAlready} arr=${sessionArr} fail=${sessionFail} ckpt=${sessionCheckpoint}`,
      );
      nextReportAt += REPORT_EVERY;
    }
    saveMeta(meta);
    processedSinceMeta = 0;
  };

  for (let i = 0; i < titles.length; i++) {
    const pageTitle = titles[i];
    try {
      if (
        !titlesOnly &&
        (doneSet.has(pageTitle) || doneSet.has(pageTitle.replace(/_/g, " ")))
      ) {
        sessionCheckpoint += 1;
        if ((i + 1) % 500 === 0) {
          console.log(
            `[${CTX.logPrefix}] ${i + 1}/${titles.length} resume-skip=${sessionCheckpoint} upserted=${sessionUpserted} noParts=${sessionNoParts}`,
          );
        }
        continue;
      }

      if (
        !titlesOnly &&
        (existingTitles.has(pageTitle) ||
          existingTitles.has(pageTitle.replace(/_/g, " ")))
      ) {
        sessionAlready += 1;
        meta.stats.skippedAlready += 1;
        markProcessed(doneSet, pageTitle);
        processedSinceMeta += 1;
        persistMeta();
        continue;
      }

      const parsedPage = await parseWorkPage(pageTitle);
      const wt = parsedPage.wikitext || "";
      const resolvedTitle = parsedPage.title || pageTitle;
      const cats = parsedPage.categories || [];

      if (isArrangementOnlyPage(resolvedTitle, cats)) {
        sessionArr += 1;
        meta.stats.skippedArr += 1;
        markProcessed(doneSet, pageTitle, resolvedTitle);
        processedSinceMeta += 1;
        persistMeta();
        await sleep(Math.min(100, delayMs));
        continue;
      }

      const hasPartsLoose = /===Parts===/i.test(wt);
      const hasPackaged = /===Scores and Parts===/i.test(wt);
      const hasScore =
        /===Full Scores===/i.test(wt) || /===Scores===/i.test(wt) || hasPackaged;

      if (!hasUsablePartsSection(wt)) {
        sessionNoParts += 1;
        meta.stats.skippedNoParts += 1;
        markProcessed(doneSet, pageTitle, resolvedTitle);
        processedSinceMeta += 1;
        persistMeta();
        if ((i + 1) % 40 === 0) {
          console.log(
            `[${CTX.logPrefix}] ${i + 1}/${titles.length} new=${sessionUpserted} noParts=${sessionNoParts} already=${sessionAlready} ckpt=${sessionCheckpoint}`,
          );
        }
        await sleep(delayMs);
        continue;
      }

      if (existingTitles.has(resolvedTitle) || existingTitles.has(pageTitle)) {
        sessionAlready += 1;
        meta.stats.skippedAlready += 1;
        if (hasPartsLoose) {
          keptParts += 1;
          meta.stats.keptParts += 1;
        } else if (hasPackaged) {
          keptPackaged += 1;
          meta.stats.keptPackaged += 1;
        }
        markProcessed(doneSet, pageTitle, resolvedTitle);
        processedSinceMeta += 1;
        persistMeta();
        await sleep(Math.min(100, delayMs));
        continue;
      }

      const metaPage = parseImslpPageTitle(resolvedTitle);
      if (hasPartsLoose) {
        keptParts += 1;
        meta.stats.keptParts += 1;
      } else if (hasPackaged) {
        keptPackaged += 1;
        meta.stats.keptPackaged += 1;
      }

      const genre_bucket =
        CTX.fixedBucket ||
        inferOrchestraGenreBucket(resolvedTitle, cats, wt);
      meta.bucketCounts[genre_bucket] = (meta.bucketCounts[genre_bucket] || 0) + 1;

      let comp = matchComposer(
        composers,
        metaPage.composerApellido,
        metaPage.composerNombre,
      );
      if (!comp && metaPage.composerApellido) {
        const { data: inserted, error } = await supabase
          .from("compositores")
          .insert({
            apellido: metaPage.composerApellido,
            nombre: metaPage.composerNombre || null,
          })
          .select("id, apellido, nombre, id_pais")
          .single();
        if (error) {
          const { data: again } = await supabase
            .from("compositores")
            .select("id, apellido, nombre, id_pais")
            .ilike("apellido", metaPage.composerApellido);
          comp = matchComposer(
            again || [],
            metaPage.composerApellido,
            metaPage.composerNombre,
          );
          if (!comp) throw error;
        } else {
          comp = inserted;
          composers.push(inserted);
          createdComposers += 1;
          meta.stats.createdComposers += 1;
        }
      }

      const tFold = fold(metaPage.workTitle);
      const aFold = fold(metaPage.composerApellido);
      const obraHit =
        obrasIndex.find((o) => {
          const ot = fold(o.titulo_plain);
          if (!tFold || tFold.length < 3) return false;
          if (!ot.includes(tFold) && !tFold.includes(ot)) return false;
          if (!aFold) return true;
          return (o.compositores || []).some((c) => fold(c.apellido) === aFold);
        }) || null;

      const suggested_tag_ids = tagNamesForBucket(genre_bucket, metaPage.workTitle)
        .map((n) => tagByName.get(n))
        .filter(Boolean);

      pending.push({
        pageTitle,
        resolvedTitle,
        row: {
          imslp_page_title: resolvedTitle,
          imslp_url: buildImslpWorkUrl(resolvedTitle),
          work_title: metaPage.workTitle || resolvedTitle,
          composer_label: metaPage.composerLabel || "",
          composer_apellido: metaPage.composerApellido || null,
          composer_nombre: metaPage.composerNombre || null,
          genre_bucket,
          has_parts: true,
          has_full_score: hasScore,
          instrumentacion: null,
          suggested_tag_ids,
          id_compositor: comp?.id ?? null,
          id_pais: comp?.id_pais ?? null,
          id_obra_ofrn: obraHit?.id ?? null,
          scraped_at: now,
          updated_at: now,
        },
      });
      existingTitles.add(resolvedTitle);

      if (pending.length >= UPSERT_EVERY) {
        const n = await flushPending(supabase, pending, doneSet);
        afterUpsert(n, i, titles.length);
      }

      if ((i + 1) % 40 === 0 || i + 1 === titles.length) {
        console.log(
          `[${CTX.logPrefix}] ${i + 1}/${titles.length} new=${sessionUpserted}+buf${pending.length} noParts=${sessionNoParts} already=${sessionAlready} arr=${sessionArr} fail=${sessionFail} ckpt=${sessionCheckpoint} :: ${metaPage.composerApellido} — ${metaPage.workTitle} [${genre_bucket}]`,
        );
      }
    } catch (e) {
      sessionFail += 1;
      meta.stats.skippedFail += 1;
      console.warn(`[fail] ${pageTitle}:`, e.message || e);
      saveMeta(meta);
    }
    await sleep(delayMs);
  }

  if (pending.length) {
    const n = await flushPending(supabase, pending, doneSet);
    afterUpsert(n, titles.length - 1, titles.length);
  }

  meta.finished = !titlesOnly;
  saveMeta(meta);

  writeReport(
    `FIN subidas=${sessionUpserted} acum=${meta.stats.upserted} noParts=${sessionNoParts} already=${sessionAlready} arr=${sessionArr} fail=${sessionFail} ckpt=${sessionCheckpoint}`,
  );

  const bucketSummary = Object.entries(meta.bucketCounts || {})
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");
  const summary = [
    `Fuente: ${CTX.category}`,
    `Candidatas: ${titles.length}`,
    `Sesión upsert: ${sessionUpserted}`,
    `Sesión already: ${sessionAlready}; noParts: ${sessionNoParts}; arr: ${sessionArr}; fail: ${sessionFail}; ckpt-skip: ${sessionCheckpoint}`,
    `Acumulado meta upsert: ${meta.stats.upserted}; noParts: ${meta.stats.skippedNoParts}`,
    `Compositores+ sesión: ${createdComposers}`,
    `Buckets acum: ${bucketSummary || "(ninguno)"}`,
    `Parts loose≈${keptParts}; packaged≈${keptPackaged}`,
    `Checkpoint: ${CTX.donePath}`,
    `Siguiente: enrich-imslp-catalog-pass-b.mjs (enriched_at IS NULL)`,
    `UTC: ${new Date().toISOString()}`,
  ].join("\n");
  console.log(`OK ${CTX.category} Pasada A\n` + summary);
  if (!noMail) await sendMail(supabase, summary);
}
