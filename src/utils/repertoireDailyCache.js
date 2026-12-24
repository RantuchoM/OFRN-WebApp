/**
 * Cache local de repertorio OFRN (`obras`) e `imslp_catalog` (IndexedDB).
 *
 * - Vacío / schema distinto / force / caducidad larga: full paginado.
 * - Reentrada: solo sync delta `updated_at > last_sync` (sin full por día calendario).
 * - Memoria fresca (`CACHE_MEMORY_FRESH_MS`): return sin red (prefetch / reentrada).
 * - `count(*)` remoto solo cada `CACHE_COUNT_CHECK_MS` (no en cada open).
 * - `peek*Cache`: lectura local sin red para paint SWR (ImslpCatalogView).
 * - Invalidación: logout, bump de `CACHE_SCHEMA`, o TTL largo opcional.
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

/** Subir cuando cambie el shape del select cacheado (invalida IDB). */
export const CACHE_SCHEMA = 4;

/**
 * Caducidad larga opcional (full refresh). `0` / null = desactivada.
 * Default 30 días: no fuerza full cada día; solo si el cache quedó muy viejo.
 */
export const CACHE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Si memoria + lastSync están frescos, devolver sin red (prefetch / reentrada rápida).
 * El delta sigue corriendo en aperturas posteriores al umbral.
 */
export const CACHE_MEMORY_FRESH_MS = 90 * 1000;

/**
 * `count(*)` remoto (detectar borrados masivos) no en cada apertura:
 * solo cada este intervalo, o si no hay `lastCountAt`.
 */
export const CACHE_COUNT_CHECK_MS = 6 * 60 * 60 * 1000;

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
    id_instrumento,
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

function isCacheExpired(meta, nowMs = Date.now()) {
  const maxAge = Number(CACHE_MAX_AGE_MS) || 0;
  if (maxAge <= 0) return false;
  const synced = meta?.fullSyncedAt || meta?.lastSyncAt;
  if (!synced) return true;
  const t = Date.parse(String(synced));
  if (!Number.isFinite(t)) return true;
  return nowMs - t > maxAge;
}

function isMemoryFresh(meta, nowMs = Date.now()) {
  const windowMs = Number(CACHE_MEMORY_FRESH_MS) || 0;
  if (windowMs <= 0) return false;
  const synced = meta?.lastSyncAt;
  if (!synced) return false;
  const t = Date.parse(String(synced));
  if (!Number.isFinite(t)) return false;
  return nowMs - t <= windowMs;
}

function shouldCheckRemoteCount(meta, nowMs = Date.now()) {
  const interval = Number(CACHE_COUNT_CHECK_MS) || 0;
  if (interval <= 0) return true;
  const last = meta?.lastCountAt;
  if (!last) return true;
  const t = Date.parse(String(last));
  if (!Number.isFinite(t)) return true;
  return nowMs - t > interval;
}

/**
 * Lectura local sin red (memoria → IndexedDB). Para paint inmediato (SWR).
 * @param {'obras'|'imslp'} dataset
 * @returns {Promise<{ rows: object[], total: number, source: 'memory'|'idb'|'empty', meta: object|null }>}
 */
export async function peekDatasetCache(dataset) {
  const storeName = dataset === "obras" ? OBRAS_STORE : IMSLP_STORE;
  const memKey = dataset === "obras" ? "obras" : "imslp";
  const mem = memory[memKey];
  if (mem?.length) {
    // Sin meta: el paint no lo necesita; evita IDB en el hot path.
    return {
      rows: mem,
      total: mem.length,
      source: "memory",
      meta: null,
    };
  }
  try {
    const [rows, meta] = await Promise.all([
      readAllRows(storeName),
      readMeta(dataset),
    ]);
    if (rows?.length) {
      memory[memKey] = rows;
      return {
        rows,
        total: rows.length,
        source: "idb",
        meta: meta || null,
      };
    }
    return { rows: [], total: 0, source: "empty", meta: meta || null };
  } catch {
    return { rows: [], total: 0, source: "empty", meta: null };
  }
}

export function peekObrasCache() {
  return peekDatasetCache("obras");
}

