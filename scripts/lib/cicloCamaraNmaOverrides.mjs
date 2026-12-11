/**
 * Overrides por fila del catálogo NMA (clave = id de `cicloCamaraNmaCatalog.json`).
 * Los lotes por orgánico agregan acá lo que el PDF/la carpeta documentan y el pipeline
 * no puede inferir. NO inventar: cada dato debe salir del PDF, de la partitura o del audio.
 *
 * Campos soportados:
 *  - titulo:        reemplaza el título normalizado de programa (texto plano, sin HTML)
 *  - tituloSufijo:  se agrega al título de `obras` (desambigua obras homónimas, p. ej. « [metales]»)
 *  - movimientos:   ["I. Allegro", …] → <div>&nbsp; I. Allegro</div> en `obras.titulo`
 *  - formacion:     tokens de FORMACION_TOKENS (Vn,Va,Vc,Cb,Fl,Ob,Cl,Fg,Cor,Tpt,Tbn,Tba,Perc,Mar,Vib,Xil,Bom,Pno,Sax)
 *                   o `null` si la formación no se puede confirmar sin ver la partitura
 *  - instrumentacion: string literal (gana sobre `formacion`)
 *  - notaOrganico:  { "<instrumento normalizado>": "texto" } → obras_particellas.nota_organico
 *  - comentarios:   texto interno extra (obras.comentarios)
 *  - scoreFile:     nombre exacto del PDF que debe ser SCORE cuando hay varios candidatos
 *  - ignorarArchivos: nombres de archivo a no tocar ni cargar
 *  - sinMaterial:   true fuerza material_estado = 'sin_material'
 *  - duracionSegundos: fuerza `obras.duracion_segundos` (y quita `duracion_aproximada`); se usa al tomar la duración del audio
 *                   (ver bloque «DURACIONES» al final del archivo)
 */
// Decisión del usuario (2026-12-11): el audio de OTRA formación (misma obra/estructura arreglada para otro orgánico) vale como
// referencia auditiva y deja de contarse como «sin audio». Segmento interno estándar (no duplicar): metales-01, vientos-20,
// percusion-03, percusion-11 (Artistn) y quinteto_cuerdas-08.
export const AUDIO_OTRA_FORMACION = "[interno] audio de otra formación (referencia auditiva)";
// Decisión del usuario (2026-12-11): «vale el MIDI» como referencia para el músico (estrenos de la OFRN). Mixtures (vientos-13, obra 3970:
// su mp3 es un render MIDI) cuenta como audio de referencia válido, igual que Tierra (percusion-01); ya no se reclama grabación real.
export const AUDIO_MIDI_REF = "[interno] audio de referencia generado desde MIDI";

