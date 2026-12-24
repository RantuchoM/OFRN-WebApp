# Catálogo IMSLP en Repertorio

## Objetivo

Explorar en Archivo (Repertorio) el slice IMSLP de obras orquestales con partes disponibles, filtrar por título / compositor / nacionalidad / lista / orgánico, ver si ya están en OFRN, y **Solicitar** creando una obra en estado `Solicitud` (mail `nueva_obra` al Archivo).

## Estado

- [x] Tabla `imslp_catalog` + RLS (migración `20261205022920_imslp_catalog.sql`)
- [x] UI Repertorio: botón **IMSLP** → `ImslpCatalogView`
- [x] UI Agregar obra (`RepertoireWorkPickerModal`): botón **Explorar IMSLP** → mismo `ImslpCatalogView` embebido en `batchPickMode`; **Elegir** (estilo picker) en todas las filas; **Agregar** solicita el lote y agrega todo junto; volver con **← Buscar obra**
- [x] Rematch Archivo↔IMSLP (`src/utils/imslpOfrnMatch.js` + `scripts/rematch-imslp-ofrn.mjs`): detectar obras ya en Archivo (ej. Farrenc Sym.3); no solicitar; sí agregar al bloque
- [x] Rematch v2 (2026-12-09): anclas por opus/catálogo (BWV/K/RV/TWV completo)/nº+género; rechazo de conflictos; barrido general → **+43** (total `id_obra_ofrn` **200**/11240). Primer pase v1 había quedado en +31 por umbral flojo/falsos positivos.
- [x] Service: `fetchImslpCatalog` + `solicitarImslpCatalogRow` (fecha_esperada null, tags sugeridos, mail archivista)
- [x] Script sync pasada A (`scripts/sync-imslp-orchestra-catalog.mjs`)
- [x] Pasada A ejecutada (2026-12-05): **5132** filas en `imslp_catalog`; **906** compositores nuevos; mails de progreso a `ofrn.archivo@gmail.com` cada 150; match OFRN inicial ~20; 5131/5132 con `id_compositor`
- [x] Script enrich pasada B (`scripts/enrich-imslp-catalog-pass-b.mjs`)
- [x] Pasada B ejecutada (2026-12-05): **5132/5132** con `enriched_at`; lote reanudable `enriched_at IS NULL` (3979 en la corrida final); OK 3951 · fallos API/página 28 (marcados `ENRICH_FAIL` + `enriched_at` para no reintentar); con `instrumentacion` **4759**; con `duration_seconds` **1666**; con ediciones **3401**; NON-PD **61**. Mail **solo final** a `ofrn.archivo@gmail.com` (sin `--progress-mail`); hitos de chat cada ~150 en `/opt/cursor/artifacts/imslp-pass-b-chat-progress.log`
- [x] Script refine pasada C (`scripts/refine-imslp-catalog-pass-c.mjs` + `scripts/lib/imslpPassC.mjs`) — offline sobre raw/editions de B
- [x] Pasada C ejecutada (2026-12-05): **5132** filas vistas; **3536** updates; **776** orgánicos con solista (prefijo OFRN); **767** con solista detectado; **3401** editions re-rankeadas; mail final a Archivo; **0** fallos
- [x] Pasada D (en curso / UI lista): audio de referencia — columnas `audio_refs` / `link_youtube` / `audio_enriched_at` (migración `20261205110831_imslp_catalog_audio_pass_d.sql`); script `enrich-imslp-catalog-pass-d.mjs` + `lib/imslpPassD.mjs`; UI botón **Audio** con `<audio controls>` (IMSLP); YT como link / al Solicitar → `obras.link_youtube`. Preferir `{{#fte:imslpaudio}}`; YouTube solo fallback.
- [x] UI IMSLP: pestañas **Orquesta** / **Cuerdas** / **Vientos** / **Quinteto maderas** / **Bronces 1.2.1.1** / **Percusión** + filtro **Sin solistas**
- [x] Slice WW5 (Quinteto maderas): sync A (`sync-imslp-wind-quintet-catalog.mjs`) — categoría `For flute, oboe, clarinet, bassoon, horn`; filtro **`===Parts===` o `===Scores and Parts===`** (partes sueltas + empaquetados). Re-sync no pisa filas ya enrichadas. **214** filas (`70` Parts + `144` Scores and Parts); ~63 omitidas (MIDI / sin paquete útil).
- [x] WW5 Pass B (`--genre-bucket=Wind Quintet`): **214/214** `enriched_at`; lote empaquetado **144/144** OK (ediciones **141**, duración **93**, `instrumentacion` aún débil ~**6**+3 previas); NON-PD **9** en el lote nuevo.
- [x] WW5 Pass C offline: sin cambios de solista en cámara (esperado).
- [x] Slice bronces (`sync-imslp-brass-catalog.mjs`): solo **1.2.1.1** (`Brass 1.2.1.1`, cat `For horn, 2 trumpets, trombone, tuba`) — **68** filas, Pass B OK. **2.1.1.0 retirado** (categoría IMSLP casi vacía).
- [x] Slice percusión (`sync-imslp-percussion-catalog.mjs`): pestaña única **Percusión** = dúos (`For 2 percussion`) + tríos (`For 3 percussion`); **29** únicas (17+13 − solapes); Pass B **29/29** (instr **20**, dur **22**, ed **3**).
- [x] Slice **Vientos** (`sync-imslp-winds-catalog.mjs`): `genre_bucket=Winds` desde `For wind band` + `For wind ensemble`; filtro Parts / Scores and Parts; percusión permitida. Pestaña UI también incluye residuales orquestales enrichados **sin `Str`** con algún viento (no se quitan de Orquesta).
- [x] Vientos Pass A (2026-12-05): band **1234** → **753** new (noParts 468); ensemble **210** → **126** new (noParts 77); total bucket **879**; compositores+254. Paginación IMSLP: `continue.categorymembers.cmcontinue`.
- [x] Vientos Pass B (`--genre-bucket=Winds`): **879/879** ok; instr **365**; dur **355**; ediciones **851**; NON-PD **29**.
- [x] Pass C corrida offline post-Vientos (catálogo completo); mail Archivo con cantidades A/B/C (`ofrn.archivo@gmail.com`).
- [x] Pasada E (score PDF): columnas `score_url` / `score_file_name` / `score_enriched_at` (migración `20261205115657_imslp_catalog_score_pass_e.sql`); script `enrich-imslp-catalog-pass-e.mjs` + `lib/imslpPassE.mjs`. Resuelve `File:` → `/images/…pdf` vía imageinfo (ágil, desde `editions.scoreFiles`; sin candidato → parse wikitext). UI botón **Score** abre el PDF en **pestaña nueva** (sin embed). Backfill inicial 2026-12-05: **6322** → **2271** con `score_url`.
- [x] Pass E accuracy + multi-score: Complete Score bajo `| *****FILES***** =` sin `===Full Scores===`; `score_refs` (migración `20261205122150_imslp_catalog_score_refs.sql`); UI **Score (N)** + modal; tag **Sin Score**; Kindersinfonie → 4 Scores. Backfill `--null-url` 2026-12-05: **4050** → **+2445** con URL (**1102** multi); **1605** Sin Score.
- [x] UI botón **YouTube** aparte (no solo dentro de Audio).
- [x] YouTube search (fallback sin audio IMSLP): `youtube_searched_at` (migración `20261205120246_imslp_catalog_youtube_search.sql`); script `enrich-imslp-catalog-youtube.mjs` + `lib/imslpYoutubePick.mjs` vía edge `youtube-search`. Preferir Score/Score-Video; si no, versión válida. **Sin aumento de cuota**: job diario `imslp-youtube-daily-cron` + pg_cron `ofrn-imslp-youtube-daily` (12:00 UTC / 09:00 ART, `limit=90`) consume la cuota free (~100 `search.list`/día) y reanuda hasta cubrir pendientes. Quota/API fail **no** marca `youtube_searched_at`.
- [x] Cache + delta (2026-12-05): `obras.updated_at` + triggers (`20261205132502_obras_updated_at.sql`); IndexedDB `repertoireDailyCache` compartido por Archivo, IMSLP, Agregar obra y CommandPalette. Reentrada = solo `updated_at > last_sync` (**sin** full por día calendario). Full solo vacío / `CACHE_SCHEMA` distinto / `forceFull` / caducidad larga opcional (`CACHE_MAX_AGE_MS`, 30d). Invalidación en logout (`clearRepertoireCaches`). Chip `+N nuevas` desde último acceso.
- [x] Cache de giras en obras (2026-12-24): el select cacheado incluye `repertorio_obras → programas` y `obras_repertorios_legacy`. El delta no veía altas/bajas de repertorio ni cambios de nombre/fechas/estado del programa, porque eso no tocaba `obras.updated_at`. Migración `20261224230852_touch_obras_updated_at_from_repertorio.sql`: triggers que marcan `obras.updated_at` al insertar/borrar/mover una obra de bloque, al cambiar `id_programa` del bloque, al editar campos cacheados de `programas` (`nombre_gira`, `nomenclador`, `fecha_desde`, `fecha_hasta`, `estado`, `tipo`) y al cambiar filas legacy cacheadas. Reordenar `orden` no dispara el toque. `CACHE_SCHEMA = 4` fuerza un full en clientes con cache viejo (p. ej. Brotons 3892 seguía mostrando FIMBA después de salir de P4).
- [x] Vientos residual (2026-12-05): prosa con Violin/Viola → `Str` en Pass B + UI `rowSuggestsStrings` (cello/bass solos de banda **no** cuentan). Backfill orquestal Bakalian etc.
- [x] Auditoría Winds (2026-12-05): `/str/` ya no matchea «orchestra». Movidas a `Miscellaneous` (fuera de pestaña Vientos): Tyers *La Fiancée*, Stobbe *Souvenir de Kaaterskill*, Sibelius *Press Celebrations*, Halvorsen *Bojarenes*. Limpiados ~40 `instrumentacion` falsas `Str` en bandas.
- [x] **Ampliar orquesta (2026-12-07):** Pass A listas curadas incompletas (p. ej. *Jota Aragonesa* de Glinka tiene Parts pero no está en `List_of_Orchestra_Pieces_with_Parts_Available/*`). Complemento:
  - Script `sync-imslp-orchestra-category-catalog.mjs` (+ `lib/orchCategorySyncMain.mjs`) — `Category:For orchestra` + filtro `===Parts===` / `===Scores and Parts===`; skip títulos ya en catálogo y páginas solo `(arr)`; bucket por géneros de la ficha (Caprice/Overture → `Overtures/Suites`). **Reanudable:** `scripts/.cache/imslp-orch-category/` (`done.txt`, `meta.json`, `progress.log`); upsert por lotes; `[REPORT]` cada 100 subidas; fetch timeout 45s + reintentos. Flags `--delay-ms`, `--limit`, `--no-mail`, `--reset-progress`, `--titles=` (separar con `|` / `;`). Smoke: Jota → fila + `id_obra_ofrn` 3932.
  - UI **Importar URL** (editor/archivista): escape hatch sin fetch wiki (CORS); `importImslpCatalogFromUrl` inserta Pass A mínimo (`enriched_at` null) o reutiliza fila existente + cache IndexedDB.
  - [x] **Corrida Category Pass A completa (2026-12-07/08):** candidatas **12641**; **upsert nuevas acum. 4390**; noParts ~6972; already ~1298; fail ~29; compositores+ ~1049. Buckets (nuevas): Misc 2176 · Symphonies 1247 · Overtures/Suites 742 · Vocal/Choral 165 · Concertante 63 · String Orch 9.
  - [x] **Pipeline post-Category (2026-12-08):** `scripts/run-imslp-pipeline-after-b.mjs` encadena B→C→D→E→YouTube. Catálogo total **10713**. `enriched_at` / `audio_enriched_at` / `score_enriched_at` **null=0**. Pass E lote nuevo **4391**: `score_url` **2867**, multi **931**, Sin Score **1524**, fail **0**. YouTube: cuota free agotada tras ~14 búsquedas (+2 links); quedan **~5473** `youtube_searched_at` null → sigue el cron diario (~90/día).
  - [x] **Cuerdas Category Pass A (2026-12-08):** `sync-imslp-strings-category-catalog.mjs` — `Category:For strings` + Parts; bucket fijo `String Orchestra`; cache `imslp-strings-category/`. Candidatas **1185**; upsert **526** (acum 527); already **185**; noParts **472**; fail **0**; compositores+ **211**. Smoke: *Adagietto for Strings* (Kajanus).
  - [x] **Pipeline post-Cuerdas (2026-12-08):** B→C→D→E (`run-imslp-pipeline-after-b.mjs --skip-youtube`). Catálogo **11240**; `String Orchestra` **935**; `enriched_at` / `audio_enriched_at` / `score_enriched_at` null=0 (remate E: 3 filas).
