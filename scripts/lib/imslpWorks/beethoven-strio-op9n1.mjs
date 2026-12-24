/**
 * Beethoven — Trío de cuerdas en Sol mayor, Op. 9 Nro. 1 (obra 4063).
 * Ediciones elegidas en WorkForm (`obras.partitura_imslp`):
 *   Score Breitkopf und Härtel 1862: #51934 (D-Mbs) + #974105 (M.kowalski49, 2025)
 *   Partes Hofmeister ca.1808 (Sibley, extracto No. 1) #475810–#475812
 * IMSLP: https://imslp.org/wiki/String_Trio_in_G_major,_Op.9_No.1_(Beethoven,_Ludwig_van)
 */
export default {
  obraId: 4063,
  categoria: "CUERDAS",
  archiveFolder: "CUERDAS",
  targetFolder: "Beethoven, L. - Trío de cuerdas en Sol mayor, Op. 9 Nro. 1",
  titulo:
    "<p>Trío de cuerdas en Sol mayor, Op. 9 Nro. 1</p>" +
    "<div>&nbsp; I. Adagio - Allegro con brio</div>" +
    "<div>&nbsp; II. Adagio ma non tanto e cantabile</div>" +
    "<div>&nbsp; III. Scherzo. Allegro - Trio</div>" +
    "<div>&nbsp; IV. Presto</div>",
  workTitleShort: "Trío de cuerdas",
  workNumber: "op.9 nro.1",
  composerTag: "Beethoven, L",
  compositor: { apellido: "Beethoven", nombre: "Ludwig van" },
  anio: 1798,
  instrumentacion: "Str",
  /** IMSLP Average Duration: 28 minutes */
  duracion_segundos: 1680,
  /** CMS Lincoln Center: Stella Chen, Paul Neubauer, David Requiro (Alice Tully Hall, 2022), 28:11 */
  link_youtube: "https://www.youtube.com/watch?v=i50HuiophPg",
  imslp:
    "https://imslp.org/wiki/String_Trio_in_G_major%2C_Op.9_No.1_(Beethoven%2C_Ludwig_van)",
  driveFolderId: "1_sqvfuTm3g55_DwA-3SYW4KNgEUOuzYf",
  catalogMatch: ["%String Trio in G major%", "%Op.9 No.1%", "%Beethoven%"],
  observacionesExtra:
    "Score Breitkopf und Härtel 1862 #51934 (D-Mbs) y #974105 (M.kowalski49, 2025). Partes Hofmeister ca.1808 (Sibley, extracto No. 1) #475810–#475812. Ediciones elegidas en la solicitud.",
  downloads: [
    { id: 51934, file: "IMSLP51934-SCORE.pdf" },
    { id: 974105, file: "IMSLP974105-SCORE.pdf" },
    { id: 475810, file: "IMSLP475810-Violin.pdf" },
    { id: 475811, file: "IMSLP475811-Viola.pdf" },
    { id: 475812, file: "IMSLP475812-Cello.pdf" },
  ],
  splits: [
    {
      pdf: "IMSLP475810-Violin.pdf",
      parts: [{ instrument: "Violín", start: 3, end: 10 }],
    },
  ],
  wholes: [
    { pdf: "IMSLP974105-SCORE.pdf", instrument: "SCORE" },
    { pdf: "IMSLP475811-Viola.pdf", instrument: "Viola" },
    { pdf: "IMSLP475812-Cello.pdf", instrument: "Violoncello" },
  ],
};
