# Spec: Evolución de UX en Repertorio y Gestión de Arcos

## 1. Gestión de Arcos (Bowing Sets)

### Problema
La creación y asignación de sets de arcos estaba acoplada a `RepertoireManager`, con lógica duplicada en `WorkForm` para la edición de obras.

### Solución
- **Componente:** `src/components/repertoire/BowingSetManager.jsx`
- **Modos:**
  - **`mode="edit"`** (WorkForm): CRUD de `obras_arcos` para una obra. Lista de sets con edición inline (nombre, descripción, link) y botón "Nuevo set de arcos" que abre un modal.
  - **`mode="assign"`** (RepertoireManager): Select para elegir un set existente o "Crear Nuevo Set...". Al crear, se abre un modal (nombre); al confirmar se delega al padre (`onCreateAndAssign(workId, workTitle, nombre)`), que devuelve `{ newArcoId }` y se asigna a la fila.

### Modal de creación
- **CreateBowingSetModal:** Renderizado con `createPortal(..., document.body)` (React Portal). Estilos con Tailwind. En modo `edit` pide nombre, descripción y link; en modo `assign` solo nombre. Botones Cancelar / Crear y estado "Guardando...".

### Integración
- **WorkForm.jsx:** Se reemplazó la sección "Gestión de Arcos / Bowings" (estado `arcos`, `fetchArcos`, `handleSaveArco`, `handleDeleteArco` y la lista inline) por `<BowingSetManager mode="edit" supabase={supabase} workId={formData.id} />`.
- **RepertoireManager.jsx:** La columna de arcos usa `<BowingSetManager mode="assign" ... />` con `arcos={arcosByWork[item.obras?.id]}`, `selectedArcoId={item.id_arco_seleccionado}`, `onSelectChange={handleArcoSelectionChange}`, `onCreateAndAssign={handleCreateBowingSetForManager}`, `onAfterCreateAndAssign={fetchFullRepertoire}` para refrescar la lista tras crear y asignar.

---

## 2. Reordenamiento visual (Drag & Drop)

### Objetivo
Permitir mover obras dentro del mismo bloque y entre bloques con feedback visual, usando un handle de 6 puntos (GripVertical).

### Implementación técnica

