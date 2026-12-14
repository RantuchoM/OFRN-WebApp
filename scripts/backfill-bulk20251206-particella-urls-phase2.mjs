/**
 * Fase 2 del backfill alta 2025-12-06:
 *  1) Singletons score 45: link + quitar número del nombre_archivo
 *  2) Trombon 3 ↔ Trombón Bajo (tipado)
 *  3) Flauta 2 ↔ «Flauta 2-Picc» (o similar) → link + nota_organico «2-Picc»
 *  4) Percusión: SOLO reportar candidatos (no auto-link a Perc Timp)
 *
 * Reusa cache Drive de fase 1.
 *
 *   node scripts/backfill-bulk20251206-particella-urls-phase2.mjs --dry-run
 *   node scripts/backfill-bulk20251206-particella-urls-phase2.mjs --dry-run --ids=2462,2467,2470
 *   node scripts/backfill-bulk20251206-particella-urls-phase2.mjs --apply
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
import {
  getDriveFilePrefix,
  getMatchScore,
  instrumentFamilyKey,
} from "./lib/drivePartMatcher.mjs";
import { SB_KEY, SB_URL, sqlEscape } from "./lib/repertoireSeedUtils.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const TEMP_DIR = join(ROOT, "supabase", ".temp");
const CACHE_PATH = join(TEMP_DIR, "backfill_bulk20251206_drive_cache.json");
const REPORT_PATH = join(TEMP_DIR, "backfill_bulk20251206_urls_phase2_report.json");
const SQL_PATH = join(TEMP_DIR, "backfill_bulk20251206_urls_phase2.sql");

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

function stripTrailingPartNumber(name) {
  return String(name || "")
    .replace(/\s+\d+\s*$/, "")
    .trim();
}

function isTrombon3(name) {
  return /^trombon(?:e)?\s*3\s*$/i.test(
    String(name || "")
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .trim(),
  );
}

function isTrombonBajoFile(file) {
  const pref = getDriveFilePrefix(file)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  return /trombon/.test(pref) && /\bbajo\b|\bbass\b/.test(pref);
}

function isFlauta2(name) {
  return /^flauta\s*2\s*$/i.test(
    String(name || "")
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .trim(),
  );
}

/** Prefijo tipo «Flauta 2-Picc», «Flauta 2 Picc», «Fl 2-Picc». */
function isFlauta2PiccFile(file) {
  const pref = getDriveFilePrefix(file);
  const fold = pref
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
  return (
    /fl(?:auta)?\s*2\s*[-–—]?\s*picc/.test(fold) ||
    /flauta\s*2\s+picc/.test(fold)
  );
}

function isPercusionStub(name) {
  return /^perc/i.test(String(name || "").trim());
}

function isPercFile(file) {
  const pref = getDriveFilePrefix(file)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  return /^perc|timp|timbal|tamb|caja|bombo|platill|xilo|vibra|marimba|campan/.test(
    pref,
  );
}

