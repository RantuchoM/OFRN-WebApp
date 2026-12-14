/**
 * Fase 2b — Percusión (alta 2025-12-06).
 *
 * Stubs típicos: `Percusion 1` (id_instrumento 13).
 * Reglas (prioridad: genérico/named aux antes que Timp):
 *  1) Exactamente 1 PDF genérico (Percusión / Percussion / Perc [n]) entre no-timp → link + rename «Percusión»
 *  2) Si no hay genérico y hay exactamente 1 PDF auxiliar nombrado (no timp) → link + rename al prefijo Drive
 *  3) Varios genéricos: si exactamente uno es sin número/romano → ese
 *  4) Si no queda nada no-timp y hay exactamente 1 PDF Timp (`Perc Timp`, Timbales…) → link + rename al prefijo Drive
 *  5) Ambiguo (varios named / varios timp) → report, sin update
 *
 * Reusa cache Drive de fase 1/2.
 *
 *   node scripts/backfill-bulk20251206-particella-urls-perc.mjs --dry-run
 *   node scripts/backfill-bulk20251206-particella-urls-perc.mjs --dry-run --ids=997,1040,1051,2462
 *   node scripts/backfill-bulk20251206-particella-urls-perc.mjs --apply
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
import { getDriveFilePrefix } from "./lib/drivePartMatcher.mjs";
import { SB_KEY, SB_URL, sqlEscape } from "./lib/repertoireSeedUtils.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const TEMP_DIR = join(ROOT, "supabase", ".temp");
const CACHE_PATH = join(TEMP_DIR, "backfill_bulk20251206_drive_cache.json");
const REPORT_PATH = join(TEMP_DIR, "backfill_bulk20251206_urls_perc_report.json");
const SQL_PATH = join(TEMP_DIR, "backfill_bulk20251206_urls_perc.sql");

const CONCURRENCY = 4;
const BULK_DATE = "2025-12-06";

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

function isEmptyUrl(url) {
  if (url == null) return true;
  if (typeof url === "string") {
    const t = url.trim();
    return t === "" || t === "null" || t === "[]";
  }
  return Array.isArray(url) ? url.length === 0 : false;
}

function urlPayload(file) {
  return JSON.stringify([{ url: file.webViewLink, description: file.name }]);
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

function usablePdfs(pdfs) {
  return (pdfs || []).filter((f) => {
    const up = String(f.name || "").toUpperCase();
    return !up.startsWith("PORTADA") && !up.startsWith("AUDIO");
  });
}

function fold(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function isPercusionStub(name) {
  return /^perc/i.test(String(name || "").trim());
}

function filePrefixFold(file) {
  return fold(getDriveFilePrefix(file));
}

/** Timbal / timpani / Perc Timp(+N) — nunca auto-asignar al stub Percusion. */
function isTimpPrefix(pref) {
  const p = fold(pref);
  if (/timp\s*\+/.test(p)) return true;
  if (/^(perc[- ]?)?(timp|timbal|timbales|timpani)\b/.test(p)) return true;
  if (/^(timp|timbal|timbales|timpani)\b/.test(p)) return true;
  if (/\btimpani\b/.test(p) && !/\bxilo|\bmarimba|\bvibra|\bglock/.test(p)) {
    return true;
  }
  return false;
}

function isGenericPercPrefix(pref) {
  const p = fold(pref);
  if (/^percusi[oó]n(\s*[xiv0-9]+)?$/.test(p)) return true;
  if (/^percussion(\s*[xiv0-9]+)?$/.test(p)) return true;
  if (/^perc(\s*[xiv0-9]+)?$/.test(p)) return true;
  if (/^percusi[oó]n\s*[x×]\s*\d+$/.test(p)) return true;
  return false;
}

/** Genérico sin atril / romano (el “principal” si hay Percusión + Percusión II). */
function isUnnumberedGeneric(pref) {
  const p = fold(pref);
  return (
    p === "percusion" ||
    p === "percussion" ||
    p === "perc"
  );
}

function isPercFamilyFile(file) {
  const pref = filePrefixFold(file);
  if (!pref) return false;
  if (isTimpPrefix(pref)) return true;
  if (isGenericPercPrefix(pref)) return true;
  return /^(perc|marimba|xilo|vibra|glock|campan|bater|bombo|platill|caja|tamb|cymbal|snare|bass drum|tam[- ]?tam|triang|redobl|casta|mallet|celesta|pandeir|tom)\b/.test(
    pref,
  );
}

/**
 * Elige un PDF seguro para el stub Percusion*, o null.
 * @returns {{ file, rule, renameTo } | null}
 */
