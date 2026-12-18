# Spec: Reporte Matriz de Asistencia (Músicos vs. Programas)

## Objetivo

Visualizar en un cuadro de doble entrada la participación de integrantes en los diferentes programas/giras de la orquesta, permitiendo filtrar por ensamble y tipo de programa.

## Requerimientos Funcionales

1. **Selector de Árbol (Lado Izquierdo/Filtros):**
   - Jerarquía: Ensamble > Integrantes (o Región > Ensamble > Integrantes en vista Regiones).
   - Capacidad de tildar/destildar nodos completos o individuales.
   - **Toggle de vista** (segmentado, 3 modos): Ensambles · Cameratas · Regiones.
     - **Ensambles:** todos los ensambles regionales (excluye `Prod.`, prefijo `CF` y Jazz Band).
     - **Cameratas:** ensambles con prefijo `CF` y Jazz Band.
     - **Regiones:** mismos ensambles que Ensambles, agrupados por `ensambles.id_localidad` → `localidades.id_region` → `regiones.region`; checkbox de región tilda todos los integrantes de sus ensambles. Sin `id_localidad` → grupo **Sin región asignada** al final.
   - Botones **Todos / Ninguno** acotados a los integrantes visibles en el modo actual.
   - **Selección independiente por modo:** al cambiar Ensambles / Cameratas / Regiones, cada vista conserva su propia selección; la matriz muestra solo la del modo activo.
   - **Agrupación en matriz:** en Ensambles/Regiones solo considera ensambles regionales (no cameratas). En Cameratas lista plana de músicos; con «Agrupar por ensambles» una sola fila agregada «Cameratas».
2. **Selector de Programas (Filtros):**
   - Checkboxes por `tipo_programa` (Sinfónico, Cámara, etc.).
3. **Barra de controles de la matriz (encabezado, dos franjas):**
   - Primera: conteo (programas · músicos o ensambles), toggles de vista y exportación PDF/Excel a la derecha.
   - Segunda (fondo slate suave): rango de fechas con el mismo `DateRangePicker` del listado de Giras (trigger compacto; panel con dos meses, Desde/Hasta, presets y Aplicar).
   - Toggle: "Agrupar por ensambles".
   - Toggle: **"Ordenar por servicios realizados"**. De mayor a menor por la columna **Total** (marcas X, R y L). Empate: `id_instr` y luego apellido. Con el toggle activo, la lista de músicos es plana (sin encabezados de ensamble). Si además está «Agrupar por ensambles», las filas de ensamble se ordenan por la suma de servicios. PDF y Excel usan el mismo orden.
   - **Filtro de fechas** (`DateRangePicker`, el de Giras) sobre `programas.fecha_desde`.
     - Por defecto: Desde = hoy, Hasta = **31/12 del año en curso** (preset «Desde hoy»). No entran programas que empiezan después de ese corte ni anteriores a hoy, hasta que el usuario cambie el rango.
     - Presets del picker: desde hoy, una o dos semanas atrás, este mes, mes pasado, este año (01/01–31/12), año pasado, próximo año y rango personalizado. Vaciar Hasta quita el tope superior. Aplicar exige Desde.
4. **Matriz de Datos:**
   - **Eje Y (Filas):** Nombre y Apellido del integrante.
     - Subtexto: Instrumento y Ensamble (tamaño pequeño).
     - Orden por defecto: Por `id_instrumento` (prioridad orquestal). Con «Ordenar por servicios realizados»: por Total descendente.
   - **Eje X (Columnas):** Programas.
     - Etiqueta: `nomenclador` + `mes_letra`.
     - Click en cabecera: popover tipo mini `GiraCard` (móvil slide 1) con tipo/zona, fechas, localidades, título/subtítulo, ensambles/familias convocados y excluidos (`giras_fuentes`), y enlace a repertorio. El componente es `ProgramaHeaderTooltip`.
     - Link: Acceso directo a la sección de repertorio del programa.
     - Orden: Cronológico ascendente.
5. **Intersección:**
   - Mostrar **X** si el integrante está convocado con vigencia de legajo en el programa.
   - Mostrar **R** (celeste) si está ausente con `abona_reemplazo` (cuenta en totales).
   - Mostrar **L** (ámbar) si está ausente con `abona_licencia` (cuenta en totales; excluyente con R).
   - Mostrar **C** (roja) si está ausente con cobertura (`cobertura_id_integrante` o `cobertura_nombre`); cuenta en totales.
   - Mostrar **C** (verde) si está presente con `es_cobertura` (cubre a un ausente); **no** suma.
   - Mostrar **X** si hay fila personal presente en `giras_integrantes` (`estado` distinto de `ausente`) y no es cobertura, aunque el ensamble esté en `EXCL_ENSAMBLE` y aunque `fecha_alta` sea posterior al programa. Esa fila **suma**.
   - Mostrar **\*** (gris) solo si figura en nómina base sin fila personal y sin vigencia de legajo; **no suma**. La fila personal presente ya no cae en este caso.

