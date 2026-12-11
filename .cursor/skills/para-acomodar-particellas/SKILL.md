---
name: para-acomodar-particellas
description: >-
  Procesa PDFs de particellas en «Para acomodar» (Google Drive local): divide
  combinados IMSLP, recorta portadas, renombra canónicamente (PDF + AUDIO mp3/wav),
  genera seed SQL y sincroniza obras en Supabase. Descarga partes desde IMSLP
  (el PDF está en el CDN, no en Special:ImagefromIndex). Usar cuando el usuario
  pida acomodar, recortar, dividir o renombrar particellas/audio, carpetas en
  Para acomodar, bajar partes de IMSLP, o procesar PDFs IMSLP para una obra.
---

# Para acomodar — Particellas PDF

## Cuándo usar

- Carpeta en `H:\Mi unidad\Archivo General OFRN\Para acomodar` o link Drive equivalente.
- PDFs IMSLP sin renombrar, combinados (vientos/metales en un solo archivo) o con portada escaneada.
- Obra ya existe en BD (`obras.id`) o hay que crearla vía seed.

## Convenciones OFRN

| Regla | Detalle |
|-------|---------|
| Carpeta | `Apellido, I. - Título` (ej. `Falla, M. - Danza Española Nro 1 ('La Vida Breve')`) |
| PDF (con nº catálogo) | `Instrumento - Título - op.11 - Compositor, I.pdf`. El op./MWV/BIS va **después del título**, no antes |
| PDF (sin nº catálogo) | `Instrumento - Título - Compositor, I.pdf` — **no** incluir `S/N`, `S-N`, `S. N.` ni placeholder |
| Contrafagot | La parte es el contrafagot. El PDF empieza con `Fg Contrafagot`, igual que el piccolo con `Fl Piccolo`: `Fg Contrafagot - Título - op.11 - Compositor, I.pdf` (catálogo después del título; sin `S/N`). `nota_organico` / observación = exactamente `CFg`. Un fagot cuya observación menciona el doble conserva su nombre de fagot y esa nota |
| Audio (mp3/wav) | `AUDIO - {resto del nombre}.mp3` / `.wav` — prefijo obligatorio. El matcher ignora archivos que empiezan con `AUDIO` (y `PORTADA`). No asociar audio a instrumentos. |
| `workNumber` en catálogo | `null` u omitir cuando no hay op./catálogo; nunca `"S/N"` |
| Combinados | **Un PDF, varias partes en la misma hoja** → sufijo `1y2`, `3y4`, `1y2y3` (nunca `1-2`). Son sillas distintas |
| Transposición | **Misma silla, distinta afinación** (Re/Sib, D/Bb, `in D`/`in B`, `en Re`/`en Sib`) → **una** particella y varios links en `url_archivo`. No son slots distintos. El orgánico cuenta sillas, no PDFs |
| Portadas | Página 1 IMSLP (título del grupo) se **excluye** al extraer |
| `link_drive` | Carpeta original; **no** `copiar_carpeta_a_archivo`. Al archivar se **mueve** esa misma carpeta (el id de Drive no cambia) |
| `obras.titulo` | Formato de programa (tonalidad + movimientos de IMSLP). Ver abajo. No va en la carpeta ni en el nombre del PDF |
| Duración | `obras.duracion_segundos` (entero, en segundos). Ver abajo |
| YouTube | `obras.link_youtube` solo si el video es de esa obra y la fuente es identificable. Ver abajo |
| Spec viva | Actualizar `docs/specs/repertoire-ux-evolution.md` al cerrar |

## Archivar según orgánico