export const OVERRIDES = {
  // --- Quinteto NOA: dos versiones distintas (metales / maderas) → dos obras
  "metales-01": {
    // La obra ya está en la BD (id 3064: mismo compositor, 1.2.1.1 metales, 12', movimientos, 5 particellas y SCORE en su carpeta Drive).
    reutilizarObra: 3064,
    tituloSufijo: "[metales]",
    formacion: ["Tpt", "Tpt", "Cor", "Tbn", "Tba"],
    comentarios: "Versión para 2 trompetas, corno, trombón y tuba. Distinta de la versión para quinteto de vientos (vientos-20).",
    notasCatalogo: ["los «links Youtube» de la carpeta del PDF son de la versión para quinteto de clarinetes (Quinteto de clarinetes de Buenos Aires, canal Fernando Lerman, 2016; I 3:57, II 4:01, III 4:11 = 12:09; públicos): verificados y cargados en link_youtube como referencia auditiva (2026-12-11)", AUDIO_OTRA_FORMACION],
  },
  "vientos-20": {
    noArchivar: "mismo título «Quinteto NOA» con otro orgánico (obra 3064, versión para metales)",
    tituloSufijo: "(versión para vientos)",
    comentarios: "Versión para quinteto de vientos. Distinta de la versión para metales (metales-01; en la BD es la obra 3064, que tiene partes de 2 trompetas, corno, trombón y tuba).",
    notasCatalogo: ["Versión para vientos; la obra 3064 «Quinteto NOA» de la BD es la versión para metales (no se reutiliza)", "[interno] los «links Youtube» de la carpeta del PDF son de la versión para quinteto de clarinetes (Quinteto de clarinetes de Buenos Aires, canal Fernando Lerman, 2016; I 3:57, II 4:01, III 4:11 = 12:09; públicos): verificados y cargados en link_youtube como referencia auditiva (2026-12-11)", AUDIO_OTRA_FORMACION],
  },

  // --- Material incompleto documentado en el PDF
  "quinteto_cuerdas-04": { scoreFile: "TODO ERA VUELO EN NUESTRA TIERRA- QUINTET- SCORE GENERAL A4.pdf" },

  // --- LOTE CUERDAS (fase 2)
  // Diz, Cuarteto de cuerdas (2004, rev. 2018): misma obra que obras.id 3173 (Str, 16', SCORE + 4 partes ya cargadas)
  "cuarteto_cuerdas-11": { reutilizarObra: 3173 },
  // Enrique: misma obra que obras.id 3853 (2016, Str, SCORE + Vn1/Vn2/Vla/Vc/Cb cargados; el PDF nuevo es la partitura general «para cuarteto de cuerdas y contrabajo», 2016)
  "quinteto_cuerdas-03": {
    reutilizarObra: 3853,
    notasCatalogo: ["Misma obra que obras.id 3853 (Anabella Enrique, 2016; mismas 5 sillas ya cargadas). Duración sin dato en el PDF y sin audio"],
  },
  // PDFs combinados «score y partes» → SCORE + una parte por silla (rangos de páginas verificados por texto/portadas del PDF)
  "cuarteto_cuerdas-13": {
    ignorarArchivos: ["Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS 13m30seg- SCORE Y PARTES.pdf"],
    splitCombined: {
      file: "Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS 13m30seg- SCORE Y PARTES.pdf",
      parts: [
        { instrument: "SCORE", start: 1, end: 48 },
        { instrument: "Violín 1", start: 49, end: 61 },
        { instrument: "Violín 2", start: 62, end: 74 },
        { instrument: "Viola", start: 75, end: 87 },
        { instrument: "Violoncello", start: 88, end: 100 },
      ],
    },
    notasCatalogo: ["Los 4 audios (un movimiento cada uno) suman 16:06; se carga la duración del PDF (13:30)"],
  },
  "cuarteto_cuerdas-18": {
    ignorarArchivos: ["Loudet Pablo - Cuarteto de cuerdas - partitura y partes completas-14 min.pdf"],
    splitCombined: {
      file: "Loudet Pablo - Cuarteto de cuerdas - partitura y partes completas-14 min.pdf",
      parts: [
        { instrument: "SCORE", start: 1, end: 26 },
        { instrument: "Violín 1", start: 27, end: 38 },
        { instrument: "Violín 2", start: 39, end: 50 },
        { instrument: "Viola", start: 51, end: 62 },
        { instrument: "Violoncello", start: 63, end: 74 },
      ],
    },
    comentarios:
      "El PDF «link de audios y notas» trae 3 videos de YouTube (uno por movimiento, de una lista) y duración total aprox. 15 min (5:30 + 3:30 + 5:30). No se cargó link_youtube porque cada video es un solo movimiento: I https://www.youtube.com/watch?v=SCg7QqJ4dL0 · II https://www.youtube.com/watch?v=qzd5bLzz9Ys · III https://www.youtube.com/watch?v=M09eEWnuXHc",
  },
  "quinteto_cuerdas-13": {
    ignorarArchivos: ["Loudet Pablo - Introduccion y danza - score y partes - 8 min.pdf"],
    splitCombined: {
      file: "Loudet Pablo - Introduccion y danza - score y partes - 8 min.pdf",
      parts: [
        { instrument: "SCORE", start: 1, end: 17 },
        { instrument: "Violín 1", start: 19, end: 21 },
        { instrument: "Violín 2", start: 23, end: 25 },
        { instrument: "Viola", start: 27, end: 29 },
        { instrument: "Violoncello", start: 31, end: 33 },
        { instrument: "Contrabajo", start: 35, end: 37 },
      ],
    },
    comentarios: "La partitura dice «para ensamble de cuerdas» (Violines I y II, Violas, Violonchelos, Contrabajos). PDF «score y partes» dividido por silla (score págs. 1-17; violín I 19-21, violín II 23-25, viola 27-29, violonchelo 31-33, contrabajo 35-37; las portadas de cada parte, págs. 18, 22, 26, 30 y 34, se excluyeron).",
  },
  // Oliva: un PDF por movimiento (cada uno en su subcarpeta) → un único SCORE
  "cuarteto_cuerdas-15": {
    mergeScore: [
      "Cuarteto Tangueado I mov. 5.20/Cuarteto Tangueado I mov 5.21.pdf",
      "Cuarteto Tangueado II mov. 5.47/Cuarteto Tangueado II 5.47.pdf",
      "Cuarteto Tangueado III mov. 4.17/cuarteto tangueado III mov 4.17.pdf",
    ],
    comentarios: "SCORE armado uniendo los 3 PDFs de movimientos (uno por subcarpeta) con merge_pdfs.py.",
  },
  // Quipus: la carpeta trae GENERAL, Viola, Violín 2 y Violoncello (sin Violín 1)
  "cuarteto_cuerdas-10": { notasCatalogo: ["Falta la parte de Violín 1 en la carpeta (hay partitura general, Viola, Violín 2 y Violoncello)"] },
  "quinteto_cuerdas-08": {
    formacion: ["Sax", "Vn", "Vn", "Va", "Vc", "Cb"], // sax alto + quinteto de cuerdas (columna Observaciones del PDF)
    comentarios: "El .txt de la carpeta trae la lista de YouTube de la versión para saxo alto y piano (otra versión; referencia auditiva): sus 4 videos están en link_youtube. Nota del compositor: en la versión con quinteto de cuerdas el compositor puede tocar como solista.",
  },
  "vientos-05": {
    comentarios: "PDF combinado «Score y partes» dividido por silla (score págs. 1-6; flauta 7-8, oboe 9-10, clarinete en Sib 11-12, trompa en Fa 13-14, fagot 15-16). Audio: «versión para quinteto de maderas y corno».",
  },
  "vientos-27": {
    sinMaterial: true,
    soloParte: "Flauta",
    comentarios: "En la carpeta solo hay parte de flauta y audio (no hay partitura ni resto de partes).",
    notasCatalogo: ["Material parcial: la carpeta solo trae la parte de flauta y el audio (sin partitura ni el resto de las partes)"],
  },

  // --- Formaciones que difieren del orgánico (según la columna Observaciones del PDF)
  "cuarteto_cuerdas-21": { formacion: ["Vn", "Vn", "Va", "Vc", "Fl"] }, // cuarteto de cuerdas + flauta
  "metales-02": { formacion: ["Tpt", "Tpt", "Cor", "Tbn", "Tba"] }, // partitura: 2 trompetas en Sib, trompa en Fa, trombón, tuba
  "metales-03": { formacion: ["Tpt", "Tpt", "Cor", "Tbn", "Tba"], notasCatalogo: ["Un solo PDF de 3 págs. (portada + partitura general): sin partes separadas, queda como SCORE"] }, // portada: «Quintetto d'ottoni (2 trombe, corno in Fa, trombone e tuba)»
  "metales-04": { formacion: ["Tpt", "Tpt", "Cor", "Tbn", "Tba"] }, // portada: «Quintetto d'ottoni (2 trombe, corno, trombone e tuba)»
  "metales-05": { formacion: ["Tpt", "Cor", "Tba"], notasCatalogo: ["Un solo PDF de 19 págs. (partitura general del trío, sin partes separadas): queda como SCORE"] }, // trío: trompeta en Sib, corno en Fa y tuba (portada de la partitura)
  "metales-06": { formacion: ["Tpt", "Tpt", "Cor", "Tbn", "Tba"] }, // «para quinteto de metales»
  "metales-07": {
    movimientos: ["I. Allegro Festejo", "II. Andante Zamba", "III. Allegro Forró"], // portada de la partitura
    instrumentacion: "0.0.0.0 - 1.2.1.1", // quinteto de metales; la percusión (cajón y ton de pie) es optativa
    notaOrganico: { Percusión: "Optativa: cajón y ton de pie" },
    comentarios: "Suite sudamericana para quinteto de metales (y percusión optativa). La partitura indica 9,45 min; el PDF del festival, 10'.",
  },
  "metales-08": {
    formacion: ["Tpt", "Cor", "Tbn", "Tba"], // partitura: trompeta en Do, trompa en Fa, trombón, tuba
    movimientos: ["I. Humorada", "II. Reflexión", "III. Festejo"],
    notaOrganico: { Trompeta: "En Do" },
  }, // «cuarteto de metales»
  "vientos-02": {
    formacion: ["Fl", "Ob", "Fg", "Cor"],
    reutilizarObra: 3333, // «Cuarteto incaico» (Llamazares; fl, ob, fg, cor; 11'): misma obra ya cargada con SCORE + 4 partes
    notasCatalogo: ["Reutiliza la obra existente 3333"],
  },
  "vientos-06": {
    reutilizarObra: 3330, // «La Verónica» (Rodríguez; quinteto de vientos): misma obra ya cargada con SCORE + 5 partes; solo faltaba el audio
    notasCatalogo: ["Reutiliza la obra existente 3330"],
  },
  "vientos-07": {
    formacion: ["Fl", "Ob", "Cl", "Fg"],
    comentarios: "Según la partitura: «para cuarteto de maderas» (flauta, oboe, clarinete en Sib, fagot). PDF combinado «Score y partes» dividido por silla (score págs. 2-20; partes págs. 22-29, 31-38, 40-47, 49-56; portadas excluidas). Tres movimientos (I, II, III) con un audio por movimiento.",
  },
  "vientos-08": { formacion: ["Fl", "Ob", "Cl"] },
  "vientos-15": { formacion: ["Fl", "Cl", "Sax"], comentarios: "Saxo alto reemplazable por corno." },
  "vientos-16": { formacion: ["Fl", "Ob", "Cl"] },
  "vientos-17": { formacion: ["Fl", "Ob", "Cl", "Fg"] },
  "vientos-24": {
    formacion: ["Fl", "Ob", "Cl", "Fg"],
    comentarios: "La duración del PDF (4'20'') difiere del audio de la carpeta (6:54); se cargó la del PDF.",
  },
  // 2026-12-11 (pedido de coordinación): Picciuolo «4 piezas breves» NO se carga como obra nueva (era la obra 3967, ya eliminada):
  // se reutiliza obras.id 3329 «Cuatro piezas breves, Op. 21» (misma obra: mismo compositor y mismas 4 piezas). Con `--force` el
  // pipeline reutiliza la 3329 (no pisa audios/duración/partes ya cargados) y NO regenera la 3967. Ver `OVERRIDES["vientos-10"]` más abajo.
  "vientos-10": { reutilizarObra: 3329 },
  "vientos-26": {
    formacion: ["Fl", "Ob", "Cl", "Fg"], // PDF dividido por silla: partes de flauta, oboe, clarinete en Sib y fagot (cuarteto de maderas)
    comentarios: "PDF combinado «Cuarteto de vientos. TR3S» dividido por silla (partitura + flauta, oboe, clarinete en Sib y fagot).",
  },
  "vientos-18": {
    linkYoutube: "https://youtu.be/6-zhSHMH_LA", // archivo «Audio en youtube» dentro de la carpeta de esta obra
    comentarios: "El link de YouTube sale del archivo «Audio en youtube» incluido en la carpeta original.",
  },
  "percusion-01": { formacion: ["Vib", "Pno"], ignorarArchivos: ["Tierra.mid"], comentarios: "La carpeta trae además Tierra.mid (MIDI): no se importa como audio; el MP3 de referencia «AUDIO - Tierra - Casarin, J.mp3» se generó a partir de ese MIDI y se deja el .mid.", notasCatalogo: ["[interno] audio de referencia generado desde MIDI (Tierra.mid, 6:09): la duración cargada es la del PDF (7:00)"] }, // vibráfono y piano (teclado)
  "percusion-02": { formacion: ["Vib", "Pno"], comentarios: "Partitura única «para vibráfono y piano»; el archivo indica que puede adaptarse para vibráfono y marimba.", notasCatalogo: ["Un solo PDF (partitura general con vibráfono y piano en la misma hoja): no hay partes separadas, queda como SCORE"] },
  "percusion-03": {
    formacion: ["Mar", "Vib"],
    notasCatalogo: ["Un solo PDF (partitura para marimba y vibráfono en la misma hoja): queda como SCORE", "el .txt de la carpeta tiene un link de YouTube de la versión soprano sax y marimba (otra versión), verificado y cargado en link_youtube como referencia auditiva: «Tres músicas recicladas 1.Astitor», canal Fernando Lerman, 2019, Yamila Bavio (sax soprano) y Marcos Cabezaz (marimba), 3:47, público (2026-12-11)", AUDIO_OTRA_FORMACION],
  },
  "percusion-04": { formacion: ["Vib", "Bom"] }, // partes divididas: SCORE 1-5, Vibráfono 6-7, Bombo 8-9
  "percusion-05": {
    formacion: ["Mar", "Vib"],
    // Existe obras.id 2646 «Tango Barroco» (Cosentino): Str, 4:00, 5 particellas de cuerdas. Orgánico y duración distintos → NO se reutiliza.
    tituloSufijo: "(marimba y vibráfono)", // sin corchetes: Drive los reemplaza por «_» en el nombre de carpeta
    notasCatalogo: ["Obra nueva: no se reutilizó obras.id 2646 «Tango Barroco» (Cosentino) por ser de cuerdas (Str, 4:00) y no de marimba y vibráfono (3'15'')"],
  },
  "percusion-06": { formacion: ["Mar", "Vib"] },
  "percusion-07": { formacion: ["Xil", "Vib"], notasCatalogo: ["Un solo PDF (partitura para dos percusionistas, xilófono y vibráfono en la misma hoja): queda como SCORE"] },
  "percusion-08": { formacion: ["Perc", "Perc"] }, // partes divididas: SCORE 1-18, Percusión 1 19-26, Percusión 2 27-33
  "percusion-09": {
    formacion: null,
    comentarios: "Partitura con 5 pentagramas: glockenspiel, xilófono, vibráfono, congas y accesorios de percusión. Cantidad de intérpretes no indicada.",
    notasCatalogo: ["Un solo PDF (partitura general de conjunto de percusión): queda como SCORE", "Instrumentación pendiente: la partitura no indica cantidad de intérpretes"],
  },
  "percusion-10": { formacion: ["Vib", "Xil"], notasCatalogo: ["Un solo PDF (partitura para xilófono y vibráfono en la misma hoja): queda como SCORE"] },
  "percusion-11": {
    formacion: ["Mar", "Mar"],
    comentarios: "Una marimba, dos intérpretes. Partitura gráfica manuscrita (13 páginas).",
    notasCatalogo: ["Un solo PDF (partitura gráfica manuscrita, sin partes separadas): queda como SCORE", "[interno] el mp4 de la carpeta (concierto de otro grupo, 64:37) no se importa como video: solo su audio, como referencia; la duración de la obra sigue pendiente", AUDIO_OTRA_FORMACION],
  },
};

