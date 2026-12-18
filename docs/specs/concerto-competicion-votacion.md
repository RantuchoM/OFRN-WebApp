# Spec: Votación Concerto Competition

## Estado

- [x] Menú «Concerto Competition» y vista `ConcertoCompetitionView`
- [x] Boleta: cada puntaje se sincroniza al click; el promedio cuenta todos los puntajes guardados
- [x] Cierre de la ventana por el editor, sin exigir participación
- [x] Gestión de edición, instancias y participantes
- [x] Resultados en vivo (promedio y cantidad de boletas, sin votos individuales)
- [x] Descarga PDF del ranking de la edición (pestaña Resultados)
- [x] Participantes en columnas, con obra de catálogo vinculada al bloque «Concerto Competition» de la gira
- [x] Audición con orquesta y audición sin orquesta en el participante. La nota de repertorio ya no se proyecta desde la competencia.
- [x] Votantes invitados por instancia: no estables, agregados a mano por admin o editor, votan solo esa fase.

## Contrato de datos

Cliente: `src/services/supabase.js`. No hay `select` / `insert` / `update` / `delete` sobre `concerto_votos`.

Tablas:

- `concerto_ediciones` (`id`, `nombre`, `visible_desde`, `visible_hasta`)
- `concerto_instancias` (`id`, `id_edicion`, `id_gira`, `titulo`, `abre_en`, `cierra_en`, `orden`). `id_gira` → `programas.id`
- `concerto_participantes` (`id`, `id_instancia`, `observaciones` legacy, `fragmento_solista`, `fragmento_orquesta`, `orden`, `id_repertorio_obra`)
- `concerto_participante_integrantes` (`id_participante`, `id_integrante`)
- `concerto_instancia_votantes` (`id_instancia`, `id_integrante`, `created_at`). Una fila por persona y fase. No admite estable ni vacante (`es_simulacion`). Si la persona pasa a estable o a vacante, la fila se borra.
- `repertorio_obras.id_concerto_participante` (nullable FK → `concerto_participantes.id`, `ON DELETE SET NULL`): vincula la **ejecución** de concierto (fila del programa de gira) con el participante ganador. Distinto de `concerto_participantes.id_repertorio_obra`, que apunta a la fila del bloque «Concerto Competition» de la gira de audición. Unique parcial: un ganador → a lo sumo una ejecución.

RPCs:

- `concerto_guardar_boleta({ p_id_votante, p_id_instancia, p_puntajes })`. `p_puntajes` es JSON `[{ id_participante, puntaje }, ...]`, uno o varios. Hace upsert de esos puntajes y no borra el resto de la boleta de ese votante. Respuesta `{ ok, error }`. Habilita a un estable no vacante, o a quien tenga fila en `concerto_instancia_votantes` de esa instancia.
- `concerto_mi_boleta({ p_id_votante, p_id_instancia })` → `{ id_participante, puntaje }`.
- `concerto_promedios({ p_id_viewer, p_id_instancia })` → `{ id_participante, promedio, cantidad }`. Promedio y cantidad de todos los puntajes de `concerto_votos` de ese participante, aunque la boleta esté incompleta. No devuelve al votante. Solo si el viewer es editor o admin.
- `concerto_borrar_puntaje({ p_id_votante, p_id_instancia, p_id_participante })` → `{ ok, error }`. Borra solo ese puntaje de ese votante, y solo si `abre_en <= now <= cierra_en` y el votante sigue habilitado (estable no vacante, o invitado de esa instancia).

`user.id` del `AuthContext` es `integrantes.id` (numérico).

## Electorado

El conjunto convocado de la gira sale de `fetchRosterForGira` en `src/hooks/useGiraRoster.js`. Concerto no recalcula ensambles, familias ni exclusiones.

De ese resultado, es electorado de la instancia quien:

- `condicion` es `estable` (sin distinguir mayúsculas),
- `es_simulacion` no es `true`,
- `id_gira` de la instancia no es null,
- en el roster, `estado_gira` no es `ausente` (el util deja a los ausentes en la lista).