function pickPercFile(candidates) {
  if (!candidates.length) return null;

  const nonTimp = candidates.filter((f) => !isTimpPrefix(filePrefixFold(f)));
  const gen = nonTimp.filter((f) => isGenericPercPrefix(filePrefixFold(f)));
  const named = nonTimp.filter((f) => !isGenericPercPrefix(filePrefixFold(f)));

  if (gen.length === 1) {
    return {
      file: gen[0],
      rule: candidates.length === 1 ? "perc_singleton_generic" : "perc_prefer_generic",
      renameTo: "Percusión",
    };
  }

  if (gen.length > 1) {
    const unnumbered = gen.filter((f) => isUnnumberedGeneric(filePrefixFold(f)));
    if (unnumbered.length === 1) {
      return {
        file: unnumbered[0],
        rule: "perc_prefer_unnumbered_generic",
        renameTo: "Percusión",
      };
    }
    return null;
  }

  if (named.length === 1) {
    const file = named[0];
    const renameTo = String(getDriveFilePrefix(file) || "")
      .replace(/\s+/g, " ")
      .trim();
    return {
      file,
      rule: candidates.length === 1 ? "perc_singleton_named" : "perc_prefer_named",
      renameTo: renameTo || null,
    };
  }

  // Solo Timp en Drive: el stub Percusion es esa silla (rename al prefijo).
  const timpOnly = candidates.filter((f) => isTimpPrefix(filePrefixFold(f)));
  if (nonTimp.length === 0 && timpOnly.length === 1) {
    const file = timpOnly[0];
    const renameTo = String(getDriveFilePrefix(file) || "")
      .replace(/\s+/g, " ")
      .trim();
    return {
      file,
      rule: "perc_singleton_timp",
      renameTo: renameTo || "Perc Timp",
    };
  }

  return null;
}

function matchPerc(stubs, pdfs, usedFileIds) {
  const usable = usablePdfs(pdfs);
  const linked = [];
  const skipped = [];
  const used = new Set(usedFileIds || []);

  const percStubs = stubs.filter((s) => isPercusionStub(s.nombre_archivo));
  for (const part of percStubs) {
    const cands = usable.filter(
      (f) => !used.has(f.id) && isPercFamilyFile(f),
    );
    if (!cands.length) {
      skipped.push({
        partId: part.id,
        nombre_archivo: part.nombre_archivo,
        reason: "no_perc_pdf",
        files: [],
      });
      continue;
    }
    const pick = pickPercFile(cands);
    if (!pick) {
      skipped.push({
        partId: part.id,
        nombre_archivo: part.nombre_archivo,
        reason: "ambiguous",
        files: cands.map((f) => f.name),
      });
      continue;
    }
    used.add(pick.file.id);
    linked.push({
      partId: part.id,
      nombre_archivo: part.nombre_archivo,
      fileId: pick.file.id,
      fileName: pick.file.name,
      webViewLink: pick.file.webViewLink,
      url_archivo: urlPayload(pick.file),
      rule: pick.rule,
      renameTo:
        pick.renameTo && pick.renameTo !== part.nombre_archivo
          ? pick.renameTo
          : null,
      nota_organico: null,
    });
  }

  return { linked, skipped };
}

