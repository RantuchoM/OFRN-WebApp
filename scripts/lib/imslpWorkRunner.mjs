/**
 * Runner genérico para solicitudes IMSLP → «Para acomodar» → seed SQL.
 * Reemplaza el trío fetch-*.py / process-*-local.mjs / generate-*-sync.mjs
 * por obra. Cada obra es solo un catálogo en `scripts/lib/imslpWorks/<slug>.mjs`.
 *
 * CLI: node scripts/imslp-work.mjs <fetch|process|generate|archive|run|list> <slug> [flags]
 */
import { spawnSync, execSync } from "child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "fs";
import { join } from "path";
import { fileURLToPath } from "url";
import { calculateInstrumentation } from "./calculateInstrumentation.mjs";
import {
  appendSeedPartsFromFile,
  collapseSameChairTranspositions,
} from "./drivePartMatcher.mjs";
import { canonicalPartFilename } from "./pdfPartsRenaming.mjs";
import {
  fetchInstrumentos,
  listFolder,
  sqlEscape,
} from "./repertoireSeedUtils.mjs";

export const ARCHIVO_ROOT =
  process.env.ARCHIVO_GENERAL_ROOT || "H:\\Mi unidad\\Archivo General OFRN";
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT || join(ARCHIVO_ROOT, "Para acomodar");
export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

const SPLIT_SCRIPT =
  process.env.SPLIT_PARTS_SCRIPT ||
  "c:\\Users\\marti\\Downloads\\Cursor - Proyectos\\scripts\\split_and_rename_parts.py";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
const COOKIE =
  "redirectPassed=1; imslpdisclaimeraccepted=yes; disclaimer_bypass=OK";
/** Orden de hosts: las fichas «EU» solo existen en el espejo imslp.eu. */
const HOSTS = ["https://imslp.eu", "https://imslp.org", "https://s9.imslp.org"];

export const driveFolderUrl = (id) =>
  id ? `https://drive.google.com/open?id=${id}` : "";

const foldName = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

export const seedPathFor = (slug) =>
  `supabase/seed_${slug.replace(/-/g, "_")}_sync.sql`;

const plainTitle = (html) =>
  String(html || "")
    .replace(/<div>.*$/s, "")
    .replace(/<[^>]+>/g, "")
    .trim();

export function workDirFor(work, override) {
  return override || join(PARA_ACOMODAR_ROOT, work.targetFolder);
}

// ───────────────────────── fetch ─────────────────────────

function curl(args, asText = false) {
  const res = spawnSync(
    "curl.exe",
    ["-sL", "--compressed", "--max-time", "180", "-A", UA, ...args],
    { encoding: asText ? "utf8" : undefined, maxBuffer: 64 * 1024 * 1024 },
  );
  return res.stdout;
}

function isPdf(path) {
  if (!existsSync(path) || statSync(path).size < 500) return false;
  return readFileSync(path).subarray(0, 5).toString("latin1") === "%PDF-";
}

const unescapeHtml = (s) =>
  String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

/** Devuelve { url? , path? } desde la página Special:ImagefromIndex/{id}. */
function resolveSource(imslpId) {
  const page = curl(
    [
      "-H",
      `Cookie: ${COOKIE}`,
      `https://imslp.org/wiki/Special:ImagefromIndex/${imslpId}`,
    ],
    true,
  );
  const dataId = /data-id="([^"]+)"/.exec(page || "");
  if (dataId) return { url: unescapeHtml(dataId[1]) };
  const path = /href="(\/files\/imglnks\/[^"]+\.pdf)"/.exec(page || "");
  if (path) return { path: unescapeHtml(path[1]) };
  return {};
}

function downloadOne(dir, { id, file }) {
  const dest = join(dir, file);
  if (isPdf(dest)) {
    console.log(`  ya está ${file}`);
    return;
  }
  const { url, path } = resolveSource(id);
  const candidates = [
    ...(url ? [url] : []),
    ...(path ? HOSTS.map((h) => `${h}${path}`) : []),
    `https://imslp.org/wiki/Special:IMSLPDisclaimerAccept/${id}/nee`,
  ];
  for (const candidate of candidates) {
    curl(["-H", `Cookie: ${COOKIE}`, "-e", "https://imslp.org/", "-o", dest, candidate]);
    if (isPdf(dest)) {
      const host = new URL(candidate).host;
      console.log(`  #${id} → ${file} (${(statSync(dest).size / 1e6).toFixed(2)} MB, ${host})`);
      return;
    }
  }
  if (existsSync(dest)) unlinkSync(dest);
  throw new Error(`No se pudo bajar #${id} (${file})`);
}

export function fetchWork(work, { dir } = {}) {
  const target = workDirFor(work, dir);
  mkdirSync(target, { recursive: true });
  console.log(`== fetch ${work.targetFolder} ==`);
  let ok = 0;
  for (const item of work.downloads || []) {
    try {
      downloadOne(target, item);
      ok += 1;
    } catch (e) {
      console.error(`  ERROR ${e.message}`);
    }
  }
  console.log(`DONE ${ok}/${(work.downloads || []).length}`);
  if (ok !== (work.downloads || []).length) process.exitCode = 1;
}

