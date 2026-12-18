# Spec: Localidad de ensamble

## Objetivo

Asociar cada ensamble a una localidad (tabla `localidades`) como sede/base del grupo.

## Modelo de datos

- Tabla: `public.ensambles`
- Columna: `id_localidad bigint NULL` → FK `localidades(id)` ON DELETE SET NULL
- Migración: `supabase/migrations/20260623120000_ensambles_id_localidad.sql`
- Ya existían (sin UI): `id_familia text` → FK `familia(familia)`.
- N:N cameratas: tabla `ensambles_cf` (`id_ensamble` + `id_ensamble_cf`, ambos FK a `ensambles.id`). Migración `20260927003058_ensambles_cf.sql`: backfill desde el FK único `id_ensamble_cf` y se dropea esa columna. Jazz Band es camerata seleccionable junto a CFVal/CFMon/CFMar. El staff carga; no se siembran membresías.

## UI

- [x] **Ensambles** (`EnsemblesView.jsx`): selector de localidad, **familia** (`id_familia`) y **cameratas CF multi-select** (`ensambles_cf`: CFVal/CFMon/CFMar/Jazz Band, solo no-cameratas) al editar cabecera (portal z-[100]); lectura en panel.
- [x] **Ensayos estándar (proyección):** en `EnsemblesView` chips de día/horario/lugar + pestaña editable (`EnsambleProyeccionEnsayosEditor`) leyendo `ensamble_proyeccion_ensayos` (misma plantilla que Gestión → Informes → Proyección). Locación: `LocationSelectWithCreate`.
- [x] **Ensayos de agenda 2027** materializados desde esa plantilla × tramos (`supabase/seed_ensayos_ensambles_proyeccion_2027.sql`); ES/CPAT excluidos (carga previa manual).
- [x] **Datos** (`DataView.jsx` → `UniversalTable`): columna `id_localidad` editable en pestaña Ensambles.
- [x] En el listado de integrantes vigentes, la tarjeta es informativa: la baja solo se carga desde el control **Cargar baja** o editando su fecha, nunca al hacer clic en el resto de la tarjeta.
- [x] Misma UX de baja (`BajaDateField` + `BajaDateModal` en `BajaDateControls.jsx`) en ficha de músico: membresías de ensamble (`EnsembleMembershipEditor`) y **Legajo → Fecha Baja** (`MusicianDocsSection`). El ícono de basura en membresías solo elimina el tramo (con `ConfirmDialog`), no carga baja.
- [x] **Personas** (`MusiciansView`, columna Ensambles Asignados): el clic abre `EnsembleMembershipModal` (portal `z-[100]`) con el mismo `EnsembleMembershipEditor` (alta, baja con fecha, históricos; la basura borra el tramo). El listado ya no ofrece el desplegable de tildes que cerraba el tramo en hoy o creaba un alta sin fecha elegida. Alta, actualización, borrado, cierre de tramos abiertos y la lectura de filas pasan por `ensembleMembershipService.js` (la ficha y el modal). «Agregar ensamble» solo está en los tramos vigentes; los históricos (`showAdd={false}`) se editan o se borran.
- [x] Al cargar **Legajo → Fecha Baja**, el modal ofrece cerrar también todas las membresías de ensamble abiertas usando exactamente la misma fecha. La opción viene **tildada por defecto** (se puede destildar) y valida que la baja no sea anterior al alta de ningún tramo.

## Coordinación → Ciclo de Cámara II

- [x] Pestaña «Ciclo Cámara II» y programas `Ciclo de Cámara II — %` visibles **solo** para `admin` en Coordinación (ocultos para coordinadores; Curaduría sin cambio).

## Coordinación → Proyección del año

