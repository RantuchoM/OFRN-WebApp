/**
 * Cache local diario (IndexedDB) de repertorio OFRN (`obras`) e `imslp_catalog`.
 *
 * - Primer acceso del día (o cache vacío): descarga completa paginada.
 * - Reentrada el mismo día: sync delta `updated_at > last_sync`.
 * - `newSinceLastAccess`: ids con `created_at` (obras) / `scraped_at|created_at`
 *   (imslp) posteriores al `lastAccessAt` previo.
 *
 * Consumidores: RepertoireView, RepertoireWorkPickerModal, ImslpCatalogView,
 * CommandPalette (`searchPaletteObras`).
 */

import { filterAndRankMultiTokenSearch } from "./sanitize";
import { stripRepertorioTitleHtml } from "./repertorioRowDisplay";

const DB_NAME = "ofrn-repertoire-daily";
const DB_VERSION = 1;
const META_STORE = "meta";
const OBRAS_STORE = "obras";
const IMSLP_STORE = "imslp";

const PAGE = 1000;

/** Select compartido: Archivo + Agregar obra + paleta. */
export const OBRAS_CACHE_SELECT = `
  *,
  obras_compositores (
    rol,
    compositores (
      apellido,
      nombre,
      id_pais,
      paises (nombre)
    )
  ),
  obras_palabras_clave (
    palabras_clave (id, tag)
  ),
  usuario_carga:integrantes!id_usuario_carga (
    apellido,
    nombre
  ),
  repertorio_obras (
    programas_repertorios (
      programas (
        id,
        nombre_gira,
        nomenclador,
        fecha_desde,
        fecha_hasta,
        estado,
        tipo
      )
    )
  ),
  obras_repertorios_legacy (
    id,
    nombre_gira,
    nomenclador,
    mes_letra,
    fecha_desde,
    fecha_hasta,
    tipo,
    zona
  ),
  obras_particellas (
    nombre_archivo,
    nota_organico,
    es_solista,
    instrumentos (instrumento, abreviatura)
  )
`;

export const IMSLP_CACHE_SELECT = `
  id,
  imslp_page_title,
  imslp_url,
  work_title,
  work_title_alt,
  titulo_programa,
  composer_label,
  composer_apellido,
  composer_nombre,
  genre_bucket,
  work_number,
  key_raw,
  instrumentation_raw,
  instrumentacion,
  duration_seconds,
  has_full_score,
  has_parts,
  copyright_status,
  editions,
  suggested_tag_ids,
  audio_refs,
  link_youtube,
  audio_enriched_at,
  score_url,
  score_file_name,
  score_refs,
  score_enriched_at,
  id_compositor,
  id_pais,
  nationality_raw,
  id_obra_ofrn,
  id_obra_solicitada,
  scraped_at,
  enriched_at,
  created_at,
  updated_at,
  compositores:id_compositor ( id, apellido, nombre, id_pais, paises:id_pais ( id, nombre ) ),
  paises:id_pais ( id, nombre )
`;

let dbPromise = null;
/** @type {Map<string, Promise<any>>} */
const inflight = new Map();
/** @type {{ obras: object[]|null, imslp: object[]|null }} */
const memory = { obras: null, imslp: null };
/** Un solo touch de lastAccessAt por dataset y sesión (evita vaciar +N entre vistas). */
const accessTouched = { obras: false, imslp: false };

function localDayKey(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("indexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    const timer = setTimeout(() => {
      dbPromise = null;
      reject(new Error("indexedDB timeout"));
    }, 2500);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: "dataset" });
      }
      if (!db.objectStoreNames.contains(OBRAS_STORE)) {
        db.createObjectStore(OBRAS_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(IMSLP_STORE)) {
        db.createObjectStore(IMSLP_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => {
      clearTimeout(timer);
      resolve(req.result);
    };
    req.onerror = () => {
      clearTimeout(timer);
      dbPromise = null;
      reject(req.error);
    };
    req.onblocked = () => {
      clearTimeout(timer);
      dbPromise = null;
      reject(new Error("indexedDB blocked"));
    };
  });
  return dbPromise;
}

function reqToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("idb abort"));
  });
}

async function readMeta(dataset) {
  try {
    const db = await openDb();
    return (
      (await reqToPromise(
        db.transaction(META_STORE, "readonly").objectStore(META_STORE).get(dataset),
      )) || null
    );
  } catch {
    return null;
  }
}

async function writeMeta(meta) {
  const db = await openDb();
  const tx = db.transaction(META_STORE, "readwrite");
  tx.objectStore(META_STORE).put(meta);
  await txDone(tx);
}

async function readAllRows(storeName) {
  const db = await openDb();
  const rows = await reqToPromise(
    db.transaction(storeName, "readonly").objectStore(storeName).getAll(),
  );
  return rows || [];
}

async function replaceAllRows(storeName, rows) {
  const db = await openDb();
  const tx = db.transaction(storeName, "readwrite");
  const store = tx.objectStore(storeName);
  store.clear();
  for (const row of rows) {
    if (row?.id != null) store.put(row);
  }
  await txDone(tx);
}

async function upsertRows(storeName, rows) {
  if (!rows?.length) return;
  const db = await openDb();
  const tx = db.transaction(storeName, "readwrite");
  const store = tx.objectStore(storeName);
  for (const row of rows) {
    if (row?.id != null) store.put(row);
  }
  await txDone(tx);
}

async function countRemote(supabase, table) {
  const { count, error } = await supabase
    .from(table)
    .select("id", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}

async function fetchAllPaged(supabase, table, select, { orderCols } = {}) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const to = from + PAGE - 1;
    let q = supabase.from(table).select(select);
    for (const [col, asc] of orderCols || [["id", true]]) {
      q = q.order(col, { ascending: asc });
    }
    const { data, error } = await q.range(from, to);
    if (error) throw error;
    const chunk = data || [];
    rows.push(...chunk);
    if (chunk.length < PAGE) break;
  }
  return rows;
}

async function fetchDeltaPaged(supabase, table, select, sinceIso) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const to = from + PAGE - 1;
    const { data, error } = await supabase
      .from(table)
      .select(select)
      .gt("updated_at", sinceIso)
      .order("updated_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to);
    if (error) throw error;
    const chunk = data || [];
    rows.push(...chunk);
    if (chunk.length < PAGE) break;
  }
  return rows;
}

function maxUpdatedAt(rows, fallbackIso) {
  let max = fallbackIso || null;
  for (const row of rows || []) {
    const u = row?.updated_at;
    if (!u) continue;
    if (!max || String(u) > String(max)) max = u;
  }
  return max || new Date().toISOString();
}

function createdStamp(row, dataset) {
  if (dataset === "obras") return row?.created_at || null;
  return row?.scraped_at || row?.created_at || null;
}

function computeNewIds(rows, lastAccessAt, dataset) {
  if (!lastAccessAt) return [];
  const cutoff = String(lastAccessAt);
  const ids = [];
  for (const row of rows || []) {
    const stamp = createdStamp(row, dataset);
    if (stamp && String(stamp) > cutoff) ids.push(row.id);
  }
  return ids;
}

function mergeById(existing, deltas) {
  const map = new Map();
  for (const row of existing || []) {
    if (row?.id != null) map.set(Number(row.id), row);
  }
  for (const row of deltas || []) {
    if (row?.id != null) map.set(Number(row.id), row);
  }
  return [...map.values()];
}

/**
 * @param {'obras'|'imslp'} dataset
 * @param {object} opts
 */
