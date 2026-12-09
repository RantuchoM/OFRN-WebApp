/**
 * Matching IMSLP ↔ obras OFRN (Archivo).
 * Barrido por compositor en común (id o apellido) + título/opus/número de obra.
 */

export function foldMatchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&nbsp;/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\b(nro|nº|num|no|nr)\b\.?/g, "n")
    .replace(/\b(opus|op)\b\.?/g, "op")
    .replace(/\b(symphony|symphonie|sinfonia|sinfonía)\b/g, "sinfonia")
    .replace(/\b(concerto|concert|concierto)\b/g, "concierto")
    .replace(/\b(overture|ouverture|obertura)\b/g, "obertura")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripHtmlPlain(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractOpusNumber(text) {
  const folded = foldMatchText(text);
  const m = folded.match(/\bop\s*(\d+)\b/);
  return m ? Number(m[1]) : null;
}

/** Número de sinfonía / concierto / “n 3” cuando aplica. */
export function extractWorkNumber(text) {
  const folded = foldMatchText(text);
  const m =
    folded.match(/\b(?:sinfonia|concierto|obertura|quartet|cuarteto|suite)\s*n?\s*(\d+)\b/) ||
    folded.match(/\bn\s*(\d+)\b/);
  return m ? Number(m[1]) : null;
}

function composerApellidosOfObra(obra) {
  const fromJoin = (obra?.obras_compositores || [])
    .filter((oc) => !oc.rol || oc.rol === "compositor")
    .map((oc) => oc.compositores?.apellido)
    .filter(Boolean);
  if (fromJoin.length) return fromJoin;
  if (obra?.compositores?.apellido) return [obra.compositores.apellido];
  return [];
}

function composerIdsOfObra(obra) {
  return (obra?.obras_compositores || [])
    .filter((oc) => !oc.rol || oc.rol === "compositor")
    .map((oc) => Number(oc.compositores?.id ?? oc.id_compositor))
    .filter((id) => Number.isFinite(id) && id > 0);
}

function imslpTitleCandidates(row) {
  const page = String(row?.imslp_page_title || "");
  const pageNoComposer = page.replace(/\s*\([^)]*\)\s*$/, "").trim();
  return [row?.work_title, row?.work_title_alt, pageNoComposer, page]
    .map(stripHtmlPlain)
    .filter(Boolean);
}

function scoreTitlePair(imslpTitle, obraTitle) {
  const a = foldMatchText(imslpTitle);
  const b = foldMatchText(obraTitle);
  if (!a || !b || a.length < 3 || b.length < 3) return 0;
  if (a === b) return 100;
  if (b.includes(a) || a.includes(b)) {
    const ratio = Math.min(a.length, b.length) / Math.max(a.length, b.length);
    return Math.round(55 + ratio * 35);
  }
  const opusA = extractOpusNumber(a);
  const opusB = extractOpusNumber(b);
  const numA = extractWorkNumber(a);
  const numB = extractWorkNumber(b);
  let score = 0;
  if (opusA != null && opusA === opusB) score += 40;
  if (numA != null && numA === numB) score += 35;
  // Misma familia de obra (sinfonia/concierto/…)
  for (const token of ["sinfonia", "concierto", "obertura", "cuarteto", "suite"]) {
    if (a.includes(token) && b.includes(token)) {
      score += 15;
      break;
    }
  }
  return score;
}

/**
 * @returns {{ obra: object, score: number, reason: string } | null}
 */
export function matchImslpRowToObras(row, obras, { minScore = 70 } = {}) {
  if (!row || !Array.isArray(obras) || !obras.length) return null;
  const imslpTitles = imslpTitleCandidates(row);
  if (!imslpTitles.length) return null;

  const apellido = foldMatchText(row.composer_apellido);
  const compositorId = Number(row.id_compositor);
  const hasCompId = Number.isFinite(compositorId) && compositorId > 0;

  const candidates = obras.filter((obra) => {
    if (hasCompId && composerIdsOfObra(obra).includes(compositorId)) return true;
    if (!apellido) return false;
    return composerApellidosOfObra(obra).some(
      (ap) => foldMatchText(ap) === apellido,
    );
  });
  if (!candidates.length) return null;

  let best = null;
  for (const obra of candidates) {
    const obraTitle = stripHtmlPlain(obra.titulo);
    let titleScore = 0;
    for (const t of imslpTitles) {
      titleScore = Math.max(titleScore, scoreTitlePair(t, obraTitle));
    }
    if (titleScore < minScore) continue;
    // Preferir Oficial / no Solicitud
    const estadoBoost = obra.estado === "Solicitud" ? -5 : 5;
    const score = titleScore + estadoBoost;
    const reason =
      titleScore >= 100
        ? "titulo_exacto"
        : titleScore >= 55
          ? "titulo_parcial_o_opus"
          : "heuristica";
    if (!best || score > best.score) {
      best = { obra, score, reason };
    }
  }
  return best;
}

/**
 * Índice por apellido plegado + lista completa para match por id_compositor.
 */
export function buildObrasMatchIndex(obras) {
  const byApellido = new Map();
  for (const obra of obras || []) {
    for (const ap of composerApellidosOfObra(obra)) {
      const key = foldMatchText(ap);
      if (!key) continue;
      if (!byApellido.has(key)) byApellido.set(key, []);
      byApellido.get(key).push(obra);
    }
  }
  return { all: obras || [], byApellido };
}

export function matchImslpRowWithIndex(row, index, opts) {
  const apellido = foldMatchText(row?.composer_apellido);
  const subset =
    apellido && index?.byApellido?.has(apellido)
      ? index.byApellido.get(apellido)
      : index?.all || [];
  // Incluir también obras del mismo id_compositor aunque el apellido difiera
  // (ya están en `all`; matchImslpRowToObras filtra por id).
  return matchImslpRowToObras(row, subset.length ? subset : index?.all || [], opts);
}

/**
 * Enriquecer filas IMSLP con id_obra_ofrn / id_obra_solicitada hallados.
 * No pisa valores ya persistidos.
 */
export function enrichImslpRowsWithOfrnMatches(rows, obras, opts = {}) {
  const index = buildObrasMatchIndex(obras);
  const enriched = [];
  const newlyMatched = [];
  for (const row of rows || []) {
    if (row?.id_obra_ofrn || row?.id_obra_solicitada) {
      enriched.push(row);
      continue;
    }
    const hit = matchImslpRowWithIndex(row, index, opts);
    if (!hit?.obra?.id) {
      enriched.push(row);
      continue;
    }
    const patch =
      hit.obra.estado === "Solicitud"
        ? { id_obra_solicitada: hit.obra.id }
        : { id_obra_ofrn: hit.obra.id };
    const next = { ...row, ...patch, _ofrn_match: hit.reason };
    enriched.push(next);
    newlyMatched.push({
      imslpId: row.id,
      obraId: hit.obra.id,
      estado: hit.obra.estado,
      score: hit.score,
      reason: hit.reason,
      patch,
    });
  }
  return { rows: enriched, newlyMatched };
}