- [x] **Fusión compositores IMSLP (2026-12-09):** migración `20261209194530` — exact fold + prefijo seguro; Tchaikovsky → único id **330** (`Pyotr Ilyich`, 14 obras / 58 IMSLP); **0** grupos exactos restantes; match sync endurecido (`matchComposer.mjs` + `imslpCatalogService`).
- [x] **Índice único compositores (2026-12-10):** migración `20261210135500` — `compositores_nombre_fold_uidx` sobre `compositores_fold_key(apellido, nombre)`.
- [x] **Performance Explorar IMSLP (2026-12-11):** `ImslpCatalogView` precalcula texto normalizado por fila (`buildSearchHaystack` / `matchesSearchTokens` en `sanitize.js`, mismo resultado booleano que `matchesMultiTokenSearch` sin ranking), `useDeferredValue` en los 4 buscadores, contadores de pestañas memoizados en una pasada, solo se monta la lista móvil **o** la tabla (matchMedia `md`), y `persistOfrnMatches` en lotes de 8. Filtrar 11.3k filas: ~450–700 ms → ~3–7 ms (benchmark sintético, 0 diferencias de resultado).

### Conteos pasada A (por `genre_bucket`, post-dedupe)

| Bucket | n |
|--------|---|
| Concertante | 1722 |
| Vocal/Choral | 916 |
| Symphonies | 884 |
| Miscellaneous | 620 |
| Overtures/Suites | 591 |
| String Orchestra | 399 |

