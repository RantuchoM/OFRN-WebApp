/**
 * Dvořák — Czech Suite / Suite Checa en Re mayor, Op. 39 (obra 3938).
 * Score Sibley Schlesinger #219276 + partes Luck's reprint first edition #407944–#407962.
 * IMSLP: https://imslp.org/wiki/Czech_Suite,_Op.39_(Dvořák,_Antonín)
 */
export const PARA_ACOMODAR_ROOT =
  process.env.PARA_ACOMODAR_ROOT ||
  "H:\\Mi unidad\\Archivo General OFRN\\Para acomodar";

export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";

export function driveFolderUrl(id) {
  return id ? `https://drive.google.com/open?id=${id}` : "";
}

export const DVORAK_CZECH_SUITE_WORK = {
  obraId: 3938,
  targetFolder: "Dvorak, A. - Czech Suite, Op. 39",
  titulo:
    "<p>Suite Checa en Re mayor, Op. 39</p>" +
    "<div>&nbsp; I. Preludium (Pastorale). Allegro moderato</div>" +
    "<div>&nbsp; II. Polka. Allegretto grazioso</div>" +
    "<div>&nbsp; III. Sousedská (Minuet). Allegro giusto</div>" +
    "<div>&nbsp; IV. Romance. Andante con moto</div>" +
    "<div>&nbsp; V. Finale (Furiant). Presto</div>",
  workTitleShort: "Czech Suite",
  workNumber: "op.39",
  composerTag: "Dvorak, A",
  compositor: { apellido: "Dvorak", nombre: "Antonin" },
  anio: 1879,
  /** IMSLP Average Duration 23′ */
  duracion_segundos: 1380,
  /** Completa ~23′ con partitura (symphony7526) */
  link_youtube: "https://www.youtube.com/watch?v=PrfoPv-FHgY",
  imslp:
    "https://imslp.org/wiki/Czech_Suite%2C_Op.39_(Dvo%C5%99%C3%A1k%2C_Anton%C3%ADn)",
  driveFolderId: "1wwIArZSCYwWEpTdUCVnWFjliQjupPFDp",
  observacionesExtra:
    "Schlesinger first edition (Luck's 05437 partes #407944–#407962 + score Sibley #219276). Clarinetes Bb/A; trompas crooks D/F; trompetas en Re. EH solo en Romance.",
  splits: [],
  crops: [
    {
      pdf: "IMSLP219276-SCORE.pdf",
      instrument: "SCORE",
      start: 3,
      end: 69,
    },
  ],
  wholes: [
    { pdf: "IMSLP407944-Flute1.pdf", instrument: "Flauta 1" },
    { pdf: "IMSLP407945-Flute2.pdf", instrument: "Flauta 2" },
    { pdf: "IMSLP407946-Oboe1.pdf", instrument: "Oboe 1" },
    { pdf: "IMSLP407947-Oboe2.pdf", instrument: "Oboe 2" },
    { pdf: "IMSLP407948-EnglishHorn.pdf", instrument: "Ob EH" },
    { pdf: "IMSLP407949-Clarinet1.pdf", instrument: "Clarinete Bb 1" },
    { pdf: "IMSLP407950-Clarinet2.pdf", instrument: "Clarinete Bb 2" },
    { pdf: "IMSLP407951-Bassoon1.pdf", instrument: "Fagot 1" },
    { pdf: "IMSLP407952-Bassoon2.pdf", instrument: "Fagot 2" },
    { pdf: "IMSLP407953-Horn1.pdf", instrument: "Corno D 1" },
    { pdf: "IMSLP407954-Horn2.pdf", instrument: "Corno D 2" },
    { pdf: "IMSLP407955-Trumpet1.pdf", instrument: "Trompeta D 1" },
    { pdf: "IMSLP407956-Trumpet2.pdf", instrument: "Trompeta D 2" },
    { pdf: "IMSLP407957-Timpani.pdf", instrument: "Perc Timbal" },
    { pdf: "IMSLP407958-Violin1.pdf", instrument: "Violín 1" },
    { pdf: "IMSLP407959-Violin2.pdf", instrument: "Violín 2" },
    { pdf: "IMSLP407960-Viola.pdf", instrument: "Viola" },
    { pdf: "IMSLP407961-Cello.pdf", instrument: "Violoncello" },
    { pdf: "IMSLP407962-Bass.pdf", instrument: "Contrabajo" },
  ],
};