- [x] Pestaña **«Proyección del año»** (`ProyeccionAnioGrid.jsx`): grilla **programa × ensayo** con filtro de fechas (`DateRangePicker`). **Año objetivo** = `getAnioProyeccion()` (p. ej. **2027**). **Default escritorio** (`defaultProyeccionDateRange`): 1ª/2ª mitad de ese año (corte 9/7; persiste si el usuario ya eligió rango). Presets: **Año 2027**, **Primera mitad 2027**, **Segunda mitad 2027**. **Un solo ensamble** activo.
- **Móvil (`max-width: 767px`)**: mismo criterio de fechas que escritorio (DateRangePicker en la cabecera de una línea; sin tope de cantidad de ensayos; solo programas que solapan el rango). Encabezado de **meses** con label corto sin año; columna Programa sticky angosta (`mes | nomenclador` + nombre recortado, ~6.5rem) y columna **Ens.** (cantidad) también sticky; sin íconos de fila/editar; tildes más grandes. [x] (2026-12-16)
- Filas = programas que involucran al ensamble (misma lista que Programas; Ciclo II solo admin). Colores de fila = `getProgramTypeColor(tipo)`. Convocatoria en proyección (`proyeccionConvocatoria.js`) **sin mezclar criterios**:
  1. **Grupo** (fila plena vs tenue): ENSAMBLE / FAMILIA / camerata CF − `EXCL_ENSAMBLE` (`classifyProgramaEnsambleConvocatoria`).
  2. **Tag `n integrantes convocados`** (solo si no hay grupo): conteo = integrantes del ensamble en el roster del programa, calculado **en bloque** por `src/utils/ensambleMembersOnPrograms.js` (`fetchMembersOnProgramRosters`: 4 queries — integrantes, `integrantes_ensambles`, `giras_fuentes`, `giras_integrantes` — y la misma regla que `fetchRosterForGira` en memoria; override ≠ ausente entra, EXCL_ENSAMBLE gana, base ENSAMBLE/FAMILIA estable, legajo activo en el rango). Ya no se arma el roster completo de cada programa. No alcanza mirar solo `giras_integrantes`: muchas giras no tienen filas ahí (entran por ENSAMBLE/FAMILIA de otro grupo).
