/**
 * Backfill seguro de url_archivo para la alta masiva 2025-12-06.
 * Solo matches score === 100, 1:1, sin crear/borrar particellas.
 *
 *   node scripts/backfill-bulk20251206-particella-urls.mjs --dry-run
 *   node scripts/backfill-bulk20251206-particella-urls.mjs --dry-run --limit=20
 *   node scripts/backfill-bulk20251206-particella-urls.mjs --dry-run --ids=2462,2467,2470
 *   node scripts/backfill-bulk20251206-particella-urls.mjs --apply
 *   node scripts/backfill-bulk20251206-particella-urls.mjs --apply --from-report
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { listFolderTree } from "./lib/cicloCamaraNmaDrive.mjs";
import { getMatchScore } from "./lib/drivePartMatcher.mjs";
import { SB_KEY, SB_URL, sleep, sqlEscape } from "./lib/repertoireSeedUtils.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const TEMP_DIR = join(ROOT, "supabase", ".temp");
const REPORT_PATH = join(TEMP_DIR, "backfill_bulk20251206_urls_report.json");
const SQL_PATH = join(TEMP_DIR, "backfill_bulk20251206_urls.sql");
const CACHE_PATH = join(TEMP_DIR, "backfill_bulk20251206_drive_cache.json");

const CONCURRENCY = 4;
const BULK_DATE = "2025-12-06";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run") || !args.includes("--apply");
const apply = args.includes("--apply");
const fromReport = args.includes("--from-report");
const limitArg = args.find((a) => a.startsWith("--limit="));
const limit = limitArg ? Number(limitArg.split("=")[1]) : null;
const idsArg = args.find((a) => a.startsWith("--ids="));
const onlyIds = idsArg
  ? idsArg
      .split("=")[1]
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
  : null;

function restHeaders(extra = {}) {
  return {
    Authorization: `Bearer ${SB_KEY}`,
    apikey: SB_KEY,
    "Content-Type": "application/json",
    ...extra,
  };
}

async function restGet(path) {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    headers: restHeaders(),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`REST ${res.status}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

function extractDriveFolderId(link) {
  const s = String(link || "");
  const m1 = s.match(/\/folders\/([A-Za-z0-9_-]+)/);
  if (m1) return m1[1];
  const m2 = s.match(/[?&]id=([A-Za-z0-9_-]+)/);
  if (m2) return m2[1];
  const m3 = s.match(/\/open\?id=([A-Za-z0-9_-]+)/);
  if (m3) return m3[1];
  return null;
}

function isEmptyUrl(url) {
  if (url == null) return true;
  if (typeof url === "string") {
    const t = url.trim();
    return t === "" || t === "null" || t === "[]";
  }
  if (Array.isArray(url)) return url.length === 0;
  return false;
}

function urlPayload(file) {
  return JSON.stringify([
    { url: file.webViewLink, description: file.name },
  ]);
}

function loadCache() {
  if (!existsSync(CACHE_PATH)) return {};
  try {
    return JSON.parse(readFileSync(CACHE_PATH, "utf8"));
  } catch {
    return {};
  }
}

function saveCache(cache) {
  mkdirSync(TEMP_DIR, { recursive: true });
  writeFileSync(CACHE_PATH, JSON.stringify(cache), "utf8");
}

async function fetchCandidateObras() {
  if (onlyIds?.length) {
    const rows = [];
    for (const id of onlyIds) {
      const batch = await restGet(
        `obras?select=id,titulo,link_drive,estado,created_at&id=eq.${id}`,
      );
      rows.push(...batch);
    }
    return rows;
  }

  const out = [];
  const pageSize = 200;
  let from = 0;
  for (;;) {
    const res = await fetch(
      `${SB_URL}/rest/v1/obras?select=id,titulo,link_drive,estado,created_at` +
        `&estado=eq.Oficial` +
        `&created_at=gte.${BULK_DATE}T00:00:00Z` +
        `&created_at=lt.2025-12-07T00:00:00Z` +
        `&link_drive=not.is.null` +
        `&order=id` +
        `&limit=${pageSize}&offset=${from}`,
      { headers: restHeaders() },
    );
    if (!res.ok) throw new Error(`obras list ${res.status}: ${await res.text()}`);
    const batch = await res.json();
    const withLink = batch.filter((o) => String(o.link_drive || "").trim());
    out.push(...withLink);
    if (batch.length < pageSize) break;
    from += pageSize;
  }
  return out;
}

async function fetchParts(obraId) {
  return restGet(
    `obras_particellas?select=id,id_obra,nombre_archivo,id_instrumento,url_archivo` +
      `&id_obra=eq.${obraId}&order=nombre_archivo`,
  );
}

async function listPdfsCached(folderId, cache) {
  if (cache[folderId]?.ok) {
    return { ok: true, files: cache[folderId].files, cached: true };
  }
  if (cache[folderId]?.ok === false && cache[folderId]?.permanent) {
    return {
      ok: false,
      reason: cache[folderId].reason || "denegado",
      cached: true,
    };
  }

  const tree = await listFolderTree(folderId);
  if (!tree.ok) {
    const permanent = tree.reason === "denegado";
    cache[folderId] = {
      ok: false,
      reason: tree.reason || "error",
      permanent,
      at: new Date().toISOString(),
    };
    return { ok: false, reason: tree.reason || "error", cached: false };
  }

  const files = (tree.files || []).filter((f) => /\.pdf$/i.test(f.name || ""));
  cache[folderId] = {
    ok: true,
    files: files.map((f) => ({
      id: f.id,
      name: f.name,
      webViewLink: f.webViewLink,
      mimeType: f.mimeType,
    })),
    at: new Date().toISOString(),
  };
  return { ok: true, files: cache[folderId].files, cached: false };
}

/**
 * Solo score 100, 1:1 estricto.
 * Omite si la parte tiene >1 candidato 100 o el PDF es reclamado por >1 parte.
 */
