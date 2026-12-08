/**
 * Sync Glinka — Jota Aragonesa → obra 3932.
 *   node scripts/generate-glinka-jota-sync.mjs
 *   node scripts/generate-glinka-jota-sync.mjs --allow-empty-urls
 */
import { existsSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { calculateInstrumentation } from "./lib/calculateInstrumentation.mjs";
import {
  appendSeedPartsFromFile,
  collapseSameChairTranspositions,
} from "./lib/drivePartMatcher.mjs";
import {
  GLINKA_JOTA_WORK,
  PARA_ACOMODAR_FOLDER_ID,
  PARA_ACOMODAR_ROOT,
  driveFolderUrl,
} from "./lib/glinkaJotaCatalog.mjs";
import {
  fetchInstrumentos,
  listFolder,
  sqlEscape,
} from "./lib/repertoireSeedUtils.mjs";

function foldName(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

async function discoverDriveFolderId() {
  if (GLINKA_JOTA_WORK.driveFolderId) return GLINKA_JOTA_WORK.driveFolderId;
  const files = await listFolder(driveFolderUrl(PARA_ACOMODAR_FOLDER_ID));
  const needle = foldName(GLINKA_JOTA_WORK.targetFolder);
  const hit = files.find(
    (f) =>
      String(f.mimeType || "").includes("folder") &&
      foldName(f.name) === needle,
  );
  if (!hit?.id) {
    throw new Error(
      `Drive no lista «${GLINKA_JOTA_WORK.targetFolder}». Esperá File Stream.`,
    );
  }
  return hit.id;
}

async function main() {
  const allowEmpty = process.argv.includes("--allow-empty-urls");
  const work = GLINKA_JOTA_WORK;
  const dir = join(PARA_ACOMODAR_ROOT, work.targetFolder);
  if (!existsSync(dir)) throw new Error(`No existe ${dir}`);

  const local = readdirSync(dir)
    .filter((n) => /\.pdf$/i.test(n) && !/raw split/i.test(n))
    .sort((a, b) => a.localeCompare(b, "es"))
    .map((name) => ({ name, webViewLink: null }));

  const driveId = await discoverDriveFolderId();
  const linkDrive = driveFolderUrl(driveId);
  let driveFiles = [];
  try {
    driveFiles = (await listFolder(linkDrive)).filter((f) =>
      /\.pdf$/i.test(f.name || ""),
    );
  } catch (e) {
    console.warn(`  listFolder: ${e.message}`);
  }
  const byName = new Map(driveFiles.map((f) => [foldName(f.name), f]));
  const files = local.map((f) => {
    const hit = byName.get(foldName(f.name));
    return hit?.webViewLink
      ? { ...f, webViewLink: hit.webViewLink, id: hit.id }
      : f;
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
  const calc = calculateInstrumentation(collapsed);
  console.log(`→ ${collapsed.length} partes | calc: ${calc}`);

  const yt = work.link_youtube
    ? `'${sqlEscape(work.link_youtube)}'`
    : "NULL";
  const obs = `Para acomodar — ${work.targetFolder}. ${work.observacionesExtra}`;
  const compId = work.compositorId;

  let sql = `-- Glinka — Jota Aragonesa → obra ${work.obraId}
-- Generado: ${new Date().toISOString().slice(0, 10)}
-- IMSLP: ${work.imslp}

DO $$
DECLARE
  _id_obra bigint := ${work.obraId};
BEGIN
  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = _id_obra) THEN
    INSERT INTO obras (
      id, titulo, anio_composicion, duracion_segundos, estado,
      observaciones, instrumentacion, link_drive, link_youtube
    ) VALUES (
      _id_obra,
      '${sqlEscape(work.titulo)}',
      ${work.anio},
      ${work.duracion_segundos ?? "NULL"},
      'Oficial',
      '${sqlEscape(obs)}',
      '${sqlEscape(calc)}',
      '${sqlEscape(linkDrive)}',
      ${yt}
    );
  ELSE
    UPDATE obras SET
      titulo = '${sqlEscape(work.titulo)}',
      link_drive = '${sqlEscape(linkDrive)}',
      observaciones = '${sqlEscape(obs)}',
      instrumentacion = '${sqlEscape(calc)}',
      anio_composicion = ${work.anio},
      duracion_segundos = ${work.duracion_segundos ?? "NULL"},
      link_youtube = COALESCE(NULLIF(link_youtube, ''), ${yt}),
      estado = 'Oficial'
    WHERE id = _id_obra;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM obras_compositores
    WHERE id_obra = _id_obra AND id_compositor = ${compId} AND rol = 'compositor'
  ) THEN
    INSERT INTO obras_compositores (id_obra, id_compositor, rol)
    VALUES (_id_obra, ${compId}, 'compositor');
  END IF;

  DELETE FROM obras_particellas WHERE id_obra = _id_obra;
`;
  for (const p of collapsed) {
    sql += `
  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '${sqlEscape(p.id_instrumento)}', '${sqlEscape(p.nombre_archivo)}', '${sqlEscape(p.url_archivo || "[]")}', ${p.es_solista ? "true" : "false"});
`;
  }
  sql += `
END $$;
`;

  const out = "supabase/seed_glinka_jota_sync.sql";
  writeFileSync(out, sql, "utf8");
  console.log(`Seed: ${out}`);
  console.log(`driveFolderId=${driveId}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
