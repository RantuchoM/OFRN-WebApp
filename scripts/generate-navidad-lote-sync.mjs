/**
 * Seed: Carol of the Bells, Jingle Bells, Palladio, Noche de Paz (cuarteto), Deck the Halls.
 * Carpetas ya canónicas en Para acomodar.
 */
import { writeFileSync } from "fs";
import { appendSeedPartsFromFile } from "./lib/drivePartMatcher.mjs";
import {
  buildSeedSql,
  fetchInstrumentos,
  listFolder,
  personKey,
  personVarSafe,
  sleep,
} from "./lib/repertoireSeedUtils.mjs";

const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";
const driveFolderUrl = (id) => `https://drive.google.com/open?id=${id}`;

const WORKS = [
  {
    folderName: "Leontovych, M. - Carol of the Bells",
    folderId: "1yKtIATfp7QM94KdwyQniyS8ArD1mx4J8",
    titulo:
      "<p>Carol of the Bells, para Cuarteto de Cuerdas</p>",
    compositors: [{ apellido: "Leontovych", nombre: "Mykola" }],
    arranger: { apellido: "Naughtin", nombre: "Matthew" },
    anio: 1914,
    duracion_segundos: null,
    instrumentacion: "Str",
    observaciones:
      "Para acomodar — Cuarteto (Leontovych / arr. Matthew Naughtin). SCORE + Vn1, Vn2, Va, Vc.",
    expectedPdfs: 5,
  },
  {
    folderName: "Pierpont, J. - Jingle Bells",
    folderId: "1oh69oNAEfyskP7UgWy96p9JSf89B7m-D",
    titulo: "<p>Jingle Bells, para Cuerdas</p>",
    compositors: [{ apellido: "Pierpont", nombre: "James" }],
    arranger: null,
    anio: 1857,
    duracion_segundos: null,
    instrumentacion: "Str",
    observaciones:
      "Para acomodar — Cuerdas. Dos atriles de Violín 1 (·1 y ·2), Vn2, Va, Vc, Cb + SCORE.",
    expectedPdfs: 7,
  },
  {
    folderName: "Jenkins, K. - Palladio",
    folderId: "1u6ERxXloXl416YjEg4gfKWUF-1rjzxwr",
    titulo:
      "<p>Palladio</p><div>&nbsp; I. Allegretto</div><div>&nbsp; II. Largo</div><div>&nbsp; III. Vivace</div>",
    compositors: [{ apellido: "Jenkins", nombre: "Karl" }],
    arranger: null,
    anio: 1995,
    duracion_segundos: 960,
    instrumentacion: "Str",
    observaciones:
      "Para acomodar — Concerto grosso para cuerdas (Boosey & Hawkes). SCORE (sin portada) + Vn1, Vn2, Va, Vc, Cb. Duración ~16′ (Boosey).",
    expectedPdfs: 6,
  },
  {
    folderName: "Gruber, F.X. - Noche de Paz (cuarteto)",
    folderId: "1vBYY2QQivCN_toemFI09tAhulTo-0iLX",
    titulo: "<p>Noche de Paz, para Cuarteto de Cuerdas</p>",
    compositors: [{ apellido: "Gruber", nombre: "Franz Xavier" }],
    arranger: { apellido: "Kono", nombre: "Masayuki" },
    anio: 1818,
    duracion_segundos: null,
    instrumentacion: "Str",
    observaciones:
      "Para acomodar — Cuarteto Free-scores (arr. Masayuki Kono / MK2011). SCORE sin portada + Vn1, Vn2, Va, Vc.",
    expectedPdfs: 5,
  },
  {
    folderName: "Tradicional - Deck the Halls",
    folderId: "1nEa4YR_ciD50FB2_XCv1KcUj7XwZAwiu",
    titulo: "<p>Deck the Halls, para Cuerdas</p>",
    compositors: [],
    arranger: null,
    anio: null,
    duracion_segundos: null,
    instrumentacion: "Str",
    observaciones:
      "Para acomodar — Solo SCORE (orquesta de cuerdas con contrabajo). Partes pendientes: sillas vacías Vn1, Vn2, Va, Vc, Cb listas para cargar.",
    expectedPdfs: 1,
    placeholders: [
      { id_instrumento: "01", nombre_archivo: "Violín 1" },
      { id_instrumento: "01", nombre_archivo: "Violín 2" },
      { id_instrumento: "02", nombre_archivo: "Viola" },
      { id_instrumento: "03", nombre_archivo: "Violoncello" },
      { id_instrumento: "04", nombre_archivo: "Contrabajo" },
    ],
    estado: "Solicitud",
  },
];