Cuando las carpetas de Para acomodar ya están en BD, se mueven (no se copian) a `H:\Mi unidad\Archivo General OFRN\` según `obras.instrumentacion`. El id de Drive se conserva, así que `link_drive` sigue válido.

| Orgánico | Destino |
|----------|---------|
| Solo `Str` (puede sumar Key, voz o bandoneón; sin vientos ni perc) | `CUERDAS` |
| `Str` más cualquier viento, o `Str` + Perc | `ORQUESTA` |
| Maderas y a lo sumo 1 corno, sin cuerdas (cuarteto / quinteto de vientos) | `VIENTOS\MADERAS` |
| Solo bronces, sin sax ni teclado | `VIENTOS\BRONCES` |
| Bronces + sax o teclado, sin cuerdas (combo / big band) | `BIG BAND` |
| Vientos mixtos sin cuerdas, octeto (2 cornos), o el nombre dice `[banda]` | `VIENTOS` |
| Solo percusión | `PERCUSIÓN` |
| Percusión con teclado (vibráfono y piano) | `PERCUSIÓN` |

No mover si el orgánico es solo coro (`Ch`) o solo piano (`Key`), si hay varias obras con orgánico distinto para el mismo título, o si en el destino ya existe una carpeta con el mismo nombre.

## Flujo (checklist)

```
- [ ] 1. Identificar obra (id, título, compositor) en Supabase
- [ ] 1b. Armar `obras.titulo` desde la ficha IMSLP (Key, Opus, Movements/Sections)
- [ ] 2. Listar PDFs y audio (mp3/wav) locales o en Drive; audio → `AUDIO - …`
- [ ] 2b. Si faltan los PDF: bajarlos de IMSLP (sección de abajo) y guardarlos en la carpeta local de Drive
- [ ] 3. OCR / inspección de páginas → manifiesto split/crop
- [ ] 4. Añadir entrada en scripts/lib/<obra>Catalog.mjs
- [ ] 5. Ejecutar process script local
- [ ] 6. Verificar 26+ PDFs canónicos en Drive sync
- [ ] 7. generate-*-sync.mjs → supabase/seed_*_sync.sql
- [ ] 8. Usuario ejecuta seed en Supabase
- [ ] 9. Duración aproximada en `duracion_segundos` y, si hay uno fiable, `link_youtube`
```

## Scripts del repo

| Script | Rol |
|--------|-----|
| `scripts/lib/pdfPartsRenaming.mjs` | Renombrado canónico PDF + audio; `canonicalAudioFilename`, `renameAudioFilesInFolder`, `normalizeWorkNumberForFilename`, `formatCombinedSlot`, `canonicalCombinedSuffix` |
| `scripts/lib/<obra>Catalog.mjs` | Manifiestos `splits` + `crops` (+ `merges` para unir movimientos) por obra |
| `scripts/process-<obra>-local.mjs` | Split/crop/rename (y merge) en sync local |
| `scripts/lib/merge_pdfs.py` | Concatena PDFs en orden (p. ej. 3 movs → 1 SCORE/Piano/Bandoneón) |
| `scripts/rename-combined-slots-local.mjs` | Corrige `1-2` → `1y2` en PDFs ya renombrados |
| `scripts/generate-<obra>-sync.mjs` | Seed SQL desde Drive (`list_folder` + matcher) |
| `scripts/process-para-acomodar-local.mjs` | Varias obras legacy (ARIAS/Grieg/Verdi…) |
| `c:\Users\marti\Downloads\Charbonnier\scripts\split_and_rename_parts.py` | Motor split por manifiesto JSON |

### Variables de entorno

- `PARA_ACOMODAR_ROOT` — raíz local (default: `H:\Mi unidad\Archivo General OFRN\Para acomodar`)
- `SPLIT_PARTS_SCRIPT` — ruta al `.py` de split

## Solicitudes IMSLP: CLI unificado (usar por defecto)

Para una solicitud del catálogo IMSLP (obra en estado `Solicitud`) **no crear** un trío `fetch-/process-/generate-` nuevo. Crear solo `scripts/lib/imslpWorks/<slug>.mjs` (copiar `beethoven-sym1-op21.mjs`: `downloads`, `wholes`/`splits`, `instrumentacion`, `catalogMatch`, `archiveFolder`, `link_youtube`, `duracion_segundos`) y usar:

```bash
node scripts/imslp-work.mjs list
node scripts/imslp-work.mjs fetch    <slug>   # IMSLP → Para acomodar (prueba imslp.eu, imslp.org, s9; valida %PDF-)
node scripts/imslp-work.mjs process  <slug> [--dry-run]   # renombra/divide a nombres canónicos
node scripts/imslp-work.mjs generate <slug>   # seed supabase/seed_<slug>_sync.sql (espera sync de Drive)
node scripts/imslp-work.mjs archive  <slug>   # tras ejecutar el seed: mueve la carpeta a archiveFolder
```

Ejecutar el seed con MCP `execute_sql` pasando `"query": "$file:<ruta del seed>"`. `--dir "<ruta>"` opera sobre una carpeta ya archivada. Obras con recortes de portada (`crops`) o `merges` siguen con su script legacy hasta migrarse.

## Crear catálogo para una obra nueva

Plantilla en `scripts/lib/fallaCatalog.mjs`:

```javascript
export const MI_OBRA_WORK = {
  sourceFolder: "Nombre viejo",
  targetFolder: "Compositor, I. - Título",
  titulo: "<p>Concierto para Corno en Sib mayor, Op. 91</p><div>&nbsp; I. Allegro</div>",
  workNumber: null, // o "op.11", "MWV N 1", "15 BIS" si aplica; nunca S/N
  composerTag: "Falla, M",
  compositor: { apellido: "Falla", nombre: "Manuel de" },
  obraId: 3532,
  driveFolderId: "GOOGLE_DRIVE_FOLDER_ID",
  splits: [
    {
      pdf: "IMSLP....pdf",
      parts: [
        { instrument: "Trombón 1y2", start: 2, end: 5 },
        { instrument: "Tuba", start: 7, end: 9 },
      ],
    },
  ],
  crops: [
    { pdf: "IMSLP....Violin1.pdf", instrument: "Violín 1", start: 2, end: 4 },
    { pdf: "IMSLP....Score.pdf", instrument: "SCORE", start: 2, end: 37 },
  ],
};
```

## Título de obra (`obras.titulo`)

La carpeta y los PDF llevan el nombre corto (`Glière, R. - Concierto para Corno, Op. 91`). El campo `titulo` del catálogo y el `UPDATE`/`INSERT` de `obras.titulo` llevan el título de programa, en HTML.

Fuente: ficha IMSLP (Key, Opus/Catalogue Number, Movements/Sections). No inventar movimientos. Misma regla que «Buscar sugerencias» (`FIND_TITLE_WITH_MOVEMENTS` en `supabase/functions/ask-ai/index.ts`).

Texto:

```
Concierto para Corno en Sib mayor, Op. 91
  I. Allegro
  II. Andante
  III. Moderato - Allegro vivace
