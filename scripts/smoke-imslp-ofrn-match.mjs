#!/usr/bin/env node
import {
  foldMatchText,
  matchImslpRowToObras,
  extractOpusNumber,
  extractWorkNumber,
} from "./lib/imslpOfrnMatch.mjs";

const imslp = {
  id: 10182,
  work_title: "Sinfonía Nro. 3",
  work_title_alt: "Symphony No.3, Op.36",
  imslp_page_title: "Symphony No.3, Op.36 (Farrenc, Louise)",
  composer_apellido: "Farrenc",
  id_compositor: 3287,
};

const obras = [
  {
    id: 2805,
    titulo: "Sinfonía Nro 3, Op 36<br>I. Adagio - Allegro",
    estado: "Oficial",
    obras_compositores: [
      {
        rol: "compositor",
        compositores: { id: 108, apellido: "Farrenc", nombre: "Louise" },
      },
    ],
  },
];

if (foldMatchText("Sinfonía Nro. 3") !== "sinfonia n 3") {
  throw new Error(`fold unexpected: ${foldMatchText("Sinfonía Nro. 3")}`);
}
if (extractOpusNumber("Symphony No.3, Op.36") !== 36) {
  throw new Error("opus");
}
if (extractWorkNumber("Sinfonía Nro. 3") !== 3) {
  throw new Error("work number");
}
if (extractWorkNumber("Concierto para Piano N° 3") !== 3) {
  throw new Error(`degree number: ${foldMatchText("Concierto para Piano N° 3")}`);
}

const hit = matchImslpRowToObras(imslp, obras, { minScore: 70 });
if (!hit || hit.obra.id !== 2805) {
  throw new Error(`expected Farrenc 2805, got ${JSON.stringify(hit)}`);
}

const prokObras = [
  {
    id: 2201,
    titulo: "Concierto para Piano N° 3 en Do Mayor, Op. 26",
    estado: "Oficial",
    obras_compositores: [
      { rol: "compositor", compositores: { id: 1, apellido: "Prokofiev", nombre: "Sergei" } },
    ],
  },
];
const bad = matchImslpRowToObras(
  {
    work_title: "Concierto para Piano Nro. 1",
    work_title_alt: "Piano Concerto No.1, Op.10",
    composer_apellido: "Prokofiev",
    id_compositor: 1,
  },
  prokObras,
  { minScore: 70 },
);
if (bad) throw new Error(`Prokofiev false positive: ${JSON.stringify(bad)}`);

const vivaldi = matchImslpRowToObras(
  {
    work_title: "Concierto para Violoncello",
    work_title_alt: "Cello Concerto in B minor, RV 424",
    composer_apellido: "Vivaldi",
  },
  [
    {
      id: 2326,
      titulo: "Concierto para 2 Violoncello y Cuerdas en Sol m, RV 531",
      estado: "Oficial",
      obras_compositores: [
        { rol: "compositor", compositores: { id: 2, apellido: "Vivaldi" } },
      ],
    },
  ],
  { minScore: 70 },
);
if (vivaldi) throw new Error(`Vivaldi RV false positive: ${JSON.stringify(vivaldi)}`);

console.log("ok smoke-imslp-ofrn-match", hit.reason, hit.score);
