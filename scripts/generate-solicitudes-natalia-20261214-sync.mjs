/**
 * Seed SQL Turkish March Frackenpohl (obra 4040) + cierre de duplicados Natalia.
 *   node scripts/generate-solicitudes-natalia-20261214-sync.mjs
 *   node scripts/generate-solicitudes-natalia-20261214-sync.mjs --allow-empty-urls
 */
import { existsSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { calculateInstrumentation } from "./lib/calculateInstrumentation.mjs";
import { appendSeedPartsFromFile } from "./lib/drivePartMatcher.mjs";
import {
  DUPLICATES,
  PARA_ACOMODAR_ROOT,
  TURKISH_FRACKENPOHL_WORK,
  driveFolderUrl,
} from "./lib/solicitudesNatalia20261214Catalog.mjs";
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

function localPdfs(dir) {
  return readdirSync(dir)
    .filter((name) => /\.pdf$/i.test(name))
    .sort((a, b) => a.localeCompare(b, "es"))
    .map((name) => ({ name, webViewLink: null }));
}

function withDriveUrls(localFiles, driveFiles) {
  const byName = new Map(
    (driveFiles || []).map((f) => [foldName(f.name), f]),
  );
  return localFiles.map((file) => {
    const hit = byName.get(foldName(file.name));
    if (!hit?.webViewLink) return file;
    return { ...file, webViewLink: hit.webViewLink, id: hit.id };
  });
}

function workSql(work, linkDrive, parts, inst) {
  const yt =
    work.link_youtube != null
      ? `'${sqlEscape(work.link_youtube)}'`
      : "NULL";
  const dur =
    work.duracion_segundos != null ? String(work.duracion_segundos) : "NULL";
  const obs = `Para acomodar — ${work.targetFolder}. Arr. Arthur Frackenpohl (Canadian Brass quintet). Distinta de Marcha Turca orquestal #2470.`;
  let sql = `
-- ${work.targetFolder} → obra ${work.obraId}
DO $$
BEGIN
  UPDATE obras SET
    titulo = '${sqlEscape(work.titulo)}',
    link_drive = '${sqlEscape(linkDrive)}',
    observaciones = '${sqlEscape(obs)}',
    instrumentacion = '${sqlEscape(inst)}',
    anio_composicion = ${work.anio},
    duracion_segundos = ${dur},
    link_youtube = COALESCE(NULLIF(link_youtube, ''), ${yt}),
    estado = 'Oficial'
  WHERE id = ${work.obraId};

  DELETE FROM obras_particellas WHERE id_obra = ${work.obraId};
`;
  for (const p of parts) {
    sql += `
  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (${work.obraId}, '${sqlEscape(p.id_instrumento)}', '${sqlEscape(p.nombre_archivo)}', '${sqlEscape(p.url_archivo)}', ${p.es_solista ? "true" : "false"});
`;
  }
  sql += `END $$;\n`;
  return sql;
}

function duplicatesSql() {
  let sql = `\n-- Duplicados Natalia → oficiales existentes (Informativo)\n`;
  for (const d of DUPLICATES) {
    const note = `${d.reason} Usar obra oficial #${d.oficialId}.`;
    sql += `
UPDATE obras SET
  estado = 'Informativo',
  comentarios = CASE
    WHEN COALESCE(comentarios, '') = '' THEN '${sqlEscape(note)}'
    ELSE comentarios || E'\\n' || '${sqlEscape(note)}'
  END,
  observaciones = CASE
    WHEN COALESCE(observaciones, '') = '' THEN '${sqlEscape(`Duplicado de #${d.oficialId}`)}'
    ELSE observaciones
  END
WHERE id = ${d.solicitudId} AND estado = 'Solicitud';
`;
  }
  return sql;
}

async function main() {
  const allowEmpty = process.argv.includes("--allow-empty-urls");
  const work = TURKISH_FRACKENPOHL_WORK;
  const instrumentos = await fetchInstrumentos();
  let sql = `-- Solicitudes Natalia González 2026-12-14 — Para acomodar
-- Generado: ${new Date().toISOString().slice(0, 10)}
-- Acomodada: Turkish March Frackenpohl (#4040). Duplicados: #4038→#2462, #4042→#2467.

`;

  const dir = join(PARA_ACOMODAR_ROOT, work.targetFolder);
  if (!existsSync(dir)) {
    throw new Error(
      `No existe ${dir}. Corré process-solicitudes-natalia-20261214-local.mjs`,
    );
  }
  const local = localPdfs(dir);
  if (work.expectedPdfs && local.length !== work.expectedPdfs) {
    throw new Error(
      `${work.targetFolder}: ${local.length} PDFs, se esperaban ${work.expectedPdfs}`,
    );
  }
  const linkDrive = driveFolderUrl(work.driveFolderId);
  const driveFiles = (await listFolder(linkDrive)).filter((f) =>
    /\.pdf$/i.test(f.name || ""),
  );
  const files = withDriveUrls(local, driveFiles);
  const missing = files.filter((f) => !f.webViewLink);
  if (missing.length && !allowEmpty) {
    console.warn(
      `  URLs faltantes: ${missing.map((f) => f.name).join("; ")}`,
    );
    console.warn("  Esperá sync de Drive o usá --allow-empty-urls");
    throw new Error(`Sin URL: ${missing.map((f) => f.name).join("; ")}`);
  }
  const parts = [];
  for (const file of files) {
    const before = parts.length;
    appendSeedPartsFromFile(parts, file, instrumentos);
    const added = parts.length - before;
    if (!added) console.warn("  Sin match:", file.name);
    else console.log(`  ${file.name} → ${added}`);
  }
  const inst = calculateInstrumentation(parts);
  console.log(`${work.targetFolder}: ${parts.length} particellas | ${inst}`);
  sql += workSql(work, linkDrive, parts, inst);
  sql += duplicatesSql();

  const out = "supabase/seed_solicitudes_natalia_20261214_sync.sql";
  writeFileSync(out, sql, "utf8");
  console.log(`\nSeed: ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
