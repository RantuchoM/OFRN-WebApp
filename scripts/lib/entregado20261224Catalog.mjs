/**
 * Entregas 2026-12-24 (estado Entregado → acomodar).
 * 3930 A Christmas Festival [bronces] (Anderson / Lema)
 * 4051 Río Negro [orgánico 4231] (Lema)
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

export const ARCHIVO_ROOT =
  process.env.ARCHIVO_GENERAL_ROOT || "H:\\Mi unidad\\Archivo General OFRN";

export const CHRISTMAS_BRASS_WORK = {
  sourceFolder: "Anderson-Lema - A Christmas Festival",
  targetFolder: "Anderson-Lema - A Christmas Festival [bronces]",
  titulo: "<p>A Christmas Festival [bronces]</p>",
  workNumber: null,
  workTitle: "A Christmas Festival",
  composerTag: "Anderson-Lema",
  compositor: { apellido: "Anderson", nombre: "Leroy" },
  arranger: { apellido: "Lema", nombre: "Germán" },
  obraId: 3930,
  duracion_segundos: 304,
  link_youtube: "https://www.youtube.com/watch?v=kB9OTFqMCs4",
  link_imslp:
    "https://imslp.org/wiki/A_Christmas_Festival_(Anderson%2C_Leroy)",
  driveFolderId: "1-W2aJ-UMlsERBBhlyqNec9PsxPbyLxb5",
  archiveFolder: "VIENTOS\\BRONCES",
  expectedPdfs: 6,
  tagIds: [43, 69],
  observaciones:
    "Para acomodar — Anderson-Lema - A Christmas Festival [bronces]. Quinteto de bronces (2 Tpt Bb, Corno F, Tbn, Tuba) + SCORE. Distinta de orquesta 1999 y sexteto 3929.",
  renames: [
    { pdf: "SCORE - A Christmas Festival - Anderson-Lema.pdf", instrument: "SCORE" },
    {
      pdf: "Trompeta en Bb1 - A Christmas Festival - Anderson-Lema.pdf",
      instrument: "Trompeta Bb 1",
    },
    {
      pdf: "Trompeta en Bb2 - A Christmas Festival - Anderson-Lema.pdf",
      instrument: "Trompeta Bb 2",
    },
    { pdf: "Corno en F - A Christmas Festival - Anderson-Lema.pdf", instrument: "Corno F" },
    { pdf: "Trombón - A Christmas Festival - Anderson-Lema.pdf", instrument: "Trombón" },
    { pdf: "Tuba - A Christmas Festival - Anderson-Lema.pdf", instrument: "Tuba" },
  ],
};

export const RIO_NEGRO_4231_WORK = {
  sourceFolder: "Lema, G. - Río Negro",
  targetFolder: "Lema, G. - Río Negro [orgánico 4231]",
  titulo: "<p>Río Negro [orgánico 4231]</p>",
  workNumber: null,
  workTitle: "Río Negro",
  composerTag: "Lema, G",
  compositor: { apellido: "Lema", nombre: "Germán" },
  arranger: { apellido: "Lema", nombre: "Germán" },
  obraId: 4051,
  duracion_segundos: 276,
  link_youtube: null,
  link_imslp: null,
  driveFolderId: "1My8MCHG3lOkk-kSuu3Zc8MmcNwTVorqk",
  archiveFolder: "BIG BAND",
  expectedPdfs: 15,
  tagIds: [8, 33],
  observaciones:
    "Para acomodar — Lema, G. - Río Negro [orgánico 4231]. 4 Cor, 2 Tpt, 3 Tbn, Tuba, Saxo Alto, Órgano, Batería, Congas + SCORE. Distinta de 3049 y 3050.",
  renames: [
    {
      pdf: "SCORE - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "SCORE",
    },
    {
      pdf: "Saxo Alto - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Saxo Alto",
    },
    {
      pdf: "Trompeta 1 en Bb - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Trompeta Bb 1",
    },
    {
      pdf: "Trompeta 2 en Bb - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Trompeta Bb 2",
    },
    {
      pdf: "Corno en F 1 - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Corno F 1",
    },
    {
      pdf: "Corno en F 2 - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Corno F 2",
    },
    {
      pdf: "Corno en F 3 - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Corno F 3",
    },
    {
      pdf: "Corno en F 4 - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Corno F 4",
    },
    {
      pdf: "Trombón 1 - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Trombón 1",
    },
    {
      pdf: "Trombón 2 - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Trombón 2",
    },
    {
      pdf: "Trombón Bajo - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Trombón Bajo",
    },
    { pdf: "Tuba - Río Negro orgánico 4231 - Lema-Lema.pdf", instrument: "Tuba" },
    {
      pdf: "Órgano - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Órgano",
    },
    {
      pdf: "Perc Batería - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Perc Batería",
    },
    {
      pdf: "Perc Congas - Río Negro orgánico 4231 - Lema-Lema.pdf",
      instrument: "Perc Congas",
    },
  ],
};

export const ENTREGADO_20261224 = [CHRISTMAS_BRASS_WORK, RIO_NEGRO_4231_WORK];

export function driveFolderUrl(id) {
  if (!id) return "";
  return `https://drive.google.com/open?id=${id}`;
}
