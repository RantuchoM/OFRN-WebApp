/**
 * Dvořák — Sinfonía Nro. 6 en Re mayor, Op. 60 (obra 3931).
 * Score Simrock #26977 + partes Orchestra Parts Project (#43262–#27318, #19923).
 * IMSLP: https://imslp.org/wiki/Symphony_No.6,_Op.60_(Dvořák,_Antonín)
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

/** Carpeta padre «Para acomodar». */
export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

export function driveFolderUrl(id) {
  return id ? `https://drive.google.com/open?id=${id}` : "";
}

export const DVORAK_SYM6_WORK = {
  obraId: 3931,
  targetFolder: "Dvorak, A. - Sinfonia Nro 6, Op. 60",
  titulo:
    "<p>Sinfonía Nro. 6 en Re mayor, Op. 60</p>" +
    "<div>&nbsp; I. Allegro non tanto</div>" +
    "<div>&nbsp; II. Adagio</div>" +
    "<div>&nbsp; III. Scherzo (Furiant). Presto</div>" +
    "<div>&nbsp; IV. Finale. Allegro con spirito</div>",
  workTitleShort: "Sinfonia Nro 6",
  workNumber: "op.60",
  composerTag: "Dvorak, A",
  compositor: { apellido: "Dvorak", nombre: "Antonin" },
  anio: 1880,
  /** Average Duration IMSLP: 43′ */
  duracion_segundos: 2580,
  link_youtube: "https://www.youtube.com/watch?v=GhY7kcmt4mw",
  imslp: "https://imslp.org/wiki/Symphony_No.6,_Op.60_(Dvo%C5%99%C3%A1k,_Anton%C3%ADn)",
  driveFolderId: "1LobFyDEB-w_uPAQsHF0fFqdMy2L25QV-",
  observacionesExtra:
    "Simrock/Kalmus OPP. Fl 1 dobla piccolo (sin PDF aparte). Clarinetes en La; trompas crooks D/E/F/Bb; trompetas en Re. Vc+Cb comparten hoja (misma página → dos particellas).",
  splits: [
    {
      pdf: "IMSLP43262-Flute.pdf",
      parts: [
        { instrument: "Flauta 1", start: 1, end: 9 },
        { instrument: "Flauta 2", start: 10, end: 17 },
      ],
    },
    {
      pdf: "IMSLP43263-Oboe.pdf",
      parts: [
        { instrument: "Oboe 1", start: 1, end: 10 },
        { instrument: "Oboe 2", start: 11, end: 19 },
      ],
    },
    {
      pdf: "IMSLP20013-Clarinet.pdf",
      parts: [
        { instrument: "Clarinete A 1", start: 1, end: 10 },
        { instrument: "Clarinete A 2", start: 11, end: 19 },
      ],
    },
    {
      pdf: "IMSLP43264-Bassoon.pdf",
      parts: [
        { instrument: "Fagot 1", start: 1, end: 11 },
        { instrument: "Fagot 2", start: 12, end: 21 },
      ],
    },
    {
      pdf: "IMSLP43265-Horn.pdf",
      parts: [
        { instrument: "Corno D 1", start: 1, end: 8 },
        { instrument: "Corno D 2", start: 9, end: 16 },
        { instrument: "Corno E 3", start: 17, end: 23 },
        { instrument: "Corno E 4", start: 24, end: 30 },
      ],
    },
    {
      pdf: "IMSLP43266-Trumpet.pdf",
      parts: [
        { instrument: "Trompeta D 1", start: 1, end: 5 },
        { instrument: "Trompeta D 2", start: 6, end: 10 },
      ],
    },
    {
      pdf: "IMSLP43267-TromboneTuba.pdf",
      parts: [
        { instrument: "Trombón 1", start: 1, end: 4 },
        { instrument: "Trombón 2", start: 5, end: 8 },
        { instrument: "Trombón 3", start: 9, end: 12 },
        { instrument: "Tuba", start: 13, end: 16 },
      ],
    },
    {
      // Misma hoja grabada: violoncello y contrabajo juntos.
      pdf: "IMSLP27318-CelloBass.pdf",
      parts: [
        { instrument: "Violoncello", start: 1, end: 23 },
        { instrument: "Contrabajo", start: 1, end: 23 },
      ],
    },
  ],
  crops: [
    {
      pdf: "IMSLP26977-SCORE.pdf",
      instrument: "SCORE",
      start: 3,
      end: 140,
    },
  ],
  wholes: [
    { pdf: "IMSLP19923-Timpani.pdf", instrument: "Perc Timbal" },
    { pdf: "IMSLP43268-Violin1.pdf", instrument: "Violín 1" },
    { pdf: "IMSLP43269-Violin2.pdf", instrument: "Violín 2" },
    { pdf: "IMSLP43270-Viola.pdf", instrument: "Viola" },
  ],
};
