/**
 * Solicitudes Natalia González 2026-12-14 (obras 4038–4042).
 * 4040 Turkish March + 4041 Yorkscher acomodadas; 4038/4042 duplicados;
 * 4039 Pathétique sin link_drive.
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

/** Brass quintet Canadian Brass / Frackenpohl — no es la Marcha Turca orquestal 2470. */
export const TURKISH_FRACKENPOHL_WORK = {
  sourceFolder: "Beethoven-Frackenpohl - Marcha Turca [quinteto de bronces]",
  targetFolder: "Beethoven-Frackenpohl - Marcha Turca [quinteto de bronces]",
  titulo: "<p>Marcha Turca [quinteto de bronces]</p>",
  workNumber: null,
  workTitle: "Marcha Turca",
  composerTag: "Beethoven-Frackenpohl",
  compositor: { apellido: "Beethoven", nombre: "Ludwig van" },
  arranger: { apellido: "Frackenpohl", nombre: "Arthur" },
  obraId: 4040,
  anio: 1986,
  duracion_segundos: 180,
  link_youtube: "https://www.youtube.com/watch?v=1NbGEnEkRkA",
  /** Carpeta copiada a Para acomodar (id estable tras rename local). */
  driveFolderId: "1_49QTHH2FgLyPS4kjmLonjep1T9cQpjP",
  /** Origen de Natalia (antes de copiar). */
  sourceDriveFolderId: "1goGIwSERT49JAi16f4J6O2VH0_FT6FWv",
  expectedPdfs: 5,
  archiveFolder: "VIENTOS\\BRONCES",
  instrumentacion: "0.0.0.0 - 1.2.1.1",
  /** Sufijo final del nombre original → instrumento canónico. */
  renameBySuffix: {
    Hrn: "Corno F",
    Tba: "Tuba",
    Tbn: "Trombón",
    Tpt1: "Trompeta Bb 1",
    Tpt2: "Trompeta Bb 2",
  },
  splits: [],
  crops: [],
};

/** Brass quintet arr. Josef Bach — PDF único partido SCORE + 5 partes. */
export const YORKSCHER_JOSEF_WORK = {
  sourceFolder: "Beethoven-Josef - Yorkscher Marsch",
  targetFolder: "Beethoven-Josef - Yorkscher Marsch",
  titulo: "<p>Yorkscher Marsch [quinteto de bronces]</p>",
  workNumber: null,
  workTitle: "Yorkscher Marsch",
  composerTag: "Beethoven-Josef",
  compositor: { apellido: "Beethoven", nombre: "Ludwig van" },
  arranger: { apellido: "Josef", nombre: "Bach" },
  obraId: 4041,
  anio: 2005,
  duracion_segundos: 90,
  link_youtube: "https://www.youtube.com/watch?v=zmaN_741m_k",
  driveFolderId: "14_GhXhYqf-jTe2tXWoF0PzEsbtK2tLL_",
  sourceFileId: "12Q294bEww6cNorrZPqGZpKK3Zt-LqYrq",
  expectedPdfs: 6,
  archiveFolder: "VIENTOS\\BRONCES",
  instrumentacion: "0.0.0.0 - 1.2.1.1",
  splits: [
    {
      pdf: "Bach Josef.pdf",
      parts: [
        { instrument: "SCORE", start: 1, end: 2 },
        { instrument: "Trompeta Bb 1", start: 3, end: 3 },
        { instrument: "Trompeta Bb 2", start: 4, end: 4 },
        { instrument: "Corno F", start: 5, end: 5 },
        { instrument: "Trombón", start: 6, end: 6 },
        { instrument: "Tuba", start: 7, end: 7 },
      ],
    },
  ],
  crops: [],
};

export const DUPLICATES = [
  {
    solicitudId: 4038,
    titulo: "Sinfonia No.5 Mov 1",
    oficialId: 2462,
    oficialTitulo: "Sinfonía Nro 5, op. 67",
    reason:
      "Duplicado de oficial #2462 (orquesta completa ya archivada con SCORE + partes). La solicitud pedía solo Mov. 1.",
  },
  {
    solicitudId: 4042,
    titulo: "Egmont Overture",
    oficialId: 2467,
    oficialTitulo: "Obertura Egmont, Op. 84",
    reason:
      "Duplicado de oficial #2467 (orquesta completa ya archivada con SCORE + partes). Comentario de la solicitud: solo tenían el score.",
  },
];

export const BLOCKED = [
  {
    solicitudId: 4039,
    titulo: 'Sonata No.8 "Pathetique" Mov 2',
    reason: "Sin link_drive ni PDFs. Arr. Masaki Itani — falta material.",
  },
];

export function driveFolderUrl(folderId) {
  return folderId ? `https://drive.google.com/open?id=${folderId}` : "";
}