```

HTML en el seed (un `&nbsp;` y un espacio antes del romano):

```html
<p>Concierto para Corno en Sib mayor, Op. 91</p><div>&nbsp; I. Allegro</div><div>&nbsp; II. Andante</div><div>&nbsp; III. Moderato - Allegro vivace</div>
```

Línea 1: género en español, solista con la nomenclatura del archivo, tonalidad, catálogo. Sin el compositor en ninguna parte del título (`de Weber`, `de Carl Maria von Weber`), sin «y orquesta», sin año ni editor.

| IMSLP | Título |
|-------|--------|
| Horn / trompa | Corno |
| Cello / violonchelo | Violoncello |
| B-flat major | en Sib mayor |
| C minor | en do menor |
| E-flat major | en Mib mayor |
| Op.91 | Op. 91 |

Mayor con mayúscula (`Sib mayor`, `Re mayor`). Menor en minúscula (`do menor`, `si menor`, `fa# menor`). Bemoles: Dob, Reb, Mib, Fab, Solb, Lab, Sib. Sostenidos: `Do#`, `fa#`.

Orden: `Concierto para Violoncello en si menor, Op. 104` · `Sinfonía Nro. 5 en do menor, Op. 67`. Si hay Op. y otro catálogo (B., Sz.), queda el Op.

