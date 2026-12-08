/**
 * Glinka — Jota Aragonesa / Caprice brillant (G. ii3).
 * IMSLP: https://imslp.org/wiki/Jota_Aragonesa_(Glinka,_Mikhail)
 * Partes Kalmus/Belaieff A1489 (#789976–789991) + alternativas Musik1602
 * (cornos en Fa, trompetas en Sib, trombón 2 clave de Fa).
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

export function driveFolderUrl(id) {
  return id ? `https://drive.google.com/open?id=${id}` : "";
}

export const GLINKA_JOTA_WORK = {
  obraId: 3932,
  targetFolder: "Glinka, M. - Jota Aragonesa",
  /** IMSLP: Key E-flat major, G.ii3, 1 movimiento. */
  titulo: "<p>Jota Aragonesa en Mib mayor, G. ii3</p>",
  workTitleShort: "Jota Aragonesa",
  workNumber: "G.ii3",
  composerTag: "Glinka, M",
  compositor: { apellido: "Glinka", nombre: "Mikhail" },
  compositorId: 872,
  anio: 1845,
  /** ~9′ (Wikipedia / grabaciones Svetlanov ~9:10–9:16). */
  duracion_segundos: 540,
  link_youtube: null,
  imslp: "https://imslp.org/wiki/Jota_Aragonesa_(Glinka,_Mikhail)",
  driveFolderId:
    process.env.GLINKA_JOTA_DRIVE_FOLDER_ID ||
    "1ypg7pqtvdeoip954NzrfSzkggp2YZWDb",
  observacionesExtra:
    "Kalmus/Belaieff A1489 (Rimsky-Korsakov/Glazunov). Trompetas originales en Mib + alt. Sib; cornos 1y3/2y4 en Mib + alt. Corno F 1/2; Trombón 2 + alt. clave de Fa (Musik1602 CC-BY-SA).",
  splits: [
    {
      pdf: "IMSLP789977-PMLP29833-01_Glinka-Jota_-_Flute_1-2.pdf",
      parts: [
        { instrument: "Flauta 1", start: 1, end: 3 },
        { instrument: "Flauta 2", start: 4, end: 6 },
      ],
    },
    {
      pdf: "IMSLP789978-PMLP29833-02_Glinka-Jota_-_Oboe_1-2.pdf",
      parts: [
        { instrument: "Oboe 1", start: 1, end: 4 },
        { instrument: "Oboe 2", start: 5, end: 7 },
      ],
    },
    {
      pdf: "IMSLP789979-PMLP29833-03_Glinka-Jota_-_Clarinet_1-2.pdf",
      parts: [
        { instrument: "Clarinete Bb 1", start: 1, end: 4 },
        { instrument: "Clarinete Bb 2", start: 5, end: 7 },
      ],
    },
    {
      pdf: "IMSLP789980-PMLP29833-04_Glinka-Jota_-_Bassoon_1-2.pdf",
      parts: [
        { instrument: "Fagot 1", start: 1, end: 4 },
        { instrument: "Fagot 2", start: 5, end: 7 },
      ],
    },
    {
      pdf: "IMSLP789981-PMLP29833-05_Glinka-Jota_-_Horn_1-4.pdf",
      parts: [
        { instrument: "Corno Eb 1y3", start: 1, end: 3 },
        { instrument: "Corno Eb 2y4", start: 4, end: 6 },
      ],
    },
    {
      pdf: "IMSLP789982-PMLP29833-06_Glinka-Jota_-_Trumpet_1-2.pdf",
      parts: [
        { instrument: "Trompeta Eb 1", start: 1, end: 2 },
        { instrument: "Trompeta Eb 2", start: 3, end: 4 },
      ],
    },
    {
      pdf: "IMSLP789983-PMLP29833-07_Glinka-Jota_-_Trombone_1-3,_Tuba.pdf",
      parts: [
        { instrument: "Trombón 1", start: 1, end: 2 },
        { instrument: "Trombón 2", start: 3, end: 4 },
        { instrument: "Trombón 3", start: 5, end: 6 },
        { instrument: "Tuba", start: 7, end: 8 },
      ],
    },
    {
      pdf: "IMSLP789985-PMLP29833-09_Glinka-Jota_-_Percussion.pdf",
      parts: [
        { instrument: "Perc Platillo", start: 1, end: 2 },
        { instrument: "Perc Castañuelas", start: 3, end: 3 },
        { instrument: "Perc Bombo", start: 4, end: 5 },
      ],
    },
  ],
  crops: [
    {
      pdf: "IMSLP789986-PMLP29833-10_Glinka-Jota_-_Harp.pdf",
      instrument: "Arpa",
      start: 2,
      end: 6,
    },
  ],
  wholes: [
    {
      pdf: "IMSLP789976-PMLP29833-Glinka-Jota_-_Conductor_Score.pdf",
      instrument: "SCORE",
    },
    {
      pdf: "IMSLP789984-PMLP29833-08_Glinka-Jota_-_Timpani.pdf",
      instrument: "Perc Timbal",
    },
    {
      pdf: "IMSLP789987-PMLP29833-11_Glinka-Jota_-_Violins_I.pdf",
      instrument: "Violín 1",
    },
    {
      pdf: "IMSLP789988-PMLP29833-12_Glinka-Jota_-_Violins_II.pdf",
      instrument: "Violín 2",
    },
    {
      pdf: "IMSLP789989-PMLP29833-13_Glinka-Jota_-_Violas.pdf",
      instrument: "Viola",
    },
    {
      pdf: "IMSLP789990-PMLP29833-14_Glinka-Jota_-_Cellos.pdf",
      instrument: "Violoncello",
    },
    {
      pdf: "IMSLP789991-PMLP29833-15_Glinka-Jota_-_Basses.pdf",
      instrument: "Contrabajo",
    },
    {
      pdf: "IMSLP1029272-PMLP29833-Glinka-JotaAragonesa-Horn1_inF.pdf",
      instrument: "Corno F 1",
    },
    {
      pdf: "IMSLP1029273-PMLP29833-Glinka-JotaAragonesa-Horn2_inF.pdf",
      instrument: "Corno F 2",
    },
    {
      pdf: "IMSLP1029274-PMLP29833-Glinka-JotaAragonesa-Trumpet_1inB.pdf",
      instrument: "Trompeta Bb 1",
    },
    {
      pdf: "IMSLP1029275-PMLP29833-Glinka-JotaAragonesa-Trumpet_2inB.pdf",
      instrument: "Trompeta Bb 2",
    },
    {
      pdf: "IMSLP1029276-PMLP29833-Glinka-JotaAragonesa-Posaune2_BassSchluessel.pdf",
      instrument: "Trombón F 2",
    },
  ],
};