// --- LOTE VIENTOS: notas internas (obras.comentarios) de los PDF «score + partes» divididos por silla y de los que no se dividieron.
// Las portadas se excluyeron; la partitura queda como SCORE con las páginas de partitura general.
function addComentario(id, texto) {
  const prev = OVERRIDES[id] || {};
  OVERRIDES[id] = { ...prev, comentarios: [prev.comentarios, texto].filter(Boolean).join(" ") };
}
const DIVIDIDO = "PDF único «partitura + partes» dividido por silla en este lote";
addComentario("vientos-01", `${DIVIDIDO} (score págs. 1-17; flauta 18-25, oboe 27-35, clarinete 36-44, corno 45-51, fagot 52-59). Audio: 5 archivos .wma convertidos a mp3 con ffmpeg (el .wma original se conserva en la carpeta).`);
addComentario("vientos-03", `${DIVIDIDO} (score págs. 2-15; flauta 16-19, oboe 20-23, clarinete 24-27, fagot 28-31, corno 32-35).`);
addComentario("vientos-04", `${DIVIDIDO} (score págs. 2-32; flauta 33-39, oboe 40-46, clarinete 47-53, corno 54-60, fagot 61-67).`);
addComentario("vientos-09", `${DIVIDIDO} (PDF escaneado; score págs. 2-13; flauta 14-16, oboe 17-19, clarinete 20-22, fagot 23-25, corno 26-28).`);
addComentario("vientos-11", `${DIVIDIDO} (score págs. 2-31; flauta 32-35, oboe 36-40, clarinete 41-46, fagot 47-51, corno 52-55). La carpeta trae además un acceso directo a un audio en streaming (.gdoc) que no se importa.`);
addComentario("vientos-12", `${DIVIDIDO} (score págs. 1-16; fagot 17-22, clarinete 23-28, corno 29-34, flauta 35-40, oboe 41-46).`);
addComentario("vientos-17", `${DIVIDIDO} (score págs. 2-12; flauta 13-15, oboe 16-18, clarinete 19-21, fagot 22-24). La carpeta trae un acceso directo «Audio» (.gdoc) que no se importa.`);
addComentario("vientos-19", `${DIVIDIDO} (PDF escaneado; score págs. 1-28; flauta 30-33, oboe 34-37, clarinete 38-40, fagot 41-43, corno 44-46).`);
addComentario("vientos-23", `${DIVIDIDO} (score págs. 3-37, 5 movimientos; flauta 38-44, oboe 45-51, clarinete 52-59, fagot 60-65, trompa en Fa 66-71). Sin audio ni duración en el PDF.`);
addComentario("vientos-25", `${DIVIDIDO} (score págs. 2-16; flauta 17-19, oboe 20-22, clarinete 23-25, corno 26-28, fagot 29-31). Estaba guardada en la carpeta de metales: es de quinteto de vientos.`);
const SIN_DIVIDIR = "PDF único tratado como SCORE: no se dividió por silla porque no se pudo confirmar con confianza dónde empiezan las partes (escaneado o sin encabezados legibles)";
// vientos-10 (Picciuolo): reutiliza obras.id 3329 (Op. 21); la obra 3967 cargada por el pipeline se eliminó (2026-12-11). Notas finales del catálogo:
OVERRIDES["vientos-10"] = {
  ...(OVERRIDES["vientos-10"] || {}),
  notas:
    "Quinteto de vientos: flauta, oboe, clarinete, corno y fagot · Cuatro piezas, un audio por pieza · duracion_aproximada · [interno] se sustituyó la obra 3967 (cargada por el pipeline del ciclo) por obras.id 3329 (Op. 21) por pedido de coordinación · [interno] duración = suma de los 4 audios (6:20); el PDF de la 3967 decía 7 min y la ficha anterior de la 3329, 4:17 · [interno] la 3329 ya figura en el concierto AAC de junio 2026 (VS 01/26) con la nota «Se tocan solo 1, 2 y 3»",
};
OVERRIDES["vientos-24"] = {
  ...(OVERRIDES["vientos-24"] || {}),
  notasCatalogo: [],
};
// vientos-08/10/20/24 se dividieron luego con splitCombined (ver más abajo); vientos-15/16/18 son partitura única (sin partes en el PDF).
for (const id of ["vientos-15", "vientos-16", "vientos-18"])
  addComentario(id, "El PDF trae solo la partitura (sin partes por instrumento): queda como SCORE.");
// Obras solo-SCORE: `obras.instrumentacion` queda NULL (se calcula de las particellas); el orgánico «vientos» (maderas, ≤1 corno) consta en el PDF.
for (const id of ["vientos-13", "vientos-14", "vientos-15", "vientos-16", "vientos-18"])
  OVERRIDES[id] = { ...(OVERRIDES[id] || {}), archivoDestino: "VIENTOS\\MADERAS" };

// --- VIENTOS: PDFs combinados «score + partes» que se dividen con splitCombined (rangos verificados visualmente, páginas 1-based).
// `ranges` = páginas no contiguas (partes repartidas por movimiento). Las portadas y las páginas duplicadas se excluyen.
const splitOv = (id, extra) => {
  const prev = OVERRIDES[id] || {};
  OVERRIDES[id] = { ...prev, ...extra, comentarios: [prev.comentarios, extra.comentarios].filter(Boolean).join(" ") || undefined };
};
splitOv("vientos-08", {
  splitCombined: {
    file: "Florit-Servetti, Carlos-- Trio VII - Flauta - Oboe - Clarinete.pdf",
    pages: 37,
    parts: [
      { instrument: "SCORE", start: 1, end: 19 },
      { instrument: "Flauta", start: 20, end: 25 },
      { instrument: "Oboe", start: 26, end: 31 },
      { instrument: "Clarinete", start: 32, end: 37 },
    ],
  },
  comentarios: `${DIVIDIDO} (PDF escaneado; score págs. 1-19; flauta 20-25, oboe 26-31, clarinete 32-37).`,
});
// vientos-10: ya NO se divide el PDF «4 piezas breves para Quinteto de vientos (7 min).pdf» (generaba la obra 3967, eliminada):
// se reutiliza la obra 3329, que ya tiene SCORE + 5 partes en su carpeta. `linkYoutube` solo se completa si la 3329 no tiene link.
OVERRIDES["vientos-10"] = { ...OVERRIDES["vientos-10"], linkYoutube: "https://www.youtube.com/watch?v=FoZk0D31x1c" };
splitOv("vientos-20", {
  splitCombined: {
    file: "Lerman - Quinteto NOA - Quinteto de Vientos.pdf",
    pages: 62,
    parts: [
      { instrument: "SCORE", ranges: "1-11,22-27,37-47" },
      { instrument: "Flauta", ranges: "16-17,32-33,54-56" },
      { instrument: "Oboe", ranges: "20-21,28-29,60-62" },
      { instrument: "Clarinete", ranges: "14-15,34-35,51-53" },
      { instrument: "Corno", ranges: "18-19,30-31,57-59" },
      { instrument: "Fagot", ranges: "12-13,36,48-50" },
    ],
  },
  comentarios: `${DIVIDIDO}: el PDF está ordenado por movimiento (score + partes de I, II y III); SCORE = págs. 1-11, 22-27 y 37-47; cada parte une sus tres movimientos.`,
});
splitOv("vientos-21", {
  splitCombined: {
    file: "Quinteto de Vientos Op.57 Gabriel Adamo (2).pdf",
    pages: 27,
    parts: [
      { instrument: "SCORE", start: 3, end: 12 },
      { instrument: "Flauta", start: 13, end: 15 },
      { instrument: "Oboe", start: 16, end: 18 },
      { instrument: "Clarinete", start: 19, end: 21 },
      { instrument: "Corno", start: 22, end: 24 },
      { instrument: "Fagot", start: 25, end: 27 },
    ],
  },
  comentarios: `${DIVIDIDO} (portada y hoja de instrumentación excluidas; score págs. 3-12; flauta 13-15, oboe 16-18, clarinete en Sib 19-21, trompa en Fa 22-24, fagot 25-27).`,
});
splitOv("vientos-22", {
  formacion: ["Fl", "Ob", "Cl", "Fg"], // «Fuga a los 4 vientos»: partes de flauta, oboe, clarinete en Sib y fagot
  splitCombined: {
    file: "Laura Otero_Fuga a los 4 vientos 3 minutos_PDF Unificado.pdf",
    pages: 13,
    parts: [
      { instrument: "SCORE", start: 1, end: 5 },
      { instrument: "Flauta", start: 6, end: 7 },
      { instrument: "Oboe", start: 8, end: 9 },
      { instrument: "Clarinete", start: 10, end: 11 },
      { instrument: "Fagot", start: 12, end: 13 },
    ],
  },
  comentarios: `${DIVIDIDO} (score págs. 1-5; flauta 6-7, oboe 8-9, clarinete en Sib 10-11, fagot 12-13).`,
});
splitOv("vientos-24", {
  splitCombined: {
    file: "COSMOPOLITA PDF_merged (1).pdf",
    pages: 65,
    parts: [
      { instrument: "SCORE", start: 1, end: 16 },
      { instrument: "Flauta", start: 17, end: 19 },
      { instrument: "Clarinete", start: 20, end: 22 },
      { instrument: "Corno Inglés", start: 23, end: 25 },
      { instrument: "Fagot", start: 26, end: 28 },
    ],
  },
  comentarios: `${DIVIDIDO}: el «PDF_merged» repetía el material (partitura 1-16 y partes 17-31 se repiten en 32-65, con la parte de fagot duplicada y sin fagot en la segunda copia); se usó la primera copia (score 1-16; flauta 17-19, clarinete en Sib 20-22, corno inglés 23-25, fagot 26-28; páginas 29-65 descartadas por duplicadas).`,
});