## Reglas de producto (pasada A UI)

| Tema | Decisión |
|------|----------|
| Entrada Agregar obra | Botón **Explorar IMSLP** en el header del modal Buscar Obra (y en mobile junto a Crear Solicitud). Embebe `ImslpCatalogView` con `batchPickMode`, `backLabel=← Buscar obra`, `portalZClass=z-[10050]`. Footer **Agregar (n)** cuenta Archivo + IMSLP. Al confirmar: destino (agregar / reemplazar bloque / bloque nuevo), preview con compositor y color por estado, obras destildables. |
| Pick batch desde IMSLP | En Agregar obra: **Elegir** / **Elegida** en *todas* las filas (misma estética que el picker: `fixed-indigo`, `IconPlus`/`IconCheck`). Sin **Solicitar** por fila. Al **Agregar**, si hay filas sin obra OFRN → modal **Solicitar y agregar** (lote; edición preferida índice 0) + suma al bloque. Comentario: `Solicitada desde catálogo IMSLP (Agregar obra).` |
| Roles Solicitar | `isEditor` \|\| `isArchivista` |
| Importar URL | Mismos roles. Botón en header IMSLP (también en `batchPickMode`). Modal portal: pegar `imslp.org/wiki/…` → insert Pass A mínimo o avisar si ya existía; enfoca/filtra la fila. Sin verificar Parts en vivo (el sync por categoría sí filtra). |
| Fuentes Pass A orquesta | (1) Listas curadas `List_of_Orchestra_Pieces_with_Parts_Available/*`. (2) `Category:For orchestra` + Parts (`sync-imslp-orchestra-category-catalog.mjs`). (3) Importar URL manual. |
| Fuentes Pass A cuerdas | (1) Lista curada `…/String_Orchestra`. (2) `Category:For strings` + Parts (`sync-imslp-strings-category-catalog.mjs` → bucket `String Orchestra`). |
| Confirmación Solicitar | Modal portal `z-[100]`: resumen obra + **elegir edición preferida** (radio sobre `editions` de Pass B/C) → solo entonces crea Solicitud + mail. Cancelar no envía. |
| Link IMSLP | Al Solicitar (y al acomodar) se setea `obras.link_imslp` = `imslp_url` de la fila. WorkForm muestra/edita ese campo (debounced save). Fallback UI: parsear línea `IMSLP:` de observaciones. Migración `20261209192805_obras_link_imslp.sql` + backfill. Con la ficha cargada, WorkForm lee score y partes (mismo flujo que la inscripción a Concerto) y guarda la edición en `obras.partitura_imslp` (migración `20261224104500`). Los scores incluyen `Full Scores`, `Scores` y los Complete Score sueltos bajo FILES. El selector muestra miniatura, editor, editorial, año, copyright, notas, número IMSLP, tamaño, páginas y cantidad de descargas de cada versión. |
| Compositores duplicados IMSLP | Syncs en paralelo crearon el mismo `apellido`+`nombre` varias veces y nombres cortos (`Pyotr`) aparte del canónico (`Pyotr Ilyich`). Migración `20261209194530_merge_imslp_composer_duplicates.sql`: (1) fold exacto → 1 keeper; (2) prefijo seguro (sin obras, con filas IMSLP, no Jr/Sr) → canónico largo. Remapea `obras_compositores`, `obras.id_arreglador`, `imslp_catalog.id_compositor`. Match endurecido en `imslpCatalogService` + `scripts/lib/matchComposer.mjs` (sin fallback al primer homónimo de apellido). El 23/12/2026 se unificó a mano Shostakovich: se conservó **Dimitri** (`307`) y se absorbió **Dmitry** (`3282`); 10 filas IMSLP pasaron a `307` con `composer_nombre`/`composer_label` en Dimitri. |
| Edición preferida | Queda en `obras.observaciones` (`Edición preferida: …`). Si no hay ediciones parseadas, se puede confirmar igual con link IMSLP. |
| Fecha esperada | siempre `null` al crear desde IMSLP |
| Mail | `mails_produccion` / `nueva_obra` → `ofrn.archivo@gmail.com` |
| Ya en OFRN | badge con `id_obra_ofrn`. Rematch cliente (`enrichImslpRowsWithOfrnMatches`) + script `rematch-imslp-ofrn.mjs` barriendo compositores en común (apellido o `id_compositor`) + título/opus/nº/catálogo. Ancla fuerte: opus+token, catálogo único (TWV completo), género+nº; no matchea subtítulos genéricos ni catálogos parciales. Persistencia al abrir IMSLP. |
| Solicitada | badge + botón deshabilitado vía `id_obra_solicitada` |
| No solicitar si Archivo | Si `id_obra_ofrn` (persistido o detectado): botón **En Archivo**, no se puede Solicitar; sí se puede **Elegir** / agregar al bloque. Service `solicitarImslpCatalogRow` también rechaza. |
| NON-PD US | se muestran; decisión de derechos fuera del filtro |
| Orgánico vacío | filtro de instrumentación no oculta filas sin enrich (misma heurística que Archivo); UI muestra `(pendiente enrich)` |
| Orgánico desde Parts | Si InstrDetail/prosa no alcanza, deducir OFRN desde `===Parts===` / Scores and Parts (`File Name`/`Description`/`Misc. Notes`): `instrumentacionFromPartsEvidence` + `resolveInstrumentacionWithParts`. Backfill 2026-12-09: `backfill-imslp-instrumentacion-from-parts.mjs --also-generic` → **3001** updates, **88** siguen vacíos (PDF único sin nombres), **0** fails; catálogo ~**11139** con instrumentacion. |
| Orgánico en UI | Desktop (`lg+`): columna propia. Mobile/tablet (`<lg`): texto mono compacto bajo título/compositor (misma celda Obra) |
| Filtro Orgánico modal | `InstrumentationFilterModal` con `anchorRef` → portal a `document.body` (sin portal el panel queda clippeado por `overflow-hidden` del chrome). Default = orgánico máximo convocado de la gira (`buildMaxInstrumentationFilterDefaults` + roster lite), vía `programId` (picker) o `?giraId=` (Archivo). Hint bajo el botón; Filtros se expanden al aplicar. |
| Pestañas slice | `Orquesta` = buckets orquestales (excl. cámara/vientos dedicados); `Cuerdas` = `String Orchestra`; `Vientos` = `Winds` **o** residual orquestal sin cuerdas con vientos (perc/Key/Hp OK). El residual mira `instrumentacion` **y** prosa `instrumentation_raw` (Violin/Viola/Cello/Double Bass cuentan como cuerdas; p.ej. Bakalian Symphony I/II no van a Vientos). `Quinteto maderas` = `Wind Quintet`; `Bronces 1.2.1.1` = `Brass 1.2.1.1`; `Percusión` = `Percussion` (dúos+tríos) |
| Sin solistas | Oculta filas cuyo `instrumentacion` tiene prefijo Pass C (`Vn - …`, `Key - …`, `2xFl - …`) |
| Carga catálogo | `fetchImslpCatalog` → IndexedDB (`repertoireDailyCache`) compartido con Archivo / Agregar obra / CommandPalette. Reentrada: solo delta `updated_at > last_sync` (no full diario). Full si vacío / schema / TTL largo / force. Contador = total en cache. Chip `+N nuevas` si `scraped_at`/`created_at` > último acceso. |
| Carga inicial rápida (2026-12-14) | **SWR:** `ImslpCatalogView` pinta al toque desde memoria/`peekImslpCatalogCache` (IDB) y muestra chip «Actualizando…» mientras corre delta + match OFRN. Prefetch `ensureImslpCatalogCache` al abrir Archivo y al montar Agregar obra (si hay Explorar IMSLP). Cache: skip red si sync fresco (`CACHE_MEMORY_FRESH_MS` = 90s); `count(*)` remoto solo cada `CACHE_COUNT_CHECK_MS` (6h). Match OFRN: `enrichImslpRowsWithOfrnMatchesAsync` por chunks (no tildea el hilo con ~11k filas). |
| Header búsqueda UI | **Escritorio (`md+`):** los campos (obra, compositor, nacionalidad, lista, duración, tags, orgánico) quedan siempre arriba, como las columnas de Archivo; no hace falta abrir Filtros. **Móvil:** un solo campo (placeholder **Beeth Sinf…**) busca en título, compositor, país, orgánico, lista, copyright y tags; el mismo panel de campos se abre con el botón de filtros y se colapsa al scrollear. Tabs + Sin solistas en una sola fila. |
| Listas / tags ES | `genre_bucket` se muestra en español (Sinfonías, Oberturas / Suites, …). Tags sugeridos en español (`Sinfonía`, `Coral`, `Vientos`, `Percusión`, `Quinteto de maderas`, `Bronces`, …); `IMSLP` se mantiene. |
| Filtro duración | Min/max en **minutos** sobre `duration_seconds` (Pass B). Sin duración → no pasa el filtro si hay min o max. |
| Filtro tags | `TagMultiSelect` sobre `suggested_tag_ids` del slice actual (AND). Chips bajo título; al Solicitar se copian a la obra. |
| Pass D audio | Priorizar archivos IMSLP (`imslpaudio` → `audio_refs` source=`imslp`). YT solo fallback si no hay IMSLP; guardar en `link_youtube`. UI: botón **Audio** solo pistas IMSLP; botón **YouTube** aparte (abre watch en pestaña) cuando hay `link_youtube`. Modal Audio aún puede embed YT si se abre. Al Solicitar: `link_youtube` + nota IMSLP en observaciones. |
| Pass D reanudable | Solo filas con `audio_enriched_at IS NULL` (salvo `--force` / `--titles=`). Mail Archivo: solo final (salvo `--no-mail`). |
| Pass E score PDF | `score_refs` jsonb = todos los Scores resueltos; `score_url` = preferido (primero). UI: un Score → PDF en **navegador / pestaña nueva** vía `openImslpExternalUrl` (`window.open` + fallback `<a target=_blank>`; sin embed ni navegación in-app). Varios → modal y cada ítem igual. Sin PDF → badge rojo **Sin Score**. Wikitext: Complete Score también fuera de `===Full Scores===`. |
| Pass E Sin Score | Tras comprobar, si no hay score → `has_full_score=false` + tag **Sin Score** (filtro). UI muestra **Sin Score** en rojo donde iría Score; el chip de tag se omite en la fila para no duplicar. Orquesta: huecos reales. Cámara/vientos/bronces: se puede sin score; el tag filtra igual. |
| Pass E reanudable | `score_enriched_at IS NULL` (salvo `--force`). `--null-url` = `score_url IS NULL`. Mail Archivo: solo final (salvo `--no-mail`). |
| YouTube search | Solo sin audio IMSLP y sin `link_youtube`. Preferir Score en título; si no, match válido. UI botón **YouTube**. **No marcar `youtube_searched_at` en fallos API/quota**. |
| YouTube daily cron | Edge `imslp-youtube-daily-cron` + pg_cron `ofrn-imslp-youtube-daily` (`0 12 * * *` UTC). Body `{"limit":90}` (margen sobre 100 free). Auth `x-db-backup-cron-secret`. Secret `YOUTUBE_API_KEY`. Reanudable hasta agotar pendientes (~4k → ~45 días). Sin scrapear; sin aumento de cuota. |

