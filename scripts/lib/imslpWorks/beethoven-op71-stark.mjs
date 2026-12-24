/**
 * Beethoven / Stark — Quinteto para vientos en Mib mayor, Op. 71 (obra 4037).
 * Arreglo Robert Stark del Sexteto Op.71 para Fl, Ob, Cl, Fg, Cor.
 * Partes combinadas Anton J. Benjamin #487097 (20 pp.).
 * IMSLP: https://imslp.org/wiki/Sextet_in_E-flat_major,_Op.71_(Beethoven,_Ludwig_van)
 */
export default {
  obraId: 4037,
  categoria: "VIENTOS",
  archiveFolder: "VIENTOS\\MADERAS",
  targetFolder: "Beethoven, L. - Quinteto para vientos, Op. 71 [arr. Stark]",
  titulo:
    "<p>Quinteto para vientos en Mib mayor, Op. 71 [arr. Stark] [sin Score]</p>" +
    "<div>&nbsp; I. Adagio - Allegro</div>" +
    "<div>&nbsp; II. Adagio</div>" +
    "<div>&nbsp; III. Minuet. Quasi Allegretto - Trio</div>" +
    "<div>&nbsp; IV. Rondo. Allegro</div>",
  workTitleShort: "Quinteto para vientos",
  workNumber: "op.71",
  composerTag: "Beethoven, L",
  compositor: { apellido: "Beethoven", nombre: "Ludwig van" },
  anio: 1796,
  instrumentacion: "1.1.1.1 - 1.0.0.0",
  /** Philadelphia Woodwind Quintet (arr. wind quintet): 17:02 */
  duracion_segundos: 1022,
  /** NCPA — Sextet Op.71 (Quintet Version) */
  link_youtube: "https://www.youtube.com/watch?v=qO3qPKhCS3E",
  imslp:
    "https://imslp.org/wiki/Sextet_in_E-flat_major%2C_Op.71_(Beethoven%2C_Ludwig_van)",
  driveFolderId: "1dxyc-GKkDO5nKuasejGMq_-gAfQuxsZa",
  catalogMatch: ["%Sextet in E-flat major%", "%Op.71%", "%Beethoven%"],
  observacionesExtra:
    "Arreglo Robert Stark del Sexteto Op.71 para flauta, oboe, clarinete, fagot y corno. Partes combinadas Anton J. Benjamin #487097. Sin SCORE de la versión Stark en IMSLP.",
  extraSql: (id) => `  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT ${id}, c.id, 'arreglador'
  FROM compositores c
  WHERE c.apellido = 'Stark' AND c.nombre = 'Robert'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;`,
  downloads: [{ id: 487097, file: "IMSLP487097-Parts.pdf" }],
  /** OCR headers: Fl 1–4, Ob 5–8, Cl Bb 9–12, Fg 13–16, Cor Eb 17–20. */
  splits: [
    {
      pdf: "IMSLP487097-Parts.pdf",
      parts: [
        { instrument: "Flauta", start: 1, end: 4 },
        { instrument: "Oboe", start: 5, end: 8 },
        { instrument: "Clarinete Bb", start: 9, end: 12 },
        { instrument: "Fagot", start: 13, end: 16 },
        { instrument: "Corno Eb", start: 17, end: 20 },
      ],
    },
  ],
  wholes: [],
};
