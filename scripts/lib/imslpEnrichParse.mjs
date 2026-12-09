/**
 * Parsers de ficha IMSLP (wikitext + categories) para Pasada B.
 */

import {
  imslpInstrDetailToOfrn,
  parseImslpDurationToSeconds,
} from "./imslpInstrDetail.mjs";

const SOLFEGE = {
  C: "Do",
  D: "Re",
  E: "Mi",
  F: "Fa",
  G: "Sol",
  A: "La",
  B: "Si",
};

const INSTRUMENT_WORDS = [
  { id: "cello", re: /\b(violonchelos?|violoncellos?|cellos?)\b/i, label: "Violoncello" },
  { id: "violin", re: /\b(violines|violín|violin|violins)\b/i, label: "Violín" },
  { id: "viola", re: /\b(viola|violas)\b/i, label: "Viola" },
  { id: "bass", re: /\b(contrabajos?|double bass(?:es)?)\b/i, label: "Contrabajo" },
  { id: "horn", re: /\b(trompas?|cornos?|french horns?|horns?)\b/i, label: "Corno" },
  { id: "bassoon", re: /\b(fagot(?:e?s)?|bassoons?)\b/i, label: "Fagot" },
  { id: "flute", re: /\b(flautas?|flutes?)\b/i, label: "Flauta" },
  { id: "oboe", re: /\b(oboes?)\b/i, label: "Oboe" },
  { id: "clarinet", re: /\b(clarinetes?|clarinets?)\b/i, label: "Clarinete" },
  { id: "trumpet", re: /\b(trompetas?|trumpets?)\b/i, label: "Trompeta" },
  { id: "trombone", re: /\b(tromb[oó]n(?:es)?|trombones?)\b/i, label: "Trombón" },
  { id: "tuba", re: /\b(tubas?)\b/i, label: "Tuba" },
  { id: "piano", re: /\b(pianos?)\b/i, label: "Piano" },
  { id: "harp", re: /\b(arpas?|harps?)\b/i, label: "Arpa" },
];

