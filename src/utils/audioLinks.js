/**
 * Links de audio/video de una obra (`obras.link_youtube`, columna `text`).
 *
 * Formato de almacenamiento: UNO O VARIOS links separados por salto de línea ("\n").
 * Al leer también se aceptan espacios, comas y punto y coma como separadores.
 * Un único link se guarda y se comporta exactamente igual que antes.
 *
 * Tipos: 'youtube' | 'youtube_playlist' | 'soundcloud' | 'spotify' | 'otro'.
 */

export const AUDIO_LINK_SEPARATOR = "\n";

const KNOWN_HOST_RE =
  /^(?:www\.|m\.|music\.)?(?:youtu\.be|youtube\.com|youtube-nocookie\.com|soundcloud\.com|on\.soundcloud\.com|open\.spotify\.com|spotify\.link)\b/i;

const YT_VIDEO_RE =
  /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?v=|watch\?.+&v=))([^#&?/\s]{11})/;
const YT_LIST_RE = /[?&]list=([\w-]+)/;
const SPOTIFY_RE =
  /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/;

/** Normaliza un token a URL absoluta (https por defecto) o null si no parece un link. */
function normalizeUrl(token) {
  let t = String(token || "")
    .trim()
    .replace(/^[<(\[“"']+/, "")
    .replace(/[>)\]”"'.,;]+$/, "");
  if (!t) return null;
  if (/^https?:\/\//i.test(t)) {
    /* ok */
  } else if (/^\/\//.test(t)) {
    t = `https:${t}`;
  } else if (KNOWN_HOST_RE.test(t)) {
    t = `https://${t}`;
  } else {
    return null;
  }
  try {
    const u = new URL(t);
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Clasifica una URL ya normalizada. */
export function classifyAudioLink(url) {
  const yt = url.match(YT_VIDEO_RE);
  if (yt) {
    const list = url.match(YT_LIST_RE);
    return {
      url,
      tipo: "youtube",
      id: yt[1],
      listId: list ? list[1] : undefined,
      embedUrl: `https://www.youtube.com/embed/${yt[1]}`,
    };
  }
  if (/(?:youtube(?:-nocookie)?\.com)\//i.test(url)) {
    const list = url.match(YT_LIST_RE);
    if (list) {
      return {
        url,
        tipo: "youtube_playlist",
        id: list[1],
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${list[1]}`,
      };
    }
  }
  if (/(?:^|\/\/)(?:[\w-]+\.)?soundcloud\.com\//i.test(url)) {
    return {
      url,
      tipo: "soundcloud",
      embedUrl: /\/\/on\.soundcloud\.com\//i.test(url)
        ? null
        : `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}`,
    };
  }
  const sp = url.match(SPOTIFY_RE);
  if (sp) {
    return {
      url,
      tipo: "spotify",
      id: sp[2],
      embedUrl: `https://open.spotify.com/embed/${sp[1]}/${sp[2]}`,
    };
  }
  if (/spotify\.link\//i.test(url)) return { url, tipo: "spotify", embedUrl: null };
  return { url, tipo: "otro", embedUrl: null };
}

/**
 * Parsea el texto de `link_youtube` en una lista de links únicos y en orden.
 * Ignora tokens que no son URLs. Cada ítem: {url, tipo, id?, listId?, embedUrl, label, index}.
 * `label` es "Link n" (n = posición, 1-based).
 */
export function parseAudioLinks(text) {
  if (text == null) return [];
  const tokens = String(text).split(/[\s,;]+/);
  const seen = new Set();
  const out = [];
  for (const token of tokens) {
    const url = normalizeUrl(token);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(classifyAudioLink(url));
  }
  return out.map((l, i) => ({ ...l, index: i, label: `Link ${i + 1}` }));
}

/** Etiqueta corta para un menú: "Link 2 · YouTube". */
export function audioLinkTypeLabel(link) {
  switch (link?.tipo) {
    case "youtube":
      return "YouTube";
    case "youtube_playlist":
      return "YouTube (lista)";
    case "soundcloud":
      return "SoundCloud";
    case "spotify":
      return "Spotify";
    default:
      return "Enlace";
  }
}

export function hasAudioLinks(text) {
  return parseAudioLinks(text).length > 0;
}

/** URL del primer link (o null). */
export function getFirstAudioLinkUrl(text) {
  return parseAudioLinks(text)[0]?.url || null;
}

/** Primer ID de video de YouTube (misma semántica que el helper histórico). */
export function getYoutubeVideoId(text) {
  if (!text || typeof text !== "string") return null;
  return parseAudioLinks(text).find((l) => l.tipo === "youtube")?.id || null;
}

/** Links de YouTube con video (reproducibles en el player del repertorio). */
export function getYoutubeVideoLinks(text) {
  const seen = new Set();
  return parseAudioLinks(text).filter((l) => {
    if (l.tipo !== "youtube" || seen.has(l.id)) return false;
    seen.add(l.id);
    return true;
  });
}

/** Links que el player no reproduce (SoundCloud, Spotify, listas, otros): solo se abren. */
export function getExternalAudioLinks(text) {
  return parseAudioLinks(text).filter((l) => l.tipo !== "youtube");
}

/** Serializa links al formato de almacenamiento (uno por línea). */
export function joinAudioLinks(urls) {
  const list = Array.isArray(urls) ? urls : [];
  const seen = new Set();
  const out = [];
  for (const u of list) {
    const n = normalizeUrl(typeof u === "string" ? u : u?.url);
    if (!n || seen.has(n)) continue;
    seen.add(n);
    out.push(n);
  }
  return out.join(AUDIO_LINK_SEPARATOR);
}

/** Agrega un link al texto existente (sin duplicar). Si el texto estaba vacío, queda solo ese link. */
export function appendAudioLink(text, url) {
  const current = String(text || "").trim();
  const n = normalizeUrl(url);
  if (!n) return current;
  if (!current) return n;
  const existing = parseAudioLinks(current).map((l) => l.url);
  if (existing.includes(n)) return current;
  return `${current}${AUDIO_LINK_SEPARATOR}${n}`;
}