function buildSingletonKeys(allParts) {
  /** Cuenta TODAS las partes de la obra (con o sin URL): singleton real de organico. */
  const counts = new Map();
  for (const p of allParts || []) {
    const k = instrumentFamilyKey(p);
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  return new Set(
    [...counts.entries()].filter(([, c]) => c === 1).map(([k]) => k),
  );
}

/**
 * Match fase 2 sobre stubs aún sin URL.
 * Prioridad: tipados (Bajo, 2-Picc) → singleton 45 → (perc solo report).
 */
function matchPhase2(allParts, stubs, pdfs) {
  const usable = usablePdfs(pdfs);
  const usedFiles = new Set();
  const linked = [];
  const percCandidates = [];
  const singletonKeys = buildSingletonKeys(allParts);
  const matchContext = { singletonFamilyKeys: singletonKeys };

  const claim = (part, file, meta) => {
    if (usedFiles.has(file.id)) return false;
    usedFiles.add(file.id);
    linked.push({
      partId: part.id,
      nombre_archivo: part.nombre_archivo,
      fileId: file.id,
      fileName: file.name,
      webViewLink: file.webViewLink,
      url_archivo: urlPayload(file),
      ...meta,
    });
    return true;
  };

  const remaining = () =>
    stubs.filter((s) => !linked.some((l) => l.partId === s.id));

  // 2a) Trombon 3 ↔ Trombón Bajo
  for (const part of remaining()) {
    if (!isTrombon3(part.nombre_archivo)) continue;
    const cands = usable.filter(
      (f) => !usedFiles.has(f.id) && isTrombonBajoFile(f),
    );
    if (cands.length === 1) {
      claim(part, cands[0], {
        rule: "trombon3_bajo",
        renameTo: null,
        nota_organico: null,
      });
    }
  }

  // 2b) Flauta 2 ↔ Flauta 2-Picc → nota 2-Picc
  for (const part of remaining()) {
    if (!isFlauta2(part.nombre_archivo)) continue;
    const cands = usable.filter(
      (f) => !usedFiles.has(f.id) && isFlauta2PiccFile(f),
    );
    if (cands.length === 1) {
      claim(part, cands[0], {
        rule: "flauta2_picc",
        renameTo: null,
        nota_organico: "2-Picc",
      });
    }
  }

  // 1) Singletons score 45 → link + quitar número
  for (const part of remaining()) {
    const key = instrumentFamilyKey(part);
    if (!singletonKeys.has(key)) continue;
    // No auto-singleton para percusión (fase 2 report only)
    if (isPercusionStub(part.nombre_archivo)) continue;

    const cands = usable
      .filter((f) => !usedFiles.has(f.id))
      // Picc/piccolo no es flauta de atril vía singleton (salvo regla flauta2_picc ya aplicada)
      .filter((f) => !/picc|piccolo/i.test(getDriveFilePrefix(f)))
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
      .filter((c) => c.score === 45);

    if (cands.length === 1) {
      const renameTo = stripTrailingPartNumber(part.nombre_archivo);
      claim(part, cands[0].file, {
        rule: "singleton_45",
        renameTo:
          renameTo && renameTo !== part.nombre_archivo ? renameTo : null,
        nota_organico: null,
      });
    }
  }

  // 4) Percusión: candidatos para revisión manual
  for (const part of remaining()) {
    if (!isPercusionStub(part.nombre_archivo)) continue;
    const cands = usable.filter(
      (f) => !usedFiles.has(f.id) && isPercFile(f),
    );
    if (cands.length) {
      percCandidates.push({
        partId: part.id,
        nombre_archivo: part.nombre_archivo,
        files: cands.map((f) => f.name),
      });
    }
  }

  const linkedIds = new Set(linked.map((l) => l.partId));
  const unmatched = stubs
    .filter((s) => !linkedIds.has(s.id))
    .map((s) => ({ partId: s.id, nombre_archivo: s.nombre_archivo }));

  return { linked, unmatched, percCandidates };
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
  let sql = `-- Backfill fase 2 alta ${BULK_DATE}
-- Generado: ${new Date().toISOString()}
-- Updates: ${updates.length}

`;
  for (const u of updates) {
    const sets = [`url_archivo = '${sqlEscape(u.url_archivo)}'`];
    if (u.renameTo) {
      sets.push(`nombre_archivo = '${sqlEscape(u.renameTo)}'`);
    }
    if (u.nota_organico) {
      sets.push(
        `nota_organico = CASE
    WHEN COALESCE(nota_organico, '') = '' THEN '${sqlEscape(u.nota_organico)}'
    WHEN nota_organico ILIKE '%${sqlEscape(u.nota_organico)}%' THEN nota_organico
    ELSE nota_organico || ' ' || '${sqlEscape(u.nota_organico)}'
  END`,
      );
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
    `Fase 2 | ${apply ? "APPLY" : "DRY-RUN"}` +
      (limit ? ` | limit=${limit}` : "") +
      (onlyIds ? ` | ids=${onlyIds.join(",")}` : ""),
  );

  let obras = await fetchCandidateObras();
  const withStubs = [];
  for (const obra of obras) {
    const parts = await fetchParts(obra.id);
    const stubs = parts.filter((p) => isEmptyUrl(p.url_archivo));
    if (!stubs.length) continue;
    withStubs.push({ obra, parts, stubs });
    if (limit && withStubs.length >= limit) break;
  }
  console.log(`Obras con stubs pendientes: ${withStubs.length}`);

  const cache = loadCache();
  let n = 0;
  const obraResults = await mapPool(withStubs, CONCURRENCY, async (row) => {
    const { obra, parts, stubs } = row;
    const folderId = extractDriveFolderId(obra.link_drive);
    if (!folderId) {
      return {
        id: obra.id,
        status: "bad_link",
        linked: [],
        unmatched: stubs.map((s) => ({
          partId: s.id,
          nombre_archivo: s.nombre_archivo,
        })),
        percCandidates: [],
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
        unmatched: stubs.map((s) => ({
          partId: s.id,
          nombre_archivo: s.nombre_archivo,
        })),
        percCandidates: [],
      };
    }
    const match = matchPhase2(parts, stubs, listed.files);
    return {
      id: obra.id,
      titulo: obra.titulo,
      folderId,
      stubs: stubs.length,
      pdfs: listed.files.length,
      status: match.linked.length ? "phase2_partial" : "no_phase2",
      linked: match.linked,
      unmatched: match.unmatched,
      percCandidates: match.percCandidates,
    };
  });
  saveCache(cache);

  const allUpdates = obraResults.flatMap((o) => o.linked || []);
  const byRule = {};
  for (const u of allUpdates) {
    byRule[u.rule] = (byRule[u.rule] || 0) + 1;
  }
  const percReport = obraResults.flatMap((o) =>
    (o.percCandidates || []).map((c) => ({ obraId: o.id, ...c })),
  );

  const summary = {
    generatedAt: new Date().toISOString(),
    mode: apply ? "apply" : "dry-run",
    obrasScanned: withStubs.length,
    partsLinked: allUpdates.length,
    byRule,
    obrasWithLinks: obraResults.filter((o) => o.linked?.length).length,
    percCandidates: percReport.length,
  };

  writeFileSync(
    REPORT_PATH,
    JSON.stringify({ summary, obras: obraResults, percReport }, null, 2),
    "utf8",
  );
  writeFileSync(SQL_PATH, buildSql(allUpdates), "utf8");

  console.log("\n=== SUMMARY ===");
  console.log(JSON.stringify(summary, null, 2));
  console.log(`Report: ${REPORT_PATH}`);
  console.log(`SQL:    ${SQL_PATH}`);

  for (const sampleId of [2462, 2467, 2470]) {
    const o = obraResults.find((x) => x.id === sampleId);
    if (!o) continue;
    console.log(
      `\n#${sampleId}: linked=${o.linked.length} unmatched=${o.unmatched.length} percCand=${o.percCandidates.length}`,
    );
    for (const l of o.linked) {
      console.log(
        `  [${l.rule}] ${l.nombre_archivo}` +
          (l.renameTo ? ` → ${l.renameTo}` : "") +
          (l.nota_organico ? ` nota=${l.nota_organico}` : "") +
          ` ← ${l.fileName}`,
      );
    }
    if (o.unmatched.length) {
      console.log(
        "  unmatched:",
        o.unmatched.map((u) => u.nombre_archivo).join(", "),
      );
    }
    if (o.percCandidates.length) {
      console.log("  perc:", JSON.stringify(o.percCandidates));
    }
  }

  if (apply) {
    console.log(
      `\nSQL listo (${allUpdates.length}). Aplicá con MCP execute_sql en chunks.`,
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