`concerto_guardar_boleta` no tiene un segundo motor de convocatoria para los estables. Exige estable y no vacante, y rechaza si ya hay una fila personal en `giras_integrantes` de esa gira con estado `ausente`. Si está convocado solo por ensamble, esa decisión la toma el cliente con el util. Una llamada directa a la RPC, siendo estable y sin marca de ausente, no vuelve a filtrar por ensamble.

También es electorado de esa instancia, y solo de esa, quien tiene fila en `concerto_instancia_votantes`. No hace falta que sea estable ni que esté en el roster. La marca `ausente` de la gira no lo saca: no entra por convocatoria. No puede puntuar su propia fila si además es participante. Quitar la fila no borra los puntajes ya guardados; deja de poder votar o borrar en esa fase. La misma persona puede estar invitada en varias instancias, cada una por su fila.

Solo un admin o editor agrega o quita esas filas, desde «Votantes invitados» en la instancia, eligiendo en el listado general de músicos (sin vacantes y sin estables). El alta rechaza estable y vacante también en la base.

## Menú

Ítem label **Concerto Competition**, ícono `IconTrophy` (copa de competencia en `src/components/ui/Icons.jsx`), tab `?tab=competition` (`CONCERTO`). Queda en la lista desplazable de `allMenuItems`, inmediatamente encima de Feedback, y en Ctrl+K como **Ir a Concerto Competition** (misma visibilidad). El encabezado de la vista (`ConcertoCompetitionView`) usa el mismo `IconTrophy` junto al título.

- **Admin o editor** (`roles` efectivos de `rol_sistema`; `curador` solo no alcanza, y no se usa `isEditor` porque incluye curador): el ítem se muestra siempre, también fuera de la vigencia, para reabrir fechas y sumar giras.
- **Músico:** el ítem se muestra solo si ahora está entre `visible_desde` y `visible_hasta` de alguna edición y, en esa edición, `fetchRosterForGira` lo deja como electorado de al menos una instancia o tiene una fila en `concerto_instancia_votantes` de al menos una instancia.

Al entrar, si hay ediciones, se muestra la vigente o, si ninguna lo está, la de `visible_hasta` más reciente.

## Cierre y boleta

Son dos reglas distintas.

**Cerrar la votación** lo hace el editor o admin guardando `cierra_en`. Puede ser una hora ya pasada. No hace falta que vote todo el electorado, ni una parte, ni nadie. Guardar la ventana no se deshabilita por falta de boletas, no hay bloqueo y no se exige un porcentaje de participación. La cantidad de boletas que ya entraron al promedio se muestra en Resultados y no es condición de cierre.

**La boleta** guarda cada puntaje en el click, sin botón Guardar y sin esperar al resto. No se puntúa a uno mismo ni al dúo: esos controles no están. Se puede cambiar un puntaje ya elegido; ese click también se sincroniza. Con la ventana abierta, el puntaje ya elegido tiene un tachito (`IconTrash`) que borra solo ese puntaje (`concerto_borrar_puntaje`). Mientras el request está en curso la boleta dice «Sincronizando…». Al terminar bien dice «Sincronizado.» y aparece un aviso. Si falla, muestra el error y el puntaje vuelve al último que sí quedó guardado.

El promedio (`concerto_promedios`) incluye cada puntaje ya guardado para ese participante, también si el votante no puntuó al resto. Un solo 10 se ve como 10, con cantidad 1. Quien no tiene puntajes queda en «—». Eso no impide que el editor cierre la instancia.

## Ventana de una instancia

- Abierta: `abre_en` y `cierra_en` definidos, y `abre_en <= now <= cierra_en`.
- Si falta `abre_en` o `cierra_en`: «Falta que definan la ventana de votación.» Sin puntajes ni promedios.
- Si `now < abre_en`: «La votación todavía no abre.»
- Si `now > cierra_en`: «La votación está cerrada.»

Fechas de edición e instancia: `datetime-local` interpretado como hora de Argentina (`America/Argentina/Buenos_Aires`) y guardado como timestamptz con offset `-03`.

## Escala