// --- LOTE QUINTETO DE CUERDAS (quinteto_cuerdas-01…14). Cortes verificados renderizando a PNG el inicio/fin de cada pieza.
function qcOverride(id, extra) {
  OVERRIDES[id] = { ...(OVERRIDES[id] || {}), ...extra };
}
const QC_SOLO_SCORE = "Solo SCORE: el PDF trae únicamente la partitura general (sin partes por silla)";
qcOverride("quinteto_cuerdas-01", {
  comentarios: "Quinteto de cuerdas y cinta (instrumentos precolombinos en vivo opcionales). El PDF (45 págs.) trae portada, notas del compositor y la partitura general; no hay partes por silla.",
  notasCatalogo: [QC_SOLO_SCORE, "Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales"],
});
qcOverride("quinteto_cuerdas-03", {
  comentarios: "PDF nuevo de la carpeta del festival: partitura general «para cuarteto de cuerdas y contrabajo» (13 págs., sin partes por silla); la obra ya tenía SCORE y las 5 partes cargadas.",
});
qcOverride("quinteto_cuerdas-04", {
  comentarios: "La carpeta trae dos partituras generales (A3 y A4): se usó la A4 como SCORE; la A3 no se importó. Partes en PDFs separados por instrumento (ya venían divididos; solo se renombraron).",
});
qcOverride("quinteto_cuerdas-05", {
  formacion: ["Fl", "Cl", "Fg", "Vn", "Va", "Vc"],
  splitCombined: {
    file: "Laura Otero_Tangueando_5 minutos_PDF Unificado.pdf",
    pages: 22,
    parts: [
      { instrument: "SCORE", start: 1, end: 10 },
      { instrument: "Flauta", start: 11, end: 12 },
      { instrument: "Clarinete", start: 13, end: 14 },
      { instrument: "Fagot", start: 15, end: 16 },
      { instrument: "Violín", start: 17, end: 18 },
      { instrument: "Viola", start: 19, end: 20 },
      { instrument: "Violoncello", start: 21, end: 22 },
    ],
  },
  comentarios: "PDF «Unificado» dividido por silla (score págs. 1-10; flauta 11-12, clarinete 13-14, fagot 15-16, violín 17-18, viola 19-20, violonchelo 21-22). La formación real es flauta, clarinete, fagot, violín, viola y violonchelo (no es un quinteto de cuerdas).",
  notasCatalogo: ["Formación distinta al orgánico: flauta, clarinete, fagot, violín, viola y violonchelo (según la partitura)"],
});
qcOverride("quinteto_cuerdas-06", {
  formacion: ["Fl", "Cl", "Fg", "Vn", "Va", "Vc", "Cb"],
  splitCombined: {
    file: "Laura Otero_Nocturno_PDF Unificado_8 minutos.pdf",
    pages: 36,
    parts: [
      { instrument: "SCORE", start: 1, end: 15 },
      { instrument: "Flauta", start: 16, end: 18 },
      { instrument: "Clarinete", start: 19, end: 21 },
      { instrument: "Fagot", start: 22, end: 24 },
      { instrument: "Violín", start: 25, end: 27 },
      { instrument: "Viola", start: 28, end: 30 },
      { instrument: "Violoncello", start: 31, end: 33 },
      { instrument: "Contrabajo", start: 34, end: 36 },
    ],
  },
  comentarios: "PDF «Unificado» dividido por silla (score págs. 1-15; flauta 16-18, clarinete 19-21, fagot 22-24, violín 25-27, viola 28-30, violonchelo 31-33, contrabajo 34-36). La formación real es flauta, clarinete, fagot, violín, viola, violonchelo y contrabajo (no es un quinteto de cuerdas).",
  notasCatalogo: ["Formación distinta al orgánico: flauta, clarinete, fagot, violín, viola, violonchelo y contrabajo (según la partitura)"],
});
qcOverride("quinteto_cuerdas-07", {
  comentarios: "Portada: «Ninfas, para orquesta de cuerdas» (2020). El nombre del archivo indica que puede adaptarse a quinteto de cuerdas. Un solo PDF de 23 págs. con la partitura general; sin partes por silla.",
  notasCatalogo: [QC_SOLO_SCORE, "El archivo dice «puede adaptarse a quinteto de cuerdas»; la portada dice «para orquesta de cuerdas»"],
});
qcOverride("quinteto_cuerdas-08", {
  notaOrganico: { Saxofón: "Saxofón alto" },
  splitCombined: {
    file: "Lerman - Escenas tangueras - saxofon alto y cuerdas.pdf",
    pages: 123,
    parts: [
      { instrument: "SCORE", start: 1, end: 58 },
      { instrument: "Saxofón", ranges: "59-61,75-77,88-89,100-103" },
      { instrument: "Violoncello", ranges: "62-64,78-79,90-91,104-107" },
      { instrument: "Contrabajo", ranges: "65-66,80-81,92-93,108-111" },
      { instrument: "Viola", ranges: "67-68,82-83,94-95,112-115" },
      { instrument: "Violín 1", ranges: "69-71,84-85,96-97,116-119" },
      { instrument: "Violín 2", ranges: "72-74,86-87,98-99,120-123" },
    ],
  },
  notasCatalogo: [
    "duracion_pendiente",
    "Partitura y partes de saxofón alto, 2 violines, viola, violonchelo y contrabajo",
    "[interno] PDF único dividido por silla: las partes venían ordenadas por movimiento (I a IV) y se rearmaron por instrumento con los rangos de cada movimiento",
    "[interno] el .txt trae la lista de YouTube «4 escenas tangueras» (canal Fernando Lerman, público; el ID del .txt está completo) de la versión saxo alto y piano (otra versión; Nicolás Ahumada y Victoria Gianera, grabada el 14/2/2025): I Gardeliana 5:35, II Saxoneon 4:40, III Letra y Música 3:46, IV Entongue 5:17 (total 19:18). Se cargaron los 4 videos en link_youtube, en orden, como referencia auditiva (2026-12-11)",
    AUDIO_OTRA_FORMACION,
  ],
});
qcOverride("quinteto_cuerdas-09", {
  splitCombined: {
    file: "Chaya Ganesha Nicolas Posternak 3 minutos.pdf",
    pages: 18,
    parts: [
      { instrument: "SCORE", start: 1, end: 8 },
      { instrument: "Violín 1", start: 9, end: 10 },
      { instrument: "Violín 2", start: 11, end: 12 },
      { instrument: "Viola", start: 13, end: 14 },
      { instrument: "Violoncello", start: 15, end: 16 },
      { instrument: "Contrabajo", start: 17, end: 18 },
    ],
  },
  comentarios: "PDF «score y partes» dividido por silla (score págs. 1-8, con portada; violín I 9-10, violín II 11-12, viola 13-14, violonchelo 15-16, contrabajo 17-18). Ganadora del primer concurso de Composición del Conservatorio de Buenos Aires Julián Aguirre 2018.",
});
qcOverride("quinteto_cuerdas-10", {
  splitCombined: {
    file: "Seis Poemas Op.11 G Gabriel Adamo.pdf",
    pages: 50,
    parts: [
      { instrument: "SCORE", start: 1, end: 20 },
      { instrument: "Violín 1", start: 21, end: 26 },
      { instrument: "Violín 2", start: 27, end: 32 },
      { instrument: "Viola", start: 33, end: 38 },
      { instrument: "Violoncello", start: 39, end: 44 },
      { instrument: "Contrabajo", start: 45, end: 50 },
    ],
  },
  comentarios: "PDF «score y partes» dividido por silla (score págs. 1-20, con portada; violín I 21-26, violín II 27-32, viola 33-38, violonchelo 39-44, contrabajo 45-50). 6 audios, uno por poema (N.º 1 a 6).",
});
qcOverride("quinteto_cuerdas-11", {
  splitCombined: {
    file: "Hacia la Cumbre-9 minutos-DAntona.pdf",
    pages: 26,
    parts: [
      { instrument: "SCORE", start: 1, end: 12 },
      { instrument: "Violín 1", start: 13, end: 15 },
      { instrument: "Violín 2", start: 16, end: 18 },
      { instrument: "Viola", start: 19, end: 21 },
      { instrument: "Violoncello", start: 22, end: 24 },
      { instrument: "Contrabajo", start: 25, end: 26 },
    ],
  },
  comentarios: "PDF «score y partes» dividido por silla (score págs. 1-12; violín I 13-15, violín II 16-18, viola 19-21, violonchelo 22-24, contrabajo 25-26).",
});
qcOverride("quinteto_cuerdas-12", {
  splitCombined: {
    file: "El Enero Tilcareño- 5 minutos -DAntona.pdf",
    pages: 31,
    parts: [
      { instrument: "SCORE", start: 1, end: 15 },
      { instrument: "Violín 1", start: 16, end: 19 },
      { instrument: "Violín 2", start: 20, end: 22 },
      { instrument: "Viola", start: 23, end: 25 },
      { instrument: "Violoncello", start: 26, end: 28 },
      { instrument: "Contrabajo", start: 29, end: 31 },
    ],
  },
  comentarios: "PDF «score y partes» dividido por silla (score págs. 1-15; violín I 16-19, violín II 20-22, viola 23-25, violonchelo 26-28, contrabajo 29-31).",
});
qcOverride("quinteto_cuerdas-14", {
  splitCombined: {
    file: "SUTURAS-Marcelo_Zanardo-Dur: 7 min.pdf",
    pages: 31,
    parts: [
      { instrument: "SCORE", start: 1, end: 12 },
      { instrument: "Violín 1", start: 13, end: 16 },
      { instrument: "Violín 2", start: 17, end: 20 },
      { instrument: "Viola", start: 21, end: 24 },
      { instrument: "Violoncello", start: 25, end: 28 },
      { instrument: "Contrabajo", start: 29, end: 31 },
    ],
  },
  comentarios: "PDF «score y partes» dividido por silla (score págs. 1-12; violín I 13-16, violín II 17-20, viola 21-24, violonchelo 25-28, contrabajo 29-31). Audio: grabación del estreno (2021).",
});
// --- QUINTETO DE CUERDAS 1-7: notas finales del catálogo (públicas primero; internas con «[interno] ») y archivado.
// quinteto_cuerdas-02 (Quipus) es alias de cuarteto_cuerdas-10 (su carpeta no se archiva: noArchivar del cuarteto).
qcOverride("quinteto_cuerdas-01", {
  notas: "Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales · duracion_aproximada · Partitura general y audio (sin partes por silla) · [interno] SCORE único: el PDF (45 págs.) trae portada, notas del compositor y la partitura general (Vln I, Vln II, Vla, Vc, Cb, instrumentos precolombinos y cinta) · [interno] faltan las partes por instrumento (violín 1, violín 2, viola, violonchelo y contrabajo) y la de instrumentos precolombinos (opcional): no están en la entrega, solo se recibió la partitura general · [interno] duración de 9:23 medida con ffprobe sobre el audio; revisar con la compositora si la cinta se entregó como pista aparte (solo hay un WAV)",
});
qcOverride("quinteto_cuerdas-03", {
  notas: "Cuarteto de cuerdas y contrabajo · duracion_pendiente · Partitura y partes de las 5 sillas; sin audio · [interno] obra preexistente reutilizada (obras.id 3853, Enrique 2016): no se copió la carpeta del festival ni se archiva · [interno] el PDF nuevo es solo la partitura general (13 págs.); la obra ya tenía SCORE y las 5 partes",
});
qcOverride("quinteto_cuerdas-04", {
  notas: "Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, 5 partes y audio · [interno] la carpeta traía dos partituras generales (A3 y A4): SCORE = A4, la A3 no se importó · [interno] el audio dura 8:08 (ffprobe) y el PDF dice 7'30'': se cargó la duración del PDF",
});
qcOverride("quinteto_cuerdas-05", {
  archivoDestino: "ORQUESTA", // Str + vientos (flauta, clarinete, fagot)
  notas: "Sexteto: flauta, clarinete, fagot, violín, viola y violonchelo (formación distinta al orgánico) · Partitura y 6 partes; sin audio · [interno] PDF «Unificado» (22 págs.) dividido por silla: score 1-10, partes de 2 págs.; cortes verificados con PNG · [interno] el original se conserva como «ORIGINAL - …» en la carpeta",
});
qcOverride("quinteto_cuerdas-06", {
  archivoDestino: "ORQUESTA", // Str + vientos (flauta, clarinete, fagot)
  notas: "Septeto: flauta, clarinete, fagot, violín, viola, violonchelo y contrabajo (formación distinta al orgánico) · Partitura y 7 partes; sin audio · [interno] PDF «Unificado» (36 págs.) dividido por silla: score 1-15, partes de 3 págs.; cortes verificados con PNG · [interno] el original se conserva como «ORIGINAL - …» en la carpeta",
});
qcOverride("quinteto_cuerdas-07", {
  notas: "Orquesta de cuerdas; la partitura indica que puede adaptarse a quinteto de cuerdas · Solo partitura general (sin partes por silla); sin audio · [interno] SCORE único: un solo PDF de 23 págs. con Vln I, Vln II, Vla, Vc y Cb · [interno] la portada dice «para orquesta de cuerdas»; instrumentación Str · [interno] faltan las partes por instrumento (violín 1, violín 2, viola, violonchelo y contrabajo): no están en la entrega, solo se recibió la partitura general",
});
// Notas de catálogo del lote quinteto_cuerdas 8-14: texto público primero (formación, duración, material) y luego `[interno] …`.
const QC_FORM = "Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo";
qcOverride("quinteto_cuerdas-09", { notasCatalogo: [QC_FORM, "Partitura, partes por instrumento y audio", "[interno] PDF único «score y partes» dividido por silla"] });
qcOverride("quinteto_cuerdas-10", {
  notasCatalogo: [QC_FORM, "Partitura, partes por instrumento y 6 audios (uno por poema)", "[interno] PDF único «score y partes» dividido por silla"],
});
qcOverride("quinteto_cuerdas-11", { notasCatalogo: [QC_FORM, "Partitura y partes por instrumento (sin audio)", "[interno] PDF único «score y partes» dividido por silla"] });
qcOverride("quinteto_cuerdas-12", { notasCatalogo: [QC_FORM, "Partitura y partes por instrumento (sin audio)", "[interno] PDF único «score y partes» dividido por silla"] });
// Auditoría de orgánicos (2026-12-10): el score de 11 y 12 trae un 6.º pentagrama «Bombo Legüero (o Ton de Pie)» cuya parte NO venía en la entrega.
// Se recortó del «Percusión» de la suite «Aroma a Peña» (revisión 2018; carpeta CUERDAS\D'Antona, E. - Aroma a Peña; obra 2658): págs. 4-5 (Hacia la cumbre) y 6-8 (El enero tilcareño).
// Es un archivo local `Perc Bombo - <título> - D'Antona, E.pdf` + fila `Perc Bombo` en obras_particellas (id_instrumento '13'); un --force no lo borra. Verificado contra los últimos compases del score.
const QC_BOMBO_FORM = "Quinteto de cuerdas y bombo legüero: 2 violines, viola, violonchelo y contrabajo";
const QC_BOMBO_NOTA = (paginas) =>
  `${QC_BOMBO_FORM} · Partitura y partes por instrumento (sin audio) · [interno] PDF único «score y partes» dividido por silla · [interno] la parte de Bombo Legüero no venía en la entrega: se recortó del Percusión de la suite «Aroma a Peña» (revisión 2018, págs. ${paginas}, mismo compás y música que el score); confirmar con el compositor`;
