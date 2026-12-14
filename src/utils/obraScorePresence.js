/**
 * Presencia de fila Score/Director en `obras_particellas`.
 * id_instrumento "50" = Director/Score en el catálogo OFRN.
 */

export const DIRECTOR_INSTRUMENT_ID = "50";

/** ¿Esta particella es la silla Score/Director? */
export function isScoreParticella(part) {
  if (!part) return false;
  if (String(part.id_instrumento ?? "") === DIRECTOR_INSTRUMENT_ID) return true;
  const name = String(part.nombre_archivo || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
  if (!name) return false;
  return (
    /^(score|director|partitura)\b/.test(name) ||
    name === "score" ||
    name === "director"
  );
}

/** ¿La obra tiene al menos una fila Score/Director? */
export function obraHasScoreRow(parts) {
  return (parts || []).some(isScoreParticella);
}

/**
 * Prefijo de PDF de Drive que cuenta como score (para backfill).
 * SCORE, SCORE ampliado, Director, Partitura… — no partes instrumentales.
 */
export function isScoreDriveFileName(fileName) {
  const base = String(fileName || "")
    .replace(/\.[^./\\]+$/, "")
    .trim();
  const fold = base
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  if (/^score\b/.test(fold)) return true;
  if (/^director\b/.test(fold)) return true;
  if (/^partitura\b/.test(fold)) return true;
  return false;
}