10, 9,5, 9, 8,5, 8, 7,5 y 7. En pantalla, con coma.

Textos en la boleta:

- La votación valora la interpretación de cada participante. No es un orden de mérito ni una clasificación.
- Cada músico asigna de 7 a 10, considerando musicalidad y expresividad, solidez técnica, interpretación y estilo, presencia solista.
- 10 Interpretación excepcional.
- 9,5 Sobresaliente, con detalles menores por ajustar.
- 9 Muy sólida y musicalmente convincente.
- 8,5 Muy buena, con algunos aspectos mejorables.
- 8 Buena, con fortalezas claras y aspectos a trabajar.
- 7,5 Correcta, aunque con varios aspectos por desarrollar.
- 7 Aceptable, con aspectos importantes por mejorar.
- La puntuación se refiere solo a la interpretación escuchada en esta instancia.

La boleta previa se carga con `concerto_mi_boleta`. El error de `concerto_guardar_boleta` se muestra en la boleta, en el lugar del aviso de sincronización.

## Músico

No ve pestañas ni resultados. Una tarjeta por instancia en la que es electorado: la convocatoria estable de la gira, o la invitación manual de esa fase. Un invitado no ve las otras instancias de la edición.

Si hay al menos una instancia abierta, esas tarjetas van arriba y el resto abajo. Dentro de cada grupo se conserva el orden de la edición. Si ninguna está abierta, el orden no cambia. La grilla de gestión del admin o editor sigue el orden de la edición.

Fuera de la ventana abierta: la línea 1 es el nombre y, si hay obra vinculada, « - » más `obras.titulo`; debajo, «Audición con orquesta» y «Audición sin orquesta». Sin controles de puntaje y sin promedios. Texto de si todavía no abre, está cerrada, o falta definir la ventana.

Con la ventana abierta: escala arriba y una fila por participante que no lo incluye, con el nombre, la obra, los dos fragmentos y los siete puntajes. Cada click persiste ese puntaje.

La boleta no colapsa: con la ventana abierta cada fila muestra de una el nombre, la obra, las audiciones y el puntaje con el tachito; si todavía no abre o ya cerró, se ve esa misma identidad y el texto de la ventana, sin acordeón ni puntaje.

## Editor y admin

El rol (`admin` o `editor`, no curador) decide pestañas, edición y resultados. La boleta no depende del rol: si el usuario está en el electorado de esa instancia, la ve igual que un músico. Con «Ver como…» activo, un admin que no es `ofrn.archivo@gmail.com` no pide `concerto_mi_boleta` ni muestra puntajes ni tachito de la persona impersonada; el ranking de promedios sigue. Esa cuenta, por la sesión real y no por el id que pinta «Ver como», es la única que sí ve esa boleta. Sin «Ver como», cada uno ve solo la suya.

Dos pestañas, estilo interruptor (fondo `slate-100`, pestaña activa blanca): «Instancias» y «Resultados».

- Instancias: la gestión (edición, instancias, participantes, ventanas, votantes invitados) y, en cada instancia donde es electorado, la sección «Tu votación» con la misma boleta. Un editor que no está en esa gira ni fue invitado a esa instancia no vota ahí.
- Resultados: el ranking único de la edición elegida, sin la grilla de gestión.

Aunque también sea músico, ve el panel de gestión.

