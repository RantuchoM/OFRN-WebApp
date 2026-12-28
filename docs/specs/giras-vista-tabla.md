# Vista tabulada del listado de programas

Modo opcional del listado (`view` lista) en Giras. La vista tradicional sigue siendo las tarjetas. El toggle **Tarjetas / Tabla** de la barra superior cambia el modo. El último modo queda en `integrantes.giras_vista_lista` (`cards` o `table`); null abre en tarjetas. El caché de sesión (`app_user`) copia ese valor para no parpadear al entrar.

En móvil, fechas, tipo, estado y ensamble no van en una fila con scroll: el botón **Filtros** los despliega en columna, con las fechas a ancho completo. Desde `md` el header queda en dos filas fijas: arriba, título, vistas, Tarjetas/Tabla y acciones (PDF, repertorio, conciertos, Drive); abajo, todos los filtros, con wrap si no entran (sin scroll horizontal).

## Filtro de fechas (rango)

En `GirasListControls` el rango se elige con `DateRangePicker`: trigger compacto (`h-7`/`h-8`, ancho al contenido, formato `dd/mm/yy`) que no estira la barra; al tocarlo abre un panel (portal `z-[100]`) con dos meses, inputs Desde/Hasta, presets y **Aplicar / Cancelar**.

Presets: Desde hoy (default al cargar GirasView: hoy → 31/12), Desde una semana atrás, Desde dos semanas atrás, Este mes, Mes pasado, Este año, Año pasado, Próximo año, Rango personalizado. No hay presets de “últimos N días” ni “Ayer”.

## Filtro por ensamble convocado

En la barra de filtros del listado (`GirasListControls`) hay un select **Ensamble…**. Usa el mismo motor que Gestión/servicios: `classifyProgramaEnsambleConvocatoria` (`serviciosEnsambleReport.js`).

Si se elige un ensamble (p. ej. ECAS), el listado muestra programas donde ese ensamble queda **convocado** porque:

1. hay fuente `ENSAMBLE` de ese id, o
2. su `ensambles.id_familia` coincide con una fuente `FAMILIA` (p. ej. Cuerdas), o
3. alguna CF en `ensambles_cf` está convocada por fuente `ENSAMBLE` (p. ej. CFMar),

salvo que el programa lo marque con `EXCL_ENSAMBLE` de ese id. El select lista solo ensambles regionales (`filterEnsamblesForConvocatoriaView` modo `ensambles`): **sin CF ni Jazz Band**. El catálogo interno igual carga `id_familia` + links CF para el match. La preferencia se guarda en `localStorage` junto a tipos/estados (`ensambleId`).

## Filtro por zona y localidad

Un solo botón **Zona / Localidad** (`GirasUbicacionFilter`, junto al select de ensamble) con contador de selección (`2 zonas · 1 loc.`) y una X para limpiar. Al tocarlo abre un panel en portal (`z-[100]`, cierra con clic afuera o Esc) con dos listas multiselect con buscador y conteo de programas: **Zona** y **Localidad**. En móvil las listas se apilan. Se eligió panel y no un select por filtro porque el header no tiene lugar para dos multiselect.

- **Zona:** `programas.zona`, que referencia el catálogo `zonas` (ver `viaticos_destaques_custom_location.md`). Se compara sin tildes ni mayúsculas.
- **Localidad:** `giras_localidades.id_localidad` (las localías del programa, las del pin).
- Lógica: OR dentro de cada lista, AND entre zona y localidad, y AND con tipo, estado, fechas y ensamble.
- Las opciones salen de los programas ya cargados en el rango de fechas y visibles para el usuario (sin borradores ocultos ni canceladas ajenas).
- **Código:** el estado y la lógica de todos los filtros del listado (fechas y presets, tipo, estado, ensamble, zona, localidad, persistencia) viven en `src/hooks/useGirasListFilters.js`: `useGirasListFilters` (estado y acciones) y `useFilteredGiras` (filtra, ordena y arma las opciones de zona/localidad). `GirasView` solo los conecta con `GirasListControls`.
- La selección vive solo en memoria (no se guarda en `localStorage`, a diferencia del ensamble).

