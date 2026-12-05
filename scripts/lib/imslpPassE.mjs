/**
 * Pasada E — links directos a PDF(s) del Full Score.
 * Preferir editions[].scoreFiles (offline); wikitext para Complete Score
 * fuera de ===Full Scores===. Varias ediciones → varios ítems en score_refs.
 */

import { normalizeHttpsUrl } from "./imslpPassD.mjs";

const PDF_EXT = /\.pdf$/i;

/** Descripciones IMSLP de partitura completa (EN/ES). */
export const SCORE_DESC_RE =
  /^(complete\s+score|full\s+score|conductor'?s?\s*score|partitura\s*completa)\b/i;

/**
 * @typedef {{ fileName: string, label: string, editionIndex: number|null }} ScoreCandidate
 * @typedef {{ url: string, fileName: string, label: string, editionIndex?: number|null }} ScoreRef
 */

/**
 * Todos los candidatos de score desde editions (varias ediciones / varios PDFs).
 * @returns {ScoreCandidate[]}
 */
export function collectScoreCandidatesFromEditions(editions) {
  const list = Array.isArray(editions) ? editions : [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < list.length; i++) {
    const ed = list[i] || {};
    const labelBase = String(ed.label || "").trim() || `Edición ${i + 1}`;
    const files = [];
    for (const f of Array.isArray(ed.scoreFiles) ? ed.scoreFiles : []) {
      if (PDF_EXT.test(String(f || ""))) files.push(String(f).trim());
    }
    if (!files.length && ed.hasScore) {
      for (const f of Array.isArray(ed.partsFiles) ? ed.partsFiles : []) {
        if (PDF_EXT.test(String(f || "")) && /score/i.test(f)) {
          files.push(String(f).trim());
        }
      }
      for (const f of Array.isArray(ed.fileNames) ? ed.fileNames : []) {
        if (PDF_EXT.test(String(f || ""))) files.push(String(f).trim());
      }
    }
    for (const fileName of files) {
      if (!fileName || seen.has(fileName)) continue;
      seen.add(fileName);
      out.push({
        fileName,
        label: labelBase,
        editionIndex: i,
      });
    }
  }
  return out;
}

/**
 * Primer candidato (compat / score_url preferido).
 * @returns {ScoreCandidate | null}
 */
export function pickScoreCandidateFromEditions(editions) {
  return collectScoreCandidatesFromEditions(editions)[0] || null;
}

/**
 * Empareja File Description N = Complete Score → File Name N.
 * @returns {{ fileName: string, label: string }[]}
 */
export function extractScoreEntriesByDescription(region) {
  const text = String(region || "");
  const entries = [];
  const seen = new Set();
  for (const m of text.matchAll(/\|File Description\s*(\d+)\s*=\s*([^\n]+)/gi)) {
    const idx = m[1];
    const desc = String(m[2] || "").trim();
    if (!SCORE_DESC_RE.test(desc)) continue;
    // Cada bloque imslpfile suele usar File Name 1: tomar el File Name N
    // inmediatamente anterior a esta Description (no el primero del buffer).
    const before = text.slice(Math.max(0, m.index - 8000), m.index);
    const nameHits = [
      ...before.matchAll(
        new RegExp(`\\|File Name\\s*${idx}\\s*=\\s*([^\\n]+)`, "gi"),
      ),
    ];
    const nm = nameHits[nameHits.length - 1];
    const name = String(nm?.[1] || "").trim();
    if (!name || !PDF_EXT.test(name) || seen.has(name)) continue;
    seen.add(name);
    // Distinguir varias "Complete Score" con el fileName corto
    const short = name.replace(/^PMLP\d+-/i, "").slice(0, 48);
    const label =
      descHitsLabel(desc, short, entries.length);
    entries.push({ fileName: name, label });
  }
  return entries;
}

function descHitsLabel(desc, shortName, index) {
  const base = String(desc || "Complete Score").trim() || "Complete Score";
  if (!shortName) return `${base} ${index + 1}`;
  return `${base} · ${shortName}`;
}

function scoreSearchRegions(wikitext) {
  const wt = String(wikitext || "");
  const cutArr = wt.split(/\n===+\s*Arrangements/i)[0];
  const beforeParts = cutArr.split(/\n===Parts===/i)[0];
  const regions = [];

  const sectionRe =
    /===+\s*((?:Full Scores|Scores and Parts)[^=]*?)\s*===+([\s\S]*?)(?=\n===|\n\| \*{5}WORK INFO|$)/gi;
  let m;
  while ((m = sectionRe.exec(cutArr))) {
    const title = m[1] || "";
    if (/Arrangements|Transcriptions|For Piano|Vocal|MIDI/i.test(title)) continue;
    regions.push(m[2] || "");
  }

  const filesMatch = beforeParts.match(
    /\|\s*\*{5}FILES\*{5}\s*=([\s\S]*)$/i,
  );
  if (filesMatch) regions.push(filesMatch[1]);

  regions.push(beforeParts);
  return regions;
}

/**
 * Candidatos Complete Score desde wikitext (todas las ediciones / uploads).
 * @returns {ScoreCandidate[]}
 */
export function extractScoreCandidatesFromWikitext(wikitext) {
  const out = [];
  const seen = new Set();

  for (const region of scoreSearchRegions(wikitext)) {
    const entries = extractScoreEntriesByDescription(region);
    for (const e of entries) {
      if (seen.has(e.fileName)) continue;
      seen.add(e.fileName);
      out.push({
        fileName: e.fileName,
        label: e.label || e.fileName,
        editionIndex: null,
      });
    }
    if (out.length) break;
  }

  if (out.length) return out;

  for (const region of scoreSearchRegions(wikitext)) {
    for (const fm of region.matchAll(/\|File Name\s*\d+\s*=\s*([^\n]+)/gi)) {
      const name = String(fm[1] || "").trim();
      if (!PDF_EXT.test(name) || seen.has(name)) continue;
      if (!/score|partitura/i.test(name)) continue;
      seen.add(name);
      out.push({
        fileName: name,
        label: name,
        editionIndex: null,
      });
    }
    if (out.length) break;
  }
  return out;
}

/** @returns {string[]} */
export function extractScoreFileNamesFromWikitext(wikitext) {
  return extractScoreCandidatesFromWikitext(wikitext).map((c) => c.fileName);
}

/** True si el wikitext evidencia partitura completa. */
export function wikitextHasFullScoreSignal(wikitext) {
  const wt = String(wikitext || "");
  if (/===Full Scores===/i.test(wt) || /===Scores and Parts===/i.test(wt)) {
    return true;
  }
  return extractScoreCandidatesFromWikitext(wt).length > 0;
}

/**
 * Fusiona candidatos editions + wikitext (sin duplicar File Name).
 * @param {ScoreCandidate[]} fromEditions
 * @param {ScoreCandidate[]} fromWikitext
 * @returns {ScoreCandidate[]}
 */
export function mergeScoreCandidates(fromEditions, fromWikitext) {
  const out = [];
  const seen = new Set();
  for (const c of [...(fromEditions || []), ...(fromWikitext || [])]) {
    const name = String(c?.fileName || "").trim();
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push({
      fileName: name,
      label: String(c.label || name).trim() || name,
      editionIndex:
        c.editionIndex == null || Number.isNaN(Number(c.editionIndex))
          ? null
          : Number(c.editionIndex),
    });
  }
  return out;
}

/**
 * @param {ScoreCandidate[]} candidates
 * @param {Map<string, { url: string, mime?: string|null }>} resolvedFiles
 * @returns {{ score_refs: ScoreRef[], score_url: string|null, score_file_name: string|null, found: boolean }}
 */
export function buildPassEScoreRefs(candidates, resolvedFiles) {
  const refs = [];
  const seenUrl = new Set();
  for (const c of candidates || []) {
    if (!c?.fileName) continue;
    const key = c.fileName;
    const hit =
      resolvedFiles.get(key) ||
      resolvedFiles.get(key.replace(/_/g, " ")) ||
      resolvedFiles.get(key.replace(/ /g, "_"));
    const url = normalizeHttpsUrl(hit?.url);
    if (!url || seenUrl.has(url)) continue;
    seenUrl.add(url);
    refs.push({
      url,
      fileName: key,
      label: c.label || key,
      editionIndex: c.editionIndex,
    });
  }
  const first = refs[0] || null;
  return {
    score_refs: refs,
    score_url: first?.url || null,
    score_file_name: first?.fileName || null,
    found: refs.length > 0,
  };
}

/**
 * Compat: un solo candidato → misma forma que buildPassEFromResolved.
 */
export function buildPassEFromResolved(candidate, resolvedFiles) {
  const built = buildPassEScoreRefs(
    candidate ? [candidate] : [],
    resolvedFiles,
  );
  return {
    score_url: built.score_url,
    score_file_name: built.score_file_name,
    found: built.found,
    label: candidate?.label || built.score_file_name,
    score_refs: built.score_refs,
  };
}

/**
 * Anexa scoreUrl a las ediciones que tengan match en score_refs.
 */
export function editionsWithScoreRefs(editions, scoreRefs) {
  const list = Array.isArray(editions) ? editions : [];
  const refs = Array.isArray(scoreRefs) ? scoreRefs : [];
  if (!list.length) return list;
  return list.map((ed, i) => {
    const hit =
      refs.find((r) => r.editionIndex === i) ||
      refs.find(
        (r) =>
          r.fileName &&
          (Array.isArray(ed.scoreFiles)
            ? ed.scoreFiles.includes(r.fileName)
            : false),
      );
    if (!hit) return ed;
    return {
      ...ed,
      scoreUrl: hit.url || null,
      scoreFileName: hit.fileName || null,
    };
  });
}

/** @deprecated usar editionsWithScoreRefs */
export function editionsWithScoreUrl(editions, editionIndex, scoreUrl, fileName) {
  if (!Array.isArray(editions) || editionIndex == null || editionIndex < 0) {
    return editions || [];
  }
  return editions.map((ed, i) => {
    if (i !== editionIndex) return ed;
    return {
      ...ed,
      scoreUrl: scoreUrl || null,
      scoreFileName: fileName || null,
    };
  });
}

/**
 * Añade o quita el tag "Sin Score" en suggested_tag_ids.
 */
export function applySinScoreTag(tagIds, sinScoreId, hasScoreUrl) {
  if (sinScoreId == null) return Array.isArray(tagIds) ? [...tagIds] : [];
  const id = String(sinScoreId);
  const next = new Set((tagIds || []).map(String).filter(Boolean));
  if (hasScoreUrl) next.delete(id);
  else next.add(id);
  return [...next];
}