- Nombre y vigencia (`visible_desde`, `visible_hasta`) de la edición se ven como texto. Editar los habilita; «Guardar cambios» vuelve a lectura.
- Crear otra edición (nombre + vigencia).
- Alta de instancia: gira (`programas`, hasta 500 recientes) y título. Baja de instancia. Junto al nomenclador y el nombre de la gira, la cabecera muestra `fecha_desde` / `fecha_hasta` como `dd/mm - dd/mm`; no reemplaza Abre/Cierra.
- Por instancia: título, `abre_en`, `cierra_en` y los fragmentos se ven como texto. Editar habilita esos campos de esa instancia. «Guardar cambios» los persiste y vuelve a lectura. Guardar no depende de los votos. Si la edición o una instancia tiene cambios sin guardar, salir (otra pestaña, otra vista o cancelar) pide el diálogo de confirmación de la app: «Hay cambios sin guardar.» Cancelar sin cambios no pregunta.
- Alta de participante: buscador de integrantes (nombre y apellido; sin vacantes `es_simulacion`), segundo integrante opcional, Audición con orquesta y Audición sin orquesta (opcionales; con orquesta arriba). La grilla muestra una fila por participante (el dúo sigue siendo una fila). En el modal del lápiz, Guardar dice «Guardando» mientras persiste; la X con cambios pide «Hay cambios sin guardar.» (Guardar persiste y cierra, Cancelar descarta y cierra) y sin cambios cierra directo.
- Columnas: Participantes, Audición con orquesta y Audición sin orquesta (se editan con el Editar de la instancia y se guardan con «Guardar cambios»; con orquesta arriba), Obra de repertorio (buscador `RepertoireWorkPickerModal`; si hay vínculo, el compositor va encima del título como «Apellido, Nombre», varios con « / », y si no hay compositor solo el título; el título se pinta con el `RichTextPreview` del repertorio, así `&nbsp;`, `<br>` y los párrafos se ven como en el catálogo), Drive, Orgánico y acciones compactas (orden, editar integrantes, mover, quitar). Drive y orgánico salen de la obra de catálogo; si no hay vínculo, esas celdas quedan vacías. Agregar sigue siendo directo. Subir, bajar, vincular, desvincular, quitar y mover a otra instancia actualizan la tabla al toque y siguen habilitados; el bloque y las carpetas van a una cola por gira, con un toast, y si Drive o la reconciliación fallan el error aparece ahí.
- Mover a otra instancia de la misma edición (`id_instancia` y `orden` al final de la destino) es un menú, no un select a lo ancho. Quitar y mover sacan la fila del bloque de la gira de origen y, si el destino tiene gira y obra vinculada, la agregan al bloque de destino.
- Participante sin integrante vinculado: aviso para asignarlo.
- Resultados (pestaña aparte): un ranking de la edición anual elegida, no de todas las ediciones y no agrupado por instancia. Una tabla con Nombre, instrumento, obra y puntaje, de mayor promedio a menor; sin puntaje al final y empate por nombre. El instrumento sale de cada integrante; la obra usa el mismo render que la columna de participantes. El puntaje es `concerto_promedios` con el formato ya visible. Sin votos, «—» y el texto «Todavía no hay puntajes.». No se listan votos individuales. El músico que solo vota no ve esta pestaña. Las instancias siguen para participantes, ventanas y boleta.
- **Descargar PDF** (solo en esa pestaña, admin o editor): A4 con el mismo orden y las mismas columnas (nombre, instrumento, obra en texto plano, puntaje y cantidad de boletas). Encabezado con «Concerto Competition», el nombre de la edición y la fecha de generación (hora Argentina). El archivo se llama `{edicion}_Resultados.pdf`. El botón queda deshabilitado mientras cargan los promedios, si alguna instancia falló al cargarlos, o si no hay participantes. No incluye votos individuales. `downloadConcertoResultadosPdf` en `src/utils/concertoResultadosPdf.js`.
- Si el editor o admin está en el electorado de la instancia, «Tu votación» queda en la pestaña Instancias, en esa instancia. La boleta aplica la ventana, el guardado por click y el tachito; no se puntúa a sí mismo ni a su dúo. Si no está convocado ni invitado, esa instancia no muestra boleta.
- Votantes invitados, en cada instancia: lista con nombre y «Quitar», y «Agregar» abre un buscador del listado general limitado a quien no es estable ni vacante y todavía no está en esa instancia. El texto de la sección dice que ven el menú y votan solamente ahí. Quitar pide confirmación y aclara que los puntajes ya guardados siguen en el promedio.
- En viewport menor a `md`, la grilla de participantes, la boleta y el ranking pasan a tarjetas colapsables, sin scroll horizontal para lo esencial. Escritorio mantiene las tablas. Participantes, cerrada: nombre, instrumento del integrante (`id_instr`; dúo con instrumentos distintos muestra los dos), compositor «Apellido, Nombre» (varios con « / », sin hueco si no hay) y solo la primera línea del título en texto plano (`tituloCortoObra`); abierta: Audición con orquesta, Audición sin orquesta, compositor y el título completo con `RichTextPreview`, Drive, orgánico y acciones. La boleta no usa tarjeta colapsable: el mismo orden con el título completo, las audiciones y, si la ventana está abierta, puntaje y tachito quedan a la vista. En móvil los siete puntajes (10 a 7) van en una sola línea y se reparten el ancho; el tachito queda al costado. Resultados, cerrada: nombre y puntaje; abierta: instrumento y obra.