## Reglas de producto (pasada B — enrich)

| Tema | Decisión |
|------|----------|
| Reanudable | Solo filas con `enriched_at IS NULL` (salvo `--force`) |
| Campos | `instrumentacion` (tutti OFRN), duración, tonalidad/opus, `titulo_programa` / `work_title` ES, copyright fino, hasta 3 ediciones |
| Páginas rotas | Si IMSLP “doesn't exist” / wikitext vacío → `enriched_at` + `instrumentation_raw` `ENRICH_FAIL:…` (no reintentar en resume) |
| Mail Archivo | Por defecto **solo mail final** al terminar. Intermedios: `--progress-mail`. Silencio total: `--no-mail` |
| Chat progreso | Hitos ~cada 150 filas absolutas enriquecidas (fuera del script; log de agente) |

## Reglas de producto (pasada C — orgánico / solistas)

**No contemplado antes** en esta spec ni en el parser Pass B (`imslpInstrDetailToOfrn` / `resolveInstrumentacion`): solo se traduce el shorthand tutti IMSLP → OFRN.

| Tema | Decisión |
|------|----------|
| Solistas vs tutti | En obras concertantes (y campos de catálogo relacionados), los solistas van **marcados aparte** del conteo de sillas de orquesta. Nunca inflar clarinetes / violines / etc. con la parte solista. |
| Notación OFRN | Misma convención que `calculateInstrumentation` / `es_solista` en particellas: prefijo de abreviaturas **antes** del shorthand tutti, separado por ` - `. Ej.: `Vn - 2.2.2.2 - 4.2.3.1 - Timp - Str`; varios del mismo instrumento `2xVn`; varios distintos `Vn, Vc - …`. Abreviaturas desde `instrumentos.abreviatura` (heurística Fl/Ob/Cl/…/Vn/Vc si falta). **No** usar formas tipo `solo Vl` / `Vl solo` si el catálogo OFRN ya usa el prefijo de abreviatura. |
| Alcance scraper | Pass C **offline**: parsea `instrumentation_raw` + título (ignora solistas vocales); reordena `editions` por score+partes / PD / completitud. No re-fetch IMSLP. |
| Mail Archivo | Solo mail final (como Pass B sin `--progress-mail`). |

