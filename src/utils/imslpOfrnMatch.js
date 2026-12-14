/**
 * Matching IMSLP ↔ obras OFRN (Archivo).
 * Barrido por compositor en común (id o apellido) + título/opus/nº/catálogo.
 */

const STOP_TOKENS = new Set([
  "a",
  "al",
  "de",
  "del",
  "el",
  "la",
  "las",
  "los",
  "the",
  "and",
  "in",
  "for",
  "para",
  "en",
  "y",
  "e",
  "o",
  "or",
  "op",
  "n",
  "i",
  "ii",
  "iii",
  "iv",
  "v",
  "vi",
  "vii",
  "viii",
  "ix",
  "x",
  "allegro",
  "adagio",
  "andante",
  "presto",
  "vivace",
  "largo",
  "scherzo",
  "finale",
  "fin",
  "movement",
  "movimiento",
]);

export function foldMatchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&nbsp;/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[°º]/g, " ")
    .replace(/\bn\s*[°º]?\s*(\d+)/g, "n $1")
    .replace(/\b(nro|nº|num|no|nr)\b\.?/g, "n")
    .replace(/\b(opus|op)\b\.?/g, "op")
    .replace(/\b(symphony|symphonie|sinfonia|sinfonía)\b/g, "sinfonia")
    .replace(/\b(concerto|concert|concierto)\b/g, "concierto")
    .replace(/\b(overture|ouverture|obertura)\b/g, "obertura")
    .replace(/\b(quartet|quartette|cuarteto)\b/g, "cuarteto")
    .replace(/\b(quintet|quintette|quinteto)\b/g, "quinteto")
    .replace(/\b(sonata)\b/g, "sonata")
    .replace(/\b(fantasia|fantasía|fantasy)\b/g, "fantasia")
    .replace(/\b(prelude|preludio)\b/g, "preludio")
    .replace(/\b(rhapsody|rhapsodie|rapsodia)\b/g, "rapsodia")
    .replace(/\b(serenade|serenata)\b/g, "serenata")
    .replace(/\b(suite)\b/g, "suite")
    .replace(/\b(kv|k)\b\.?/g, "k")
    .replace(/\b(bwv)\b\.?/g, "bwv")
    .replace(/\b(hob)\b\.?/g, "hob")
    .replace(/\b(woo)\b\.?/g, "woo")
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

/** Primera línea útil del título OFRN (sin movimientos). */
export function primaryTitleLine(value) {
  const raw = String(value || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const first = raw
    .split(/\n|·|\|/)
    .map((s) => s.trim())
    .find(Boolean);
  return stripHtmlPlain(first || value);
}

export function extractOpusNumber(text) {
  const folded = foldMatchText(text);
  const m = folded.match(/\bop\s*(\d+)[a-z]?\b/);
  return m ? Number(m[1]) : null;
}

/** Número de sinfonía / concierto / “n 3” cuando aplica (no el No. de Op.x No.y). */
export function extractWorkNumber(text) {
  const folded = foldMatchText(text);
  const genre =
    "sinfonia|concierto|obertura|cuarteto|quinteto|suite|sonata|serenata|fantasia|preludio|rapsodia|bachianas";
  const m =
    folded.match(/\bbachianas(?:\s+brasileiras?)?(?:\s+[a-z0-9]+)?\s+n?\s*(\d+)\b/) ||
    folded.match(
      new RegExp(`\\b(?:${genre})(?:\\s+[a-z0-9]+){0,5}\\s+n\\s*(\\d+)\\b`),
    ) ||
    folded.match(new RegExp(`\\b(?:${genre})\\s+(\\d+)\\b`));
  return m ? Number(m[1]) : null;
}

export function extractCatalogRefs(text) {
  const folded = foldMatchText(text);
  const refs = [];
  // TWV 51:G9 / TWV 52:G3 → twv51g9 (no colapsar a twv51)
  for (const m of folded.matchAll(/\btwv\s*(\d+)\s*([a-z])\s*(\d+)\b/g)) {
    refs.push(`twv${m[1]}${m[2]}${m[3]}`);
  }
  const patterns = [
    /\bbwv\s*(\d+[a-z]?)\b/g,
    /\bk\s*(\d+[a-z]?)\b/g,
    /\bhob\s*([a-z]?\s*\d+[a-z]?)\b/g,
    /\brv\s*(\d+[a-z]?)\b/g,
    /\bwoo\s*(\d+[a-z]?)\b/g,
    /\bd\s*(\d+[a-z]?)\b/g,
    /\bhwv\s*(\d+[a-z]?)\b/g,
    /\bh\s*(\d+[a-z]?)\b/g, // Holst H.190, Honegger H.153
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(folded))) {
      refs.push(m[0].replace(/\s+/g, ""));
    }
  }
  return [...new Set(refs)];
}