async function listPdfsCached(folderId, cache) {
  if (cache[folderId]?.ok) {
    return { ok: true, files: cache[folderId].files };
  }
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

async function fetchCandidateObras() {
  if (onlyIds?.length) {
    const rows = [];
    for (const id of onlyIds) {
      rows.push(
        ...(await restGet(
          `obras?select=id,titulo,link_drive,estado,created_at&id=eq.${id}`,
        )),
      );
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
    `obras_particellas?select=id,id_obra,nombre_archivo,id_instrumento,url_archivo,nota_organico` +
      `&id_obra=eq.${obraId}&order=nombre_archivo`,
  );
}

/** File ids already claimed by any linked particella of the obra. */
function usedFileIdsFromParts(parts) {
  const ids = new Set();
  for (const p of parts || []) {
    if (isEmptyUrl(p.url_archivo)) continue;
    try {
      const raw =
        typeof p.url_archivo === "string"
          ? JSON.parse(p.url_archivo)
          : p.url_archivo;
      for (const item of Array.isArray(raw) ? raw : []) {
        const url = item?.url || "";
        const m = String(url).match(/\/file\/d\/([A-Za-z0-9_-]+)/);
        if (m) ids.add(m[1]);
      }
    } catch {
      /* ignore */
    }
  }
  return ids;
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
  let sql = `-- Backfill perc fase 2b alta ${BULK_DATE}
-- Generado: ${new Date().toISOString()}
-- Updates: ${updates.length}

`;
  for (const u of updates) {
    const sets = [`url_archivo = '${sqlEscape(u.url_archivo)}'`];
    if (u.renameTo) {
      sets.push(`nombre_archivo = '${sqlEscape(u.renameTo)}'`);
    }
    sql += `UPDATE obras_particellas
SET ${sets.join(",\n    ")}
WHERE id = ${u.partId}
  AND (url_archivo IS NULL OR COALESCE(url_archivo, '') IN ('', 'null', '[]'));

`;
  }
  return sql;
}

async function main() {
  mkdirSync(TEMP_DIR, { recursive: true });
  console.log(
    `Perc fase 2b | ${apply ? "APPLY" : "DRY-RUN"}` +
      (limit ? ` | limit=${limit}` : "") +
      (onlyIds ? ` | ids=${onlyIds.join(",")}` : ""),
  );

  let obras = await fetchCandidateObras();
  const withPercStubs = [];
  for (const obra of obras) {
    const parts = await fetchParts(obra.id);
    const stubs = parts.filter(
      (p) => isEmptyUrl(p.url_archivo) && isPercusionStub(p.nombre_archivo),
    );
    if (!stubs.length) continue;
    withPercStubs.push({ obra, parts, stubs });
    if (limit && withPercStubs.length >= limit) break;
  }
  console.log(`Obras con stubs Perc* vacíos: ${withPercStubs.length}`);

  const cache = loadCache();
  let n = 0;
  const obraResults = await mapPool(withPercStubs, CONCURRENCY, async (row) => {
    const { obra, parts, stubs } = row;
    const folderId = extractDriveFolderId(obra.link_drive);
    if (!folderId) {
      return {
        id: obra.id,
        status: "bad_link",
        linked: [],
        skipped: stubs.map((s) => ({
          partId: s.id,
          nombre_archivo: s.nombre_archivo,
          reason: "bad_link",
          files: [],
        })),
      };
    }
    const listed = await listPdfsCached(folderId, cache);
    n += 1;
    if (n % 25 === 0) saveCache(cache);
    if (!listed.ok) {
      return {
        id: obra.id,
        status: "drive_error",
        error: listed.reason,
        linked: [],
        skipped: stubs.map((s) => ({
          partId: s.id,
          nombre_archivo: s.nombre_archivo,
          reason: "drive_error",
          files: [],
        })),
      };
    }
    const used = usedFileIdsFromParts(parts);
    const match = matchPerc(stubs, listed.files, used);
    return {
      id: obra.id,
      titulo: obra.titulo,
      folderId,
      status: match.linked.length ? "linked" : "skipped",
      linked: match.linked,
      skipped: match.skipped,
    };
  });
  saveCache(cache);

  const allUpdates = obraResults.flatMap((o) => o.linked || []);
  const byRule = {};
  for (const u of allUpdates) {
    byRule[u.rule] = (byRule[u.rule] || 0) + 1;
  }
  const skippedFlat = obraResults.flatMap((o) =>
    (o.skipped || []).map((s) => ({ obraId: o.id, ...s })),
  );
  const bySkip = {};
  for (const s of skippedFlat) {
    bySkip[s.reason] = (bySkip[s.reason] || 0) + 1;
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    mode: apply ? "apply" : "dry-run",
    obrasScanned: withPercStubs.length,
    partsLinked: allUpdates.length,
    byRule,
    skipped: skippedFlat.length,
    bySkip,
  };

  writeFileSync(
    REPORT_PATH,
    JSON.stringify({ summary, obras: obraResults, skipped: skippedFlat }, null, 2),
    "utf8",
  );
  writeFileSync(SQL_PATH, buildSql(allUpdates), "utf8");

  console.log("\n=== SUMMARY ===");
  console.log(JSON.stringify(summary, null, 2));
  console.log(`Report: ${REPORT_PATH}`);
  console.log(`SQL:    ${SQL_PATH} (${allUpdates.length} updates)`);

  for (const sampleId of [997, 1040, 1051, 1175, 993, 1010, 2462]) {
    const o = obraResults.find((x) => x.id === sampleId);
    if (!o) continue;
    console.log(`\n#${sampleId}: linked=${o.linked.length} skipped=${o.skipped.length}`);
    for (const l of o.linked) {
      console.log(
        `  [${l.rule}] ${l.nombre_archivo}` +
          (l.renameTo ? ` → ${l.renameTo}` : "") +
          ` ← ${l.fileName}`,
      );
    }
    for (const s of o.skipped) {
      console.log(
        `  skip(${s.reason}): ${s.nombre_archivo} files=${JSON.stringify(
          (s.files || []).map((f) => String(f).split(" - ")[0]),
        )}`,
      );
    }
  }

  if (apply) {
    console.log(
      `\nSQL listo (${allUpdates.length}). Aplicá con MCP execute_sql / chunks.`,
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