- Perf: contexto de conflicto agenda filtra por tipos Sinfónico/Camerata; ensayos cache 5 min; convocatoria = fuentes en paralelo a la grilla + conteo en bloque **solo** para filas parciales. Misma técnica para decidir qué programas «por roster» entran en Coordinación → Programas (`filterProgramsWithMemberParticipation`). Riesgo: la regla está duplicada respecto de `fetchRosterForGira`; si cambia el motor del roster, actualizar `countMembersOnProgramRosters`.
- Columnas = ensayos tipo 13 del ensamble en el año, agrupadas por mes (día arriba, hora abajo). Icono editar → `IndependentRehearsalForm`. **Conflicto pleno** (`useEnsayosConflictoImpact`, sin Tutti-N): **toda la columna** en ámbar (`ENSAYO_CONFLICTO_BG`) + `IconAlertTriangle` en el header + tooltip con giras (mismo criterio Agenda: ENSAMBLE/familia/CF convocados, sin EXCL).
- Celda = tilde sobre `eventos_programas_asociados` (sin cambios de schema). Tildable desde el **1/1 del año** hasta `fecha_hasta` (no exige `fecha_desde`); después del hasta = bloqueada (gris). Color pleno desde el **primer ensayo tildado** de esa fila hasta el hasta; celdas anteriores al primer seleccionado = gris (siguen tildables). Sin tildes aún = color en todo el tramo. **Máx. 2 programas por ensayo**. Contador en header de cada ensayo = n programas; columna sticky **Ensayos** por fila = `exclusivos + compartidos×0.5` (p. ej. `5 + 3×0.5`, con total si hay compartidos). Tilde exclusiva = índigo; tilde de ensayo compartido (×0.5) = ámbar (`accent-amber-500`). Tramo de ensayos: corchete de apertura (`IconMusicSystemBracket` `side="start"`) en el **primer ensayo tildado**; corchete de cierre (`side="end"`) tras el último ensayo ≤ `fecha_hasta`. Spinner visible mientras cargan programas y/o ensayos.
- **Tildes (perf/UX):** actualización **optimista** de `associations` en la caché `proyeccion-anio` (rollback si falla); `ensayos` conserva su identidad. No se refetchean `rehearsals` ni `coordinator-programs` en cada tilde (solo se marcan vencidas, `refetchType: "none"`); mientras guarda, la casilla se reemplaza por un spinner (`IconLoader`) del mismo tamaño y se ignora el segundo clic. Al editar el ensayo se pasan los programas actuales de la grilla.
- Acciones de fila: IconMusic → modal repertorio (`RepertoireManager`); IconExternalLink → `/?tab=giras&view=REPERTOIRE&giraId=…`.
- [x] **Admin · vista combinada** (`ProyeccionCombinadaGrid.jsx`, solo `isSuperUser`): barra sobre la grilla con **Combinada** + un botón por ensamble. La vista se deduce del filtro del encabezado: 1 ensamble → su grilla programa × ensayo; 0 o 2+ → combinada (al volver a «Combinada» se restaura la última multi-selección o los ensambles por defecto: sin CF*/Producción/Jazz Band). Matriz **programas Sinfónico + Camerata Filarmónica** (filas, sin canceladas, mismo `DateRangePicker`, toggles Sinf/CF) × **ensambles seleccionados** (columnas). Celda = ensayos de preparación del ensamble para ese programa con la misma regla (`1` exclusivo, `0.5` compartido; `buildPreparacionMatrix`), mapa de calor índigo por intensidad, subtexto `excl+comp×½`, tooltip con el desglose. Columna **Σ** por programa; pie **Total ensayos** por ensamble y **Programas con ensayo n/N**. Clic en celda o en el ensamble → abre su proyección individual. Fetch: programas por tipo/rango (1 query) + **una query cacheada por ensamble** (`useQueries`, evita el tope de 1000 filas y permite cambiar la selección pidiendo solo los ensambles que faltan), cache 5 min, todas bajo el prefijo `proyeccion-anio` (se invalidan al tildar). **Perf:** con la vista combinada activa, `EnsembleCoordinatorView` desactiva `useCoordinatorPrograms`, la query `rehearsals`, `useEnsayosConflictoImpact` y el prefetch de rosters (no los usa y se re-disparaban en cada clic del filtro).
- **Por programa:** las celdas de ensambles **no convocados como grupo** al programa (`classifyProgramaEnsambleConvocatoria` = ENSAMBLE directo / FAMILIA / CF − EXCL_ENSAMBLE, mismo criterio que la grilla individual) se muestran en gris (sin mapa de calor; si hay ensayos igual se ve el número, atenuado). Query `combinada-convocatoria`: ensambles + `ensambles_cf` + `giras_fuentes` en bloque.
- Las dos vistas combinadas (Por programa / Por semana) excluyen el ensamble **Prod.** (id 500677) de las columnas/filas.
- [x] **Admin · vista «Por semana» (prueba)** (`ProyeccionSemanasTable.jsx`, toggle **Por programa / Por semana** dentro de la vista combinada): filas = ensambles seleccionados, columnas = semanas lunes–domingo del rango (encabezado `14–20/12`, fila superior por mes, semana actual resaltada; tercera fila con los programas cuya `fecha_hasta` cae en esa semana, `mes | nomenclador (dd/mm)`). Cada celda lista una línea por programa Sinfónico/Camerata: **`n * mes_letra | nomenclador`**, con n = ensayos de preparación de esa semana (1 exclusivo, 0.5 compartido, misma regla que la matriz). Los ensayos sin programa asociado, o asociados solo a programas no visibles, se omiten. Reutiliza las queries de la vista combinada; helpers `buildWeeksRange` / `buildSemanasMatrix` en `proyeccionAnioGrid.js`.
- [x] **«Por semana» · fila de fines** (2026-12-16): botón **Fines ▾/▴** en la esquina para ocultar/mostrar los programas que terminan cada semana; arranca **colapsada** (chip «n fines» por semana, clic o el botón Fines expande); columna Ensamble más angosta en móvil.
- [x] **«Por semana» + programas de ensamble** (2026-12-16): botón **Ens.** (apagado por defecto, solo visible en «Por semana») que suma a la tabla los programas `tipo = Ensamble` con sus ensayos; apagado se mantienen solo Sinfónico/Camerata.
- Helpers: `src/utils/proyeccionAnioGrid.js`.

