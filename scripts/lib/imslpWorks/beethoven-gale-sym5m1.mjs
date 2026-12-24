/**
 * Beethoven / Gale — Sinfonía Nro. 5 Mov. 1 [quinteto de bronces] (obra 4038).
 * Arr. Jack Gale (Cimarron / Canadian Brass store). PDF único Parts.pdf
 * (Drive file 1FY_-8gKU-lW8bsvuqLq8uu0Tb4SNQGdv) → 5 partes, sin SCORE en el origen.
 * Distinta de la orquesta completa #2462.
 */
export default {
  obraId: 4038,
  categoria: "VIENTOS",
  archiveFolder: "VIENTOS\\BRONCES",
  targetFolder: "Beethoven-Gale - Sinfonía Nro 5 Mov 1 [quinteto de bronces]",
  titulo:
    "<p>Sinfonía Nro. 5 en do menor, Op. 67 — I. Allegro con brio [quinteto de bronces]</p>",
  workTitleShort: "Sinfonía Nro 5 Mov 1",
  workNumber: null,
  composerTag: "Beethoven-Gale",
  compositor: { apellido: "Beethoven", nombre: "Ludwig van" },
  anio: 1808,
  instrumentacion: "0.0.0.0 - 1.2.1.1",
  /** YouTube ya en solicitud: Leandro Cardoso brass quintet 6:28 */
  duracion_segundos: 388,
  link_youtube: "https://www.youtube.com/watch?v=8-dB3eLXjOE",
  imslp: null,
  driveFolderId: "1AT9LFqJKThETzvu4mxCVnTuq8-9XptSB",
  catalogMatch: [],
  observacionesExtra:
    "Arr. Jack Gale para quinteto de bronces (Parts.pdf Natalia). Distinta de orquesta completa #2462. Sin SCORE en el origen. 2 Tpt Bb, Corno F, Trombón, Tuba.",
  extraSql: (id) => `  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT ${id}, c.id, 'arreglador'
  FROM compositores c
  WHERE c.apellido = 'Gale' AND c.nombre = 'Jack'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;`,
  /** Ya bajado desde Drive; sin fetch IMSLP. */
  downloads: [],
  splits: [
    {
      pdf: "Parts.pdf",
      parts: [
        { instrument: "Trompeta Bb 1", start: 1, end: 4 },
        { instrument: "Trompeta Bb 2", start: 5, end: 8 },
        { instrument: "Corno F", start: 9, end: 12 },
        { instrument: "Trombón", start: 13, end: 16 },
        { instrument: "Tuba", start: 17, end: 20 },
      ],
    },
  ],
  wholes: [],
};
