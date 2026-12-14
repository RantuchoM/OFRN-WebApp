/**
 * Liszt — Orpheus, S. 98 (poema sinfónico Nro. 4; obra 4043, solicitud IMSLP).
 * Score #60495 (Franz Liszt-Stiftung / Breitkopf 1908) — misma edición que las partes
 * Serenissima #695705–#695718 (reimpresión Liszt-Stiftung 1908). Más compatible que
 * Eulenburg #05656 o Symphonische Dichtungen #112762/#82602.
 * IMSLP: https://imslp.org/wiki/Orpheus,_S.98_(Liszt,_Franz)
 */
export default {
  obraId: 4043,
  categoria: "ORQUESTA",
  archiveFolder: "ORQUESTA\\Liszt, Franz",
  targetFolder: "Liszt, F. - Orpheus, S. 98",
  titulo: "<p>Orpheus, S. 98</p>",
  workTitleShort: "Orpheus",
  workNumber: "S.98",
  composerTag: "Liszt, F",
  compositor: { apellido: "Liszt", nombre: "Franz" },
  anio: 1854,
  instrumentacion: "3(Picc).3(EH).2.2 - 4.2.3.1 - Timp - 2Hp - Str",
  /** Haitink / London Philharmonic (Decca) 10:59; IMSLP sin Average Duration fija */
  duracion_segundos: 659,
  /** Bernard Haitink / London Philharmonic Orchestra */
  link_youtube: "https://www.youtube.com/watch?v=budSyYjt5cw",
  imslp: "https://imslp.org/wiki/Orpheus%2C_S.98_(Liszt%2C_Franz)",
  driveFolderId: "1cGEyO1mx2ls72XVaynXcVXX2vOXANC80",
  catalogMatch: ["%Orpheus%S.98%", "%Liszt%"],
  observacionesExtra:
    "Score #60495 (Liszt-Stiftung / Breitkopf 1908) + partes Serenissima #695705–#695718 (misma edición). Clarinetes en La; cornos F 1/3/4 y C 2; trompetas en Sib. Combinados divididos a sillas.",
  downloads: [
    { id: 60495, file: "IMSLP60495-SCORE.pdf" },
    { id: 695705, file: "IMSLP695705-Flute.pdf" },
    { id: 695706, file: "IMSLP695706-Oboe.pdf" },
    { id: 695707, file: "IMSLP695707-Clarinet.pdf" },
    { id: 695708, file: "IMSLP695708-Bassoon.pdf" },
    { id: 695709, file: "IMSLP695709-Horn.pdf" },
    { id: 695710, file: "IMSLP695710-Trumpet.pdf" },
    { id: 695711, file: "IMSLP695711-TromboneTuba.pdf" },
    { id: 695712, file: "IMSLP695712-Timpani.pdf" },
    { id: 695713, file: "IMSLP695713-Harp.pdf" },
    { id: 695714, file: "IMSLP695714-Violin1.pdf" },
    { id: 695715, file: "IMSLP695715-Violin2.pdf" },
    { id: 695716, file: "IMSLP695716-Viola.pdf" },
    { id: 695717, file: "IMSLP695717-Cello.pdf" },
    { id: 695718, file: "IMSLP695718-Bass.pdf" },
  ],
  /** Rangos por OCR (encabezados alemanes Serenissima / Liszt-Stiftung). */
  splits: [
    {
      pdf: "IMSLP60495-SCORE.pdf",
      parts: [{ instrument: "SCORE", start: 2, end: 34 }],
    },
    {
      pdf: "IMSLP695705-Flute.pdf",
      parts: [
        { instrument: "Fl Piccolo", start: 1, end: 1 },
        { instrument: "Flauta 1", start: 2, end: 3 },
        { instrument: "Flauta 2", start: 4, end: 5 },
      ],
    },
    {
      pdf: "IMSLP695706-Oboe.pdf",
      parts: [
        { instrument: "Oboe 1", start: 1, end: 2 },
        { instrument: "Oboe 2", start: 3, end: 3 },
        { instrument: "Ob EH", start: 4, end: 4 },
      ],
    },
    {
      pdf: "IMSLP695707-Clarinet.pdf",
      parts: [
        { instrument: "Clarinete A 1", start: 1, end: 2 },
        { instrument: "Clarinete A 2", start: 3, end: 4 },
      ],
    },
    {
      pdf: "IMSLP695708-Bassoon.pdf",
      parts: [
        { instrument: "Fagot 1", start: 1, end: 2 },
        { instrument: "Fagot 2", start: 3, end: 4 },
      ],
    },
    {
      pdf: "IMSLP695709-Horn.pdf",
      parts: [
        { instrument: "Corno F 1", start: 1, end: 2 },
        { instrument: "Corno C 2", start: 3, end: 4 },
        { instrument: "Corno F 3", start: 5, end: 5 },
        { instrument: "Corno F 4", start: 6, end: 6 },
      ],
    },
    {
      pdf: "IMSLP695710-Trumpet.pdf",
      parts: [
        { instrument: "Trompeta Bb 1", start: 1, end: 1 },
        { instrument: "Trompeta Bb 2", start: 2, end: 2 },
      ],
    },
    {
      pdf: "IMSLP695711-TromboneTuba.pdf",
      parts: [
        { instrument: "Trombón 1", start: 1, end: 1 },
        { instrument: "Trombón 2", start: 2, end: 2 },
        { instrument: "Trombón Bajo", start: 3, end: 3 },
        { instrument: "Tuba", start: 4, end: 4 },
      ],
    },
    {
      pdf: "IMSLP695713-Harp.pdf",
      parts: [
        { instrument: "Arpa 1", start: 1, end: 4 },
        { instrument: "Arpa 2", start: 5, end: 8 },
      ],
    },
  ],
  wholes: [
    { pdf: "IMSLP695712-Timpani.pdf", instrument: "Perc Timbal" },
    { pdf: "IMSLP695714-Violin1.pdf", instrument: "Violín 1" },
    { pdf: "IMSLP695715-Violin2.pdf", instrument: "Violín 2" },
    { pdf: "IMSLP695716-Viola.pdf", instrument: "Viola" },
    { pdf: "IMSLP695717-Cello.pdf", instrument: "Violoncello" },
    { pdf: "IMSLP695718-Bass.pdf", instrument: "Contrabajo" },
  ],
};
