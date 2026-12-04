/**
 * Borodin — En las estepas del Asia Central (obra 3926).
 * Partes tipográficas Richard Steele Bobo (CC0) + SCORE #1016329.
 * IMSLP: https://imslp.org/wiki/In_the_Steppes_of_Central_Asia_(Borodin,_Aleksandr)
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

export function driveFolderUrl(id) {
  return id ? `https://drive.google.com/open?id=${id}` : "";
}

export const BORODIN_ESTEPAS_WORK = {
  obraId: 3926,
  targetFolder: "Borodin, A. - En las estepas del Asia Central",
  titulo:
    "<p>En las estepas del Asia Central</p>" +
    "<div>&nbsp; Allegretto con moto</div>",
  workTitleShort: "En las estepas del Asia Central",
  workNumber: null,
  composerTag: "Borodin, A",
  compositor: { apellido: "Borodin", nombre: "Aleksandr" },
  anio: 1880,
  /** IMSLP Average Duration 7–8′; solicitud ya tenía 480 */
  duracion_segundos: 480,
  link_youtube: "https://www.youtube.com/watch?v=_W2aQf8Lb5M",
  imslp:
    "https://imslp.org/wiki/In_the_Steppes_of_Central_Asia_(Borodin,_Aleksandr)",
  driveFolderId: "1GBslOuvf6ak4f2RS95pEC1SAS-YNHlF4",
  observacionesExtra:
    "Tipografía Richard Steele Bobo (CC0, IMSLP). Clarinetes en La; trompas y trompetas en Fa. Sin tuba.",
  splits: [],
  crops: [],
  wholes: [
    { pdf: "IMSLP1016329-SCORE.pdf", instrument: "SCORE" },
    { pdf: "IMSLP1016445-Flute1.pdf", instrument: "Flauta 1" },
    { pdf: "IMSLP1016446-Flute2.pdf", instrument: "Flauta 2" },
    { pdf: "IMSLP1016447-Oboe.pdf", instrument: "Oboe" },
    { pdf: "IMSLP1016448-EnglishHorn.pdf", instrument: "Ob EH" },
    { pdf: "IMSLP1016449-Clarinet1.pdf", instrument: "Clarinete A 1" },
    { pdf: "IMSLP1016450-Clarinet2.pdf", instrument: "Clarinete A 2" },
    { pdf: "IMSLP1016451-Bassoon1.pdf", instrument: "Fagot 1" },
    { pdf: "IMSLP1016452-Bassoon2.pdf", instrument: "Fagot 2" },
    { pdf: "IMSLP1016453-Horn1.pdf", instrument: "Corno F 1" },
    { pdf: "IMSLP1016454-Horn2.pdf", instrument: "Corno F 2" },
    { pdf: "IMSLP1016455-Horn3.pdf", instrument: "Corno F 3" },
    { pdf: "IMSLP1016456-Horn4.pdf", instrument: "Corno F 4" },
    { pdf: "IMSLP1016457-Trumpet1.pdf", instrument: "Trompeta F 1" },
    { pdf: "IMSLP1016458-Trumpet2.pdf", instrument: "Trompeta F 2" },
    { pdf: "IMSLP1016459-Trombone1.pdf", instrument: "Trombón 1" },
    { pdf: "IMSLP1016460-Trombone2.pdf", instrument: "Trombón 2" },
    { pdf: "IMSLP1016461-Trombone3.pdf", instrument: "Trombón 3" },
    { pdf: "IMSLP1016337-Timpani.pdf", instrument: "Perc Timbal" },
    { pdf: "IMSLP1016338-Violin1.pdf", instrument: "Violín 1" },
    { pdf: "IMSLP1016339-Violin2.pdf", instrument: "Violín 2" },
    { pdf: "IMSLP1016340-Viola.pdf", instrument: "Viola" },
    { pdf: "IMSLP1016341-Cello.pdf", instrument: "Violoncello" },
    { pdf: "IMSLP1016342-Bass.pdf", instrument: "Contrabajo" },
  ],
};