## Coordinación → Programas (visibilidad y convocados)

El coordinador de un ensamble (p. ej. ECAS) ve programas en `EnsembleCoordinatorView` (no el listado de `EnsemblesView.jsx`, que es el ABM de ensambles):

1. **Ensamble completo:** `giras_fuentes.tipo = ENSAMBLE` de su `id` y **sin** `EXCL_ENSAMBLE` de ese mismo id.
2. **Algunos integrantes:** al menos una persona de su ensamble figura en el roster de `fetchRosterForGira` / `useGiraRoster` (convocatoria por `FAMILIA`, otro ensamble, o fila en `giras_integrantes`). `estado === 'ausente'` no cuenta. `EXCL_ENSAMBLE` gana a FAMILIA/ENSAMBLE; un override en `giras_integrantes` (no ausente) **sí** entra, igual que en seating.

Ejemplo: gira **13** *La Fuerza del Legado* (Sinfónico, familias Cuerdas/Maderas/Bronces/Percusión, `EXCL_ENSAMBLE` ECAS). El coordinador ECAS la ve porque hay integrantes ECAS en `giras_integrantes` (confirmados). Un ensamble sin nadie en ese roster no la ve.

**Ensayos vs esa gira (universal, no solo ECAS):** si el ensamble/CF/familia está convocado y **no** hay EXCL → **Ensayo en conflicto** (en memoria: overlap + `giras_fuentes`; **sin** seating en Agenda). Si hay EXCL (o no se convocó ensamble/CF/familia) pero quedan personas en el roster de seating → **Tutti - N**, **solo** en Coordinación → Lista (`EnsayoTuttiMinusTag`), con **una** `fetchRosterForGira` por gira candidata (serie + memo). UnifiedAgenda no muestra Tutti-N ni dispara seating.

**Colocación del chip Tutti-N (Lista):** misma fila de metadatos inferior que el chip tradicional **Tutti** (junto a locación y chips de ensamble, p. ej. ECAS). No va en la fila del horario / tipo de evento (`ENSAYO ENSAMBLE`). El tag ámbar **Ensayo en conflicto** sí permanece en esa fila de cabecera.

**Tutti-N checkboxes (Lista):** tildar = esa persona **asiste igual al ensayo** a pesar de estar convocada a la gira. Default **destildado** (se espera en la gira, no en el ensayo). Persistido en `eventos_asistencia_custom.tipo = asiste_igual` (ID numérico de integrante). El formulario de ensayo no borra esas filas. Texto de ayuda: «Tildá si asiste igual al ensayo a pesar de estar convocado a la gira.»

Implementación: `fetchCoordinatorPrograms` en `src/utils/rehearsalProgramas.js` (query `useCoordinatorPrograms`). No usa `resolveGiraRosterIds`: mira `giras_fuentes` y filas presentes de `giras_integrantes` del ensamble. Desde 2026-10-07 el motor de Convocatorias/Servicios (`resolveGiraRosterForMatrix`) también conserva esa fila personal presente aunque haya `EXCL_ENSAMBLE`.

### Badge «Participan todos» / modal de personas

- Chip en la tarjeta (`ConvokedMembersBadge`): **Participan todos** solo si el roster filtrado incluye a **todos** los miembros activos del ensamble; si no, **Participa 1 persona** / **Participan n personas**.
- Personas = integrantes del ensamble del coordinador que están en el roster de **esa** gira (`useGiraRosterQuery` → `fetchRosterForGira`), IDs numéricos, `estado_gira !== 'ausente'`. No se infiere por «el ensamble está fuente».
- Clic abre modal portal a `document.body`, `z-[100]`, lista apellido, nombre (`seatingApellidoNombre`) e instrumento. Escape / clic fuera cierra.