export function peekImslpCatalogCache() {
  return peekDatasetCache("imslp");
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
  const forceFull = Boolean(opts.forceFull);

  const key = `${dataset}:${forceFull ? "full" : "sync"}`;
  if (inflight.has(key)) return inflight.get(key);

  const run = (async () => {
    let meta = (await readMeta(dataset)) || {
      dataset,
      schema: null,
      lastSyncAt: null,
      fullSyncedAt: null,
      lastAccessAt: null,
      lastCountAt: null,
      rowCount: 0,
    };
    const prevAccess = meta.lastAccessAt || null;

    let rows = memory[memKey];
    if (!rows) {
      try {
        rows = await readAllRows(storeName);
        if (rows?.length) memory[memKey] = rows;
      } catch {
        rows = [];
      }
    }

    const empty = !rows.length;
    const schemaMismatch = meta.schema !== CACHE_SCHEMA;
    const expired = isCacheExpired(meta);
    let mode = "memory";
    let deltas = [];

    // Prefetch / reentrada: sin red si filas locales + sync están frescos.
    if (
      !forceFull &&
      !empty &&
      !schemaMismatch &&
      !expired &&
      meta.lastSyncAt &&
      isMemoryFresh(meta)
    ) {
      mode = "memory";
      meta = { ...meta, schema: CACHE_SCHEMA, rowCount: rows.length };
      // Sigue abajo: touch lastAccessAt + return (sin delta).
    } else {
    const needFull =
      forceFull || empty || !meta.lastSyncAt || schemaMismatch || expired;

    if (needFull) {
      mode = "full";
      rows = await fetchAllPaged(supabase, table, select, { orderCols });
      const syncedAt = maxUpdatedAt(rows, new Date().toISOString());
      try {
        await replaceAllRows(storeName, rows);
      } catch (e) {
        console.warn("repertoireDailyCache: IDB replace failed", e);
      }
      meta = {
        ...meta,
        dataset,
        schema: CACHE_SCHEMA,
        lastSyncAt: syncedAt,
        fullSyncedAt: new Date().toISOString(),
        lastCountAt: new Date().toISOString(),
        rowCount: rows.length,
      };
    } else {
      try {
        // Si el remoto bajó mucho (borrados), forzar full — pero no en cada open.
        let forceFullFromCount = false;
        if (shouldCheckRemoteCount(meta)) {
          const remoteCount = await countRemote(supabase, table);
          meta = { ...meta, lastCountAt: new Date().toISOString() };
          if (remoteCount + 25 < (meta.rowCount || rows.length)) {
            forceFullFromCount = true;
          }
        }
        if (forceFullFromCount) {
          mode = "full";
          rows = await fetchAllPaged(supabase, table, select, { orderCols });
          const syncedAt = maxUpdatedAt(rows, new Date().toISOString());
          try {
            await replaceAllRows(storeName, rows);
          } catch (e) {
            console.warn("repertoireDailyCache: IDB replace failed", e);
          }
          meta = {
            ...meta,
            schema: CACHE_SCHEMA,
            lastSyncAt: syncedAt,
            fullSyncedAt: new Date().toISOString(),
            lastCountAt: new Date().toISOString(),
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
              schema: CACHE_SCHEMA,
              lastSyncAt: maxUpdatedAt(deltas, meta.lastSyncAt),
              rowCount: rows.length,
            };
          } else {
            mode = "cache";
            meta = { ...meta, schema: CACHE_SCHEMA, rowCount: rows.length };
          }
        }
      } catch (e) {
        // Sin red / error: servir cache si hay.
        if (!rows.length) throw e;
        mode = "stale";
        console.warn("repertoireDailyCache: delta failed, using cache", e);
      }
    }
    } // end !memory-fresh branch

    let newSinceLastAccess = [];
    if (!accessTouched[dataset]) {
      newSinceLastAccess = computeNewIds(rows, prevAccess, dataset);
      meta = { ...meta, lastAccessAt: new Date().toISOString() };
      accessTouched[dataset] = true;
    }
    // Quitar dayKey legacy si existía.
    if ("dayKey" in meta) {
      const { dayKey: _drop, ...rest } = meta;
      meta = rest;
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

/** Sync + lectura de obras OFRN (delta por updated_at). */
export async function ensureObrasCache(supabase, opts = {}) {
  return ensureDataset(supabase, "obras", opts);
}

/** Sync + lectura de imslp_catalog (delta por updated_at). */
export async function ensureImslpCatalogCache(supabase, opts = {}) {
  return ensureDataset(supabase, "imslp", opts);
}

/**
 * Invalida memoria + IndexedDB (logout / schema bump externo).
 * Seguro llamar sin await; no lanza.
 */
export async function clearRepertoireCaches() {
  memory.obras = null;
  memory.imslp = null;
  accessTouched.obras = false;
  accessTouched.imslp = false;
  inflight.clear();
  try {
    const db = await openDb();
    const tx = db.transaction(
      [META_STORE, OBRAS_STORE, IMSLP_STORE],
      "readwrite",
    );
    tx.objectStore(META_STORE).clear();
    tx.objectStore(OBRAS_STORE).clear();
    tx.objectStore(IMSLP_STORE).clear();
    await txDone(tx);
  } catch (e) {
    console.warn("repertoireDailyCache: clear failed", e);
    try {
      if (typeof indexedDB !== "undefined") {
        indexedDB.deleteDatabase(DB_NAME);
      }
    } catch {
      /* ignore */
    }
    dbPromise = null;
  }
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