// ───────────────────────── process ─────────────────────────

export function processWork(work, { dir, dryRun = false } = {}) {
  const workDir = workDirFor(work, dir);
  if (!existsSync(workDir)) throw new Error(`No se encuentra: ${workDir}`);
  const targetName = (instrument) =>
    canonicalPartFilename(
      instrument,
      work.workNumber,
      work.workTitleShort,
      work.composerTag,
    );

  const runSplit = (split) => {
    const pdfPath = join(workDir, split.pdf);
    if (!existsSync(pdfPath)) {
      const missing = split.parts.filter(
        (p) => !existsSync(join(workDir, targetName(p.instrument))),
      );
      if (!missing.length) return console.log(`  ok ${split.pdf} (ya dividido)`);
      throw new Error(`Falta ${split.pdf}`);
    }
    if (dryRun) {
      return console.log(
        `  [SPLIT] ${split.pdf} → ${split.parts.map((p) => `${p.instrument} (${p.start}-${p.end})`).join(", ")}`,
      );
    }
    const manifestPath = join(workDir, `${split.pdf}.manifest.json`);
    writeFileSync(manifestPath, JSON.stringify({ parts: split.parts }, null, 2));
    execSync(
      `python "${SPLIT_SCRIPT}" --work-dir "${workDir}" --input "${pdfPath}" --manifest "${manifestPath}" --split-only`,
      { stdio: "inherit" },
    );
    unlinkSync(pdfPath);
    unlinkSync(manifestPath);
    for (const p of split.parts) {
      const raw = [
        join(workDir, `${p.instrument} - raw split.pdf`),
        join(workDir, `${p.instrument}.pdf`),
      ].find((c) => existsSync(c));
      if (!raw) throw new Error(`Sin salida: ${p.instrument}`);
      renameSync(raw, join(workDir, targetName(p.instrument)));
      console.log(`  split ${p.instrument}`);
    }
  };

  const runWhole = (item) => {
    const src = join(workDir, item.pdf);
    const dest = join(workDir, targetName(item.instrument));
    if (!existsSync(src)) {
      if (existsSync(dest)) return console.log(`  ok ${item.instrument}`);
      throw new Error(`Falta ${item.pdf}`);
    }
    if (dryRun) return console.log(`  [RENAME] ${item.instrument} ← ${item.pdf}`);
    renameSync(src, dest);
    console.log(`  ${item.instrument}`);
  };

  console.log(dryRun ? "=== DRY RUN ===" : "=== APLICANDO ===");
  console.log(workDir);
  console.log("\n--- Splits ---");
  for (const s of work.splits || []) runSplit(s);
  console.log("\n--- Wholes ---");
  for (const w of work.wholes || []) runWhole(w);
  console.log("\nListo");
}

// ───────────────────────── generate ─────────────────────────

async function discoverDriveFolderId(work) {
  if (work.driveFolderId) return work.driveFolderId;
  const files = await listFolder(driveFolderUrl(PARA_ACOMODAR_FOLDER_ID));
  const needle = foldName(work.targetFolder);
  const hit = files.find(
    (f) => String(f.mimeType || "").includes("folder") && foldName(f.name) === needle,
  );
  if (!hit?.id) {
    throw new Error(`Drive no lista «${work.targetFolder}». Esperá File Stream.`);
  }
  return hit.id;
}

