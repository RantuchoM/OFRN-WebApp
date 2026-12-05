/**
 * Pasada C — refine offline sobre filas ya enriquecidas (B):
 * - Solistas en prefijo OFRN (Vn - tutti…), sin mezclar sillas
 * - Re-ranking de editions[] (score+partes, PD, completitud)
 *
 * Ver docs/specs/imslp-catalog-repertorio.md
 */

import { resolveInstrumentacion } from "./imslpEnrichParse.mjs";

const SOLO_LABELS = [
  { re: /\bpianos?\b|\bpf\b|\bkeyboard\b/i, label: "Key" },
  { re: /\bviolins?\b|\bvlns?\b|\bvn\b/i, label: "Vn" },
  { re: /\bviolas?\b/i, label: "Va" },
  { re: /\bcellos?\b|\bvioloncellos?\b|\bvc\b/i, label: "Vc" },
  { re: /\b(double\s+)?bass(?:es)?\b|\bcontrabass/i, label: "Cb" },
  { re: /\bflutes?\b|\bfl\b/i, label: "Fl" },
  { re: /\boboes?\b/i, label: "Ob" },
  { re: /\bclarinets?\b/i, label: "Cl" },
  { re: /\bbassoons?\b|\bfagott/i, label: "Fg" },
  { re: /\bhorns?\b|\bcornos?\b/i, label: "Cor" },
  { re: /\btrumpets?\b/i, label: "Tpt" },
  { re: /\btrombones?\b/i, label: "Tbn" },
  { re: /\btubas?\b/i, label: "Tba" },
  { re: /\bharps?\b/i, label: "Hp" },
  { re: /\borgan\b/i, label: "Key" },
  { re: /\bviola\s+d['’]?amore\b/i, label: "Va" },
];

function fold(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function isVocalBlob(text) {
  return /\bvocal\b|\bchorus\b|\bchoir\b|\bsoprano\b|\balto\b|\btenor\b|\bbass\b|\bSATB\b|\bSSAA\b|\bmixed chorus\b/i.test(
    text,
  ) && !/\b(violin|flute|piano|oboe|clarinet|cello|horn|trumpet)\b/i.test(text);
}

function labelsFromInstrumentPhrase(phrase) {
  const p = String(phrase || "").trim();
  if (!p || isVocalBlob(p)) return [];
  if (/^orchestra\b|^strings?\b|^continuo\b/i.test(p)) return [];

  const out = [];
  // "2 flutes" / "2 violins"
  const multi = [
    ...p.matchAll(
      /(\d+)\s*(pianos?|violins?|violas?|cellos?|violoncellos?|flutes?|oboes?|clarinets?|bassoons?|horns?|trumpets?|trombones?|tubas?|harps?)/gi,
    ),
  ];
  if (multi.length) {
    for (const m of multi) {
      const n = parseInt(m[1], 10) || 1;
      const lab = labelForWord(m[2]);
      if (lab) for (let i = 0; i < n; i++) out.push(lab);
    }
    return out;
  }

  for (const { re, label } of SOLO_LABELS) {
    if (re.test(p)) out.push(label);
  }
  return out;
}

function labelForWord(word) {
  const w = String(word || "").toLowerCase();
  for (const { re, label } of SOLO_LABELS) {
    if (re.test(w)) return label;
  }
  return null;
}

/**
 * Extrae solistas instrumentales desde raw IMSLP + título.
 * Ignora solistas vocales / coro.
 */
export function extractSoloists({ instrumentation_raw, work_title, genre_bucket }) {
  const raw = String(instrumentation_raw || "");
  const title = String(work_title || "");
  const labels = [];

  if (/ENRICH_FAIL/i.test(raw)) return { labels: [], cleanedRaw: raw };

  // Solo: X Orchestra: Y  |  Solo—X Orchestra—Y
  const soloBlock = raw.match(
    /solo[s]?\s*[—:\-]\s*([^|]+?)\s*(?:orchestra|orch\.?)\s*[—:\-]?\s*/i,
  );
  if (soloBlock && !isVocalBlob(soloBlock[1])) {
    labels.push(...labelsFromInstrumentPhrase(soloBlock[1]));
  }

  // "Violin solo, orchestra" / "flute solo and orchestra"
  const soloMid = raw.match(
    /^([^,;]+?)\s+solos?\s*(?:,|and|&)?\s*(?:orchestra|orch|strings)/i,
  );
  if (soloMid && !isVocalBlob(soloMid[1])) {
    labels.push(...labelsFromInstrumentPhrase(soloMid[1]));
  }

  // "2 Violins, Orchestra (…)" al inicio (concertante típico)
  const lead = raw.match(
    /^(\d+\s*(?:violins?|flutes?|oboes?|clarinets?|pianos?|cellos?|horns?)[^,(]*)\s*,\s*orchestra\b/i,
  );
  if (lead && !labels.length) {
    labels.push(...labelsFromInstrumentPhrase(lead[1]));
  }

  // Título: Concierto para X / Piano Concerto / Violin Concerto
  if (!labels.length) {
    const para = title.match(
      /concierto\s+para\s+([^,(\n]+?)(?:\s+Nro|\s+No\.|\s+in\b|,|$)/i,
    );
    const eng = title.match(
      /(?:^|,|\s)((?:piano|violin|viola|cello|violoncello|flute|oboe|clarinet|bassoon|horn|trumpet|trombone|harp)s?(?:\s+and\s+(?:piano|violin|viola|cello|flute|oboe|clarinet|bassoon|horn))?)\s+concerto/i,
    );
    const eng2 = title.match(
      /concerto\s+for\s+([^,(\n]+?)(?:\s+Nro|\s+No\.|\s+in\b|,|$)/i,
    );
    const fromTitle = para?.[1] || eng?.[1] || eng2?.[1];
    if (fromTitle && !/orchestra|orquesta/i.test(fromTitle)) {
      labels.push(...labelsFromInstrumentPhrase(fromTitle));
    }
  }

  // Concertante sin pista: no inventar
  if (
    !labels.length &&
    /concertante/i.test(genre_bucket || "") &&
    /piano|violin|flute|cello|clarinet|oboe|horn|trumpet|harp/i.test(title)
  ) {
    labels.push(...labelsFromInstrumentPhrase(title));
  }

  const uniqOrdered = [];
  for (const l of labels) {
    // keep multiplicity (2x later)
    uniqOrdered.push(l);
  }

  let cleanedRaw = raw;
  if (soloBlock) {
    cleanedRaw = raw
      .replace(
        /solo[s]?\s*[—:\-]\s*[^|]+?\s*(?:orchestra|orch\.?)\s*[—:\-]?\s*/i,
        "orchestra: ",
      )
      .trim();
  } else if (soloMid) {
    cleanedRaw = raw
      .replace(/^[^,;]+?\s+solos?\s*(?:,|and|&)?\s*/i, "")
      .trim();
  } else if (lead) {
    cleanedRaw = raw.replace(lead[0], "orchestra").trim();
  }

  // Quitar menciones sueltas de piano/violin solo al inicio del cleaned
  cleanedRaw = cleanedRaw
    .replace(/\bsolo[s]?\s*[—:\-]?\s*/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  return { labels: uniqOrdered, cleanedRaw };
}

export function formatSoloPrefix(labels) {
  if (!labels?.length) return "";
  const counts = {};
  const order = [];
  for (const l of labels) {
    if (!counts[l]) {
      counts[l] = 0;
      order.push(l);
    }
    counts[l] += 1;
  }
  return order
    .map((l) => (counts[l] > 1 ? `${counts[l]}x${l}` : l))
    .join(", ");
}

/** Quita del tutti OFRN instrumentos que quedaron como solistas (p.ej. Key). */
export function stripSoloFromTutti(tutti, labels) {
  let s = String(tutti || "").trim();
  if (!s || !labels?.length) return s;
  const set = new Set(labels);
  if (set.has("Key")) {
    s = s
      .replace(/\s*-\s*Key\b/g, "")
      .replace(/\bKey\s*-\s*/g, "")
      .replace(/\bKey\b/g, "");
  }
  if (set.has("Hp")) {
    s = s.replace(/\s*-\s*\d*Hp\b/g, "").replace(/\b\d*Hp\s*-\s*/g, "");
  }
  // Violin concerto a veces dejó solo Str — OK
  return s
    .replace(/\s*-\s*-\s*/g, " - ")
    .replace(/^\s*-\s*|\s*-\s*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildInstrumentacionWithSoloists(row) {
  const { labels, cleanedRaw } = extractSoloists(row);
  const prefix = formatSoloPrefix(labels);

  let tutti = "";
  if (cleanedRaw && !/ENRICH_FAIL/i.test(cleanedRaw)) {
    tutti = resolveInstrumentacion(cleanedRaw);
  }
  if (!tutti && row.instrumentacion) {
    tutti = String(row.instrumentacion);
  }
  tutti = stripSoloFromTutti(tutti, labels);

  if (!prefix) return { instrumentacion: tutti || row.instrumentacion || null, soloists: [] };
  if (!tutti) return { instrumentacion: prefix, soloists: labels };
  return { instrumentacion: `${prefix} - ${tutti}`, soloists: labels };
}

function editionRankScore(ed) {
  let s = 0;
  if (ed?.hasScore && ed?.hasParts) s += 20;
  else if (ed?.hasParts) s += 10;
  else if (ed?.hasScore) s += 6;
  const partsN = Array.isArray(ed?.partsFiles) ? ed.partsFiles.length : 0;
  const scoreN = Array.isArray(ed?.scoreFiles) ? ed.scoreFiles.length : 0;
  s += Math.min(partsN, 12);
  s += Math.min(scoreN, 3);
  const blob = `${ed?.copyright || ""} ${ed?.notes || ""} ${ed?.label || ""}`;
  if (/public domain/i.test(blob)) s += 8;
  if (/orchparts|orchestra parts project/i.test(blob)) s += 5;
  if (/kalmus|breitkopf|universal|peters|bar[eé]nreiter/i.test(blob)) s += 3;
  if (/creative commons/i.test(blob)) s += 2;
  if (/noncommercial|nc-/i.test(blob)) s -= 2;
  // Prefer paired labels
  if (/\+\s*partes/i.test(ed?.label || "")) s += 4;
  return s;
}

export function rerankEditions(editions, limit = 3) {
  const list = Array.isArray(editions) ? editions : [];
  return [...list]
    .map((ed) => ({
      ...ed,
      rankScore: editionRankScore(ed),
    }))
    .sort((a, b) => b.rankScore - a.rankScore)
    .slice(0, limit)
    .map(({ rankScore, ...ed }, i) => ({
      ...ed,
      rank: i + 1,
      rankScore,
    }));
}

/**
 * @returns {{ instrumentacion, editions, changedSolo, changedEd, soloists }}
 */
export function refinePassCRow(row) {
  const beforeInstr = row.instrumentacion || null;
  const { instrumentacion, soloists } = buildInstrumentacionWithSoloists(row);
  const editions = rerankEditions(row.editions || [], 3);

  const beforeEd = JSON.stringify(row.editions || []);
  const afterEd = JSON.stringify(editions);

  return {
    instrumentacion,
    editions,
    soloists,
    changedSolo: (instrumentacion || "") !== (beforeInstr || ""),
    changedEd: beforeEd !== afterEd,
  };
}