## Lógica de Negocio (Reglas de Oro)

- El ID del integrante es numérico (PK Integer).
- La resolución de integrantes por gira debe usar la lógica de `resolveGiraRosterIds` definida en `src/services/giraService.js` (reexportada desde `src/services/supabase.js` para consumo unificado). Incluye fuentes `ENSAMBLE`, `FAMILIA`, `EXCL_ENSAMBLE` y overrides en `giras_integrantes` (excluyendo `estado === 'ausente'`).
- **Vigencias:** convocatoria base exige tramo activo en `integrantes_ensambles` (fecha del programa) y alta/baja del integrante en la orquesta (`integranteActiveOnProgramRange` en `ensembleMembership.js`). Sin `fecha_hasta` en el programa, el rango termina en `fecha_desde`. **Fila personal presente** (`giras_integrantes.estado` distinto de `ausente`) cuenta siempre (`counted` / X) en `resolveGiraRosterForMatrix` y en el mismo corte en memoria del sandbox (`selectRosterIdsAfterExclusions` + `partitionRosterForMatrix` en `rosterMatrixIds.js`). `EXCL_ENSAMBLE` no la saca (sí saca a quien entra solo por ensamble o familia). La vigencia de legajo no la pasa a `*` ni la deja fuera de los totales. El `*` queda para nómina base sin esa fila y sin vigencia.
- **Abona reemplazo:** `giras_integrantes.abona_reemplazo` con `estado = ausente` cuenta en totales de servicios y muestra **R** en celeste en la matriz (misma semántica que X para conteos). Migración `20260625120000_giras_integrantes_abona_reemplazo.sql`. Modal de baja individual en roster (`RosterBajaModal`) o toggle **R** sobre la **A** en filas ausentes (`RosterTableRow`; fila slate, flash al cambiar). Pasar de ausente a presente usa el mismo modal con confirmación y notificación (`action: presente`). Resumen anual de giras (`useGirasYearSummary`) incluye esas giras en el conteo personal.
- **Licencia:** `giras_integrantes.abona_licencia` con `estado = ausente` — misma semántica operativa que reemplazo (no asiste / sin logística; cuenta servicio) y muestra **L** en ámbar. Mutuamente excluyente con `abona_reemplazo` y con Cobertura. Migración `20260728160000_giras_integrantes_abona_licencia.sql`. En `RosterBajaModal`: selector Ninguna / Reemplazo / Licencia / Cobertura; en fila ausente toggle **L** (izquierda) junto a **R** (derecha) y **C** (abajo). Activar uno apaga el otro.
- **Cobertura:** ausente que manda a otra persona **sin abonar**. Distinta de la función `reemplazo` (`id_cubre_a`). En la fila del ausente: `cobertura_id_integrante` (integrante no convocado previamente) **o** `cobertura_nombre` (externo). Marca **C** roja y cuenta servicio. Si es integrante, se crea fila presente con `es_cobertura` (logística y seating propios, no hereda); marca **C** verde y **no** suma. Migración `20261106223454_giras_integrantes_cobertura.sql`. Edición desde baja o badge **C** (`action: editar_cobertura`). Resumen anual personal incluye al ausente y excluye al que cubre.
- **Notificaciones de cobertura:** si la convocatoria inicial ya se envió y las notificaciones están habilitadas, al asignar o **cambiar** quién cubre el modal ofrece notificar: **ALTA** al nuevo cubridor (`Se te convoca para cubrir a {titular}`) y **BAJA** al anterior (`Fin de cobertura de {titular}.`). Aplica en baja→ausente con cobertura y en `editar_cobertura`. Externo solo-nombre no recibe mail.
- **Asuntos dinámicos:** `detalle.asunto` override en `mails_produccion` / `sendConvocatoriaNotificationTasks`. Ausente: `Ausencia en gira | {motivo} | {gira}`. Baja genérica: `Ausencia en gira | Motivo: {motivo} | {gira}`. Restituir: `… | Anulación de cobertura | {gira}`. Presente usa `alta_lead` («Volviste a ser dado/a de alta…»). Catálogo editable: `docs/mails-giras-plantillas.html` / builders en `rosterBajaMotivos.js`.
- **Portal personal:** el ausente cubierto ve la gira en **Giras** con tag «Te cubre …» y **no** en Agenda. Quien cubre la ve en Giras y Agenda con tag «Cubrís a …». Detalle: `docs/specs/giras-listado-personal-server-filter.md`.
- **Resolución (botón A):** si hay cobertura, modal con Restituir (alta titular + baja cubridor) o Baja a ambos. Plantillas: `docs/mails-giras-plantillas.html` / `GIRA_ROSTER_MAIL_TEMPLATES`.
- En base de datos, el vínculo del integrante al instrumento es `integrantes.id_instr` → `instrumentos.id` (orden de filas alineado a la tabla maestra de instrumentos).
- **Override por gira:** si `giras_integrantes.id_instr` está definido para un programa, la matriz muestra el instrumento efectivo en los programas visibles donde el integrante está en roster (`buildMatrixIntegranteInstrumentDisplay` en `giraUtils.js`). Si toca distintos instrumentos en varias giras, el subtexto une los nombres (`Clarinete / Violín`).

