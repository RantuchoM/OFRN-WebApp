// Chequeo rápido de `cicloNmaNotasLegibles`:  node src/utils/cicloCamaraNma.notas.check.mjs
import assert from "node:assert/strict";
import { cicloNmaNotasLegibles } from "./cicloCamaraNma.js";

const pub = (s) => cicloNmaNotasLegibles(s).publicas;
const int = (s) => cicloNmaNotasLegibles(s).internas;

// Públicas: formación, duración, material y observaciones de la obra.
assert.deepEqual(pub("Trío: trompeta, corno y tuba · duracion_aproximada"), [
  "Trío: trompeta, corno y tuba",
  "Duración aproximada",
]);
assert.equal(cicloNmaNotasLegibles("duracion_aproximada").aproximada, true);
assert.deepEqual(pub("duracion_pendiente · sin_material"), ["Duración a confirmar", "Sin material"]);
assert.deepEqual(pub("Cuarteto de cuerdas + flauta"), ["Cuarteto de cuerdas + flauta"]);
assert.deepEqual(pub("Versión para 2 trompetas, corno, trombón y tuba"), [
  "Versión para 2 trompetas, corno, trombón y tuba",
]);
assert.deepEqual(pub("Admite movimientos sueltos"), ["Admite movimientos sueltos"]);
assert.deepEqual(
  pub("Material parcial: la carpeta solo trae la parte de flauta y el audio (sin partitura ni el resto de las partes)"),
  ["Material parcial: la carpeta solo trae la parte de flauta y el audio (sin partitura ni el resto de las partes)"],
);
assert.deepEqual(pub("En la carpeta solo hay parte de flauta y audio"), [
  "En la carpeta solo hay parte de flauta y audio",
]);
assert.deepEqual(pub("Instrumentación pendiente: la partitura no indica cantidad de intérpretes"), [
  "Instrumentación pendiente: la partitura no indica cantidad de intérpretes",
]);

// Internas: pipeline de carga.
const internas = [
  "Obra preexistente reutilizada (obras.id 3330); no se copió la carpeta del PDF",
  "Reutiliza la obra existente 3333",
  "Duda con obras.id 3329 «Cuatro piezas breves, Op. 21» (Picciuolo, quinteto de vientos, 4:17): no se reutilizó",
  "Un solo PDF (partitura general de conjunto de percusión): queda como SCORE",
  "Un solo PDF de 19 págs. (partitura general del trío, sin partes separadas): queda como SCORE",
  "PDF combinado no dividido en partes",
  "Duración del PDF 4'20'' pero el audio de la carpeta dura 6'54'': revisar cuál es la correcta",
  "Formación estándar asumida (sin evidencia en el PDF ni en los archivos)",
  "Sin audio; el mp4 de la carpeta (video de otro grupo) no se importa, duración pendiente",
  "Generado por script de seed con ffprobe",
  "OCR del manifiesto pendiente de revisión",
  "Estaba guardada en la carpeta de metales",
];
for (const s of internas) {
  assert.deepEqual(pub(s), [], `debería ser interna: ${s}`);
  assert.deepEqual(int(s), [s]);
}

// Prefijo explícito [interno] (siempre interno, se quita el prefijo).
{
  const r = cicloNmaNotasLegibles("Trío: flauta, oboe y clarinete · [interno] revisar con el autor · duracion_aproximada");
  assert.deepEqual(r.publicas, ["Trío: flauta, oboe y clarinete", "Duración aproximada"]);
  assert.deepEqual(r.internas, ["revisar con el autor"]);
  assert.equal(r.textoInterno, "revisar con el autor");
  assert.equal(r.aproximada, true);
}
assert.deepEqual(int("[interno] texto cualquiera"), ["texto cualquiera"]);
assert.deepEqual(pub("[INTERNO] texto cualquiera"), []);

// Códigos técnicos sin traducción y marcas de carga se descartan.
{
  const r = cicloNmaNotasLegibles("cosa_rara · Ciclo Cámara NMA [lote=1] · Hola");
  assert.deepEqual(r.publicas, ["Hola"]);
  assert.deepEqual(r.internas, []);
}
// Vacío / null.
assert.deepEqual(cicloNmaNotasLegibles(null), {
  publicas: [],
  internas: [],
  texto: "",
  textoInterno: "",
  aproximada: false,
});

console.log("cicloNmaNotasLegibles: OK");
