/**
 * Tres solicitudes 2026-12-01 con carpeta Drive → Para acomodar.
 * 3927 Danzón No 2 (Márquez / Van Hof, brass + perc)
 * 3928 Puttin' on the Ritz (Berlin / Roberts, brass quintet)
 * 3929 A Christmas Festival [sexteto] (Anderson)
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

export const DANZON_WORK = {
  sourceFolder: "Márquez-Van Hof - Danzón No 2",
  targetFolder: "Márquez-Van Hof - Danzón No 2",
  titulo: "<p>Danzón No. 2 [brass + perc]</p>",
  workNumber: null,
  workTitle: "Danzón No 2",
  composerTag: "Márquez-Van Hof",
  compositor: { apellido: "Márquez", nombre: "Arturo" },
  arranger: { apellido: "Christopher", nombre: "Van Hof" },
  obraId: 3927,
  anio: 1995,
  duracion_segundos: 540,
  link_youtube: "https://www.youtube.com/watch?v=vPz-37N2mGU",
  driveFolderId: "1Xqbpxk_pJphZPdi2nO_4y87tpSk-WYlq",
  /** Percusión viene en subcarpeta; el process la aplana. */
  flattenSubdirs: true,
  expectedPdfs: 10,
  splits: [],
  crops: [],
};

export const PUTTIN_WORK = {
  sourceFolder: "Berlin-Roberts - Puttin on the Ritz",
  targetFolder: "Berlin-Roberts - Puttin' on the Ritz",
  titulo: "<p>Puttin' on the Ritz [quinteto de bronces]</p>",
  workNumber: null,
  workTitle: "Puttin' on the Ritz",
  composerTag: "Berlin-Roberts",
  compositor: { apellido: "Berlin", nombre: "Irving" },
  arranger: { apellido: "Stephen", nombre: "Roberts" },
  obraId: 3928,
  anio: 1990,
  duracion_segundos: 190,
  link_youtube: "https://www.youtube.com/watch?v=oQVR-fnyM3o",
  driveFolderId: "1NbY4MuU4CPUAyvMoepYe_NKwOV6c5dMF",
  sourcePdf: "755700642-Puttin-on-the-Ritz-brass-quintet.pdf",
  expectedPdfs: 7,
  /** p1 portada; p2–8 SCORE; p9–11 Tpt1; p12–14 Tpt2; p15–17 Hn; p18–20 Tbn; p21–23 Tuba; p24–25 Finger Snap */
  splits: [
    {
      pdf: "755700642-Puttin-on-the-Ritz-brass-quintet.pdf",
      parts: [
        { instrument: "SCORE", start: 2, end: 8 },
        { instrument: "Trompeta Bb 1", start: 9, end: 11 },
        { instrument: "Trompeta Bb 2", start: 12, end: 14 },
        { instrument: "Corno F", start: 15, end: 17 },
        { instrument: "Trombón", start: 18, end: 20 },
        { instrument: "Tuba", start: 21, end: 23 },
        { instrument: "Percusión", start: 24, end: 25 },
      ],
    },
  ],
  crops: [],
};

export const CHRISTMAS_SEXTETO_WORK = {
  sourceFolder: "Anderson, L. - Christmas Festival",
  targetFolder: "Anderson, L. - Christmas Festival [sexteto]",
  titulo: "<p>A Christmas Festival [sexteto]</p>",
  workNumber: null,
  workTitle: "Christmas Festival",
  composerTag: "Anderson, L",
  compositor: { apellido: "Anderson", nombre: "Leroy" },
  arranger: null,
  obraId: 3929,
  anio: 1950,
  duracion_segundos: 400,
  link_youtube: "https://www.youtube.com/watch?v=Ap3r9Us5HJo",
  driveFolderId: "17_eS02PNuBfRH79cLVZqcbGT0e3atrOR",
  expectedPdfs: 7,
  /** MASTER → SCORE al renombrar vía normalizeInstrumentLabel / extract */
  renameHints: {
    "A_Christmas_Festival-MASTER.pdf": "SCORE",
  },
  splits: [],
  crops: [],
};

export const SOLICITUDES_20261201 = [
  DANZON_WORK,
  PUTTIN_WORK,
  CHRISTMAS_SEXTETO_WORK,
];

export function driveFolderUrl(folderId) {
  return folderId ? `https://drive.google.com/open?id=${folderId}` : "";
}
