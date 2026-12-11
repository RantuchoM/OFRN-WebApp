/**
 * Sync Dvořák Czech Suite Op. 39 → obra 3938.
 *   node scripts/generate-dvorak-czech-suite-sync.mjs
 *   node scripts/generate-dvorak-czech-suite-sync.mjs --allow-empty-urls
 */
import { existsSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { calculateInstrumentation } from "./lib/calculateInstrumentation.mjs";
import {
  appendSeedPartsFromFile,
  collapseSameChairTranspositions,
} from "./lib/drivePartMatcher.mjs";
import {
  DVORAK_CZECH_SUITE_WORK,
  PARA_ACOMODAR_FOLDER_ID,
  PARA_ACOMODAR_ROOT,
  driveFolderUrl,
} from "./lib/dvorakCzechSuiteCatalog.mjs";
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
  if (DVORAK_CZECH_SUITE_WORK.driveFolderId) {
    return DVORAK_CZECH_SUITE_WORK.driveFolderId;
  }
  const files = await listFolder(driveFolderUrl(PARA_ACOMODAR_FOLDER_ID));
  const needle = foldName(DVORAK_CZECH_SUITE_WORK.targetFolder);
  const hit = files.find(
    (f) =>
      String(f.mimeType || "").includes("folder") &&
      foldName(f.name) === needle,
  );
  if (!hit?.id) {
    throw new Error(
      `Drive no lista «${DVORAK_CZECH_SUITE_WORK.targetFolder}». Esperá File Stream.`,
    );
  }
  return hit.id;
}

async function main() {
  const allowEmpty = process.argv.includes("--allow-empty-urls");
  const work = DVORAK_CZECH_SUITE_WORK;
  const dir = join(PARA_ACOMODAR_ROOT, work.targetFolder);
  if (!existsSync(dir)) throw new Error(`No existe ${dir}`);

  const local = readdirSync(dir)
    .filter((n) => /\.pdf$/i.test(n) && !/raw split/i.test(n))
    .sort((a, b) => a.localeCompare(b, "es"))
    .map((name) => ({ name, webViewLink: null }));

  const driveId = await discoverDriveFolderId();
  const linkDrive = driveFolderUrl(driveId);
  const driveFiles = (await listFolder(linkDrive)).filter((f) =>
    /\.pdf$/i.test(f.name || ""),
  );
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
  const inst = calculateInstrumentation(collapsed);
  console.log(`→ ${collapsed.length} partes | ${inst}`);

  const yt = work.link_youtube
    ? `'${sqlEscape(work.link_youtube)}'`
    : "NULL";
  const obs = work.observacionesExtra
    ? `Para acomodar — ${work.targetFolder}. ${work.observacionesExtra}`
    : `Para acomodar — ${work.targetFolder}.`;

  let sql = `-- Dvořák — Suite Checa en Re mayor, Op. 39 → obra ${work.obraId}
-- Generado: ${new Date().toISOString().slice(0, 10)}

DO $$
BEGIN
  UPDATE obras SET
    titulo = '${sqlEscape(work.titulo)}',
    link_drive = '${sqlEscape(linkDrive)}',
    observaciones = '${sqlEscape(obs)}',
    instrumentacion = '${sqlEscape(inst)}',
    anio_composicion = ${work.anio},
    duracion_segundos = ${work.duracion_segundos ?? "NULL"},
    link_youtube = COALESCE(NULLIF(link_youtube, ''), ${yt}),
    link_imslp = COALESCE(NULLIF(link_imslp, ''), '${sqlEscape(work.imslp || "")}'),
    estado = 'Oficial'
  WHERE id = ${work.obraId};

  UPDATE imslp_catalog SET
    id_obra_ofrn = ${work.obraId},
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = ${work.obraId}
     OR (imslp_page_title ILIKE '%Czech Suite%' AND imslp_page_title ILIKE '%Op.39%');

  DELETE FROM obras_particellas WHERE id_obra = ${work.obraId};
`;
  for (const p of collapsed) {
    sql += `
  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (${work.obraId}, '${sqlEscape(p.id_instrumento)}', '${sqlEscape(p.nombre_archivo)}', '${sqlEscape(p.url_archivo)}', ${p.es_solista ? "true" : "false"});
`;
  }
  sql += `END $$;\n`;

  const out = "supabase/seed_dvorak_czech_suite_sync.sql";
  writeFileSync(out, sql, "utf8");
  console.log(`Seed: ${out}`);
  console.log(`Drive folder id: ${driveId}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