- **Librería:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`.
- **Handle:** Primera columna de la tabla con `IconGripVertical`. Solo visible para editores y en vista no compacta. Arriba y abajo del grip, flechas chicas (`IconChevronUp` / `IconChevronDown`) que llaman a `moveWork` igual que en la tarjeta móvil; la primera fila no sube y la última no baja. El arrastre sigue solo en el grip (`cursor-grab` / `active:cursor-grabbing`).
- **SortableRepertorioRow:** Componente interno que usa `useSortable({ id: item.id, data: { id_repertorio: rep.id, index: idx } })`. Renderiza `<tr>` con la celda del handle, la celda "#" (orden + botones subir/bajar) y `children` (resto de celdas).
- **DndContext:** Envuelve todo el listado de bloques. `sensors={useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))}`, `collisionDetection={closestCenter}`, `onDragStart` (limpia `dragOverId`), `onDragOver` (guarda `over?.id` en `dragOverId`), `onDragEnd` (limpia `dragOverId` y llama a `handleDragEnd`).
- **SortableContext:** `items={allRepertorioObraIds}` (ids de todas las filas de repertorio).
- **Destino visual:** Si `dragOverId === item.id`, la fila recibe `ring-2 ring-inset ring-indigo-400 bg-indigo-50/80` para marcar el destino.

### Lógica al soltar (`handleDragEnd`)
1. Resolver bloque e índice origen/destino (fila o zona `block-*-start|end`).
2. **Preview optimista:** `computeReorderedRepertorios` + `setRepertorios` (orden final inmediato).
3. Marcar `pendingDriveSyncIds` (filas que cambiaron de posición).
4. Persistir `orden` 1..n de cada bloque afectado (`persistBlockOrden`).
5. `await autoSyncDrive()` (`sync_repertoire_shortcuts`); al terminar, limpiar highlight.

### Servicio (giraService.js)
- **normalizeRepertorioBlockOrden:** sigue usándose en otros flujos (p. ej. insertar obra).
- El drag & drop ya no depende de `updateWorkPosition` + normalize para el caso principal: escribe el orden final del preview.

### Estado de carga
- **savingPosition:** `true` mientras se persiste el orden en BD.
- **pendingDriveSyncIds:** ids de `repertorio_obras` que titilan (`animate-pulse` + anillo ámbar) en su lugar final hasta que `sync_repertoire_shortcuts` confirme.
- Banner sticky: «Guardando orden…» → «Orden aplicado — sincronizando carpetas en Drive…».

### Completado (2026-08-12) — Feedback visual de reorder + Drive
- [x] Reorder **optimista** al soltar (o con flechas): la lista queda en el orden final de inmediato (`arrayMove` / zonas inicio-fin).
- [x] Persistencia del bloque completo (`orden` 1..n) alineada con el preview (evita desfase por empates en normalize).
- [x] Filas afectadas titilan hasta que la Edge Function `manage-drive` (`sync_repertoire_shortcuts`) responde; luego se apaga el highlight.
- [x] Si falla DB/Drive, se hace `fetchFullRepertoire()` para revertir a la verdad remota.

---

## 3. Esquema de datos

- **repertorio_obras:** `id`, `id_repertorio` (FK a `programas_repertorios`), `id_obra`, `orden`, `id_arco_seleccionado`, `duracion_segundos_concierto`, `titulo_concierto` (título público solo de esa fila; no pisa `obras.titulo`), ...
- [x] Título de obra por programa (`titulo_concierto`) editable en el listado como la duración, con formato enriquecido (WysiwygEditor), usado en Difusión.
- [x] Difusión (Material de Prensa / repertorio aplanado de gestión): el bloque `programas_repertorios.nombre = 'Concerto Competition'` no se publica; permanece en Repertorio de la gira y en Concerto Competition.
- **programas_repertorios:** Bloques de repertorio por gira (id, nombre, orden, id_programa).
- **programas_repertorios_grupos:** Grupos de convocatoria del bloque `(id_repertorio, id_grupo)` → `giras_grupos`. Vacío / sin filas = el bloque aplica a todo el roster. Misma semántica que `eventos_grupos`.
- **obras_arcos:** Sets de arcos por obra (id, id_obra, nombre, link, descripcion, id_drive_folder).

---

## 4. Filtros predeterminados por orgánico

- **Componente compartido:** `src/components/repertoire/InstrumentationFilterModal.jsx` + `RepertoireWorkPickerModal.jsx`
- **Presets:** `src/utils/instrumentationFilterPresets.js` (`buildMaxInstrumentationFilterDefaults` desde roster convocado)
- **Ubicaciones:** `RepertoireWorkPickerModal` (Agregar Obra en repertorio de gira + opciones de placeholder) y columna Orgánico en `RepertoireView.jsx`
- **Default orgánico gira:** al abrir el picker con `programId`, se precargan reglas `lte` por familia según músicos convocados (excl. ausentes). Cuerdas: **Con** (`with`) si hay arcos convocados; **Sin** (`without`) si no (antes quedaba en Indif. / `all` cuando había cuerdas).
- **Chips de un clic:** Solo cuerdas, Quinteto de maderas, Quinteto de metales, Vientos (sin cuerdas), Solo percusión
- **Percusión binaria (2026-12-09):** panel Indif. / Lleva / No lleva (`percussionFilter`); Timbal cuenta como percusión. **Sin** regla numérica Extra de Percusión/Timbal (ni en defaults de gira: sin Tim+Perc → No lleva; con → Indif.).
- **Comportamiento:** al elegir un preset se aplican `stringsFilter`, `percussionFilter`, `strictMode` y reglas de instrumentos; el botón Orgánico muestra el nombre del preset activo
- **Modal Agregar Obra:** un preset o filtro de orgánico activo dispara la carga de la biblioteca sin exigir texto en compositor/obra/arreglador. **(2026-12-05)** La biblioteca sale del IndexedDB (`repertoireDailyCache` / `ensureObrasCache`), el mismo que Archivo, IMSLP y CommandPalette: filtro cliente + paginación local; reentrada = solo delta `updated_at > last_sync` (sin full por día; invalidación logout / schema / TTL largo). **(2026-12-24)** El delta también cubre cambios de repertorio de gira: triggers en `repertorio_obras`, `programas_repertorios`, `programas` y `obras_repertorios_legacy` tocan `obras.updated_at` (`20261224230852`). `CACHE_SCHEMA = 4` invalida caches que todavía mostraban una gira ya sacada (Brotons 3892 / FIMBA). **(2026-12-06)** Botón **Explorar IMSLP** abre el catálogo embebido; **Elegir** con la misma estética del picker; **Agregar** solicita y agrega el lote junto; ver `docs/specs/imslp-catalog-repertorio.md`.
- **Búsqueda por compositor/arreglador (2026-11-02):** el picker resuelve IDs en `compositores` + `obras_compositores` en servidor (mismo criterio multi-token que el resto de la app). Antes filtraba en cliente sobre las primeras ~2000 obras ordenadas por título, así que por compositor faltaban obras que sí aparecían buscando por título (`ilike` en DB). Con persona, se trae el set completo de obras ligadas (tope 2000 links); el orgánico sigue filtrándose en cliente.
- **Orden por columna (2026-11-02):** en la tabla desktop del picker, clic en el header (Compositor, Obra, Arreglador, Duración, Orgánico, Año, Drive, Audio, Notas) ordena asc/desc sobre el resultado filtrado en cliente (mismo patrón que `RepertoireView`). Default: obra asc.
- **Columna Audio (2026-11-02):** el picker muestra enlace a `obras.link_youtube` (Audio / Video) junto a Drive, en tabla y tarjetas móviles; ordena por presencia del link.
- **Multi-select al agregar (2026-11-02):** en repertorio de gira el picker usa `multiSelect`: se eligen varias obras (Elegir / Elegida) y el footer confirma con **Agregar (n)**. `onSelectWorks` inserta el lote en `repertorio_obras` (omite las ya presentes en el bloque). Concerto/Arreglos siguen en selección simple.
- **Orgánico en resultados (2026-10-28):** el modal muestra `obras.instrumentacion` bajo el título y en la columna Orgánico. El desplegable de la fila rápida (`QuickWorkRow`) muestra el mismo texto junto al compositor y la duración, también cuando la búsqueda es solo por título.
- **Panel de filtro:** altura limitada al viewport (abre arriba del botón si no hay espacio abajo); cuerpo con scroll y footer fijo (Limpiar / Filtrar siempre visible)
- **Orgánico indeterminado:** si una obra no tiene orgánico claro (vacío, texto vago o sin notación parseable), **no se excluye** por el filtro de orgánico (`workMatchesInstrumentationFilter` en `instrumentation.js`; aplica en picker y `RepertoireView`).
- **Vista móvil del picker (2026-06-22):** tarjetas compactas al estilo `RepertoireManager`. Filtros arriba, **una línea por filtro** (etiqueta a la izquierda, campo/desplegable a la derecha): Compositor, Obra, Arreglador, Orgánico.
- **Compositor en escritorio (picker):** celda con apellido arriba y nombre debajo (hasta 2 compositores), igual que `RepertoireManager`.

| Preset | Cuerdas | Percusión | Estricto | Reglas clave |
|--------|---------|-----------|----------|--------------|
| Solo cuerdas | Con | Indif. | Sí | Sin vientos/percusión |
| Quinteto de maderas | Sin | Indif. | Sí | fl/ob/cl/bn/hn = 1 |
| Quinteto de metales | Sin | Indif. | Sí | hn=1, tpt=2, tbn=1, tba=1 |
| Vientos (sin cuerdas) | Sin | Indif. | No | Solo excluye cuerdas |
| Solo percusión | Sin | Lleva | Sí | Solo percusión (Timbal cuenta) |

---

## 5. Archivos tocados

| Archivo | Cambios |
|--------|--------|
| `src/components/repertoire/BowingSetManager.jsx` | Nuevo: modos edit/assign, modal con portal, Tailwind. |
| `src/utils/obraEstadoStyles.js` | Paleta unificada de colores/clases por `obras.estado` (filas, cards móviles, badges, tags, WorkForm, filas de la paleta Ctrl+K). |
| `src/components/repertoire/RepertoireManager.jsx` | BowingSetManager assign, columna GripVertical, DndContext, SortableContext, SortableRepertorioRow, handleDragEnd, savingPosition, dragOverId. |
| `src/components/repertoire/InstrumentationFilterModal.jsx` | Modal compartido de filtro por orgánico con presets. |
| `src/components/repertoire/RepertoireWorkPickerModal.jsx` | Modal «Buscar Obra»; vista móvil con tarjetas al estilo RepertoireManager; acceso **Explorar IMSLP**. |
| `src/utils/instrumentationFilterPresets.js` | Definición de presets y helpers de etiqueta/activo. |
| `src/views/Repertoire/RepertoireView.jsx` | Usa modal compartido y presets en columna Orgánico. |
| `src/views/Repertoire/WorkForm.jsx` | Sustitución sección arcos por BowingSetManager edit; eliminación estado/handlers de arcos. **Autocomplete de título:** al escribir con compositor elegido, desplegable de obras existentes con acciones según `context` (`archive` vs `program`). **Historial** de programas + sync Drive al pasar a Oficial. |
| `src/components/repertoire/WorkProgramHistoryModal.jsx` | Modal portal de programas/giras de una obra (`repertorio_obras`); Ir → repertorio de la gira. |

---

## 6. Autocomplete de título en WorkForm (anti-duplicados)

### Objetivo
Evitar crear obras duplicadas cuando el usuario ya eligió compositor y está escribiendo el título en una obra nueva.

### Comportamiento
- Solo aplica a **obras nuevas** (`!formData.id`), con al menos un compositor y título > 3 caracteres (texto plano).
- Búsqueda debounced (~600 ms) en `obras` filtrada por compositor(es) seleccionados; resultados ordenados por coincidencia exacta / prefijo.
- Desplegable anclado al editor de título (estilo autocomplete) mientras el campo tiene foco.
- Pie del desplegable: **Continuar con obra nueva** (cierra sugerencias y sigue el flujo normal del formulario).

### Acciones por contexto
| Origen | Prop `context` | Acciones por obra encontrada |
|--------|----------------|------------------------------|
| `RepertoireView.jsx` | `archive` (default) | **Crear nuevo arreglo** (clona en Solicitud) · **Salir** |
| `RepertoireManager.jsx` | `program` | **Agregar esta obra al programa** (`onInsertExistingWork`) · **Solicitar nuevo arreglo** |

### Implementación
- `createArrangementFromExistingWork(sourceWorkId)`: clona metadatos y relaciones de compositores/arregladores; sin Drive; estado Solicitud; dispara mail `nueva_obra` al archivista (igual que crear solicitud normal). Inserta en `arreglos_referencias` la obra origen como referencia (`seedArregloReferenciaObraOrigen`).
- **Eliminar solicitud / obra:** antes de borrar `obras`, eliminar filas en `arreglos_referencias` con `id_obra_referencia = obra.id` (FK era `ON DELETE SET NULL` y rompía `arreglos_referencias_has_target` si `link` era NULL). Migración `20260817193000` → `ON DELETE CASCADE` en `id_obra_referencia`. Fix UI: `ArreglosDashboard.deleteArregloCompleto`, `RepertoireView.confirmDeleteWork`.
- En `RepertoireManager` (`context="program"`): al crear nuevo arreglo desde `WorkForm` (botón «Nuevo Arreglo»), `handleWorkSaved` inserta la obra clonada en el mismo bloque **debajo de la fila original** (`addWorkToBlockAfter` + `normalizeRepertorioBlockOrden`).
- `RepertoireManager` ya pasa `context="program"` y `onInsertExistingWork` al modal de WorkForm.

### Completado
- [x] Desplegable contextual en título
- [x] Acciones archive vs program
- [x] Opción continuar con obra nueva

### Fusionar solicitud con obra del archivo (`WorkForm`)
- [x] **(2026-12-28)** En una obra `Solicitud` persistida, el footer muestra **Fusionar**. Se elige una obra existente (picker sin solicitudes) y el RPC atómico `merge_solicitud_obra(p_source_id, p_target_id)` remapea `repertorio_obras` (si el destino ya está en el mismo bloque, se descarta la fila de la solicitud), placeholders, legacy, seating, IMSLP, arreglos, concerto, ciclo NMA, pedidos de partitura y tags; después elimina la solicitud.
- Huecos vacíos del destino (`link_drive`, YouTube, IMSLP, duración, orgánico, año, audios) se completan con la solicitud. Si el archivo no tiene particellas y la solicitud sí, se mueven al destino.
- Tras el RPC: `removeObraFromCache(solicitud)` y **Sincronizar Drive** con el mismo `syncObraAssignedProgramsDrive` que al pasar de Solicitud/Entregado a Oficial (toast por programa). Cliente: `src/services/mergeSolicitudObra.js`, modal `MergeSolicitudObraModal.jsx`. Migración `20261228083000`.
- [x] **(2026-12-28)** El RPC se ejecuta como `anon` (la app no usa JWT de Supabase Auth). `EXECUTE` para `anon` y `authenticated`, igual que `merge_locaciones`. Migración `20261228100000`.

### Estado «Oficial» (`WorkForm`)
- Solo un **admin** puede pasar una obra a `Oficial`.
- Un **admin** también puede sacar una obra de `Oficial` y pasarla a otro estado (el selector sigue visible).
- Quien no es admin no puede cambiar el estado de una obra `Oficial`: el selector se reemplaza por etiqueta de solo lectura.
- Para otra versión instrumental o de arreglo, usar **Nuevo Arreglo** (`createArrangementFromExistingWork` / botón en footer del formulario).
- [x] Bloqueo en `updateField` y `saveFieldToDb` (solo si no es admin)
- [x] UI de estado no editable cuando `estado === "Oficial"` y el usuario no es admin
- [x] Admin puede cambiar de Oficial a otro estado (2026-11-21)
- **Sync Drive al pasar a Oficial (2026-09-14):** si el estado anterior es `Solicitud` o `Entregado`, tras persistir se llama `syncObraAssignedProgramsDrive` → `syncProgramRepertoire` (`sync_repertoire_shortcuts`, con fallback `sync_program_metadata`) por cada programa único con fila en `repertorio_obras`. No usa `copiar_carpeta_a_archivo`. No toca seating. Toast lista programas OK y fallidos (un fallo no aborta el resto). Sin asignaciones: no hay toast de Drive.

### ID de obra en footer (`WorkForm`)
- [x] **(2026-11-02)** Al editar una obra existente, el footer muestra `ID: <obras.id>` (monospace, gris, texto seleccionable) bajo «Cambios guardados automáticamente»; click copia el ID al portapapeles (`copyObraId`, toast). En borrador (sin id) no se muestra.

### Historial / Programas (`WorkForm`)
- Botón **Historial** en la cabecera (obra persistida). Modal portal a `document.body`, `z-[10050]` (encima del WorkForm `z-[9999]`, mismo patrón que Encargar arreglo).
- Fuente viva: `repertorio_obras.id_obra` → `programas_repertorios` → `programas` (+ ensambles vía `giras_fuentes` tipo `ENSAMBLE`). Fuente legacy: `obras_repertorios_legacy` (badge **Legacy**, sin «Ir»). No existe `programas_obras`. Seating no se consulta. Editores también ven slots placeholder (`repertorio_obras_placeholder_opciones`).
- Click **Ir** → `AppNavLink` `/?tab=giras&view=REPERTOIRE&giraId=` (`giras-url-routing.md`); clic con rueda abre pestaña. Empty state si no hay programas.
- Componente compartido: `WorkProgramHistoryModal.jsx` (también Archivo / `RepertoireView` / pickers / QuickWorkRow / Command Palette).
- Chip **En programas** (`ObraEnProgramasChip` + `obraProgramHistoryService.fetchObraProgramPresence`) en picker, alta rápida, duplicados de título y paleta.
  - **Copy (2026-11-24):** el chip dice **«En n programas más»** donde `n = total − 1` (programas adicionales). Si la obra figura en un solo programa/gira, **no** se muestra el texto (`formatObraProgramPresenceLabel` → `null`); sí puede quedar el botón Historial. `total` = programas vivos distintos (`repertorio_obras` → `programas_repertorios.id_programa`) + giras legacy distintas (`obras_repertorios_legacy`, por `drive_folder_id` o `nombre_gira|fecha_desde`). Se calcula en lote en `fetchObraProgramPresence` (`liveCount`, `legacyCount`, `programCount`). Un programa vivo y su espejo legacy se suman (sin dedupe cruzado).
  - **Biblioteca (`RepertoireView.jsx`, 2026-11-02):** mismo chip (`ObraEnProgramasChip`, size `xs`) bajo la columna «Próxima gira» (desktop) y junto al chip de gira en la card móvil, con botón Historial. Presencia por lote solo para las obras de la página visible (`fetchObraProgramPresence`, cache por id; se invalida al guardar una obra o recargar). No se muestra en modo «Ya programado» (ahí ya se listan los programas).
- [x] Listado real de asignaciones + navegación a gira
- [x] Empty state
- [x] Drive sync Solicitud/Entregado → Oficial por programa asignado
- [x] Ensamble names en historial vivo + filas legacy unificadas (2026-11-02)
- [x] **Ensambles ≠ Familias (fix 2026-11-02):** el Historial mostraba todo como chip verde «ensamble». Live: solo leía `giras_fuentes.tipo='ENSAMBLE'` (ignoraba `FAMILIA` y `EXCL_ENSAMBLE`, así que programas convocados por familia no mostraban nada o parecían incompletos). Legacy: `obras_repertorios_legacy.ensambles` es texto libre que mezcla ensambles (`PILTRI;TREPUN`, `CFMon`, `CFCuer;ES`) con familias (`Cuerdas;Bronces;Percusión`, y mixtos como `CFVal;Percusión`) y se pintaba todo como ensamble. Ahora `fetchConvocatoriaByProgramIds` devuelve `{ ensambles, excluidos, familias }` (`ENSAMBLE` → ensambles con nombre desde `ensambles.ensamble`; `EXCL_ENSAMBLE` → excluidos; `FAMILIA` → familias vía `valor_texto`; `Producción` se oculta como en `GirasTableList`) y `parseLegacyConvocatoria` separa el texto legacy por catálogo de familias (Cuerdas, Maderas, Bronces, Percusión, Vientos, Vientos y Percusión, Teclados; el resto = ensamble). UI: filas etiquetadas **Ensambles** (verde), **Familias** (celeste) y **Excluidos** (gris tachado). Sin cambios de schema ni datos legacy.

### Historial legacy Sheets (`obras_repertorios_legacy`)
- Tabla aparte (no columnas en `obras`): una fila = una aparición obra↔gira fantasma importada.
- Columnas: `id_obra`, `drive_folder_id`, `link_drive`, `nombre_gira`, `fecha_desde`/`hasta`, `tipo`, `zona`, `nomenclador`, `mes_letra`, `ensambles`, `fuente`.
- Match por folder id de Drive (`extractDriveFileId` vs `obras.link_drive`). Sin ABM; import CSV vía `scripts/import-obras-repertorios-legacy.mjs`.
- CSV (UTF-8, `,`, fechas `YYYY-MM-DD`):

```csv
link_drive,nombre_gira,fecha_desde,fecha_hasta,tipo,zona,nomenclador,mes_letra,ensambles
https://drive.google.com/drive/folders/ID,Gira Cuyo 2019,2019-05-12,2019-05-18,Sinfónico,Cuyo,G19-05,Mayo,Sinfónico
```

- `tipo`: `Sinfónico` | `Camerata Filarmónica` | `Ensamble` | `Jazz Band` | `Comisión`. Mínimo: `link_drive` + `nombre_gira` + `fecha_desde` + `tipo`.
- [x] Migración `20261102183130_obras_repertorios_legacy.sql` (aplicada linked Local=Remote)
- [x] RLS `anon` (`20261102194449_obras_repertorios_legacy_anon_rls.sql`): sin ella el REST devolvía 0 filas y el Historial no mostraba Legacy.
- Import: `node scripts/import-obras-repertorios-legacy.mjs path.csv [--dry-run] [--fuente=...]`; plantilla `scripts/templates/obras_repertorios_legacy_ejemplo.csv`
- Carga 2025 RepsGral: 111 filas (109 con `id_obra`, 2 sin match Drive).
- Carga 2023 (hoja `Giras` col. **Rep** → un spreadsheet por gira): CSV `giras_orquesta_limpio_2023.csv` + SQL `supabase/.temp/import_obras_repertorios_legacy_2023.sql`. Insertadas **39** filas (`fuente=SINCRONIZACIÓN Giras Rep 2023`). Sin obras/links: Gira 2, FIMBA Mederos/Metatambó; 4 links Pennisi (file) sin match en `obras`; Giras 4/6/8 no figuran en el índice.
- Carga 2024 (ZIP `Partituras 2024`, un `REP - <gira>.xlsx` por gira; script `scripts/_tmp_build_legacy_2024.py`): 27 workbooks / 27 hojas `REP` (las hojas `Copy of Rep` son borradores y se omiten), 25 programas con obras, 163 obras leídas (132 con link Drive). CSV `giras_orquesta_limpio_2024.csv` + SQL `supabase/.temp/import_obras_repertorios_legacy_2024.sql` (aplicado al linked; re-ejecución idempotente). Insertadas **80** filas en 20 giras (`fuente=Partituras 2024 Rep`): 76 por Drive id + 4 por título+compositor (sin `drive_folder_id`). Sin match: 83 (listado `obras_legacy_2024_sin_match.csv`; mayormente links Drive que no existen en `obras.link_drive`, obras sin link, y repertorio de cantantes/CFMar didácticos). Giras sin obras en la hoja: CFMon 04 y CFVal 04.
- Carga 2022 (carpeta `Giras 2022`, hoja `Rep` de cada xlsx; matcheo por compositor+keyword de título contra `obras`, scripts `scripts/_tmp_match_legacy_2022.py` → `_tmp_sql_legacy_2022.py`): 26 workbooks, 16 con hoja `Rep`, 147 obras únicas, 96 matcheadas (94 filas únicas obra+gira; 51 sin match, 22 de ellas ambiguas; listado `obras_legacy_sin_match.csv`). SQL `supabase/.temp/import_obras_repertorios_legacy_2022.sql` (aplicado al linked; idempotente). Insertadas **94** filas en 14 giras (`fuente=Giras 2022 Rep keyword-match`, 94/94 con `link_drive`/`drive_folder_id` tomados de `obras.link_drive`). Fechas, zona, tipo, nomenclador y ensambles **inferidos del nombre de carpeta de la gira** (las hojas Rep no traen fechas; FIMBA 2022 = 25-28 mayo según cabecera); `ensambles` según el subtítulo (Completa → Sinfónico, Cuerdas, Vientos y Percusión).
- Lote «legacy sin match con link Drive» (2026-11-02, `scripts/generate-unmatched-drive-batch-sync.mjs` + `scripts/lib/unmatchedDriveBatchCatalog.mjs`): de las 58 filas con link Drive del Excel `obras_legacy_NO_matcheadas.xlsx` (55 de 2024 + 3 de 2023) se **crearon 46 obras nuevas** (ids 3741-3786; 45 arreglos CF/pop/lírica con PDFs ya canónicos + Elgar «IX. Nimrod») con **598 particellas** desde la carpeta Drive original (`link_drive` = carpeta; shortcuts apuntan al archivo destino; AUDIO y «Audios indiv» ignorados) y compositores/arregladores faltantes creados. Seed: `supabase/seed_unmatched_drive_batch_sync.sql` (aplicado al linked, idempotente por `link_drive`). Legacy: **51 filas** `fuente=Partituras 2024 Rep` (46 por obra creada con `drive_folder_id` + 5 rematches a obras existentes: Claro de luna 3142, De aquella provincia soy 1508, De cuerpo y alma 1509, Triunfo patria 1510, Danzas «Estancia» 2905) en `supabase/.temp/import_obras_repertorios_legacy_unmatched_drive.sql`. Pendientes: 3 audios FIMBA 2023 Pennisi (id Drive = archivo .mp3 suelto), 2 carpetas no accesibles (medley Disney a cappella; Guillermo Tell Sinf 09), 2 ambiguas Pre-Laborde (Himno RN cuerdas 1405/1410; Himno Nacional cuerdas 1495/1496). Con el lote, 2024 pasa de 80 a 131 filas legacy.
- Post-lote (2026-11-02): PDF 2024 regenerado desde DB (131 filas, 126 obras, 23 giras; si el PDF está bloqueado,
`_tmp_legacy_pdfs.py` escribe `*_actualizado.pdf`) y Excel `obras_legacy_NO_matcheadas` reconstruido con
`scripts/_tmp_rebuild_unmatched_xlsx.py` (137 → 86 filas: 2022 = 51, 2023 = 3, 2024 = 32; 7 con link Drive = fallos del lote).
- Gira 2022 «01. MARZO 9-12. Regina-Cipolletti» (Ópera a la carta) + Lin Calel (2026-11-02; `scripts/lib/marzo2022OperaCatalog.mjs`, `scripts/process-marzo2022-opera-local.mjs`, `scripts/generate-marzo2022-opera-sync.mjs`, seed `supabase/seed_marzo2022_opera_sync.sql`, aplicado al linked, idempotente por `link_drive`). Los PDFs de la gira viven en `PARTICELLAS/<instrumento>/NN. Compositor. Obra - Instrumento.pdf` + `SCORES/NN. Obra.pdf` (prefijo numérico = obra). **Obras nuevas (6, 149 particellas)**: 3788 Edgar Preludio Acto III (Puccini, 28), 3789 Toi! Vous! Manon (Massenet, 25), 3790 Donna non vidi mai Manon Lescaut (Puccini, 25), 3791 Pourquoi me réveiller Werther (Massenet, 26), 3792 Gepriesen sei die Stunde Tannhäuser (Wagner, 21), 3793 Dúo de amor «Lin Calel» (D'Esposito compositor + López Manzitti arreglador, 26; `link_drive` = carpeta de la gira `1WgW6oi126tWnRw5d-ab_KREpxBoiePeQ`). Las 5 primeras se **copiaron** (no se movieron) a carpetas canónicas en Para acomodar (`Apellido, I. - Título`, PDFs `Instrumento - Título - Compositor, I.pdf`, hojas compartidas con sufijo `1y2`/`3y4`, `Violoncello y Contrabajo` y `Oboe 2 y Corno Inglés` expandidas a dos particellas con el mismo link) y su `link_drive` es esa carpeta. Lin Calel: renombrados in situ `Corno F 1 y 2`/`3 y 4` → `1y2`/`3y4` y `Piccolo` → `Fl Piccolo`. Legacy: 6 filas nuevas (`fuente=Giras 2022 Rep (Marzo 9-12, carga Drive manual)`, gira «Marzo 9-12 - Alto Valle - Ópera a la carta»). Ya existían con legacy (no se duplicaron): 01a Cavalleria 3083, 03 Intermezzo Manon Lescaut 3558, 05/07 Piedade 2217, 08 Tannhäuser Obertura 2333, 11 La Bohème 3510. Fuera de alcance: `00. ÓPERA A LA CARTA` (hoja completa por instrumento), `SCORES/Archivadas` (99), PORTADA, ARCOS (shortcut roto), SEATING. Deuda: sin año/duración de las obras nuevas; «López Manzitti» sin nombre de pila; piccolo de Donna non vidi mai figura como `Flauta 3`; Violoncello/Contrabajo de Edgar y Manon venían como PDFs casi idénticos en ambas carpetas (se tomó uno).
- Flujo «sin candidato» (2026-11-02): HTML `legacy_match_sin_candidato.html` → decisiones JSON (7; 6 aplicadas, 1 con `id_obra_elegida=1` inexistente = placeholder, Dvořák FIMBA) + **rematch automático de alta confianza** contra el catálogo vivo (`scripts/_tmp_rematch_sin_candidato.py`, `_tmp_make_auto_sin_candidato_decisiones.py`): Serenata Op. 22 → 3787 (FIMBA 2022 y Mayo 11-14 Cuerdas+Perc), Lin Calel/Edgar/Manon/Tannhäuser/Werther → 3788-3793 (ya cubiertos por el lote Marzo 9-12; duplicados eliminados), Tarde em Itapuã 1270, Mamma mia 1308, Sinfonía p/ Cuerdas Op. 68 2529, The Carnival of Venice 2991, Momentos/36 grados → 2877 (ya existía fila 241). Quedan **45 filas** sin obra para decidir en `legacy_match_sin_candidato_v2.html` (con sugerencias; export `legacy_match_sin_candidato_v2_decisiones.json`). Aplicar con `node scripts/_tmp_apply_legacy_sin_candidato.mjs <json> --sql-out=<sql>` + `npx supabase db query --linked -f <sql>` (modo sin service-role key; idempotente por `id_obra+nombre_gira+fecha_desde`, sin importar `fuente`). `obras_repertorios_legacy` = 415 filas.
- **Decisiones v2 aplicadas (2026-11-03)**: `legacy_match_sin_candidato_v2_decisiones.json` (42 decisiones: 7 `match` + 35 `sin_match`) aplicado al linked vía `--sql-out` + `db query --linked`; `obras_repertorios_legacy` pasó de 415 a **422 filas** (+7, 0 duplicados obra+gira+fecha). El NOT EXISTS del script ahora descarta duplicado por misma obra + (misma `fecha_desde` o mismo `nombre_gira`). No se crearon obras nuevas en este paso. Obras de la campaña legacy (ids 3741-3793) = **53** (46 lote Drive + 1 Serenata Op. 22 + 6 Marzo/Lin Calel).
- Estado `obras_repertorios_legacy` (2026-11-02, antes del lote anterior): 2022 = 94, 2023 = 39, 2024 = 80, 2025 = 111 (total 324). PDFs de control: `legacy_obras_matcheadas_{2022,2023,2024,2025}.pdf` en Descargas (`scripts/_tmp_legacy_pdfs.py`, credenciales solo por entorno).

### Encargo «Para arreglar» (`WorkForm`)
- Al pasar a `Para arreglar` o cambiar el integrante asignado, se asigna `id_integrante_arreglador` (default `4340365` si vacío) **y** ese integrante queda como arreglador visible de la obra (`id_arreglador` + `obras_compositores.rol = 'arreglador'`). Helper: `src/utils/syncObraArreglador.js`. Mismo sync en fila rápida del dashboard de arreglos.
- **Compositor y arreglador pueden ser la misma persona (2026-12-23):** `obras_compositores` unique `(id_obra, id_compositor, rol)`. Antes el unique era solo `(id_obra, id_compositor)` y el alta de un arreglo propio (p. ej. «Río Negro» de Lema) fallaba con `duplicate key ... obras_compositores_id_obra_id_compositor_key`. Migración `20261223025322_obras_compositores_unique_obra_compositor_rol.sql` (también repone filas `rol = arreglador` faltantes cuando `id_arreglador` ya estaba cargado).
- Al pasar a `Para arreglar`, el guardado de estado + integrante es único — evita error de validación por estado React desactualizado tras crear un arreglo nuevo.
- El mail `encargo_arreglo` **no** se dispara automáticamente al cambiar estado ni al crear la obra.
- UI: fecha estimada + botón **«Enviar mail de asignación»** (habilitado solo con fecha y obra persistida). Tras envío exitoso: `obras.encargo_arreglo_mail_enviado_at`; reenvío con `ConfirmDialog`.
- [x] Fix validación post-creación de arreglo
- [x] Envío manual de mail con confirmación explícita
- [x] Nuevo arreglo desde programa: inserción en bloque debajo del original
- [x] **Botón «+ Encargo»** en cabecera del formulario (solo editor/admin, obra persistida): menú con **Encargar arreglo** (nueva obra `Para arreglar` + referencia a la origen + mail) y **Solicitar ajuste** (solo si la obra está `Entregado`/`Oficial`; inserta en `obras_ajustes` + mail `encargo_ajuste`). Impacta en el módulo Arreglos.
- [x] **Stacking WorkForm (2026-09-12):** `WorkForm` en programa/seating vive en `ModalPortal` `z-[9999]`. `ArregloQuickEncargoModal` / `ArregloAjusteSolicitarModal` se portalean a `document.body` con `overlayClassName="z-[10050]"` (mismo patrón que Referencias). En el dashboard de Arreglos el default sigue `z-[100]`. `QuickComposerModal` portal `z-[10100]` (nuevo compositor desde el encargo). Calendario de `DateInput` a `z-[10100]` para no quedar detrás del overlay anidado.
- [x] **Stacking confirmaciones WorkForm (2026-11-11):** `ConfirmDialog` de «Para acomodar» y de salida de borrador usan `overlayClassName="z-[10050]"` (antes `z-[110]`, quedaban debajo del portal WorkForm `z-[9999]`).
- Lógica compartida en `src/utils/encargoArregloService.js` (`createEncargoArregloObra`, `createObraAjusteSolicitud`, `sendEncargoArregloMail`, `sendEncargoAjusteMail`) — usada por `WorkForm` y `ArreglosDashboard`.
- Búsqueda de obras/ajustes en `ArreglosDashboard`: `matchesMultiTokenSearch` (tokens). El `useMemo` de `filteredAjustes` no debe dejar cierres del `filter` anterior (rompe Vite/Vercel).
| `src/services/giraService.js` | `updateWorkPosition`, `normalizeRepertorioBlockOrden`. |

---

## 7. Selección del archivo (PDF / Drive / preselección)

### Objetivo
Permitir armar listas de obras del catálogo, exportar PDF, sincronizar accesos directos numerados en [Misceláneos](https://drive.google.com/drive/folders/10-gPJSotDGO4yvHXo9pG_Kcg7XAMa5za) y **cargar preselecciones** desde carpetas ya existentes en esa ubicación.

### Componentes
| Archivo | Rol |
|---------|-----|
| `RepertoireSelectionBar.jsx` | Barra de acciones (orden, tags, programa, PDF, Drive, vaciar). Visible siempre; si no hay selección muestra solo «Preselección desde Drive». |
| `RepertoireSelectionDriveLoadModal.jsx` | Modal: lista carpetas de Misceláneos, preview de match, aplica preselección. |
| `repertoireSelectionDriveService.js` | `listArchivoMiscFolders`, `loadArchivoSelectionFromDrive`, `matchSelectionItemsToWorkIds`, `syncArchivoSelectionToDrive`. |
| `repertoireSelectionStorage.js` | Persistencia en `localStorage` (`orderedIds`, `name`). |

### Edge Function (`manage-drive`)
| Acción | Descripción |
|--------|-------------|
| `list_archivo_misc_folders` | Subcarpetas de `ARCHIVO_MISC_FOLDER_ID`. |
| `load_archivo_selection_from_drive` | Lee shortcuts (`shortcutDetails.targetId`) y subcarpetas numeradas; devuelve orden y `targetDriveId`. |
| `sync_archivo_selection_shortcuts` | Crea/actualiza carpeta + shortcuts numerados (flujo existente). |

### Flujo «Preselección desde Drive»
1. Usuario abre modal y elige carpeta de Misceláneos.
2. Backend lista accesos directos / subcarpetas con prefijo `N - `.
3. Frontend cruza `targetDriveId` con `extractFileId(obra.link_drive)`.
4. Se reemplaza la selección (con confirmación si ya había obras), se guarda nombre de carpeta en `selectionName`.
5. El usuario puede editar orden, agregar/quitar obras y re-sincronizar con Drive.

### Completado
- [x] Listar carpetas Misceláneos
- [x] Cargar shortcuts y mapear a obras del archivo
- [x] Botón «Preselección desde Drive» (con y sin selección activa)
- [x] Preview de obras sin match antes de aplicar
- [x] Estado sin selección compacto: ayuda movida a signo de pregunta junto a «Preselección desde Drive»

---

## 8. RepertoireView móvil: tarjetas compactas y filtros por chips

### Objetivo
Optimizar `src/views/Repertoire/RepertoireView.jsx` en pantallas móviles para mostrar más obras por viewport, manteniendo los colores por estado y evitando una tabla horizontal pesada.

### Comportamiento implementado (2026-06-13)
- En móvil, el listado usa **cards compactas** en lugar de la grilla desktop.
- Cada card conserva el color de estado mediante el fondo de la tarjeta; sin badge genérico de estado en móvil (excepción: chip «Para arreglar» junto al título).
- La información prioritaria entra en pocas líneas: título, compositor, estado, arreglador opcional, duración, orgánico, próxima/última gira y tags principales.
- Todas las acciones móviles son iconográficas: seleccionar, audio, partitura, Drive, asignar a gira, historial, editar y eliminar.
- Eliminar obra (desktop y móvil): `ConfirmDialog` con título de la obra antes del borrado definitivo en Supabase.
- La grilla con headers/filtros por columna permanece en desktop (`md+`) sin cambios funcionales.
- Ajuste v3: se quita el badge de estado en móvil y el estado pasa a comunicarse por un fondo de card más visible (`getEstadoMobileCardBgClass`).
- Ajuste v3: Drive/carpeta se ubica debajo del checkbox de selección, y las cuatro acciones principales (asignar, historial, editar, eliminar) se apilan verticalmente a la derecha sin aumentar el alto de la card.
- Ajuste v4: las acciones principales pasan a un menú de tres puntos (`IconMoreVertical`) a la derecha para no afectar la altura; la carpeta/Drive se desplaza levemente hacia abajo bajo el checkbox.
- **Estado «Para arreglar» (2026-06-24):** paleta naranja/marrón centralizada en `src/utils/obraEstadoStyles.js`. En `RepertoireView`, chip junto al título solo en móvil; en desktop el estado se muestra en la columna Estado. En `RepertoireManager`, tag **«Para arr.»** junto al título (móvil y escritorio) vía `getObraEstadoTitleTag`.

### Filtros móviles
- Se agrega un menú superior de filtros con `IconFilter`, siguiendo el patrón de filtros tipo chip usado en vistas compactas.
- **Búsqueda rápida (2026-06-29):** input junto al embudo de filtros. Busca en título, compositor, arreglador y país a la vez; cada palabra (separada por espacio o `+`) debe coincidir (AND), p. ej. `Beeth Sinf` → sinfonías de Beethoven. El embudo abre el panel de **filtros avanzados** (obra/compositor/país/arreglador por campo, estado, orgánico, etc.).
- Los filtros se aplican desde el menú y aparecen como **chips removibles** debajo de la barra móvil.
- Chips soportados: búsqueda rápida, obra, compositor, país, arreglador, estado, solicitante, duración, fechas, observaciones, tags, orgánico y legacy "Oficial sin Drive".
- El filtro por orgánico reutiliza `InstrumentationFilterModal` con `anchorRef` para posicionarse correctamente en viewport móvil.
- El botón de limpiar filtros se muestra como acción iconográfica cuando hay chips activos.

### Selección móvil (v2)
- El título móvil se compacta a **Archivo** y las acciones de administración del archivo quedan en la línea superior.
- La barra completa `RepertoireSelectionBar` permanece solo en desktop.
- En móvil, `RepertoireSelectionBar` usa `variant="mobile-menu"`: todas las acciones de selección se agrupan en un desplegable junto al botón de filtros.
- El menú móvil incluye selección de obras filtradas, preselección desde Drive, nombre de selección, editar orden, tags, cargar a programa, PDF, sincronizar Drive y vaciar selección.
- `RepertoireSelectionOrderModal` evita drag & drop en móvil y usa botones subir/bajar por obra; desktop conserva DnD.

---

## 6. Seed ARIAS / Para acomodar (Drive directo, sin copias)

### Política
- **`link_drive`** apunta a la carpeta original en ARIAS o Para acomodar; **no** se usa `copiar_carpeta_a_archivo`.
- PDFs renombrados **sin prefijo `S-N`**; carpetas sin prefijo numérico (`02 -`, etc.).
- Obras duplicadas en Archivo (copias del seed anterior) eliminadas vía `scripts/delete-archivo-copies.mjs`.

### Scripts
| Script | Rol |
|--------|-----|
| `scripts/process-arias-local.mjs` | Renombra carpetas/PDFs en sync local `H:\...\ARIAS` |
| `scripts/generate-arias-sync.mjs` | Genera `supabase/seed_arias_sync.sql` (INSERT/UPDATE + particellas) |
| `scripts/lib/ariasCatalog.mjs` | Catálogo de obras ARIAS, IDs de copias a borrar |
| `scripts/delete-archivo-copies.mjs` | Borra carpetas duplicadas del Archivo en Drive |

### Completado (2026-06-13)
- [x] **A)** 5 obras ARIAS re-apuntadas a carpetas originales (3491–3493, 3495–3496); 4 Para acomodar a link original (3490, 3494, 3497–3498)
- [x] **B)** 9 obras ARIAS nuevas insertadas (3506–3514)
- [x] 10 carpetas copia eliminadas del Archivo
- [x] Dedupe de particellas por `(id_instrumento, nombre_archivo)` con merge de URLs
- [x] **E lucevan (3507) + Nabucco (3514):** PDFs renombrados; particellas e instrumentación corregidas
- [x] **Particellas ARIAS (3491–3496, 3506–3514):** re-sync desde Drive tras fix de matcher (`extractInstrumentFromExistingName` para `1-2`, Contrafagot `08b`, etc.)

### Scripts adicionales
| Script | Rol |
|--------|-----|
| `scripts/fix-arias-problem-pdfs.mjs` | Renombra PDFs Tosca/IMSLP leyendo encabezado o mapa IMSLP |
| `scripts/lib/ariasPdfFixes.mjs` | Mapa IMSLP Nabucco + parser encabezado Tosca |
| `scripts/patch-arias-lucevan-nabucco.mjs` | SQL patch obras 3507 y 3514 |
| `scripts/patch-arias-particellas.mjs` | Re-sync particellas + instrumentación desde Drive (14 obras ARIAS) |
| `scripts/verify-arias-particellas.mjs` | Auditoría BD vs Drive |

### Nabucco IMSLP — Coro de los Esclavos (2026-08-24)
- Carpeta ARIAS [Verdi, G. - Coro de los Esclavos ('Nabucco')](https://drive.google.com/drive/folders/1JDPuJjP9-36lQ5RTOJSVq9dzFmMUCKqV): mapa IMSLP previo cicló vientos (p.ej. “Oboe 1-2” = Picc+Flauta).
- OCR → split a **25 particellas** individuales; SCORE sin portada tipográfica (21 p.).
- Obra BD **id 3548** re-sync: instrumentación `2.2.2.2 - 4.2.3.1 - Timp - Str`.

| Script | Rol |
|--------|-----|
| `scripts/lib/nabuccoCatalog.mjs` | Manifiestos split/crop + metadata obra 3548 |
| `scripts/process-nabucco-local.mjs` | Split/crop/rename en sync local ARIAS |
| `scripts/generate-nabucco-sync.mjs` | Seed `supabase/seed_nabucco_sync.sql` |

### Gira 305 «Con el coro UNRN» — Garcia cuerdas (2026-11-11)
- Cuatro arreglos de **Aníbal Garcia** ya en BD (3886–3889, bloque Repertorio `programas_repertorios` **174**). Sin split/crop: PDFs de cuerdas ya separados + SCORE; MIDI sin tocar.
- Rename canónico `Instrumento - Título - Compositor-Garcia.pdf` en Para acomodar; `link_drive` = carpeta original (sin `copiar_carpeta_a_archivo`).
- UPDATE in-place → estado **Oficial**, `id_arreglador` = Garcia (885), instrumentación **Str**, **6 particellas** c/u (SCORE + Vln1/Vln2/Vla/Vc/Cb).

| id | Título | Carpeta Drive |
|----|--------|---------------|
| 3886 | Tu Nombre y el Mio (Aristimuño) | [1enRX6…](https://drive.google.com/open?id=1enRX6JyN6R884RNFShwWiddqSsNtVNRS) |
| 3887 | Mariposa Technicolor (Páez) | [1ljR-a…](https://drive.google.com/open?id=1ljR-adf_oRttAjOfdeMGYLlgwP3KBGWX) |
| 3888 | Libros Sapiensales (Dei / Vox Dei) | [1ntN3N…](https://drive.google.com/open?id=1ntN3NsjbJrbrzpFi6q6FMpCsPxy0ObTd) |
| 3889 | Desarma y Sangra (Giran / Serú Girán) | [16VcTd…](https://drive.google.com/open?id=16VcTd9ZaXVu5zEecGvcTuV-x_OmMib2Z) |

| Script | Rol |
|--------|-----|
| `scripts/lib/coroUnrnGarciaCatalog.mjs` | `renameMap` + metadata obras 3886–3889 |
| `scripts/process-coro-unrn-garcia-local.mjs` | Rename local en Para acomodar |
| `scripts/generate-coro-unrn-garcia-sync.mjs` | Seed `supabase/seed_coro_unrn_garcia_sync.sql` |

- [x] 24 PDFs renombrados y sincronizados a Drive
- [x] Seed ejecutado en Supabase (24 particellas, 4 obras Oficial)

### Ponce — Chapultepec (2026-11-11)
- Carpeta [Para acomodar](https://drive.google.com/open?id=1nAXirz9B8gcIe49xJ0xAzSBJKfxpEPd7): 16 PDFs IMSLP-EU (Borzone / PMLP1044388) → **30 particellas** canónicas.
- Obra BD **id 3885** (insert nueva): título de programa con movimientos de la partitura (`I. Primavera`, `II. Nocturno`, `III. Canto y Danza`); `workNumber` null; año 1934; duración 1020s; compositor Manuel María Ponce (268).
- Instrumentación: `3.2.3.2 - 4.3.3.1 - Perc.x2 - Key - Str`.
- Gira **201** *Apertura de temporada: Mahler y Wagner*, bloque Repertorio (`programas_repertorios` **170**): **orden 3** (tras Três Danças y Fiesta Criolla).
- Descarga vía IMSLP-EU (`disclaimer_bypass=OK`); no usar CDN `.org` (WorkNonPD-US).

| Script | Rol |
|--------|-----|
| `scripts/fetch-ponce-chapultepec-imslp.py` | Baja 16 PDFs desde IMSLP-EU |
| `scripts/lib/ponceChapultepecCatalog.mjs` | Manifiestos split/crop + metadata |
| `scripts/process-ponce-chapultepec-local.mjs` | Split/crop/rename en sync local |
| `scripts/generate-ponce-chapultepec-sync.mjs` | Seed `supabase/seed_ponce_chapultepec_sync.sql` (+ gira 201) |

- [x] PDFs procesados y sincronizados a Drive con nombres canónicos
- [x] Seed ejecutado en Supabase (obra 3885, 30 particellas, gira 201 orden 3)
- [x] Fix `pdfPartsRenaming`: `Trompeta C 3` antes del catch-all `Trompeta C`

### Temporada 2027 — Solicitud → Para acomodar (pipeline completo, 2026-11-23)
- Criterio: skill `para-acomodar-particellas` (carpeta canónica, split/crop/rename, `obras.titulo` HTML desde IMSLP, `link_drive` = carpeta original, seed + Oficial).
- Descarga IMSLP: wiki bloqueada por ban de IP en curl; CDN `s9.imslp.org` con MD5 del nombre `PMLP…` + `api.php?action=parse` (File Name) desde WebFetch.
- Aplicado en BD (linked):

| Obra | id | Partes | Drive |
|------|---:|-------:|-------|
| Borodin — Sinfonía Nro. 2 si menor (Lancec) | 3891 | 30 | [folder](https://drive.google.com/open?id=1OX5rBCNDV-jsB8cAWXg0jhmRvx7PBdey) |
| Kalinnikov — Serenata cuerdas sol menor | 3893 | 6 | [folder](https://drive.google.com/open?id=17d5fG6TlXZ4LlK6UqJ8aaI4G0brXmj17) |
| Kalinnikov — Sinfonía Nro. 2 La mayor | 3895 | 27 | [folder](https://drive.google.com/open?id=1cAWx5gzsaZPExf1ANDdyRxpO2mN2MZxV) |
| Schubert — Rosamunda D.797 Entreacto Nro. 3 (Erfastee) | 3902 | 14 | [folder](https://drive.google.com/open?id=14VEZ9Mi1Mn9-F10UAK-6JDb-azj6XYA3) |
| Beethoven — Elegischer Gesang Op. 118 | 3907 | 9 | [folder](https://drive.google.com/open?id=1OoF0zwFgA8Z6INziq5O-fT59h8c3-DBk) |
| Beethoven — Sinfonía Nro. 9 Op. 125 | 3901 | 28 | [folder](https://drive.google.com/open?id=1tEW3ilWi9T07uLfBW5ckwG88hXKQcL9e) |
| Sibelius — Pelléas et Mélisande Op. 46 | 3899 | 15 | [folder](https://drive.google.com/open?id=1ZG0K4TWdLi72nGqVbNFJie2850TCUEXk) |
| Paganini — Concierto Vn Op. 6 (orquesta extendida) | 3916 | 25 | [folder](https://drive.google.com/open?id=1i39M9YvNhh81IWKTrvqnxXhx8aqtY1Gc) |
| Wagner — Idilio de Sigfrido WWV 103 | 3913 | 14 | [folder](https://drive.google.com/open?id=1HXnLQ4ij6jihGMDUa0RdnJZkSAnMOije) |

| Script | Rol |
|--------|-----|
| `scripts/lib/borodinSym2Catalog.mjs` + `process-borodin-sym2-local.mjs` | Wholes Lancec + SCORE |
| `scripts/lib/kalinnikovSerenataCatalog.mjs` + `process-kalinnikov-serenata-local.mjs` | Wholes Sawano |
| `scripts/lib/kalinnikovSym2Catalog.mjs` + `process-kalinnikov-sym2-local.mjs` | Splits Kalmus A4236 + SCORE |
| `scripts/lib/schubertRosamundaE3Catalog.mjs` + `process-schubert-rosamunda-e3-local.mjs` | Wholes 1y2 Erfastee |
| `scripts/lib/beethovenElegischerCatalog.mjs` + `process-beethoven-elegischer-local.mjs` | Wholes + voces |
| `scripts/lib/beethoven9Catalog.mjs` + `process-beethoven9-local.mjs` | Ottaviano + Feduol cuerdas + coro + SCORE |
| `scripts/lib/sibeliusPelleasCatalog.mjs` + `process-sibelius-pelleas-local.mjs` | SCORE + split Cl/Bn/Hn + wholes Horndude |
| `scripts/lib/paganiniOp6ExtendedCatalog.mjs` + `process-paganini-op6-extended-local.mjs` | Orquesta extendida completa (obra 3916) |
| `scripts/lib/wagnerIdilioCatalog.mjs` + `process-wagner-idilio-local.mjs` | Split Cl/Hn + wholes |
| `scripts/generate-temporada-2027-para-acomodar-sync.mjs` | Seed `supabase/seed_temporada_2027_para_acomodar_sync.sql` |

- [x] 6 obras Oficial con particellas + `link_drive` (Borodin + Rosamunda E3 añadidos)
- [x] Haydn trompeta 2027 (Sinf 17/27): usa obra archivo **3592** (reemplaza Solicitud 3903)
- [x] Mozart 40 Horndude (#3896 Oficial, 14 partes; Vc/Cb suplemento #36332/36333)
- [x] Debussy Fauno Reinisch (#3897 Oficial, 23 partes; CDN `imslp.eu/euimg`)
- [x] Nun danket BWV 192 kowalski (#3909 Oficial, 9 partes)
- [x] Paganini Op.6: la obra **3900** (set vientos Generoso) fue eliminada, con sus particellas y su carpeta de Drive. Queda **3916** Oficial, orquesta extendida completa (25; cuerdas/fagot/perc/Trombón Bajo)
- [x] Beethoven 9 completo (#3901 Oficial, 28 partes): SCORE CCARH + Ottaviano vientos/metales/timp/perc (#965934–54) + Feduol cuerdas (#862950–54) + coro vocal score #463296 (Schlusschor; no SATB separadas ni solistas sueltos)
- [x] Triple Op.56: Solicitud **3898** fusionada → archivo **2458** (título corregido Oboe→Violín; PDFs canónicos; 18 partes orquesta+SCORE+Timp). Raw Ivdruiz #51158 en Para acomodar — faltan solistas (Vn/Vc/Piano)
- [x] Händel And the Glory (#3904, recorte cuerdas+órgano desde 3643) y Purcell Z.323 (#3906, score Barros). Magnificat skip
- [x] Sibelius Pelléas Op.46 (#3899 Oficial, 15 partes): SCORE Daphnis #15908 + Horndude/Generoso Kalmus; Fl/Ob doblan Picc/Cor.ing. en la misma particella
- [x] Sin set / derechos (corte 2026-11-23): Brotons, Rutter, Falú, Coppola, Ripper y Stravinsky Danses seguían sin PDF; Magnificat K.193 tenía la página IMSLP vacía. Shostakovich/Barshai **3894** ya tiene partes (SCORE + 5 cuerdas; ver 2026-11-25). Sillas vacías del 2026-11-26: apartado «Temporada 2027 — sillas vacías».

### Falla — Danza Española Nro 1 ('La Vida Breve') (2026-06-19)
- Carpeta [Para acomodar / Falla](https://drive.google.com/open?id=16TvE6QokADJSSk9gpZXpP1D8GcrngIQS): 16 PDFs IMSLP → **26 particellas** canónicas.
- Obra BD **id 3532** (`Danza Española Nro 1. 'La Vida Breve'`, Falla): sin particellas previas.
- Proceso: dividir combinados (vientos/metales/perc), recortar portadas IMSLP, renombrar `Instrumento - Título - Compositor.pdf` o `Instrumento - op.11. Título - Compositor.pdf` si hay catálogo (combinados: `1y2`, `3y4`, `1y2y3`).
- Instrumentación resultante: `3.3.3.1 - 2.1.1.1 - Timp.+2 - Hp - Key - Str`.

| Script | Rol |
|--------|-----|
| `scripts/lib/fallaCatalog.mjs` | Manifiestos de páginas + metadata obra 3532 |
| `scripts/lib/pdfPartsRenaming.mjs` | Renombrado canónico; combinados con sufijo `1y2` (no `1-2`) |
| `scripts/process-falla-local.mjs` | Split/crop/rename en sync local `H:\...\Para acomodar` |
| `scripts/generate-falla-sync.mjs` | Genera `supabase/seed_falla_sync.sql` |

- [x] PDFs procesados y sincronizados a Drive con nombres canónicos
- [x] Seed SQL generado (`seed_falla_sync.sql`) — pendiente ejecutar en Supabase

### Mendelssohn-Bartholdy — Sinfonía Nro 1 en Do Mayor, op.11 (2026-06-22)
- Carpeta [Para acomodar / Mendelssohn](https://drive.google.com/open?id=1xDSqCR9Y7NPifvrD84ZpXMi_ns6YJFqR): 12 PDFs IMSLP (PMLP18966) → **19 particellas** canónicas.
- Obra BD **id 3535** (insert nueva, Mendelssohn-Bartholdy): `2.2.2.2 - 2.2.0.0 - Timp - Str`.
- Proceso: dividir vientos combinados + cello/bass IMSLP, recortar portadas, renombrar `Instrumento - op.11. Título - Mendelssohn-Bartholdy, F.pdf`.
- Edición cello/bass: un PDF compartido para Violoncello y Contrabajo (partbook IMSLP «Cellos/Basses»).

| Script | Rol |
|--------|-----|
| `scripts/lib/mendelssohnCatalog.mjs` | Manifiestos OCR + metadata obra 3535 |
| `scripts/process-mendelssohn-local.mjs` | Split/crop/rename en sync local |
| `scripts/generate-mendelssohn-sync.mjs` | Genera `supabase/seed_mendelssohn_sync.sql` |

- [x] PDFs procesados y sincronizados a Drive con nombres canónicos
- [x] Seed ejecutado en Supabase (obra 3535, 19 particellas)

### Mendelssohn-Bartholdy — Sinfonía para Cuerdas Nro 1 en Do Mayor, MWV N 1 (2026-06-22)
- Carpeta [Para acomodar](https://drive.google.com/open?id=1tF11J6HKBGtdFjeUZL47n7ppL_f4WBRS): 6 PDFs IMSLP (PMLP207269) → **6 particellas** (solo renombrado, sin split/crop).
- Obra BD **id 3536** (insert nueva): `Str`.
- PDFs ya separados por instrumento; renombrado `Instrumento - MWV N 1. Título - Mendelssohn-Bartholdy, F.pdf`.

| Script | Rol |
|--------|-----|
| `scripts/lib/mendelssohnStringSym1Catalog.mjs` | Mapa de renombrado + metadata obra 3536 |
| `scripts/process-mendelssohn-string-sym1-local.mjs` | Renombra carpeta y PDFs en sync local |
| `scripts/generate-mendelssohn-string-sym1-sync.mjs` | Genera `supabase/seed_mendelssohn_string_sym1_sync.sql` |

- [x] PDFs renombrados y sincronizados a Drive
- [x] Seed ejecutado en Supabase (obra 3536, 6 particellas)

### Glinka — Jota Aragonesa, G. ii3 (2026-12-04)
- Obra nueva **3932** desde IMSLP Kalmus/Belaieff A1489 (#789976–789991) + alternativas Musik1602 (#1029272–1029276).
- Carpeta [Drive](https://drive.google.com/open?id=1ypg7pqtvdeoip954NzrfSzkggp2YZWDb) (`ORQUESTA\Glinka, M. - Jota Aragonesa`): **32 PDFs** → **29 particellas** (SCORE + vientos/metales/perc/arpa/cuerdas).
- Orgánico `2.2.2.2 - 4.2.3.1 - Timp.+3 - Hp - Str`. Alternativas colapsadas en la misma silla: Trompeta Eb/Bb 1–2, Corno Eb 1y3/2y4 + Corno F 1–2, Trombón 2 + clave de Fa.
- `obras.titulo` `Jota Aragonesa en Mib mayor, G. ii3`; `duracion_segundos` 540 (~9′). Sin YouTube fiable en esta carga.

| Script | Rol |
|--------|-----|
| `scripts/lib/glinkaJotaCatalog.mjs` | Splits/crops/wholes + metadata |
| `scripts/process-glinka-jota-local.mjs` | Split/crop/rename local |
| `scripts/generate-glinka-jota-sync.mjs` | Genera `supabase/seed_glinka_jota_sync.sql` |

- [x] PDFs canónicos en Drive y seed ejecutado (obra 3932, estado Oficial)
- [x] Carpeta movida a `ORQUESTA\Glinka, M. - Jota Aragonesa` (mismo id Drive)
- [x] Agregada al comienzo del programa **207** («Ecos del alma», bloque repertorio 172, `orden = 1`)

### Link IMSLP en obra (`obras.link_imslp`, 2026-12-09)
- Columna `link_imslp` + backfill desde observaciones/`imslp_catalog` (migración `20261209192805`).
- `solicitarImslpCatalogRow` siempre escribe `link_imslp` junto con observaciones.
- WorkForm: campo «Link de IMSLP» persistido (ya no es solo estado local para Buscar sugerencias); al acomodar los seeds deben setear/conservar `link_imslp`.

### Edición IMSLP en WorkForm (`obras.partitura_imslp`, 2026-12-24)
- [x] Al pegar una ficha `imslp.org/wiki/…` en WorkForm, se lee la ficha (misma edge `concerto-partitura` / `imslp_ficha` que la inscripción a Concerto) y se elige versión de score y de cada grupo de partes. Al salir del campo, si falta elegir, se abre el selector.
- [x] Los scores salen de `===Full Scores===`, `===Scores===`, `===Scores and Parts===` y también de los Complete Score sueltos bajo FILES (p. ej. cuartetos sin encabezado Full Scores). No entran arreglos, MIDI ni partes.
- [x] La selección se guarda en `obras.partitura_imslp` (jsonb, mismo formato que `concerto_participantes.partitura_imslp`). Migración `20261224104500`. Si hay una sola versión, queda marcada. Un PDF suelto o `Special:ImagefromIndex` pide la ficha de la obra.
- [x] El resumen muestra editor, label y los PDF en un desplegable. «Cambiar edición» reabre el selector. Si el link deja de ser esa ficha (otra obra, PDF suelto o vacío), se limpia la edición.
- [x] Cada versión muestra lo mismo que la ficha IMSLP: miniatura, descripción (Complete Score / Violin 1…), número IMSLP, tamaño, páginas, **cantidad de descargas**, escaneo/tipografía, escaneador, uploader y fecha, editor, arreglista, grabador, editorial (con plate), año, copyright, reprint y notas. `imslp_ficha` expande plantillas (`LinkEd`, `P`, `FE`, Henle) , resuelve el thumb (`Thumb Filename` o primera página del PDF) y lee del HTML de la ficha el `#`, las páginas y las descargas de cada archivo. En una edición de varios PDF, las descargas y las páginas se suman. Esos campos se guardan en `partitura_imslp`.
- [x] Selector y resumen compartidos: `src/components/repertoire/ImslpEdicion.jsx` + `src/utils/imslpFicha.js`. WorkForm: `WorkFormImslpEdicion.jsx`.