export async function generateWork(work, { dir, allowEmpty = false } = {}) {
  const localDir = workDirFor(work, dir);
  if (!existsSync(localDir)) throw new Error(`No existe ${localDir}`);
  if (!work.link_youtube) {
    throw new Error("Falta link_youtube (regla: siempre agregar YouTube fiable)");
  }
  if (!work.instrumentacion) throw new Error("Falta work.instrumentacion");

  const local = readdirSync(localDir)
    .filter((n) => /\.pdf$/i.test(n) && !/raw split/i.test(n))
    .sort((a, b) => a.localeCompare(b, "es"))
    .map((name) => ({ name, webViewLink: null }));

  const driveId = await discoverDriveFolderId(work);
  const linkDrive = driveFolderUrl(driveId);
  const driveFiles = (await listFolder(linkDrive)).filter((f) =>
    /\.pdf$/i.test(f.name || ""),
  );
  const byName = new Map(driveFiles.map((f) => [foldName(f.name), f]));
  const files = local.map((f) => {
    const hit = byName.get(foldName(f.name));
    return hit?.webViewLink ? { ...f, webViewLink: hit.webViewLink, id: hit.id } : f;
  });
  const missing = files.filter((f) => !f.webViewLink);
  console.log(
    `${work.targetFolder}: local ${local.length} / drive ${driveFiles.length} / urls ${files.length - missing.length}`,
  );
  if (missing.length && !allowEmpty) {
    throw new Error(
      `Sin URL (${missing.length}): ${missing.map((f) => f.name).join("; ")}. Sync o --allow-empty-urls`,
    );
  }

  const instrumentos = await fetchInstrumentos();
  const parts = [];
  for (const file of files) {
    const before = parts.length;
    appendSeedPartsFromFile(parts, file, instrumentos);
    if (parts.length === before) console.warn("  Sin match:", file.name);
    else console.log(`  ${file.name} → +${parts.length - before}`);
  }
  const collapsed = collapseSameChairTranspositions(parts);
  const calculated = calculateInstrumentation(collapsed);
  console.log(`→ ${collapsed.length} partes | ${work.instrumentacion}`);
  if (calculated !== work.instrumentacion) {
    console.warn(`  ⚠ calculateInstrumentation difiere: ${calculated}`);
  }

  const categoria = work.categoria || "ORQUESTA";
  const obs = work.observacionesExtra
    ? `${categoria} — ${work.targetFolder}. ${work.observacionesExtra}`
    : `${categoria} — ${work.targetFolder}.`;
  const id = work.obraId;
  const matchSql = (work.catalogMatch || [])
    .map((p) => `imslp_page_title ILIKE '${sqlEscape(p)}'`)
    .join(" AND ");

  let sql = `-- ${work.compositor?.apellido || ""} — ${plainTitle(work.titulo)} → obra ${id}
-- Generado: ${new Date().toISOString().slice(0, 10)} (scripts/imslp-work.mjs generate ${work.slug})

DO $$
BEGIN
  UPDATE obras SET
    titulo = '${sqlEscape(work.titulo)}',
    link_drive = '${sqlEscape(linkDrive)}',
    observaciones = '${sqlEscape(obs)}',
    instrumentacion = '${sqlEscape(work.instrumentacion)}',
    anio_composicion = ${work.anio ?? "NULL"},
    duracion_segundos = ${work.duracion_segundos ?? "NULL"},
    link_youtube = '${sqlEscape(work.link_youtube)}',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), '${sqlEscape(work.imslp || "")}'),
    estado = 'Oficial'
  WHERE id = ${id};
`;
  if (work.compositor) {
    sql += `
  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT ${id}, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = '${sqlEscape(work.compositor.apellido)}' AND c.nombre = '${sqlEscape(work.compositor.nombre)}'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;
`;
  }
  if (work.extraSql) sql += `\n${work.extraSql(id)}\n`;
  sql += `
  UPDATE imslp_catalog SET
    id_obra_ofrn = ${id},
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = ${id}${matchSql ? `\n     OR (${matchSql})` : ""};

  DELETE FROM obras_particellas WHERE id_obra = ${id};
`;
  for (const p of collapsed) {
    const isSolo =
      p.es_solista ||
      /solo/i.test(p.nombre_archivo || "") ||
      /solo/i.test(p.nombre_archivo_full || "");
    sql += `
  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (${id}, '${sqlEscape(p.id_instrumento)}', '${sqlEscape(p.nombre_archivo)}', '${sqlEscape(p.url_archivo)}', ${isSolo ? "true" : "false"});
`;
  }
  sql += `
END $$;
`;

  const out = seedPathFor(work.slug);
  writeFileSync(out, sql, "utf8");
  console.log(`Seed: ${out}`);
  console.log(`Drive folder id: ${driveId}`);
  console.log(`YouTube: ${work.link_youtube}`);
  console.log(
    "Siguiente: ejecutar el seed en Supabase (MCP execute_sql con $file:) y luego `archive`.",
  );
}

// ───────────────────────── archive ─────────────────────────

/** Mueve (no copia) la carpeta a `work.archiveFolder` una vez cargada en BD. */
export function archiveWork(work, { dir } = {}) {
  if (!work.archiveFolder) throw new Error("Falta work.archiveFolder");
  const src = workDirFor(work, dir);
  const destParent = join(ARCHIVO_ROOT, work.archiveFolder);
  const dest = join(destParent, work.targetFolder);
  if (!existsSync(src)) throw new Error(`No existe origen: ${src}`);
  if (existsSync(dest)) throw new Error(`Ya existe destino: ${dest}`);
  mkdirSync(destParent, { recursive: true });
  renameSync(src, dest);
  console.log(`Movida a ${dest} (mismo id de Drive)`);
}

// ───────────────────────── registry ─────────────────────────

const WORKS_DIR = join(
  fileURLToPath(new URL(".", import.meta.url)),
  "imslpWorks",
);

export function listWorkSlugs() {
  return readdirSync(WORKS_DIR)
    .filter((n) => n.endsWith(".mjs"))
    .map((n) => n.replace(/\.mjs$/, ""))
    .sort();
}

export async function loadWork(slug) {
  const file = join(WORKS_DIR, `${slug}.mjs`);
  if (!existsSync(file)) {
    throw new Error(`Obra «${slug}» no existe. Disponibles: ${listWorkSlugs().join(", ")}`);
  }
  const mod = await import(new URL(`file:///${file.replace(/\\/g, "/")}`).href);
  return { ...mod.default, slug };
}