## SQL (Supabase Editor)

No se requieren tablas nuevas; se sugiere una vista para optimizar la carga de la matriz si el rendimiento en el cliente decae, aunque inicialmente lo manejamos vía JS en el componente.

## Estado de Implementación

| Requisito | Estado |
|-----------|--------|
| Documentación en `/docs/specs/reporte-matriz-asistencia.md` | Completado |
| Vista `src/views/Giras/AsistenciaMatrixReport.jsx` | Completado |
| Árbol Ensamble > Integrantes con checkboxes (nodo e hojas) | Completado |
| Filtros por tipo de programa (`programas.tipo`) y rango con `DateRangePicker` de Giras (corte por defecto hoy → 31/12 del año en curso; presets incluyen este año, año pasado y próximo año) | Completado |
| Matriz: filas con nombre, subtexto instrumento + ensambles, orden por `id_instr` | Completado |
| Toggle «Ordenar por servicios realizados» (Total desc.; ensambles agregados por suma) | Completado |
| Matriz: columnas por programa, orden `fecha_desde` ascendente, cabecera `nomenclador` + `mes_letra` | Completado |
| Popover en cabecera (mini GiraCard + convocatorias + enlace repertorio `?tab=giras&view=REPERTOIRE&giraId=`) | Completado |
| Cruce con `resolveGiraRosterForMatrix` (X contabilizado, `*` pre-alta sin totales) | Completado |
| Tabla con primera columna y primera fila sticky (Tailwind) | Completado |
| Ubicación: **Gestión** → **Convocatorias: Informe** (`/management/convocatorias`) | Completado |
| Agregación de datos en `fetchAsistenciaMatrixBaseData` (`src/services/giraService.js`) | Completado |
| Overrides `giras_integrantes.id_instr` + instrumento efectivo en matriz/export | Completado |
| `abona_reemplazo` en ausentes: marca R celeste + conteo en totales y resumen anual | Completado |
| `abona_licencia` en ausentes: marca L ámbar + conteo (excluyente con R) | Completado |
| Cobertura: C roja (ausente cuenta) / C verde (cubre, no cuenta); modal + badge en roster | Completado |
| Fila personal presente cuenta (X) aunque haya `EXCL_ENSAMBLE` o el alta no cubra la gira | Completado |
| Panel lateral: chevron `IconChevronDown` (rotación), contador seleccionados por ensamble, filas con hover | Completado |
| Toggle Ensambles / Cameratas / Regiones en panel lateral (`convocatoriaEnsambleViews.js`) | Completado |
| Fetch ensambles con `id_localidad` y join `localidades` / `regiones` en matriz | Completado |
| Vista móvil usable (scroll de página, filtros colapsables, matriz con altura mínima) | Completado |

## Responsive / móvil

- El contenedor raíz hace **scroll vertical en `< lg`** (`overflow-y-auto`) y en desktop vuelve a `overflow-hidden` con layout `lg:flex-row`, igual que Prestaciones.
- El árbol de ensambles arranca **cerrado en móvil** (`filtersOpen = false`) con botón **Mostrar / Ocultar**; en `lg+` siempre visible. Tipos de programa: chips compactos en móvil, checkboxes en desktop.
- La matriz en móvil es `shrink-0` con scroll de página (como Prestaciones); en `lg+` vuelve a `flex-1` con altura del panel. Scroll interno `max-h-[68vh]` + `touch-pan-x`.
- Columna sticky de integrante más angosta en móvil (`min-w-[7rem]` / `max-w-[42vw]`, truncate) para dejar ver columnas de programa.
- Leyenda y labels se acortan en viewport chico; targets táctiles `min-h-9` en controles frecuentes.

**Clasificación de ensambles (convocatorias):** reutiliza `isCfEnsambleLabel` y `isProduccionParticipanteLabel` (`participantesSort.js`); Jazz Band por nombre normalizado (`jazz band`). Utilidad: `src/utils/convocatoriaEnsambleViews.js`.

**Nota:** El orden orquestal de filas usa `id_instr` como texto (`localeCompare` numérico), no `parseInt`. La analítica de partituras sigue en `src/utils/instrumentation.js`.