### Backfill `url_archivo` alta masiva 2025-12-06 (fase 1, 2026-12-14)
- Stubs de la importación del 2025-12-06: obras Oficiales con `link_drive` y particellas sin URL (~774 obras / ~9.2k partes).
- Script: `scripts/backfill-bulk20251206-particella-urls.mjs` (`--dry-run` / `--apply` / `--ids=` / `--limit=`). Reusa `getMatchScore` de `drivePartMatcher` (mismo motor que «Vincular sugerencias»).
- Criterio estricto fase 1: solo **score === 100** y asignación **1:1**; no crea/borra particellas ni cambia organico. Report/SQL en `supabase/.temp/backfill_bulk20251206_urls_report.json` + `.sql` (chunks aplicados).
- Resultado dry-run → apply: **4367** partes linkeadas; 649 obras con al menos un link fácil (4 full / 645 partial); 127 sin match fácil; 0 errores Drive.
- Muestras fase 1: #2462 Sym5 16/21; #2467 Egmont 15/20; #2470 Marcha Turca 13/17.
- [x] Fase 1 score 100 aplicada
- **Fase 2 (2026-12-14):** `scripts/backfill-bulk20251206-particella-urls-phase2.mjs` — **2534** links más:
  - Singletons score 45: link + se quita el número del `nombre_archivo` (`Contrabajo 1`→`Contrabajo`). No auto-match a archivos Picc/piccolo.
  - Tipado: `Trombon 3`↔`Trombón Bajo` (58); `Flauta 2`↔`Flauta 2-Picc` → `nota_organico = 2-Picc` (6).
  - Percusión: **no** auto-link a Timp; 315 candidatos listados en el report para revisión manual.
- [x] Fase 2 aplicada (report `supabase/.temp/backfill_bulk20251206_urls_phase2_report.json`)
- **Fase 2b Percusión (2026-12-14):** `scripts/backfill-bulk20251206-particella-urls-perc.mjs` — **247** links de stubs `Percusion 1` (instrumento 13) en dos pases:
  1. **168** genérico/named aux (prioridad sobre Timp): genérico único → rename `Percusión`; named único → rename al prefijo Drive.
  2. **79** solo-Timp: si el único PDF perc es `Perc Timp*` / Timbales → link + rename al prefijo Drive (p. ej. `Perc Timp`, `Perc Timp+1`).
  Skip restantes: 55 ambiguos (varios named), 41 sin PDF perc. Report/SQL: `supabase/.temp/backfill_bulk20251206_urls_perc_*.json|.sql`.
- [x] Fase 2b percusión + solo-Timp aplicados
- [ ] Restos: picc solo, Perc multi-named ambiguos (~55), carpetas sin PDF perc (~41)

### Descargar particellas — unir por localidad / región (2026-12-14)
- En modo **Por músico** (`ParticellaByMusicianExport`): salidas **Unir por localidad** y **Unir por región** (además de PDF único / por músico). Un PDF por grupo con binders de cada músico; ZIP o carpeta Drive. Geo desde residencia (`resolveLocalidadResidencia`). Orden de lista también admite Localidad / Región.
- [x] UI + generación
- **Drive incremental:** carpeta primero; cada PDF se sube al terminar de armarse. Overlay `ParticellaExportBusyOverlay` muestra lista **Completos** con links (también Por obra).
- [x] Subida incremental + listado en overlay

### Backfill filas SCORE + tag «Sin score» (2026-12-14)
- Muchas obras de la alta 2025-12-06 tenían PDF `SCORE*` en Drive pero **no** fila `obras_particellas` Director (`id_instrumento = 50`).
- Script: `scripts/backfill-bulk20251206-score-rows.mjs` (`--dry-run` / genera SQL). Criterio: obra Oficial del bulk con `link_drive`, sin fila Score/Director, con al menos un PDF cuyo nombre empieza por SCORE / Director / Partitura.
- Apply: **722** inserts idempotentes (`WHERE NOT EXISTS`) → `supabase/.temp/backfill_bulk20251206_score_rows.sql` + report. Bulk con score: **781** (59 previas + 722). Restan ~65 sin PDF SCORE en carpeta.
- UI: tag ámbar **Sin score** cuando falta la fila (`SinScoreTag` + `obraScorePresence.js`) en Archivo (`RepertoireView`), programa (`RepertoireManager`) y picker (`RepertoireWorkPickerModal`). Filtro **Sin score** en `RepertoireView` (desktop + móvil + chip). Cache de obras: `CACHE_SCHEMA = 3` incluye `id_instrumento` en `obras_particellas`. **(2026-12-24)** `CACHE_SCHEMA = 4` para forzar full tras el arreglo del delta de repertorio de gira.
- [x] Backfill SCORE aplicado en linked
- [x] Tag + filtro Sin score

