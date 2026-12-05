/**
 * Pasada E — link directo al PDF del Full Score.
 * Preferir editions[].scoreFiles (offline, ágil); wikitext solo como fallback.
 */

import { normalizeHttpsUrl } from "./imslpPassD.mjs";

const PDF_EXT = /\.pdf$/i;

/**
 * Candidato de score desde editions ya enrichadas (Pass B/C).
 * @returns {{ fileName: string, label: string, editionIndex: number } | null}
 */
export function pickScoreCandidateFromEditions(editions) {
  const list = Array.isArray(editions) ? editions : [];
  for (let i = 0; i < list.length; i++) {
    const ed = list[i] || {};
    const files = Array.isArray(ed.scoreFiles) ? ed.scoreFiles : [];
    const hit = files.find((f) => PDF_EXT.test(String(f || "")));
    if (hit) {
      return {
        fileName: String(hit).trim(),
        label: ed.label || String(hit).trim(),
        editionIndex: i,
      };
    }
  }
  // Empaquetados score+parts a veces dejan el PDF solo en partsFiles
  for (let i = 0; i < list.length; i++) {
    const ed = list[i] || {};
    if (!ed.hasScore) continue;
    const parts = Array.isArray(ed.partsFiles) ? ed.partsFiles : [];
    const hit = parts.find((f) => PDF_EXT.test(String(f || "")) && /score/i.test(f));
    if (hit) {
      return {
        fileName: String(hit).trim(),
        label: ed.label || String(hit).trim(),
        editionIndex: i,
      };
    }
  }
  return null;
}

/**
 * Extrae File Names de ===Full Scores=== / ===Scores and Parts===
 * (fallback cuando editions no traen scoreFiles).
 */
export function extractScoreFileNamesFromWikitext(wikitext) {
  const wt = String(wikitext || "");
  const sectionRe =
    /===+\s*((?:Full Scores|Scores and Parts)[^=]*?)\s*===+([\s\S]*?)(?=\n===|\n\| \*{5}WORK INFO|$)/gi;
  const names = [];
  let m;
  while ((m = sectionRe.exec(wt))) {
    const title = m[1] || "";
    const body = m[2] || "";
    if (/Arrangements|Transcriptions|For Piano|Vocal|MIDI/i.test(title)) continue;
    for (const fm of body.matchAll(/\|File Name\s*\d+\s*=\s*([^\n]+)/gi)) {
      const name = String(fm[1] || "").trim();
      if (PDF_EXT.test(name)) names.push(name);
    }
    for (const dm of body.matchAll(
      /\|File Description\s*(\d+)\s*=\s*([^\n]+)/gi,
    )) {
      // Prefer Complete/Full Score: reorder later via descriptions map
      void dm;
    }
  }
  // Prefer filenames / descriptions that look like complete score
  const preferred = names.filter((n) => /score|partitura/i.test(n));
  return preferred.length ? preferred : names;
}

/**
 * @param {{ fileName: string, label?: string } | null} candidate
 * @param {Map<string, { url: string, mime?: string|null }>} resolvedFiles
 */
export function buildPassEFromResolved(candidate, resolvedFiles) {
  if (!candidate?.fileName) {
    return { score_url: null, score_file_name: null, found: false };
  }
  const key = candidate.fileName;
  const hit =
    resolvedFiles.get(key) ||
    resolvedFiles.get(key.replace(/_/g, " ")) ||
    resolvedFiles.get(key.replace(/ /g, "_"));
  const url = normalizeHttpsUrl(hit?.url);
  if (!url) return { score_url: null, score_file_name: key, found: false };
  return {
    score_url: url,
    score_file_name: key,
    found: true,
    label: candidate.label || key,
  };
}

/**
 * Anexa scoreUrl a la edición elegida (sin mutar otras).
 */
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
