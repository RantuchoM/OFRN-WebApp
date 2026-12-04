/**
 * Sync Dvořák Sinfonía Nro. 6 Op. 60 → obra 3931.
 *   node scripts/generate-dvorak-sym6-sync.mjs
 *   node scripts/generate-dvorak-sym6-sync.mjs --allow-empty-urls
 */
import { existsSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { calculateInstrumentation } from "./lib/calculateInstrumentation.mjs";
import {
  appendSeedPartsFromFile,
  collapseSameChairTranspositions,
} from "./lib/drivePartMatcher.mjs";
import {
  DVORAK_SYM6_WORK,
  PARA_ACOMODAR_FOLDER_ID,
  PARA_ACOMODAR_ROOT,
  driveFolderUrl,
} from "./lib/dvorakSym6Catalog.mjs";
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
  if (DVORAK_SYM6_WORK.driveFolderId) return DVORAK_SYM6_WORK.driveFolderId;
  const files = await listFolder(driveFolderUrl(PARA_ACOMODAR_FOLDER_ID));
  const needle = foldName(DVORAK_SYM6_WORK.targetFolder);
  const hit = files.find(
    (f) =>
      String(f.mimeType || "").includes("folder") &&
      foldName(f.name) === needle,
  );
  if (!hit?.id) {
    throw new Error(
      `Drive no lista «${DVORAK_SYM6_WORK.targetFolder}». Esperá File Stream.`,
    );
  }
  return hit.id;
}

async function main() {
  const allowEmpty = process.argv.includes("--allow-empty-urls");
  const work = DVORAK_SYM6_WORK;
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

  let sql = `-- Dvořák — Sinfonía Nro. 6 en Re mayor, Op. 60 → obra ${work.obraId}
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
    estado = 'Oficial'
  WHERE id = ${work.obraId};

  DELETE FROM obras_particellas WHERE id_obra = ${work.obraId};
`;
  for (const p of collapsed) {
    sql += `
  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (${work.obraId}, '${sqlEscape(p.id_instrumento)}', '${sqlEscape(p.nombre_archivo)}', '${sqlEscape(p.url_archivo)}', ${p.es_solista ? "true" : "false"});
`;
  }
  sql += `END $$;\n`;

  const out = "supabase/seed_dvorak_sym6_sync.sql";
  writeFileSync(out, sql, "utf8");
  console.log(`Seed: ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