### Natalia González — solicitudes 2026-12-14 (Para acomodar Drive)
- 5 solicitudes cargadas el 2026-12-14 por Natalia González (`id_usuario_carga` 8168742): **4038–4042**. No son filas del catálogo IMSLP; traen `link_drive` / YouTube propios.
- **Acomodada (2026-12-14):** **4038** *Sinfonia No.5 Mov 1* = arr. **Jack Gale** para quinteto de bronces (`Parts.pdf` Drive `1FY_-8gKU-lW8bsvuqLq8uu0Tb4SNQGdv`, 20 pp. → 5 partes). Distinta de orquesta completa **#2462**. Carpeta [Drive](https://drive.google.com/open?id=1AT9LFqJKThETzvu4mxCVnTuq8-9XptSB) → `VIENTOS\BRONCES\Beethoven-Gale - Sinfonía Nro 5 Mov 1 [quinteto de bronces]`: **5 particellas** (Tpt Bb 1/2, Corno F, Trombón, Tuba; sin SCORE). Orgánico `0.0.0.0 - 1.2.1.1`. YouTube Leandro Cardoso `8-dB3eLXjOE`. Catálogo `scripts/lib/imslpWorks/beethoven-gale-sym5m1.mjs` → `supabase/seed_beethoven_gale_sym5m1_sync.sql`.
- **Acomodada:** **4040** *Turkish March* arr. Frackenpohl (Canadian Brass quintet). Distinta de Marcha Turca orquestal **#2470**. Carpeta [Drive](https://drive.google.com/open?id=1_49QTHH2FgLyPS4kjmLonjep1T9cQpjP) → `VIENTOS\BRONCES\Beethoven-Frackenpohl - Marcha Turca [quinteto de bronces]`: **5 particellas** (Tpt Bb 1/2, Corno F, Trombón, Tuba; sin SCORE en el origen). Orgánico `0.0.0.0 - 1.2.1.1`. Seed `supabase/seed_solicitudes_natalia_20261214_sync.sql`. Scripts: `scripts/lib/solicitudesNatalia20261214Catalog.mjs`, `process-solicitudes-natalia-20261214-local.mjs`, `generate-solicitudes-natalia-20261214-sync.mjs`.
- **Acomodada (2026-12-14):** **4041** *Yorkscher Marsch* arr. Josef Bach (Astana 2005). PDF único `Bach Josef.pdf` (7 pp.) → SCORE 1–2 + Tpt Bb 1/2, Corno F, Trombón, Tuba. Carpeta [Drive](https://drive.google.com/open?id=14_GhXhYqf-jTe2tXWoF0PzEsbtK2tLL_) → `VIENTOS\BRONCES\Beethoven-Josef - Yorkscher Marsch`: **6 particellas**. Orgánico `0.0.0.0 - 1.2.1.1`. Seed `supabase/seed_yorkscher_josef_sync.sql`.
- **Acomodada (2026-12-14):** **4042** *Egmont Overture* = SCORE MuseScore quinteto (`1O2MJ7yUYwwwy8VsIvQDCdEBu_YO8yjgD`, 23 pp.; 2 Tpt Bb + Corno F + Tbn + Tuba). **Sin partes** individuales. Distinta de orquesta **#2467**. Carpeta [Drive](https://drive.google.com/open?id=1qL1FVtpb1CHsJ5pLgOJ2nltqpSo8tUnv) → `VIENTOS\BRONCES\Beethoven - Obertura Egmont [quinteto de bronces]`: **1 particella** (SCORE). Orgánico `0.0.0.0 - 1.2.1.1`. YouTube Quintessenz `hTikBmpVl2Y`. Catálogo `scripts/lib/imslpWorks/beethoven-egmont-quinteto.mjs` → `supabase/seed_beethoven_egmont_quinteto_sync.sql`.
- **Pendiente:** **4039** Pathétique Mov 2 arr. Masaki: sin `link_drive`.
- [x] 4038 Gale + 4040 Turkish + 4041 Yorkscher + 4042 Egmont quinteto Oficial + archivadas en `VIENTOS\BRONCES`
- [ ] 4039 cuando haya material

### Pipeline unificado de solicitudes IMSLP (2026-12-11)
- Deuda saldada: el trío `fetch-*.py` / `process-*-local.mjs` / `generate-*-sync.mjs` por obra (casi idéntico en cada solicitud) se reemplazó por **un CLI**: `node scripts/imslp-work.mjs <list|fetch|process|generate|archive|run> <slug>` (`scripts/lib/imslpWorkRunner.mjs`). Cada obra es solo un catálogo declarativo en `scripts/lib/imslpWorks/<slug>.mjs` (`downloads`, `wholes`, `splits`, `instrumentacion`, `catalogMatch`, `extraSql`, `archiveFolder`, `driveFolderId`).
- `fetch` en Node (sin Python): resuelve la ficha `ImagefromIndex`, prueba CDN `data-id`, luego `imslp.eu` → `imslp.org` → `s9.imslp.org` → disclaimer; valida `%PDF-`. `generate` imprime aviso si `calculateInstrumentation` difiere del orgánico del catálogo, y siempre vincula `obras_compositores` (idempotente). `archive` mueve la carpeta según `archiveFolder` una vez cargado el seed. `--dir` opera sobre una carpeta ya archivada.
- Migradas: Farrenc Sym 2 (3940), Schoenberg (3941), Beethoven Sinfonía 1 (4033), Boccherini G.341 (4035), Reicha Op.88/2 (4036), Beethoven Op.71 Stark (4037), Beethoven/Gale Sym5 Mov1 (4038), Beethoven Egmont quinteto (4042), Liszt Orpheus S.98 (4043), Farrenc Obertura Op.24 (4044), Beethoven Cuarteto Op.74 (4060), Mozart Cuarteto K. 465 (4061), Beethoven Trío Op. 9 Nro. 1 (4063). Verificado: el seed regenerado es idéntico al anterior (salvo el insert idempotente del compositor). Pendiente: migrar las obras con `crops`/`merges` (Elgar, Dvořák Suite Checa, etc.) y los ~140 scripts legacy cuando se vuelvan a tocar.
- Fix (2026-12-13): `unescapeHtml` en `imslpWorkRunner.mjs` ahora decodifica entidades numéricas (`&#58;` → `:`) en `data-id` del CDN; sin eso fallaba el fetch en hosts `ks15.imslp.org`.
- Fix (2026-12-24): el `INSERT` de `obras_compositores` usa `ON CONFLICT (id_obra, id_compositor, rol)`, que es el unique real de la tabla.

### Skalkottas — Cinco danzas griegas, AK 11b (2026-12-24)
- Obra existente **4075** (Solicitud, P10 y P17) completada; no se creó otra fila. Compositor **Nikos Skalkottas** (2716); arreglador **Walter Goehr** (3639).
- IMSLP solo publica el arreglo para cuerdas de Goehr. Se cargó la edición tipografiada Pablo Borzone 2022 (CC BY-NC 4.0): score **#786805** + partes **#786800–#786804** (incluye contrabajo). Los PDF están en Petrucci Music Library Canada (`petruccimusiclibrary.ca/files/imglnks/caimg/...`); el CDN `imslp.org` devolvió 404.
- Carpeta [Drive](https://drive.google.com/open?id=14SBGRPbjKwicvpTkZIzURdX-BnodHutG) → `CUERDAS\Skalkottas, N. - Cinco danzas griegas, AK 11b`: **6 particellas** (SCORE + Violín 1/2, Viola, Violoncello, Contrabajo). Portada de cada PDF excluida.
- Orgánico `Str`. Título con 5 danzas IMSLP; `duracion_segundos` 660 (Average Duration 10–12 min); YouTube Kypros Markou / Sinfonietta Cracovia (`21-6ZgK4XwQ`); `link_imslp` ficha wiki.
- Catálogo: `scripts/lib/imslpWorks/skalkottas-greek-dances-ak11b.mjs` → `supabase/seed_skalkottas_greek_dances_ak11b_sync.sql`.
- [x] PDFs canónicos, seed ejecutado (Oficial) y carpeta movida a `CUERDAS`

### Beethoven — Trío de cuerdas en Sol mayor, Op. 9 Nro. 1 (2026-12-24)
- Solicitud **obra 4063** completada con las ediciones guardadas en `obras.partitura_imslp`: score Breitkopf und Härtel 1862 **#51934** (D-Mbs) y **#974105** (M.kowalski49, 2025); partes Hofmeister ca.1808 (Sibley, extracto No. 1) **#475810–#475812**.
- Carpeta [Drive](https://drive.google.com/open?id=1_sqvfuTm3g55_DwA-3SYW4KNgEUOuzYf) → `CUERDAS\Beethoven, L. - Trío de cuerdas en Sol mayor, Op. 9 Nro. 1`: **5 PDFs → 4 particellas** (SCORE con los dos scans B&H + Violín, Viola, Violoncello). Del Violín se sacaron portada Hofmeister y hoja en blanco (pp. 1–2). Viola y violoncello empiezan en música. Scores B&H empiezan en música.
- Orgánico `Str`. `obras.titulo` con 4 movimientos IMSLP; `duracion_segundos` 1680 (28′ Average Duration); YouTube CMS Lincoln Center / Chen, Neubauer, Requiro 2022 (`i50HuiophPg`); `link_imslp` ficha wiki.
- Catálogo: `scripts/lib/imslpWorks/beethoven-strio-op9n1.mjs` → `supabase/seed_beethoven_strio_op9n1_sync.sql`.
- [x] PDFs canónicos, seed ejecutado (Oficial) y carpeta movida a `CUERDAS`

### Mozart — Cuarteto de cuerdas Nro. 19 en Do mayor, K. 465 (2026-12-24)
- Solicitud **obra 4061** completada con las ediciones guardadas en `obras.partitura_imslp`: score NMA scan (Finscher / Bärenreiter 1962) **#482556** y partes Bärenreiter 1962 **#251346–#251349**.
- Carpeta [Drive](https://drive.google.com/open?id=1ud0bIn3cTNRZwh5m0j40tfv_uPnMRNXV) → `CUERDAS\Mozart, W.A. - Cuarteto de cuerdas Nro. 19, K. 465`: **5 particellas** (SCORE + Violín 1/2, Viola, Violoncello). Score y partes empiezan en música (sin portada).
- Orgánico `Str`. `obras.titulo` con 4 movimientos IMSLP; `duracion_segundos` 1784 (Gewandhaus Quartet 29:44; IMSLP sin Average Duration); YouTube Gewandhaus Quartet / DW Classical Music (`f3oK4XVMARs`); `link_imslp` ficha wiki. Op. 10 Nro. 6 en observaciones.
- Catálogo: `scripts/lib/imslpWorks/mozart-sq19-k465.mjs` → `supabase/seed_mozart_sq19_k465_sync.sql`.
- [x] PDFs canónicos, seed ejecutado (Oficial) y carpeta movida a `CUERDAS`

### Beethoven — Cuarteto de cuerdas Nro. 10 en Mib mayor, Op. 74 (2026-12-24)
- Solicitud **obra 4060** completada con las ediciones guardadas en `obras.partitura_imslp`: score Henle 1968 (Paul Mies) **#886260** y partes Schott ca.1867 (Sibley) **#182354–#182357**.
- Carpeta [Drive](https://drive.google.com/open?id=1oYr2RAq9HZQRraUM3ap98jj2KsmwL7aN) → `CUERDAS\Beethoven, L. - Cuarteto de cuerdas Nro. 10, Op. 74`: **5 particellas** (SCORE + Violín 1/2, Viola, Violoncello). Score Henle sin portada (empieza en música). De Violín 1 se sacó la portada Schott; de Violín 2 y Viola, la primera página en blanco.
- Orgánico `Str`. `obras.titulo` con 4 movimientos IMSLP; `duracion_segundos` 1800 (30′ Average Duration); YouTube Danish String Quartet / Festival Wissembourg 2014 (`exMaWKVcCEs`); `link_imslp` ficha wiki.
- Catálogo: `scripts/lib/imslpWorks/beethoven-sq10-op74.mjs` → `supabase/seed_beethoven_sq10_op74_sync.sql`.
- [x] PDFs canónicos, seed ejecutado (Oficial) y carpeta movida a `CUERDAS`

### Farrenc — Obertura Nro. 2 en Mib mayor, Op. 24 (2026-12-14)
- Solicitud **obra 4044** (catálogo IMSLP; edición preferida Robert Samuel Jones). Partes Jones (CC0) #979325–#979341 + timp/cuerdas; Score tipográfico Renioult #980816 (Versión A MS–8062 BnF; Jones no publicó score).
- Carpeta [Drive](https://drive.google.com/open?id=1mI0p6puesXttja7HTkbcgdhT6NKuOGIX) → `ORQUESTA\Farrenc, Louise\Farrenc, L. - Obertura Nro 2, Op. 24`: **24 particellas** (una hoja por silla; Cl Bb, Corno/Tpt Eb, Tbn 1/2/Bajo).
- Orgánico `2.2.2.2 - 4.2.3.0 - Timp - Str`. `duracion_segundos` 428 (Insula/Equilbey 7:08); YouTube canal Insula `X46xwsn2T3s`; `link_imslp` ficha wiki.
- Catálogo: `scripts/lib/imslpWorks/farrenc-ouv2-op24.mjs` → `supabase/seed_farrenc_ouv2_op24_sync.sql`.
- [x] PDFs canónicos, seed Oficial y carpeta archivada en `ORQUESTA\Farrenc, Louise`

### Liszt — Orpheus, S. 98 (2026-12-14)
- Solicitud **obra 4043** (catálogo IMSLP) completada. Score elegido: **#60495** (Franz Liszt-Stiftung / Breitkopf 1908) por ser la misma edición que las partes Serenissima **#695705–#695718** (reimpresión 1908). Descartados Eulenburg #05656 y Symphonische Dichtungen #112762/#82602.
- Carpeta [Drive](https://drive.google.com/open?id=1cGEyO1mx2ls72XVaynXcVXX2vOXANC80) → `ORQUESTA\Liszt, Franz\Liszt, F. - Orpheus, S. 98`: **29 particellas** (SCORE p.2–34 sin prólogo/colofón + Picc, Fl 1/2, Ob 1/2, Ob EH, Cl A 1/2, Fg 1/2, Corno F 1/3/4 + C 2, Tpt Bb 1/2, Tbn 1/2/Bajo, Tuba, Timbal, Arpa 1/2, Str).
- Orgánico `3(Picc).3(EH).2.2 - 4.2.3.1 - Timp - 2Hp - Str`. `obras.titulo` línea 1 (un movimiento). `duracion_segundos` 659 (Haitink/LPO 10:59); YouTube `budSyYjt5cw`; `link_imslp` ficha wiki.
- Catálogo: `scripts/lib/imslpWorks/liszt-orpheus-s98.mjs` → `supabase/seed_liszt_orpheus_s98_sync.sql`.
- [x] PDFs canónicos, seed Oficial y carpeta archivada en `ORQUESTA\Liszt, Franz`

### Reicha — Quinteto para vientos en Mib mayor, Op. 88 Nro. 2 (2026-12-13)
- **Obra 4036**: partes Simrock 1818 (Kalliwoda) #81090–#81094 + Corno F tipográfico Savage #279794 (misma silla) + SCORE manuscrito Dauprat #879279.
- Carpeta [Drive](https://drive.google.com/open?id=1kXHrJDrc89G8RY6-NiE32XuNjiZjrO3G) (`VIENTOS\MADERAS\Reicha, A. - Quinteto para vientos, Op. 88 Nro. 2`): **7 PDFs → 6 particellas** (Corno Eb+F colapsados).
- Orgánico `1.1.1.1 - 1.0.0.0`. `duracion_segundos` 1558 (Soni Ventorum 25:58); YouTube `irnTW1kLgPg`.
- Catálogo: `scripts/lib/imslpWorks/reicha-op88n2.mjs` → `supabase/seed_reicha_op88n2_sync.sql`.
- [x] Seed Oficial + archivada en `VIENTOS\MADERAS`

### Beethoven / Stark — Quinteto para vientos en Mib mayor, Op. 71 (2026-12-13)
- **Obra 4037**: arreglo Robert Stark del Sexteto Op.71; partes combinadas Anton J. Benjamin #487097 (20 pp. → Fl/Ob/Cl Bb/Fg/Cor Eb). Título con `[arr. Stark] [sin Score]`.
- Carpeta [Drive](https://drive.google.com/open?id=1dxyc-GKkDO5nKuasejGMq_-gAfQuxsZa) (`VIENTOS\MADERAS\Beethoven, L. - Quinteto para vientos, Op. 71 [arr. Stark]`): **5 particellas**.
- Orgánico `1.1.1.1 - 1.0.0.0`. `duracion_segundos` 1022; YouTube NCPA quintet version `qO3qPKhCS3E`. Stark como `arreglador` (id 1907).
- Catálogo: `scripts/lib/imslpWorks/beethoven-op71-stark.mjs` → `supabase/seed_beethoven_op71_stark_sync.sql`.
- [x] Seed Oficial + archivada en `VIENTOS\MADERAS`

### Boccherini — Quinteto de cuerdas en Re mayor, G. 341 (2026-12-13)
- **Obra 4035**: partes impresas Janet et Cotelle ca.1820 (CH-Bm) #933893–#933898; **sin Score** en IMSLP (título con `[sin Score]`). No se cargaron manuscritos F-Pn #933888–#933892.
- Carpeta [Drive](https://drive.google.com/open?id=1tvX0R3rmnu1g-xfOtpLgmLC7DII6wdga) (`CUERDAS\Boccherini, L. - Quinteto de cuerdas en Re mayor, G. 341`): **6 particellas** (Vn1/2, Va, Vc1/2, Viola 2 = alt. editorial a Vc1).
- Orgánico `Str`. `obras.titulo` con 2 movimientos IMSLP; `duracion_segundos` 706 (La Ritirata/Obregón 11:46); YouTube Festival Des Migjorn Gran (`7QKx1Pv7-Ew`); `link_imslp` ficha wiki. Op. 40 Nro. 2 en observaciones.
- Catálogo: `scripts/lib/imslpWorks/boccherini-g341.mjs` → `supabase/seed_boccherini_g341_sync.sql`.
- [x] PDFs canónicos, seed ejecutado (Oficial) y carpeta movida a `CUERDAS`

### Schoenberg — Notturno para Cuerdas y Arpa (2026-12-10)
- Solicitud **obra 3941** (importada por URL de Google con parámetros `&ved=…`, que quedaron en título/`imslp_page_title`) completada: score + partes tipografiadas Luca Albanese (CC BY-NC-SA 4.0, 2019) #593958–#593965. Estas fichas se sirven desde el espejo `imslp.eu` (en `imslp.org` dan 404): el fetch genérico (`imslp-work.mjs fetch`) prueba `imslp.eu` primero.
- Carpeta [Drive](https://drive.google.com/open?id=1Nl8t_7_oXlUp540rWYlzOZqTGKk0EldM) (`CUERDAS\Schoenberg, A. - Notturno`): **8 particellas** (SCORE + Violín Solo + Arpa + Vn1/2, Va, Vc, Cb), una hoja por parte, sin portada. Sin nº de catálogo en el nombre.
- Orgánico `Vn - Hp - Str` (violín solista). `obras.titulo` solo línea 1 (obra de un movimiento, Adagio); `duracion_segundos` 240 (IMSLP 4 min); YouTube Oslo Philharmonic (`AOMrINN56sw`, 3:40); `link_imslp` ficha wiki. Compositor vinculado (id 787, `obras_compositores` faltaba). `imslp_catalog` 11243: título/URL saneados e `id_obra_ofrn = 3941`.
- Fix: `parseImslpWikiPageTitleFromUrl` ahora decodifica doble y recorta parámetros de tracking (`&ved`, `&opi`, `&cd`, `&psig`, `&ust`, …).
- [x] PDFs canónicos, seed ejecutado (Oficial) y carpeta movida a `CUERDAS` (cuerdas + arpa, sin vientos ni percusión)

### Beethoven — Sinfonía Nro. 1 en Do mayor, Op. 21 (2026-12-11)
- Solicitud **obra 4033** (catálogo IMSLP) completada: score #862762 + partes #862763–#862774 (Feduol, PD-EU; bajadas del espejo `imslp.eu`).
- Carpeta [Drive](https://drive.google.com/open?id=1SPEmwmclqVO38yUEJ53Itk0bHkhyXAZR) (`ORQUESTA\Beethoven, Ludwig van\Beethoven, L. - Sinfonía Nro 1, Op. 21`): **19 particellas** (SCORE + Fl 1y2, Ob 1y2, Cl C 1y2, Fg 1y2, Corno C 1y2, Tpt C 1y2, Timbal, Vn1/2, Va, Vc, Cb). Cada PDF trae las dos sillas en una hoja (`1y2`); las partes ya arrancan en música (sin portada).
- Orgánico `2.2.2.2 - 2.2.0.0 - Timp - Str`. Clarinetes, cornos y trompetas en Do.
- `obras.titulo` con 4 movimientos (IMSLP, en italiano), `duracion_segundos` 1500 (25′ Average Duration), YouTube Karajan/Berliner Philharmoniker 1984 (`kJ8dNEnrZUw`), `link_imslp` ficha wiki. `imslp_catalog.id_obra_ofrn = 4033`. Se corrigió además el `&amp;ndash;` literal que traía el título de la solicitud.
- Catálogo: `scripts/lib/imslpWorks/beethoven-sym1-op21.mjs` (CLI `imslp-work.mjs`) → `supabase/seed_beethoven_sym1_op21_sync.sql`.
- [x] PDFs canónicos, seed ejecutado (Oficial) y carpeta movida a `ORQUESTA\Beethoven, Ludwig van` (mismo id Drive)

### Farrenc — Sinfonía Nro. 2 en Re mayor, Op. 35 (2026-12-10)
- Solicitud **obra 3940** (catálogo IMSLP) completada: score + partes tipografiadas Renioult (CC0, 2025) #986966, #986980–#986991.
- Carpeta [Drive](https://drive.google.com/open?id=1INhkcHeviuNkToErUKma6JSanxsFi-l0) (`ORQUESTA\Farrenc, Louise\Farrenc, L. - Sinfonía Nro 2, Op. 35`): **19 particellas** (SCORE + Fl 1y2, Ob 1y2, Cl A 1y2, Fg 1y2, Corno D 1y2, Tpt D 1y2, Timbal, Vn1/2, Va, Vc, Cb). Cada PDF viene con las dos sillas en una hoja (`1y2`).
- Orgánico `2.2.2.2 - 2.2.0.0 - Timp - Str`. Clarinetes en La; cornos y trompetas en Re.
- `obras.titulo` con 4 movimientos (IMSLP), `duracion_segundos` 2075 (Insula/Equilbey, IDAGIO 34:35; IMSLP sin Average Duration), YouTube Insula orchestra / Equilbey (`d6j0rBMSWaQ`), `link_imslp` ficha wiki. `imslp_catalog.id_obra_ofrn = 3940`.
- Catálogo: `scripts/lib/imslpWorks/farrenc-sym2-op35.mjs` (CLI `imslp-work.mjs`) → `supabase/seed_farrenc_sym2_op35_sync.sql`.
- [x] PDFs canónicos, seed ejecutado (Oficial) y carpeta movida a `ORQUESTA\Farrenc, Louise` (mismo id Drive)

### Elgar — Concierto para Violoncello en mi menor, Op. 85 (2026-12-09)
- Solicitud **obra 3939** (catálogo IMSLP) completada: score Novello/Eulenburg #22192 + solo Novello #31083 + OPP Kalmus (#45002–#45012, timp #19804, Vc tutti #27944).
- Carpeta [Drive](https://drive.google.com/open?id=1xrF7HJ1zraa0Jne8uCNMrds5u2Mm7elv) (`ORQUESTA\Elgar, E. - Concierto Violoncello, Op. 85`): **26 particellas** (SCORE + Violoncello Solo + Fl1/2, Ob1/2, Cl A 1/2, Fg1/2, Corno F 1–4, Tpt C 1/2, Tb1–3, Tuba, Timp, Vn1/2, Va, Vc, Cb).
- Orgánico `Vc - 2(Picc).2.2.2 - 4.2.3.1 - Timp - Str`. Fl 2 dobla piccolo (`nota_organico = Picc`). Clarinetes en La; trompas en Fa; trompetas en Do.
- `obras.titulo` con 4 movimientos (IMSLP), `duracion_segundos` 1680 (28′ Average Duration), YouTube du Pré/LSO/Barbirolli (`XwMON0FsAaA`). `imslp_catalog.id_obra_ofrn = 3939`.

| Script | Rol |
|--------|-----|
| `scripts/fetch-elgar-cello-op85-imslp.py` | Descarga IMSLP CDN |
| `scripts/lib/elgarCelloOp85Catalog.mjs` | Splits/wholes + metadata |
| `scripts/process-elgar-cello-op85-local.mjs` | Split + rename local |
| `scripts/generate-elgar-cello-op85-sync.mjs` | Genera `supabase/seed_elgar_cello_op85_sync.sql` |

- [x] PDFs canónicos en Drive y seed ejecutado (obra 3939, estado Oficial)
- [x] Carpeta movida a `ORQUESTA\Elgar, E. - Concierto Violoncello, Op. 85` (mismo id Drive)

### Dvořák — Suite Checa / Czech Suite en Re mayor, Op. 39 (2026-12-09)
- Solicitud **obra 3938** (catálogo IMSLP) completada: Schlesinger first edition (Luck's 05437 partes #407944–#407962 + score Sibley #219276).
- Carpeta [Drive](https://drive.google.com/open?id=1wwIArZSCYwWEpTdUCVnWFjliQjupPFDp) (`ORQUESTA\Dvorak, A. - Czech Suite, Op. 39`): **20 particellas** (SCORE sin portada/blank + Fl1/2, Ob1/2, Ob EH, Cl Bb 1/2, Fg1/2, Corno D 1/2, Tpt D 1/2, Timp, Vn1/2, Va, Vc, Cb).
- Orgánico `2.3(EH).2.2 - 2.2.0.0 - Timp - Str`. Clarinetes Bb/A en la misma hoja; trompas crooks D/F; trompetas en Re. EH solo en Romance (`nota_organico = EH`).
- `obras.titulo` con 5 movimientos (IMSLP), `duracion_segundos` 1380 (23′ Average Duration), YouTube completa con partitura (`PrfoPv-FHgY`). `imslp_catalog.id_obra_ofrn = 3938`.

| Script | Rol |
|--------|-----|
| `scripts/fetch-dvorak-czech-suite-imslp.py` | Descarga IMSLP CDN |
| `scripts/lib/dvorakCzechSuiteCatalog.mjs` | Crops/wholes + metadata |
| `scripts/process-dvorak-czech-suite-local.mjs` | Crop score + rename local |
| `scripts/generate-dvorak-czech-suite-sync.mjs` | Genera `supabase/seed_dvorak_czech_suite_sync.sql` |

- [x] PDFs canónicos en Drive y seed ejecutado (obra 3938, estado Oficial)
- [x] Carpeta movida a `ORQUESTA\Dvorak, A. - Czech Suite, Op. 39` (mismo id Drive)
- [x] YouTube agregado a posteriori (regla viva: siempre link fiable al cerrar)

### Dvořák — Sinfonía Nro. 6 en Re mayor, Op. 60 (2026-12-03)
- Solicitud **obra 3931** completada desde IMSLP (Simrock score #26977 + Orchestra Parts Project).
- Carpeta [Drive](https://drive.google.com/open?id=1LobFyDEB-w_uPAQsHF0fFqdMy2L25QV-) (`Para acomodar\Dvorak, A. - Sinfonia Nro 6, Op. 60`): **25 particellas** (SCORE sin portada + Fl1/2, Ob1/2, Cl A 1/2, Fg1/2, Corno D 1/2, Corno E 3/4, Tpt D 1/2, Tb1–3, Tuba, Timp, Vn1/2, Va, Vc, Cb).
- Orgánico `2.2.2.2 - 4.2.3.1 - Timp - Str`. Fl 1 dobla piccolo (sin PDF aparte). Vc+Cb comparten hoja grabada (misma página → dos PDFs).
- `obras.titulo` con 4 movimientos (IMSLP), `duracion_segundos` 2580 (43′ Average Duration), YouTube Bělohlávek/Czech Philharmonic.

| Script | Rol |
|--------|-----|
| `scripts/fetch-dvorak-sym6-imslp.py` | Descarga IMSLP CDN |
| `scripts/lib/dvorakSym6Catalog.mjs` | Splits/crops/wholes + metadata |
| `scripts/process-dvorak-sym6-local.mjs` | Split/crop/rename local |
| `scripts/generate-dvorak-sym6-sync.mjs` | Genera `supabase/seed_dvorak_sym6_sync.sql` |

- [x] PDFs canónicos en Drive y seed ejecutado (obra 3931, estado Oficial)
- [x] Carpeta movida a `ORQUESTA\Dvorak, A. - Sinfonia Nro 6, Op. 60` (mismo id Drive)

### Dvořák — Serenata para Cuerdas en Mi mayor, Op. 22 (2026-11-02)
- Carpeta [Drive](https://drive.google.com/drive/folders/1Uv4vvVa0b0qMMWbgM8MjD2E0dxeML9Ve) (`CUERDAS\Dvorak, A. - Serenata para Cuerdas en Mi Mayor Op. 22`): 6 PDFs ya canónicos → **6 particellas** (SCORE, Violín 1, Violín 2, Viola, Violoncello, Contrabajo). `PORTADA.png` ignorada.
- Único renombrado: `Violín II …` → `Violín 2 …`.
- Obra BD **id 3787** (insert nueva), compositor id 95 (`Dvorak, Antonin`), `Str`, `workNumber` `Op. 22`, `obras.titulo` con 5 movimientos (IMSLP).

| Script | Rol |
|--------|-----|
| `scripts/lib/dvorakSerenataCuerdasCatalog.mjs` | Metadata obra + renombre |
| `scripts/generate-dvorak-serenata-cuerdas-sync.mjs` | Genera `supabase/seed_dvorak_serenata_cuerdas_sync.sql` |

- [x] Seed ejecutado en Supabase (obra 3787, 6 particellas)
- [ ] Deuda: obra 2727 (`Cuarteto de Cuerdas en Re Mayor, No 1 op 11`) tiene `link_drive` apuntando a esta misma carpeta; revisar.

### Folklore en CUERDAS — Abuelita Lorenza, Pastorcita, La Nochera, Tucumana (2026-11-06)
- Zip `partiturasparasubiralarchivo.zip`: partes ya separadas (sin split). Destino `Archivo General OFRN\CUERDAS`, no Para acomodar.
- **Abuelita Lorenza (Chacarera doble)** obra **3880**. Carpeta [Drive](https://drive.google.com/drive/folders/1iM1VQ12BYF7jDL0UOCEEjgmhbYA_PdMw) `González, E. - Abuelita Lorenza`. Cuarteto `Str` (Vln 1, Vln 2, Vla, Vc). Compositor Edmundo Nicolás "Pimpe" González (Catamarca); arreglador `Chazarreta, L.` (698). Los PDF dicen `González, E`.
- **Pastorcita de Antinaco (Carnavalito)** obra **3881**. Carpeta [Drive](https://drive.google.com/drive/folders/1DcHNjLY4mXj0KK5POzudyjHq3GfYn4DB) `Chazarreta, L. - Pastorcita de Antinaco`. Mismo cuarteto y mismos créditos.
- **La Nochera (Zamba)** obra **3882**. Carpeta [Drive](https://drive.google.com/drive/folders/1o0nHzCxnkZY8N2gPdh2bh75KOkPQV7nJ) `Cabezas, E. - La Nochera`. Compositor nuevo Cabezas, Ernesto; arreglador `D´Antona, Esteban` (75). Poesía de Jaime Dávalos queda en observaciones (no hay rol letrista).
- **Si Llega A Ser Tucumana** obra **1432** (ya existía): arreglo de vibráfono, marimba y bajo eléctrico. Carpeta [Drive](https://drive.google.com/drive/folders/1jccTRWVayHLcq2-mQ4kUij3dlcpyiJfg) `Leguizamón-Lema - Si llega a ser tucumana`. Particellas: Bajo, Marimba 1, Marimba 2, Vibráfono, SCORE. El id `1YHbkF0eajhuEZI2QaIpWtuMwDQyTlfzV` ya no lista archivos.
- **Si Llega A Ser Tucumana [cuerdas]** obra **3883**. Carpeta [Drive](https://drive.google.com/drive/folders/1u6R_pl_ptssE1fQkXlZl-DGSCjsZ8-of) `Leguizamón-Lema - Si Llega A Ser Tucumana [cuerdas]`. `Str` (Vln 1, Vln 2, Vla, Vc, Cb + SCORE). Compositor Gustavo "Cuchi" Leguizamón (196); arreglador Lema (198). Las particellas de cuerdas salieron de la 1432.

| Script | Rol |
|--------|-----|
| `scripts/lib/cuerdasFolkloreLoteCatalog.mjs` | Metadata, carpetas y partes de Tucumana |
| `scripts/process-cuerdas-folklore-lote-local.mjs` | Copia el zip a CUERDAS con nombre canónico |
| `scripts/generate-cuerdas-folklore-lote-sync.mjs` | Genera `supabase/seed_cuerdas_folklore_lote_sync.sql` |

- [x] PDFs en CUERDAS y seed ejecutado en Supabase (3880, 3881, 3882)
- [x] Tucumana cuerdas separada de la 1432 (2026-11-06): carpeta `[cuerdas]` y obra propia; la 1432 queda con vibráfono, marimba y bajo
- [x] El archivo no muestra «Tradicional, null»: `composerPersonLabel` omite el nombre cuando está vacío (`RepertoireView`, `WorkForm`).
- [x] Abuelita Lorenza: compositor corregido a Edmundo Nicolás "Pimpe" González (2026-11-06). Pastorcita sigue como Tradicional.
- [x] Gira **137** *Recorriendo Nuestras Raíces (sexta edición)*, bloque **Repertorio** (`programas_repertorios` **111**): 3880–3883 al final, después de Nostalgias (orden 10). Órdenes 11–14. Seed `supabase/seed_gira_137_cuerdas_folklore.sql`.
- [x] (2026-12-24) Unificadas **Nostalgias**: se conservó **3705** (`Nostalgias [CPAT]`, Oficial, arr. Lema, Drive + 7 particellas + audio). La solicitud **3706** (sin materiales; compositor erróneo Hugo del Carril) se absorbió: `repertorio_obras` **713** de la gira 137 pasó a `id_obra` 3705 y se eliminó 3706. Distinta de **3751** (`Nostalgias, arr. San Carlos`).

### Silva — Marcha de San Lorenzo [cuerdas] (2026-06-22)
- Carpeta [Para acomodar](https://drive.google.com/drive/folders/1jBCHMNcerv3K9aoq17q9V_ekoCxhFAry): 1 PDF combinado → **5 particellas** (SCORE + 4 cuerdas).
- Obra BD **id 3537** (insert nueva; distinta de **2276** versión vientos): `Str`.
- Arr. Silva/Benielli para orquesta de cuerdas; split por páginas (portada/letra excluidas).

| Script | Rol |
|--------|-----|
| `scripts/lib/sanLorenzoCuerdasCatalog.mjs` | Manifiesto split + metadata obra 3537 |
| `scripts/process-san-lorenzo-cuerdas-local.mjs` | Split/rename en sync local |
| `scripts/generate-san-lorenzo-cuerdas-sync.mjs` | Genera `supabase/seed_san_lorenzo_cuerdas_sync.sql` |

- [x] PDFs procesados y sincronizados a Drive
- [x] Seed ejecutado en Supabase (obra 3537, 5 particellas)

### Massenet — Méditation de Thaïs (2026-08-03)
- Carpeta [Para acomodar](https://drive.google.com/open?id=11dToRcA16WjUXoyGZBOOXRsIkhdh6kSC): **19 PDFs** ya canónicos → **21 particellas** (Cornos `1y2` / `3y4` expandidos).
- Obra BD **id 3559** (insert nueva, Jules Massenet): `Vn - 2.2.2.2 - 4.0.0.0 - Hp - Str + Coro`.
- Sin split/crop: nombres `Instrumento - Título - Massenet, J.pdf`; `link_drive` directo a la carpeta original.
- Incluye Violín SOLO (`es_solista`), Coro SATB, SCORE, Arpa, cuerdas y vientos dobles.

| Script | Rol |
|--------|-----|
| `scripts/lib/massenetMeditationCatalog.mjs` | Metadata + Drive folder id (obra 3559) |
| `scripts/generate-massenet-meditation-sync.mjs` | Genera `supabase/seed_massenet_meditation_sync.sql` |

- [x] Matcher: 19/19 PDFs → 21 particellas
- [x] Seed ejecutado en Supabase (obra 3559, 21 particellas)

---

## 9. Gestión de particellas en WorkForm

### Seed LEMA — Acomodar (2026-06-15)

### Política
- Carpeta Drive: [LEMA — Acomodar](https://drive.google.com/drive/folders/10JQJW7YX7UNmWciqgJ-EiqaldM_e0Tvi); sync local `H:\Mi unidad\Archivo - para organizar\LEMA - Acomodar`.
- **`link_drive`** apunta a la carpeta original en LEMA; **no** se copia al Archivo.
- Solo se renombran **carpetas** al formato `Compositor-Lema - Título` (o `Lema, G. - …` / `Capó-Lema - …`); **PDFs sin tocar**.

### Scripts
| Script | Rol |
|--------|-----|
| `scripts/lib/lemaCatalog.mjs` | Catálogo 17 obras (14 renombradas + 3 ya canónicas) |
| `scripts/process-lema-local.mjs` | Renombra carpetas en sync local |
| `scripts/generate-lema-sync.mjs` | Genera `supabase/seed_lema_sync.sql` (updates + inserts + particellas) |

### Completado
- [x] 14 carpetas renombradas localmente (Drive sync)
- [x] 6 updates (`1356`, `1357`, `1627`, `1432`, `1368`, `1578`) + 11 inserts nuevas
- [x] Particellas e instrumentación desde Drive (matcher existente, sin renombrar PDFs)
- [ ] Carpeta `REVISAR` — pendiente de catálogo

---

### Completado (2026-08-11) — Menús desplegables visibles al fondo del viewport
- [x] **Problema:** en Archivo (`RepertoireView`) los menús custom (`absolute top-full`) se recortaban por `overflow-hidden`/`overflow-auto` de la página, o se abrían siempre hacia abajo y las últimas opciones quedaban fuera del viewport (⋮ de fila, filtros móviles, tags, Columnas, selección móvil).
- [x] **Patrón:** helper `src/utils/fixedMenuPosition.js` — si no hay espacio abajo, el menú abre hacia arriba; `maxHeight` + `overflow-y:auto`; portal a `document.body` con `z-[100]` y `data-fixed-menu`.
- [x] **Aplicado en:** `WorkRowActionMenu`, `ColumnManager`, panel de filtros móviles, `TagMultiSelect`, menús de `RepertoireSelectionBar` (selección móvil + «Ordenar por»), filtro Orgánico desktop (`anchorRef` → portal/flip ya existente en `InstrumentationFilterModal`), autocompletado de instrumento y sugerencias de título en `WorkForm`.

### Completado (2026-07-03)
- [x] **Menú de acciones (⋮) en RepertoireView:** botones de fila (desktop y móvil) unificados en `WorkRowActionMenu` con Asignar, Historial, Abrir Drive / Copiar link Drive (si aplica), Copiar enlace al archivo, Nuevo arreglo, Editar y Eliminar.
- [x] **WorkForm — Nuevo arreglo en borrador:** `loadArrangementDraftFromSource` precarga datos de la obra origen sin persistir; la referencia en `arreglos_referencias` se crea al guardar (`Crear solicitud` / `Guardar y Cerrar`). Aplica desde el menú del archivo, el botón «Nuevo Arreglo» del formulario y las sugerencias de duplicados.
- [x] **Tabla de archivo:** encabezados centrados y bordes visibles en grilla desktop (`slate-300` con opacidad) para separar filas/celdas sin recargar la lectura.
- [x] **Orden por obra:** el sorter y el filtro de título usan `titulo_plain` (texto visible sin rich text, entidades HTML comunes ni comillas tipográficas) en vez de `titulo` crudo.

---

### Completado (2026-07-23) — Filtro «Ya programado»
- [x] **Toggle «Ya programado»** en toolbar desktop y filtros móviles (chip removible + Limpiar Filtros). Muestra obras con al menos un `programas` **Vigente** **o** filas en `obras_repertorios_legacy`.
- [x] **Columna condicional:** con el filtro activo, el slot `proxima_gira` muestra **Programas** (lista multilínea `dd/MM/yy - nomenclador. nombre_gira`, vigentes + legacy con sufijo `· Legacy`, ordenados por fecha). Sin filtro, se mantiene **Próxima Gira** (futura viva; si no hay, **Última** entre giras pasadas vivas y legacy). Ordenable por `primer_programa_fecha_desde`.
- [x] **Select ampliado:** `programas` + embed `obras_repertorios_legacy`; campos derivados `programas_vigentes` (lista ya-programado), `ya_programado`, `proxima_gira_es_legacy`.
- [x] **Orden por defecto:** `compositor_full` asc con desempate `titulo_plain` (también en `upsertWorkLocally`).
- [x] **Descargar programadas (solo con Ya programado activo):** botón etiquetado **Descargar programadas** (no «Descargar» suelto); `title`/aria aclaran que exporta el filtro «Ya programado». Modal `YaProgramadoExportModal` (portal `z-[100]`) con filtro por tipo de programa (`PROGRAM_TYPES`), período (todos / solo histórico / solo futuro), orden multicriterio (añadir columnas Asc/Desc), y export Excel/PDF. Columnas visibles del Archivo **sin Estado**; Programas filtrados por tipo y período. Utils: `prepareYaProgramadoExportWorks` + `repertoireYaProgramadoExport.js`.
- [x] **Ordenar selección:** barra y modal «Editar orden» permiten reordenar por Compositor / Obra / Giras programadas (`repertoireSelectionSort.js`).

---

### Completado (2026-06-13)
- [x] Barra «Instrumento / Cant.»: input de cantidad y botón `+` agrupados con `shrink-0` para evitar desborde horizontal junto al scroll del modal.
- [x] Eliminación individual y masiva de particella con `ConfirmDialog` (estilo destructivo), alineado con el design system del proyecto.
- [x] **Ingreso por orgánico de vientos** en `WorkForm.jsx` y `DriveMatcherModal.jsx`: campo con placeholder `2.2.3.2 - 4.3.1.2` que genera particellas (Fl–Tba) vía `parseOrganicoVientosInput` (`src/utils/particellaOrganicoInput.js`) y `OrganicoVientosAddField.jsx`. Entrada solo numérica (8 dígitos) con autoformato progresivo (`22324312` → `2.2.3.2 - 4.3.1.2`).
- [x] **Matcher Drive centralizado** en `src/utils/drivePartMatcher.js`: archivos combinados (`Corno 1y2`, `1 y 2`, `1&2`, `1-2`, `1/2`) expanden a varias particellas con el mismo link; sugerencias IconBulb + «Vincular sugerencias» para placeholders sin enlace en `DriveMatcherModal.jsx`; banner «Agregar faltantes» para crear las particellas detectadas en PDFs que aún no estén cubiertas por la obra. Ver `docs/drive-algo-deep-dive.md`.
- [x] **Clarinete Bajo (`07b`):** prefijos `Clarinete Bajo` / `bass clar` / `Cl.B` ya no caen en Clarinete (`07`). Corregidas particellas gira 12: obra 3198 (ClB) y 3199 (Corno 2 + link Drive).

### Completado (2026-09-01) — Un bel di vedremo (obra 3199)
- [x] Completadas particellas faltantes desde set completo local (`Downloads/unbeldi`) → carpeta ARIAS [Puccini, G. - Un bel di vedremo [aria]](https://drive.google.com/drive/folders/1-OtkHGIVh05e4rSFqUMD2jaVPSjW_5mY).
- [x] Nuevas en Drive + BD: Clarinete 1, Clarinete Bajo (`07b`), Fagot 1/2 (PDF `1y2`), Trompeta 1, Trombón 1/2 (PDF `1y2`), Trombón Bajo. Corno 2 renombrado a canónico.
- [x] Seed: `supabase/seed_unbeldi_missing_parts.sql`. Instrumentación: `2.3.3.2 - 4.2.4.0 - Perc.x2 - Hp - Str` (29 particellas).
- Nota: en Downloads queda `Claron.pdf` (Clarín) sin incorporar; no hay instrumento Clarín en catálogo y el set numerado butterfly ya cubre Tp 1–2.

### Completado (2026-09-02) — Un bel di vedremo [recorte Eguiarte]
- [x] Nueva obra en archivo (variante de 3199): título BD `Un bel di vedremo. <i>'Madama Butterfly'</i> [recorte Eguiarte]`.
- [x] Carpeta ARIAS [Puccini, G. - Un bel di vedremo [recorte Eguiarte]](https://drive.google.com/open?id=1NGTb2jX5gGZ09qzikVJsD39Pln4q_qFy): 31 PDFs renombrados canónicamente (mapa explícito; el PDF «Fagot I» era Fagot II; eliminado `.lnk` roto).
- [x] Scripts: `unbeldiEguiarteCatalog.mjs`, `process-unbeldi-eguiarte-local.mjs`, `generate-unbeldi-eguiarte-sync.mjs` → `supabase/seed_unbeldi_eguiarte_sync.sql` (aplicado).
- [x] Obra **3625**. Instrumentación: `3.3.3.1 - 4.3.4.0 - Perc.x2 - Hp - Str` (30 particellas; SCORE+SCORE 2 fusionados en un slot; **falta Fagot 1**).

---

### Completado (2026-08-10) — DriveMatcherModal móvil
- [x] **Z-index:** overlay del portal a `z-[9999]` (alineado con `LinksManagerModal` y por encima del sidebar móvil de `App.jsx` en `z-[100]`). Confirmaciones destructivas del matcher en `z-[10050]`.
- [x] **Layout móvil:** sheet a pantalla completa (`100dvh`, sin padding del overlay); en `md+` se mantiene el modal centrado `90vh`.
- [x] **Pestañas Particellas / Drive** bajo `md` (dos columnas solo en desktop). CTA «Asignar» al seleccionar archivos en Drive; banner de instrucción en Particellas.
- [x] **Touch:** acciones editar/eliminar visibles sin hover; botón Cerrar a ancho completo en móvil; safe-area inferior.

---

## 10. Mis Partes — descarga ZIP

### Objetivo
Permitir que el músico descargue de una vez todas sus partes disponibles desde la vista `Mis Partes`.

### Implementación
- **Componente:** `src/views/Giras/MyPartsViewer.jsx`.
- Botón **«Descargar todo»** en el header junto a «Tu Asignación».
- La descarga usa `manage-drive` (`action: get_temp_token`) para obtener acceso temporal a Drive y luego baja cada `url_archivo` de las particellas asignadas.
- El ZIP se arma en el cliente con `pizzip` en una estructura plana, sin carpetas internas.
- Cada PDF usa el nombre real del archivo origen de Drive antecedido por orden correlativo (`01 - NombreOriginal.pdf`, `02 - NombreOriginal.pdf`, etc.).
- Si una parte tiene múltiples enlaces/versiones, el ZIP incluye todas las versiones disponibles.
- Si algún archivo falla pero otros descargan correctamente, el ZIP se genera igual e incluye `errores_descarga.txt` con el detalle de omitidos.

### Completado
- [x] Botón visible en Mis Partes.
- [x] Descarga autenticada de archivos Drive.
- [x] ZIP comprimido con todas las partes disponibles.
- [x] Progreso y aviso de errores parciales.
- [x] **ZIP en pestaña oculta (2026-09-25):** el loop de **Descargar todo** cede con `yieldExportLoop` (Worker, mismo helper que viáticos). No usa pdf-lib; solo fetch + PizZip.

### Completado (2026-09-25) — Descargar Particellas: pestaña oculta + PDF consolidado
- **No** tenía el fix de viáticos: `docMerger.mergeSequential` cargaba/guardaba con `waitForTick`/`ParseSpeeds.Slow`.
- [x] Load/save background-safe + `yieldExportLoop` en merge, modal Por obra, Por músico y portada.
- [x] Por obra: selector **1 PDF por obra** (default) / **1 PDF consolidado** (marcador por obra → particellas). No toca overrides individuales ni seating.
- Spec viva: `docs/particella-download-manager.md`.

### Completado (2026-08-12) — Agrupación por bloque de repertorio
- [x] **MyPartsViewer:** divisor por bloque (`programas_repertorios`) con nombre y enlace **Carpeta Gral.** del bloque (`google_drive_folder_id`).
- [x] Obras sin parte asignada (`NO_ASSIGNED`) se muestran atenuadas (móvil y escritorio).
- [x] **ProgramSeating:** pestañas por bloque de repertorio; la grilla (móvil y escritorio) filtra columnas al bloque activo. Exportaciones PDF/Excel siguen usando el programa completo.

### Completado (2026-08-13) — Chrome de pestañas en ProgramSeating
- [x] Pestañas tipo carpeta (mismo truco que `ParticellaDownloadModal`): barra `bg-slate-100` con `border-b border-slate-300` a ancho completo; activa blanca con `border-x/t`, `border-b-white` y `-mb-px` (queda unida a la línea); inactivas con fondo semitransparente, padding y hover (no texto suelto).
- [x] Etiqueta **Bloques** compacta; badges de cantidad con más contraste (activa indigo relleno, inactiva slate).
- [x] a11y: `role="tablist"` / `role="tab"` / `aria-selected` / `tabIndex` roving; flechas ←/→, Home y End; panel `role="tabpanel"` ligado al tab activo.
- [x] Scroll horizontal si hay muchos bloques (p. ej. gira 12 con King Crimson).
- [x] Sin cambios de lógica de seating (`activeBlockId`, filtro de columnas, roster / ausencia / exportaciones).

### Completado (2026-08-13) — Grupos de convocatoria en bloques de repertorio
- [x] Tabla `programas_repertorios_grupos` (migración `20260813140000_programas_repertorios_grupos.sql`, applied linked). Vacío = todos; ≥1 grupo = solo esos miembros.
- [x] **Staff** (`RepertoireManager`): multi-select de grupos en el header del bloque, **oculto** si la gira no tiene grupos. Placeholder “Todos…”.
- [x] **Músicos**: chips de grupo en el bloque (repertorio + Mis Partes). Mis Partes omite bloques de grupos a los que no pertenece.
- [x] **Seating**: con grupo en el bloque activo, el roster visible (vientos + atriles + **panel de cuerdas**) se recorta a miembros del grupo, encima de `useGiraRoster` / ausencia / confirmado. Sin grupo = todos. PDF/Excel y descarga de particellas siguen el programa completo. Chips en las pestañas de bloque (chrome tipo carpeta intacto).
- [x] **Configs de cuerdas**: oferta «Config para este bloque» (duplica + asocia **1:1** al bloque activo) cuando la disposición es compartida. Sin chips multi-asociación.
- [x] No se inventa otro sistema de grupos: reutiliza `giras_grupos` / `giraGruposService` / chips de agenda.

### Completado (2026-08-13) — Chip de grupo compacto en pestañas inactivas de Seating
- [x] Pestaña **activa**: chip con nombre completo (mismo `GiraGrupoChips` que repertorio / Mis Partes / agenda).
- [x] Pestaña **inactiva**: `compact` → iniciales de palabras significativas (`King Crimson (OFRN)` → **KCO**, `Gala Lírica` → **GL**, `Bahiano` → **B**); color del grupo intacto; `title` / tooltip con el nombre completo.
- [x] Helper `grupoNombreInitials` en `GiraGrupoChips.jsx`. Sin cambio de filtro de seating ni de asignación de grupos.

### Completado (2026-08-15) — Stick-it de observaciones en Mis Partes
- [x] `MyPartsViewer` lee `repertorio_obras.notas_especificas` (las mismas observaciones tipo post-it de `ProgramRepertoire` / `NotasProgramaStickyCell`).
- [x] Escritorio: columna **Observaciones** con el mismo panel amarillo (sombra, rotación leve, ícono alerta).
- [x] Móvil: el stick-it aparece bajo compositor en la tarjeta compacta.
- [x] Solo lectura; vacío se muestra como raya en escritorio y se omite en móvil. No cambia asignación, ZIP ni filtros de grupo.

---

### Completado (2026-08-10) — Para acomodar: Charbonnier *Voces latinoamericanas*
- [x] Obra **3201** (`Voces latinoamericanas…`, gira 12): carpeta Drive [1O1SbcEF6V0g9F4hxdwC-Lsns9IcFJjL3](https://drive.google.com/open?id=1O1SbcEF6V0g9F4hxdwC-Lsns9IcFJjL3) renombrada a `Charbonnier, M. - Voces latinoamericanas`.
- [x] Split de PDF de partes (39 p.) + crop de score (18 p. música) → **17** PDFs canónicos.
- [x] Scripts: `scripts/lib/charbonnierVocesCatalog.mjs`, `process-charbonnier-voces-local.mjs`, `generate-charbonnier-voces-sync.mjs`.
- [x] Seed `supabase/seed_charbonnier_voces_sync.sql` aplicado en linked: particellas + `instrumentacion = S. - 2.2.2.2 - 2.0.0.0 - Str`, Soprano como solista, SCORE → Director.
- [x] Fix: `Fagot 1` / `Corno F 1` en `pdfPartsRenaming.mjs`; suffix de índices en `split_and_rename_parts.py` solo al repetir instrumento.

### Completado (2026-08-11) — Para acomodar: Mozart *Dies Irae. Requiem, K. 626*
- Carpeta [Para acomodar](https://drive.google.com/drive/folders/1tRERQ7Sb-QFYGmBcmu51T04ZSBOkpJLG): 17 PDFs del Réquiem completo (Robbins Landon / Breitkopf) → recorte **III. Sequenz / 1. Dies irae** (hasta Tuba mirum) + rename `Instrumento - Dies Irae. Requiem, K. 626 - Mozart, W.A.pdf` (**Requiem** sin tilde). `PORTADA.png` sin tocar.
- Obra BD **id 3563** (ya existía; compositor Mozart 235): se actualiza título (sin tilde), `link_drive` original, instrumentación y particellas. **No** `copiar_carpeta_a_archivo`.
- Instrumentación esperada: `0.0.2.2 - 0.2.3.0 - Timp - Key - Str + Coro` (Órgano no existe en `instrumentos`; el seed lo mapea a Piano/Key).
- Crops OCR (páginas originales → quedan): Clarinete 1y2 5–6 (2); Contrabajo 4–5 (2); Coro 15–21 (7, Klavier-Auszug Brissler); Fagot 1 3 (1); Fagot 2 3–4 (2); Perc Timbal 1 (1, compacto con Introitus/Kyrie); SCORE 27–41 (15); Trombón 1 3 (1); Trombón 2 2 (1); Trombón 3 2 (1); Trompeta 1/2 1 (1, compactos); Viola 3 (1); Vc 4–5 (2); Vn1 4–5 (2); Vn2 6–7 (2); Órgano 10–12 (3, Tuba a mitad de p.12).
- Matcher: `Clarinete 1y2` se conserva (no colapsar a `Clarinete Bb`); `Trompeta 1` / `Trombón 1` no colapsan al genérico.

| Script | Rol |
|--------|-----|
| `scripts/lib/mozartDiesIraeCatalog.mjs` | Metadata obra 3563 + manifiesto de crops |
| `scripts/process-mozart-dies-irae-local.mjs` | Crop + rename carpeta/PDFs en sync local |
| `scripts/generate-mozart-dies-irae-sync.mjs` | Genera `supabase/seed_mozart_dies_irae_sync.sql` |

- [x] PDFs recortados y renombrados en sync local (17 + PORTADA.png); Drive File Stream ya lista los nombres nuevos
- [x] Seed SQL generado (`supabase/seed_mozart_dies_irae_sync.sql`, 18 particellas, `0.0.2.2 - 0.2.3.0 - Timp - Key - Str + Coro`)
- [ ] Seed **pendiente ejecutar en Supabase** (no corrido en esta sesión)

### En curso (2026-11-08) — Requiem K.626 (score #758680 + Philipp Maier)
- Drive: [1qjOq3vvKh247-8wJt8keS1pPfB2zo1y1](https://drive.google.com/drive/folders/1qjOq3vvKh247-8wJt8keS1pPfB2zo1y1) — local `ORQUESTA\Mozart, Wolfgang Amadeus\Mozart, W.A. - Requiem, K 626\Requiem, K. 626 (Philipp Maier)`.
- 13 PDFs renombrados: `Instrumento - Requiem, K. 626 [ed. Philipp Maier] - Mozart, W.A.pdf` (SCORE #758680 + Maier #47700–#47711).
- Script: `scripts/fetch-mozart-requiem-maier-imslp.py`.
- Pendiente: seed / obra BD si aplica (Maier no trae fagot/timbal/órgano/coro; el set padre Breitkopf sí).

---

### Completado (2026-08-12) — Show Invap → gira 157 (Jazz Band)
Fuente Drive: [Show Invap](https://drive.google.com/drive/folders/1JmXOBx9D9K0NNRiwdCIy4Jdk2SD5ZX45). Programa **157** / bloque repertorio **132**.

**Reutilizadas (solo a repertorio):** 3303 Almost Like…, 3317 Bernie's Tune, 3305 I Can't Get Started, 3308 If I Should Lose You, 3304 Summertime, 3306 Time After Time (todas Lema arreglador / `[bronces 2120 perc key]` salvo Bernie's).

**Altas nuevas (copia a Para acomodar + particellas + duración MP3):**

| id | Título | Rol Lema | Carpeta Para acomodar | Dur. |
|----|--------|----------|----------------------|------|
| 3566 | Cantaloupe Island | arreglador | `Hancock-Lema - Cantaloupe Island` | 73s |
| 3567 | Lester Leaps In | arreglador | `Young-Lema - Lester Leaps In` | 71s |
| 3568 | The Mexican Connection | arreglador | `Joel-Lema - The Mexican Connection` | 220s |
| 3569 | El Vuelo del Wachinango | **compositor** (sin arreglador) | `Lema, G. - El Vuelo del Wachinango` | — (sin MP3) |

- Script: `scripts/process-invap-show.mjs` (+ seeds `supabase/seed_invap_show_new.sql`, `seed_invap_gira157.sql`).
- Matcher: Órgano→Piano (id 15); tipografía `Tombón`→Trombón; strip `Copia de`; batería→Percusión.
- [x] 10 obras en `repertorio_obras` id_repertorio=132.

### Completado (2026-08-13) — LCG Dropbox vs BD + Fripp *Larks' Tongues in Aspic*

Dropbox compartido [ARREGLOS ORQUESTALES OK](https://www.dropbox.com/scl/fo/lw38wzzcpdtb2vn6g9zwr/AFwwL6pW2Y7IIfbQ1SPgvxI?rlkey=g38vwzfcpvhh0yb1besvnkfxg): 12 carpetas. Las 11 obras BD con `[The LCG]` coinciden; **Larks** estaba solo en Dropbox.

| id | Título BD | Compositor | Arr. | Dropbox |
|----|-----------|------------|------|---------|
| 1109 | 21st Century Schizoid Man [The LCG] | Fripp | Cucchiarelli&Guevara | 21st Century Schizoid Man |
| 1110 | Red [The LCG] | Fripp | Cucchiarelli&Guevara | Red |
| 1111 | Asturias [The LCG] | Lams | Cucchiarelli&Guevara | Asturias |
| 1112 | Dangerous curves [The LCG] | Fripp | Cucchiarelli&Guevara | Dangerous curves |
| 1114 | All or nothing, Part II [The LCG] | Fripp | Cucchiarelli&Guevara | All or Nothing |
| 1115 | Vroom [The LCG] | Fripp | Cucchiarelli&Guevara | VROOOM |
| 1120 | Eye of the Needle [The LCG] | Fripp | Cucchiarelli&Guevara | Eye of the needle |
| 1298 | Black Light [The LCG] | Fripp | Keeling | Black Light |
| 1300 | Pie Jesu [The LCG] | Fripp | Keeling | Pie Jesu |
| 2856 | Driving Force [The LCG] | Fripp | — | Driving Force |
| 2857 | Midnight Blue [The LCG] | Fripp | — | Midnight Blue |
| **3571** | Larks' Tongues in Aspic [The LCG] | Fripp | Cucchiarelli&Guevara | **Larks** |

- Fuente local: `c:\Users\marti\Downloads\LARKS scores` (31 PDFs, arr. CC = Cucchiarelli-Guevara, encabezado «Larks / Robert Fripp»).
- Carpeta [Para acomodar](https://drive.google.com/open?id=1DKNjjnw51jgx9TcWWskunnBlucqwqQqP): `Fripp, R. - Larks' Tongues in Aspic [The LCG]`. PDFs canónicos `Instrumento - Título - Fripp, R.pdf` (cornos `1y2` / `3y4`; sin `S/N`).
- `link_drive` apunta a esa carpeta (no copia al Archivo). Instrumentación seed: `2.2.3.2 - 4.2.3.1 - Timp.+2 - Str + Guitarra x5` (**33** particellas; SCORE → Director).

| Script | Rol |
|--------|-----|
| `scripts/lib/larksCatalog.mjs` | Metadata + mapa de renombrado (obra nueva) |
| `scripts/process-larks-local.mjs` | Copia Downloads → Para acomodar + rename |
| `scripts/generate-larks-sync.mjs` | Genera `supabase/seed_larks_sync.sql` |

- [x] PDFs copiados/renombrados en Para acomodar (31/31)
- [x] Seed SQL generado (`supabase/seed_larks_sync.sql`, 33 particellas + Drive URLs)
- [x] Seed **aplicado en linked** (2026-08-13): obra **3571**, `link_drive` [1DKNjjnw51jgx9TcWWskunnBlucqwqQqP](https://drive.google.com/open?id=1DKNjjnw51jgx9TcWWskunnBlucqwqQqP)
- Matcher: Guitarra 1–5; Trompa en Fa `1&2`/`3&4` → `Corno F 1y2`/`3y4`; tam-tam/cymbals → Perc Percusión.

### Completado (2026-08-31) — Sync particellas King Crimson (11 obras)

Las 11 obras del bloque (excepto Larks **3571**, ya OK) tenían stubs sin `url_archivo` y sin SCORE. Se re-sincronizaron desde `link_drive` con el matcher:

| Script | Rol |
|--------|-----|
| `scripts/sync-king-crimson-particellas.mjs` | Dry-run / `--apply`: genera SQL + aplica linked + snapshot seating |
| `scripts/rematch-king-crimson-seating.mjs` | Rearma seating tras CASCADE (unicidad `id_programa,id_particella`) |
| `supabase/seed_king_crimson_particellas_sync.sql` | DELETE+INSERT particellas + UPDATE instrumentacion |

- Todas con URL + SCORE (id 50) salvo que Drive no tenga el PDF.
- Seating: rematch parcial donde hay menos atriles nuevos que stubs viejos (p. ej. una sola `Viola` vs Viola 1/2).
- Unmatched intencional: `Reducido - Partitura completa` (Dangerous curves).
- Pie Jesu: nombres Drive compactos (`Violín I1`…); Black Light: SCORE vertical fusionado en la misma fila SCORE (2 URLs).

### Completado (2026-08-31) — Numeración romana → arábiga (matcher)

`arabicizeRomanPartNumbers` en `src/utils/drivePartMatcher.js`: `I/II/III/IV` → `1/2/3/4`; combinados `I y III` / `II & IV` se expanden a Corno 1+3 / 2+4. Re-sync aplicado a Asturias, Dangerous curves, Eye of the Needle, Black Light, Pie Jesu, Midnight Blue.

### Completado (2026-08-13) — Bloque **King Crimson** en gira 12 (FIMBA)

Seed `supabase/seed_gira_12_king_crimson.sql` aplicado en linked. **No** inserta obras: solo crea/reutiliza el bloque y vincula ids existentes con `[The LCG]`.

- Programa **12** / bloque **137** `King Crimson` / `orden = 2` (al final: Gala Lírica 0 → Repertorio 1 → King Crimson 2).
- 12 obras en `repertorio_obras` (Larks **3571** última). Idempotente: reutiliza el bloque por nombre; no duplica `(id_repertorio, id_obra)`.

| orden | id | Título |
|------:|---:|--------|
| 1 | 1109 | 21st Century Schizoid Man [The LCG] |
| 2 | 1110 | Red [The LCG] |
| 3 | 1111 | Asturias [The LCG] |
| 4 | 1112 | Dangerous curves [The LCG] |
| 5 | 1114 | All or nothing, Part II [The LCG] |
| 6 | 1115 | Vroom [The LCG] |
| 7 | 1120 | Eye of the Needle [The LCG] |
| 8 | 1298 | Black Light [The LCG] |
| 9 | 1300 | Pie Jesu [The LCG] |
| 10 | 2856 | Driving Force [The LCG] |
| 11 | 2857 | Midnight Blue [The LCG] |
| 12 | 3571 | Larks' Tongues in Aspic [The LCG] |

---

### Completado (2026-08-13) — Ramírez / Zigarán *Suite Mujeres Argentinas*

Procesamiento en [Para acomodar](https://drive.google.com/drive/folders/12GOBbDTk0ScrqVy_0VT72a0e7x242GOO) (sin split/crop IMSLP; **no** `copiar_carpeta_a_archivo`). PDFs Sibelius 2022–2023: **Ariel Ramírez** compositor (+ Félix Luna, letra); **Duerme Negrito** = canción tradicional de cuna; arreglo de cuerdas **Juan Cruz Zigarán** (compositor id **756**, ya existía).

- Carpetas canónicas `Ramírez-Zigarán - Título. Suite Mujeres Argentinas` (las 9, incluido Duerme Negrito: arreglo Zigarán).
- PDFs `Instrumento - Título. Suite Mujeres Argentinas - Ramírez-Zigarán.pdf` (Violín 1/2, Viola, Violoncello, SCORE).
- Audio: `AUDIO - {título}.mp3` (prefijo obligatorio; matcher excluye `AUDIO`/`PORTADA`).
- `link_drive` = carpeta de **cada canción** (IDs Drive estables).
- Año **1969** (LP *Mujeres Argentinas*, fuente conocida) en las 8 de Ramírez; Duerme **sin año** (tradicional). Duraciones desde MP3 local (ffprobe).
- Seed **aplicado en linked** (2026-08-13). No se envió mail `encargo_arreglo`.
- Encargos: estado **`Para arreglar`**, `id_integrante_arreglador = 4340365` (Lema), `id_arreglador` + `obras_compositores` **Lema, Germán** (198), `fecha_esperada = 2026-09-16`. Referencias: obra origen + Drive de la canción. Brief de #3570 replicado (contrabajo; Alfonsina soprano→flauta en Sol). Patch `supabase/patch_mujeres_argentinas_lema_arreglador.sql`.
- Placeholders previos **no tocados**: #3570 (encargo suite) y #3572 (solicitud suite).

| Script | Rol |
|--------|-----|
| `scripts/lib/ramirezZigaranCatalog.mjs` | 9 canciones + Drive IDs + metadatos |
| `scripts/process-ramirez-zigaran-local.mjs` | Rename carpetas + PDFs in place |
| `scripts/generate-ramirez-zigaran-sync.mjs` | `supabase/seed_ramirez_zigaran_sync.sql` |

### Obras archivo (Oficial, 5 particellas c/u, orgánico `Str`)

| id | Título BD | Comp. | Arr. | Año | Dur. | Drive |
|---:|-----------|-------|------|----:|-----:|-------|
| **3573** | Alfonsina y el Mar. *Suite Mujeres Argentinas* | Ramírez 277 | Zigaran 756 | 1969 | 211s | [1e0Zrqwh…](https://drive.google.com/drive/folders/1e0ZrqwhwT2qlwkMlEcdQzvAOn_yBshDz) |
| **3575** | Dorotea, La Cautiva. *Suite…* | Ramírez | Zigaran | 1969 | 168s | [12lhZCnp…](https://drive.google.com/drive/folders/12lhZCnpICbqOqVv5kuGo5CJXNM_JDCR6) |
| **3577** | Duerme Negrito. *Suite…* | Tradicional 338 | Zigaran | — | 131s | [1qImL_dI…](https://drive.google.com/drive/folders/1qImL_dIXmbThziw-QWw8bJHSfVxz-atB) |
| **3579** | En Casa de Mariquita. *Suite…* | Ramírez | Zigaran | 1969 | 153s | [1XM6yuBO…](https://drive.google.com/drive/folders/1XM6yuBOXwIU_0eLIzKeGfBoekU2Lp8DF) |
| **3581** | Gringa Chaqueña. *Suite…* | Ramírez | Zigaran | 1969 | 231s | [1hnZY9gm…](https://drive.google.com/drive/folders/1hnZY9gmJw8Ri_63ibU3ItDbujpMzuDvh) |
| **3583** | Juana Azurduy. *Suite…* | Ramírez | Zigaran | 1969 | 164s | [1qvJzlTR…](https://drive.google.com/drive/folders/1qvJzlTRqTcHQmFZ_7CdLBqwG9epCIqHR) |
| **3585** | Las Cartas de Guadalupe. *Suite…* | Ramírez | Zigaran | 1969 | 164s | [1myGKg4M…](https://drive.google.com/drive/folders/1myGKg4Mj608LiDOxD5bHzO3OfeEZYc3c) |
| **3587** | Manuela, La Tucumana. *Suite…* | Ramírez | Zigaran | 1969 | 159s | [1Yap07db…](https://drive.google.com/drive/folders/1Yap07db3fPuFW32G_Kk439jRLJduHWep) |
| **3589** | Rosarito Vera, Maestra. *Suite…* | Ramírez | Zigaran | 1969 | 220s | [1WE4K1nJ…](https://drive.google.com/drive/folders/1WE4K1nJJzGKaTrfyEiMX_9zvkNNkKhre) |

### Encargos de arreglo (Para arreglar → Lema 4340365, 16/09/2026)

| id | Origen archivo | Refs |
|---:|----------------|------|
| **3574** | 3573 Alfonsina | obra origen + Drive canción |
| **3576** | 3575 Dorotea | idem |
| **3578** | 3577 Duerme Negrito | idem |
| **3580** | 3579 Mariquita | idem |
| **3582** | 3581 Gringa | idem |
| **3584** | 3583 Juana Azurduy | idem |
| **3586** | 3585 Cartas de Guadalupe | idem |
| **3588** | 3587 Manuela | idem |
| **3590** | 3589 Rosarito Vera | idem |

- [x] 9 carpetas + 45 PDFs renombrados en Para acomodar (`Ramírez-Zigarán`, 2026-08-13)
- [x] 9 obras archivo + particellas (SCORE→Director id 50) en linked
- [x] 9 encargos sin Drive/particellas, sin mail automático
- [x] Spec viva actualizada
- [x] Audio `AUDIO - {título}.mp3` (9/9)
- [x] Gira **147** *Nuestras raices* — 9 encargos **Para arreglar** (Lema integrante 4340365 + compositor 198, ids pares 3574–3590) al bloque Repertorio (**122**), tras La Arenosa 3307. Oficiales Zigarán **no** van al programa. Seed `supabase/seed_gira_147_mujeres_argentinas.sql` (quita Oficiales si estaban; no duplica).

### Completado (2026-08-17) — Haydn Hob.VIIe1 + Bach BWV 1067 (Para acomodar)

Carpetas ya canónicas. `link_drive` = carpeta original (**no** `copiar_carpeta_a_archivo`). Seed `supabase/seed_haydn_bach_sync.sql` aplicado en linked.

| Obra | id | Drive | PDFs | Año | Dur. | Notas |
|------|---:|-------|-----:|----:|-----:|-------|
| Concierto para Trompeta en Mib M (Haydn; arr. Rondeau 485) | **3592** | [1MDj3YEC…](https://drive.google.com/open?id=1MDj3YECQ8VAMOW0b-IUw-oJIBnxQp4r3) | 17 | 1796 | 864s | Orgánico `2.2.0.2 - 2.2.0.0 - Perc - Str`. Falta trompeta **solo** (solo en score y `.MUS` del zip). |
| Suite Orquestal no. 2 en Si menor (Bach) | **3593** | [1Zikakmr…](https://drive.google.com/open?id=1Zikakmr-j9RzTHWsp9nDP8-7szJrf5NG) | 7 | 1738 | 1202s | Recorte portada Kalmus del SCORE (p.2–26). Keyboard/Cembalo → Piano. Flauta `es_solista`. Orgánico `Fl - Key - Str`. |

- PDFs: `Instrumento - Hob.VIIe1. Concierto… - Haydn, J.pdf` / `Instrumento - BWV 1067. Suite… - Bach, J.S.pdf`.
- Matcher: `keyboard`/`cembalo`/`clave` → Piano (`pdfPartsRenaming` + `drivePartMatcher`).
- Scripts: `scripts/lib/haydnBachCatalog.mjs`, `process-haydn-bach-local.mjs`, `generate-haydn-bach-sync.mjs`.

### Completado (2026-08-17) — Cielito Lindo ('Orquesta y Voz') — Mendoza y Cortés-Payán (Para acomodar)

Obra **nueva** (#**3595**), distinta de #3491 (ARIAS solo orquesta, tag `Medoza y Cortés, Q`). Carpeta [Para acomodar](https://drive.google.com/open?id=1a0uX_4JhNVCMUkwCE8W7ypgMtogHmY1f): 2 PDFs fuente → **18 particellas** canónicas (`Instrumento - Cielito Lindo ('Orquesta y Voz') - Mendoza y Cortés-Payán.pdf`).

| Obra | id | PDFs | Año | Dur. | Notas |
|------|---:|-----:|----:|-----:|-------|
| Cielito Lindo ('Orquesta y Voz') (arr. Payán) | **3595** | 18 | 1882 | 280s | Split `Set of Parts` (37 p.) + SCORE sin portada (p.2–27). Voz tenor `es_solista`. Orgánico `voz - 1.1.1.1 - 1.1.0.0 - Timp.+3 - Hp - Str`. |

- Compositor **Quirino Mendoza y Cortés**; arreglador **Oliverio Payán** (`id_arreglador`).
- Matcher: `tenor` (voz) → `Voz` en `pdfPartsRenaming.mjs`.
- Scripts: `scripts/lib/cielitoLindoCatalog.mjs`, `process-cielito-lindo-local.mjs`, `generate-cielito-lindo-sync.mjs`.
- Seed `supabase/seed_cielito_lindo_sync.sql` aplicado en linked.

### Completado (2026-08-18) — Gira 165 Feria del Libro Cipolletti (encargos cine)

10 obras **nuevas** en estado **`Para arreglar`**, arreglador predeterminado **Lema** (integrante **4340365**, compositor **198**), `fecha_esperada = 2026-09-10`, tag **Película**. Vinculadas al bloque **Repertorio** (id **142**) de la gira **165**, a continuación de Superman 3591 e Indiana Jones 3594 (ya estaban). Sin mail `encargo_arreglo`. Seed `supabase/seed_gira_165_cine_feria_libro.sql` aplicado en linked.

| id | Título | Compositor(es) | Ref. archivo |
|---:|--------|----------------|--------------|
| **3596** | Star Wars | Williams, John | 3489 Main Theme |
| **3597** | Harry Potter | Williams, John | 2349 Suite Piedra Filosofal |
| **3598** | El Señor de los Anillos | Shore, Howard | — |
| **3599** | Piratas del Caribe | Badelt + Zimmer | 3483 |
| **3600** | La misión – El oboe de Gabriel | Morricone, Ennio | 1488 |
| **3601** | Cinema Paradiso | Morricone, Ennio | 1295 Suite |
| **3602** | Shrek | Gregson-Williams + Powell | — |
| **3603** | Misión Imposible | Schifrin, Lalo | — |
| **3604** | Jurassic Park | Williams, John | 2344 |
| **3605** | El viaje de Chihiro | Hisaishi, Joe | — |

---

## Permisos — Archivo (`RepertoireView`), arreglador y coordinadores (2026-08-17 / 2026-11-05)

- [x] El rol **`arreglador`** puede abrir **Repertorio / Archivo** en **solo lectura** (menú, command palette y `?tab=repertorio`).
- [x] Los **coordinadores de ensamble** (`isEnsembleCoordinator`: fila en `ensambles_coordinadores` o roles que la incluyen) tienen el **mismo acceso solo lectura** al Archivo (menú, `?tab=repertorio`, Ctrl+K «Ir a Repertorio» y Tab Repertorio).
- [x] `canEdit` en `RepertoireView`: `isEditor || isArchivista || isManagement`. Arreglador o coordinador sin esos roles ve listado, filtros, export «Ya programado», historial, links Drive y copiar enlaces; **no** puede crear/editar/eliminar obras, gestionar compositores/tags, selección masiva ni asignar a programa.
- [x] Badge **«Solo lectura»** en el encabezado cuando `!canEdit`.
- [x] **Ctrl+K:** vista **Repertorio** con Tab; al escribir, búsqueda limitada (pool 120/token + ranking; no se carga el archivo completo al abrir la paleta). Spec `docs/specs/command-palette.md`.

---

## 11. Playlist de audio en programa (Drive + YouTube)

### Objetivo
Reproducir el programa como playlist en **Repertorio** y **Mis Partes**, con velocidad (0.5×–2×). El audio de Drive se identifica **a mano** al cargar la obra; el player no lista carpetas.

### Datos
- Columna `obras.audios` (`jsonb`, default `[]`): array ordenado `{ drive_file_id, name, url, label }` (un ítem por movimiento).
- Migración `20260819000000_obras_audios.sql`.
- Nuevo arreglo: no copia `audios` (igual que `link_drive`).

### Identificación
- **WorkForm:** lista Audios Drive (reordenar, label, quitar) + «Elegir» abre el matcher.
- **DriveMatcherModal:** archivos mp3/mpeg/mpg/mpga/wav/m4a/mid/midi destacados (`AUDIO_FILE_EXT_RE` + MIME `audio/*` + MIDI); «Asignar como audio» (merge por `drive_file_id`). MIDI no se asigna crudo: se convierte a MP3 primero. `list_folder_files` solo al abrir el matcher.
- **Convertir a MP3 (WAV/FLAC/AIFF):** botón **MP3** en archivos sin comprimir (no en PDFs ni mp3/m4a). El navegador pide `get_temp_token`, descarga `alt=media`, encodea con **ffmpeg.wasm** (~192 kbps) y sube el MP3 por **multipart** a la misma carpeta (mismo patrón híbrido que particellas/viáticos). **No** usa Edge `upload_file` / `get_file_content`. El WAV queda en Drive. Nombre canónico `AUDIO - {resto}.mp3` (`canonicalMp3Filename` / `canonicalAudioFilename` en `src/utils/canonicalAudioFilename.js`, reexportado por `scripts/lib/pdfPartsRenaming.mjs`). Si ya existe ese MP3: en conversión **individual** se pregunta reemplazo in-place (PATCH) o nombre único; en **lote** se reemplaza sin confirmar por archivo. Tras cada éxito: refresca la lista y **cambia `obras.audios`** al `drive_file_id` del MP3 (`switchObraAudiosToMp3` → `onAudiosChange` / `persistAudios`). Overlay de progreso (Descargando / Convirtiendo / Subiendo) `z-[110]` dentro del matcher (`z-[9999]`); en lote muestra `N de M`. `beforeunload` y bloqueo de X / overlay / Escape mientras corre el archivo o el lote entero. Un fallo en lote continúa con el siguiente; al terminar, resumen. Aviso > ~150 MB (uno por lote si hay pesados); rechazo > ~400 MB (en lote se omite y figura en el resumen).
- **Convertir a MP3 (MIDI):** mismo botón/lote y «Asignar como audio». Pipeline en `driveMidiConvert.js`: descarga MIDI → síntesis offline con **spessasynth_core** + soundfont GM `public/soundfonts/TimGM6mb.sf2` (lazy) → WAV en memoria → **ffmpeg.wasm** → upload MP3. Overlay con etapas Descargando / Sintetizando / Codificando / Subiendo. El MIDI permanece en Drive; `obras.audios` apunta al MP3. El sticky player **no** reproduce MIDI: si un track legacy aún es `.mid`/`.midi`, muestra error pidiendo conversión en el matcher.
  - **ffmpeg.wasm (Chrome):** `@ffmpeg/core@0.12.10` **single-thread** (`dist/esm`) + worker estático en `/ffmpeg` (plugin Vite, `node_modules`). **No** jsDelivr. Vite no debe empaquetar el worker (`?worker_file` inyecta `env.mjs` → `window is not defined` y `ffmpeg.load()` queda colgado en «Cargando conversor…»). Se pasa `classWorkerURL=/ffmpeg/worker.js`. **No** COOP/COEP (el core ST no necesita SharedArrayBuffer; esos headers rompen Google login / Drive). Timeout 60 s con error visible. Carga: bytes reales o barra indeterminada (nunca un 50% ficticio).

### Player
- `RepertoirePlaylistPlayer` al pie de `ProgramRepertoire` (oculto en Seating). **No se monta** hasta el primer Play de una fila o **Abrir Playlist** del bloque.
- Prioridad: `audios` (una pista por movimiento) → si vacío, YouTube (`link_youtube`).
- Drive: `get_temp_token` + `files/{id}?alt=media` → blob → `<audio>`. Caché IndexedDB **24 h** por `drive_file_id` (más object URL en memoria mientras el player está montado). YouTube no se cachea.
- YouTube: IFrame API. Si el dueño deshabilitó embed (códigos 101/150) **no se puede reproducir en la app**; overlay + enlace «Abrir en YouTube».
- Play por fila y **Abrir Playlist** por bloque (cabecera, a la izquierda junto al estado). La playlist del player es **solo ese bloque**; Play en otra obra cambia la lista al bloque de esa obra.
- Modal **pantalla completa** (portal a `document.body`, `z-[100]`): botón «Pantalla completa» abajo de la barra; Escape o «Cerrar pantalla completa» para volver.
- Velocidad libre (0.25×–4×; presets + input, p. ej. `0.78` / `1.8`). HTML5 usa el valor exacto; YouTube solo tasas discretas del iframe. **Pistas nunca reproducidas arrancan en 1×**; si ya se escuchó esa pista, se restaura su velocidad.
- `localStorage`:
  - `ofrn.repertoirePlaybackRate`: última velocidad global (solo historial; las pistas nuevas usan 1×).
  - `ofrn.repertoireTrackState`: `{ [trackId]: { position, rate } }` por pista.
- **Media Session** (Android / lock screen): play/pause, anterior/siguiente, seek. El tap en la tarjeta lo enfoca el SO en la **ventana que está sonando** (PWA instalada o pestaña Chrome); no hay API para abrir el icono OFRN si el audio salió de Chrome.

### Completado
- [x] Campo `obras.audios` + UI de identificación
- [x] Playlist sticky Drive/YouTube con velocidades
- [x] Sin fetch de carpeta al reproducir
- [x] Abrir Playlist por bloque (cabecera, a la izquierda)
- [x] Posición y velocidad por pista en localStorage
- [x] Velocidad personalizable (además de presets)
- [x] Modal de reproductor a pantalla completa
- [x] Feedback FAB compacto en landscape y elevado (`data-repertoire-player`) para no tapar velocidad / barra; oculto en pantalla completa
- [x] Lista del player contenida (`flex-col`, `overflow-x-hidden`); título = primera línea plana (sin `&nbsp;` ni movimientos concatenados)
- [x] Mini player respeta el sidebar (`--app-sidebar-width` medido con ResizeObserver; 0px bajo el breakpoint `lg`)
- [x] Playlist limitada al bloque activo; Play en otra obra cambia de bloque
- [x] Media Session: anterior/siguiente + metadata OFRN (el tap de la tarjeta lo resuelve Chrome/Android)
- [x] Audios Drive en IndexedDB 24 h (escritura en segundo plano; lectura con timeout para no bloquear el play)
- [x] El player arranca en `playing` si viene `playRequest` (no esperar un segundo render; eso dejaba el loader colgado)

### Completado (2026-09-24) — Controles táctiles del player

El mini player y el modal a pantalla completa (`RepertoirePlaylistPlayer`, portal `z-[100]`) eran demasiado compactos en teléfono: play 32px, skip con `p-1.5`, tiempos `text-[10px]`, velocidad 28×24px.

- **Móvil (< sm):** play/pausa **48px**, skip / velocidad ± / loop / expandir **44px** (px fijos, no `rem`); tiempos y título **15px**; input de velocidad **16px** (evita zoom iOS); barra de progreso `h-4`; «Pantalla completa» `min-h-[44px]` y `text-[15px]`; lista de pistas `py-2.5 text-sm`. Thumb YouTube del mini 64×36. Spacer del dock `h-[200px]`; FAB de feedback `bottom: 13.25rem`.
- **Desktop (sm+):** play 40px, skip 36px, velocidad 32px, tiempos `text-[11px]`; barra `h-1.5`; «Pantalla completa» vuelve a la barra compacta; spacer `h-[96px]`; FAB `bottom: 6.25rem`.
- **Abrir Playlist / Play** en `RepertoireManager` y **Mis Partes** (`MyPartsViewer`): hit area ~44px en móvil (`min-h-11` / `h-11 w-11`), compactos desde `sm`/`md`.
- **Abrir Playlist en Mis Partes (2026-09-24):** el divisor de bloque (`RepertoireBlockDivider`) seguía en el tamaño viejo (`py-0.5`, `text-[10px]`, `IconPlay` 11px). Ahora usa las mismas clases que Repertorio: `min-h-11` + `px-3 py-2` + `text-xs` + `IconPlay` 14px en móvil; compacto desde `md`.
- **Play por obra en Mis Partes (2026-09-24):** `IconPlay` en la **columna derecha** de cada tarjeta / celda Obra (no inline con el título, no en Carpeta ni al pie). El título envuelve a la izquierda; Play y chips de esa fila (`Pendiente`) quedan `shrink-0` alineados a la derecha. Tarjeta móvil: `h-11 w-11` + borde indigo como Abrir Playlist. Escritorio: columna Obra, `sm:h-8 sm:w-8`. Mismo `handlePlayWork` / `RepertoirePlaylistPlayer` (un solo player). Solo si hay audio (`playableObraIds` = `obras.id`). Obras sin parte asignada siguen atenuadas por color de texto, no con `opacity` de toda la card (eso escondía el Play). No toca seating ni descarga de particellas.
- No hay control de volumen (el `<audio>` no lo expone en la UI). Iconos solo de `Icons.jsx`.

- [x] Tap targets ≥ ~44px y textos de tiempo/pista/velocidad más grandes en móvil
- [x] Desktop usable con clases `sm:`/`md:` (un solo player compartido)
- [x] Abrir Playlist en Mis Partes al mismo tamaño que Play (Mis Partes) y Abrir Playlist (Repertorio)
- [x] Play por obra en Mis Partes (columna derecha de la tarjeta / celda Obra; título envuelve a la izquierda; mismo player del programa)

---

## Encabezado de bloque en móvil (2026-08-19)

### Problema
En viewport estrecho, título, estado, **Abrir Playlist**, **Grupos** y el recuadro de duración competían en una sola fila (`justify-between`). El total se comprimía en una columna alta e ilegible y solapaba el dropdown de grupos.

### Solución (`RepertoireManager` cabecera de `programas_repertorios`)
- En pantallas menores a `md`: columna — (1) título + badge Definido/En definición; (2) acciones (playlist, grupos, orgánico, atril) con wrap; (3) fila propia para Total/Neto + eliminar.
- Desde `md` hacia arriba: fila única como antes (acciones a la izquierda, duración y papelera a la derecha).
- Título con `truncate`; duración en chips `whitespace-nowrap` (Total y Neto no se parten por carácter).
- **Sticky:** solo la fila del título (nombre + Definido) queda fija al scrollear las obras. Playlist, grupos, orgánico y totales se van con el scroll. El título es hijo directo del bloque para que el sticky cubra toda la lista.
- Dropdown Grupos: `flex-1` en móvil, ancho fijo `w-40` en desktop.
- **Conv/Req** en un solo recuadro apilado (`InstrumentationBadges`): dos líneas, columnas compartidas por familia (Key vacío en Conv si solo está en Req), un clic al modal.

- [x] Encabezado de bloque apilado en móvil sin solape
- [x] Badges Conv/Req unidos en un recuadro apilado
- [x] Conv/Req alineados verticalmente por instrumento
- [x] Sticky solo del título del bloque (el resto del header scrollea)

---

## 12. Bahiano — Marley sinfónico (Para acomodar, gira 12)

Set de **16** arreglos sinfónicos de **Bob Marley** en [Para acomodar / Bahiano](https://drive.google.com/open?id=16qBZqcQVQ9IF09xmB1AG_skRBpk5UfYE) (origen: carpetas `Partes` / `Scores` / `Audios Refe`).

### Local
- Unificar por obra: `scripts/process-bahiano-local.mjs` + catálogo `scripts/lib/bahianoCatalog.mjs`.
- Carpeta canónica: `Marley, B. - {Título}`.
- PDFs: `Instrumento - Título - Marley, B.pdf` (SCORE + 12–13 partes). **Is This Love** sin particella de Voz.
- Audio: `AUDIO - {Título} (Orq REFE).mp3`.
- Orgánico típico: `1.1.1.0 - 1.1.1.0 - Perc - Str + Saxofón, Voz` (sin fagot/tuba/contrabajo).

### Archivo + BD
- Copia al Archivo OFRN (`copiar_carpeta_a_archivo`); `link_drive` = carpeta copiada.
- Seed `supabase/seed_bahiano_sync.sql` (generado por `scripts/generate-bahiano-sync.mjs`): compositor Marley, tag `Bahiano`, estado **Oficial**, particellas + `obras.audios`.
- Bloque **Bahiano** al final de gira `id_programa = 12` (`programas_repertorios.orden = MAX+1`), 16 obras en el orden del set (One Drop … Jamming).
- [x] Seed **aplicado en linked** (2026-08-19).

---

## 13. Archivo: filtro y columna País del compositor (2026-08-24)

- [x] Columna opcional **País** en `ColumnManager` (apagada por defecto), con filtro por texto y orden por `pais_nombre`.
- [x] Datos ya disponibles via `compositores.paises(nombre)` → `processWork` arma `pais_nombre` (compositores del rol compositor, unidos con ` / `).
- [x] Filtro de escritorio en el header de la columna; en móvil, campo en filtros avanzados + chip removible; la búsqueda rápida también incluye país.
- [x] Export «Ya programado» incluye País cuando la columna está visible (Excel/PDF + criterio de orden).
- [x] Catálogo `paises` completado (2026-10-06): 126 estados que faltaban, sin pisar filas ya usadas (doble nacionalidad, Inglaterra/Escocia/Gales, Buenos Aires, Holanda, Qatar).

---

## 14. ProgramSeating: editar obra + matcher combinados `1-2` (2026-08-26)

- [x] **ProgramSeating (escritorio, editores):** junto al icono de carpeta Drive, `IconEdit` abre `WorkForm` en modal (portal `z-[9999]`). Al cerrar/guardar se refrescan particellas y el bloque de repertorio.
- [x] **Matcher Drive (`drivePartMatcher.js`):** el prefijo del PDF se toma con split por ` - ` (espaciado), no por `-` suelto. Así **cualquier** instrumento con sufijo combinado (`Oboe 1-2`, `Corno 3-4`, `Flauta 1–2`, `Clarinete 1y2`, etc.) expande a las dos (o más) particellas y sugiere vínculo compartido. Equivalente a `1y2` / `1&2` / `1/2`.

### Completado (2026-08-26) — WorkForm: Editar Particellas → DriveMatcherModal
- [x] Se elimina el listado/tabla inline de particellas en `WorkForm`.
- [x] Al pie del formulario: botón **Editar Particellas** (badge con conteo) que abre `DriveMatcherModal` directamente.
- [x] Carga diferida: al abrir el form solo se pide `count` de `obras_particellas` (bloquea instrumentación); el `select *` de filas ocurre al abrir el matcher. Acelera el montaje del WorkForm.
- [x] Alta/edición/vínculos/orgánico de particellas quedan centralizados en el matcher (ya tenía esas acciones).

### Completado (2026-08-26) — Orden seating vientos con parte duplicada
- [x] `sortWindMusiciansForSeating` (`seatingWindOrder.js`): dentro del mismo `id_instr`, el número de parte se toma de la **primera obra sin duplicados** (p. ej. dos músicos con «Flauta 1» en la obra 1 → se usa la obra 2 donde uno es 1 y el otro 2). Aplica a cualquier instrumento. Fallback: primera parte disponible + apellido.
- [x] En `ProgramSeating`, el orden visible usa `displayObras` (bloque activo).
- [x] **Parte sin número = 1 implícito (2026-11-11):** si en el mismo `id_instr` hay quien tiene «Fagot» (sin número) y quien tiene «Fagot 2», la sin número se ordena como principal (1) y queda antes. Solo aplica cuando hay pares con número explícito; no inventa rank si todos carecen de número.

### Completado (2026-08-27) — Configs de cuerdas multi-bloque
- [x] Tabla `seating_cuerdas_configs` + `seating_contenedores.id_config` (migración `20260827221517`, applied linked). Backfill: una config «Cuerdas» por gira con atriles.
- [x] Semántica: 1 config → todos los bloques; N configs → `bloque_ids[]` + fallback global. Unicidad de músico por config.
- [x] `GlobalStringsManager`: pills, crear/duplicar/eliminar/renombrar, panel Asociar bloques.
- [x] `ProgramSeating` resuelve config por bloque activo y carga atriles filtrados.
- [x] PDF multi-sección; Mis Partes / Str labels / reports / roster usan config primaria o resolución por bloque.

### Completado (2026-08-31) — Lockhart: Montevideana + Homenaje a Piazzolla (Para acomodar)

Beatriz Lockhart — dos carpetas en [Para acomodar](https://drive.google.com/open?id=10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI) (sin `copiar_carpeta_a_archivo`).

| Obra | Carpeta Drive | Partes | Notas |
|------|---------------|--------|-------|
| **Montevideana Nro. 1** (#**3623**) | [folder](https://drive.google.com/drive/folders/1BUABC_jXBeDL-G7Z-IU4twxqEFY-icOi) | **17** | Rename canónico; SCORE + maderas + perc×2 + piano + cuerdas + bandoneón |
| **Homenaje a Astor Piazzolla** (#**3624**) | [folder](https://drive.google.com/drive/folders/1swxlkCS4aYRbyshXQQrYqmldHdheL2Kj) | **8** | Merge I–III → 1 SCORE (41p), 1 Piano (21p), 1 Bandoneón (19p); cuerdas ya unificadas. Título BD con movimientos en `<div>`: Sureño / El Emigrante / Adiós Maestro (1994) |

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/lockhartCatalog.mjs` | Catálogo + merges |
| `scripts/lib/merge_pdfs.py` | Concatenar PDFs por movimiento |
| `scripts/process-lockhart-local.mjs` | Merge + rename local (`--only=montevideana` / `piazzolla`) |
| `scripts/generate-lockhart-sync.mjs` | Seed desde Drive |
| `supabase/seed_lockhart_sync.sql` | INSERT obras + particellas + compositor Lockhart |

- [x] PDFs renombrados / merges aplicados en sync local
- [x] Seed generado y aplicado en BD linked
- [x] `pdfPartsRenaming`: Clarinete N → Bb N; Percusión I/II; Bandoneón / Band N; SCORE por título obra

### Completado (2026-08-31) — Charbonnier: Concierto para Violoncello y orquesta Nro. 1 (obra 3401)

Carpeta [Para acomodar / Drive](https://drive.google.com/drive/folders/1vFvK6DAgrMKYjd90F7sPlGoz3uR621_m): 3 PDFs de particellas (I Allegro / II Adagietto / III Prestissimo) + SCORE completo.

| Paso | Resultado |
|------|-----------|
| Split | 23 instrumentos × movimiento (manifiesto por encabezado; mov II sin Timbal/Piatti) |
| Merge | I+II+III → **1 PDF por instrumento** (Timbal/Platillo solo I+III) |
| Canon | **24 PDFs** (`Instrumento - Concierto para Violoncello y orquesta Nro. 1 - Charbonnier, M.pdf`) |
| BD | UPDATE obra **#3401** + 24 particellas; `Violoncello Solo` con `es_solista`; título con movimientos en `<div>` |
| Orgánico | `Vc - 2.2.2.2 - 2.2.2.1 - Perc.x2 - Str` |

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/charbonnierCelloCatalog.mjs` | Splits 3 movs + audios |
| `scripts/process-charbonnier-cello-local.mjs` | Split → merge → SCORE/audio rename |
| `scripts/generate-charbonnier-cello-sync.mjs` | Seed UPDATE desde Drive |
| `scripts/rename-charbonnier-cello-audio.mjs` | Reintento rename audios (Drive EBUSY frecuente) |
| `supabase/seed_charbonnier_cello_sync.sql` | Aplicado linked |

- [x] Particellas canónicas en Drive + seed aplicado
- [ ] Audios: rename `AUDIO - …` parcial (algunos EBUSY en File Stream; reintentar `node scripts/rename-charbonnier-cello-audio.mjs`)


---

### Completado (2026-09-03) — Spatocco: 3 arreglos de Piazzolla para OFRN

Origen arreglista: [Arreglos Popi Spatocco](https://drive.google.com/drive/folders/1srUOi_8mV-l0jZrFUNne6qx2JzFmv2yJ).
Obras: **Chiquilín de Bachín**, **La Arenosa**, **Sus ojos se cerraron** (arr. Spatocco, comp. Piazzolla).
Gira 12 / bloque **Alba Carmona** (id_repertorio=149).

**Estado BD:**
- Compositor Piazzolla: ya existe (id=264).
- Obras: **3626** / **3627** / **3628**.
- `link_drive` = carpetas **Archivo OFRN** (`copiar_carpeta_a_archivo` → `ARCHIVO_OBRAS_FOLDER_ID`); particellas apuntan a los PDFs de esa copia (no al origen Spatocco ni a Para acomodar).

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/spatoccoCatalog.mjs` | `sourceDriveFolderId` (origen) + `driveFolderId` (Archivo). Combinado Glockenspiel/Drum Set → Perc Glockenspiel + Perc Batería. |
| `scripts/process-spatocco-local.mjs` | Staging en Para acomodar: rename canónico + split del combinado. |
| `scripts/generate-spatocco-sync.mjs` | Seed desde Archivo; `--copy` re-ejecuta `copiar_carpeta_a_archivo`. |
| `supabase/seed_spatocco_sync.sql` | UPDATE `link_drive` Archivo + particellas backup — **aplicado linked** (2026-09-03) |

**Archivo (oficial / `link_drive`):** padre [Archivo obras](https://drive.google.com/drive/folders/10JQJW7YX7UNmWciqgJ-EiqaldM_e0Tvi)

| Obra | Archivo folder | Partes |
|------|----------------|--------|
| **3626** Chiquilín de Bachín | [16SIQQGrWBA1romVpwwUqfAvxZfb6tAZJ](https://drive.google.com/drive/folders/16SIQQGrWBA1romVpwwUqfAvxZfb6tAZJ) | **12** (Voz solista) · `voz - 1.0.0.0 - 0.1.0.0 - Perc.x3 - Str + Bandoneón, Guitarra` |
| **3627** La Arenosa | [1d62ohtPW8h9zGzKQw3w8A4nAbNXmwm4l](https://drive.google.com/drive/folders/1d62ohtPW8h9zGzKQw3w8A4nAbNXmwm4l) | **10** (Voz solista) · `voz - 1.0.0.0 - 0.1.0.0 - Perc - Str + Bandoneón, Guitarra` |
| **3628** Sus ojos se cerraron | [1foFCLsF2kHKAH2okWQ0mFt4qjE7b7dZE](https://drive.google.com/drive/folders/1foFCLsF2kHKAH2okWQ0mFt4qjE7b7dZE) | **9** (sin Voz) · `1.0.0.0 - 0.1.0.0 - Perc - Str + Bandoneón, Guitarra` |

**Staging local (Para acomodar — no es `link_drive`):**
- `H:\Mi unidad\Archivo General OFRN\Para acomodar\Piazzolla, A. - Chiquilín de Bachín (arr. Spatocco)`
- `H:\Mi unidad\Archivo General OFRN\Para acomodar\Piazzolla, A. - La Arenosa (arr. Spatocco)`
- `H:\Mi unidad\Archivo General OFRN\Para acomodar\Piazzolla, A. - Sus ojos se cerraron (arr. Spatocco)`

**Origen Spatocco (pre-copia, `sourceDriveFolderId`):**
- Chiquilín → `1Oj7_9zqhsD21WIU96cHEw9vfHpMZVo01`
- La Arenosa → `1FZShxSuESaGGLk9b8vWuU6X42rgWo8yy`
- Sus ojos → `1M7e2g1rNSdQYD0K__BQE--8rDmz_eIcD`

- [x] PDFs inspeccionados (pypdf): música en p.1, sin crop de portada
- [x] Carpetas canónicas locales + rename PDF/audio
- [x] Rename remoto en carpetas origen
- [x] Copia al Archivo (`copiar_carpeta_a_archivo`) + `link_drive` / particellas re-asociadas a PDFs backup
- [x] Seed regenerado y aplicado en linked
- [x] **Shortcuts del bloque Alba Carmona regenerados** (2026-09-03): los accesos directos en Drive seguían apuntando a carpetas origen Spatocco (`1Oj7_…`, `1FZSh…`, `1M7e2g…`) porque `sync_repertoire_shortcuts` solo renombraba shortcuts existentes (el `targetId` de un shortcut de Drive es inmutable). Fix operativo: `NULL` en `repertorio_obras.google_drive_shortcut_id` (ids 601–603) + `sync_repertoire_shortcuts` programa 12. Fix preventivo en `manage-drive`: si el target del shortcut ≠ `extractFileId(obra.link_drive)`, se borra y se recrea. `list_folder_files` ahora incluye `shortcutDetails`.

**Bloque Drive Alba Carmona:** [1s_TSmcRbv6aGC9FClkvgkmVeCluq6xaE](https://drive.google.com/drive/folders/1s_TSmcRbv6aGC9FClkvgkmVeCluq6xaE) (programa 12 / `Sinf 11/26`)

| Obra | Shortcut viejo (eliminado) | Shortcut nuevo | Target Archivo |
|------|----------------------------|----------------|----------------|
| 3626 Chiquilín | `1gwbdj1WakEpUZf1zX5Kw522Zfn-n7EAu` | `1iBu0jvwFseqVoT9oEPpiD_5Go_thPr5O` | `16SIQQGrWBA1romVpwwUqfAvxZfb6tAZJ` |
| 3627 La Arenosa | `1t7inwCv4u57-kbFN3AIupO0EXvwHi8JG` | `1ABzyB4swrVuJ5dARssKNQQgBpM3wMqzL` | `1d62ohtPW8h9zGzKQw3w8A4nAbNXmwm4l` |
| 3628 Sus ojos | `1TtaWB6XqVyDzKZ0s8tHvZLYKNTAtn4Jb` | `1KaCYOcKtzsL6wdvabX3VCNfIyEw_NOc_` | `1foFCLsF2kHKAH2okWQ0mFt4qjE7b7dZE` |

**Verificar en Drive UI:** abrir la carpeta del bloque → cada acceso directo numerado → debe abrir la carpeta Archivo (no Spatocco / Para acomodar). En detalle del shortcut, el destino debe coincidir con `obras.link_drive`.

**Nota:** en origen Chiquilín queda `Perc Batería 2` (combinado, 403 al borrar); la copia Archivo también lo incluye y el seed lo asocia como `Perc Batería 2` para `unique_part_per_work`. La carpeta Archivo puede tardar en aparecer en File Stream local bajo `H:\…\Archivo General OFRN`; la fuente de verdad es el folder Drive del Archivo.

---

### Completado (2026-09-07) — Walsh *Manuelita* + Disney Favorites (Para acomodar, gira 170)

Zip local `manuelitalatortugamariaelenawalshvspartituracom.zip` → dos obras nuevas en [Para acomodar](https://drive.google.com/drive/folders/10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI) (`link_drive` directo, **no** `copiar_carpeta_a_archivo`). Gira **170** *Agasajo Maestros Jardin 27* / bloque Repertorio (`id_repertorio=147`).

| id | Título | Comp. | Partes | Orgánico | Drive |
|----|--------|-------|--------|----------|-------|
| **3629** | Manuelita, la tortuga | Walsh, María Elena | **5** | `1.1.1.1 - 0.0.0.0` (Fl1 Ob Cl Fg) | [1-8whIq8YVQr--4E51o2Dft6Orm7QfQc5](https://drive.google.com/open?id=1-8whIq8YVQr--4E51o2Dft6Orm7QfQc5) |
| **3630** | Disney Favorites [quinteto de vientos] | Varios | **6** | `1.1.1.1 - 1.0.0.0` (Fl Ob Cl Hn Fg) | [1vBQIAqhX9LWzajNuH7EaB0tA31oQ5m9I](https://drive.google.com/open?id=1vBQIAqhX9LWzajNuH7EaB0tA31oQ5m9I) |

Disney: SCORE extraído de `Partitura_y_Partes.pdf` pp. 1–13; partes individuales ya venían sueltas. Manuelita: PDFs Sibelius ya por instrumento (sin split).

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/walshDisneyCatalog.mjs` | Manifiesto + `driveFolderId` |
| `scripts/process-walsh-disney-local.mjs` | Copia zip → Para acomodar + crop SCORE Disney + rename canónico |
| `scripts/generate-walsh-disney-sync.mjs` | Seed particellas desde Drive |
| `supabase/seed_walsh_disney_sync.sql` | INSERT obras + particellas — **aplicado linked** |
| `supabase/seed_gira_170_walsh_disney.sql` | Vincula al bloque 147 — **aplicado linked** |

- [x] PDFs canónicos en Para acomodar (5 + 6)
- [x] Particellas con `url_archivo` Drive
- [x] Gira 170 orden 2 y 3 (después de *Bailan en ronda…*)
- [x] Shortcuts del bloque Repertorio (`sync_repertoire_shortcuts` programa 170)

### Completado (2026-09-09) — Disney Favorites reemplazo MuseScore Wood (obra **3630**)

Fuente nueva: [disney / Disney_Favorites_Wood](https://drive.google.com/drive/folders/15THu20HyU9Vl2RAcDeFLIXG_fWcxKSF_). PDFs sueltos (Fl, Ob, Cl Sib, Trompa Fa, Fg + Full Score 10 pp.) + MusicXML. Arr. **Adrian Wagner**.

Reemplazo **in-place** en la carpeta Para acomodar existente [`1vBQIAqhX9LWzajNuH7EaB0tA31oQ5m9I`](https://drive.google.com/open?id=1vBQIAqhX9LWzajNuH7EaB0tA31oQ5m9I): mismos IDs de archivo Drive → `url_archivo` y seating (5 asignaciones) no se tocan. Se agregó `Disney Favorites [quinteto de vientos] - Varios.musicxml` (no es particella).

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/walshDisneyCatalog.mjs` | Fuente Wood + `obraId` 3630 + `action: update` + arranger Wagner |
| `scripts/process-walsh-disney-local.mjs` | `--disney-only --replace` copia sobre nombres canónicos |
| `scripts/generate-walsh-disney-sync.mjs` | Emite `seed_disney_favorites_replace.sql` (sin DELETE de particellas) |
| `supabase/seed_disney_favorites_replace.sql` | `id_arreglador` + observaciones — **aplicado linked** |

- [x] 6 PDFs canónicos sobrescritos (IDs Drive invariantes)
- [x] MusicXML en la carpeta de la obra
- [x] Arreglador Adrian Wagner en `obras` / `obras_compositores`
- [x] Particellas y seating intactos

---

### En curso (2026-09-12) — Farías *Nocturno* (obra **3344**, gira 17) — pausado por orgánico

ZIP `generalypartesnocturnoparaorquesta.zip` (Universal Edition UES 100 845, Rev2026) → carpeta [Para acomodar / Farías, M. - Nocturno](https://drive.google.com/open?id=1hOAb6DNAuGMMr9XkuTP-6QvR9n536DRj). PDFs ya por instrumento (música en p.1, sin split/crop). `link_drive` directo, **no** `copiar_carpeta_a_archivo`.

**Placeholders de seating intactos** (23 ids). Seed solo `UPDATE url_archivo` de 22 slots coincidentes + `link_drive`. **No** DELETE/INSERT.

**Diff vs ZIP (esperando decisión):** ZIP = `2.2.2.2 - 4.2.2.0 - Perc(timp+2) - Str` + SCORE. Placeholders/seating = `2.2.2.2 - 4.2.3.0 - Perc Timp - Str`. Falta PDF de **Trombón 3** (ocupado por Pablo Sosa). Extra: **Perc Percusión 1**, **Perc Percusión 2**, **SCORE**.

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/fariasNocturnoCatalog.mjs` | Renames ZIP → canónico; `obraId` 3344; `driveFolderId` |
| `scripts/process-farias-nocturno-local.mjs` | Unzip Downloads → Para acomodar + rename |
| `scripts/generate-farias-nocturno-sync.mjs` | Seed UPDATE in-place (sin tocar seating) |
| `supabase/seed_farias_nocturno_sync.sql` | **aplicado linked** (solo URLs + link_drive) |

- [x] 25 PDFs canónicos en Para acomodar
- [x] 22 placeholders vinculados a Drive
- [ ] Decisión: agregar Perc 1/2 (± SCORE) y/o quitar Trombón 3

---

### Completado (2026-09-21) — Downloads *Para acomodar* (Bernstein / Rossini-Bergler / Prokofiev)

Fuente: `C:\Users\marti\Downloads\Para acomodar` (4 zips extraídos). PDFs ya por instrumento (pt/en), música en p.1, sin split/crop IMSLP. `link_drive` = carpeta en [Para acomodar](https://drive.google.com/drive/folders/10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI) (**no** `copiar_carpeta_a_archivo`).

| id | Título | Comp. | Partes | Orgánico | Drive |
|----|--------|-------|--------|----------|-------|
| **3634** | Obertura Candide | Bernstein, Leonard | **31** | `3.2.4.3 - 4.2.3.1 - Perc.x2 - Hp - Str` | [1OzJiBhVGdhiFU6-AkBpYeLSsLb69jaj3](https://drive.google.com/open?id=1OzJiBhVGdhiFU6-AkBpYeLSsLb69jaj3) |
| **3258** | El Barbero de Sevilla. | Rossini / arr. Bergler | **5** (in-place) | `0.0.0.0 - 1.2.1.1` (sin cambio) | [1bEAh_wFysB1DExeWP38CF2CimZiagNxk](https://drive.google.com/open?id=1bEAh_wFysB1DExeWP38CF2CimZiagNxk) |
| **3635** | Romeo y Julieta Suite n°1 | Prokofiev, Sergei | **38** | `3.3.3.3 - 4.3.3.1 - Perc.x6 - Hp - Key - Str + Saxofón` | [1Jnq3qC2d88V_A4xirKwBc5o74biC-UwL](https://drive.google.com/open?id=1Jnq3qC2d88V_A4xirKwBc5o74biC-UwL) |
| **3636** | Romeo y Julieta Suite n°2 | Prokofiev, Sergei | **37** | `3.3.3.3 - 4.3.3.1 - Perc.x4 - Hp - Key - Str + Saxofón` | [1RkiXvhzCtAEwDYFCXSL8r_HkLrNCiGQ_](https://drive.google.com/open?id=1RkiXvhzCtAEwDYFCXSL8r_HkLrNCiGQ_) |

**3258:** 5 placeholders (ids 11097–11101) coinciden con el ZIP de bronces. Seed solo `UPDATE url_archivo` + `link_drive`. Cero `seating_asignaciones`. No se tocó seating.

**Prokofiev:** cuerdas SEM ARCADAS quedan en Drive como `… (sin arcos).pdf` y como URL extra en la misma particella (no se crean slots ni `obras_arcos`). Suite 2: PDF `Piano e Celesta` → Piano + Celesta (misma URL). Corneta = `Trompeta Corneta` (no hay Cornet en catálogo).

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/bernsteinCandideCatalog.mjs` | Manifiesto Candide |
| `scripts/lib/rossiniBarberoCatalog.mjs` | Manifiesto Barbero 3258 |
| `scripts/lib/prokofievRomeoCatalog.mjs` | Suites op.64a / op.64b |
| `scripts/lib/processParaAcomodarWork.mjs` | Copia + rename canónico |
| `scripts/process-downloads-para-acomodar-local.mjs` | Downloads → File Stream |
| `scripts/generate-downloads-para-acomodar-sync.mjs` | Seeds desde Drive |
| `supabase/seed_bernstein_candide_sync.sql` | INSERT — **aplicado linked** |
| `supabase/seed_rossini_barbero_sync.sql` | UPDATE in-place — **aplicado linked** |
| `supabase/seed_prokofiev_romeo_sync.sql` | INSERT 3635+3636 — **aplicado linked** |

- [x] 31 + 5 + 43 + 41 PDFs canónicos en Para acomodar
- [x] Seeds aplicados (URLs Drive completas)
- [ ] Duración de las suites Prokofiev (YouTube devolvió excerpts; quedó `NULL`)
- [ ] Decisión Farías Perc 1/2 vs Trombón 3 (obra 3344, sin cambios)

---

### Completado (2026-09-21) — Convertir WAV → MP3 en DriveMatcherModal

- [x] Botón **MP3** en WAV/FLAC/AIFF del matcher (no PDFs). Nombre `AUDIO - {resto}.mp3`.
- [x] Híbrido: `get_temp_token` + download `alt=media` + ffmpeg.wasm + multipart upload. WAV se archiva (no se borra).
- [x] Core ffmpeg **local** `/ffmpeg` (`@ffmpeg/core` ST, ESM). Sin jsDelivr. Timeout 60 s + overlay indeterminado/bytes. Sin COOP/COEP (rompe Google login).
- [x] `obras.audios` pasa al `drive_file_id` del MP3; overlay + `beforeunload` + cierre bloqueado mientras corre.
- [x] **Lote (2026-09-21):** checkbox por fila WAV + **todos los WAV** + **Convertir N a MP3**. Cola secuencial (un archivo a la vez). Overlay `N de M` + etapas Descargando / Convirtiendo / Subiendo. Si ya existe el MP3 canónico, el lote lo **reemplaza** sin confirmar por archivo. Tras cada éxito se actualiza `obras.audios`. Un fallo no aborta el resto; al final resumen (éxitos + errores). `beforeunload` cubre todo el lote. El WAV se conserva; subida con token de cliente (no Edge `upload_file`).

---

### Completado (2026-09-23) — Orquesta particellas (Pärt + Messiah) → Para acomodar + gira 130

Fuente Drive [Orquesta particellas](https://drive.google.com/drive/folders/1HuUgZRVJQ72YhztEDyZNcq_U6ws--J-C). Copia canónica a [Para acomodar](https://drive.google.com/drive/folders/10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI) (`copiar_link_a_carpeta`). **Suite Rutter omitida.** PDFs ya por instrumento (música en p.1, sin portada IMSLP) → solo rename. `link_drive` = copia en Para acomodar (**no** `copiar_carpeta_a_archivo`).

| id | Título | Comp. | PDFs / partes | Orgánico | Drive copia |
|----|--------|-------|---------------|----------|-------------|
| **3640** | Christmas Lullaby | Pärt, Arvo (255) | **5** | `Str` | [13TrnpJsujmtxEdUedg0Zf74RVSs3l8E1](https://drive.google.com/open?id=13TrnpJsujmtxEdUedg0Zf74RVSs3l8E1) |
| **3641** | Estonian Lullaby | Pärt, Arvo (255) | **4** (falta Vln 2) | `Str` | [13OrYDRW4L6-ii-X7GuJgxkCCiaai47Wi](https://drive.google.com/open?id=13OrYDRW4L6-ii-X7GuJgxkCCiaai47Wi) |
| **3642** | Vater unser | Pärt, Arvo (255) | **7** (SCORE + piano + cuerdas) | `Key - Str` | [1xWff483Dvqt1DGC6c9zrsxvgYsfyh1-p](https://drive.google.com/open?id=1xWff483Dvqt1DGC6c9zrsxvgYsfyh1-p) |
| **3643** | Messiah [cuerdas y órgano] | Händel, G.F. (160) | **6** PDFs → **7** particellas (5 partes + SCORE) | `Key - Str` | [1WolhjGr3Aw0NsHMLVISjYUOidMkPMIjy](https://drive.google.com/open?id=1WolhjGr3Aw0NsHMLVISjYUOidMkPMIjy) |

**Gira 130** *Navidad Coral* (18–19 dic 2026, Ensamble): bloque existente **Repertorio** (`programas_repertorios.id=100`). No se duplicó el bloque. Altas: 3640 orden 2, 3641 orden 3, 3642 orden 4, 3643 orden 5. Rutter **3196** (orden 1) no se tocó en esa carga; el 2026-09-29 se restauraron los nombres de los números en `obras.titulo` y en `titulo_concierto` de `repertorio_obras` **636**.

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/orquestaParticellasCatalog.mjs` | Manifiesto 4 obras + skip Rutter |
| `scripts/process-orquesta-particellas-local.mjs` | Rename canónico en File Stream |
| `scripts/generate-orquesta-particellas-sync.mjs` | Seed obras + gira 130 |
| `supabase/seed_orquesta_particellas_sync.sql` | INSERT — **aplicado linked** |
| `supabase/seed_gira_130_navidad_coral.sql` | `repertorio_obras` — **aplicado linked** |

- [x] Carpetas copiadas y PDFs canónicos en Para acomodar
- [x] Seeds aplicados (URLs Drive)
- [ ] Estonian Lullaby: falta particella de **Violín 2**
- [ ] Christmas / Estonian: sin SCORE
- [x] Messiah: SCORE Schering/Soldan, Peters 4500 (IMSLP #780570). Coro: Klavierauszug Peters 4501 (IMSLP #882345). Sin partes de vientos. Una silla Coro (sin headcount). Duración `NULL`; Vc+Cb misma hoja → dos slots, misma URL

---

### Completado (2026-09-24) — Concerto Competition: catálogo de las 4 obras, sin programa

Hoja [CONCERTO COMPETICION 2026](https://docs.google.com/spreadsheets/d/10LjW2acnb8EgNQZl1NEjKTf2Z1B0E3CvKGbx_jxE1TI/edit?gid=216549299) (gid `216549299`), 15 obras. Criterio de descarga: misma edición con full score **y** partes; entre esas, la de más descargas; solo dominio público o descarga libre (CC). `link_drive` = carpeta en Para acomodar.

Seed ejecutado en el proyecto linked (`supabase/seed_concerto_competicion_sync.sql`). Solo `obras`, `obras_compositores` y `obras_particellas`. Cero filas en `repertorio_obras`, seating, placeholders ni otras tablas de programa/gira. No se asoció a ningún programa, bloque, playlist ni convocatoria.

| Obra | id | Carpeta Drive | PDFs | Particellas | Solo |
|------|---:|---------------|-----:|------------:|------|
| Mendelssohn, violín op.64 | 3644 | `1UfwbHPaVmfK7YjttNj4YvPRrfEZ9mmqw` | 19 | 20 | Violín Solo, Carl Fischer 1917 / Leopold Auer, IMSLP #49678 (115611). El set Kalmus no traía solo. |
| Wieniawski, violín n.º 2 op.22 | 3645 | `1H7PoDvDbnFNzun9YNo6XszmzsdqZlMsf` | 15 | 23 | Violín Solo, misma edición Jaworski. Trompetas: 2 sillas; Re y Sib son dos links de cada una. |
| Mozart, oboe K.314 | 3646 | `1ufCQSQMST2n1gL0IA37aozIsBLg_l0To` | 9 | 11 | Oboe Solo, misma edición Gagarinov. |
| Casadesus, viola en do menor | 3647 | `1UWlL42e2HqA6G0Ko4Q8Z7Mjlh-_rk3Tl` | 13 | 17 | Viola Solo, Senart/Peters #29902. Compositor **Bach, Johann Christian** (771); arreglador **Casadesus, Henri** (770), rol `arreglador`. Título sin cambio. Página 1 de cada PDF conservada. |

Ya en archivo (no se re-descargó ni se tocó en esta carga): Bruch Kol Nidrei op.47; Haydn violoncello Hob.VIIb:1; Beethoven Romanza op.50; Mozart flauta K.313; Dvořák violoncello op.104; Haydn trompeta Hob.VIIe1 (**3592**); Bach suite BWV 1067 (**3593**). Weber fagot op.75 (**2337**) se corrigió aparte, en el apartado siguiente.

- [x] PDFs canónicos en disco, tamaño > 0, incluido el violín solo de Mendelssohn
- [x] Seed en Supabase linked; ids 3644–3647; cada particella con `url_archivo`
- [x] Ninguna de las cuatro obras está en un programa
- [x] `parseCombinedNumbers` expande `1y2y3` (trombones de Wieniawski = 1, 2 y 3)
- [x] Wieniawski trompetas (obra 3645): misma silla + otra transposición = una fila y dos links. `Trompeta 1` y `Trompeta 2` llevan el PDF en Re (`1DsvWouRW9_WdksVs6B58kWeUS2Tob_Kw`) y el PDF en Sib (`17EQh7y4d1l9W2B1jlErIbkhXYkMZMYlQ`). Orgánico `… - 2.2.3.0 - …` (2 trompetas, no 4). El `1y2` de cada PDF sigue siendo dos sillas. Mendelssohn, Mozart, Casadesus y Lalo 3648 no tenían el mismo doble conteo (una sola afinación por silla, o un solo PDF `1y2`)
- [x] Casadesus: página 1 restaurada en los 13 PDF (SCORE 57, flauta/oboe/fagot/corno 7, trompeta y timbal 2, violines y violoncello 6, viola y contrabajo 5, viola solo 7). Mismos nombres e ids de Drive; obra 3647 sin programa
- [x] Obra 3647: compositor Johann Christian Bach (771, `obras_compositores.rol = compositor`); Henri Casadesus (770) pasó a `arreglador` y `obras.id_arreglador`. Cero filas en `repertorio_obras`. Patch `supabase/patch_casadesus_jc_bach_arreglador.sql`
- [ ] Casadesus: la planilla dice «viola, strings»; Salabert incluye vientos y timbal (la 2.ª hoja de trompeta es TACET; la 1.ª tiene música). El solo Senart no es la misma edición que el score
- [ ] No descargado: Koetsier (no está en IMSLP). Lalo op.21 y Glière op.91 se cargaron después.

Scripts: `scripts/lib/concertoCompeticionCatalog.mjs`, `scripts/process-concerto-competicion-local.mjs`, `scripts/generate-concerto-competicion-sync.mjs`.

**Transposición de la misma silla.** Varios PDFs de la misma silla en distinta afinación (Re/Sib, D/Bb, `in D`/`in B`, `en Re`/`en Sib`) son links de **una** particella (`url_archivo` es un arreglo). No crean slots. Un PDF `1y2` / `1y2y3` es al revés: una hoja, varias sillas. `collapseSameChairTranspositions` en `src/utils/drivePartMatcher.js` aplica eso al sugerir partes; el seed de conciertos ya no renombra `Trompeta 1 (D)` / `Trompeta 1 (Bb)`.

---

### Completado (2026-09-24) — Weber, Concierto para fagot, Op. 75 (obra 2337)

Obra ya existente. No se creó otra ni se asoció a programa, gira, bloque ni playlist. Carpeta viva en ORQUESTA: [Concierto para Fagot en Fa mayor, Op. 75](https://drive.google.com/open?id=1gIwdo0CbGNe-vBT3p8OdmPnCPaX2lwU1). `link_drive` sigue siendo esa carpeta.

El score de Descargas es `IMSLP799584-PMLP47593-00._WEBER_-_CONCERTO_FOR_BASSOON,_OP._75_(J.127)_-_Conductor_Score.pdf`: Breitkopf & Härtel, placa **O.B. 4867** ([#799584](https://imslp.org/wiki/Special:ReverseLookup/799584), 424 descargas). Las partes de esa misma placa (dominio público, uploader M.kowalski49, único set de la placa) son [#799585](https://imslp.org/wiki/Special:ReverseLookup/799585)–[#799595](https://imslp.org/wiki/Special:ReverseLookup/799595). El solo [#799585](https://imslp.org/wiki/Special:ReverseLookup/799585) (403) y el ripieno [#799588](https://imslp.org/wiki/Special:ReverseLookup/799588) (220) vienen en archivos distintos. No se bajó el urtext EU Wb. 1357 ni la placa Schlesinger 1246.

Los pares no comparten hoja: el PDF trae la parte I y después la II, así que quedaron `Fagot 1` y `Fagot 2` (3 páginas cada uno), no `1y2`. El solo conserva las 8 páginas (la primera ya es música). Cornos y trompetas están solo en Fa: una silla, un PDF. Violoncello y contrabajo comparten un PDF y son dos filas. Se recortó la portada tipográfica suelta (y la hoja en blanco del score); la primera hoja grabada se conserva. **17 PDFs** → **18** filas (antes 12, sin fagot ni score en `obras_particellas`).

El trigger dejó `instrumentacion` = `Fg - 2.2.0.2 - 2.2.0.0 - Perc - Str`. Cero filas en `repertorio_obras`, seating y arcos. Seed `supabase/seed_weber_fagot_op75_sync.sql`.

- [x] Score de Descargas como SCORE canónico; fagot solo y fagotes 1 y 2 en la 2337
- [x] PDFs `%PDF-` y tamaño > 0
- [ ] El trigger SQL rotula un solo timbal como `Perc`; `calculateInstrumentation` diría `Timp`

---

### Completado (2026-09-24) — Lalo, Sinfonía española, Op. 21 (solo catálogo)

Obra nueva **3648** (`Sinfonía española`, Lalo, Édouard). Allegro Appassionato op.27 (**3024**) no se tocó. Carpeta [Para acomodar](https://drive.google.com/open?id=1ctPxdJcuRxwuO75GZgExyQUWHWa3fBM3) `Lalo, E. - Sinfonía española, Op. 21` (mismo inicial que `Lalo, E. - Allegro Appasionato` en ORQUESTA). `link_drive` apunta ahí; no se copió a Archivo.

No había un set con score y partes de la misma placa. Se bajó, en dominio público (V/V/V):

| Pieza | Edición | IMSLP | Descargas (snapshot) |
|-------|---------|-------|---------------------:|
| Full score | Eulenburg / Kalmus cat. 267 | [#111388](https://imslp.org/wiki/Special:ReverseLookup/111388) | 16853 |
| Partes de orquesta (una placa) | Breitkopf Orch.B. 2836, reimpresión Kalmus | #43358–43369 y #26566 | 62206 (suma de los 13 PDF) |
| Violín solo (otra edición) | Durand placa D.S. & Cie. 2051 | [#239340](https://imslp.org/wiki/Special:ReverseLookup/239340) | 41164 |

No se bajaron el score Durand (7402), los arreglos de piano, los cornos Gignoux (CC BY-NC-SA, `!N`) ni las trompetas en Sib de otra placa. Los 15 PDF elegidos bajaron; ninguno quedó bloqueado.

**20 PDFs** canónicos (`1y2`, no `1-2`) → **29** filas en `obras_particellas`, incluido **Violín Solo** (`es_solista`). Las hojas compartidas se expanden (flauta, oboe, clarinete, fagot, corno, trompeta, trombón 1y2). Triángulo y tambor comparten un PDF y son dos filas. Página 1 de cada escaneo es música: no había portada IMSLP que recortar. Seed `supabase/seed_lalo_symphonie_sync.sql` aplicado en el proyecto linked. Cero filas en `repertorio_obras`, seating, arcos, ajustes y placeholders. No quedó en ningún programa, gira, bloque ni playlist.

- [x] PDFs `%PDF-`, tamaño > 0, incluido el violín solo
- [x] Obra 3648 solo en catálogo
- [ ] Cornos: el PDF cambia de tudel (I/II en Re y Fa; III/IV en Sib y Fa); el nombre de archivo es `Corno F`
- [ ] Clarinete: IMSLP marca Sib y La; el encabezado impreso empieza «in B»
- [ ] Trompetas impresas en Re; el slot de BD es Trompeta 1 y 2
- [ ] Duración `NULL` (IMSLP indica 30–35 min, sin segundos). El trigger de instrumentación dejó `Vn - 3.2.2.2 - 4.2.3.0 - Perc.x3 - Hp - Str`

Scripts: `scripts/lib/laloSymphonieCatalog.mjs`, `scripts/process-lalo-symphonie-local.mjs`, `scripts/generate-lalo-symphonie-sync.mjs`.

---

### Completado (2026-09-25) — Glière, Concierto para corno, Op. 91 (obra 3649)

Obra ya existente **3649** (`Concierto para Corno en Si bemol mayor`, Glière, Reinhold). No se creó otra. El participante de Jorge Fidel Montoya Vasquez en La Fuerza del Legado sigue en `repertorio_obras` **651** (bloque «Concerto Competition» de la gira 13). No se tocaron votos, ventanas ni otros participantes.

El usuario declaró la obra de dominio público en esta jurisdicción (IMSLP la marca Non-PD US y EU). La edición vinculada es el manuscrito IMSLP #903959–#903985 (27 PDFs, una silla por archivo salvo percusión compartida). Página 1 de cada escaneo ya es música. No hay score ni corno solo en ese juego, así que el orgánico no lleva prefijo de solista. Triángulo/tambor y platillos/bombo siguen siendo un PDF y dos filas.

Mitteldorf/Maximov (score, corno solo, `1y2`, pandereta y el resto de esa edición) quedó en [Versión alternativa](https://drive.google.com/open?id=1hzPmB4p9qQ2dv1z1J6jIh9kZvIEeb0dZ), dentro de la carpeta de la obra. Esos PDF no tienen fila en `obras_particellas`. Un reproceso no los vuelve a copiar a la raíz ni a sembrar.

Carpeta [Para acomodar](https://drive.google.com/open?id=12BFnGYyChrYaLv7UEk3736mP4Nt9JUD8). **27 PDFs** de la raíz → **29** filas. `link_drive` sigue apuntando a esa carpeta, no a la subcarpeta. El trigger dejó `instrumentacion` = `3.2.2.2 - 3.2.3.1 - Perc.x5 - Hp - Str` (`calculateInstrumentation` diría `Timp.+4`). Seed `supabase/seed_gliere_corno_op91_sync.sql`.

- [x] PDFs manuscritos `%PDF-`, tamaño > 0, sin score ni corno solo
- [x] Obra 3649 revinculada solo al manuscrito; Montoya sigue en `repertorio_obras` 651
- [x] Mitteldorf/Maximov en «Versión alternativa», sin filas
- [ ] El trigger cuenta el timbal dentro de `Perc.x5`

Scripts: `scripts/lib/gliereCornoCatalog.mjs`, `scripts/process-gliere-corno-local.mjs`, `scripts/generate-gliere-corno-sync.mjs`.

---

### Completado (2026-09-29) — Villa-Lobos, Cuarteto de Cuerdas Nro. 1, W099 (solicitud 3650)

Obra ya existente **3650**. Pasó de `Solicitud` a **Oficial** al vincular Drive y las 4 particellas. Ya estaba en ECAS 04/26 (`repertorio_obras` **667**, bloque Repertorio); esa fila no se tocó. El título de programa quedó en español con los 6 movimientos de IMSLP.

Fuente: [String Quartet No.1, W099](https://imslp.org/wiki/String_Quartet_No.1,_W099_(Villa-Lobos,_Heitor)). Partes CC BY 4.0 (typeset Mvrasaki) [#608902](https://imslp.org/wiki/Special:ReverseLookup/608902)–[#608905](https://imslp.org/wiki/Special:ReverseLookup/608905). SCORE Southern 1953, placa 158-25, Complete Score [#327723](https://imslp.org/wiki/Special:ReverseLookup/327723) (`File:PMLP530411-Villa-Lobos_-_String_Quartet_No._1_(score).pdf`). IMSLP lo marca Non-PD US/EU; en esta jurisdicción (Sudamérica) se cargó. 25 páginas; la 1 ya es música (Cantilena, p. impresa 2) y la última cierra el VI. Saltando (p. impresa 26): **sin recorte de portada**. `link_drive` = carpeta en Para acomodar (**no** `copiar_carpeta_a_archivo`).

**5 PDFs** canónicos → **5** filas en `obras_particellas` (SCORE + 4 sillas). Duración `1173` s. Año 1946. Orgánico `Str` (el SCORE no suma sillas). Al pasar a Oficial se sincronizó Drive del programa ECAS 04/26 (`sync_repertoire_shortcuts`, `programId` 118).

- [x] PDFs `%PDF-`, tamaño > 0; 5/5 en Drive y en `obras_particellas`
- [x] Obra 3650 **Oficial**; `link_drive` = Para acomodar; `repertorio_obras` 667 intacto
- [x] SCORE Southern #327723 (25 p.), sin recortar portada

Scripts: `scripts/lib/villaLobosSq1Catalog.mjs`, `scripts/process-villa-lobos-sq1-local.mjs`, `scripts/generate-villa-lobos-sq1-sync.mjs`.

---

### Completado (2026-09-29) — Rutter, Suite para Cuerdas (obra 3196): nombres de números

En BD se habían perdido los nombres de los movimientos II y IV (quedaban `1. A-Roving` y `3. O waly waly`, con huecos). La obra no está en IMSLP (copyright). Nombres restaurados desde el [catálogo oficial de John Rutter](https://johnrutter.com/music/printed-music/catalogue/suite-for-strings) (confirmado por Goodmusic GMCO022): I. A-Roving · II. I have a bonnet trimmed with blue · III. O waly, waly · IV. Dashing away with the smoothing iron.

`obras.titulo` pasó a HTML de programa (`<p>` + `<div>&nbsp; I. …</div>`), género en español, movimientos en inglés original. Mismo HTML en `repertorio_obras.titulo_concierto` **636** (gira 130 *Navidad Coral*). Particellas (Violín 1/2, Viola, Violoncello, Contrabajo) no tenían nombres de números; no se tocaron. No hay seed de esta obra que revierta el título.

- [x] `obras.id` **3196**, compositor Rutter, John (292)
- [x] Cuatro números restaurados; no se inventaron movimientos
- [x] Particellas intactas

---

### Completado (2026-09-28) — Sugerencia de vinculación 1:1 en ProgramSeating

- [x] Si en el roster visible hay **un solo** músico de un instrumento y en la obra hay **una sola** particella asignable de ese mismo `id_instrumento`, y esa parte sigue libre, la celda vacía muestra la sugerencia bombilla (chip ámbar + «Aceptar todas»). Misma regla para cualquier instrumento, no solo oboe.
- [x] Dos músicos del mismo id, o dos partes (`Oboe 1` / `Oboe 2`), no disparan esta regla. No pisa una sugerencia ya armada por propagación entre obras. Oboe y Corno Inglés siguen siendo ids distintos.
- [x] Spec viva: `docs/program-seating-smart-suggestions.md`. Función: `uniqueUnassignedInstrumentPartId` en `src/utils/seatingUniqueInstrumentSuggestion.js`.

### Completado (2026-09-29) — Para acomodar: Beethoven op. 103 y Weill op. 12

- [x] **Beethoven, octeto op. 103** (obra **3651**): 8 partes de viento + SCORE. Breitkopf / Beethoven Werke (IMSLP PMLP27872). Carpeta `Beethoven, L. - Octeto, Op. 103`.
- [x] **Weill, concierto para violín op. 12** (obra **3652**): 14 particellas + SCORE. Universal Edition U.E. 8340 (IMSLP PMLP659197). Flauta 2 lleva el piccolo; clarinetes Sib/La en la misma parte; batería en un solo PDF. Carpeta `Weill, K. - Concierto para Violín, Op. 12`.
- [x] `link_drive` queda en Para acomodar. Seed `supabase/seed_temporada_2027_octet_weill_sync.sql`.

---

### Completado (2026-09-30) — Villa-Lobos, Bachiana brasileira Nro. 9, W449 (obra 3654)

Obra ya existente **3654** (Heitor Villa-Lobos, compositor 348). No se creó otra. Sigue en `repertorio_obras` **674** (`id_repertorio` 87, bloque «Repertorio»); `titulo_concierto` es null, así que el programa toma `obras.titulo`. No se tocó esa fila ni la obra **3254** (solo el preludio, otra carpeta).

Fuente: [Bachianas brasileiras No.9, W449](https://imslp.org/wiki/Bachianas_brasileiras_No.9,_W449_(Villa-Lobos,_Heitor)). Partes de cuerdas IMSLP [#569700](https://imslp.org/wiki/Special:ReverseLookup/569700)–[#569705](https://imslp.org/wiki/Special:ReverseLookup/569705) (PMLP898487). El score dice «Para orquestra des vozes ou de cordes» (New York, 1945); este juego es el de cuerdas (violín I/II, viola, violonchelo, contrabajo) e incluye Prelúdio y Fuga. Viola y contrabajo: la página 1 es solo el título, sin música, y se excluyó. SCORE (20 p.), violines y violonchelo empiezan en música: sin recorte. `link_drive` = carpeta en Para acomodar (**no** `copiar_carpeta_a_archivo`).

Carpeta [Para acomodar](https://drive.google.com/open?id=13yY39hrqFNPyECR3J2oQ2y_twyhsK-pe), renombrada a `Villa-Lobos, H. - Bachiana brasileira Nro. 9`. **6 PDFs** canónicos `… - W449. Bachiana brasileira Nro. 9 - Villa-Lobos, H.pdf` → **6** filas en `obras_particellas` (SCORE + 5 sillas). Sin audio. Año 1945 y duración 540 s se dejaron como estaban. El trigger dejó `instrumentacion` = `Str`. Seed ejecutado en el proyecto linked: `supabase/seed_bachiana9_sync.sql`.

`obras.titulo` pasó de `<p>…</p><p>&nbsp;&nbsp;I. …</p>` al HTML de programa con `<div>&nbsp; I. …</div>`.

- [x] PDFs `%PDF-`, tamaño > 0; viola 4 p. y contrabajo 3 p. empiezan en «Vagaroso e Mistico»
- [x] 6/6 en Drive y en `obras_particellas` (ids 17302–17307), con `url_archivo`
- [x] Obra 3654 Oficial; `link_drive` = Para acomodar; `repertorio_obras` 674 intacto
- [ ] Obra 3254 sigue con 6 partes viejas del preludio en otra carpeta (`1Gx0CCc8mjJnETLIGCqjjqjHeUfzWP2kH`)

Scripts: `scripts/lib/bachiana9Catalog.mjs`, `scripts/process-bachiana9-local.mjs`, `scripts/generate-bachiana9-sync.mjs`.

---

### Completado (2026-10-07) — Piazzolla, Ave Maria (obra 3657) en gira 22

Obra nueva **3657** (`<p>Ave Maria</p>`, Piazzolla, Astor, compositor 264). Año 1984. La **1304** (`Ave María [cuerdas]`) quedó sin cambios. Arreglo de Orchestra Amici della Sabina: el score trae Solo + Vn1, Vn2, Va, Vc, Cb (Moderato, negra = 84). No hay movimientos en la partitura, así que el título de programa es solo la línea 1.

El zip `avemaria.zip` tenía nombres en japonés (`書き込みなし` = sin anotaciones). Página 1 de cada PDF ya es música: sin recorte. Dos scores del mismo contenido (grande, 7 p.; chico, 4 p.) quedaron en **una** fila SCORE con dos links. La parte solista impresa dice «Flauta» en Do y está anotada a mano «Para tromba»; el archivo del zip se llamaba Tp. Se cargó como **Trompeta Solo** (`es_solista`).

Carpeta [Para acomodar](https://drive.google.com/open?id=1piq7AZUPrIBZODd01_tm07awBo4ufsGZ) `Piazzolla, A. - Ave Maria`. `link_drive` apunta ahí (**no** `copiar_carpeta_a_archivo`). **8 PDFs** → **7** filas. El trigger dejó `instrumentacion` = `Tp - Str`. Seed `supabase/seed_piazzolla_ave_maria_sync.sql` ejecutado en el proyecto linked.

Quedó al final del bloque **Repertorio** de la gira **22** (`programas_repertorios` 88): `repertorio_obras` **681**, `orden` 5, **`excluir` = true**.

- [x] 8 PDFs canónicos en Drive, `%PDF-`, tamaño > 0
- [x] Obra 3657 Oficial; 7 particellas con `url_archivo`
- [x] Gira 22, bloque Repertorio, última fila, Excl. activo

Scripts: `scripts/lib/piazzollaAveMariaCatalog.mjs`, `scripts/process-piazzolla-ave-maria-local.mjs`, `scripts/generate-piazzolla-ave-maria-sync.mjs`.

---

### Completado (2026-10-20) — Piazzolla ×3 fagot solista (gira 138)

La solicitud combinada **#3663** (`Oblivion` / `Lo que vendra` / `Escualo`, estado `Solicitud`) se partió en **3 encargos** independientes **`Para arreglar`**. Arreglador estándar **Lema** (integrante **4340365**, compositor **198**), `fecha_esperada = 2026-10-31`, tag **Tango**, compositor **Piazzolla, Astor** (264). Brief conservado: fagot solista reemplaza solos de violín y toma protagonismo. **Sin mail** `encargo_arreglo`. Seed `supabase/seed_piazzolla_fagot_tres_encargos.sql` aplicado en linked.

Gira **138** *Concierto de tango (Piazzolla y mas)* — bloque Repertorio (**110**).

| id | Título | Año | Dur. | Refs archivo |
|---:|--------|----:|-----:|--------------|
| **3663** | Oblivion (era la combinada) | 1982 | 240s | 1019, 1512 + YouTube |
| **3666** | Lo que vendrá | 1954 | 240s | 1105, 1108 |
| **3667** | Escualo | 1979 | 210s | 1517, 3550 + YouTube |

- [x] #3663 convertida a Oblivion; #3666 y #3667 creadas
- [x] Las tres en repertorio 110 (órdenes 2–4)
- [x] Lema + Piazzolla + Tango + refs; sin mail

---

### Completado (2026-10-26) — ES 04/26 gira 129 (Música Argentina y Latinoamericana)

Fuente local `C:\Users\marti\Downloads\ES`. Bloque existente **Repertorio** (`programas_repertorios.id=99`). No se duplicó el bloque. Alberdi (3 Minués) quedó fuera del programa. **Niebla** (3232) y **Fiesta Criolla** (2925) ya estaban en archivo: solo se vincularon (sin re-subir PDFs). Duraciones de programa aplicadas (Niebla 180s; Fiesta Criolla 900s).

| orden | id | Obra | Partes | Notas |
|------:|---:|------|------:|------|
| 1 | **3668** | Miniatura Op. 31 Nº 3 (Williams) | 6 | SCORE + Str |
| 2 | **3232** | Niebla en la Pampa (Williams) | 6 | ya en archivo |
| 3 | **3669** | Ave Maria (Barbieri, A.M.) | 1 | SCORE coro SATB |
| 4 | **3670** | Minué en Fa mayor (Esnaola) | 6 | SCORE + Str |
| 5 | **3671** | Andante Appassionato Op. 2 (Soro) | 1 | Piano; pendiente arr. cuarteto |
| 6 | **3672** | Danza Cubana Nro. 2 (Cervantes / Montgomery) | 5 | solo partes Str |
| 7 | **3673** | Retablo (Revueltas / Aponte Cupido) | 6 | voz en SCORE |
| 8 | **3674** | Oblivion (Piazzolla / Kremer) | 2 | SCORE + Violín Solo |
| 9 | **2925** | Fiesta Criolla (Gómez Carrillo) | 14 | ya en archivo |

`link_drive` de las 7 nuevas apunta a carpetas en [Para acomodar](https://drive.google.com/drive/folders/10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI) (**no** `copiar_carpeta_a_archivo`). Seed `supabase/seed_es129_sync.sql` ejecutado en el proyecto linked.

- [x] 27 PDFs canónicos en Drive (7 carpetas nuevas)
- [x] 9 filas en `repertorio_obras` 99, órdenes 1–9
- [x] Compositores/arregladores nuevos: Barbieri, Cervantes, Montgomery, Aponte Cupido, Kremer

Scripts: `scripts/lib/es129Catalog.mjs`, `scripts/process-es129-local.mjs`, `scripts/generate-es129-sync.mjs`.

**Archivo sin repertorio:** Alberdi **3675** `Tres Minués` (arr. Garberi, cuarteto). Carpeta [Para acomodar](https://drive.google.com/open?id=1mTPYO_ksrJeJ6pGz-HmeWBuHoAeCsWe_) — 5 PDFs (SCORE + Vn1/Vn2/Va/Vc). Seed `supabase/seed_es129_alberdiMinues_sync.sql`. No está en `repertorio_obras` 99.

---

### Completado (2026-10-26) — Bragato, Ritmos de Malambo (archivo)

Fuente `C:\Users\marti\Downloads\Bragato.pdf` (manuscrito escaneado, 35 pp.). Obra nueva **3676** `<p>Ritmos de Malambo</p>`, José Bragato, año 1983, `instrumentacion` Str. Carpeta [Para acomodar](https://drive.google.com/open?id=1My1eOrPDC8xOyk9CMfL4vS3eXunN8nzg) — **6 PDFs** (SCORE 1–15 + Vn1/Vn2/Va/Vc/Cb). Seed `supabase/seed_bragato_malambo_sync.sql` aplicado linked. Sin `repertorio_obras`.

Scripts: `scripts/lib/bragatoMalamboCatalog.mjs`, `scripts/process-bragato-malambo-local.mjs`, `scripts/generate-bragato-malambo-sync.mjs`.

---

### Completado (2026-10-27) — Holst, Beni Mora, Op. 29 Nro. 1 (obra **3677**)

Obra nueva **3677**. Carpeta [Para acomodar](https://drive.google.com/open?id=175I0QA_nwzGtHCgghTQjVpz9Vglpi7HP): 16 IMSLP → **25 PDFs** / **30 particellas** (`3.3.2.2 - 4.3.3.1 - Timp.+1 - Hp - Str`). SCORE: portada p.1 recortada; **sin** inspección página a página (no hay otras partes mezcladas). Seed `supabase/seed_beni_mora_sync.sql` aplicado linked.

Scripts: `scripts/lib/beniMoraCatalog.mjs`, `scripts/process-beni-mora-local.mjs`, `scripts/generate-beni-mora-sync.mjs`. Renamer: `Trompeta A 1y2` / `Trompeta A 3` / `Viola 1` / `Viola 2`.

---

### Completado (2026-10-27) — Beethoven, Obertura Las Criaturas de Prometeo, Op. 43 (obra **3678**)

Obra nueva **3678**. Solo la **obertura** (no el ballet completo). Score Werke plate B.25 (#395333). Partes Breitkopf Orch.B. 4482 / Kalmus (#48657–65, #20068–69, #26222; sin #23756 ni #48664). Carpeta [Para acomodar](https://drive.google.com/open?id=1bQTBvmzcugtZ2YE8HM-LToKO0nLWnH85): **25 PDFs** → **19** filas (`2.2.2.2 - 2.2.0.0 - Timp - Str`; trigger muestra `Perc`). Clarinete/Corno/Trompeta: Do + Sib/Fa en la misma silla (2 links). Seed `supabase/seed_prometheus_ov_sync.sql` aplicado linked.

Scripts: `scripts/fetch-prometheus-ov-imslp.py`, `scripts/lib/prometheusOvCatalog.mjs`, `scripts/process-prometheus-ov-local.mjs`, `scripts/generate-prometheus-ov-sync.mjs`. Renamer: `Clarinete C`, `Corno C`, `Trompeta C` / `Trompeta Bb`.

---

### Completado (2026-10-27) — Lote deuda Para acomodar (orquestales + cámara + SCORE-only)

Process OCR → canónicos (`loteOrquestalesCatalog.mjs` + `process-lote-orquestales-local.mjs`) y seed linked `seed_lote_deuda_sync.sql`.

| Obra | id | PDFs→filas |
|------|---:|------------|
| Onslow Quinteto Op. 68 | **3679** | 6→6 |
| Liszt Tasso S. 96 | **3680** | 34→34 (también #3067 con otro Drive) |
| Rimsky-Korsakov Sherezade Op. 35 | **3681** | 32→32 (+ trombones alt. en subcarpeta) |
| Chausson Sinfonía Op. 20 | **3682** | 24→33 (`1y2`) |
| Dvořák Carnival Op. 92 | **3683** | 30→30 |
| Stravinsky Sinfonía Op. 1 | **3684** | 32→32 |
| Borodin Danzas Polovtsianas | **3685** | 33→33 |
| Mahler Sinfonía Nro. 4 | **3686** | 38→38 |
| Holst Hammersmith [banda] | **3687** | 23→27 (`1y2`; falta `Barítono BC` en matcher) |
| Honegger / Reger / Schoenberg Op.31 / Hammersmith orq. SCORE | **3688–3691** | SCORE-only → PDF **suelto** en raíz Para acomodar |
| Beethoven / Khym Sonata Op. 17 (quinteto) | **3692** | SCORE IMSLP #607394 (Tremblay) en carpeta propia; sin partes separadas en IMSLP; arreglador Khym |
| Beethoven Op.29 / 9·2 / 18·2; Mozart K.157; Puccini Crisantemi; Grieg Holberg; Schoenberg Op.4 | **3693–3699** | cámara |
| Williams Op.15 | **3700** | 27→27; `link_drive` provisional = raíz Para acomodar (carpeta aún no listada por Drive API) |

Previos: Beni Mora **#3677**, Prometheus OV **#3678**.

**No en IMSLP (restante):** Guarnieri *Tres danzas*.

### Completado (2026-10-30) — Archivo-para-organizar → Para acomodar

Lote desde `H:\Mi unidad\Archivo - para organizar` (copia + rename canónico; **sin** `copiar_carpeta_a_archivo`). Bandas GEREZ incluidas.

**Omitidos (duplicado ya en Archivo/BD):** Falla *Homenajes* (#3529, 31 PDFs), Back to the Future, Avatar banda, Indiana Jones, Take Five, Chicago, Sabre Dance, Jurassic Park Williams/Lema/Sweeney, Misión Imposible Lema (#3603), Across the Stars, Huayno del Diablo.

**Cargadas a Para acomodar (34 carpetas):** Queen-Ribero Compilado; Hook Neverland; Jurassic Mundo Perdido; Jurassic Highlights (Custer); Misión Imposible Custer; Macondo/Leon Bambuco/Rozo Obertura+Intermezzo/Maculelê/Pollera Colora [banda]; Vieuxtemps I + Saint-Saëns II–III; Phantom Menace; Hirdaith; Strauss Don Juan; Orff O Fortuna; Espel (Otra Latitud, Vidala, Salir al Ruedo, Fabi); Retamosa (Años de Soledad, El día…, Reminiscencia, Toda Mi Vida, Concertango I/III); Nicoletti (Qhapaqkunap, Bishmaia, Lonquen); El Secreto (La Cancha, La Duda, Retiro Obelisco); Vientos de Agua.

Scripts: `archivoParaOrganizarCatalog.mjs`, `process-archivo-para-organizar-local.mjs`, `generate-archivo-para-organizar-sync.mjs`. Seed: `supabase/seed_archivo_para_organizar_sync.sql` (usuario ejecuta en Supabase). Mejoras matcher: Clarinete/Trompeta `en Bb N`, Corno `1 y 2`→`1y2`, Percusión N, Saxo Alto/Barítono, mojibake ó.

- [x] Copia+rename local 34 obras en Para acomodar
- [x] Seed linked ejecutado (`seed_archivo_para_organizar_sync.sql`) → obras **#3707–#3740**
- [x] (2026-11-03) Fase 1 de limpieza total de `Archivo - para organizar` (solo decisiones, sin cargar): inventario recursivo + cruce con BD/Para acomodar/Archivo General → HTMLs en Descargas (`archivo_para_organizar_carga.html` + 7 fases `_f1…_f5`). Scripts temporales `scripts/_tmp_inventory_para_organizar.mjs`, `_tmp_build_archivo_para_organizar_carga.mjs`, plantilla `_tmp_archivo_para_organizar_carga_template.html`. **Pendiente:** el usuario exporta las decisiones por fase → fase 2 (procesar/cargar con para-acomodar-particellas).
- [x] Paginación en `manage-drive` `list_folder_files` (antes tope 100; Para acomodar ~146)
- [x] (2026-11-03) Filtro de **completitud** en los HTMLs de decisión: solo se marcan por defecto obras **completas** (≥1 PDF SCORE + ≥1 PDF de parte; SCORE+partes en un mismo PDF cuenta como ambas). Incompletas (sin SCORE, sin partes, sin PDFs) y comprimidos sin listado (`incompleto_o_desconocido`) arrancan **desmarcadas**; se pueden tildar a mano. Nuevo filtro «Completitud», botón «Desmarcar incompletas», chips `SCORE n / partes n`, y columnas `completitud`/`n_score`/`n_partes` en el export. localStorage pasó a `…_v2_` (migra v1 descartando marcas manuales sobre incompletas). Resultado: 380 candidatos → 188 completas / 192 incompletas+desconocidas; marcadas por defecto 212 → 112 (105 nuevos completos). El inventario ahora guarda `pdfNames`/`pdfEntries`.
- [x] Patch urls Drive (`patch_archivo_para_organizar_drive_urls.sql`) — 34/34 con carpeta propia
- [x] (2026-11-18) Para acomodar archivado según orgánico: **210** carpetas movidas (mismo id de Drive, `link_drive` intacto). `Str` → `CUERDAS` (50); `Str`+vientos o `Str`+Perc → `ORQUESTA`; cuarteto/quinteto de vientos → `VIENTOS\MADERAS`; bronces → `VIENTOS\BRONCES`; combo con sax/teclado → `BIG BAND`; `[banda]` y octeto → `VIENTOS`. Quedaron en Para acomodar las 3 Spatocco (ya había copia en `ORQUESTA`) y 15 sin un orgánico único (conciertos de viola/violín sin fila clara, Choclo/Escualo/Oblivion/Lo que vendrá/María/Nostalgias con varias versiones, Ave Maria `Ch`, Soro `Key`, Beethoven-Khym sin instrumentación). Criterio en `.cursor/skills/para-acomodar-particellas/SKILL.md`.

### Completado (2026-10-27) — Leng *La muerte de Alsino*

RAR `Downloads/Leng-La muerte de Alsino.rar` → carpeta canónica Para acomodar (26 PDFs ya separados; sin split IMSLP). Seed linked `seed_leng_alsino_sync.sql`.

| Obra | id | PDFs→filas | Orgánico |
|------|---:|------------|----------|
| Poema sinfónico La muerte de Alsino | **3703** | 26→34 (`1y2`/`3y4`) | `4.3.3.2 - 4.3.3.1 - Timp.+3 - Hp - Str` |

Drive: https://drive.google.com/open?id=1-egbR4saDe6Lj7eQYyGZzBcPc4Kks-rV  
Scripts: `lengAlsinoCatalog.mjs`, `process-leng-alsino-local.mjs`, `generate-leng-alsino-sync.mjs`.  
Notas: `Trombón bajo o Tuba` → `Tuba`; `Tamtam` → `Perc Gong` (fix rename: tam-tam ya no cae en Platillo); matcher Ob EH → `06b` Corno Inglés (acento).

- [x] Leng Alsino en Drive + BD

### Completado (2026-10-27) — Beethoven Op. 130 + Cavatina

Edición **Gory** (IMSLP #22856 score + #29072–75 partes; más descargas y set Vln1/2–Vla–Vc).

| Obra | id | Notas |
|------|---:|-------|
| Cuarteto Nro. 13 en Sib mayor, Op. 130 | **3701** | 5 PDFs (SCORE + 4); 6 movs. incl. Finale Allegro |
| Cavatina. Adagio molto espressivo (del Op. 130) | **3702** | Recorte mov. **V** (no el Finale): SCORE p.45–47; Vln1/2 p.17; Vla p.16–17; Vc p.16 |

Scripts: `fetch-beethoven-op130-imslp.py`, `lib/beethovenOp130Catalog.mjs`, `process-beethoven-op130-local.mjs`, `generate-beethoven-op130-sync.mjs`. Seed linked `seed_beethoven_op130_sync.sql`.

- [x] Onslow + orquestales (Tasso, Scheherazade, Chausson, Carnival, Borodin, Stravinsky, Mahler 4)
- [x] Seeds Hammersmith + cámara + SCORE-only + Williams (linked)
- [x] `duracion_segundos` en #3677–#3700 (youtube-search + fallback catálogo; Onslow/Reger vía fallback)
- [x] Inventario Excel descargable `Downloads/lote-para-acomodar-2026-10-26_27.xlsx` (completas / solo SCORE / no en IMSLP) para corregir col. G del control
- [x] SCORE-only #3688–3691: PDFs sueltos en raíz Para acomodar; `link_drive` → raíz
- [x] Beethoven/Khym Op.17 quinteto (#3692): SCORE #607394 en carpeta; título + arreglador; sin partes en IMSLP
- [x] Beethoven Op.130 completo (#3701) + Cavatina (#3702)
- [ ] Williams #3700: actualizar `link_drive` al id real de carpeta cuando File Stream lo suba
- [ ] Hammersmith: instrumentar `Barítono BC` en matcher/catálogo

Scripts: `scripts/lib/loteOrquestalesCatalog.mjs`, `scripts/process-lote-orquestales-local.mjs`, `scripts/lib/loteDeudaSeedMeta.mjs`, `scripts/generate-lote-deuda-sync.mjs`, `scripts/lib/extract_pdf_pages.py`.




### Completado (2026-11-03) - Navidad (RAR Downloads): Dulce Navidad + El Burrito Sabanero
- **Oh, Dulce Navidad (White Christmas), para Orquesta y Coro** - obra **3878** (Berlin; arr. Celso Torres Mora, id 507). 24 particellas (SCORE + 23). Drive `1EWlOTbIjUSpek6Awd1AJAK9plj6rDidj`. Fl. 1, Ob. 1-2 y Fg. 1-2 vienen rotuladas "Navidad Blanca" (versión previa); faltan Flauta 2, Clarinetes y voces sueltas. Distinta de obra 1165 (otro arreglo, arr. 418).
- **El Burrito Sabanero, para Orquesta y Coro** - obra **3879** (Hugo Blanco, compositor nuevo; arr. Yimi Giraldo, id 881, Orquesta EAFIT). 27 particellas (SCORE + Coro + 25; `Partes.pdf` de 39 págs. recortado por título/instrumento). Drive `1d6g34ST_DZPjyR-9VobDxkRM6om-JMy3`.
- **Etiqueta Navidad**: `palabras_clave` id 43 + fila en `obras_palabras_clave` (`id_obra`, `id_palabra_clave`); aplicada a 3878 y 3879 con `buildSeedSql({ tagName: "Navidad" })`.
- RAR extraídos con `tar` (bsdtar; sin 7-Zip). Scripts: `scripts/process-navidad-rar-local.py`, `scripts/generate-navidad-rar-sync.mjs`, seed `supabase/seed_navidad_rar_sync.sql` (ya ejecutado en linked).

### Completado (2026-11-25) — Shostakovich, Sinfonía de cámara Op. 110a (obra **3894**)

Obra ya existente. Seis PDF (SCORE + Violín 1, Violín 2, Viola, Violoncello, Contrabajo), nombre `Instrumento - Sinfonía de cámara - op.110a - Shostakovich, D.pdf`. Orgánico `Str`. Carpeta movida a `CUERDAS` ([Drive](https://drive.google.com/open?id=105sbpfKd_UR15U5ty1eEPVhauNLIEjt9)); el id no cambia.

Título de programa con los cinco movimientos del cuarteto n.º 8. Barshai queda arreglador (id 891), Shostakovich compositor (id 307). Duración 24:17 y YouTube de la Norwegian Chamber Orchestra (Terje Tønnesen), grabación completa del arreglo. Año 1960.

Scripts: `shostakovich110aCatalog.mjs`, `process-shostakovich-110a-local.mjs`, `generate-shostakovich-110a-sync.mjs`. Seed `supabase/seed_shostakovich_110a_sync.sql`.

### Completado (2026-11-25) — Purcell, Come, ye sons of art, Z.323 (obra **3906**)

Obra ya existente (solicitud, Temporada 2027 P17). Se reemplazó el título «(selección)» por la oda completa, nueve números de la ficha IMSLP. Score de Calebe Barros (2021), el único tipográfico de la obra entera: `SCORE - Come, ye sons of art - Z.323 - Purcell, H.pdf`. Orgánico `0.2.0.0 - 0.2.0.0 - Timp - Key - Str + Coro` (escrito después del INSERT: el trigger ignora SCORE). Carpeta movida a `ORQUESTA` ([Drive](https://drive.google.com/open?id=1_6alYgj4y4zyYafUyUzGcvUJnPJIufht)).

IMSLP no tiene particellas de esa edición. Las únicas partes de la ficha son la Sinfonia (n.º 1) de Martin Straeten, con su propio score de un movimiento; no se mezclaron. Duración 26:01 y YouTube del Croatian Baroque Ensemble (Zagreb, 2015), grabación completa. Año 1694. Sigue en estado Solicitud.

Scripts: `purcellZ323Catalog.mjs`, `generate-purcell-z323-sync.mjs`. Seed `supabase/seed_purcell_z323_sync.sql`.

### Completado (2026-11-25) — Rodrigo, Concierto de Aranjuez (obra **3919**, alquiler Schott)

Obra nueva, estado Oficial, no agregada a ningún programa. 20 PDF del alquiler Barry/Schott: SCORE, maderas, 2 cornos, 2 trompetas, cuerdas, guitarra solista y reducción de piano. Nombres `Instrumento - Concierto de Aranjuez - Rodrigo, J.pdf` (sin número de catálogo). Flauta 2 dobla piccolo y Oboe 2 dobla corno inglés, cada uno en una sola particella. Orgánico `Gtr - 2(Picc).2(E.H.).2.2 - 2.2.0.0 - Str` (la reducción no entra). Carpeta movida a `ORQUESTA` ([Drive](https://drive.google.com/open?id=1QX7YZyA1_b74zuMhGDBt7pC8jPmTnZjd)).

Cuerdas: la copia con márgenes recortados. No se archivó «Cuerda sin recortar». Duración 21:37 (John Williams, Philharmonia, Frémaux, Sony 1984). YouTube: Williams y Barenboim, Waldbühne 1998. Año 1939.

Scripts: `aranjuezCatalog.mjs`, `process-aranjuez-local.mjs`, `generate-aranjuez-sync.mjs`. Seed `supabase/seed_aranjuez_sync.sql`.

### Completado (2026-11-25) — Händel, And the Glory of the Lord (obra **3904**)

Recorte del coro [3] Chorus (La mayor, 3/4, cierra en Adagio) desde `CUERDAS\Händel, G.F. - Messiah` (obra 3643). Cuerdas: página 3 (incluye el final del aria anterior). Violoncello y Contrabajo: páginas 3–4, un PDF y dos filas. Órgano: páginas 2–3. Score del mismo Peters/Schering: páginas 17–23 (el [4] Accompagnato empieza en la 24). Coro: recorte del Klavierauszug Peters 4501, páginas impresas 10–15. Orgánico `Key - Str + Coro` (una silla, sin headcount). Carpeta en `CUERDAS` ([Drive](https://drive.google.com/open?id=1PXj50RBWF1Wezl1yO7MbipYRfxVuCOzR)). Seed: `supabase/seed_messiah_schering_score.sql` (aplicado).

Duración 2:57 (Marriner, Academy of St Martin in the Fields, Decca 1976, solo este coro). Año 1741. Sigue en estado Solicitud. No hay YouTube de ese movimiento con fuente identificable.

Scripts: `handelGloryCatalog.mjs`, `process-handel-glory-local.mjs`, `generate-handel-glory-sync.mjs`. Seed `supabase/seed_handel_glory_sync.sql`.

### Completado (2026-11-25) — Grieg, La mañana y La muerte de Åse (obras **3917** y **3918**)

Recortes por páginas enteras de la Suite 1 (obra 3497, Peters + corno Siemens). Si el movimiento no llena la página, entra la página completa.

| Obra | id | PDFs → filas | Orgánico |
|------|---:|--------------|----------|
| La mañana. Allegretto pastorale | **3917** | 17 → 20 | `2.2.2.2 - 4.2.0.0 - Timp - Str` |
| La muerte de Åse. Andante doloroso | **3918** | 5 → 5 | `Str` |

Programa 8 / Ecos del alma (repertorio 172; bloque renombrado 2026-12-09 desde «Repertorio»/nomenclatura previa «Programa 6»): la suite completa salió. Orden: 3917, 3918, Kol Nidrei, Kalínnikov. La suite 3497 sigue en el catálogo.

Páginas compartidas a propósito: contrabajo p.2 (cierra La mañana y sigue Åse) está en las dos obras. Trompetas: la única página de La mañana también trae «En la gruta del rey de la montaña». Cornos: páginas 1–2 del PDF conjunto (4 cornos en la misma hoja), un solo archivo `Corno F 1y2y3y4`.

Scripts: `griegPeerGyntCortesCatalog.mjs`, `process-grieg-peer-gynt-cortes-local.mjs`, `generate-grieg-peer-gynt-cortes-sync.mjs`. Seed linked `supabase/seed_grieg_peer_gynt_cortes_sync.sql`.

Nombres de PDF (2026-11-25): `Instrumento - Título - op.46 - Grieg, E.pdf`. El catálogo va después del título. Sin número de catálogo no se escribe `S/N`.

- [x] Recorte, Drive y seed
- [x] Programa 6 apunta a los dos recortes

### Completado (2026-11-18) — Strauss Jr., Éljen a Magyar!, Op. 332 (obra **3890**)

Obra nueva **3890**. Carpeta [Para acomodar](https://drive.google.com/open?id=1RvVVg82fu1UnZND27PujLCxp2QDMm-ZW) (antes `Nueva`). Edición Doblinger / Nischkauer, Diletto musicale 1049. IMSLP: mi menor, 1869, «1 polka» (sin lista de movimientos). Título: `Éljen a Magyar! Polka schnell en mi menor, Op. 332`.

7 PDFs → 7 particellas. Nombre: `Instrumento - Éljen a Magyar! - op.332 - Strauss Jr., J.pdf`. Orgánico de lo que hay: `Perc - Str`. Set incompleto: SCORE (18), Violín 1–2, Viola, Violoncello, Contrabajo y una percusión (caja, bombo y platillos en la misma silla). Faltan vientos, metales y timbales. `bajo.pdf` era el mismo contrabajo y se descartó.

Scripts: `scripts/lib/eljenMagyarCatalog.mjs`, `scripts/process-eljen-magyar-local.mjs`, `scripts/generate-eljen-magyar-sync.mjs`. Seed linked `supabase/seed_eljen_magyar_sync.sql`. Compositor existente Johann Jr. (id 323).

- [x] Split, rename canónico y carpeta en Drive
- [x] Seed ejecutado → obra **3890**

### Completado (2026-11-26) — Temporada 2027, sillas vacías

Obras sin PDF que igual necesitan seating y conteo. Seed `supabase/seed_temporada_2027_placeholders.sql` (aplicado en linked). `url_archivo` queda NULL. No se agregó nada a `repertorio_obras`. No se tocaron Beethoven triple **3898**, Wagner Idilio **3913** ni Aranjuez **3919**.

| Obra | id | Sillas | Qué representan |
|------|---:|-------:|-----------------|
| Brotons, Sinfonietta da camera | **3892** | 14 | Plantilla editorial: 14 músicos. `2(Picc).2.2.2 - 2.1.1.1 - Perc` |
| Mozart, Magnificat K.193 | **3905** | 16 | NMA: solistas SATB, 2 trompetas, 3 trombones, timbal, vn 1, vn 2, vc, cb, órgano y un marcador Coro. Cuerdas: una silla por parte, no por atril |
| Purcell, Z.323 | **3906** | 13 | SCORE de Barros conservado + 12 sillas (2 ob, 2 tpt, timbal, cuerdas, órgano, un Coro). `0.2.0.0 - 0.2.0.0 - Timp - Key - Str + Coro` |
| Stravinsky, Danses concertantes | **3912** | 24 | Schott: `1.1.1.1 - 2.1.1.0 - Timp - Str`, cuerdas 6·0·4·3·2 (6 violines, sin segundos) |
| Ripper, Matinas | **3915** | 15 | Jeanne **orquesta** 4-4-3-2-1 + oboe solista (`Ob - Str`). También existe quinteto 1-1-1-1-1; no se usó |

Sin sillas (no hay plantilla que no sea un invento):

- **3914** Coppola: estreno, sin partitura pública ni plantilla.
- **3910** Falú, suites: la selección no está confirmada.
- **3911** Falú, estreno: título sin confirmar, sin material.
- **3908** Rutter: derechos; no está definido si es piano u orquesta.

**3904** Händel Glory: cuerdas + órgano + SCORE + Coro (Klavierauszug 4501 recortado; sin headcount). **3894** Shostakovich: 6 partes reales (SCORE + 5 cuerdas); la nota dice que ya están cargadas. No se sumaron placeholders.

Coro en Mozart y Purcell: una sola silla marcador, no un headcount de cantantes. Mozart: no hay id Cantante Alto ni Cantante Bajo; el alto fue a Cantante Mezzo (**80**) y el bajo a Cantante Barítono (**38**).

Deuda resuelta (2026-12-01, migración `20261201111500_fix_instrumentacion_timp_label`): el trigger sumaba timbal+perc y lo formateaba como `Perc.xn`. Ahora `Timp` / `Timp.+n` si hay variante de timbal (nombre, instrumento **13a**/Timbales o abreviatura `Timp`/`Timb`). Paridad en `src/utils/instrumentation.js`.

### Completado (2026-11-26) — Contrafagot: nota `CFg` y prefijo `Fg Contrafagot`

La particella de contrafagot lleva `nota_organico` exactamente `CFg` (el chip del asistente de enlaces) y el PDF de Drive empieza por `Fg Contrafagot`, igual que el piccolo empieza por `Fl Piccolo`. El resto del nombre canónico no se mueve. `normalizeInstrumentLabel` devuelve `Fg Contrafagot` para contrafagot / contrafagote / contrabassoon, y también para un archivo que arranca `Fagot CFg` sin otro instrumento en el mismo nombre.

Obras tocadas (26 particellas): **3209**, **3298**, **3322**, **3323**, **3324**, **3325**, **3360**, **3488**, **3507**, **3634**, **3635**, **3636**, **3686**, **3708**, **3709**, **3720**, **3721**, **3722**, **3723**, **3734**, **3735**, **3737**, **3738**, **3739**, **3901**, **3916**. En **3901** el orgánico sigue `3.2.2.3(CFg)`. **3905** y **3912** no se editaron y siguen en `Timp`.

- [x] Nota `CFg` y nombre `Fg Contrafagot` en linked
- [x] Seeds y catálogos de esas obras alineados para que un re-run no vuelva al nombre viejo

### Completado (2026-11-30) — Lote navidad cuerdas (Drive `1bd02QkY2zEMPMd4sDCPjhxhL3QpO-cso`)

| ID | Título | Partes | Orgánico | Drive (CUERDAS) | Notas |
|----|--------|--------|----------|-----------------|-------|
| **3921** | Carol of the Bells, para Cuarteto de Cuerdas | 5 | `Str` | [1yKtIATfp7QM94KdwyQniyS8ArD1mx4J8](https://drive.google.com/open?id=1yKtIATfp7QM94KdwyQniyS8ArD1mx4J8) | Leontovych / arr. Naughtin |
| **3922** | Jingle Bells, para Cuerdas | 7 | `Str` | [1oh69oNAEfyskP7UgWy96p9JSf89B7m-D](https://drive.google.com/open?id=1oh69oNAEfyskP7UgWy96p9JSf89B7m-D) | Dos atriles Vn1 (·1 ·2) |
| **3923** | Palladio (I–III) | 6 | `Str` | [1u6ERxXloXl416YjEg4gfKWUF-1rjzxwr](https://drive.google.com/open?id=1u6ERxXloXl416YjEg4gfKWUF-1rjzxwr) | Jenkins; duración 960 s (Boosey 16′) |
| **3924** | Noche de Paz, para Cuarteto de Cuerdas | 5 | `Str` | [1vBYY2QQivCN_toemFI09tAhulTo-0iLX](https://drive.google.com/open?id=1vBYY2QQivCN_toemFI09tAhulTo-0iLX) | Gruber / arr. Kono (Free-scores) |
| **3925** | Deck the Halls, para Cuerdas | 6 (SCORE + 5) | `Str` | [1nEa4YR_ciD50FB2_XCv1KcUj7XwZAwiu](https://drive.google.com/open?id=1nEa4YR_ciD50FB2_XCv1KcUj7XwZAwiu) | Oficial; partes renombradas canónicamente (2026-11-30) |

Scripts: `scripts/generate-navidad-lote-sync.mjs`. Seed `supabase/seed_navidad_lote_cuerdas_sync.sql` (aplicado). Tag **Navidad**. Carpetas movidas a `CUERDAS`.

Asignadas a gira **171** *La Filarmonica Enciende la Navidad* (bloque repertorio **148**), junto con **3234** Canon en Re (Julayko), **970** A Christmas Festival [cuerdas] (Aburto) y **978** Navidad Blanca sencilla (Aibar). `sync_repertoire_shortcuts` OK.

### Completado (2026-11-30) — Borodin, En las estepas del Asia Central (obra **3926**)

Poema sinfónico 1880, 8:00. Plantilla inicial `2.2(EH).2.2 - 4.2.3.0 - Timp - Str` con sillas vacías. Primera en gira **201** *Horizontes del romanticismo ruso* (bloque **170**): orden 1; Sinfonía 2 (**3891**) y Concierto de Corno (**3649**) pasaron a 2 y 3.

### Completado (2026-12-03) — Borodin Estepas: PDFs IMSLP → Oficial (obra **3926**)
- Set tipográfico Richard Steele Bobo (CC0): SCORE + 23 partes ya separadas (IMSLP #1016329 / #1016445–#1016461 / #1016337–#1016342).
- Carpeta [Drive](https://drive.google.com/open?id=1GBslOuvf6ak4f2RS95pEC1SAS-YNHlF4) → `ORQUESTA\Borodin, A. - En las estepas del Asia Central` (**24** PDFs).
- Orgánico `2.2(EH).2.2 - 4.2.3.0 - Timp - Str`; Clarinete A; Corno/Trompeta F; `nota_organico=EH` en Ob EH. Título con *Allegretto con moto*; YouTube Svetlanov/USSR SO; 480 s.

| Script | Rol |
|--------|-----|
| `scripts/fetch-borodin-estepas-imslp.py` | Descarga IMSLP |
| `scripts/lib/borodinEstepasCatalog.mjs` | Metadata + wholes |
| `scripts/process-borodin-estepas-local.mjs` | Rename canónico |
| `scripts/generate-borodin-estepas-sync.mjs` | Seed `supabase/seed_borodin_estepas_sync.sql` |

- [x] Seed aplicado linked → Oficial con URLs
- [x] Carpeta archivada en ORQUESTA (id Drive estable)

### Completado (2026-12-01) — Tres solicitudes con carpeta (Danzón / Puttin / Christmas sexteto)

Solicitudes del día con `link_drive` ya cargado y 0 particellas. Copiadas a Para acomodar, renombradas canónicamente, seed a Oficial. Distintas de las obras Oficiales existentes (Danzón orquesta **3080**, Christmas Festival orquesta **1999**).

| ID | Título | Partes | Orgánico | Destino | Drive |
|----|--------|-------:|----------|---------|-------|
| **3927** | Danzón No. 2 [brass + perc] (Márquez / Van Hof) | 10 | `0.0.0.0 - 1.2.1.1 - Timp.+3` | `VIENTOS\BRONCES` | [1Xqb…](https://drive.google.com/open?id=1Xqbpxk_pJphZPdi2nO_4y87tpSk-WYlq) |
| **3928** | Puttin' on the Ritz [quinteto de bronces] (Berlin / Roberts) | 7 | `0.0.0.0 - 1.2.1.1 - Perc` | `VIENTOS\BRONCES` | [1NbY…](https://drive.google.com/open?id=1NbY4MuU4CPUAyvMoepYe_NKwOV6c5dMF) |
| **3929** | A Christmas Festival [sexteto] (Anderson) | 7 | `1.0.1.1 - 1.0.1.1` | `VIENTOS` | [17_e…](https://drive.google.com/open?id=17_eS02PNuBfRH79cLVZqcbGT0e3atrOR) |

- **3927**: brass (Hn, 2 tpt, tbn, tuba) + SCORE + perc 1–3 + timbal (las perc vienen del set orquestal). Sin split.
- **3928**: un PDF MuseScore 25 págs → split SCORE (2–8) + 5 bronces + Percusión/Finger Snap (24–25); se excluye portada p.1.
- **3929**: Fl/Cl/Bn/Hn/Tbn/Tuba + MASTER→SCORE; ya por instrumento.
- Fix `pdfPartsRenaming`: `Percusión` / `Percusión N` (antes `Perc Percusión`); `\bmaster\b` → SCORE.
- Fix trigger/JS instrumentación: variantes de timbal → `Timp` / `Timp.+n` (migración `20261201111500`).

| Script | Rol |
|--------|-----|
| `scripts/lib/solicitudes20261201Catalog.mjs` | Metadata + manifiesto Puttin |
| `scripts/process-solicitudes-20261201-local.mjs` | Flatten/split/rename local |
| `scripts/generate-solicitudes-20261201-sync.mjs` | Seed `supabase/seed_solicitudes_20261201_sync.sql` |

- [x] PDFs canónicos + carpetas movidas (id Drive estable)
- [x] Seed aplicado linked → Oficial con URLs
- [x] Trigger `Timp.+n` aplicado y backfill

### Completado (2026-12-01) — Palabras clave: Académico / Popular + específicos

Taxonomía de filtrado en Archivo (`palabras_clave` / `obras_palabras_clave`):

- **Académico** (id 69): paraguas de repertorio clásico/académico + forma cuando el título lo deja claro (`Sinfonía`, `Concierto`, `Obertura`, `Suite`, `Poema Sinfónico`, `Ballet`, `Oratorio`, `Aria`, `Cámara`, `Romanza`).
- **Popular** (id 8): paraguas de lo no académico (Tango, Folclore, Jazz, Rock/Pop y afines) **junto** al tag específico.
- Académico y Popular son **excluyentes** (0 solapes tras el sync).
- Unificación: asignaciones `Folklore` → `Folclore`; tag `poe` → `Poema Sinfónico`; ambos tags basura eliminados.

| Métrica | Antes | Después |
|---------|------:|--------:|
| Obras con ≥1 tag | 493 | **1517** (100%) |
| Sin tag | 1024 | **0** |
| Académico | 0 | ~854 |
| Popular | ~62 | ~611 |
| Tango | ~98 | ~193 |
| Folclore | ~35 | ~174 |

Scripts / seeds (aplicados linked):

| Archivo | Rol |
|---------|-----|
| `scripts/classify-obras-tags.mjs` | Clasificador principal (compositor + título) → `supabase/seed_obras_tags_academico_popular_sync.sql` |
| `scripts/classify-obras-tags-review-pass.mjs` … `pass4.mjs` | Cola incierta / revisión humana rápida |
| `supabase/seed_obras_tags_*_sync.sql` | INSERT idempotente `obras_palabras_clave` |

- [x] Crear `Académico`; unificar Folklore/poe
- [x] Backfill Popular/Académico sobre obras ya tagueadas
- [x] Pasada obra por obra + review passes hasta 0 sin tag
- [x] Seeds aplicados en proyecto linked OFRN

### Completado (2026-12-01) — Compositores en obras que no tenían

Había **53** obras sin fila `obras_compositores` con `rol = compositor`. Seed `supabase/seed_obras_sin_compositor_sync.sql` (aplicado linked):

- Reutilizó catálogo existente (p. ej. Muse, Nirvana, Estefan, Toquinho, Entraigas-Gallo, Ligeti/`György Ligeti`, Llamazares, Tradicional*, Varios, Lennon-McCartney, etc.).
- Altas nuevas: **Jobim, Antônio Carlos**; **de Moraes, Vinicius**; **Redding, Otis**; **Monkeypuzzle** (autor MuseScore de *Treasures of Stone*).
- Quedan **2** sin compositor confiable: **1183** *A dúo (Chamamé) - Cosquín 2023* (sin autor claro en título/Drive) y **3794** *Partida* (Informativo vacío).

### Completado (2026-12-08) — Kondo *Super Mario Theme Song* [cuarteto de vientos] (obra **3935**)

Fuente: `Downloads` (5 PDFs MuseScore Wind Quartet + 2 `.mscz`). Sin split/crop (partes ya sueltas). `link_drive` directo en [Para acomodar](https://drive.google.com/open?id=1fOz1Z021_8BPFFz50QJHmNNbedORU4Y1) (**no** `copiar_carpeta_a_archivo`). Compositor **Koji Kondo** (id 187); MuseScore sin arranger/meta. Orgánico `1.1.1.1 - 0.0.0.0`. `link_youtube` sigue `NULL`. Duración estimada **120 s** (tema de Kondo en Deezer, 2:00; no es el timing del cuarteto).

| Artefacto | Rol |
|-----------|-----|
| `scripts/lib/kondoMarioCatalog.mjs` | Manifiesto + `driveFolderId` |
| `scripts/process-kondo-mario-local.mjs` | Downloads → Para acomodar + rename canónico + `.mscz` |
| `scripts/generate-kondo-mario-sync.mjs` | Seed particellas desde Drive |
| `supabase/seed_kondo_mario_sync.sql` | INSERT obra + 5 particellas — **aplicado linked** |

- [x] 5 PDFs canónicos + 2 MuseScore en Para acomodar
- [x] Particellas con `url_archivo` Drive
- [x] Duración estimada 120 s (tema de Kondo, 2026-12-09). YouTube del arreglo sigue NULL.

### Completado (2026-12-09) — Duración estimada en repertorio propio sin IMSLP

Había **300** obras OFRN (no vinculadas a `imslp_catalog`) con `duracion_segundos` null o 0. Se cargaron **155**. No se usó la cuota de YouTube Data API.

| Fuente | Obras | Criterio |
|--------|------:|----------|
| Audio de Drive (`obras.audios`, ffprobe) | 10 | Duración real del mp3 adjunto |
| `link_youtube` ya cargado | 5 | `lengthSeconds` del video |
| Grabación de referencia (Deezer / iTunes) o duración publicada | 140 | Solo si el título coincidía; se descartaron movimientos sueltos cuando la ficha es la obra completa, y el match de *Messiah* que era solo «Comfort ye» |

Quedan **~145** sin duración: sin grabación identificable (Agri, Zalcman, Castiñeira, estudios de Retamosa, Fripp/LCG, etc.), título ambiguo (Interstellar, Chihiro, highlights de Jurassic, *Messiah* completo, suites de Romeo, octeto Beethoven Op. 103 — solo apareció un movimiento) o ficha abierta (compilado Queen, selección Troilo, suites por confirmar, estreno).

- [x] 155 `duracion_segundos` en linked (solo filas que seguían vacías)

### Completado (2026-12-09) — Bloques `Programa n` temporada 2027 (solo con PDF en Sheets)

Fuente: [Programas Sinfónicos y de Cámara 2027](https://docs.google.com/spreadsheets/d/1GGoNRGQYoXEjeZw0aiKM-xt30OXklSGD6B7ZkUeMvZI/edit?gid=0#gid=0) col. K. Criterio: renombrar `programas_repertorios.nombre` a `Programa n` **solo** si hay PDF; sin PDF el bloque queda `Repertorio`.

| Gira | Bloque |
|-----:|--------|
| 201 | Programa 1 |
| 202 | Programa 2 |
| 203 | Programa 3 |
| 204 | Programa 4 (igual Programa 2), Programa 5, Programa 6 (ya estaban; PDF FIMBA unificado) |
| 207 | Programa 8 |
| 205 | Programa 9 |
| 210 | Programa 12 |
| 211 | Programa 13, Programa 14 (ya renombrados) |
| 212 | Programa 15 |
| 213 | Programa 16 |
| 215 | Programa 18 |
| 216 | Programa 19 |

Sin renombrar (sin PDF): 206 Nostalgia, 208 Lhez, 209 Sombra y luz, 214/312 Música argentina, etc.

- [x] 10 renames `Repertorio` → `Programa n` en linked
- [x] 211 (13/14) y 204 (4/5/6) sin tocar

### Completado (2026-12-23) — Títulos artísticos y bloques 2027

Fuente: planilla *Programas Sinfónicos y de Cámara 2027* (col. Contexto) y PDFs 1 a 19. `programas.nombre_gira` usa el título artístico. En giras con un solo programa el bloque sigue `Programa n`. En giras con varios programas el bloque pasa a `Programa n · título`.

| Gira | `nombre_gira` | Bloques |
|-----:|---------------|---------|
| 202 | El viento tiene su propia voz | Programa 2 |
| 204 | Festival Internacional de Música Bariloche | Programa 4 · El viento tiene su propia voz; Programa 5 · Todo lo que vuelve; Programa 6 · El río de las cuerdas |
| 206 | La memoria de las cuerdas | Programa 7 |
| 208 | La música por venir | Programa 10 |
| 211 | Beethoven, dos siglos después | Programa 13 · Beethoven, dos siglos después; Programa 14 · El otoño de los adioses |
| 215 | La alegría de estar juntos | Programa 18 |
| 216 | La fiesta de las voces | Programa 19 |
| 312 | De boca en boca | Programa 17 |

- [x] Nombres de gira y bloques aplicados en linked (`20261223193000`, `20261223194500`)

### Completado (2026-12-24) — Schreker: material entregado por Jorge Lhez

Mail de Martín Fraile Milstein (24/12/2026): el material del Scherzo para cuerdas de Franz Schreker (programas 10 y 17) lo entregará Jorge Lhez. En WorkForm eso va en **Comentarios (Internos)** = `obras.comentarios`.

- [x] Obra de catálogo en `Solicitud` (compositor 2615) con esa nota interna (`20261224153000`)
- [x] En el repertorio de P10 (orden 1) y de P17 (orden 1) (`20261224200000`)

### Completado (2026-12-24) — Entregado → Oficial: Christmas Festival [bronces] y Río Negro [orgánico 4231]

Dos obras en `Entregado` (arreglador Lema). PDFs ya separados, sin split/crop. `link_drive` = carpeta original (id estable). Distintas de las versiones ya Oficiales.

| ID | Título | Partes | Orgánico | Destino | Drive |
|----|--------|-------:|----------|---------|-------|
| **3930** | A Christmas Festival [bronces] (Anderson / Lema) | 6 | `0.0.0.0 - 1.2.1.1` | `VIENTOS\BRONCES` | [1-W2a…](https://drive.google.com/open?id=1-W2aJ-UMlsERBBhlyqNec9PsxPbyLxb5) |
| **4051** | Río Negro [orgánico 4231] (Lema) | 15 | `0.0.0.0 - 4.2.3.1 - Perc.x2 - Key + Saxofón` | `BIG BAND` | [1My8…](https://drive.google.com/open?id=1My8MCHG3lOkk-kSuu3Zc8MmcNwTVorqk) |

- **3930**: SCORE + Tpt Bb 1/2, Corno F, Tbn, Tuba. Distinta de orquesta **1999** y sexteto **3929**. Duración **304 s** (MP3 de la carpeta). YouTube Fiedler / Boston Pops `kB9OTFqMCs4`. Tags Navidad + Académico. `link_imslp` ya cargado.
- **4051**: SCORE + Saxo Alto, 2 Tpt Bb, 4 Cor F, Tbn 1/2/Bajo, Tuba, Órgano, Perc Batería, Perc Congas. Distinta de **3049** y **3050**. Duración **276 s** (demo MP3). Sin grabación identificable en YouTube (`link_youtube` NULL). Tags Popular + Jazz.
- Audio con prefijo `AUDIO - …`. `.musx` se deja en la carpeta.
- Fix `pdfPartsRenaming`: `\bcongas?\b` → `Perc Congas` (antes caía en `Percusión` genérico).

| Script | Rol |
|--------|-----|
| `scripts/lib/entregado20261224Catalog.mjs` | Metadata + mapa de renombrado |
| `scripts/process-entregado-20261224-local.mjs` | Rename local + `--archive` |
| `scripts/generate-entregado-20261224-sync.mjs` | Seed `supabase/seed_entregado_20261224_sync.sql` |

- [x] PDFs canónicos + audio `AUDIO -`
- [x] Seed aplicado linked → Oficial con URLs
- [x] Carpetas movidas (id Drive estable)

## 12. Ciclo de Cámara II — Nueva Música Argentina (2026-12-10)

Spec completa: `docs/specs/ciclo-camara-nueva-musica-argentina.md`.

- [x] Catálogo `ciclo_camara_nma_obras` + RPC `ciclo_camara_nma_toggle` / `ciclo_camara_nma_ocupacion` + trigger de máx. 2 ensambles (linked).
- [x] Pestaña «Ciclo Cámara II» en `EnsembleCoordinatorView` y secciones NMA en `CuradoriaView`.
- [x] Chip «Ciclo NMA» en `RepertoireView` y `RepertoireWorkPickerModal` (consulta batch, `useCicloNmaObraMap`).
- [x] `RepertoireManager`: prop opcional `onDetailChange` y alerta ante rechazo del ciclo.
- [ ] Carga del catálogo (agente de datos) y verificación visual con datos reales.

## 13. Links de audio/video multi-link (2026-12-10)

`obras.link_youtube` (columna `text`, sin cambio de esquema ni migración) admite **uno o varios links**, uno por línea (`\n`). Al leer también se aceptan espacios, comas y `;` como separadores. Un único link se comporta igual que siempre.

- [x] Helper `src/utils/audioLinks.js` (`parseAudioLinks`, `getYoutubeVideoId`, `appendAudioLink`, `joinAudioLinks`…): tipos `youtube` (watch / youtu.be / embed / v / shorts / live; ignora `t=` y `&list=` si hay video), `youtube_playlist` (`list=` sin video → `embed/videoseries?list=`), `soundcloud` (`w.soundcloud.com/player/?url=`), `spotify` (`open.spotify.com/embed/{track|album|playlist|…}/ID`), `otro`. Test: `node src/utils/audioLinks.check.mjs`.
- [x] `WorkForm`: «Link Audio / Video» pasa a `textarea` (placeholder «Un link por línea (YouTube, SoundCloud, Spotify)»); la vista previa embebe el link elegido (botones «Link 1, 2…» si hay varios); las sugerencias de YouTube se agregan al final del campo.
- [x] `AudioLinksButton` (`components/repertoire`): un link → `<a>` a pestaña nueva; varios → menú (portal a `document.body`, `z-[100]`) «Link 1, 2…». Usado en `RepertoireManager` (2 lugares), `RepertoireWorkPickerModal` (tabla y tarjetas) y `CicloNmaCatalogRow` (cuando no hay audio reproducible).
- [x] Player de repertorio (`buildRepertoireAudioTracks`): cada video de YouTube = un track (varios movimientos = varios tracks seguidos, subtítulo «Link n»). SoundCloud, Spotify y playlists no entran al player (solo se abren como link).
- Deuda: la edge function `mails_produccion` interpola `link_youtube` crudo en un solo `<a>` (con varios links se rompe el href); `{link_youtube}` en plantillas de mail inserta el texto completo.