async function ensureDataset(supabase, dataset, opts = {}) {
  const storeName = dataset === "obras" ? OBRAS_STORE : IMSLP_STORE;
  const table = dataset === "obras" ? "obras" : "imslp_catalog";
  const select = dataset === "obras" ? OBRAS_CACHE_SELECT : IMSLP_CACHE_SELECT;
  const orderCols =
    dataset === "obras"
      ? [["titulo", true], ["id", true]]
      : [
          ["composer_apellido", true],
          ["work_title", true],
          ["id", true],
        ];
  const memKey = dataset === "obras" ? "obras" : "imslp";
  const today = localDayKey();
  const forceFull = Boolean(opts.forceFull);

  const key = `${dataset}:${today}:${forceFull ? "full" : "sync"}`;
  if (inflight.has(key)) return inflight.get(key);

  const run = (async () => {
    let meta = (await readMeta(dataset)) || {
      dataset,
      dayKey: null,
      lastSyncAt: null,
      lastAccessAt: null,
      rowCount: 0,
    };
    const prevAccess = meta.lastAccessAt || null;

    let rows = memory[memKey];
    if (!rows) {
      try {
        rows = await readAllRows(storeName);
      } catch {
        rows = [];
      }
    }

    const dayMismatch = meta.dayKey !== today;
    const empty = !rows.length;
    let mode = "memory";
    let deltas = [];

    const needFull = forceFull || dayMismatch || empty || !meta.lastSyncAt;

    if (needFull) {
      mode = "full";
      rows = await fetchAllPaged(supabase, table, select, { orderCols });
      try {
        await replaceAllRows(storeName, rows);
      } catch (e) {
        console.warn("repertoireDailyCache: IDB replace failed", e);
      }
      meta = {
        ...meta,
        dataset,
        dayKey: today,
        lastSyncAt: maxUpdatedAt(rows, new Date().toISOString()),
        rowCount: rows.length,
      };
    } else {
      // Si el remoto bajó mucho (borrados), forzar full.
      try {
        const remoteCount = await countRemote(supabase, table);
        if (remoteCount + 25 < (meta.rowCount || rows.length)) {
          mode = "full";
          rows = await fetchAllPaged(supabase, table, select, { orderCols });
          try {
            await replaceAllRows(storeName, rows);
          } catch (e) {
            console.warn("repertoireDailyCache: IDB replace failed", e);
          }
          meta = {
            ...meta,
            dayKey: today,
            lastSyncAt: maxUpdatedAt(rows, new Date().toISOString()),
            rowCount: rows.length,
          };
        } else {
          deltas = await fetchDeltaPaged(
            supabase,
            table,
            select,
            meta.lastSyncAt,
          );
          if (deltas.length) {
            mode = "delta";
            rows = mergeById(rows, deltas);
            try {
              await upsertRows(storeName, deltas);
            } catch (e) {
              console.warn("repertoireDailyCache: IDB upsert failed", e);
            }
            meta = {
              ...meta,
              dayKey: today,
              lastSyncAt: maxUpdatedAt(deltas, meta.lastSyncAt),
              rowCount: rows.length,
            };
          } else {
            mode = "cache";
            meta = { ...meta, dayKey: today, rowCount: rows.length };
          }
        }
      } catch (e) {
        // Sin red / error: servir cache si hay.
        if (!rows.length) throw e;
        mode = "stale";
        console.warn("repertoireDailyCache: delta failed, using cache", e);
      }
    }

    let newSinceLastAccess = [];
    if (!accessTouched[dataset]) {
      newSinceLastAccess = computeNewIds(rows, prevAccess, dataset);
      meta = { ...meta, lastAccessAt: new Date().toISOString() };
      accessTouched[dataset] = true;
    }
    try {
      await writeMeta(meta);
    } catch (e) {
      console.warn("repertoireDailyCache: meta write failed", e);
    }

    memory[memKey] = rows;
    return {
      rows,
      total: rows.length,
      mode,
      dayKey: today,
      lastSyncAt: meta.lastSyncAt,
      newSinceLastAccess,
      deltaCount: deltas.length,
    };
  })();

  inflight.set(key, run);
  try {
    return await run;
  } finally {
    inflight.delete(key);
  }
}

/** Sync + lectura de obras OFRN (cache diario). */
export async function ensureObrasCache(supabase, opts = {}) {
  return ensureDataset(supabase, "obras", opts);
}