function matchScore100Strict(stubs, pdfs) {
  const usable = (pdfs || []).filter((f) => {
    const up = String(f.name || "").toUpperCase();
    return !up.startsWith("PORTADA") && !up.startsWith("AUDIO");
  });

  const singletonFamilyKeys = new Set(); // no usado en score 100 puro
  const matchContext = { singletonFamilyKeys };

  const edges = [];
  const ambiguous = [];
  const unmatched = [];

  for (const part of stubs) {
    const cands = usable
      .map((file) => ({
        file,
        score: getMatchScore(
          {
            nombre_archivo: part.nombre_archivo,
            id_instrumento: part.id_instrumento,
          },
          file,
          matchContext,
        ),
      }))
      .filter((c) => c.score === 100);

    if (cands.length === 1) {
      edges.push({ part, file: cands[0].file });
    } else if (cands.length > 1) {
      ambiguous.push({
        partId: part.id,
        nombre_archivo: part.nombre_archivo,
        reason: "multiple_score_100",
        files: cands.map((c) => c.file.name),
      });
    } else {
      unmatched.push({
        partId: part.id,
        nombre_archivo: part.nombre_archivo,
      });
    }
  }

  const byFile = new Map();
  for (const e of edges) {
    const list = byFile.get(e.file.id) || [];
    list.push(e);
    byFile.set(e.file.id, list);
  }

  const linked = [];
  for (const [, list] of byFile) {
    if (list.length === 1) {
      linked.push({
        partId: list[0].part.id,
        nombre_archivo: list[0].part.nombre_archivo,
        fileId: list[0].file.id,
        fileName: list[0].file.name,
        webViewLink: list[0].file.webViewLink,
        url_archivo: urlPayload(list[0].file),
      });
    } else {
      for (const e of list) {
        ambiguous.push({
          partId: e.part.id,
          nombre_archivo: e.part.nombre_archivo,
          reason: "file_contended",
          files: list.map((x) => x.file.name),
        });
      }
    }
  }

  const linkedIds = new Set(linked.map((l) => l.partId));
  const ambIds = new Set(ambiguous.map((a) => a.partId));
  const stillUnmatched = unmatched.filter(
    (u) => !linkedIds.has(u.partId) && !ambIds.has(u.partId),
  );

  const usedFileIds = new Set(linked.map((l) => l.fileId));
  const unusedPdfs = usable
    .filter((f) => !usedFileIds.has(f.id))
    .map((f) => f.name);

  return { linked, ambiguous, unmatched: stillUnmatched, unusedPdfs };
}

