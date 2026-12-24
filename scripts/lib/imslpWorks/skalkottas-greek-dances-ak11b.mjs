/**
 * Skalkottas — Cinco danzas griegas, AK 11b, arr. Walter Goehr para cuerdas (obra 4075).
 * Edición tipografiada Pablo Borzone 2022 (CC BY-NC 4.0): score #786805 + partes #786800–#786804.
 * Incluye contrabajo; la scan Universal 1956 no publica parte de bajos.
 * IMSLP: https://imslp.org/wiki/5_Greek_Dances,_AK_11b_(Skalkottas,_Nikos)
 */
export default {
  obraId: 4075,
  categoria: "CUERDAS",
  archiveFolder: "CUERDAS",
  targetFolder: "Skalkottas, N. - Cinco danzas griegas, AK 11b",
  titulo:
    "<p>Cinco danzas griegas, AK 11b</p>" +
    "<div>&nbsp; I. Epirotikos</div>" +
    "<div>&nbsp; II. Kretikos</div>" +
    "<div>&nbsp; III. Tsamikos</div>" +
    "<div>&nbsp; IV. Arkadikos</div>" +
    "<div>&nbsp; V. Kleftikos</div>",
  workTitleShort: "Cinco danzas griegas",
  workNumber: "AK 11b",
  composerTag: "Skalkottas, N",
  compositor: { apellido: "Skalkottas", nombre: "Nikos" },
  anio: 1946,
  instrumentacion: "Str",
  /** IMSLP Average Duration: 10-12 minutes */
  duracion_segundos: 660,
  /** Kypros Markou / Sinfonietta Cracovia, Kraków Philharmonic Hall */
  link_youtube: "https://www.youtube.com/watch?v=21-6ZgK4XwQ",
  imslp: "https://imslp.org/wiki/5_Greek_Dances%2C_AK_11b_(Skalkottas%2C_Nikos)",
  driveFolderId: "14SBGRPbjKwicvpTkZIzURdX-BnodHutG",
  catalogMatch: ["%5 Greek Dances%", "%AK 11b%", "%Skalkottas%"],
  observacionesExtra:
    "Arreglo de Walter Goehr para orquesta de cuerdas (Universal Edition 1956). Edición tipografiada Pablo Borzone 2022 (CC BY-NC 4.0) #786805 + partes #786800–#786804. Portada de cada PDF excluida. Temporada 2027 P10 y P17.",
  extraSql: (id) => `
  INSERT INTO compositores (apellido, nombre)
  SELECT 'Goehr', 'Walter'
  WHERE NOT EXISTS (
    SELECT 1 FROM compositores WHERE apellido = 'Goehr' AND coalesce(nombre, '') = 'Walter'
  );

  UPDATE obras SET
    id_arreglador = (SELECT id FROM compositores WHERE apellido = 'Goehr' AND nombre = 'Walter' LIMIT 1)
  WHERE id = ${id};

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT ${id}, c.id, 'arreglador'
  FROM compositores c
  WHERE c.apellido = 'Goehr' AND c.nombre = 'Walter'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;`,
  downloads: [
    { id: 786805, file: "IMSLP786805-SCORE.pdf" },
    { id: 786800, file: "IMSLP786800-Violin1.pdf" },
    { id: 786801, file: "IMSLP786801-Violin2.pdf" },
    { id: 786802, file: "IMSLP786802-Viola.pdf" },
    { id: 786803, file: "IMSLP786803-Cello.pdf" },
    { id: 786804, file: "IMSLP786804-Bass.pdf" },
  ],
  splits: [],
  wholes: [
    { pdf: "IMSLP786805-SCORE.pdf", instrument: "SCORE" },
    { pdf: "IMSLP786800-Violin1.pdf", instrument: "Violín 1" },
    { pdf: "IMSLP786801-Violin2.pdf", instrument: "Violín 2" },
    { pdf: "IMSLP786802-Viola.pdf", instrument: "Viola" },
    { pdf: "IMSLP786803-Cello.pdf", instrument: "Violoncello" },
    { pdf: "IMSLP786804-Bass.pdf", instrument: "Contrabajo" },
  ],
};