## Columnas (dos líneas)

| Línea | Fecha | Tipo | Zona | Ensambles / Familia | Título | Directores | Orgánico | Menú |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Día, o rango `dd-dd`, en el mismo bloque que la tarjeta | Tipo (etiqueta corta de `getProgramStyle`) | Zona | `giras_fuentes` en línea, separados por `\|`, con salto si no entran (familia Producción omitida; exclusiones tachadas) | `nombre_gira` (abre agenda, o difusión si el rol es difusión) | Directores confirmados: **nombre completo** (`Apellido, Nombre`), en línea con ` · ` entre personas (saltan juntos si no entran); si no son planta estable, `(nacionalidad)` de ficha. Columna más ancha y sin `truncate` | Orgánico convocado, sin etiqueta (`programas.organico_convocado`) | Repertorio y `GiraActionMenu` |
| 2 | Mes en mayúsculas (`OCT` o `OCT - NOV`) | Tag `mes_letra` + nomenclador | Localías con pin | | Subtítulo | Solistas confirmados: misma regla (completo + nacionalidad solo si no estables, separados con ` · `) | | |

Estado distinto de Vigente: mismo criterio de tinta que la tarjeta (vigente con el color del tipo, borrador en gris, pausada en ámbar, cancelada en rosa/`Can`) y sigla de tres letras junto al tipo. Chip **Cancelada** solo para editor/admin/management y destildado por defecto; el resto no ve giras canceladas. En **Borrador**, quien puede editar el programa (`canEditGira`: editor/admin/curador o coordinador de ese ensamble) ve además un `?` (`ProgramBorradorHelpBadge`) para explicar agenda/difusión y pasar a Vigente; el músico solo ve la sigla. El nomenclador va en el tag con borde del tipo (`mes_letra` + nomenclador). La localía lleva pin. Ensambles y familias van en la misma línea, separados por `|`, y bajan de renglón si no entran; se muestran todos. Esa columna tiene tope (`11rem`) para que el ancho libre priorice el título. El orgánico es el texto guardado en `programas.organico_convocado`. Si todavía no hay fecha de cálculo, la fila lo pide en segundo plano (de a dos programas) y muestra `…`.

**Cobertura / asistencia:** misma data `gira.mi_cobertura` que las tarjetas. Tag **debajo del chip `mes_letra` + nomenclador** (columna Tipo en tabla; misma fila meta en tarjeta): «Te cubre…» / «Cubrís a…» / **Asistís** (índigo; editores/admins presentes en nómina, sin cobertura). En rol personal, si te cubren el título no abre Agenda (va a repertorio); editores siguen pudiendo abrir Agenda.

## Orgánico convocado (cache)

Columnas en `programas`: `organico_convocado` (texto estándar), `organico_convocado_map` (conteo por familia) y `organico_convocado_at`. El cálculo no se duplica en SQL: `fetchRosterForGira` (`lite`) + `computeConvoked` + `formatInstrumentationStandard`.

Se refresca en dos momentos:

1. **Al tocar el programa.** Al cargar o refrescar el roster, al cambiar fechas, fuentes o staff, al guardar ausencias o roles, al aplicar un borrador del sandbox y al sumar un solista desde repertorio.
2. **Una vez por día, a las 07:00 ART** (10:00 UTC), la función `organico-convocado-refresh` recorre los programas vigentes o futuros (día de Argentina), los de cálculo más viejo primero, hasta unos 90 segundos. Cubre cambios de instrumento, ensamble o condición que no pasan por la ficha del programa. El cron usa `rosterRefresh.mjs` (bundle del mismo servicio). Si cambia el cálculo del roster, hay que regenerar ese archivo y volver a desplegar la función.
3. **A mano, en Gestión → Auditoría de instrumentación.** El botón **Recalcular vigentes** recorre esa misma tanda completa y muestra el avance. Cada programa tiene un botón de refresco para recalcular solo ese orgánico.