async function mapPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    for (;;) {
      const i = idx++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () => worker()),
  );
  return results;
}

function buildSql(updates) {
  let sql = `-- Backfill url_archivo alta ${BULK_DATE} (score 100, 1:1)
-- Generado: ${new Date().toISOString()}
-- Updates: ${updates.length}

`;
  for (const u of updates) {
    sql += `UPDATE obras_particellas
SET url_archivo = '${sqlEscape(u.url_archivo)}'
WHERE id = ${u.partId}
  AND (url_archivo IS NULL OR COALESCE(url_archivo, '') IN ('', 'null', '[]'));

`;
  }
  return sql;
}

async function applyUpdatesViaRest(updates) {
  let ok = 0;
  let fail = 0;
  const errors = [];
  for (const u of updates) {
    const res = await fetch(
      `${SB_URL}/rest/v1/obras_particellas?id=eq.${u.partId}` +
        `&or=(url_archivo.is.null,url_archivo.eq.)`,
      {
        method: "PATCH",
        headers: restHeaders({ Prefer: "return=minimal" }),
        body: JSON.stringify({ url_archivo: u.url_archivo }),
      },
    );
    if (res.ok || res.status === 204) ok += 1;
    else {
      fail += 1;
      if (errors.length < 10) {
        errors.push({
          partId: u.partId,
          status: res.status,
          body: (await res.text()).slice(0, 200),
        });
      }
    }
    if (ok % 50 === 0) await sleep(50);
  }
  return { ok, fail, errors };
}