qcOverride("quinteto_cuerdas-11", { instrumentacion: "Perc - Str", archivoDestino: "ORQUESTA", notas: QC_BOMBO_NOTA("4-5") });
qcOverride("quinteto_cuerdas-12", { instrumentacion: "Perc - Str", archivoDestino: "ORQUESTA", notas: QC_BOMBO_NOTA("6-8") });
qcOverride("quinteto_cuerdas-13", {
  notasCatalogo: [
    "Ensamble de cuerdas: violines I y II, viola, violonchelo y contrabajo",
    "Partitura, partes por instrumento y 2 audios (Introducción y Danza)",
    "[interno] la partitura dice «para ensamble de cuerdas» (violines I y II, violas, violonchelos, contrabajos): se cargó una parte por silla",
    "[interno] PDF único «score y partes» dividido por silla",
  ],
});
qcOverride("quinteto_cuerdas-14", { notasCatalogo: [QC_FORM, "Partitura, partes por instrumento y audio del estreno (2021)", "[interno] PDF único «score y partes» dividido por silla"] });

// --- LOTE PERCUSIÓN: archivado. Percusión (también con teclado: vibráfono y piano) → PERCUSIÓN (decisión del usuario).
for (const id of ["percusion-01", "percusion-02", "percusion-03", "percusion-04", "percusion-05", "percusion-06", "percusion-07", "percusion-08", "percusion-09", "percusion-10", "percusion-11"]) {
  OVERRIDES[id] = { ...(OVERRIDES[id] || {}), archivoDestino: "PERCUSIÓN" };
}
// --- LOTE CUARTETO DE CUERDAS 1-13 (cuarteto_cuerdas-01…13). Cortes verificados renderizando todas las páginas a PNG (hoja de contactos) y los encabezados de cada parte.
const C13_SPLIT = "PDF único «partitura + partes» dividido por silla en este lote";
const c13 = (id, extra) => {
  const prev = OVERRIDES[id] || {};
  OVERRIDES[id] = { ...prev, ...extra, comentarios: [prev.comentarios, extra.comentarios].filter(Boolean).join(" ") || undefined };
};
c13("cuarteto_cuerdas-01", {
  splitCombined: {
    file: "SCORE - Cuarteto de cuerdas Nro. 2 - Fiorentino, C.pdf",
    pages: 51,
    parts: [
      { instrument: "SCORE", start: 1, end: 27 },
      { instrument: "Violín 1", start: 28, end: 33 },
      { instrument: "Violín 2", start: 34, end: 39 },
      { instrument: "Viola", start: 40, end: 45 },
      { instrument: "Violoncello", start: 46, end: 51 },
    ],
  },
  comentarios: `${C13_SPLIT} (PDF escaneado; score págs. 1-27, con portada; violín I 28-33, violín II 34-39, viola 40-45, violonchelo 46-51; cada parte trae los 4 movimientos: I. Introito, II. Nocturno, III. Scherzo, IV. Fughetta).`,
});
c13("cuarteto_cuerdas-02", {
  splitCombined: {
    file: "SCORE - Oración - Fligler, J.pdf",
    pages: 16,
    parts: [
      { instrument: "SCORE", start: 1, end: 7 },
      { instrument: "Violín 1", start: 8, end: 9 },
      { instrument: "Violín 2", start: 10, end: 11 },
      { instrument: "Viola", start: 12, end: 13 },
      { instrument: "Violoncello", start: 14, end: 16 },
    ],
  },
  comentarios: `${C13_SPLIT} (score págs. 1-7; violín I 8-9, violín II 10-11, viola 12-13, violonchelo 14-16). Sin audio en la carpeta.`,
});
c13("cuarteto_cuerdas-03", {
  splitCombined: {
    file: "SCORE - Divertimento «Más» - Fligler, J.pdf",
    pages: 45,
    parts: [
      { instrument: "SCORE", start: 1, end: 22 },
      { instrument: "Violín 1", start: 23, end: 27 },
      { instrument: "Violín 2", start: 28, end: 33 },
      { instrument: "Viola", start: 34, end: 39 },
      { instrument: "Violoncello", start: 40, end: 45 },
    ],
  },
  comentarios: `${C13_SPLIT} (score págs. 1-22; violín 1 23-27, violín 2 28-33, viola 34-39, violonchelo 40-45). Sin audio en la carpeta.`,
});
c13("cuarteto_cuerdas-04", {
  splitCombined: {
    file: "SCORE - Remembranzas 3 - Koppisch, N.pdf",
    pages: 10,
    parts: [
      { instrument: "SCORE", start: 1, end: 6 },
      { instrument: "Violín 1", start: 7, end: 7 },
      { instrument: "Violín 2", start: 8, end: 8 },
      { instrument: "Viola", start: 9, end: 9 },
      { instrument: "Violoncello", start: 10, end: 10 },
    ],
  },
  comentarios: `${C13_SPLIT} (score págs. 1-6, con portada e indicaciones; violín I pág. 7, violín II 8, viola 9, violonchelo 10). Duración aprox. 3 min (portada: «Duración aproximada: 3 minutos»; audio 2:28).`,
});
c13("cuarteto_cuerdas-05", {
  splitCombined: {
    file: "SCORE - Tensiones - Sozzi, N.pdf",
    pages: 18,
    parts: [
      { instrument: "Viola", start: 1, end: 2 },
      { instrument: "Violín 1", start: 3, end: 4 },
      { instrument: "Violín 2", start: 5, end: 6 },
      { instrument: "Violoncello", start: 7, end: 8 },
      { instrument: "SCORE", start: 9, end: 18 },
    ],
  },
  comentarios: `${C13_SPLIT}: las partes vienen ANTES de la partitura (viola 1-2, violín I 3-4, violín II 5-6, violonchelo 7-8; score págs. 9-18). Título en las hojas: «Tensiones - Cuarteto de Cuerdas - Movimiento I».`,
});
c13("cuarteto_cuerdas-06", {
  comentarios: "PDF único de 13 págs. con la partitura general (portada + «I. Primer cuadro» + «II. Segundo cuadro»), sin partes por silla: queda como SCORE. La portada indica duración total ca. 11' (primer cuadro ca. 4'30'', segundo ca. 6'30''); se cargó la del PDF del festival (10').",
  notasCatalogo: ["Solo SCORE: el PDF trae únicamente la partitura general (sin partes por silla)", "Duración del PDF 10' vs portada de la partitura ca. 11' (se cargó la del PDF; verificar)"],
});
c13("cuarteto_cuerdas-07", {
  comentarios: "PDF único de 9 págs. con la partitura general manuscrita (portada «Agelaius (2011) - Pájaro Varillero - for string quartet»), sin partes por silla: queda como SCORE.",
  notasCatalogo: ["Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla)"],
});
c13("cuarteto_cuerdas-08", {
  comentarios: "PDF único escaneado de 15 págs. con la partitura general manuscrita, sin partes por silla: queda como SCORE. La portada dice «para orquesta de cuerdas / for string orchestra» (Stringando, 2000; escrito para la Orquesta de cuerdas de la Escuela de Música «Carl Maria von Weber» de Dresde).",
  notasCatalogo: ["Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla)", "La portada dice «para orquesta de cuerdas»; figura en el orgánico cuarteto de cuerdas del PDF del festival"],
});
c13("cuarteto_cuerdas-09", {
  comentarios: "PDF único escaneado de 10 págs. con la partitura general manuscrita, sin partes por silla: queda como SCORE. La portada dice «para orquesta de cuerdas / for string orchestra» (2012; escrita para el Festival «Músicas oscuras, músicas luminosas», CEPE, Rosario).",
  notasCatalogo: ["Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla)", "La portada dice «para orquesta de cuerdas»; figura en el orgánico cuarteto de cuerdas del PDF del festival"],
});
c13("cuarteto_cuerdas-10", {
  // Decisión del usuario: la carpeta de Quipus NO se archiva (se deja en «Para acomodar»).
  noArchivar: "Quipus figura también en quinteto de cuerdas: la carpeta se deja en «Para acomodar» (decisión del usuario)",
  comentarios: "Portada: «Quipus for amplified string quartet». La carpeta trae GENERAL SCORE, Viola, Violín 2 y Violoncello (sin Violín 1). También figura en el orgánico quinteto de cuerdas (otra fila de catálogo, misma obra).",
});
// Notas finales de catálogo de Quipus (fila de cuarteto y fila alias de quinteto): públicas primero, internas con «[interno] ».
const QUIPUS_NOTAS =
  "Cuarteto de cuerdas amplificado; también figura en el orgánico de quinteto de cuerdas · Partitura general, Viola, Violín 2 y Violoncello · [interno] falta la parte de Violín 1: no está en la entrega (auditado: el SCORE de 18 págs. es la partitura general de 4 pentagramas, no trae la parte suelta, y la carpeta no tiene otro PDF con Violín 1; reclamar al compositor) · [interno] duración tomada del audio (WAV de 10:10, ffprobe) · [interno] carpeta con GENERAL SCORE, Viola, Violín 2 y Violoncello; misma obra en cuarteto_cuerdas-10 y quinteto_cuerdas-02";
