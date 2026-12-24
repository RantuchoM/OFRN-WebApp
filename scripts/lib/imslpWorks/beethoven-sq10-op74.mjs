/**
 * Beethoven — Cuarteto de cuerdas Nro. 10 en Mib mayor, Op. 74 (obra 4060).
 * Ediciones elegidas en WorkForm (`obras.partitura_imslp`):
 *   Score Henle 1968 (Paul Mies) #886260 — PMLP5044-Beethoven_SQ_74_HN.pdf
 *   Partes Schott ca.1867 (Sibley) #182354–#182357
 * IMSLP: https://imslp.org/wiki/String_Quartet_No.10,_Op.74_(Beethoven,_Ludwig_van)
 */
export default {
  obraId: 4060,
  categoria: "CUERDAS",
  archiveFolder: "CUERDAS",
  targetFolder: "Beethoven, L. - Cuarteto de cuerdas Nro. 10, Op. 74",
  titulo:
    "<p>Cuarteto de cuerdas Nro. 10 en Mib mayor, Op. 74</p>" +
    "<div>&nbsp; I. Poco adagio - Allegro</div>" +
    "<div>&nbsp; II. Adagio ma non troppo</div>" +
    "<div>&nbsp; III. Presto - Più presto quasi prestissimo</div>" +
    "<div>&nbsp; IV. Allegretto con variazioni</div>",
  workTitleShort: "Cuarteto de cuerdas Nro 10",
  workNumber: "op.74",
  composerTag: "Beethoven, L",
  compositor: { apellido: "Beethoven", nombre: "Ludwig van" },
  anio: 1809,
  instrumentacion: "Str",
  /** IMSLP Average Duration: 30 minutes */
  duracion_segundos: 1800,
  /** Danish String Quartet, Festival Wissembourg 2014, 32:30 */
  link_youtube: "https://www.youtube.com/watch?v=exMaWKVcCEs",
  imslp:
    "https://imslp.org/wiki/String_Quartet_No.10%2C_Op.74_(Beethoven%2C_Ludwig_van)",
  driveFolderId: "1oYr2RAq9HZQRraUM3ap98jj2KsmwL7aN",
  catalogMatch: ["%String Quartet No.10%", "%Op.74%", "%Beethoven%"],
  observacionesExtra:
    "Score Henle 1968 (Paul Mies) #886260. Partes Schott ca.1867 (Sibley) #182354–#182357. Ediciones elegidas en la solicitud.",
  downloads: [
    { id: 886260, file: "IMSLP886260-SCORE.pdf" },
    { id: 182354, file: "IMSLP182354-Violin1.pdf" },
    { id: 182355, file: "IMSLP182355-Violin2.pdf" },
    { id: 182356, file: "IMSLP182356-Viola.pdf" },
    { id: 182357, file: "IMSLP182357-Cello.pdf" },
  ],
  splits: [],
  wholes: [
    { pdf: "IMSLP886260-SCORE.pdf", instrument: "SCORE" },
    { pdf: "IMSLP182354-Violin1-crop.pdf", instrument: "Violín 1" },
    { pdf: "IMSLP182355-Violin2-crop.pdf", instrument: "Violín 2" },
    { pdf: "IMSLP182356-Viola-crop.pdf", instrument: "Viola" },
    { pdf: "IMSLP182357-Cello.pdf", instrument: "Violoncello" },
  ],
};