async function main() {
  mkdirSync(TEMP_DIR, { recursive: true });

  if (apply && fromReport) {
    if (!existsSync(REPORT_PATH)) {
      throw new Error(`No existe report ${REPORT_PATH}. Corré --dry-run primero.`);
    }
    const report = JSON.parse(readFileSync(REPORT_PATH, "utf8"));
    const updates = [];
    for (const obra of report.obras || []) {
      for (const link of obra.linked || []) {
        updates.push(link);
      }
    }
    writeFileSync(SQL_PATH, buildSql(updates), "utf8");
    console.log(`SQL: ${SQL_PATH} (${updates.length} updates)`);
    console.log(
      "Aplicá con MCP execute_sql $file: o npx supabase db query --linked -f …",
    );
    console.log("Intentando PATCH REST (puede fallar por RLS)…");
    const result = await applyUpdatesViaRest(updates);
    console.log(result);
    if (result.fail > 0) {
      console.log(
        `REST falló en ${result.fail}. Usá el SQL generado vía Supabase MCP/CLI.`,
      );
      process.exitCode = 2;
    }
    return;
  }

  console.log(
    `Modo: ${apply ? "APPLY" : "DRY-RUN"} | concurrency=${CONCURRENCY}` +
      (limit ? ` | limit=${limit}` : "") +
      (onlyIds ? ` | ids=${onlyIds.join(",")}` : ""),
  );

  let obras = await fetchCandidateObras();
  console.log(`Obras candidatas (fecha ${BULK_DATE}): ${obras.length}`);

  // Filtrar las que tienen al menos un stub sin URL
  const withStubs = [];
  for (const obra of obras) {
    const parts = await fetchParts(obra.id);
    const stubs = parts.filter((p) => isEmptyUrl(p.url_archivo));
    if (!stubs.length) continue;
    withStubs.push({ obra, parts, stubs });
    if (limit && withStubs.length >= limit) break;
  }
  console.log(`Con stubs sin URL: ${withStubs.length}`);

  const cache = loadCache();
  let cacheDirty = 0;

  const obraResults = await mapPool(withStubs, CONCURRENCY, async (row) => {
    const { obra, stubs } = row;
    const folderId = extractDriveFolderId(obra.link_drive);
    if (!folderId) {
      return {
        id: obra.id,
        titulo: obra.titulo,
        status: "bad_link",
        stubs: stubs.length,
        pdfs: 0,
        linked: [],
        ambiguous: [],
        unmatched: stubs.map((s) => ({
          partId: s.id,
          nombre_archivo: s.nombre_archivo,
        })),
        unusedPdfs: [],
        error: "no_folder_id",
      };
    }

    const listed = await listPdfsCached(folderId, cache);
    cacheDirty += 1;
    if (cacheDirty % 10 === 0) saveCache(cache);

    if (!listed.ok) {
      return {
        id: obra.id,
        titulo: obra.titulo,
        folderId,
        status: "drive_error",
        stubs: stubs.length,
        pdfs: 0,
        linked: [],
        ambiguous: [],
        unmatched: stubs.map((s) => ({
          partId: s.id,
          nombre_archivo: s.nombre_archivo,
        })),
        unusedPdfs: [],
        error: listed.reason,
      };
    }

    const match = matchScore100Strict(stubs, listed.files);
    const status =
      match.linked.length === 0
        ? stubs.length
          ? "no_easy_links"
          : "empty"
        : match.linked.length === stubs.length
          ? "easy_full"
          : "easy_partial";

    return {
      id: obra.id,
      titulo: obra.titulo,
      folderId,
      status,
      stubs: stubs.length,
      pdfs: listed.files.length,
      linked: match.linked,
      ambiguous: match.ambiguous,
      unmatched: match.unmatched,
      unusedPdfs: match.unusedPdfs,
    };
  });

  saveCache(cache);

  const summary = {
    generatedAt: new Date().toISOString(),
    mode: apply ? "apply" : "dry-run",
    bulkDate: BULK_DATE,
    obrasScanned: withStubs.length,
    obrasEasyFull: obraResults.filter((o) => o.status === "easy_full").length,
    obrasEasyPartial: obraResults.filter((o) => o.status === "easy_partial")
      .length,
    obrasNoEasy: obraResults.filter((o) => o.status === "no_easy_links").length,
    obrasDriveError: obraResults.filter((o) => o.status === "drive_error")
      .length,
    partsLinked: obraResults.reduce((n, o) => n + (o.linked?.length || 0), 0),
    partsAmbiguous: obraResults.reduce(
      (n, o) => n + (o.ambiguous?.length || 0),
      0,
    ),
    partsUnmatched: obraResults.reduce(
      (n, o) => n + (o.unmatched?.length || 0),
      0,
    ),
  };

  const report = { summary, obras: obraResults };
  writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), "utf8");

  const allUpdates = obraResults.flatMap((o) => o.linked || []);
  writeFileSync(SQL_PATH, buildSql(allUpdates), "utf8");

  console.log("\n=== SUMMARY ===");
  console.log(JSON.stringify(summary, null, 2));
  console.log(`\nReport: ${REPORT_PATH}`);
  console.log(`SQL:    ${SQL_PATH} (${allUpdates.length} updates)`);

  for (const sampleId of [2462, 2467, 2470]) {
    const o = obraResults.find((x) => x.id === sampleId);
    if (!o) continue;
    console.log(
      `\nSample #${sampleId}: ${o.status} | stubs=${o.stubs} pdfs=${o.pdfs} ` +
        `linked=${o.linked.length} amb=${o.ambiguous.length} unmatched=${o.unmatched.length}`,
    );
    console.log(
      "  linked:",
      o.linked.map((l) => l.nombre_archivo).join(", ") || "(none)",
    );
    console.log(
      "  unmatched:",
      o.unmatched.map((u) => u.nombre_archivo).join(", ") || "(none)",
    );
  }

  if (apply) {
    console.log("\nAplicando vía REST PATCH…");
    const result = await applyUpdatesViaRest(allUpdates);
    console.log(result);
    if (result.fail > 0) {
      console.log(
        `REST falló en ${result.fail}/${allUpdates.length}. ` +
          `Ejecutá el SQL con MCP: execute_sql query=$file:${SQL_PATH}`,
      );
      process.exitCode = 2;
    } else {
      console.log(`Aplicados ${result.ok} updates vía REST.`);
    }
  } else {
    console.log("\nDry-run listo. Revisá el report y corré con --apply.");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