La tabla, los badges de programa (mientras el roster no llegó, y el mapa que después se vuelve a guardar) y el Conv de Gestión leen ese cache. Un bloque de repertorio con filtro de grupo sigue contando solo a ese grupo, en vivo. El sandbox, si el borrador no cambia el roster, muestra el mismo cache; si hay borrador, el lado draft se calcula en vivo.

Cada fila tiene el icono de repertorio (abre `RepertoireManager`) y, a la derecha, el de agenda (muestra u oculta los conciertos de esa fila). El de la barra, al lado del repertorio, hace lo mismo en todas las filas.

## Descarga PDF del listado

En la barra del listado (`mode === LIST`) hay un botón de descarga. Abre un panel (portal `z-[100]`) con el tipo de reporte (**Listado**, marcado por defecto, o **Logístico**), las opciones **Con conciertos** (marcada por defecto) y **Sin conciertos**, más **Descargar**. El PDF es A4 horizontal. El listado replica la tabla: fecha, tipo/nomenclador, zona/localía, ensambles, título, directores/solistas y orgánico. Con conciertos, debajo de cada programa cada función ocupa tres celdas: fecha larga primero (`dd/MM/yyyy, weekday` + hora) en las dos primeras columnas; locación y localidad, una columna más a la izquierda, en celdas aparte (o «Sin conciertos»). El logístico usa la misma cabecera de la tarjeta, sin orgánico y sin columna de directores/solistas. La primera columna es un poco más angosta y la segunda toma ese ancho. Debajo de la cabecera, antes de los tramos, va **Roles:** con `Directores: n | Solistas: n | Músicos: n | Producción: n | Acompañantes: n | Menores: n | Total: n`. Cada persona presente entra en un solo rol, así el total cierra. Solistas cuenta solo a quienes no son músicos estables; los solistas estables suman en Músicos. Menores son instrumento `Menor` o `Acompañante Menor`, o edad menor de 18 al inicio de la gira. Producción reúne al resto (`mus_prod` incluido). Ausentes, baja y vacantes no suman. Después van dos líneas por tramo, desde la segunda columna: **Transporte:** con locales y no locales (estos últimos agrupados por zona de la localidad de viáticos, con fallback a residencia), y **Hotelería:** con `Alojados: n - Camas: m`. Alojados es la gente con cama del pedido; Camas es lo que el pedido llama noches (camas-noche, con +0,5 por early/late). Ausentes, baja, locales del tramo y excluidos de hospedaje no entran; la cuna no suma. Si hay más de un tramo de localía, esas dos líneas se repiten por tramo; el título del tramo y `Totales de hotelería` (alojados únicos de la gira y suma de camas) empiezan en la primera columna. Con conciertos, debajo va el encabezado **Conciertos** en la segunda columna y cada función pone fecha, locación y localidad a partir de esa columna, sin colspan 2. Al final del PDF va `Hotelería total` con la suma de camas de todos los programas exportados, también desde la primera columna. Cada gira (cabecera, tramos y conciertos) queda entera en una página: si no entra, pasa completa a la siguiente. Si una gira es más alta que una página, sigue en la siguiente. El pie numera las páginas del documento. El logístico también puede salir con o sin conciertos. Ambos exportan **solo** `filteredGiras`: el mismo recorte que ve GirasView (fechas, tipo, estado, ensamble, zona y localidad). El encabezado del PDF lista esos filtros. Código: `src/utils/girasListPdf.js` y `src/utils/girasLogisticsPdf.js`.

**Apilamiento del menú de acciones:** la columna sticky de acciones usa `md:z-10` (y `z-40` mientras el menú está abierto). El panel de repertorio de la fila queda en `z-0` para no tapar el dropdown de `GiraActionMenu`.

## Conciertos

Aparecen debajo de la fila solo cuando el botón de agenda está activo, en tipografía más chica e indentados (`pl-14`). No hay renglón resumen. Listan fecha, hora, locación y localidad de la sede (`locaciones.localidades.localidad`) al lado con `|` (la localidad no se trunca; sí el nombre de la locación). Pasados quedan atenuados. Sin conciertos en un programa que no es Comisión: aviso ámbar y, si se puede editar, acceso a la sección de conciertos del formulario.

## Hecho

