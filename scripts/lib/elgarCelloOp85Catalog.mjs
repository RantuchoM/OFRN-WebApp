/**
 * Elgar — Concierto para Violoncello en mi menor, Op. 85 (obra 3939).
 * Score Novello/Eulenburg #22192 + solo Novello #31083 + OPP Kalmus #45002–#45012.
 * IMSLP: https://imslp.org/wiki/Cello_Concerto,_Op.85_(Elgar,_Edward)
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

export function driveFolderUrl(id) {
  return id ? `https://drive.google.com/open?id=${id}` : "";
}

export const ELGAR_CELLO_OP85_WORK = {
  obraId: 3939,
  targetFolder: "Elgar, E. - Concierto Violoncello, Op. 85",
  titulo:
    "<p>Concierto para Violoncello en mi menor, Op. 85</p>" +
    "<div>&nbsp; I. Adagio; Moderato</div>" +
    "<div>&nbsp; II. Lento; Allegro molto</div>" +
    "<div>&nbsp; III. Adagio</div>" +
    "<div>&nbsp; IV. Allegro; Moderato; Allegro, ma non troppo; Poco più lento; Adagio</div>",
  workTitleShort: "Concierto Violoncello",
  workNumber: "op.85",
  composerTag: "Elgar, E",
  compositor: { apellido: "Elgar", nombre: "Edward" },
  anio: 1919,
  /** IMSLP Average Duration 28′ */
  duracion_segundos: 1680,
  /** Jacqueline du Pré / LSO / Barbirolli (1965), completa ~30′ */
  link_youtube: "https://www.youtube.com/watch?v=XwMON0FsAaA",
  imslp:
    "https://imslp.org/wiki/Cello_Concerto%2C_Op.85_(Elgar%2C_Edward)",
  driveFolderId: "1xrF7HJ1zraa0Jne8uCNMrds5u2Mm7elv",
  observacionesExtra:
    "Novello/Eulenburg score #22192 + solo Novello #31083 + Orchestra Parts Project Kalmus (#45002–#45012, timp #19804, Vc tutti #27944). Fl 2 dobla piccolo. Clarinetes en La; trompas en Fa; trompetas en Do.",
  splits: [
    {
      pdf: "IMSLP45002-Flute.pdf",
      parts: [
        { instrument: "Flauta 1", start: 1, end: 6 },
        { instrument: "Flauta 2", start: 7, end: 11 },
      ],
    },
    {
      pdf: "IMSLP45003-Oboe.pdf",
      parts: [
        { instrument: "Oboe 1", start: 1, end: 5 },
        { instrument: "Oboe 2", start: 6, end: 10 },
      ],
    },
    {
      pdf: "IMSLP45004-Clarinet.pdf",
      parts: [
        { instrument: "Clarinete A 1", start: 1, end: 7 },
        { instrument: "Clarinete A 2", start: 8, end: 14 },
      ],
    },
    {
      pdf: "IMSLP45005-Bassoon.pdf",
      parts: [
        { instrument: "Fagot 1", start: 1, end: 7 },
        { instrument: "Fagot 2", start: 8, end: 13 },
      ],
    },
    {
      pdf: "IMSLP45006-Horn.pdf",
      parts: [
        { instrument: "Corno F 1", start: 1, end: 6 },
        { instrument: "Corno F 2", start: 7, end: 12 },
        { instrument: "Corno F 3", start: 13, end: 16 },
        { instrument: "Corno F 4", start: 17, end: 20 },
      ],
    },
    {
      pdf: "IMSLP45007-Trumpet.pdf",
      parts: [
        { instrument: "Trompeta C 1", start: 1, end: 4 },
        { instrument: "Trompeta C 2", start: 5, end: 8 },
      ],
    },
    {
      pdf: "IMSLP45008-TromboneTuba.pdf",
      parts: [
        { instrument: "Trombón 1", start: 1, end: 4 },
        { instrument: "Trombón 2", start: 5, end: 8 },
        { instrument: "Trombón 3", start: 9, end: 12 },
        { instrument: "Tuba", start: 13, end: 16 },
      ],
    },
  ],
  crops: [],
  wholes: [
    { pdf: "IMSLP22192-SCORE.pdf", instrument: "SCORE" },
    { pdf: "IMSLP31083-CelloSolo.pdf", instrument: "Violoncello Solo" },
    { pdf: "IMSLP19804-Timpani.pdf", instrument: "Perc Timbal" },
    { pdf: "IMSLP45009-Violin1.pdf", instrument: "Violín 1" },
    { pdf: "IMSLP45010-Violin2.pdf", instrument: "Violín 2" },
    { pdf: "IMSLP45011-Viola.pdf", instrument: "Viola" },
    { pdf: "IMSLP27944-Cello.pdf", instrument: "Violoncello" },
    { pdf: "IMSLP45012-Bass.pdf", instrument: "Contrabajo" },
  ],
};
