/**
 * Schoenberg — Notturno para cuerdas y arpa (obra 3941).
 * Score + partes tipografiadas Luca Albanese (CC BY-NC-SA 4.0, 2019) #593958–#593965.
 * Se sirven desde el espejo imslp.eu (imslp.org da 404 en /files/imglnks/euimg/...).
 * IMSLP: https://imslp.org/wiki/Notturno_for_Harp_and_Strings_(Schoenberg,_Arnold)
 */
export default {
  obraId: 3941,
  categoria: "ORQUESTA",
  archiveFolder: "CUERDAS",
  targetFolder: "Schoenberg, A. - Notturno",
  titulo: "<p>Notturno para Cuerdas y Arpa</p>",
  workTitleShort: "Notturno",
  workNumber: null,
  composerTag: "Schoenberg, A",
  compositor: { apellido: "Schoenberg", nombre: "Arnold" },
  anio: 1896,
  instrumentacion: "Vn - Hp - Str",
  /** IMSLP Average Duration 4 minutes */
  duracion_segundos: 240,
  /** Oslo Philharmonic (canal oficial), 3:40 */
  link_youtube: "https://www.youtube.com/watch?v=AOMrINN56sw",
  imslp: "https://imslp.org/wiki/Notturno_for_Harp_and_Strings_(Schoenberg%2C_Arnold)",
  driveFolderId: "1Nl8t_7_oXlUp540rWYlzOZqTGKk0EldM",
  catalogMatch: ["Notturno for Harp and Strings%", "%Schoenberg%"],
  observacionesExtra:
    "Notturno / Adagio para cuerdas y arpa (1895-96). Edición tipografiada Luca Albanese 2019 (CC BY-NC-SA 4.0) #593958–#593965, sobre el manuscrito. Violín solista.",
  /** La fila se importó con un link de Google (parámetros &ved=… en el título): limpiar. */
  extraSql: (id) => `  UPDATE imslp_catalog SET
    imslp_page_title = 'Notturno for Harp and Strings (Schoenberg, Arnold)',
    imslp_url = 'https://imslp.org/wiki/Notturno_for_Harp_and_Strings_(Schoenberg%2C_Arnold)',
    work_title = 'Notturno for Harp and Strings',
    composer_label = 'Schoenberg, Arnold',
    composer_apellido = 'Schoenberg',
    composer_nombre = 'Arnold',
    id_compositor = (SELECT id FROM compositores WHERE apellido = 'Schoenberg' AND nombre = 'Arnold' LIMIT 1)
  WHERE id_obra_solicitada = ${id} AND imslp_page_title LIKE 'Notturno for Harp and Strings%&ved=%';`,
  downloads: [
    { id: 593958, file: "IMSLP593958-SCORE.pdf" },
    { id: 593959, file: "IMSLP593959-ViolinSolo.pdf" },
    { id: 593965, file: "IMSLP593965-Harp.pdf" },
    { id: 593960, file: "IMSLP593960-Violin1.pdf" },
    { id: 593961, file: "IMSLP593961-Violin2.pdf" },
    { id: 593962, file: "IMSLP593962-Viola.pdf" },
    { id: 593963, file: "IMSLP593963-Cello.pdf" },
    { id: 593964, file: "IMSLP593964-Bass.pdf" },
  ],
  splits: [],
  wholes: [
    { pdf: "IMSLP593958-SCORE.pdf", instrument: "SCORE" },
    { pdf: "IMSLP593959-ViolinSolo.pdf", instrument: "Violín Solo" },
    { pdf: "IMSLP593965-Harp.pdf", instrument: "Arpa" },
    { pdf: "IMSLP593960-Violin1.pdf", instrument: "Violín 1" },
    { pdf: "IMSLP593961-Violin2.pdf", instrument: "Violín 2" },
    { pdf: "IMSLP593962-Viola.pdf", instrument: "Viola" },
    { pdf: "IMSLP593963-Cello.pdf", instrument: "Violoncello" },
    { pdf: "IMSLP593964-Bass.pdf", instrument: "Contrabajo" },
  ],
};