Movimientos: los `<li>` de IMSLP, en italiano, con numeral romano. No traducir (`Adagio ma non troppo` sigue así; `Moderato` no pasa a `Moderado`; `Finale` no pasa a `Final`).

Quitar metrónomo `( = 116)` y paréntesis de tonalidad o compases. Si no hay lista de movimientos, guardar solo la línea 1. Un arreglo o un recorte no se reemplaza por la obra completa.

Ejemplo Dvořák: `Concierto para Violoncello en si menor, Op. 104` / `I. Allegro` / `II. Adagio ma non troppo` / `III. Finale. Allegro moderato`.

## Duración y YouTube

Al cerrar la obra, buscar las dos cosas. No inventar.

**Duración.** Fuente, en este orden: «Average Duration» de la ficha IMSLP, la edición, o el minutaje de una grabación identificable de **esa** obra (si es un recorte, la del movimiento, no la de la suite entera). Guardar en `obras.duracion_segundos` como entero en segundos (`4 min` → `240`). El catálogo del script usa `duracion_segundos` o `duracionSegundos`; `buildSeedSql` ya lo escribe en el `INSERT`. Si no hay fuente, dejar `NULL`.

**Link IMSLP.** Siempre setear `obras.link_imslp` a la ficha wiki (`imslp.org/wiki/…`) al solicitar desde el catálogo y al acomodar/cerrar. No pisar un link ya cargado con `NULL`. El campo del WorkForm lee `link_imslp` (fallback: línea `IMSLP:` en observaciones).

**YouTube.** Siempre dejar un link en `obras.link_youtube` al cerrar la obra. Tiene que ser fiable: la misma obra (el mismo movimiento si es un recorte), grabación identificable (orquesta/solista/director, editor, o el enlace que cita IMSLP). Preferir versión completa conocida (p. ej. du Pré/Barbirolli para Elgar Op.85). Descartar covers anónimos, tutoriales, videos cortados y el primer resultado suelto. Buscar hasta encontrar uno usable; no cerrar con `NULL` si hay una grabación completa identificable en YouTube. `buildSeedSql` no escribe esta columna: sumar `link_youtube` al `INSERT`/`UPDATE` del seed.

Si el seed dice «Obra ya existente (omitida)», igual hacer `UPDATE` de `duracion_segundos` y `link_youtube` cuando haya dato nuevo. No pisar un link que ya estaba con `NULL`.

## Descargar PDFs de IMSLP

`curl` a `Special:ImagefromIndex/{id}` o a `Special:IMSLPDisclaimerAccept/{id}` devuelve HTML (spinner o disclaimer), no el PDF. No reintentar ahí.

1. En el navegador, abrir la ficha y leer los enlaces: `Special:ImagefromIndex/{id}/nee` (descarga) y `File:PMLP…pdf` (nombre del archivo).
2. Navegar (un click no alcanza) a `https://imslp.org/wiki/Special:IMSLPDisclaimerAccept/{id}/nee`. La URL final es el CDN.
3. La carpeta `{a}/{ab}` es el MD5 **del nombre PMLP solo** (`PMLP368342-11_Flute.pdf`), no de `IMSLP{id}-…`. Usar el primer carácter y los dos primeros del hex.
4. Bajar el resto con `curl` al CDN, User-Agent de navegador y Referer `https://imslp.org/`. El archivo tiene que empezar con `%PDF-`. Si es HTML, el hash o el nombre están mal.
5. El espejo que respondió en Hummel Ansell fue `s9.imslp.org`. Si da 404, repetir el paso 2 con un id y usar el host que aparezca.

```
https://s9.imslp.org/files/imglnks/usimg/4/42/IMSLP1056971-PMLP368342-11_Flute.pdf
```

Si el usuario da la ruta local (`H:\Mi unidad\...`), escribir ahí. File Stream sube solo; no hace falta la API de Drive.