function decodeEntities(value) {
  return String(value || "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\{\{flat\}\}/gi, "b")
    .replace(/\{\{sharp\}\}/gi, "#")
    .replace(/&amp;/g, "&")
    .replace(/♭/g, "b")
    .replace(/♯/g, "#");
}

function stripWiki(value) {
  return decodeEntities(String(value || ""))
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/g, "$2")
    .replace(/'{2,}/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function fieldValue(wikitext, name) {
  const re = new RegExp(
    `\\|${name.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}=([^\\n]*)`,
    "i",
  );
  const m = String(wikitext || "").match(re);
  return m ? m[1].trim() : "";
}

function fieldBlock(wikitext, name) {
  const re = new RegExp(
    `\\|${name.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}=([\\s\\S]*?)(?=\\n\\|[A-Za-z#])`,
    "i",
  );
  const m = String(wikitext || "").match(re);
  return m ? m[1].trim() : fieldValue(wikitext, name);
}

export function formatImslpKey(raw) {
  const s = decodeEntities(raw || "").trim();
  if (!s) return null;
  const tmpl = s.match(/\{\{\s*Key\s*\|([^}|]+)/i);
  if (tmpl) {
    let token = tmpl[1].trim().replace(/\s+/g, "");
    token = token.replace(/-flat/gi, "b").replace(/-sharp/gi, "#");
    // {{Key|bb}} / {{Key|Bb}} → Sib; {{Key|c}} → do menor; {{Key|F}} → Fa mayor
    const m = token.match(/^([A-Ga-g])([b#]?)$/);
    if (!m) return null;
    const letter = m[1];
    const accidental = m[2] || "";
    const isMajor =
      letter === letter.toUpperCase() && letter !== letter.toLowerCase();
    let name = SOLFEGE[letter.toUpperCase()] || letter.toUpperCase();
    if (accidental === "b") name += "b";
    if (accidental === "#") name += "#";
    return isMajor ? `${name} mayor` : `${name.toLowerCase()} menor`;
  }
  const m = s.match(/\b([A-G])([b#]?)\s+(major|minor)\b/i);
  if (!m) return null;
  let name = SOLFEGE[m[1].toUpperCase()] || m[1].toUpperCase();
  if (m[2] === "b") name += "b";
  if (m[2] === "#") name += "#";
  return m[3].toLowerCase() === "major"
    ? `${name} mayor`
    : `${name.toLowerCase()} menor`;
}

export function formatImslpCatalog(raw) {
  const text = stripWiki(raw);
  if (!text) return null;
  const opus = text.match(/\bOp\.?\s*(\d+[a-z]?)/i);
  if (opus) return `Op. ${opus[1]}`;
  const koechel = text.match(/\b(?:KV|K)\.?\s*(\d+[a-z]?)/i);
  if (koechel) return `K. ${koechel[1]}`;
  const bwv = text.match(/\bBWV\s*\.?\s*(\d+[a-z]?)/i);
  if (bwv) return `BWV ${bwv[1]}`;
  const deutsch = text.match(/\bD\.?\s*(\d+[a-z]?)\b/);
  if (deutsch) return `D. ${deutsch[1]}`;
  const th = text.match(/\bTH\s*(\d+)/i);
  if (th) return `TH ${th[1]}`;
  return text.split(";")[0].trim().slice(0, 40) || null;
}

function applyInstrumentNames(text) {
  let out = text;
  for (const instrument of INSTRUMENT_WORDS) {
    out = out.replace(instrument.re, instrument.label);
  }
  return out;
}

function programHead(englishTitle, spanishName = null) {
  let head = String(spanishName || "").trim();
  if (!head) {
    const title = String(englishTitle || "")
      .replace(/\s*\([^)]*\)\s*$/, "")
      .trim();
    const symphony = title.match(/symphony\s+no\.?\s*(\d+)/i);
    if (symphony) head = `Sinfonía Nro. ${symphony[1]}`;
    else if (/symphony/i.test(title)) head = "Sinfonía";
    else if (/concerto/i.test(title)) {
      const prefixed = title.match(/^([^,]+?)\s+concerto/i);
      const prefixedFor = title.match(/concerto\s+for\s+([^,]+)/i);
      const instrument = applyInstrumentNames(
        (prefixedFor?.[1] || prefixed?.[1] || "").trim(),
      );
      const number = title.match(/\bno\.?\s*(\d+)/i);
      head = instrument ? `Concierto para ${instrument}` : "Concierto";
      if (number) head += ` Nro. ${number[1]}`;
    } else if (/overture|ouverture/i.test(title)) {
      const of = title.match(/overture\s+(?:to\s+)?(.+)/i);
      head = of ? `Obertura ${of[1].trim()}` : "Obertura";
      head = head.replace(/,?\s*\bOp\.?\s*\d+.*/i, "").trim();
    } else if (/rhapsody|rapsodia/i.test(title)) {
      head = /españa|espana/i.test(title) ? "España" : applyInstrumentNames(title);
    } else if (/suite/i.test(title)) head = applyInstrumentNames(title);
    else head = title.replace(/,?\s*\bOp\.?\s*\d+.*/i, "").trim();
  }
  head = head
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+y\s+orquesta\b/gi, "")
    .replace(/,?\s*\b(?:Op|KV|K|BWV|D)\.?\s*\d+.*/i, "")
    .replace(/\b(?:n\.?\s*º|nº|no\.|nro\.?|núm\.?)\s*(\d+)/gi, "Nro. $1")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, "");
  head = applyInstrumentNames(head);
  if (!head) return "";
  return head.charAt(0).toUpperCase() + head.slice(1);
}

function toRoman(num) {
  const pairs = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let n = num;
  let out = "";
  for (const [value, glyph] of pairs) {
    while (n >= value) {
      out += glyph;
      n -= value;
    }
  }
  return out;
}

function cleanMovement(raw) {
  const text = stripWiki(raw)
    .replace(/\(\s*=\s*\d+\s*\)/g, " ")
    .replace(/\([^)]*\b(?:major|minor|bars?|compases?)\b[^)]*\)/gi, " ")
    .replace(/\s+\./g, ".")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function parseMovementsFromWikitext(wikitext) {
  const block = fieldBlock(wikitext, "Number of Movements/Sections");
  if (!block) return [];
  const sub = [
    ...block.matchAll(
      /\{\{#subitem:[^|]*\|[^|]*\|(?:number=[^|]*\|)?title=(''')?([^'|{}]+)\1?\}\}/gi,
    ),
  ]
    .map((m) => cleanMovement(m[2]))
    .filter(Boolean);
  if (sub.length) {
    // Prefer top-level numbered movements: often '''I''' titles already included
    return sub.filter((s) => !/^\d+$/.test(s)).slice(0, 24);
  }
  const lines = block
    .split("\n")
    .map((l) => l.replace(/^[:*#]+\s*/, "").trim())
    .map(cleanMovement)
    .filter(
      (l) =>
        l &&
        !/^\d+\s*(movements?|parts?|rhapsody|sections?)/i.test(l) &&
        l.length > 2,
    );
  return lines.slice(0, 24);
}

function countNamed(text, singularRe) {
  const withNum = text.match(
    new RegExp(`(\\d+)\\s*(?:${singularRe.source})`, "i"),
  );
  if (withNum) return parseInt(withNum[1], 10) || 0;
  if (singularRe.test(text)) return 1;
  return 0;
}

/** Prosa IMSLP → orgánico OFRN (cuando no hay shorthand Plain). */
export function imslpProseInstrToOfrn(raw) {
  let text = decodeEntities(String(raw || ""))
    .replace(/\{\{\s*More(?:End)?\s*\}\}/gi, " ")
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/<br\s*\/?>/gi, ", ")
    .replace(/\n+/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return "";
  const head = text.replace(/\s+/g, " ").trim();
  // Solo rótulo genérico de orquesta (sin familias) — no inventar 2.2.2.2.
  if (
    /^(?:(?:theater|theatre|salon|small|chamber|symphony|full|sinfonica|sinfónica)\s+)?(?:orchestra|orquesta(?:\s+sinfónica)?)(?:\s*[?:.]?)?$/i.test(
      head,
    )
  ) {
    return "Orch";
  }
  if (/^wind\s*band$/i.test(head) || /^banda$/i.test(head)) return "Band";
  if (/^wind\s*quintet$/i.test(head) || /^quinteto\s+de\s+maderas$/i.test(head)) {
    return "1.1.1.1 - 1.0.0.0";
  }
  // Sin dígitos: antes se cortaba aquí y se perdían listados tipo
  // "flute, oboe, clarinet, bassoon, horn" (1 por nombre vía countNamed).
  if (!/\d/.test(text)) {
    if (
      /^(?:strings?|string orchestra|cuerdas)(?:\s*[?:.]?)?$/i.test(head)
    ) {
      return "Str";
    }
    // Si no hay nombres de instrumento reconocibles, no seguir.
    if (
      !/\b(flute|oboe|clarinet|bassoon|horn|trumpet|trombone|tuba|violin|viola|cello|bass|harp|piano|timp|perc|organ|piccolo|cornet)\b/i.test(
        text,
      )
    ) {
      if (/string/i.test(text)) return "Str";
      if (/orchestr/i.test(text) || /orquesta/i.test(text)) return "Orch";
      return "";
    }
  }
  const lower = text.toLowerCase();

  const picc = countNamed(lower, /piccolos?/);
  const fl = countNamed(lower, /flutes?(?!\s*\()/);
  const altoFl = countNamed(lower, /alto flutes?/);
  const ob = countNamed(lower, /oboes?/);
  const eh = countNamed(lower, /english horns?|cors? anglais/);
  const cl = countNamed(lower, /clarinets?/);
  const bcl = countNamed(lower, /bass clarinets?/);
  const bn = countNamed(lower, /bassoons?/);
  const cbn = countNamed(lower, /contrabassoons?|double bassoons?/);

  const hn = countNamed(lower, /(?:french\s+)?horns?/);
  const tp = countNamed(lower, /trumpets?|cornets?/);
  const tb = countNamed(lower, /trombones?/);
  const tba = countNamed(lower, /tubas?/);

  const hasTimp = /\btimpani\b|\btimp\b/.test(lower);
  let perc = 0;
  const percM = lower.match(/(\d+)\s*(?:percussion|perc)/);
  if (percM) perc = parseInt(percM[1], 10) || 0;
  else if (/percussion|triangle|cymbals|bass drum|snare|tambourine|xylophone|glockenspiel|celesta/.test(lower))
    perc = 1;

  let hp = countNamed(lower, /harps?/);
  const hasKey = /\bpiano\b|\bcelesta\b|\borgan\b|\bkeyboard/.test(lower);
  // Violin/Viola o "strings" = sección de cuerdas (p.ej. Bakalian Symphony).
  // Cello/double bass solos son frecuentes en banda → no bastan para Str.
  const hasStr =
    /\bstrings?\b|\bstrs?\b|\bcuerdas\b|\bviolins?\b|\bviolas?\b/.test(lower);

  const flTotal = fl + picc + altoFl;
  const flLabel =
    picc > 0 && fl > 0
      ? `${flTotal}(Picc)`
      : flTotal > 0
        ? String(flTotal)
        : "0";
  const obTotal = ob + eh;
  const obLabel =
    eh > 0 && ob > 0 ? `${obTotal}(EH)` : obTotal > 0 ? String(obTotal) : "0";
  const clTotal = cl + bcl;
  const clLabel = clTotal > 0 ? String(clTotal) : "0";
  const bnTotal = bn + cbn;
  const bnLabel =
    cbn > 0 && bn > 0
      ? `${bnTotal}(CFg)`
      : bnTotal > 0
        ? String(bnTotal)
        : "0";

  const ww = [flLabel, obLabel, clLabel, bnLabel].join(".");
  const br = [hn || 0, tp || 0, tb || 0, tba || 0].join(".");
  const hasWw = ww !== "0.0.0.0";
  const hasBr = br !== "0.0.0.0";

  // Si no detectamos maderas/metales, no inventar 0.0.0.0
  if (!hasWw && !hasBr && !hasTimp && !hasStr && !hp && !hasKey) {
    return "";
  }

  const parts = [];
  if (hasWw && hasBr) {
    parts.push(ww, br);
  } else if (hasWw) {
    parts.push(ww);
  } else if (hasBr) {
    // Solo metales (p.ej. 2 horns + strings) — evitar "0.0.0.0 - 2.0.0.0"
    const compact = [];
    if (hn) compact.push(hn === 1 ? "Hn" : `${hn}Hn`);
    if (tp) compact.push(tp === 1 ? "Tpt" : `${tp}Tpt`);
    if (tb) compact.push(tb === 1 ? "Tbn" : `${tb}Tbn`);
    if (tba) compact.push(tba === 1 ? "Tba" : `${tba}Tba`);
    if (compact.length) parts.push(compact.join("."));
  }
  if (hasTimp) parts.push(perc > 0 ? `Timp.+${perc}` : "Timp");
  else if (perc > 0) parts.push(perc === 1 ? "Perc" : `Perc.x${perc}`);
  if (hp === 1) parts.push("Hp");
  else if (hp > 1) parts.push(`${hp}Hp`);
  if (hasKey) parts.push("Key");
  if (hasStr) parts.push("Str");
  return parts.join(" - ");
}

export function resolveInstrumentacion(raw) {
  const shorthand = imslpInstrDetailToOfrn(raw);
  if (shorthand && !/^0(\.0)+ - 0(\.0)+/.test(shorthand)) return shorthand;
  const prose = imslpProseInstrToOfrn(raw);
  return prose || shorthand || "";
}

/**
 * Cuenta familias OFRN a partir de nombres/descripciones de archivos de ===Parts===.
 * Ej: Clarinet_1.pdf, Violin I, "Flute 2" → 2.?.?.? / Str.
 */
/** Fin de token de instrumento en nombres PDF (permite Clarinet_1). */
const PEND = "(?=$|[\\s._\\-(),]|\\.[a-z]{2,4}$)";

const PART_FAMILY_PATTERNS = [
  {
    key: "picc",
    re: new RegExp(`(?:^|[\\s._\\-])(?:piccolos?|picc\\.?|pikkolo)${PEND}`, "i"),
  },
  {
    key: "fl",
    re: new RegExp(`(?:^|[\\s._\\-])(?:flutes?|flauti?|flöten?|fl\\.)${PEND}`, "i"),
  },
  {
    key: "ob",
    re: new RegExp(`(?:^|[\\s._\\-])(?:oboes?|oboi|hautbois|ob\\.)${PEND}`, "i"),
  },
  {
    key: "eh",
    re: /english\s+horns?|cors?\s+anglais|eng\.?\s*hn/i,
  },
  {
    key: "bcl",
    re: /bass\s+clarinets?|bcl|clarone/i,
  },
  {
    key: "cl",
    re: new RegExp(
      `(?:^|[\\s._\\-])(?:clarinets?|clarinetti?|klarinetten?|cl\\.)${PEND}`,
      "i",
    ),
  },
  {
    key: "cbn",
    re: /contrabassoons?|double\s+bassoons?|cbn|cfg/i,
  },
  {
    key: "bn",
    re: new RegExp(
      `(?:^|[\\s._\\-])(?:bassoons?|fagott[ei]?|bn\\.|fg\\.)${PEND}`,
      "i",
    ),
  },
  {
    key: "hn",
    re: new RegExp(
      `(?:^|[\\s._\\-])(?:(?:french\\s+)?horns?|cornos?|hn\\.)${PEND}|\\bcors?\\b(?!\\s+anglais)`,
      "i",
    ),
  },
  {
    key: "tpt",
    re: new RegExp(
      `(?:^|[\\s._\\-])(?:trumpets?|cornets?|trombe?|tpt\\.|trp\\.)${PEND}`,
      "i",
    ),
  },
  {
    key: "tbn",
    re: new RegExp(
      `(?:^|[\\s._\\-])(?:trombones?|tbn\\.)${PEND}`,
      "i",
    ),
  },
  {
    key: "tba",
    re: new RegExp(`(?:^|[\\s._\\-])(?:tubas?|tba\\.)${PEND}`, "i"),
  },
  {
    key: "timp",
    re: /timpani|timp\.?|kettle\s*drums?|pauken/i,
  },
  {
    key: "perc",
    re: /percussion|\bperc\.?\b|\bdrums?\b|triangle|cymbals?|bass\s+drum|snare|tambourine|xylophone|glockenspiel|\bbells?\b/i,
  },
  {
    key: "hp",
    re: new RegExp(`(?:^|[\\s._\\-])(?:harps?|arpa|hp\\.)${PEND}`, "i"),
  },
  {
    key: "key",
    re: /pianos?|celestas?|organs?|keyboard|harmonium|\bpno\.?\b|\bpf\.?\b/i,
  },
  {
    key: "str",
    re: new RegExp(
      `(?:^|[\\s._\\-])(?:violins?|vlns?|vn\\.|violas?|va\\.|cellos?|violoncellos?|vc\\.|contrabass(?:es)?|cb\\.|strings?|strs?|cuerdas|(?:double\\s+)?bass(?:es)?)${PEND}`,
      "i",
    ),
  },
];

function partSeatNumber(token) {
  const s = String(token || "");
  const m =
    s.match(
      /(?:^|[_\s.-])(?:no\.?\s*|n[°º.]?\s*|number\s*)?([1-4])(?:\b|[_\s.-]|$)/i,
    ) || s.match(/_([1-4])(?:_|\.|$)/);
  if (!m) return 1;
  const n = parseInt(m[1], 10);
  return Number.isFinite(n) && n >= 1 && n <= 4 ? n : 1;
}

function isScoreLikePartToken(token) {
  return /score|partitura|conductor|orchparts|complete\s*score|full\s*score/i.test(
    String(token || ""),
  );
}

/**
 * @param {{ fileNames?: string[], descriptions?: string[], notes?: string }} evidence
 * @returns {string} shorthand OFRN o ""
 */
export function instrumentacionFromPartsEvidence(evidence = {}) {
  const fileNames = Array.isArray(evidence.fileNames) ? evidence.fileNames : [];
  const descriptions = Array.isArray(evidence.descriptions)
    ? evidence.descriptions
    : [];
  const notes = String(evidence.notes || "");
  const tokens = [];
  for (const n of fileNames) {
    if (!n || isScoreLikePartToken(n)) continue;
    tokens.push(String(n));
  }
  for (const d of descriptions) {
    if (!d || isScoreLikePartToken(d)) continue;
    // "Flute 1, 2" / "Violins I, II" → trozos
    const chunks = String(d)
      .split(/[,;/|]+/)
      .map((c) => c.trim())
      .filter(Boolean);
    if (chunks.length > 1) tokens.push(...chunks);
    else tokens.push(String(d));
  }
  if (notes) {
    const included = notes.match(
      /parts?\s+included\s*:?\s*([^.;]+(?:\.[^.;]+)*)/i,
    );
    if (included?.[1]) {
      tokens.push(
        ...included[1]
          .split(/[,;/]+/)
          .map((c) => c.trim())
          .filter(Boolean),
      );
    } else {
      tokens.push(notes);
    }
  }

  if (!tokens.length) return "";

  const maxBy = {
    picc: 0,
    fl: 0,
    ob: 0,
    eh: 0,
    cl: 0,
    bcl: 0,
    bn: 0,
    cbn: 0,
    hn: 0,
    tpt: 0,
    tbn: 0,
    tba: 0,
    timp: 0,
    perc: 0,
    hp: 0,
    key: 0,
    str: 0,
  };

  for (const token of tokens) {
    const t = decodeEntities(String(token));
    // PDF agregado sin instrumento en el nombre
    if (
      /orchparts|parts\.pdf|all[_-\s]?parts|complete[_-\s]?parts/i.test(t) &&
      !PART_FAMILY_PATTERNS.some((p) => p.key !== "str" && p.re.test(t))
    ) {
      continue;
    }
    for (const { key, re } of PART_FAMILY_PATTERNS) {
      if (!re.test(t)) continue;
      if (key === "str" || key === "timp" || key === "perc" || key === "key") {
        maxBy[key] = Math.max(maxBy[key], 1);
      } else if (key === "hp") {
        maxBy[key] = Math.max(maxBy[key], partSeatNumber(t));
      } else {
        maxBy[key] = Math.max(maxBy[key], partSeatNumber(t));
      }
    }
  }

  const flTotal = maxBy.fl + maxBy.picc;
  const flLabel =
    maxBy.picc > 0 && maxBy.fl > 0
      ? `${flTotal}(Picc)`
      : flTotal > 0
        ? String(flTotal)
        : "0";
  const obTotal = maxBy.ob + maxBy.eh;
  const obLabel =
    maxBy.eh > 0 && maxBy.ob > 0
      ? `${obTotal}(EH)`
      : obTotal > 0
        ? String(obTotal)
        : "0";
  const clTotal = maxBy.cl + maxBy.bcl;
  const clLabel = clTotal > 0 ? String(clTotal) : "0";
  const bnTotal = maxBy.bn + maxBy.cbn;
  const bnLabel =
    maxBy.cbn > 0 && maxBy.bn > 0
      ? `${bnTotal}(CFg)`
      : bnTotal > 0
        ? String(bnTotal)
        : "0";

  const ww = [flLabel, obLabel, clLabel, bnLabel].join(".");
  const br = [maxBy.hn, maxBy.tpt, maxBy.tbn, maxBy.tba].join(".");
  const hasWw = ww !== "0.0.0.0";
  const hasBr = br !== "0.0.0.0";
  if (
    !hasWw &&
    !hasBr &&
    !maxBy.timp &&
    !maxBy.perc &&
    !maxBy.hp &&
    !maxBy.key &&
    !maxBy.str
  ) {
    return "";
  }

  const parts = [];
  if (hasWw && hasBr) {
    parts.push(ww, br);
  } else if (hasWw) {
    parts.push(ww);
  } else if (hasBr) {
    const compact = [];
    if (maxBy.hn) compact.push(maxBy.hn === 1 ? "Hn" : `${maxBy.hn}Hn`);
    if (maxBy.tpt) compact.push(maxBy.tpt === 1 ? "Tpt" : `${maxBy.tpt}Tpt`);
    if (maxBy.tbn) compact.push(maxBy.tbn === 1 ? "Tbn" : `${maxBy.tbn}Tbn`);
    if (maxBy.tba) compact.push(maxBy.tba === 1 ? "Tba" : `${maxBy.tba}Tba`);
    if (compact.length) parts.push(compact.join("."));
  }
  if (maxBy.timp) {
    parts.push(maxBy.perc ? `Timp.+${maxBy.perc}` : "Timp");
  } else if (maxBy.perc) {
    parts.push(maxBy.perc === 1 ? "Perc" : `Perc.x${maxBy.perc}`);
  }
  if (maxBy.hp === 1) parts.push("Hp");
  else if (maxBy.hp > 1) parts.push(`${maxBy.hp}Hp`);
  if (maxBy.key) parts.push("Key");
  if (maxBy.str) parts.push("Str");
  return parts.join(" - ");
}

/** Recolecta File Name/Description + notes de ===Parts=== / ===Scores and Parts===. */
export function extractPartsEvidenceFromWikitext(wikitext) {
  const text = String(wikitext || "");
  const fileNames = [];
  const descriptions = [];
  const noteChunks = [];
  const sections = text.split(/\n(?===)/);
  for (const section of sections) {
    const title = (section.split("\n", 1)[0] || "").replace(/=+/g, "").trim();
    if (
      !/^Parts$/i.test(title) &&
      !/^Scores and Parts$/i.test(title)
    ) {
      continue;
    }
    const blocks = [
      ...section.matchAll(/\{\{#fte:imslpfile([\s\S]*?)\n\}\}/g),
    ].map((m) => m[1]);
    for (const block of blocks) {
      const fields = {};
      for (const m of block.matchAll(/\|([^=|\n]+)=([^\n]*)/g)) {
        fields[m[1].trim()] = m[2].trim();
      }
      for (let i = 1; i <= 80; i++) {
        const n = fields[`File Name ${i}`];
        if (n) fileNames.push(n);
        const d = fields[`File Description ${i}`];
        if (d) descriptions.push(stripWiki(d));
      }
      const notes = stripWiki(fields["Misc. Notes"] || "");
      if (notes) noteChunks.push(notes);
    }
  }
  return {
    fileNames: [...new Set(fileNames)],
    descriptions: [...new Set(descriptions)],
    notes: noteChunks.join(" | ").slice(0, 2000),
  };
}

export function resolveInstrumentacionWithParts(instrRaw, wikitext, editions) {
  const fromRaw = resolveInstrumentacion(instrRaw);
  const evidence = extractPartsEvidenceFromWikitext(wikitext);
  if (Array.isArray(editions)) {
    for (const ed of editions) {
      for (const f of ed?.partsFiles || []) evidence.fileNames.push(f);
      for (const f of ed?.fileNames || []) evidence.fileNames.push(f);
      if (ed?.notes) {
        evidence.notes = evidence.notes
          ? `${evidence.notes} | ${ed.notes}`
          : String(ed.notes);
      }
    }
  }
  evidence.fileNames = [...new Set(evidence.fileNames)];
  const fromParts = instrumentacionFromPartsEvidence(evidence);
  // Preferir partes si aportan familias concretas; si no, prosa/InstrDetail.
  if (fromParts) {
    const partsHasCounts = /\d/.test(fromParts) || /Str|Orch|Band|Key|Hn|Tpt/.test(fromParts);
    const rawIsGeneric = !fromRaw || /^(Orch|Band|Str|Key)$/i.test(fromRaw);
    if (rawIsGeneric || (partsHasCounts && fromParts.length >= fromRaw.length)) {
      return fromParts;
    }
  }
  return fromRaw || fromParts || "";
}

export function copyrightFromCategories(categories) {
  const cats = (categories || []).map((c) =>
    String(c?.["*"] || c || "").replace(/^Category:/, ""),
  );
  const hit = cats.find((c) => /WorkNonPD/i.test(c));
  if (hit) {
    if (/USandEU/i.test(hit)) return "NON-PD US+EU";
    if (/USandCA/i.test(hit)) return "NON-PD US+CA";
    if (/\bUS\b/i.test(hit)) return "NON-PD US";
    if (/\bEU\b/i.test(hit)) return "NON-PD EU";
    if (/Canada/i.test(hit)) return "NON-PD CA";
    return "NON-PD";
  }
  if (cats.some((c) => /^WorkPD/i.test(c) || /Public_Domain/i.test(c))) {
    return "PD";
  }
  return null;
}

function parseFileBlock(block) {
  const fields = {};
  for (const m of block.matchAll(/\|([^=|\n]+)=([^\n]*)/g)) {
    fields[m[1].trim()] = m[2].trim();
  }
  const fileNames = [];
  for (let i = 1; i <= 40; i++) {
    const n = fields[`File Name ${i}`];
    if (n) fileNames.push(n);
  }
  const descs = [];
  for (let i = 1; i <= 40; i++) {
    const d = fields[`File Description ${i}`];
    if (d) descs.push(stripWiki(d));
  }
  const editor = stripWiki(fields.Editor || "");
  const publisher = stripWiki(fields["Publisher Information"] || "");
  const copyright = stripWiki(fields.Copyright || "");
  const notes = stripWiki(fields["Misc. Notes"] || "");
  const label =
    editor ||
    publisher.split(",")[0] ||
    (notes.includes("OrchPartsProj") ? "Orchestra Parts Project" : "") ||
    fileNames[0] ||
    "Edición";
  const isScore =
    descs.some((d) => /complete score|full score|conductor'?s?\s*score|partitura\s*completa|score/i.test(d)) ||
    fileNames.some((n) => /score/i.test(n));
  const isParts =
    descs.some((d) => /parts?/i.test(d)) ||
    fileNames.some((n) => /flute|violin|horn|part/i.test(n)) ||
    (!isScore && fileNames.length >= 3);
  const scoreFiles = [];
  for (let i = 1; i <= 40; i++) {
    const n = fields[`File Name ${i}`];
    if (!n) continue;
    const d = fields[`File Description ${i}`] || "";
    if (
      /score|partitura/i.test(n) ||
      /complete score|full score|conductor'?s?\s*score|partitura\s*completa/i.test(d)
    ) {
      scoreFiles.push(n);
    }
  }
  return {
    label: label.slice(0, 120),
    editor,
    publisher: publisher.slice(0, 160),
    copyright,
    notes: notes.slice(0, 200),
    fileNames: fileNames.slice(0, 40),
    hasScore: Boolean(isScore),
    hasParts: Boolean(isParts),
    scoreFiles: scoreFiles.slice(0, 8),
    // Guardar más partes: sirven para deducir orgánico OFRN.
    partsFiles: fileNames.filter((n) => !scoreFiles.includes(n)).slice(0, 40),
  };
}

export function extractEditions(wikitext, limit = 3) {
  const text = String(wikitext || "");
  const sections = text.split(/\n(?===)/);
  const scores = [];
  const parts = [];
  const packaged = [];
  for (const section of sections) {
    const title = (section.split("\n", 1)[0] || "").replace(/=+/g, "").trim();
    if (/Arrangements|Transcriptions|For Piano|Vocal|Chorus|MIDI|Braille/i.test(title)) {
      continue;
    }
    const isFull = /^Full Scores$/i.test(title);
    const isParts = /^Parts$/i.test(title);
    const isPackaged = /^Scores and Parts$/i.test(title);
    if (!isFull && !isParts && !isPackaged) continue;
    const blocks = [...section.matchAll(/\{\{#fte:imslpfile([\s\S]*?)\n\}\}/g)].map(
      (m) => parseFileBlock(m[1]),
    );
    if (isFull) scores.push(...blocks);
    if (isParts) parts.push(...blocks);
    if (isPackaged) packaged.push(...blocks);
  }

  // Scores huérfanos bajo | *****FILES***** = sin ===Full Scores=== (antes de Parts)
  if (scores.length === 0) {
    const beforeParts = text
      .split(/\n===+\s*Arrangements/i)[0]
      .split(/\n===Parts===/i)[0];
    const filesIdx = beforeParts.search(/\|\s*\*{5}FILES\*{5}\s*=/i);
    const region = filesIdx >= 0 ? beforeParts.slice(filesIdx) : "";
    if (region) {
      const orphanBlocks = [
        ...region.matchAll(/\{\{#fte:imslpfile([\s\S]*?)\n\}\}/g),
      ].map((m) => parseFileBlock(m[1]));
      for (const b of orphanBlocks) {
        if (b.hasScore || (b.scoreFiles && b.scoreFiles.length)) scores.push(b);
      }
    }
  }

  const scored = [];
  // Empaquetados (WW5 / cámara): un PDF o pocos archivos con score+parts
  for (const p of packaged) {
    let rank = 8;
    if (/public domain/i.test(p.copyright)) rank += 3;
    if (p.hasScore && p.hasParts) rank += 2;
    else if (p.hasParts || p.hasScore) rank += 1;
    scored.push({
      rank,
      edition: {
        label: `${p.label} (score+parts)`,
        hasScore: true,
        hasParts: true,
        scoreFiles: p.scoreFiles.length ? p.scoreFiles : p.fileNames.slice(0, 2),
        partsFiles: p.partsFiles.length
          ? p.partsFiles
          : p.fileNames.filter((n) => !/score/i.test(n)).slice(0, 8),
        copyright: p.copyright || null,
        notes: p.notes,
      },
    });
  }
  const usedParts = new Set();
  for (const score of scores) {
    let best = null;
    let bestScore = -1;
    parts.forEach((p, idx) => {
      if (usedParts.has(idx)) return;
      let s = 0;
      if (score.editor && p.editor && fold(score.editor) === fold(p.editor)) s += 5;
      if (
        score.publisher &&
        p.publisher &&
        fold(score.publisher).slice(0, 24) === fold(p.publisher).slice(0, 24)
      ) {
        s += 3;
      }
      if (/kalmus|orchparts|public domain/i.test(`${p.publisher} ${p.notes} ${p.copyright}`))
        s += 1;
      if (s > bestScore) {
        bestScore = s;
        best = { p, idx };
      }
    });
    if (best && bestScore >= 3) usedParts.add(best.idx);
    const paired = best && bestScore >= 3 ? best.p : null;
    let rank = 0;
    if (paired) rank += 10;
    if (/public domain/i.test(score.copyright)) rank += 3;
    if (/orchparts|kalmus|breitkopf|universal/i.test(`${score.notes} ${score.publisher}`))
      rank += 2;
    if (score.hasScore) rank += 1;
    scored.push({
      rank,
      edition: {
        label: paired
          ? `${score.label} + partes`
          : score.label,
        hasScore: true,
        hasParts: Boolean(paired?.hasParts || paired),
        scoreFiles: score.scoreFiles.length ? score.scoreFiles : score.fileNames.slice(0, 2),
        partsFiles: paired ? paired.partsFiles || paired.fileNames.slice(0, 8) : [],
        copyright: score.copyright || paired?.copyright || null,
        notes: [score.notes, paired?.notes].filter(Boolean).join(" · ").slice(0, 240),
      },
    });
  }
  // Parts-only sets (no matched score)
  parts.forEach((p, idx) => {
    if (usedParts.has(idx)) return;
    scored.push({
      rank: 4 + (/public domain/i.test(p.copyright) ? 2 : 0),
      edition: {
        label: `${p.label} (partes)`,
        hasScore: false,
        hasParts: true,
        scoreFiles: [],
        partsFiles: p.partsFiles.length ? p.partsFiles : p.fileNames.slice(0, 8),
        copyright: p.copyright || null,
        notes: p.notes,
      },
    });
  });

  scored.sort((a, b) => b.rank - a.rank);
  return scored.slice(0, limit).map((x) => x.edition);
}

function fold(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function formatTituloProgramaHtml(head, key, catalog, movements) {
  let line = head;
  if (key) line += ` en ${key}`;
  if (catalog) line += `, ${catalog}`;
  const movHtml = (movements || [])
    .slice(0, 24)
    .map((m, i) => `<div>&nbsp; ${toRoman(i + 1)}. ${escapeHtml(m)}</div>`)
    .join("");
  return `<p>${escapeHtml(line)}</p>${movHtml}`;
}

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function enrichFromWikitext(wikitext, categories, row) {
  const instrRaw =
    fieldBlock(wikitext, "InstrDetail") ||
    fieldValue(wikitext, "Instrumentation") ||
    "";
  const durationRaw = fieldValue(wikitext, "Average Duration");
  const duration_seconds = parseImslpDurationToSeconds(durationRaw);
  const key_raw = formatImslpKey(fieldValue(wikitext, "Key"));
  const work_number = formatImslpCatalog(
    fieldValue(wikitext, "Opus/Catalogue Number"),
  );
  const movements = parseMovementsFromWikitext(wikitext);
  const head = programHead(row.work_title);
  const titulo_programa = formatTituloProgramaHtml(
    head || row.work_title,
    key_raw,
    work_number,
    movements,
  );
  // Solo reemplazar work_title cuando el head ES es concreto (Nro./Concierto para/…);
  // colecciones genéricas ("6 Symphonies" → "Sinfonía") se dejan en alt.
  const solidSpanish =
    head &&
    (/Nro\.|Concierto para|Obertura |^España$/i.test(head) ||
      fold(head) === fold(row.work_title));
  const work_title = solidSpanish ? head : row.work_title;
  const work_title_alt = solidSpanish
    ? fold(head) !== fold(row.work_title)
      ? row.work_title
      : row.work_title_alt || null
    : head && fold(head) !== fold(row.work_title)
      ? head
      : row.work_title_alt || null;

  const has_full_score =
    /===Full Scores===/i.test(wikitext) ||
    /===Scores and Parts===/i.test(wikitext) ||
    /\|File Description\s*\d+\s*=\s*Complete Score\b/i.test(wikitext) ||
    /\|File Description\s*\d+\s*=\s*Full Score\b/i.test(wikitext) ||
    /\|File Description\s*\d+\s*=\s*Partitura Completa\b/i.test(wikitext) ||
    (/===Scores===/i.test(wikitext) &&
      !/===Scores and Parts===/i.test(wikitext));
  const has_parts =
    /===Parts===/i.test(wikitext) ||
    /===Scores and Parts===/i.test(wikitext) ||
    row.has_parts !== false;
  const editions = extractEditions(wikitext, 3);
  const instrumentacion =
    resolveInstrumentacionWithParts(instrRaw, wikitext, editions) || null;
  const copyright_status =
    copyrightFromCategories(categories) ||
    (editions.some((e) => /public domain/i.test(e.copyright || ""))
      ? "PD"
      : null);

  return {
    instrumentation_raw: stripWiki(instrRaw).slice(0, 2000) || null,
    instrumentacion,
    duration_seconds,
    key_raw,
    work_number,
    titulo_programa,
    work_title,
    work_title_alt: work_title_alt || null,
    has_full_score,
    has_parts,
    editions,
    copyright_status,
  };
}