Modales con portal a `document.body` y `z-[100]`. Iconos solo de `src/components/ui/Icons.jsx`. Textos en español. El buscador de obras es el modal que ya usa Programación/Repertorio, sin el filtro inicial de orgánico de la gira: las obras del concurso no tienen por qué caber en el seating convocado. Abrirlo no cambia el ancho de la página: el modal no crece con el contenido y el sidebar no se encoge.

## Obra de repertorio y bloque de la gira

`fragmento_solista` y `fragmento_orquesta` son los textos del concurso, uno encima del otro. `observaciones` queda como columna legacy: la migración `20260929142915` copió el texto existente a `fragmento_orquesta` y dejó `fragmento_solista` vacío. La UI no vuelve a mostrar `observaciones`. No se copian al título del catálogo ni a `repertorio_obras.titulo_concierto`, y la competencia ya no escribe `repertorio_obras.notas_especificas`. Esa nota sigue siendo el post-it editable del repertorio.

`concerto_participantes.id_repertorio_obra` apunta a `repertorio_obras.id` (`ON DELETE SET NULL`). Esa fila tiene `id_obra`. Drive (`obras.link_drive`, ícono `IconDrive`) y orgánico (`obras.instrumentacion`, o el cálculo de particellas si el texto está vacío) se leen de ahí. No hay columnas de título, orgánico ni URL en el participante.

Cada instancia usa `concerto_instancias.id_gira` → `programas.id`. Al vincular, desvincular, quitar o mover desde esta pantalla se reconcilia solo el bloque `programas_repertorios.nombre = 'Concerto Competition'` de esa gira:

- **Difusión / listados de programa público:** el bloque `Concerto Competition` no se lista en Material de Prensa (`GiraDifusion` → Sección Programa) ni en el repertorio aplanado de `buildRepertorioFromProgramasRepertorios` (Conciertos / programas sin conciertos). Sigue visible en Repertorio de la gira y en la pantalla Concerto Competition.
- Si no existe y hay al menos una obra vinculada, se crea.
- Si ya existe, se reutiliza (el de menor `id` si hubiera más de uno con el mismo nombre).
- Las filas del bloque son las `repertorio_obras` de los participantes de las instancias de esa gira que tienen obra vinculada. El `orden` del bloque sigue el orden de la instancia y, dentro, el de los participantes.
- Un participante sin obra vinculada no genera fila.
- La reconciliación no escribe `notas_especificas`. El valor que ya estaba queda. A partir de ahora la competencia no lo actualiza, y editar esa nota en el repertorio no vuelve a `concerto_participantes`.
- En el repertorio de la gira (`ConcertoFragmentoBloque`, usado por `RepertoireManager` / ProgramRepertoire) y en Mis Partes (`MyPartsViewer`), cada obra vinculada a un participante muestra el mismo bloque de solo lectura, aparte de la nota amarilla: ícono `IconTrophy` chico, fondo índigo, nombre del concursante (nombre y apellido de preferencia si existen; dúo: cada uno con el suyo) y, una debajo de la otra, Audición con orquesta arriba y Audición sin orquesta abajo. En la tabla de escritorio del repertorio el encabezado y cada fila comparten el mismo grid: Compositor/Obra es `minmax(20rem, 1fr)` y se lleva el ancho libre, con piso de 20rem para que el título no se aplaste al achicar la ventana (si no entra, la tabla scrollea en horizontal). Dentro de la celda el título de la obra no baja de 12rem; el compositor puede ceder hasta 4.5rem. Notas queda en `14rem`, bastante para el campo y la tarjeta del concurso, sin estirarse al hueco. Las acciones ocupan `10.5rem` y Excl. `4.25rem`, con el encabezado y el checkbox centrados en esa pista. En el repertorio de la gira y en Mis Partes el bloque va siempre abierto (`siempreAbierta`), en móvil y en escritorio: trofeo, nombre y las dos audiciones, sin botón para expandir. Si no hay participante vinculado a esa `repertorio_obras`, el bloque no aparece. No es un textarea y no escribe `notas_especificas`. Mis Partes lo carga con `fetchConcertoPorRepertorio` por el id de la fila de repertorio.
- Las filas de ese bloque que ningún participante referencia se borran en esa reconciliación. Otros bloques de la gira no se tocan.
- Si el bloque se queda sin filas, se deja vacío. Es lo mismo que hace el repertorio al borrar la última obra de un bloque (`removeWork` borra la fila y no el bloque).
- Si alguien borra la fila desde Repertorio, la FK queda en null. Esta pantalla no la vuelve a crear hasta que el editor vincule de nuevo.
- Sin gira en la instancia no se puede vincular. La semilla no trae obras de catálogo: el bloque se llena cuando el editor vincula.