OVERRIDES["cuarteto_cuerdas-10"] = { ...(OVERRIDES["cuarteto_cuerdas-10"] || {}), notas: QUIPUS_NOTAS };
OVERRIDES["quinteto_cuerdas-02"] = { ...(OVERRIDES["quinteto_cuerdas-02"] || {}), notas: QUIPUS_NOTAS };
c13("cuarteto_cuerdas-12", {
  splitCombined: {
    file: "SCORE - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf",
    pages: 44,
    parts: [
      { instrument: "SCORE", start: 1, end: 18 },
      { instrument: "Violín 1", start: 19, end: 25 },
      { instrument: "Violín 2", start: 26, end: 31 },
      { instrument: "Viola", start: 32, end: 38 },
      { instrument: "Violoncello", start: 39, end: 44 },
    ],
  },
  comentarios: `${C13_SPLIT} (score págs. 1-18, con portada y nota; violín I 19-25, violín II 26-31, viola 32-38, violonchelo 39-44). Audio de 10:59 vs 12' del PDF: se cargó la duración del PDF.`,
});

// --- LOTE CUARTETO DE CUERDAS B (cuarteto_cuerdas-14…26). Cortes verificados por texto de encabezados y renderizando a PNG la 1.ª página de cada pieza.
function cqbOverride(id, extra) {
  const prev = OVERRIDES[id] || {};
  OVERRIDES[id] = { ...prev, ...extra, comentarios: [extra.comentarios === null ? null : prev.comentarios, extra.comentarios].filter(Boolean).join(" ") || undefined };
}
const CQB_FORMACION = ["Vn", "Vn", "Va", "Vc"];
const cqbSplit = (id, file, pages, parts, comentarios) =>
  cqbOverride(id, {
    formacion: CQB_FORMACION,
    ignorarArchivos: [file],
    splitCombined: { file, pages, parts },
    comentarios: `PDF «score y partes» dividido por silla (${parts.map((p) => `${p.instrument} ${p.start}-${p.end}`).join("; ")}).${comentarios ? ` ${comentarios}` : ""}`,
  });
const cqbSolo = (id, nota) =>
  cqbOverride(id, {
    formacion: CQB_FORMACION,
    notasCatalogo: [nota || "Solo SCORE: el PDF trae únicamente la partitura general (sin partes por silla)"],
  });
cqbSplit("cuarteto_cuerdas-14", "Odiseo y el mar cuarteto de cuerdas María Suárez AAC.pdf", 45, [
  { instrument: "SCORE", start: 1, end: 25 },
  { instrument: "Violín 1", start: 26, end: 31 },
  { instrument: "Violín 2", start: 32, end: 36 },
  { instrument: "Viola", start: 37, end: 41 },
  { instrument: "Violoncello", start: 42, end: 45 },
]);
// Oliva: un PDF «score + partes» por movimiento (subcarpetas) → SCORE y cada parte unidas I+II+III
cqbOverride("cuarteto_cuerdas-15", {
  formacion: CQB_FORMACION,
  mergeScore: undefined,
  mergeSplit: {
    sources: [
      { file: "Cuarteto Tangueado I mov. 5.20/Cuarteto Tangueado I mov 5.21.pdf", pages: 18, parts: [
        { instrument: "SCORE", start: 1, end: 7 }, { instrument: "Violín 1", start: 8, end: 9 }, { instrument: "Violín 2", start: 10, end: 12 },
        { instrument: "Viola", start: 13, end: 15 }, { instrument: "Violoncello", start: 16, end: 18 } ] },
      { file: "Cuarteto Tangueado II mov. 5.47/Cuarteto Tangueado II 5.47.pdf", pages: 16, parts: [
        { instrument: "SCORE", start: 1, end: 8 }, { instrument: "Violín 1", start: 9, end: 10 }, { instrument: "Violín 2", start: 11, end: 12 },
        { instrument: "Viola", start: 13, end: 14 }, { instrument: "Violoncello", start: 15, end: 16 } ] },
      { file: "Cuarteto Tangueado III mov. 4.17/cuarteto tangueado III mov 4.17.pdf", pages: 24, parts: [
        { instrument: "SCORE", start: 1, end: 12 }, { instrument: "Violín 1", start: 13, end: 15 }, { instrument: "Violín 2", start: 16, end: 18 },
        { instrument: "Viola", start: 19, end: 21 }, { instrument: "Violoncello", start: 22, end: 24 } ] },
    ],
  },
  comentarios: null,
});
OVERRIDES["cuarteto_cuerdas-15"].comentarios =
  "Cada movimiento venía en su subcarpeta con un PDF «score + partes» (I 18 págs., II 16, III 24); se dividió cada uno por silla y se unieron los 3 movimientos en un único SCORE y una parte por silla (merge_pdfs.py). Un audio por movimiento.";
