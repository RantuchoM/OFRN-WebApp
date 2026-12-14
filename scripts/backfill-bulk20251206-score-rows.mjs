/**
 * Crea filas SCORE (id_instrumento 50) y las linkea a PDFs SCORE* en Drive
 * para obras de la alta 2025-12-06 (u --ids=) que tienen PDF pero no fila.
 *
 *   node scripts/backfill-bulk20251206-score-rows.mjs --dry-run
 *   node scripts/backfill-bulk20251206-score-rows.mjs --dry-run --ids=2462,2467,2470
 *   node scripts/backfill-bulk20251206-score-rows.mjs --apply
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
import { SB_KEY, SB_URL, sqlEscape } from "./lib/repertoireSeedUtils.mjs";
import {
  DIRECTOR_INSTRUMENT_ID,
  isScoreDriveFileName,
  isScoreParticella,
} from "../src/utils/obraScorePresence.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const TEMP_DIR = join(ROOT, "supabase", ".temp");
const CACHE_PATH = join(TEMP_DIR, "backfill_bulk20251206_drive_cache.json");
const REPORT_PATH = join(TEMP_DIR, "backfill_bulk20251206_score_rows_report.json");
const SQL_PATH = join(TEMP_DIR, "backfill_bulk20251206_score_rows.sql");

const BULK_DATE = "2025-12-06";
const CONCURRENCY = 4;

const args = process.argv.slice(2);
const apply = args.includes("--apply");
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

function restHeaders() {
  return {
    Authorization: `Bearer ${SB_KEY}`,
    apikey: SB_KEY,
    "Content-Type": "application/json",
  };
}

async function restGet(path) {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: restHeaders() });
  if (!res.ok) throw new Error(`REST ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

function extractDriveFolderId(link) {
  const s = String(link || "");
  return (
    s.match(/\/folders\/([A-Za-z0-9_-]+)/)?.[1] ||
    s.match(/[?&]id=([A-Za-z0-9_-]+)/)?.[1] ||
    null
  );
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

function urlPayload(files) {
  return JSON.stringify(
    files.map((f) => ({ url: f.webViewLink, description: f.name })),
  );
}

async function listPdfsCached(folderId, cache) {
  if (cache[folderId]?.ok) return { ok: true, files: cache[folderId].files };
  if (cache[folderId]?.ok === false && cache[folderId]?.permanent) {
    return { ok: false, reason: cache[folderId].reason || "denegado" };
  }
  const tree = await listFolderTree(folderId);
  if (!tree.ok) {
    cache[folderId] = {
      ok: false,
      reason: tree.reason || "error",
      permanent: tree.reason === "denegado",
      at: new Date().toISOString(),
    };
    return { ok: false, reason: tree.reason || "error" };
  }
  const files = (tree.files || [])
    .filter((f) => /\.pdf$/i.test(f.name || ""))
    .map((f) => ({
      id: f.id,
      name: f.name,
      webViewLink: f.webViewLink,
      mimeType: f.mimeType,
    }));
  cache[folderId] = { ok: true, files, at: new Date().toISOString() };
  return { ok: true, files };
}

async function fetchObras() {
  if (onlyIds?.length) {
    const rows = [];
    for (const id of onlyIds) {
      rows.push(
        ...(await restGet(
          `obras?select=id,titulo,link_drive,estado&id=eq.${id}`,
        )),
      );
    }
    return rows.filter((o) => String(o.link_drive || "").trim());
  }
  const out = [];
  const pageSize = 200;
  let from = 0;
  for (;;) {
    const res = await fetch(
      `${SB_URL}/rest/v1/obras?select=id,titulo,link_drive,estado` +
        `&estado=eq.Oficial` +
        `&created_at=gte.${BULK_DATE}T00:00:00Z` +
        `&created_at=lt.2025-12-07T00:00:00Z` +
        `&link_drive=not.is.null&order=id&limit=${pageSize}&offset=${from}`,
      { headers: restHeaders() },
    );
    if (!res.ok) throw new Error(`obras ${res.status}`);
    const batch = await res.json();
    out.push(...batch.filter((o) => String(o.link_drive || "").trim()));
    if (batch.length < pageSize) break;
    from += pageSize;
  }
  return out;
}

async function fetchParts(obraId) {
  return restGet(
    `obras_particellas?select=id,nombre_archivo,id_instrumento,url_archivo` +
      `&id_obra=eq.${obraId}`,
  );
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

function buildSql(creates) {
  let sql = `-- Backfill SCORE rows alta ${BULK_DATE}
-- Generado: ${new Date().toISOString()}
-- Creates: ${creates.length}

`;
  for (const c of creates) {
    sql += `-- obra ${c.obraId}: ${c.fileNames.join(" | ")}
INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
SELECT ${c.obraId}, '${DIRECTOR_INSTRUMENT_ID}', 'SCORE', '${sqlEscape(c.url_archivo)}', false
WHERE NOT EXISTS (
  SELECT 1 FROM obras_particellas p
  WHERE p.id_obra = ${c.obraId}
    AND (
      p.id_instrumento = '${DIRECTOR_INSTRUMENT_ID}'
      OR lower(p.nombre_archivo) LIKE 'score%'
      OR lower(p.nombre_archivo) LIKE 'director%'
    )
);

`;
  }
  return sql;
}

async function main() {
  mkdirSync(TEMP_DIR, { recursive: true });
  console.log(`SCORE rows | ${apply ? "APPLY" : "DRY-RUN"}`);

  let obras = await fetchObras();
  if (limit) obras = obras.slice(0, limit);
  console.log(`Obras candidatas: ${obras.length}`);

  const cache = loadCache();
  let n = 0;
  const results = await mapPool(obras, CONCURRENCY, async (obra) => {
    const parts = await fetchParts(obra.id);
    if (obraHasScore(parts)) {
      return { id: obra.id, status: "already_has_score", create: null };
    }
    const folderId = extractDriveFolderId(obra.link_drive);
    if (!folderId) {
      return { id: obra.id, status: "bad_link", create: null };
    }
    const listed = await listPdfsCached(folderId, cache);
    n += 1;
    if (n % 25 === 0) saveCache(cache);
    if (!listed.ok) {
      return { id: obra.id, status: "drive_error", error: listed.reason, create: null };
    }
    const scoreFiles = listed.files
      .filter((f) => isScoreDriveFileName(f.name))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
    if (!scoreFiles.length) {
      return { id: obra.id, status: "no_score_pdf", create: null };
    }
    return {
      id: obra.id,
      titulo: obra.titulo,
      status: "will_create",
      create: {
        obraId: obra.id,
        fileNames: scoreFiles.map((f) => f.name),
        url_archivo: urlPayload(scoreFiles),
      },
    };
  });
  saveCache(cache);

  const creates = results.filter((r) => r.create).map((r) => r.create);
  const summary = {
    generatedAt: new Date().toISOString(),
    mode: apply ? "apply" : "dry-run",
    obrasScanned: obras.length,
    alreadyHasScore: results.filter((r) => r.status === "already_has_score").length,
    noScorePdf: results.filter((r) => r.status === "no_score_pdf").length,
    driveError: results.filter((r) => r.status === "drive_error").length,
    willCreate: creates.length,
  };

  writeFileSync(
    REPORT_PATH,
    JSON.stringify({ summary, results }, null, 2),
    "utf8",
  );
  writeFileSync(SQL_PATH, buildSql(creates), "utf8");
  console.log(JSON.stringify(summary, null, 2));
  console.log(`Report: ${REPORT_PATH}`);
  console.log(`SQL:    ${SQL_PATH} (${creates.length} inserts)`);

  for (const id of [2462, 2467, 2470]) {
    const r = results.find((x) => x.id === id);
    if (r) console.log(`#${id}`, r.status, r.create?.fileNames || "");
  }
}

function obraHasScore(parts) {
  return (parts || []).some(isScoreParticella);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
