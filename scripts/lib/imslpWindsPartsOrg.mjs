/**
 * Infiere orgánico OFRN de banda/vientos a partir de File Description
 * de particellas individuales en ===Parts=== / ===Scores and Parts===.
 *
 * Si solo hay "Complete Parts" / score, no se puede inferir → "".
 */

export const VIENTOS_SIN_DETALLE = "Vientos (sin detalle)";

const SKIP_DESC =
  /^(?:complete\s+(?:score|parts)|complete\s+score\s+and\s+parts|condensed\s+score|full\s+score|score|parts?\s*\(|synthesized|digital\s+restoration|midi|audio|piano\s+reduction|cover|blank)/i;

/** Extrae descripciones de archivos bajo secciones de partes. */
export function extractPartFileDescriptions(wikitext) {
  const wt = String(wikitext || "");
  const sections = [];
  const re =
    /===+\s*((?:Scores and Parts|Parts)[^=]*?)\s*===+([\s\S]*?)(?=\n===|\n\| \*{5}WORK INFO|$)/gi;
  let m;
  while ((m = re.exec(wt))) {
    sections.push(m[2] || "");
  }
  if (!sections.length) {
    // Fallback: todos los bloques imslpfile del wikitext
    sections.push(wt);
  }

  const descs = [];
  for (const body of sections) {
    // No parsear por bloques {{#fte:imslpfile…}} — anidan {{flat}}/{{sharp}}
    // y un match no-greedy corta el bloque antes de tiempo.
    for (const dm of body.matchAll(
      /\|File Description\s*\d+\s*=\s*([^\n]+)/gi,
    )) {
      const d = String(dm[1] || "")
        .replace(/\{\{[^}]+\}\}/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (d) descs.push(d);
    }
  }
  return descs;
}

function maxChairFromText(s) {
  const text = String(s || "");
  let max = 0;
  // 1/2, 3/4
  for (const m of text.matchAll(/\b(\d+)\s*\/\s*(\d+)\b/g)) {
    max = Math.max(max, parseInt(m[1], 10) || 0, parseInt(m[2], 10) || 0);
  }
  // 1, 2, 3 or 1-3
  for (const m of text.matchAll(/\b(\d+)\b/g)) {
    const n = parseInt(m[1], 10) || 0;
    if (n >= 1 && n <= 12) max = Math.max(max, n);
  }
  return max;
}

function bump(counts, key, n) {
  if (!n || n < 1) return;
  counts[key] = Math.max(counts[key] || 0, n);
}

/**
 * @param {string[]} descriptions
 * @returns {string} orgánico OFRN o ""
 */
export function instrumentacionFromPartDescriptions(descriptions) {
  const counts = {
    fl: 0,
    picc: 0,
    ob: 0,
    cl: 0,
    bn: 0,
    hn: 0,
    tpt: 0,
    tbn: 0,
    tba: 0,
    sax: 0,
    perc: 0,
    timp: 0,
  };
  let individual = 0;

  for (const raw of descriptions || []) {
    const d = String(raw || "").trim();
    if (!d || SKIP_DESC.test(d)) continue;

    // Ignorar audios / movimientos solo numéricos de suite
    if (
      /^\d+\.\s/.test(d) &&
      !/flute|oboe|clarinet|horn|trumpet|trombone|tuba|sax|bassoon|piccolo|cornet|euphonium|percussion|timp/i.test(
        d,
      )
    ) {
      continue;
    }

    // Partir PDFs combinados antes de cada familia para no heredar sillas
    // ajenas ("Piccolo, Clarinet 1, Horn 1/2, 3/4").
    const pieces = d
      .split(
        /(?=\b(?:piccolos?|flutes?|oboes?|english horn|cor anglais|clarinets?|bassoons?|saxophones?|alto sax|tenor sax|baritone sax|bass sax|horns?|trumpets?|cornets?|flugelhorns?|trombones?|euphoniums?|tubas?|basses\b|timpani|percussion|snare|bass drum)\b)/i,
      )
      .map((s) => s.replace(/^[\s,;/]+/, "").trim())
      .filter(Boolean);

    for (const piece of pieces.length ? pieces : [d]) {
      const lower = piece.toLowerCase();
      const chairs = Math.max(1, maxChairFromText(piece));
      let hit = false;

      if (/piccolo/i.test(lower) && !/piccolo clarinet/i.test(lower)) {
        bump(counts, "picc", chairs);
        hit = true;
      }
      if (
        (/\bflutes?\b/i.test(lower) || /^fl\.?\b/i.test(lower)) &&
        !/bass flute/i.test(lower)
      ) {
        bump(counts, "fl", chairs);
        hit = true;
      }
      if (/\boboes?\b|\benglish horn|\bcor anglais/i.test(lower)) {
        bump(counts, "ob", chairs);
        hit = true;
      }
      if (
        /bass clarinet|alto clarinet|contrabass clarinet|eb clarinet|e♭ clarinet|piccolo clarinet/i.test(
          lower,
        )
      ) {
        bump(counts, "cl", chairs);
        hit = true;
      } else if (/\bclarinets?\b/i.test(lower)) {
        bump(counts, "cl", chairs);
        hit = true;
      }
      if (/bassoon|contrabassoon/i.test(lower)) {
        bump(counts, "bn", chairs);
        hit = true;
      }
      if (
        /saxophones?|alto sax|tenor sax|baritone sax|bass sax/i.test(lower)
      ) {
        bump(counts, "sax", chairs);
        hit = true;
      }
      if (/\bhorns?\b/i.test(lower) && !/flugelhorn|basset/i.test(lower)) {
        bump(counts, "hn", chairs);
        hit = true;
      }
      if (/trumpet|cornet|flugelhorn|bugle|pistons?/i.test(lower)) {
        bump(counts, "tpt", chairs);
        hit = true;
      }
      if (/trombone/i.test(lower)) {
        bump(counts, "tbn", chairs);
        hit = true;
      }
      if (
        /euphonium|baritone(?!\s+sax)|tuba|basses\b|helicon|bombardon/i.test(
          lower,
        )
      ) {
        bump(counts, "tba", chairs);
        hit = true;
      }
      if (/timpani|\btimp\b/i.test(lower)) {
        bump(counts, "timp", 1);
        hit = true;
      }
      if (
        /percussion|snare|bass drum|cymbal|triangle|tambourine|drums?\b/i.test(
          lower,
        )
      ) {
        bump(counts, "perc", Math.max(1, chairs > 4 ? 1 : chairs));
        hit = true;
      }

      if (hit) individual += 1;
    }
  }

  const familiesHit = Object.values(counts).filter((v) => v > 0).length;
  // Hace falta un set de partes individuales, o una sola descripción
  // que nombre ≥2 familias (PDF combinado incompleto tipo Crosby).
  if (individual < 2 && familiesHit < 2) {
    return "";
  }

  const flTotal = (counts.fl || 0) + (counts.picc || 0);
  const flLabel =
    counts.picc > 0 && counts.fl > 0
      ? `${flTotal}(Picc)`
      : flTotal > 0
        ? String(flTotal)
        : "0";
  const ww = [flLabel, counts.ob || 0, counts.cl || 0, counts.bn || 0].join(".");
  const br = [
    counts.hn || 0,
    counts.tpt || 0,
    counts.tbn || 0,
    counts.tba || 0,
  ].join(".");

  if (ww === "0.0.0.0" && br === "0.0.0.0") return "";

  const parts = [];
  if (ww !== "0.0.0.0" && br !== "0.0.0.0") parts.push(ww, br);
  else if (ww !== "0.0.0.0") parts.push(ww);
  else parts.push(br);

  if (counts.timp) {
    parts.push(counts.perc ? `Timp.+${counts.perc}` : "Timp");
  } else if (counts.perc) {
    parts.push(counts.perc === 1 ? "Perc" : `Perc.x${counts.perc}`);
  }
  if (counts.sax) {
    parts.push(counts.sax === 1 ? "Sax" : `${counts.sax}Sax`);
  }

  return parts.join(" - ");
}

/**
 * @returns {{ instrumentacion: string, source: 'parts'|'fallback', partDescs: number }}
 */
export function resolveWindsOrgFromWikitext(wikitext, { existingInstr } = {}) {
  const existing = String(existingInstr || "").trim();
  if (
    existing &&
    existing !== VIENTOS_SIN_DETALLE &&
    !/^\(?pendiente/i.test(existing)
  ) {
    return { instrumentacion: existing, source: "kept", partDescs: 0 };
  }

  const descs = extractPartFileDescriptions(wikitext);
  const fromParts = instrumentacionFromPartDescriptions(descs);
  if (fromParts) {
    return {
      instrumentacion: fromParts,
      source: "parts",
      partDescs: descs.length,
    };
  }
  return {
    instrumentacion: VIENTOS_SIN_DETALLE,
    source: "fallback",
    partDescs: descs.length,
  };
}