- [x] Toggle en la barra superior, solo en la vista lista.
- [x] Tabla con el mismo filtro, alta, menú y resaltado que las tarjetas.
- [x] **Editar programa** (menú Edición, tarjetas y tabla) abre `GiraForm` en un modal (`z-[100]`, portal a `document.body`). La fila o la tarjeta queda en la lista. La pestaña Edición de la agenda hace lo mismo sobre la agenda, sin reemplazar el listado de eventos.
- [x] El botón de repertorio de la barra también abre el repertorio en la tabla.
- [x] Fila teñida como la tarjeta, tag de nomenclador, pin de localía, ensambles con barras e icono de repertorio.
- [x] Conciertos indentados, visibles solo con el botón de agenda (fila o barra), sin renglón resumen.
- [x] Orgánico leído de `programas.organico_convocado`, con refresco al guardar y por cron.
- [x] **Prueba móvil (`< md`):** primera fila Fecha, Tipo, Zona y Ensambles. Debajo, centrados: título, subtítulo, directores y solistas. Sin columna de orgánico y sin encabezado. El menú queda a la derecha, y debajo los íconos de repertorio y conciertos. Desde `md` la grilla de ocho columnas no cambia.
- [x] **Dir / Sol móvil (2026-12-05):** en `< md`, nombres encadenados en una línea con separador ` | ` entre directores y solistas. Color de directores con `text-fixed-indigo-700` (el `indigo` de Tailwind está remapeado al tema del programa y se confundía con la fila); solistas en `text-fuchsia-700`. En `md+` siguen en bloques apilados bajo el encabezado Directores/Solistas.
- [x] Tags de cobertura personal (`mi_cobertura`) alineados con tarjetas.
- [x] Filtro por ensamble convocado (directo / familia / CF) en el listado.
- [x] **Filtro por zona y localidad (2026-12-16):** botón con panel multiselect en la barra de filtros (ver sección arriba).
- [x] Menú de tres puntos por encima del repertorio expandido (`z-40` en acciones abiertas; repertorio `z-0`).
- [x] **Nacionalidad + nombre completo en directores/solistas (2026-12-05):** en tarjetas y tabla, `seatingApellidoNombre` + `withGiraGuestNationality` (solo si `condicion !== Estable`). En tabla: columna Directores/Solistas más ancha (`minmax(12rem,1.25fr)`), nombres en línea con ` · ` entre personas del mismo rol, `break-words` sin truncar. El select (`GIRAS_LIST_SELECT`) trae `condicion` y `nacionalidad`.
- [x] **Separador ` · ` en Directores y Solistas (2026-12-11):** en `md+` varios confirmados del mismo rol ya no se pegan (`MartínVarela`). Mismo punto medio que la tarjeta y que la línea móvil.
- [x] **Trofeo Concerto Competition (2026-12-05):** si la gira tiene `repertorio_obras.id_concerto_participante`, el listado marca al solista ganador con `IconTrophy` y, en móvil, un chip «Ganador de Concerto Competition (año)» bajo el título.
- [x] **Header escritorio en dos filas (2026-12-28):** título/vistas/acciones arriba; filtros abajo, a ancho completo, sin `overflow-x`. El botón Drive queda en la fila de acciones.
- [x] **PDF del listado (2026-12-28):** descarga con o sin conciertos; la opción base es con conciertos. Usa los filtros aplicados en GirasView (`filteredGiras`) y los nombra en el encabezado. Una gira no se parte entre páginas.
- [x] **PDF logístico (2026-12-28):** mismo botón, reporte **Logístico**. Cabecera de la tarjeta sin orgánico ni columna de nombres. Antes de los tramos, **Roles:** con Directores, Solistas no estables, Músicos, Producción (`mus_prod` incluido), Acompañantes, Menores y Total. **Transporte:** vuelve a locales y no locales; **Hotelería:** desde la segunda columna; encabezado **Conciertos**. Si hay más de un tramo de localía, el título del tramo y los totales de hotelería empiezan en la primera columna, más un total de camas al final. Una gira no se parte entre páginas. Puede incluir o no los conciertos.
