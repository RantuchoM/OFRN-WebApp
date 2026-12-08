/**
 * Kondo — Super Mario Theme Song [cuarteto de vientos]
 * Fuente: Downloads (PDFs MuseScore + .mscz) → Para acomodar
 * (`link_drive` directo, sin copiar_carpeta_a_archivo).
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

export const KONDO_MARIO_SOURCE_DEFAULT =
  process.env.KONDO_MARIO_SOURCE || "C:\\Users\\marti\\Downloads";

export const KONDO_MARIO_WORK = {
  key: "kondo-mario-wind-quartet",
  sourceFolder: "Downloads",
  targetFolder: "Kondo, K. - Super Mario Theme Song [cuarteto de vientos]",
  titulo: "Super Mario Theme Song [cuarteto de vientos]",
  workNumber: null,
  composerTag: "Kondo, K",
  compositor: { apellido: "Kondo", nombre: "Koji" },
  arranger: null,
  action: "insert",
  obraId: 3935,
  driveFolderId:
    process.env.KONDO_MARIO_DRIVE_FOLDER_ID ||
    "1fOz1Z021_8BPFFz50QJHmNNbedORU4Y1",
  anio: 1985,
  splits: [],
  crops: [],
  observaciones:
    "Para acomodar — Kondo, K. - Super Mario Theme Song [cuarteto de vientos]. Cuarteto de maderas (Flauta, Oboe, Clarinete Bb, Fagot) + SCORE. MuseScore (.mscz) incluido.",
  durationQueryHint: "Koji Kondo Super Mario Theme Song wind quartet",
  sourcePdfs: [
    "Super Mario Theme Song - Wind Quartet.pdf",
    "Super Mario Theme Song - Wind Quartet-Flute.pdf",
    "Super Mario Theme Song - Wind Quartet-Oboe.pdf",
    "Super Mario Theme Song - Wind Quartet-Bb_Clarinet.pdf",
    "Super Mario Theme Song - Wind Quartet-Bassoon.pdf",
  ],
  sourceExtras: [
    "Super Mario Theme Song - Wind Quartet.mscz",
    "Super Mario Theme Song.mscz",
  ],
  renames: [
    {
      pdf: "Super Mario Theme Song - Wind Quartet-Flute.pdf",
      instrument: "Flauta",
    },
    {
      pdf: "Super Mario Theme Song - Wind Quartet-Oboe.pdf",
      instrument: "Oboe",
    },
    {
      pdf: "Super Mario Theme Song - Wind Quartet-Bb_Clarinet.pdf",
      instrument: "Clarinete Bb",
    },
    {
      pdf: "Super Mario Theme Song - Wind Quartet-Bassoon.pdf",
      instrument: "Fagot",
    },
    {
      pdf: "Super Mario Theme Song - Wind Quartet.pdf",
      instrument: "SCORE",
    },
  ],
  extraRenames: [
    {
      from: "Super Mario Theme Song - Wind Quartet.mscz",
      to: "Super Mario Theme Song [cuarteto de vientos] - Kondo, K.mscz",
    },
    {
      from: "Super Mario Theme Song.mscz",
      to: "Super Mario Theme Song - Kondo, K.mscz",
    },
  ],
};

export function driveFolderUrl(id) {
  if (!id) return "";
  return `https://drive.google.com/open?id=${id}`;
}