Migración: `supabase/migrations/20260924220000_concerto_participantes_observaciones_repertorio.sql` (después de `20260924210000`, que todavía lee `obra`). `supabase/migrations/20260929142915_concerto_participantes_fragmentos.sql` agrega los dos fragmentos y copia `observaciones` con texto a `fragmento_orquesta` si ese campo estaba vacío. Aplicadas al proyecto linked.

## Ganadores → ejecución 2027 (2026-12-05)

- [x] Columna `repertorio_obras.id_concerto_participante` + índice único parcial.
- [x] Semilla top 5 Concerto Competition 2026 → giras 2027:
  - Montoya (part. 1) → Horizontes del romanticismo ruso (`ro` 754)
  - Diaz (part. 8) → Ecos del alma (`ro` 762)
  - Saltrón (part. 3) → El fuego del romanticismo (`ro` 764)
  - Ibañez (part. 4) → Donde habita el sonido (`ro` 768)
  - Rodriguez (part. 14) → Música para el Encuentro (`ro` 785)
- [x] Al asociar, también se setea `ids_solistas` con el integrante del participante.
- [x] **Difusión** (`GiraDifusion`): en Sección Programa, debajo de la obra ganadora aparecen el solista y el badge «Ganador de Concerto Competition (año)»; en Sección Artistas el mismo badge bajo el solista. Helpers: `formatConcertoWinnerBadge`, `concertoWinnerFromRepertorioObra`, embed `REPERTORIO_OBRA_CONCERTO_GANADOR_EMBED`.
- [x] **GirasView (tarjetas + tabla, 2026-12-05):** `useGirasList` enriquece con `concerto_ganadores` (`fetchConcertoWinnersByProgramaIds`). Trofeo ámbar junto al solista; en móvil (slide título y fila de tabla) también un chip con el badge completo.
- Migración: `supabase/migrations/20261205024850_repertorio_obras_concerto_ganador.sql` (aplicada al linked).

## Archivos

