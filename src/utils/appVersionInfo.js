/** Historial de builds vistas en este dispositivo (no es el changelog del repo). */
export const APP_VERSION_HISTORY_KEY = "ofrn:app-version-history";
export const APP_VERSION_HISTORY_MAX = 15;

/**
 * Metadatos de la build embebida en este bundle.
 * @returns {{ buildId: string, builtAt: string, message: string, ref: string }}
 */
export function getLocalAppVersion() {
  return {
    buildId: String(import.meta.env.VITE_APP_BUILD_ID || ""),
    builtAt: String(import.meta.env.VITE_APP_BUILD_AT || ""),
    message: String(import.meta.env.VITE_APP_BUILD_MESSAGE || ""),
    ref: String(import.meta.env.VITE_APP_BUILD_REF || ""),
  };
}

/**
 * @param {unknown} raw
 * @returns {{ buildId: string, builtAt: string, message: string, ref: string, seenAt: string } | null}
 */
export function normalizeVersionEntry(raw) {
  if (!raw || typeof raw !== "object") return null;
  const buildId = String(raw.buildId || "").trim();
  if (!buildId) return null;
  return {
    buildId,
    builtAt: String(raw.builtAt || "").trim(),
    message: String(raw.message || "").trim().slice(0, 160),
    ref: String(raw.ref || "").trim(),
    seenAt: String(raw.seenAt || "").trim(),
  };
}

/** SHA completo → 7 chars; ids cortos (p. ej. local-dev) se muestran enteros. */
export function formatBuildIdShort(buildId = "") {
  const id = String(buildId || "").trim();
  if (!id) return "—";
  if (/^[0-9a-f]{8,}$/i.test(id)) return id.slice(0, 7);
  return id;
}

/**
 * @param {string} iso
 * @param {string} [locale]
 * @returns {string}
 */
export function formatBuildDateTime(iso, locale = "es-AR") {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return date.toLocaleString(locale);
  }
}

/**
 * @param {Storage | null | undefined} [storage]
 * @returns {Array<{ buildId: string, builtAt: string, message: string, ref: string, seenAt: string }>}
 */
export function readAppVersionHistory(storage) {
  try {
    const raw = storage?.getItem?.(APP_VERSION_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => normalizeVersionEntry(item))
      .filter(Boolean)
      .slice(0, APP_VERSION_HISTORY_MAX);
  } catch {
    return [];
  }
}

/**
 * Registra la build actual al inicio de la lista (sin duplicar).
 * @param {object} entry
 * @param {Storage | null | undefined} [storage]
 * @param {number} [now]
 */
export function recordAppVersionSeen(entry, storage, now = Date.now()) {
  const normalized = normalizeVersionEntry(entry);
  if (!normalized || !storage?.setItem) {
    return readAppVersionHistory(storage);
  }
  const next = {
    ...normalized,
    seenAt: new Date(now).toISOString(),
  };
  const prior = readAppVersionHistory(storage).filter(
    (item) => item.buildId !== next.buildId,
  );
  const list = [next, ...prior].slice(0, APP_VERSION_HISTORY_MAX);
  try {
    storage.setItem(APP_VERSION_HISTORY_KEY, JSON.stringify(list));
  } catch {
    /* ignore quota */
  }
  return list;
}

/**
 * @param {RequestInit} [init]
 * @returns {Promise<{ buildId: string, builtAt: string, message: string, ref: string } | null>}
 */
export async function fetchRemoteAppVersion(init) {
  try {
    const res = await fetch("/version.json", init);
    if (!res.ok) return null;
    return normalizeVersionEntry(await res.json());
  } catch {
    return null;
  }
}