function significantTokens(folded) {
  return folded
    .split(" ")
    .filter((t) => t && t.length > 1 && !STOP_TOKENS.has(t) && !/^\d+$/.test(t));
}

function tokenOverlapScore(a, b) {
  const ta = new Set(significantTokens(a));
  const tb = new Set(significantTokens(b));
  if (!ta.size || !tb.size) return 0;
  let inter = 0;
  for (const t of ta) if (tb.has(t)) inter += 1;
  if (!inter) return 0;
  const union = new Set([...ta, ...tb]).size;
  const jaccard = inter / union;
  const coverage = inter / Math.min(ta.size, tb.size);
  return Math.round(jaccard * 50 + coverage * 40);
}

function genreOf(folded) {
  for (const g of [
    "bachianas",
    "sinfonia",
    "concierto",
    "obertura",
    "cuarteto",
    "quinteto",
    "suite",
    "sonata",
    "fantasia",
    "preludio",
    "rapsodia",
    "serenata",
  ]) {
    if (folded.includes(g)) return g;
  }
  return null;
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

function joinedImslpText(row) {
  return imslpTitleCandidates(row).join(" · ");
}

function identifiersConflict(imslpText, obraText) {
  const a = foldMatchText(imslpText);
  const b = foldMatchText(obraText);
  const opusA = extractOpusNumber(a);
  const opusB = extractOpusNumber(b);
  if (opusA != null && opusB != null && opusA !== opusB) return "opus";

  const numA = extractWorkNumber(a);
  const numB = extractWorkNumber(b);
  const genA = genreOf(a);
  const genB = genreOf(b);
  // Nº de obra distinto en el mismo género (Concierto 1 vs 3, Sinfonía 5 vs Manfred sin nº)
  if (numA != null && numB != null && numA !== numB) {
    if (!genA || !genB || genA === genB) return "numero";
  }

  const catsA = extractCatalogRefs(a);
  const catsB = extractCatalogRefs(b);
  if (catsA.length && catsB.length && !catsA.some((c) => catsB.includes(c))) {
    return "catalogo";
  }
  return null;
}

const GENERIC_TITLE_TOKENS = new Set([
  "sinfonia",
  "concierto",
  "obertura",
  "suite",
  "cuarteto",
  "quinteto",
  "sonata",
  "fantasia",
  "preludio",
  "rapsodia",
  "serenata",
  "orchestra",
  "orquesta",
  "string",
  "cuerdas",
  "major",
  "minor",
  "mayor",
  "menor",
]);

function strongNonGenreTokens(folded) {
  return significantTokens(folded).filter((t) => !GENERIC_TITLE_TOKENS.has(t));
}

function scoreTitlePair(imslpTitle, obraTitle) {
  const a = foldMatchText(imslpTitle);
  const b = foldMatchText(obraTitle);
  if (!a || !b || a.length < 3 || b.length < 3) return 0;
  if (identifiersConflict(imslpTitle, obraTitle)) return 0;
  if (a === b) return 100;

  const shorter = a.length <= b.length ? a : b;
  const longer = a.length <= b.length ? b : a;
  const numShort = extractWorkNumber(shorter);
  const numLong = extractWorkNumber(longer);
  if (longer.includes(shorter)) {
    // Evitar "sinfonia"/"concierto para flauta" genéricos → obra numerada distinta
    const tooGeneric =
      shorter.length < 12 && strongNonGenreTokens(shorter).length < 2;
    const unnumberedVsNumbered = numLong != null && numShort == null;
    if (!tooGeneric && !unnumberedVsNumbered) {
      const ratio = shorter.length / longer.length;
      return Math.round(55 + ratio * 35);
    }
  }

  let score = tokenOverlapScore(a, b);

  const catsA = extractCatalogRefs(a);
  const catsB = extractCatalogRefs(b);
  const catalogShared =
    catsA.length > 0 && catsB.length > 0 && catsA.some((c) => catsB.includes(c));
  if (catalogShared) score = Math.max(score, 95);

  const opusA = extractOpusNumber(a);
  const opusB = extractOpusNumber(b);
  const numA = extractWorkNumber(a);
  const numB = extractWorkNumber(b);
  const genA = genreOf(a);
  const genB = genreOf(b);
  const strongOverlap = strongNonGenreTokens(a).filter((t) =>
    strongNonGenreTokens(b).includes(t),
  ).length;
  // Si IMSLP trae catálogo (BWV/RV/…) no anclar solo por “suite n 4”
  const genreNumMatch =
    numA != null &&
    numB != null &&
    numA === numB &&
    genA &&
    genA === genB &&
    (catsA.length === 0 || catalogShared);
  const opusSupported =
    opusA != null &&
    opusA === opusB &&
    (strongOverlap >= 1 || genreNumMatch || catalogShared);

  if (opusSupported) score += 45;
  else if (opusA != null && opusA === opusB) score += 15;

  if (genreNumMatch) score += 40;
  else if (numA != null && numB != null && numA === numB && catsA.length === 0) {
    score += 25;
  } else if (genA && genA === genB) {
    score += 12;
  }

  const anchored =
    opusSupported || catalogShared || genreNumMatch || strongOverlap >= 2;

  if (!anchored) return Math.min(score, 65);

  return Math.min(score, 99);
}

/**
 * @returns {{ obra: object, score: number, reason: string } | null}
 */
export function matchImslpRowToObras(row, obras, { minScore = 70 } = {}) {
  if (!row || !Array.isArray(obras) || !obras.length) return null;
  const imslpTitles = imslpTitleCandidates(row);
  if (!imslpTitles.length) return null;
  const imslpJoined = joinedImslpText(row);
  const imslpFolded = foldMatchText(imslpJoined);
  const imslpOpus = extractOpusNumber(imslpJoined);
  const imslpNum = extractWorkNumber(imslpJoined);
  const imslpGenre = genreOf(imslpFolded);
  const imslpCats = extractCatalogRefs(imslpJoined);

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

  // Catálogo único (K/BWV/…) — prioridad máxima
  let uniqueCatalogObra = null;
  if (imslpCats.length) {
    const withCat = candidates.filter((o) => {
      const refs = extractCatalogRefs(primaryTitleLine(o.titulo));
      return refs.some((c) => imslpCats.includes(c));
    });
    if (withCat.length === 1) uniqueCatalogObra = withCat[0];
  }

  // Opus único solo si además hay señal de título (evita Op.28 “Military”→“Brook Green”)
  let uniqueOpusObra = null;
  if (imslpOpus != null) {
    const withOpus = candidates.filter(
      (o) => extractOpusNumber(primaryTitleLine(o.titulo)) === imslpOpus,
    );
    if (withOpus.length === 1) {
      const t = foldMatchText(primaryTitleLine(withOpus[0].titulo));
      const strong = strongNonGenreTokens(imslpFolded).filter((tok) =>
        strongNonGenreTokens(t).includes(tok),
      ).length;
      if (strong >= 1) uniqueOpusObra = withOpus[0];
    }
  }

  // Nº de obra + género único; si IMSLP trae catálogo, la obra debe compartirlo
  let uniqueGenreNumObra = null;
  if (imslpNum != null && imslpGenre) {
    const withGN = candidates.filter((o) => {
      const t = primaryTitleLine(o.titulo);
      const folded = foldMatchText(t);
      if (extractWorkNumber(t) !== imslpNum) return false;
      if (genreOf(folded) !== imslpGenre) return false;
      if (imslpCats.length) {
        const refs = extractCatalogRefs(t);
        if (!refs.some((c) => imslpCats.includes(c))) return false;
      }
      return true;
    });
    if (withGN.length === 1) uniqueGenreNumObra = withGN[0];
  }

  let best = null;
  for (const obra of candidates) {
    const obraTitle = primaryTitleLine(obra.titulo);
    if (identifiersConflict(imslpJoined, obraTitle)) continue;

    let titleScore = 0;
    for (const t of imslpTitles) {
      titleScore = Math.max(titleScore, scoreTitlePair(t, obraTitle));
    }
    // También contra el join de títulos IMSLP (alt + page)
    titleScore = Math.max(titleScore, scoreTitlePair(imslpJoined, obraTitle));

    if (uniqueCatalogObra && uniqueCatalogObra.id === obra.id) {
      titleScore = Math.max(titleScore, 96);
    }
    if (uniqueOpusObra && uniqueOpusObra.id === obra.id) {
      titleScore = Math.max(titleScore, 88);
    }
    if (uniqueGenreNumObra && uniqueGenreNumObra.id === obra.id) {
      titleScore = Math.max(titleScore, 86);
    }

    if (titleScore < minScore) continue;
    const estadoBoost = obra.estado === "Solicitud" ? -5 : 5;
    const score = titleScore + estadoBoost;
    const reason =
      titleScore >= 100
        ? "titulo_exacto"
        : uniqueCatalogObra?.id === obra.id
          ? "catalogo_unico"
          : uniqueOpusObra?.id === obra.id
            ? "opus_unico"
            : uniqueGenreNumObra?.id === obra.id
              ? "genero_numero_unico"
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
  return matchImslpRowToObras(row, subset.length ? subset : index?.all || [], opts);
}

function yieldToMain() {
  if (typeof scheduler !== "undefined" && typeof scheduler.yield === "function") {
    return scheduler.yield();
  }
  return new Promise((resolve) => {
    if (typeof MessageChannel !== "undefined") {
      const ch = new MessageChannel();
      ch.port1.onmessage = () => resolve();
      ch.port2.postMessage(0);
      return;
    }
    setTimeout(resolve, 0);
  });
}

function applyOfrnMatchToRow(row, index, opts, newlyMatched) {
  if (row?.id_obra_ofrn || row?.id_obra_solicitada) {
    return row;
  }
  const hit = matchImslpRowWithIndex(row, index, opts);
  if (!hit?.obra?.id) return row;
  const patch =
    hit.obra.estado === "Solicitud"
      ? { id_obra_solicitada: hit.obra.id }
      : { id_obra_ofrn: hit.obra.id };
  newlyMatched.push({
    imslpId: row.id,
    obraId: hit.obra.id,
    estado: hit.obra.estado,
    score: hit.score,
    reason: hit.reason,
    patch,
  });
  return { ...row, ...patch, _ofrn_match: hit.reason };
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
    enriched.push(applyOfrnMatchToRow(row, index, opts, newlyMatched));
  }
  return { rows: enriched, newlyMatched };
}

/**
 * Igual que `enrichImslpRowsWithOfrnMatches`, pero cede el hilo cada `chunkSize`
 * filas para no tildear la UI (~11k filas IMSLP × match por compositor).
 * @param {AbortSignal} [opts.signal]
 * @param {number} [opts.chunkSize=150]
 */
export async function enrichImslpRowsWithOfrnMatchesAsync(
  rows,
  obras,
  opts = {},
) {
  const chunkSize = Math.max(25, Number(opts.chunkSize) || 150);
  const signal = opts.signal;
  const index = buildObrasMatchIndex(obras);
  const list = rows || [];
  const enriched = new Array(list.length);
  const newlyMatched = [];

  for (let i = 0; i < list.length; i += 1) {
    if (signal?.aborted) {
      // Completar el resto sin match para no dejar huecos.
      for (let j = i; j < list.length; j += 1) enriched[j] = list[j];
      break;
    }
    enriched[i] = applyOfrnMatchToRow(list[i], index, opts, newlyMatched);
    if ((i + 1) % chunkSize === 0 && i + 1 < list.length) {
      await yieldToMain();
    }
  }
  return { rows: enriched, newlyMatched };
}
