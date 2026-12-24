/**
 * Seed SQL para las dos obras Entregado (2026-12-24).
 *   node scripts/generate-entregado-20261224-sync.mjs
 *   node scripts/generate-entregado-20261224-sync.mjs --allow-empty-urls
 */
import { existsSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { calculateInstrumentation } from "./lib/calculateInstrumentation.mjs";
import { appendSeedPartsFromFile } from "./lib/drivePartMatcher.mjs";
import {
  ENTREGADO_20261224,
  PARA_ACOMODAR_ROOT,
  driveFolderUrl,
} from "./lib/entregado20261224Catalog.mjs";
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
  const imslp =
    work.link_imslp != null ? `'${sqlEscape(work.link_imslp)}'` : "NULL";
  const dur =
    work.duracion_segundos != null ? String(work.duracion_segundos) : "NULL";
  let sql = `
-- ${work.targetFolder} → obra ${work.obraId}
DO $$
BEGIN
  UPDATE obras SET
    titulo = '${sqlEscape(work.titulo)}',
    link_drive = '${sqlEscape(linkDrive)}',
    observaciones = '${sqlEscape(work.observaciones)}',
    instrumentacion = '${sqlEscape(inst)}',
    duracion_segundos = ${dur},
    link_youtube = COALESCE(link_youtube, ${yt}),
    link_imslp = COALESCE(link_imslp, ${imslp}),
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
  for (const tagId of work.tagIds || []) {
    sql += `
  INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
  VALUES (${work.obraId}, ${tagId})
  ON CONFLICT (id_obra, id_palabra_clave) DO NOTHING;
`;
  }
  sql += `END $$;\n`;
  return sql;
}

async function main() {
  const allowEmpty = process.argv.includes("--allow-empty-urls");
  const instrumentos = await fetchInstrumentos();
  let sql = `-- Entregado 2026-12-24 — Christmas Festival [bronces] + Río Negro [orgánico 4231]
-- Generado: ${new Date().toISOString().slice(0, 10)}

`;

  for (const work of ENTREGADO_20261224) {
    const dir = join(PARA_ACOMODAR_ROOT, work.targetFolder);
    if (!existsSync(dir)) {
      throw new Error(
        `No existe ${dir}. Corré process-entregado-20261224-local.mjs`,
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
        `  URLs faltantes (${work.targetFolder}): ${missing.map((f) => f.name).join("; ")}`,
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
      else console.log(`  ${file.name} → ${added} (${parts[parts.length - 1].nombre_archivo})`);
    }
    const inst = calculateInstrumentation(parts);
    console.log(`${work.targetFolder}: ${parts.length} particellas | ${inst}`);
    sql += workSql(work, linkDrive, parts, inst);
  }

  const out = "supabase/seed_entregado_20261224_sync.sql";
  writeFileSync(out, sql, "utf8");
  console.log(`\nSeed: ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