cqbSplit("cuarteto_cuerdas-16", "En la emboscada- 3'18''.pdf", 29, [
  { instrument: "SCORE", start: 1, end: 13 },
  { instrument: "Viola", start: 14, end: 17 },
  { instrument: "Violín 1", start: 18, end: 21 },
  { instrument: "Violín 2", start: 22, end: 25 },
  { instrument: "Violoncello", start: 26, end: 29 },
]);
cqbSplit("cuarteto_cuerdas-17", "Pérez Tedesco - Quartetto2 Dolci rose.pdf", 22, [
  { instrument: "SCORE", start: 1, end: 10 },
  { instrument: "Violín 1", start: 11, end: 13 },
  { instrument: "Violín 2", start: 14, end: 16 },
  { instrument: "Viola", start: 17, end: 19 },
  { instrument: "Violoncello", start: 20, end: 22 },
]);
cqbSplit("cuarteto_cuerdas-19", "Marcelo Rodríguez - aforismos_ Cuarteto de Cuerdas- 6 min 30 seg PARTITURA.pdf", 16, [
  { instrument: "SCORE", start: 1, end: 8 },
  { instrument: "Violín 1", start: 9, end: 10 },
  { instrument: "Violín 2", start: 11, end: 12 },
  { instrument: "Viola", start: 13, end: 14 },
  { instrument: "Violoncello", start: 15, end: 16 },
]);
cqbSplit("cuarteto_cuerdas-20", "FIGUEROA-ADRIANA-TANGOIMPRESIONES-STRING QUARTET-8MIN.pdf", 43, [
  { instrument: "SCORE", start: 1, end: 20 },
  { instrument: "Violoncello", start: 21, end: 25 },
  { instrument: "Viola", start: 26, end: 31 },
  { instrument: "Violín 1", start: 32, end: 37 },
  { instrument: "Violín 2", start: 38, end: 43 },
]);
cqbSplit("cuarteto_cuerdas-21", "FIGUEROA-ADRIANA-ALUCITANGO-STRING QUARTET MAS FLAUTA-8MIN.pdf", 70, [
  { instrument: "SCORE", start: 1, end: 36 },
  { instrument: "Violoncello", start: 37, end: 43 },
  { instrument: "Flauta", start: 44, end: 50 },
  { instrument: "Viola", start: 51, end: 57 },
  { instrument: "Violín 1", start: 58, end: 64 },
  { instrument: "Violín 2", start: 65, end: 70 },
], "Cuarteto de cuerdas + flauta. El SCORE incluye las notas de ejecución (págs. 33-36).");
OVERRIDES["cuarteto_cuerdas-21"].formacion = ["Vn", "Vn", "Va", "Vc", "Fl"];
cqbSplit("cuarteto_cuerdas-22", "Flavio Romanelli - Urdimbre.pdf", 22, [
  { instrument: "SCORE", start: 1, end: 10 },
  { instrument: "Violín 1", start: 11, end: 13 },
  { instrument: "Violín 2", start: 14, end: 16 },
  { instrument: "Viola", start: 17, end: 19 },
  { instrument: "Violoncello", start: 20, end: 22 },
]);
cqbSplit("cuarteto_cuerdas-23", " La luz mala - 6,20 minutos-cuarteto de cuerdas-DAntona Esteban .pdf", 38, [
  { instrument: "SCORE", start: 1, end: 15 },
  { instrument: "Violoncello", start: 16, end: 21 },
  { instrument: "Viola", start: 22, end: 27 },
  { instrument: "Violín 1", start: 28, end: 33 },
  { instrument: "Violín 2", start: 34, end: 38 },
]);
cqbSplit("cuarteto_cuerdas-24", "Luna Maximiliano-Cuarteto Miniaturas-8m10s.pdf", 32, [
  { instrument: "SCORE", start: 1, end: 19 },
  { instrument: "Violín 1", start: 20, end: 22 },
  { instrument: "Violín 2", start: 23, end: 26 },
  { instrument: "Viola", start: 27, end: 29 },
  { instrument: "Violoncello", start: 30, end: 32 },
]);
cqbSolo("cuarteto_cuerdas-25", "Solo SCORE: el PDF (22 págs.) trae únicamente la partitura general (Vln. I, Vln. II, Vla., Vc.), sin partes por silla");
cqbSolo("cuarteto_cuerdas-26", "Solo SCORE: el PDF (14 págs.) trae únicamente la partitura general, sin partes por silla");
// Notas de catálogo 16-20 (cuarteto B): públicas primero; internas con prefijo `[interno] `. `notas` reemplaza la composición automática.
for (const [id, notas] of Object.entries({
  "cuarteto_cuerdas-16": "Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» (29 págs.) dividido por silla; cortes verificados con PNG",
  "cuarteto_cuerdas-17": "Cuarteto de cuerdas · duracion_aproximada · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (22 págs.) dividido por silla; la carpeta traía una parte «Violín» duplicada de Violín 2 (se eliminó)",
  "cuarteto_cuerdas-18": "Cuarteto de cuerdas en tres movimientos · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (74 págs.) dividido por silla · [interno] el PDF «link de audios y notas» trae 3 videos de YouTube (uno por movimiento) que no se cargaron como link_youtube; duración total aprox. 15 min según ese PDF (se cargó 14' del catálogo)",
  "cuarteto_cuerdas-19": "Cuarteto de cuerdas · Partitura, partes por instrumento y audio (grabación de ensayo) · [interno] PDF único «score + partes» (16 págs.) dividido por silla",
  "cuarteto_cuerdas-20": "Cuarteto de cuerdas · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (43 págs.) dividido por silla; cortes verificados",
})) OVERRIDES[id] = { ...(OVERRIDES[id] || {}), notas };
// Notas de catálogo (públicas primero; internas con prefijo `[interno] `) para 21-26. `notas` reemplaza la composición automática.
for (const [id, notas] of Object.entries({
  "cuarteto_cuerdas-21": "Cuarteto de cuerdas y flauta · Partitura y partes por instrumento (flauta, violines, viola y violonchelo) · [interno] PDF único «score + partes» dividido por silla; el SCORE incluye las notas de ejecución (págs. 33-36); sin audio",
  "cuarteto_cuerdas-22": "Cuarteto de cuerdas · Partitura y partes por instrumento · [interno] PDF único «score + partes» dividido por silla; sin audio",
  "cuarteto_cuerdas-23": "Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» dividido por silla; audio 6:26 vs 6'20'' del PDF (se cargó la del PDF)",
  "cuarteto_cuerdas-24": "Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» dividido por silla; audio 8:06 vs 8'10'' del PDF (se cargó la del PDF)",
  "cuarteto_cuerdas-25": "Cuarteto de cuerdas · duracion_aproximada · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Violín 1, Violín 2, Viola y Violoncello): no están en la entrega, solo se recibió la partitura general (SCORE único de 22 págs., auditado)",
  "cuarteto_cuerdas-26": "Cuarteto de cuerdas · duracion_aproximada · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Violín 1, Violín 2, Viola y Violoncello): no están en la entrega, solo se recibió la partitura general (SCORE único de 14 págs., auditado)",
})) OVERRIDES[id] = { ...(OVERRIDES[id] || {}), notas };
// Alucitango = cuerdas + flauta → ORQUESTA (skill: «Str más cualquier viento»)
OVERRIDES["cuarteto_cuerdas-21"] = { ...OVERRIDES["cuarteto_cuerdas-21"], archivoDestino: "ORQUESTA" };
// Notas de catálogo cuarteto 11-15 (públicas primero; internas con prefijo `[interno] `). La 10 (Quipus) se define arriba con QUIPUS_NOTAS.
for (const [id, notas] of Object.entries({
  "cuarteto_cuerdas-11": "Cuarteto de cuerdas · duracion_aproximada · Admite movimientos sueltos · Partitura y partes por instrumento; sin audio · [interno] obra preexistente reutilizada (obras.id 3173): no se copió la carpeta del PDF · [interno] duración en la BD 16' vs 17' del PDF (se conservó la de la BD)",
  "cuarteto_cuerdas-12": "Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «partitura + partes» (44 págs.) dividido por silla",
  "cuarteto_cuerdas-13": "Cuarteto de cuerdas en cuatro movimientos · Partitura, partes por instrumento y audio (un archivo por movimiento) · [interno] PDF único «score y partes» (100 págs.) dividido por silla",
  "cuarteto_cuerdas-14": "Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score y partes» (45 págs.) dividido por silla · [interno] duración tomada del audio (9:06)",
  "cuarteto_cuerdas-15": "Cuarteto de cuerdas en tres movimientos · duracion_aproximada · Partitura, partes por instrumento y audio (un archivo por movimiento) · [interno] un PDF «score + partes» por movimiento: se dividió cada uno por silla y se unieron los 3 en un SCORE y una parte por silla",
})) OVERRIDES[id] = { ...(OVERRIDES[id] || {}), notas };

