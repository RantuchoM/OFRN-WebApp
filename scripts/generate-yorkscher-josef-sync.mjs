/**
 * Seed SQL Yorkscher Marsch arr. Josef Bach (obra 4041).
 *   node scripts/generate-yorkscher-josef-sync.mjs
 *   node scripts/generate-yorkscher-josef-sync.mjs --allow-empty-urls
 */
import { existsSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { calculateInstrumentation } from "./lib/calculateInstrumentation.mjs";
import { appendSeedPartsFromFile } from "./lib/drivePartMatcher.mjs";
import {
  PARA_ACOMODAR_ROOT,
  YORKSCHER_JOSEF_WORK,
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

async function main() {
  const allowEmpty = process.argv.includes("--allow-empty-urls");
  const work = YORKSCHER_JOSEF_WORK;
  const instrumentos = await fetchInstrumentos();
  const dir = join(PARA_ACOMODAR_ROOT, work.targetFolder);
  if (!existsSync(dir)) throw new Error(`No existe ${dir}`);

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
    console.warn(`URLs faltantes: ${missing.map((f) => f.name).join("; ")}`);
    throw new Error(`Sin URL: ${missing.map((f) => f.name).join("; ")}`);
  }

  const parts = [];
  for (const file of files) {
    const before = parts.length;
    appendSeedPartsFromFile(parts, file, instrumentos);
    console.log(`  ${file.name} → ${parts.length - before}`);
  }
  const inst = calculateInstrumentation(parts);
  console.log(`${work.targetFolder}: ${parts.length} particellas | ${inst}`);

  const yt = `'${sqlEscape(work.link_youtube)}'`;
  const obs =
    "Para acomodar — Beethoven-Josef - Yorkscher Marsch. Arr. Josef Bach (Astana 2005), quinteto de bronces. PDF original partido SCORE+5.";

  let sql = `-- Yorkscher Marsch Josef Bach — obra ${work.obraId}
-- Generado: ${new Date().toISOString().slice(0, 10)}

DO $$
BEGIN
  UPDATE obras SET
    titulo = '${sqlEscape(work.titulo)}',
    link_drive = '${sqlEscape(linkDrive)}',
    observaciones = '${sqlEscape(obs)}',
    instrumentacion = '${sqlEscape(inst)}',
    anio_composicion = ${work.anio},
    duracion_segundos = ${work.duracion_segundos},
    link_youtube = COALESCE(NULLIF(link_youtube, ''), ${yt}),
    comentarios = CASE
      WHEN comentarios ILIKE '%Bloqueada:%' THEN NULL
      ELSE comentarios
    END,
    estado = 'Oficial'
  WHERE id = ${work.obraId};

  DELETE FROM obras_particellas WHERE id_obra = ${work.obraId};
`;
  for (const p of parts) {
    const solista = p.es_solista ? "true" : "false";
    sql += `
  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (${work.obraId}, '${sqlEscape(p.id_instrumento)}', '${sqlEscape(p.nombre_archivo)}', '${sqlEscape(p.url_archivo)}', ${solista});
`;
  }
  sql += `END $$;\n`;

  const out = "supabase/seed_yorkscher_josef_sync.sql";
  writeFileSync(out, sql, "utf8");
  console.log(`\nSeed: ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
