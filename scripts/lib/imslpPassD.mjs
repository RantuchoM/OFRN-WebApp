/**
 * Pasada D — extrae audios de referencia desde wikitext IMSLP.
 * Preferir {{#fte:imslpaudio}}; YouTube solo como fallback / complemento.
 */

const AUDIO_EXT = /\.(mp3|ogg|oga|flac|wav|m4a)(?:\?|$)/i;

/** Bloques {{#fte:imslpaudio … }} (puede haber varios). */
export function extractImslpAudioBlocks(wikitext) {
  const wt = String(wikitext || "");
  const blocks = [];
  const re = /\{\{#fte:imslpaudio([\s\S]*?)\n\}\}/gi;
  let m;
  while ((m = re.exec(wt))) {
    blocks.push(m[1] || "");
  }
  // Variante sin salto final antes de }}
  if (!blocks.length) {
    const re2 = /\{\{#fte:imslpaudio([\s\S]*?)\}\}/gi;
    while ((m = re2.exec(wt))) blocks.push(m[1] || "");
  }
  return blocks;
}

/**
 * @returns {{ fileName: string, label: string }[]}
 */
export function parseImslpAudioFileEntries(blockBody) {
  const body = String(blockBody || "");
  const byIndex = new Map();

  const nameRe = /\|File Name\s*(\d+)\s*=\s*([^\|\n\}]+)/gi;
  let m;
  while ((m = nameRe.exec(body))) {
    const idx = m[1];
    const fileName = String(m[2] || "").trim();
    if (!fileName || !AUDIO_EXT.test(fileName)) continue;
    if (!byIndex.has(idx)) byIndex.set(idx, { fileName, label: "" });
    else byIndex.get(idx).fileName = fileName;
  }

  const descRe = /\|File Description\s*(\d+)\s*=\s*([^\|\n\}]+)/gi;
  while ((m = descRe.exec(body))) {
    const idx = m[1];
    const label = String(m[2] || "").trim();
    if (!byIndex.has(idx)) continue;
    byIndex.get(idx).label = label;
  }

  return [...byIndex.entries()]
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([, v]) => v);
}

export function normalizeHttpsUrl(url) {
  if (!url) return null;
  let u = String(url).trim();
  if (u.startsWith("//")) u = `https:${u}`;
  if (u.startsWith("http://")) u = `https://${u.slice(7)}`;
  try {
    const parsed = new URL(u);
    if (!/^https?:$/i.test(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/** YouTube watch/youtu.be/playlist — solo hosts conocidos. */
export function extractYoutubeUrls(wikitext, { limit = 3 } = {}) {
  const wt = String(wikitext || "");
  const found = [];
  const seen = new Set();
  const re =
    /https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?[^\s\|\]"']+|playlist\?[^\s\|\]"']+|embed\/[A-Za-z0-9_-]+)|youtu\.be\/[A-Za-z0-9_-]+[^\s\|\]"']*)/gi;
  let m;
  while ((m = re.exec(wt))) {
    let raw = m[0].replace(/[),.;]+$/, "");
    const url = normalizeHttpsUrl(raw);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    found.push(url);
    if (found.length >= limit) break;
  }
  return found;
}

/**
 * Resuelve File:Name → URL pública vía API MediaWiki imageinfo.
 * @param {(params: Record<string,string>) => Promise<any>} imslpApi
 */
export async function resolveImslpFileUrls(fileNames, imslpApi, { batchSize = 40 } = {}) {
  const unique = [...new Set(fileNames.map((f) => String(f || "").trim()).filter(Boolean))];
  const out = new Map();
  for (let i = 0; i < unique.length; i += batchSize) {
    const chunk = unique.slice(i, i + batchSize);
    const titles = chunk.map((f) => `File:${f.replace(/_/g, " ")}`).join("|");
    const data = await imslpApi({
      action: "query",
      titles,
      prop: "imageinfo",
      iiprop: "url|mime|size",
    });
    const pages = data?.query?.pages || {};
    for (const p of Object.values(pages)) {
      if (p.missing != null) continue;
      const ii = (p.imageinfo || [])[0];
      if (!ii?.url) continue;
      const url = normalizeHttpsUrl(ii.url);
      if (!url) continue;
      // title "File:Foo.mp3" → Foo.mp3
      const base = String(p.title || "")
        .replace(/^File:/i, "")
        .trim();
      out.set(base, { url, mime: ii.mime || null, size: ii.size || null });
      // also key by original underscore form
      out.set(base.replace(/ /g, "_"), { url, mime: ii.mime || null, size: ii.size || null });
    }
  }
  return out;
}

/**
 * @returns {{ audio_refs: object[], link_youtube: string|null, stats: object }}
 */
export function buildPassDFromParsed({
  wikitext,
  resolvedFiles,
}) {
  const audio_refs = [];
  const seenUrl = new Set();
  let imslpCount = 0;

  for (const block of extractImslpAudioBlocks(wikitext)) {
    for (const entry of parseImslpAudioFileEntries(block)) {
      const hit =
        resolvedFiles.get(entry.fileName) ||
        resolvedFiles.get(entry.fileName.replace(/_/g, " ")) ||
        resolvedFiles.get(entry.fileName.replace(/ /g, "_"));
      if (!hit?.url || seenUrl.has(hit.url)) continue;
      seenUrl.add(hit.url);
      audio_refs.push({
        url: hit.url,
        label: entry.label || entry.fileName,
        mime: hit.mime || null,
        source: "imslp",
        fileName: entry.fileName,
      });
      imslpCount += 1;
      if (audio_refs.length >= 8) break;
    }
    if (audio_refs.length >= 8) break;
  }

  const yt = extractYoutubeUrls(wikitext, { limit: 3 });
  for (const url of yt) {
    if (seenUrl.has(url)) continue;
    // Solo agregar YT a audio_refs si no hay audio IMSLP (fallback),
    // o como refs extra limitadas si ya hay IMSLP (máx 1 YT).
    if (imslpCount > 0 && audio_refs.some((a) => a.source === "youtube")) continue;
    if (imslpCount > 0) {
      // guardar como link_youtube but not flood player
      break;
    }
    seenUrl.add(url);
    audio_refs.push({
      url,
      label: "YouTube",
      mime: null,
      source: "youtube",
    });
  }

  const link_youtube = yt[0] || null;

  return {
    audio_refs,
    link_youtube,
    stats: {
      imslpFiles: imslpCount,
      youtube: yt.length,
      refs: audio_refs.length,
    },
  };
}