// --- AUDITORÍA DE ORGÁNICOS vientos / metales / percusión (2026-12-10): notas finales de catálogo (públicas primero; internas con `[interno] `).
// SCORE único = `completo` (criterio del resto de los orgánicos); `sin_material` solo si no hay partitura ni partes suficientes (vientos-27: solo flauta).
for (const [id, notas] of Object.entries({
  "vientos-02": "Ficha: «11'+». Flauta, oboe, fagot y trompa · Partitura y partes por instrumento · [interno] obra preexistente reutilizada (obras.id 3333); no se copió la carpeta del PDF · [interno] la parte de Flauta enlazada tenía 14 págs. (Cuarteto incaico + 7 págs. de otra obra, Primal): se reenlazó al PDF de flauta del Op. 32 (7 págs.) que ya estaba en la carpeta de la obra",
  "vientos-13": "Quinteto de vientos: flauta, oboe, clarinete, corno y fagot · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Flauta, Oboe, Clarinete, Corno, Fagot): no estaban en la entrega (solo SCORE de 28 págs.); reclamar a Figueroa Mañas · [interno] formación tomada de la partitura · " + AUDIO_MIDI_REF,
  "vientos-14": "Quinteto de vientos: flauta, oboe, clarinete, corno y fagot · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Flauta, Oboe, Clarinete, Corno, Fagot): no estaban en la entrega (solo SCORE de 16 págs.); reclamar a Gentile · [interno] formación tomada de la partitura",
  "vientos-15": "Trío: flauta, clarinete y saxo alto (saxo reemplazable por corno) · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Flauta, Clarinete, Saxo alto): no estaban en la entrega (solo SCORE de 16 págs.); reclamar a Gentile",
  "vientos-16": "Trío: flauta (y flauta en sol), oboe y clarinete · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Flauta, Oboe, Clarinete): no estaban en la entrega (la carpeta trae solo el PDF de la partitura de 10 págs. y un mp3); reclamar a Gentile",
  "vientos-18": "Quinteto de maderas: flauta, oboe, clarinete en Sib, corno en Fa y fagot · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Flauta, Oboe, Clarinete, Corno, Fagot): no estaban en la entrega (solo SCORE de 25 págs. con portada y nota de programa); reclamar a Tellechea · [interno] formación tomada de la partitura",
  "vientos-27": "Quinteto de vientos · duracion_aproximada · Solo hay la parte de flauta y el audio (sin partitura general ni el resto de las partes) · [interno] faltan SCORE, Oboe, Clarinete, Corno y Fagot: no estaban en la entrega (la carpeta original trae solo un PDF de Flauta y un mp3); reclamar a Perazzo · [interno] formación estándar de quinteto asumida (sin evidencia en el PDF ni en los archivos)",
  "metales-01": "Versión para 2 trompetas, corno, trombón y tuba · Partitura y partes por instrumento · [interno] obra preexistente reutilizada (obras.id 3064); no se copió la carpeta del PDF · [interno] las partes ya estaban en la carpeta de la obra, en subcarpetas por movimiento (I, II, III), pero sin enlazar en la BD: se unieron los 3 movimientos en un PDF por instrumento (merge_pdfs.py) y se cargaron · [interno] los «links Youtube» de la carpeta del PDF son de la versión para quinteto de clarinetes (Quinteto de clarinetes de Buenos Aires, canal Fernando Lerman, 2016; I 3:57, II 4:01, III 4:11 = 12:09; públicos): verificados y cargados en link_youtube como referencia auditiva (2026-12-11) · " + AUDIO_OTRA_FORMACION,
  "metales-03": "Quinteto de metales: 2 trompetas, corno, trombón y tuba · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Trompeta 1, Trompeta 2, Corno, Trombón, Tuba): no estaban en la entrega (el archivo es un PDF de 3 págs. con portada + partitura general); reclamar a Pérez Tedesco",
  "metales-05": "Trío: trompeta, corno y tuba · duracion_aproximada · Solo partitura general (sin partes por instrumento) · [interno] faltan las partes por instrumento (Trompeta en Sib, Corno en Fa, Tuba): no estaban en la entrega (solo SCORE de 19 págs.); reclamar a Gentile",
  "percusion-02": "Vibráfono y piano (el archivo dice «puede adaptarse para vibráfono y marimba») · Solo partitura general (vibráfono y piano en la misma hoja) · [interno] faltan las partes separadas de Vibráfono y Piano: no estaban en la entrega (solo SCORE de 16 págs.; cada instrumento tiene su pentagrama en la partitura); reclamar a Gentile si se quieren partes individuales",
  "percusion-03": "Versión para marimba y vibráfono · Solo partitura general (marimba y vibráfono en la misma hoja) · [interno] faltan las partes separadas de Marimba y Vibráfono: no estaban en la entrega (solo SCORE de 10 págs.; cada instrumento tiene su pentagrama en la partitura); reclamar a Lerman si se quieren partes individuales · [interno] el .txt de la carpeta tiene un link de YouTube de la versión soprano sax y marimba (otra versión), verificado y cargado en link_youtube como referencia auditiva: «Tres músicas recicladas 1.Astitor», canal Fernando Lerman, 2019, Yamila Bavio (sax soprano) y Marcos Cabezaz (marimba), 3:47, público (2026-12-11) · " + AUDIO_OTRA_FORMACION,
  "percusion-07": "Dúo de percusión · duracion_aproximada · Solo partitura general (los dos percusionistas en la misma hoja) · [interno] faltan las partes separadas de cada percusionista: no estaban en la entrega (solo SCORE de 12 págs.); reclamar a Pérez Tedesco si se quieren partes individuales",
  "percusion-09": "Ensamble de percusión: glockenspiel, xilófono, vibráfono, congas y accesorios (5 pentagramas) · Solo partitura general (sin partes por intérprete) · [interno] faltan las partes por intérprete: no estaban en la entrega (solo SCORE de 9 págs.); reclamar a Figueroa Mañas · [interno] instrumentación pendiente: la partitura no indica la cantidad de intérpretes",
  "percusion-10": "Vibráfono y xilófono · Solo partitura general (xilófono y vibráfono en la misma hoja) · [interno] faltan las partes separadas de Vibráfono y Xilófono: no estaban en la entrega (solo SCORE de 12 págs.; cada instrumento tiene su pentagrama en la partitura); reclamar a Figueroa Mañas si se quieren partes individuales",
  "percusion-11": "Una marimba, dos intérpretes · Solo partitura gráfica manuscrita (13 págs.) · [interno] título «Artistn» confirmado por el usuario (2026-12-11) · [interno] dudosa: es una partitura gráfica única para los dos intérpretes; no se reclaman partes salvo que el compositor tenga una versión por intérprete · [interno] el mp4 de la carpeta (concierto de otro grupo, 64:37) no se importa como video: solo su audio, como referencia; la duración de la obra sigue pendiente · " + AUDIO_OTRA_FORMACION,
})) OVERRIDES[id] = { ...(OVERRIDES[id] || {}), notas };
// Quinteto NOA (metales, obra 3064): las partes de cada movimiento (subcarpetas I, II, III) se unieron con merge_pdfs.py en un PDF por instrumento
// (Trompeta 1, Trompeta 2, Corno, Trombón, Tuba — «<Instrumento> - Quinteto NOA - Lerman, F.pdf», en la carpeta de la obra) y se enlazaron en obras_particellas (ids 6229, 6230, 1831, 5394, 7121).
// Cuarteto incaico (obra 3333): la parte de Flauta se reenlazó (id 11815) al PDF «Flauta - Op 32. Cuarteto incaico. - Llamazares, P.pdf» (7 págs.).
// ---------------------------------------------------------------------------------------------------------------------------------
// DURACIONES (2026-12-11, decisiones del usuario: «donde falta duración, usar la del audio» y «preguntar solo si la diferencia es > 1 min»)
// 1) DURACION_DESDE_AUDIO: obras con audio de archivo cuya duración estaba marcada `duracion_aproximada` → `obras.duracion_segundos` = audio
//    (suma de movimientos, ffprobe, redondeada al segundo). Se quita `duracion_aproximada` y se agrega `[interno] duración tomada del audio (m:ss)`
//    (salvo `false`: la nota ya traía un segmento equivalente). Artistn (percusion-11) NO entra: su mp3 es el concierto de 64:37 de otro grupo.
// 2) DURACION_DIFIERE: duración cargada (no aproximada) vs audio con diferencia ESTRICTAMENTE > 60 s: se deja la cargada y se anota para reclamar.
// Un segmento de esta lista nunca se duplica.
export const DURACION_DESDE_AUDIO = {
  "quinteto_cuerdas-01": [563, "9:23", false], // Sosa Cacace, Ríos arcoíris (3996)
  "cuarteto_cuerdas-01": [590, "9:50", true], // Fiorentino, Cuarteto Nro. 2 (4008): 600 → 590
  "cuarteto_cuerdas-10": [610, "10:10", false], // Iglesias Rossi, Quipus (4023; misma obra que quinteto_cuerdas-02)
  "quinteto_cuerdas-02": [610, "10:10", false],
  "cuarteto_cuerdas-04": [148, "2:28", true], // Koppisch, Remembranzas 3 (4011): 180 → 148
  "metales-05": [445, "7:25", true], // Gentile, Zu Dritt (3945)
  "metales-08": [399, "6:39", true], // Fiorentino, Tríptico (3948): 420 → 399
  "vientos-10": [380, "6:20", false], // Picciuolo, Cuatro piezas breves Op. 21 (3329; suma de las 4 piezas)
  "quinteto_cuerdas-10": [510, "8:30", true], // Adamo, Seis poemas Op. 11 (4003): 570 → 510
  "cuarteto_cuerdas-15": [932, "15:32", true], // Oliva, Cuarteto tangueado (4027): 924 → 932
  "vientos-21": [392, "6:32", true], // Adamo, Quinteto de vientos Op. 57 (3978): 400 → 392
  "cuarteto_cuerdas-25": [367, "6:07", true], // Tellechea, Insinuación Nro. 1 (4021): 360 → 367
  "cuarteto_cuerdas-26": [256, "4:16", true], // Tellechea, Insinuación Nro. 2 (4022): 240 → 256
  "vientos-27": [817, "13:37", true], // Perazzo, Suite de danzas (3984; sigue sin_material)
};
export const DURACION_DIFIERE = {
  "cuarteto_cuerdas-13": ["13:30", "16:05"], // Ventura de Buligovich, Cuarteto Nro. 2 «Danzas» (4025)
  "vientos-24": ["4:20", "6:54"], // Bologna, Cosmopolita (3981)
  "cuarteto_cuerdas-06": ["10:00", "7:42"], // Gentile, Dos paisajes (4013)
  "vientos-06": ["4:37", "5:52"], // Rodríguez, La Verónica (3330)
  "cuarteto_cuerdas-12": ["12:00", "10:59"], // Llamazares, Cuarteto Op. 37 (4024)
};
const _addSegmento = (id, seg) => {
  const ov = (OVERRIDES[id] = { ...(OVERRIDES[id] || {}) });
  if (ov.notas) {
    if (!ov.notas.includes(seg)) ov.notas += ` · ${seg}`;
  } else if (!(ov.notasCatalogo || []).includes(seg)) ov.notasCatalogo = [...(ov.notasCatalogo || []), seg];
};
// 3) DURACION_DESDE_LINK (2026-12-11): obras sin archivo de audio cuya duración falta o es «aproximada»: se toma la del link de obras.link_youtube
//    (yt-dlp; suma por movimiento). [segundos, m:ss, otraVersion]. `otraVersion` = el link es de otra formación (referencia auditiva).
//    Medidos: 3 escenas 8:34, Hornero 10:24, Duello 7:48 (SoundCloud, Popocatepetl Percussion Duo, misma formación), Grooving 5:45 (Cuarteto Fénix),
//    Dolci rose 7:21 (todos misma obra y formación, obra completa) + Lerman (links de otra versión): NOA vientos 12:09, Astitor 3:47, 4 escenas tangueras 19:18.
//    Ninguno requirió regla B (diferencia > 60 s solo con link de OTRA versión). Diz (3173, Spotify) NO entra: el link cubre solo el mov. 1 (Tango, 6:03).
export const DURACION_DESDE_LINK = {
  "vientos-20": [729, "12:09", true], // Lerman, Quinteto NOA (versión para vientos; 3977): 3:57+4:01+4:11 del arreglo para clarinetes
  "percusion-03": [227, "3:47", true], // Lerman, Astitor (3987): versión sax soprano y marimba
  "quinteto_cuerdas-08": [1158, "19:18", true], // Lerman, 4 escenas tangueras (4001): 5:35+4:40+3:46+5:17 (versión sax alto y piano)
  "vientos-04": [514, "8:34", false], // Pérez Tedesco, 3 escenas (3962): 540 → 514
  "percusion-07": [624, "10:24", false], // Pérez Tedesco, El hornero compadrito (3991): 540 → 624
  "percusion-08": [468, "7:48", false], // Pérez Tedesco, Duello (3992): 360 → 468
  "vientos-17": [345, "5:45", false], // Romanelli, Grooving in a Dorian Wooden Beat Box (3974): 300 → 345
  "cuarteto_cuerdas-17": [441, "7:21", false], // Pérez Tedesco, Quartetto n.º 2 «Dolci rose» (4029): 480 → 441
};
const _sinMarcaDuracion = (ov) => {
  if (ov.notas) ov.notas = ov.notas.split(" · ").filter((s) => s !== "duracion_aproximada" && s !== "duracion_pendiente").join(" · ");
  if (ov.notasCatalogo) ov.notasCatalogo = ov.notasCatalogo.filter((s) => s !== "duracion_aproximada" && s !== "duracion_pendiente");
};
for (const [id, [segundos, ts, agregar]] of Object.entries(DURACION_DESDE_AUDIO)) {
  const ov = (OVERRIDES[id] = { ...(OVERRIDES[id] || {}), duracionSegundos: segundos });
  _sinMarcaDuracion(ov);
  if (agregar) _addSegmento(id, `[interno] duración tomada del audio (${ts})`);
}
for (const [id, [segundos, ts, otraVersion]] of Object.entries(DURACION_DESDE_LINK)) {
  const ov = (OVERRIDES[id] = { ...(OVERRIDES[id] || {}), duracionSegundos: segundos });
  _sinMarcaDuracion(ov);
  _addSegmento(id, otraVersion ? `[interno] duración tomada del link de otra versión (${ts})` : `[interno] duración tomada del link (${ts})`);
}
// Diz (3173): el link de Spotify de la BD es solo el movimiento 1 (Tango, 6:03): no sirve para la duración total (sigue aproximada, 16').
_addSegmento("cuarteto_cuerdas-11", "[interno] el link de Spotify cubre solo el mov. 1 (Tango, 6:03): no sirve para medir la duración total; sigue aproximada");
for (const [id, [cargada, audio]] of Object.entries(DURACION_DIFIERE)) {
  _addSegmento(id, `[interno] duración difiere del audio (cargada ${cargada} vs audio ${audio}): confirmar con el compositor`);
}
