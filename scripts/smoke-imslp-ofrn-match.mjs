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

const hit = matchImslpRowToObras(imslp, obras, { minScore: 70 });
if (!hit || hit.obra.id !== 2805) {
  throw new Error(`expected Farrenc 2805, got ${JSON.stringify(hit)}`);
}
console.log("ok smoke-imslp-ofrn-match", hit.reason, hit.score);
