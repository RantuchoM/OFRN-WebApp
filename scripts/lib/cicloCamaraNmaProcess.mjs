/**
 * Núcleo del pipeline Ciclo de Cámara NMA: catálogo, nombres canónicos,
 * clasificación de archivos, renombrado local, duraciones y datos para el seed.
 *
 * Reglas: skill `para-acomodar-particellas` (convenciones PDF/AUDIO, título HTML,
 * duración, archivado) + plan «Ciclo Cámara II NMA» (sección 2).
 */
import {
  existsSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
} from "fs";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import {
  canonicalAudioFilename,
  canonicalMp3Filename,
  safeFileName,
} from "./pdfPartsRenaming.mjs";
import { calculateInstrumentation } from "./calculateInstrumentation.mjs";
import { fold } from "./cicloCamaraNmaDrive.mjs";
import { OVERRIDES } from "./cicloCamaraNmaOverrides.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const CATALOG_PATH = join(HERE, "cicloCamaraNmaCatalog.json");

export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";
export const FFPROBE = process.env.FFPROBE || "ffprobe";

export const ORGANICOS = [
  "cuarteto_cuerdas",
  "quinteto_cuerdas",
  "metales",
  "vientos",
  "percusion",
];

/** Destino de archivado por orgánico (skill, sección «Archivar según orgánico»). Informativo en fase 1. */
export const ARCHIVO_DESTINO = {
  cuarteto_cuerdas: "CUERDAS",
  quinteto_cuerdas: "CUERDAS",
  metales: "VIENTOS\\BRONCES",
  vientos: "VIENTOS\\MADERAS",
  percusion: "PERCUSIÓN",
};

/** Constante única de la observación pública (plan: «cambiarla fácil»). */
export const OBS_PREFIX = "Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: ";
export const FUENTES = {
  AAC: "Asociación Argentina de Compositores (AAC)",
  FAC: "Foro Argentino de Compositoras (FAC)",
  UNTREF: "Universidad Nacional de Tres de Febrero (UNTREF)",
};

export function loadCatalog() {
  return JSON.parse(readFileSync(CATALOG_PATH, "utf8"));
}

/**
 * Selecciona filas. `obra` puede ser n.º ("3"), lista "1,3,5", rango "1-4" o id completo.
 */
export function selectRows(catalog, { organico = null, obra = null } = {}) {
  let rows = catalog.obras;
  if (organico) {
    if (!ORGANICOS.includes(organico))
      throw new Error(`Orgánico inválido «${organico}». Válidos: ${ORGANICOS.join(", ")}`);
    rows = rows.filter((r) => r.organico === organico);
  }
  if (obra) {
    const wanted = new Set();
    for (const tok of String(obra).split(",").map((s) => s.trim()).filter(Boolean)) {
      const range = tok.match(/^(\d+)-(\d+)$/);
      if (range) for (let n = +range[1]; n <= +range[2]; n++) wanted.add(String(n));
      else wanted.add(tok);
    }
    rows = rows.filter((r) => wanted.has(String(r.n)) || wanted.has(r.id));
    if (!rows.length) throw new Error(`Ninguna fila coincide con --obra ${obra}`);
  }
  return rows;
}

// ------------------------------------------------------------------ textos

export function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Texto de la observación pública exacta (con una o dos fuentes). */
export function observacionPublica(instituciones) {
  const names = instituciones.map((i) => {
    if (!FUENTES[i]) throw new Error(`Institución desconocida: ${i}`);
    return FUENTES[i];
  });
  return OBS_PREFIX + names.join(" y ");
}

/** «Seis poemas, op. 11» → título programa «Seis poemas, Op. 11». También n.º → Nro. */
export function normalizeProgramTitle(t) {
  return String(t || "")
    .replace(/\s+/g, " ")
    .replace(/\bn\.º\s*/gi, "Nro. ")
    .replace(/\bn°\s*/gi, "Nro. ")
    .replace(/\bop\.\s*(\d)/gi, "Op. $1")
    .trim();
}

