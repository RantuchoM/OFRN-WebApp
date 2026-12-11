/**
 * Sync Elgar Concierto Violoncello Op. 85 → obra 3939.
 *   node scripts/generate-elgar-cello-op85-sync.mjs
 *   node scripts/generate-elgar-cello-op85-sync.mjs --allow-empty-urls
 */
import { existsSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { calculateInstrumentation } from "./lib/calculateInstrumentation.mjs";
import {
  appendSeedPartsFromFile,
  collapseSameChairTranspositions,
} from "./lib/drivePartMatcher.mjs";
import {
  ELGAR_CELLO_OP85_WORK,
  PARA_ACOMODAR_FOLDER_ID,
  PARA_ACOMODAR_ROOT,
  driveFolderUrl,
} from "./lib/elgarCelloOp85Catalog.mjs";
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
  if (ELGAR_CELLO_OP85_WORK.driveFolderId) {
    return ELGAR_CELLO_OP85_WORK.driveFolderId;
  }
  const files = await listFolder(driveFolderUrl(PARA_ACOMODAR_FOLDER_ID));
  const needle = foldName(ELGAR_CELLO_OP85_WORK.targetFolder);
  const hit = files.find(
    (f) =>
      String(f.mimeType || "").includes("folder") &&
      foldName(f.name) === needle,
  );
  if (!hit?.id) {
    throw new Error(
      `Drive no lista «${ELGAR_CELLO_OP85_WORK.targetFolder}». Esperá File Stream.`,
    );
  }
  return hit.id;
}

async function main() {
  const allowEmpty = process.argv.includes("--allow-empty-urls");
  const work = ELGAR_CELLO_OP85_WORK;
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
  // Fl 2 dobla piccolo → orgánico OFRN con (Picc); solista Vc.
  const inst =
    "Vc - 2(Picc).2.2.2 - 4.2.3.1 - Timp - Str";
  console.log(`→ ${collapsed.length} partes | ${inst}`);
  console.log(`  (calculateInstrumentation: ${calculateInstrumentation(collapsed)})`);

  if (!work.link_youtube) {
    throw new Error("Falta link_youtube (regla: siempre agregar YouTube fiable)");
  }
  const yt = `'${sqlEscape(work.link_youtube)}'`;
  const obs = work.observacionesExtra
    ? `ORQUESTA — ${work.targetFolder}. ${work.observacionesExtra}`
    : `ORQUESTA — ${work.targetFolder}.`;

  let sql = `-- Elgar — Concierto para Violoncello en mi menor, Op. 85 → obra ${work.obraId}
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
    link_youtube = ${yt},
    link_imslp = COALESCE(NULLIF(link_imslp, ''), '${sqlEscape(work.imslp || "")}'),
    estado = 'Oficial'
  WHERE id = ${work.obraId};

  UPDATE imslp_catalog SET
    id_obra_ofrn = ${work.obraId},
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = ${work.obraId}
     OR (imslp_page_title ILIKE '%Cello Concerto%' AND imslp_page_title ILIKE '%Op.85%' AND imslp_page_title ILIKE '%Elgar%');

  DELETE FROM obras_particellas WHERE id_obra = ${work.obraId};
`;
  for (const p of collapsed) {
    const isSolo =
      p.es_solista ||
      /solo/i.test(p.nombre_archivo || "") ||
      /solo/i.test(p.nombre_archivo_full || "");
    sql += `
  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (${work.obraId}, '${sqlEscape(p.id_instrumento)}', '${sqlEscape(p.nombre_archivo)}', '${sqlEscape(p.url_archivo)}', ${isSolo ? "true" : "false"});
`;
  }
  sql += `
  UPDATE obras_particellas SET nota_organico = 'Picc'
  WHERE id_obra = ${work.obraId} AND nombre_archivo = 'Flauta 2';
END $$;
`;

  const out = "supabase/seed_elgar_cello_op85_sync.sql";
  writeFileSync(out, sql, "utf8");
  console.log(`Seed: ${out}`);
  console.log(`Drive folder id: ${driveId}`);
  console.log(`YouTube: ${work.link_youtube}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