## Archivos

- `src/views/Repertoire/ImslpCatalogView.jsx`
- `src/services/imslpCatalogService.js`
- `src/utils/repertoireDailyCache.js` (cache IndexedDB obras + imslp_catalog; delta + invalidación)
- `supabase/migrations/20261224230852_touch_obras_updated_at_from_repertorio.sql` (toca `obras.updated_at` cuando cambia el repertorio de gira)
- `src/views/Repertoire/RepertoireView.jsx` (entrada)
- `src/components/repertoire/RepertoireWorkPickerModal.jsx` (Agregar obra)
- `src/utils/commandPaletteEntitySearch.js` (paleta → mismo cache)
- `src/utils/imslpInstrDetail.js` + `scripts/lib/imslpInstrDetail.mjs`
- `scripts/sync-imslp-orchestra-catalog.mjs` (listas curadas)
- `scripts/sync-imslp-orchestra-category-catalog.mjs` (Category:For orchestra + Parts)
- `scripts/sync-imslp-strings-category-catalog.mjs` (Category:For strings → String Orchestra)
- `scripts/enrich-imslp-catalog-pass-b.mjs` + `scripts/lib/imslpEnrichParse.mjs`
- `scripts/refine-imslp-catalog-pass-c.mjs` + `scripts/lib/imslpPassC.mjs`
- `scripts/sync-imslp-wind-quintet-catalog.mjs` (WW5 Pass A)
- `scripts/sync-imslp-brass-catalog.mjs` (bronces 1.2.1.1 Pass A)
- `scripts/sync-imslp-percussion-catalog.mjs` (percusión dúo+trío Pass A)
- `scripts/sync-imslp-winds-catalog.mjs` (vientos banda/ensemble Pass A)
- `scripts/enrich-imslp-catalog-pass-d.mjs` + `scripts/lib/imslpPassD.mjs`
- `scripts/enrich-imslp-catalog-pass-e.mjs` + `scripts/lib/imslpPassE.mjs`
- `scripts/enrich-imslp-catalog-youtube.mjs` + `scripts/lib/imslpYoutubePick.mjs`
- `supabase/functions/youtube-search/index.ts`
- `scripts/lib/matchComposer.mjs` (match exacto / prefijo canónico; usado por syncs Pass A)
- `supabase/migrations/20261205022920_imslp_catalog.sql`
- `supabase/migrations/20261209194530_merge_imslp_composer_duplicates.sql`
- `supabase/migrations/20261205110831_imslp_catalog_audio_pass_d.sql`
- `supabase/migrations/20261205115657_imslp_catalog_score_pass_e.sql`
- `supabase/migrations/20261205120246_imslp_catalog_youtube_search.sql`