/** Separa el catálogo para el nombre de archivo: {base, workNumber}. «Seis poemas, Op. 11» → «Seis poemas», «op.11». */
export function splitCatalogNumber(titulo) {
  const m = String(titulo).match(/^(.*?),?\s+Op\.\s*(\d+[A-Za-z]?)\s*$/);
  if (m) return { base: m[1].trim(), workNumber: `op.${m[2]}` };
  return { base: titulo, workNumber: null };
}

/** «Figueroa Mañas, A.I» (sin punto final: el punto lo pone el nombre de archivo/carpeta). */
export function composerTag(row) {
  const ini = (row.autor_nombre || "")
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/\./g, "")[0].toUpperCase() + ".")
    .join("");
  return `${row.autor_apellido}, ${ini}`.replace(/\.$/, "");
}

export function getOverride(row) {
  return OVERRIDES[row.id] || {};
}

/** Título de programa en texto plano (sin HTML), con sufijo de desambiguación si lo hay. */
export function programTitleText(row) {
  const ov = getOverride(row);
  const base = ov.titulo || normalizeProgramTitle(row.titulo);
  return ov.tituloSufijo ? `${base} ${ov.tituloSufijo}` : base;
}

/** Título HTML de programa. Movimientos solo si se documentan en overrides (no se inventan). */
export function programTitleHtml(row) {
  const ov = getOverride(row);
  let html = `<p>${escapeHtml(programTitleText(row))}</p>`;
  for (const mov of ov.movimientos || []) html += `<div>&nbsp; ${escapeHtml(mov)}</div>`;
  return html;
}

/** Nombre de carpeta en Para acomodar: `Apellido, I. - Título`. */
export function folderNameFor(row) {
  return safeFileName(`${composerTag(row)}. - ${programTitleText(row)}`);
}

/** Título corto para nombres de PDF/audio (sin Op., sin sufijo de desambiguación). */
export function fileTitleFor(row) {
  const ov = getOverride(row);
  const { base } = splitCatalogNumber(ov.titulo || normalizeProgramTitle(row.titulo));
  return base;
}
export function fileWorkNumberFor(row) {
  const ov = getOverride(row);
  return splitCatalogNumber(ov.titulo || normalizeProgramTitle(row.titulo)).workNumber;
}

// -------------------------------------------------------- clasificación

const AUDIO_EXT = /\.(mp3|wav|m4a|flac|aif|aiff|mpeg|mpga|ogg|wma)$/i;
/** Formatos que el reproductor web puede tocar (el resto se documenta en el plan, no entra en `audios`). */
const PLAYABLE_EXT = /\.(mp3|wav|m4a|flac|aif|aiff|mpeg|mpga|ogg)$/i;
const NOISE_TOKENS = new Set(
  (
    "de del la el los las y e con para por en un una al a o u " +
    "n no nro nº num op min mins minuto minutos seg segs segundo segundos m s mtos mto aprox ca " +
    "cuarteto quinteto cuerdas cuerda vientos viento maderas madera metales metal bronces bronce " +
    "percusion percusiones string strings quartet quintet wind brass pdf docx double " +
    "unificado final version v def definitivo completo completa partes parte link audio audios mov"
  ).split(" "),
);