function foldName(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

async function listPdfs(folderId, minCount) {
  const url = driveFolderUrl(folderId);
  for (let attempt = 1; attempt <= 16; attempt += 1) {
    const files = (await listFolder(url)).filter((f) =>
      /\.pdf$/i.test(f.name || ""),
    );
    console.log(`  ${folderId}: intento ${attempt}, ${files.length} PDF`);
    if (files.length >= minCount) return files;
    await sleep(4000);
  }
  throw new Error(`Drive no lista ${minCount} PDF en ${folderId}`);
}

async function main() {
  const instrumentos = await fetchInstrumentos();
  const workData = [];

  for (const w of WORKS) {
    console.log("\n==", w.folderName);
    const driveFiles = await listPdfs(w.folderId, w.expectedPdfs);
    const parts = [];
    for (const f of driveFiles) {
      const before = parts.length;
      appendSeedPartsFromFile(
        parts,
        {
          name: f.name,
          webViewLink:
            f.webViewLink ||
            `https://drive.google.com/file/d/${f.id}/view?usp=drivesdk`,
          id: f.id,
        },
        instrumentos,
      );
      if (parts.length === before) console.warn("  Sin match:", f.name);
    }
    for (const ph of w.placeholders || []) {
      parts.push({
        id_instrumento: ph.id_instrumento,
        nombre_archivo: ph.nombre_archivo,
        // Marcador: el post-proceso del SQL lo convierte a NULL real.
        url_archivo: "__NULL__",
        es_solista: false,
      });
    }
    workData.push({
      titulo: w.titulo,
      compositors: w.compositors,
      arranger: w.arranger,
      anio: w.anio,
      duracion_segundos: w.duracion_segundos,
      instrumentacion: w.instrumentacion,
      observaciones: w.observaciones,
      link_drive: driveFolderUrl(w.folderId),
      parts,
      estado: w.estado || "Oficial",
    });
    console.log("  partes", parts.map((p) => p.nombre_archivo).join(", "));
  }

  // buildSeedSql always inserts Oficial; patch Deck afterwards + custom INSERT for estado.
  const resolveArrangerVar = (w) =>
    w.arranger ? `_id_arr_${personVarSafe(personKey(w.arranger))}` : "NULL";

  let sql = buildSeedSql({
    outComment:
      "-- Lote navidad cuerdas: Carol / Jingle / Palladio / Noche cuarteto / Deck the Halls",
    workData,
    resolveArrangerVar,
    tagName: "Navidad",
  });

  sql = sql.replace(/, '__NULL__', false\);/g, ", NULL, false);");

  // Force Deck estado Solicitud after insert
  sql += `
UPDATE obras SET estado = 'Solicitud'
WHERE observaciones LIKE 'Para acomodar — Solo SCORE (orquesta de cuerdas con contrabajo).%'
  AND estado <> 'Solicitud';
`;

  // Gruber: prefer existing Franz Xavier id if nombre differs from Xaver
  writeFileSync("supabase/seed_navidad_lote_cuerdas_sync.sql", sql, "utf8");
  console.log("\nEscrito supabase/seed_navidad_lote_cuerdas_sync.sql");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