/** Sync + lectura de imslp_catalog (cache diario). */
export async function ensureImslpCatalogCache(supabase, opts = {}) {
  return ensureDataset(supabase, "imslp", opts);
}

/** Filas en memoria si ya se sincronizó en esta sesión. */
export function getObrasCacheMemory() {
  return memory.obras;
}

export function getImslpCacheMemory() {
  return memory.imslp;
}

/** Upsert una obra tras guardar/editar (mantiene cache caliente). */
export async function upsertObraInCache(row) {
  if (!row?.id) return;
  const id = Number(row.id);
  if (memory.obras) {
    const idx = memory.obras.findIndex((r) => Number(r.id) === id);
    if (idx >= 0) memory.obras[idx] = { ...memory.obras[idx], ...row };
    else memory.obras = [...memory.obras, row];
  }
  try {
    await upsertRows(OBRAS_STORE, [row]);
  } catch {
    /* ignore */
  }
}

export async function upsertImslpRowInCache(row) {
  if (!row?.id) return;
  const id = Number(row.id);
  if (memory.imslp) {
    const idx = memory.imslp.findIndex((r) => Number(r.id) === id);
    if (idx >= 0) memory.imslp[idx] = { ...memory.imslp[idx], ...row };
    else memory.imslp = [...memory.imslp, row];
  }
  try {
    await upsertRows(IMSLP_STORE, [row]);
  } catch {
    /* ignore */
  }
}

export async function removeObraFromCache(obraId) {
  const id = Number(obraId);
  if (!Number.isFinite(id)) return;
  if (memory.obras) {
    memory.obras = memory.obras.filter((r) => Number(r.id) !== id);
  }
  try {
    const db = await openDb();
    const tx = db.transaction(OBRAS_STORE, "readwrite");
    tx.objectStore(OBRAS_STORE).delete(id);
    await txDone(tx);
  } catch {
    /* ignore */
  }
}

function formatObraComposerLabel(obra) {
  const rels = obra?.obras_compositores || [];
  const composers = rels
    .filter((oc) => !oc.rol || oc.rol === "compositor")
    .map((oc) =>
      [oc.compositores?.apellido, oc.compositores?.nombre]
        .filter(Boolean)
        .join(", "),
    )
    .filter(Boolean);
  if (composers.length) return composers.join(" · ");
  const arrangers = rels
    .filter((oc) => oc.rol === "arreglador")
    .map((oc) =>
      [oc.compositores?.apellido, oc.compositores?.nombre]
        .filter(Boolean)
        .join(", "),
    )
    .filter(Boolean);
  return arrangers.join(" · ");
}

/**
 * Búsqueda local sobre cache de obras (CommandPalette).
 * Asegura sync delta antes de filtrar; no dispara carga completa por tecla.
 */
export async function searchObrasFromDailyCache(supabase, query, { limit = 20 } = {}) {
  const trimmed = String(query || "").trim();
  if (!trimmed || trimmed.length < 2) return [];

  const { rows } = await ensureObrasCache(supabase);
  const numericId = /^\d+$/.test(trimmed) ? Number(trimmed) : null;

  const ranked = filterAndRankMultiTokenSearch(
    rows,
    (obra) => [
      stripRepertorioTitleHtml(obra.titulo),
      formatObraComposerLabel(obra),
      String(obra.id),
    ],
    trimmed,
  );

  let out = ranked;
  if (numericId != null) {
    const exact = rows.find((r) => Number(r.id) === numericId);
    if (exact) {
      out = [exact, ...ranked.filter((r) => Number(r.id) !== numericId)];
    }
  }

  return out.slice(0, limit).map((obra) => ({
    ...obra,
    titulo: stripRepertorioTitleHtml(obra.titulo) || `Obra ${obra.id}`,
  }));
}

/** @visibleForTesting */
export function __resetRepertoireDailyCacheForTests() {
  memory.obras = null;
  memory.imslp = null;
  accessTouched.obras = false;
  accessTouched.imslp = false;
  inflight.clear();
  dbPromise = null;
}