const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[´`’']/g, "")
    .toLowerCase();

const tokens = (s) =>
  norm(s)
    .replace(/\.[a-z0-9]{2,4}$/i, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const INSTRUMENT_PATTERNS = [
  // [regex sobre token normalizado, etiqueta base]
  [/^(violin|vln|vl|violines)$/, "Violín"],
  [/^(viola|vla|violas)$/, "Viola"],
  [/^(violoncello|violoncelo|cello|violonchelo|vc|celli)$/, "Violoncello"],
  [/^(contrabajo|contrabass|cb|bass|basses)$/, "Contrabajo"],
  [/^(flauta|flute|fl)$/, "Flauta"],
  [/^(oboe|ob)$/, "Oboe"],
  [/^(clarinete|clarinet|clarinetes|cl)$/, "Clarinete"],
  [/^(fagot|bassoon|fg|fagote)$/, "Fagot"],
  [/^(corno|horn|trompa|cor|cornos)$/, "Corno"],
  [/^(trompeta|trumpet|tpt|tp|trompetas)$/, "Trompeta"],
  [/^(trombon|trombone|tbn|tb|trombones)$/, "Trombón"],
  [/^(tuba)$/, "Tuba"],
  [/^(marimba)$/, "Perc Marimba"],
  [/^(vibrafono|vibrafon|vibraphone|vibes)$/, "Perc Vibráfono"],
  [/^(xilofono|xilofon|xylophone)$/, "Perc Xilófono"],
  [/^(bombo)$/, "Perc Bombo"],
  [/^(percusion|percusiones|perc|timbal|timbales)$/, "Percusión"],
  [/^(saxo|saxofon|sax)$/, "Saxofón"],
  [/^(piano|pno)$/, "Piano"],
];
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5 };

/**
 * ¿El resto del nombre (sin título/autor/ruido) es una parte de instrumento?
 * Devuelve { label } o null.
 */
function detectPartLabel(fileName, row, prefixOnly = false) {
  // Nombre ya canónico «Percusión [n] - Título - Compositor.pdf» (dúos Perc 1 / Perc 2): «percusion» es ruido en el resto del nombre
  const canonPerc = norm(fileName).match(/^\s*perc(?:usion)?\s*([1-9])?\s*-\s/);
  if (canonPerc) return { label: canonPerc[1] ? `Percusión ${canonPerc[1]}` : "Percusión" };
  // Nombre canónico «<Instrumento> [n] - <Título> - …»: el título puede traer dígitos («Quartetto Nro. 2») que no deben
  // confundirse con la silla (ni borrar la silla real). Se analiza solo el prefijo anterior al título.
  if (!prefixOnly) {
    const ff = fold(fileName);
    for (const t of [fileTitleFor(row), getOverride(row).titulo, normalizeProgramTitle(row.titulo), row.titulo]) {
      const ft = t ? fold(String(t).replace(/<[^>]+>/g, " ")).trim() : "";
      const at = ft ? ff.indexOf(` - ${ft}`) : -1;
      if (at > 0) return detectPartLabel(fileName.slice(0, at), row, true);
    }
  }
  const stop = new Set(prefixOnly ? [] : [
    ...tokens(row.titulo),
    // título base sin el sufijo de desambiguación (« (marimba y vibráfono)» contiene nombres de instrumento reales)
    ...tokens(getOverride(row).titulo || normalizeProgramTitle(row.titulo)),
    ...tokens(row.autor),
    ...tokens(row.autor_apellido),
    ...tokens(composerTag(row)), // iniciales del nombre canónico «Instrumento - Título - Apellido, I.pdf» (idempotencia)
  ]);
  const DURATION_TOKEN = /^\d+(min|mins|mtos|mto|seg|s|m|m\d+s?)$/;
  const rest = tokens(fileName).filter(
    (t) => !stop.has(t) && !NOISE_TOKENS.has(t) && !DURATION_TOKEN.test(t),
  );
  let label = null;
  let number = null;
  let seenInstrument = false;
  for (const t of rest) {
    let isInstr = false;
    for (const [re, base] of INSTRUMENT_PATTERNS) {
      if (re.test(t)) {
        // «Perc Vibráfono»: el instrumento específico gana al genérico «Percusión» aunque venga después
        if (!label || label === "Percusión") label = base;
        isInstr = true;
        break;
      }
    }
    if (isInstr) {
      seenInstrument = true;
      continue;
    }
    // el n.º de silla es el que sigue al instrumento («VIOLIN 2», «VIOLIN I»); un «3-VIOLA» inicial es solo el orden en la carpeta
    if (seenInstrument && number == null) {
      if (/^[1-5]$/.test(t)) number = +t;
      else if (ROMAN[t]) number = ROMAN[t];
    }
  }
  if (!label) return null;
  // el resto debe ser solo instrumento + números romanos/arábigos + años/medidas
  const extra = rest.filter(
    (t) =>
      !INSTRUMENT_PATTERNS.some(([re]) => re.test(t)) &&
      !/^\d+$/.test(t) &&
      !ROMAN[t],
  );
  // Cualquier palabra extra (p. ej. «MAS FLAUTA» en «STRING QUARTET MAS FLAUTA») => no es una parte suelta.
  if (extra.length > 0) return null;
  // «Perc Marimba 2» no lleva n.º (el instrumento ya identifica la parte); «Percusión 1/2» (dúos «Perc 1», «Perc 2») sí.
  const isPerc = label.startsWith("Perc ");
  const n = number && !isPerc ? ` ${number}` : "";
  return { label: `${label}${n}` };
}

const SCORE_RE = /\b(score|partitura|full score|conductor|general)\b/i;
const OTHER_PDF_RE = /\b(biograf|cv|curriculum|comentario|info|ficha|programa|notas?|link)\b/i;

/**
 * Clasifica el árbol de archivos de la carpeta de una obra.
 * @param {Array<{name,path,dir,mimeType,id?,webViewLink?}>} files (sin carpetas)
 * @returns {Array<{file, kind, instrument?, combinado?, targetName, warnings:[]}>}
 */
export function classifyFiles(files, row) {
  const items = [];
  const pdfs = [];
  for (const file of files) {
    const name = file.name;
    const mime = String(file.mimeType || "");
    const isPdf = /\.pdf$/i.test(name) || mime === "application/pdf";
    const isAudio = AUDIO_EXT.test(name) || mime.startsWith("audio/");
    const it = { file, kind: "otro", targetName: name, warnings: [] };
    if (/^ORIGINAL - /i.test(name)) {
      it.warnings.push("ignorado por override: original combinado ya dividido por silla, se conserva (ORIGINAL - …)");
    } else if ((getOverride(row).ignorarArchivos || []).some((n) => fold(n) === fold(name))) {
      it.warnings.push("ignorado por override");
    } else if (isAudio) {
      it.kind = "audio";
      if (/\.wma$/i.test(name)) {
        // .wma → mp3 con ffmpeg (el .wma original se conserva en la carpeta; ver convertWmaItems en el CLI)
        if (ffmpegAvailable()) {
          it.convert = "mp3";
          it.warnings.push("wma: se convierte a mp3 con ffmpeg");
        } else {
          it.warnings.push("wma: ffmpeg no disponible, no se puede convertir a mp3");
          it.kind = "audio_no_reproducible";
        }
      } else if (!PLAYABLE_EXT.test(name) && !mime.startsWith("audio/")) {
        it.warnings.push("formato de audio no reproducible en web: convertir a mp3");
        it.kind = "audio_no_reproducible";
      }
    } else if (isPdf) {
      if (OTHER_PDF_RE.test(norm(name)) && !SCORE_RE.test(norm(name))) {
        it.kind = "otro";
        it.warnings.push("PDF auxiliar (notas/links/CV): no se renombra");
      } else {
        it.kind = "pdf";
        pdfs.push(it);
      }
    } else {
      it.warnings.push(`archivo no musical (${mime || name.split(".").pop()}): no se renombra`);
    }
    items.push(it);
  }

  // PDFs: score / parte / combinado
  const title = fileTitleFor(row);
  const workNo = fileWorkNumberFor(row);
  const tag = composerTag(row);
  const pdfName = (inst) =>
    safeFileName(
      workNo ? `${inst} - ${title} - ${workNo} - ${tag}.pdf` : `${inst} - ${title} - ${tag}.pdf`,
    );
  const scoreCandidates = [];
  const parts = [];
  const undecided = [];
  const forcedScore = getOverride(row).scoreFile ? fold(getOverride(row).scoreFile) : null;
  for (const it of pdfs) {
    const n = norm(it.file.name);
    let part = detectPartLabel(it.file.name, row);
    if (!part) {
      // Nombre ya canónico (corrida previa / PDF dividido por silla): «<Instrumento> - <Título> [- op.N] - <Compositor>.pdf»
      const canon = it.file.name.match(/^(.+?) - (.+)\.pdf$/i);
      const tail = workNo ? `${title} - ${workNo} - ${tag}` : `${title} - ${tag}`;
      if (canon && fold(canon[2]) === fold(safeFileName(tail)) && !/^score$/i.test(canon[1].trim())) {
        const lab = detectPartLabel(canon[1], row);
        if (lab) part = lab;
      }
    }
    if (forcedScore) {
      // (también el SCORE ya renombrado a su nombre canónico en una pasada anterior: idempotencia)
      if (fold(it.file.name) === forcedScore || fold(it.file.name) === fold(pdfName("SCORE"))) {
        it.kind = "score";
        it.combinado = /\bpartes\b/.test(n);
        scoreCandidates.push(it);
      } else if (part) {
        it.kind = "parte";
        it.instrument = part.label;
        parts.push(it);
      } else {
        it.kind = "otro";
        it.warnings.push("PDF no usado (hay `scoreFile` en overrides)");
      }
      continue;
    }
    if (SCORE_RE.test(n) && !part) {
      it.kind = "score";
      it.combinado = /\bpartes\b/.test(n);
      scoreCandidates.push(it);
    } else if (part) {
      it.kind = "parte";
      it.instrument = part.label;
      parts.push(it);
    } else {
      undecided.push(it);
    }
  }
  // Un único PDF «parte» sin partitura ni otros PDFs: casi siempre es la partitura con la formación en el nombre
  // (p. ej. «… para cuarteto de cuerdas y contrabajo.pdf»). Solo es parte si el override `soloParte` lo dice.
  const soloParte = getOverride(row).soloParte;
  if (!forcedScore && parts.length === 1 && scoreCandidates.length === 0 && undecided.length === 0) {
    if (soloParte) {
      parts[0].instrument = soloParte;
      parts[0].warnings.push(`único PDF tratado como parte «${soloParte}» (override soloParte)`);
    } else {
      const p = parts.pop();
      p.kind = "pdf";
      undecided.push(p);
    }
  }
  // Un único PDF sin marcas → partitura (decisión documentada); si hay varios → ambiguo
  if (undecided.length === 1 && scoreCandidates.length === 0 && parts.length === 0) {
    undecided[0].kind = "score";
    undecided[0].warnings.push("único PDF de la carpeta: se toma como partitura");
    scoreCandidates.push(undecided[0]);
  } else if (undecided.length) {
    for (const it of undecided) {
      it.kind = "ambiguo";
      it.warnings.push(
        "PDF sin marcas de score/parte entre varios (¿un PDF por movimiento? unir con scripts/lib/merge_pdfs.py en un SCORE y fijar `scoreFile` en overrides): revisar a mano",
      );
    }
  }
  if (scoreCandidates.length > 1) {
    scoreCandidates.forEach((it, i) => {
      if (i > 0) {
        it.kind = "ambiguo";
        it.warnings.push("más de una partitura candidata: se renombra solo la primera (¿movimientos? ¿A3/A4? merge manual)");
      }
    });
  }
  for (const it of scoreCandidates.filter((x) => x.kind === "score")) {
    it.targetName = pdfName("SCORE");
    if (it.combinado) it.warnings.push("PDF combinado score+partes: queda como SCORE; dividir con el manifiesto split si se necesita por silla");
  }
  const usedParts = new Set();
  for (const it of parts) {
    let target = pdfName(it.instrument);
    if (usedParts.has(target)) {
      it.kind = "ambiguo";
      it.warnings.push(`parte duplicada (${it.instrument})`);
      continue;
    }
    usedParts.add(target);
    it.targetName = target;
  }

  // wma ya convertido en una pasada anterior (existe el mp3 canónico en la misma carpeta): el original queda como «otro»
  const presentNames = new Set(items.map((i) => `${fold(i.file.dir || "")}||${fold(i.file.name)}`));
  for (const it of items) {
    if (it.kind !== "audio" || !it.convert) continue;
    const dirKey = fold(it.file.dir || "");
    const cands = [canonicalMp3Filename(it.file.name), safeFileName(`AUDIO - ${title} - ${tag}`) + ".mp3"];
    if (cands.some((c) => c && presentNames.has(`${dirKey}||${fold(c)}`))) {
      it.kind = "otro";
      it.convert = undefined;
      it.warnings.push("wma original (ya convertido a mp3 en la carpeta): se conserva sin tocar");
    }
  }

  // audio: único → «AUDIO - Título - Compositor»; varios → conservar el nombre original con prefijo
  const audios = items.filter((i) => i.kind === "audio");
  const usedAudio = new Set();
  for (const it of audios) {
    const ext = it.convert ? ".mp3" : (it.file.name.match(/\.[A-Za-z0-9]+$/) || [""])[0] || ".mp3";
    let target;
    if (audios.length === 1) {
      target = safeFileName(`AUDIO - ${title} - ${tag}`) + ext.toLowerCase();
    } else {
      target = (it.convert ? canonicalMp3Filename(it.file.name) : canonicalAudioFilename(it.file.name)) || it.file.name;
    }
    if (usedAudio.has(target.toLowerCase())) {
      it.warnings.push(`nombre de audio duplicado (${target})`);
      continue;
    }
    usedAudio.add(target.toLowerCase());
    it.targetName = target;
  }
  return items;
}

// ------------------------------------------------------ FS local (File Stream)

export function walkLocal(dir, rel = "") {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) out.push(...walkLocal(join(dir, ent.name), join(rel, ent.name)));
    else out.push({ name: ent.name, dir: rel, abs: join(dir, ent.name) });
  }
  return out;
}

const WIN_INVALID = /[<>:"/\\|?*]/g;

/**
 * Renombra localmente según el plan. Devuelve [{from,to,action}].
 * Empareja archivo de Drive ↔ archivo local por (dir, nombre plegado), con tolerancia a
 * caracteres inválidos en Windows y PDFs sin extensión.
 */
export function applyLocalRenames(localRoot, plan, { dryRun = false } = {}) {
  const local = walkLocal(localRoot);
  const results = [];
  const claimed = new Set();
  const pending = [];
  const keyOf = (dir, name) => `${fold(dir)}||${fold(name)}`;
  const index = new Map();
  for (const l of local) {
    index.set(keyOf(l.dir, l.name), l);
    index.set(keyOf(l.dir, l.name.replace(WIN_INVALID, "_")), l);
  }
  for (const it of plan) {
    if (!["score", "parte", "audio"].includes(it.kind) || it.targetName === it.file.name || it.convert) continue;
    const dir = it.file.dir || "";
    // Drive para escritorio sustituye los caracteres inválidos en Windows por «_» o por un espacio (según versión)
    const cands = [it.file.name, it.file.name.replace(WIN_INVALID, "_"), it.file.name.replace(WIN_INVALID, " "), `${it.file.name}.pdf`];
    let hit = null;
    for (const c of cands) {
      hit = index.get(keyOf(dir, c));
      if (hit && !claimed.has(hit.abs)) break;
      hit = null;
    }
    if (!hit) {
      pending.push(it);
      continue;
    }
    claimed.add(hit.abs);
    results.push(renameOne(hit, it, dryRun));
  }
  for (const it of pending) {
    results.push({ from: it.file.name, to: it.targetName, action: "no-encontrado-local" });
  }
  return results;
}

function renameOne(hit, it, dryRun) {
  const dst = join(dirname(hit.abs), it.targetName);
  if (hit.abs === dst) return { from: hit.name, to: it.targetName, action: "ok" };
  if (existsSync(dst) && fold(hit.name) !== fold(it.targetName))
    return { from: hit.name, to: it.targetName, action: "colision" };
  if (!dryRun) renameSync(hit.abs, dst);
  return { from: hit.name, to: it.targetName, action: "rename" };
}

export function localFolderFor(folderName) {
  return join(PARA_ACOMODAR_ROOT, folderName);
}

// ------------------------------------------------------------- duraciones

export function ffprobeSeconds(filePath) {
  if (!existsSync(filePath)) return null;
  const r = spawnSync(
    FFPROBE,
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filePath],
    { encoding: "utf8" },
  );
  if (r.status !== 0) return null;
  const sec = parseFloat(String(r.stdout || "").trim());
  return Number.isFinite(sec) && sec > 0 ? Math.round(sec) : null;
}

export function ffprobeAvailable() {
  const r = spawnSync(FFPROBE, ["-version"], { encoding: "utf8" });
  return r.status === 0;
}

export const FFMPEG = process.env.FFMPEG || "ffmpeg";
let _ffmpegOk = null;
export function ffmpegAvailable() {
  if (_ffmpegOk == null) _ffmpegOk = spawnSync(FFMPEG, ["-version"], { encoding: "utf8" }).status === 0;
  return _ffmpegOk;
}

/**
 * Convierte localmente los audios del plan marcados `convert` (p. ej. .wma → .mp3).
 * Busca el original por (dir, nombre plegado) en la copia local de Para acomodar; deja el original intacto.
 * Devuelve [{from,to,action}] con action = convertido | ya-existe | no-encontrado-local | error.
 */
export function convertAudioItems(localRoot, plan) {
  const local = walkLocal(localRoot);
  const out = [];
  for (const it of plan) {
    if (it.kind !== "audio" || !it.convert) continue;
    const dir = it.file.dir || "";
    const src = local.find((l) => fold(l.name) === fold(it.file.name) && fold(l.dir) === fold(dir));
    if (!src) {
      out.push({ from: it.file.name, to: it.targetName, action: "no-encontrado-local" });
      continue;
    }
    const dst = join(dirname(src.abs), it.targetName);
    if (existsSync(dst)) {
      out.push({ from: it.file.name, to: it.targetName, action: "ya-existe" });
      continue;
    }
    const r = spawnSync(FFMPEG, ["-y", "-v", "error", "-i", src.abs, "-vn", "-codec:a", "libmp3lame", "-q:a", "2", dst], {
      encoding: "utf8",
    });
    out.push({ from: it.file.name, to: it.targetName, action: r.status === 0 && existsSync(dst) ? "convertido" : `error: ${String(r.stderr || "").slice(0, 200)}` });
  }
  return out;
}

/**
 * Decide `duracion_segundos` según el PDF y, si dice «sin dato», el audio.
 * @param audios [{name, seconds|null}]
 */
export function decideDuration(row, audios) {
  const probed = audios.filter((a) => a.seconds != null);
  const audioSum = probed.length && probed.length === audios.length ? probed.reduce((s, a) => s + a.seconds, 0) : null;
  const out = {
    segundos: null,
    fuente: null,
    aproximada: false,
    audioSegundos: audioSum,
    warnings: [],
  };
  if (row.duracion_segundos != null) {
    out.segundos = row.duracion_segundos;
    out.fuente = row.duracion_fuente === "audio" ? "pdf (tomada del audio de la carpeta)" : "pdf";
    out.aproximada = !!row.duracion_aproximada;
    if (audioSum != null) {
      const diff = Math.abs(audioSum - row.duracion_segundos) / row.duracion_segundos;
      if (diff > 0.2)
        out.warnings.push(
          `PDF ${row.duracion_segundos}s vs audio ${audioSum}s (${Math.round(diff * 100)}% de diferencia): revisar`,
        );
    }
  } else if (audioSum != null) {
    out.segundos = audioSum;
    out.fuente = probed.length > 1 ? "audio ffprobe (suma de movimientos)" : "audio ffprobe";
    out.aproximada = true;
  } else {
    out.warnings.push("duración pendiente (PDF sin dato y sin audio medible)");
  }
  return out;
}

// -------------------------------------------------------- instrumentación

const FORMACION_TOKENS = {
  Vn: { nombre: "Violín", archivo: "Violín" },
  Va: { nombre: "Viola", archivo: "Viola" },
  Vc: { nombre: "Violoncello", archivo: "Violoncello" },
  Cb: { nombre: "Contrabajo", archivo: "Contrabajo" },
  Fl: { nombre: "Flauta", archivo: "Flauta" },
  Ob: { nombre: "Oboe", archivo: "Oboe" },
  Cl: { nombre: "Clarinete", archivo: "Clarinete" },
  Fg: { nombre: "Fagot", archivo: "Fagot" },
  Cor: { nombre: "Corno", archivo: "Corno" },
  Tpt: { nombre: "Trompeta", archivo: "Trompeta" },
  Tbn: { nombre: "Trombón", archivo: "Trombón" },
  Tba: { nombre: "Tuba", archivo: "Tuba" },
  Perc: { nombre: "Percusión", archivo: "Perc" },
  Mar: { nombre: "Marimba", archivo: "Perc Marimba" },
  Vib: { nombre: "Vibráfono", archivo: "Perc Vibráfono" },
  Xil: { nombre: "Xilófono", archivo: "Perc Xilófono" },
  Bom: { nombre: "Bombo", archivo: "Perc Bombo" },
  Pno: { nombre: "Piano", archivo: "Piano" },
  Sax: { nombre: "Saxofón", archivo: "Saxofón" },
};

/** Formación por defecto de cada orgánico (el PDF no la repite; los casos distintos van en overrides). */
export const FORMACION_DEFAULT = {
  cuarteto_cuerdas: ["Vn", "Vn", "Va", "Vc"],
  quinteto_cuerdas: ["Vn", "Vn", "Va", "Vc", "Cb"],
  metales: ["Tpt", "Tpt", "Cor", "Tbn", "Tba"],
  vientos: ["Fl", "Ob", "Cl", "Fg", "Cor"],
  percusion: ["Perc", "Perc"],
};

export function formationToParts(tokensList) {
  return tokensList.map((t) => {
    const def = FORMACION_TOKENS[t];
    if (!def) throw new Error(`Token de formación desconocido: ${t}`);
    return { nombre_archivo: def.archivo, instrumento_nombre: def.nombre, es_solista: false };
  });
}

/**
 * Instrumentación coherente con calculateInstrumentation.
 * Prioridad: override > partes reales (sin SCORE) > formación por defecto del orgánico.
 */
export function decideInstrumentation(row, realParts) {
  const ov = getOverride(row);
  if (ov.instrumentacion !== undefined)
    return { valor: ov.instrumentacion, fuente: "override" };
  if (ov.formacion === null) return { valor: null, fuente: "pendiente (confirmar con la partitura)" };
  if (ov.formacion) return { valor: calculateInstrumentation(formationToParts(ov.formacion)) || null, fuente: "override.formacion" };
  const real = (realParts || []).filter((p) => String(p.id_instrumento) !== "50");
  if (real.length >= 2) {
    const v = calculateInstrumentation(real);
    if (v) return { valor: v, fuente: "partes reales" };
  }
  const def = FORMACION_DEFAULT[row.organico];
  return { valor: calculateInstrumentation(formationToParts(def)) || null, fuente: `formación por defecto (${row.organico}), a confirmar` };
}

export function existsDir(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}