- `src/App.jsx`: ítem de menú, tab y vista.
- `src/utils/appNavigation.js`: tab `competition`. `src/utils/documentTitle.js` titula por el modo `CONCERTO`, no por la query.
- `src/utils/concertoCompeticion.js`: electorado (roster estable y votantes invitados por instancia), horarios, RPCs, participantes, reconciliación del bloque y proyección de `notas_especificas`. `tituloPlanoObra` aplana el título de catálogo para el PDF.
- `src/utils/concertoResultadosPdf.js`: PDF del ranking de la edición.
- `supabase/migrations/20261023130955_concerto_votantes_extra.sql`: tabla `concerto_instancia_votantes`, alta solo de no estables, y `concerto_guardar_boleta` / `concerto_borrar_puntaje` aceptan al invitado de esa instancia. Al fusionar integrantes, la fila sigue a la ficha que queda.
- `src/views/Concerto/ConcertoCompetitionView.jsx`
- `src/views/Concerto/ConcertoParticipantesTable.jsx`
- `src/views/Concerto/ConcertoBallot.jsx`
- `src/views/Concerto/ConcertoModals.jsx`
- `supabase/migrations/20260924220000_concerto_participantes_observaciones_repertorio.sql`
- `supabase/migrations/20260924232306_concerto_boleta_guardado_parcial.sql`: `concerto_guardar_boleta` acepta un puntaje (o varios) por upsert y no reemplaza el resto de la boleta.
- `supabase/migrations/20260925005109_concerto_promedios_puntajes_parciales.sql`: `concerto_promedios` promedia todos los puntajes guardados del participante.
- `supabase/migrations/20260925010247_concerto_borrar_puntaje.sql`: `concerto_borrar_puntaje` borra un puntaje del votante si la ventana está abierta.

## Verificación (24 sep 2026)

Comparado con `supabase/migrations/20260924180000_concerto_competicion_votacion.sql`: columnas, argumentos de las tres RPCs y la escala (7 a 10 de a 0,5) coinciden con la UI. Los votos no se leen ni escriben fuera de las RPCs.

En `http://localhost:5173/?tab=competition`, con la sesión ya abierta:

- El ítem se llama «Concerto Competition» y queda inmediatamente encima de Feedback, en la lista desplazable. La edición «Concerto Competition 2026» carga vigencia 1 sep 2026 00:00 a 30 nov 2026 23:59 (hora Argentina).
- Se ven las tres instancias, con gira, participantes y obras. Resultados vacíos (sin votos).
- Guardar `abre_en`/`cierra_en` de La Fuerza del Legado no quedó bloqueado por falta de votos. Después se volvió a dejar la ventana en null.
- No se abrió una boleta de músico: las ventanas siguen sin definir y abrirlas publicaría la votación. Tamara Santander figura vinculada (Tamara Belén Cortés Araya); no apareció el aviso de participante sin integrante. Réquiem de Mozart muestra gira «Sinf 14/26. W.A Mozart».

## Verificación de la grilla (24 sep 2026)

En `http://localhost:5173/?tab=competition` la lista apilada pasó a una tabla con Participantes, Observaciones, Obra de repertorio, Drive, Orgánico y acciones compactas. Las observaciones de la semilla siguen en el campo (por ejemplo el texto de Glière). Las ventanas `abre_en`/`cierra_en` siguen vacías.

Se vinculó «Hommage a Mozart» a Jorge Fidel Montoya Vasquez: la fila mostró el título, el orgánico `2.2.2.2 - 2.2.0.0 - Perc - Str` y el enlace de Drive de `obras.link_drive`. En la gira 13 quedó el bloque «Concerto Competition» con esa fila (`repertorio_obras` 650). Al desvincular, la fila salió del bloque y el participante volvió a «Vincular». El bloque vacío de esa prueba se borró a mano; la app, igual que el repertorio al quitar la última obra, lo habría dejado vacío.

## Verificación del click (24 sep 2026)

`concerto_guardar_boleta` acepta un solo puntaje y, en un segundo llamado, actualiza esa fila sin duplicarla. La prueba se revirtió: no quedó ningún voto. En el navegador, la sesión abierta es de staff y no muestra «Tu votación», así que el texto «Sincronizando…» / «Sincronizado.» no se vio en un click real.

## Verificación de la nota (25 sep 2026)

Jorge Fidel Montoya Vasquez sigue vinculado a `repertorio_obras` 651 (obra 3649, gira 13). `notas_especificas` quedó en dos líneas, con un solo salto `\n`:

```
Jorge Fidel Montoya Vasquez
concierto para corno y orquesta de Reinhold Glière
```

No se tocaron `obras.link_drive`, `obras.instrumentacion`, `obras_particellas`, votos ni fechas. En el repertorio de la gira 13 el post-it de esa fila muestra esas dos líneas, aparte del título de catálogo.