## Determinar manifiesto de páginas

1. **Contar páginas**: `pypdf.PdfReader`
2. **Texto vacío** → OCR con Tesseract (`eng+spa`) vía `split_and_rename_parts.py --ocr --dry-run --emit-manifest-template`
3. **Revisar** plantillas `*.manifest.template.json` y corregir rangos
4. **Regla**: nueva parte cuando cambia el encabezado del instrumento; saltar portadas intermedias

## Comandos típicos

```bash
# Dry-run
node scripts/process-falla-local.mjs --dry-run

# Aplicar split + rename local (esperar sync Drive)
node scripts/process-falla-local.mjs

# Regenerar seed
node scripts/generate-falla-sync.mjs
```

## Matcher y BD

- `src/utils/drivePartMatcher.js` acepta `1y2`, `1 y 2`, `1-2`, `1/2` al **leer** nombres.
- Al **escribir** nombres de archivo y `nombre_archivo`, usar siempre `1y2`.
- `calculateInstrumentation` + `suggestPartFromDriveFile` en seeds.
- Misma silla + otra transposición: `collapseSameChairTranspositions` junta los PDFs en una fila (`url_archivo` con varios links). No renombrar a `Trompeta 1 (D)` y `Trompeta 1 (Bb)`.
- `1y2` / `1y2y3` es al revés: un PDF, varias partes. No colapsar esos números.

## Ejemplo real: Falla (obra 3532)

- Drive: [carpeta Falla](https://drive.google.com/open?id=16TvE6QokADJSSk9gpZXpP1D8GcrngIQS)
- 16 PDFs IMSLP → 26 particellas
- Scripts: `fallaCatalog.mjs`, `process-falla-local.mjs`, `generate-falla-sync.mjs`
- Seed: `supabase/seed_falla_sync.sql`

## Errores frecuentes

| Problema | Solución |
|----------|----------|
| `Ob EH` → `Oboe` | Orden en `pdfPartsRenaming`: `Ob EH` antes de `\bob\b` |
| `Flauta 1` → `Flauta` | Regex `flauta 1` debe retornar `Flauta 1`, no `Flauta` |
| Parte de contrafagot como `Fagot` o `Contrafagot` | Primer segmento `Fg Contrafagot` (como `Fl Piccolo`). `nota_organico` exactamente `CFg` |
| Carpeta sin formato canónico | Renombrar antes de `split_and_rename_parts.py` |
| Drive desactualizado | Esperar sync de Google Drive File Stream tras rename local |
| `curl` a IMSLP devuelve HTML | El PDF está en el CDN. Ver «Descargar PDFs de IMSLP» |
| PDF con `S-N.`, `S/N.` o `S. N.` en el nombre | `workNumber: null`; el nombre queda `Instrumento - Título - Compositor, I.pdf` |
| Opus delante del título (`op.46. La mañana`) | Pasarlo detrás: `Instrumento - La mañana - op.46 - Compositor, I.pdf` |
| Trompetas en Re y en Sib contadas como 4 slots | Misma silla: dos links, una parte. Wieniawski op.22 (obra 3645): `Trompeta D 1y2` y `Trompeta Bb 1y2` son dos PDFs de **Trompeta 1** y de **Trompeta 2** (cada fila lleva el PDF en Re y el PDF en Sib). Orgánico: 2 trompetas, no 4. El `1y2` de cada PDF sí parte la hoja en silla 1 y silla 2 |

## Atribución: concierto de viola en do menor (J. C. Bach / Casadesus)

Aunque IMSLP liste el concierto para viola en do menor (estilo J. C. Bach) bajo Casadesus, en el catálogo OFRN el compositor es **Johann Christian Bach** y **Henri Casadesus** es arreglador (`obras.id_arreglador` y `obras_compositores.rol = 'arreglador'`). No usar a Johann Sebastian Bach. La carpeta y los PDF pueden seguir nombrados `Casadesus, H.`.
