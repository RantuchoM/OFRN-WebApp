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
- [x] Inscripción por edición (2027/2028): la propuesta es un `concerto_participantes` de la edición sin instancia; el editor vincula obra y la asigna a una instancia (ver «Inscripción»).
- [x] Inscripción: audiciones, otras observaciones y guardado en borrador si faltan datos obligatorios.
- [x] Inscripción: la partitura es Google Drive con acceso del Archivo, o ficha IMSLP con versión de score y de partes.

## Contrato de datos

Cliente: `src/services/supabase.js`. No hay `select` / `insert` / `update` / `delete` sobre `concerto_votos`.

Tablas:

- `concerto_ediciones` (`id`, `nombre`, `visible_desde`, `visible_hasta`, `inscripcion_hasta` nullable)
- `concerto_instancias` (`id`, `id_edicion`, `id_gira`, `titulo`, `abre_en`, `cierra_en`, `orden`). `id_gira` → `programas.id`
- `concerto_participantes` (`id`, `id_edicion` NOT NULL, `id_instancia` **nullable**, `observaciones` legacy, `fragmento_solista`, `fragmento_orquesta`, `orden`, `id_repertorio_obra`, `propuesta_compositor`, `propuesta_obra`, `propuesta_duracion` int segundos 1–14400, `propuesta_enlace_audio`, `propuesta_enlace_partitura`, `propuesta_observaciones`, `inscripcion_borrador` bool default false, `id_inscriptor` → `integrantes` SET NULL, `inscripto_en`, `id_obra` → `obras` SET NULL). Trigger `concerto_participantes_edicion`: con instancia, completa o valida `id_edicion` contra la de la instancia. Obra efectiva: la de `id_repertorio_obra` si existe, si no `id_obra`.
- `concerto_participante_integrantes` (`id_participante`, `id_integrante`): sigue siendo quién toca (1–2), también para inscriptos.
- `concerto_instancia_votantes` (`id_instancia`, `id_integrante`, `created_at`). Una fila por persona y fase. No admite estable ni vacante (`es_simulacion`). Si la persona pasa a estable o a vacante, la fila se borra.
- `repertorio_obras.id_concerto_participante` (nullable FK → `concerto_participantes.id`, `ON DELETE SET NULL`): vincula la **ejecución** de concierto (fila del programa de gira) con el participante ganador. Distinto de `concerto_participantes.id_repertorio_obra`, que apunta a la fila del bloque «Concerto Competition» de la gira de audición. Unique parcial: un ganador → a lo sumo una ejecución.

RPCs:

- `concerto_guardar_boleta({ p_id_votante, p_id_instancia, p_puntajes })`. `p_puntajes` es JSON `[{ id_participante, puntaje }, ...]`, uno o varios. Hace upsert de esos puntajes y no borra el resto de la boleta de ese votante. Respuesta `{ ok, error }`. Habilita a un estable no vacante, o a quien tenga fila en `concerto_instancia_votantes` de esa instancia.
- `concerto_mi_boleta({ p_id_votante, p_id_instancia })` → `{ id_participante, puntaje }`.
- `concerto_promedios({ p_id_viewer, p_id_instancia })` → `{ id_participante, promedio, cantidad }`. Promedio y cantidad de todos los puntajes de `concerto_votos` de ese participante, aunque la boleta esté incompleta. No devuelve al votante. Solo si el viewer es editor o admin.
- `concerto_borrar_puntaje({ p_id_votante, p_id_instancia, p_id_participante })` → `{ ok, error }`. Borra solo ese puntaje de ese votante, y solo si `abre_en <= now <= cierra_en` y el votante sigue habilitado (estable no vacante, o invitado de esa instancia).

**Filtro «sin instancia»:** un participante con `id_instancia` null (inscripto todavía no asignado) no entra en boleta, puntajes, promedios, ranking, tabla de la instancia, cola de orden, bloque/carpetas de la gira ni tarjeta Concerto del repertorio / Mis Partes. En SQL, `concerto_guardar_boleta`, `concerto_mi_boleta`, `concerto_promedios` y `concerto_borrar_puntaje` filtran por `id_instancia = p_id_instancia` (NULL nunca iguala). En el cliente, `selectParticipantesAsignados` (`.not("id_instancia","is",null)` + `.in(...)`) en `fetchEditionBundle`, `fetchConcertoPorRepertorio` y `reconcileConcertoBlock`, y el mismo `.not` en los dueños de filas de `deleteUnlinkedBlockRows`. Los votos siguen apuntando al id del participante; quitar la instancia se rechaza si ya tiene votos.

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
- **Músico:** el ítem se muestra solo si ahora está entre `visible_desde` y `visible_hasta` de alguna edición y, en esa edición, `fetchRosterForGira` lo deja como electorado de al menos una instancia o tiene una fila en `concerto_instancia_votantes` de al menos una instancia. También se muestra a cualquier integrante no vacante mientras alguna edición tenga la inscripción abierta, o si tiene propuesta en una edición vigente (`concerto_inscripcion_ediciones`, usado por `musicianCanSeeConcerto`).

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

No ve resultados. Pestañas solo si tiene más de una: «Inscripción» (si la edición tiene la inscripción abierta o ya tiene propuesta ahí) e «Instancias» (si vota en alguna). Una tarjeta por instancia en la que es electorado: la convocatoria estable de la gira, o la invitación manual de esa fase. Un invitado no ve las otras instancias de la edición.

Si hay al menos una instancia abierta, esas tarjetas van arriba y el resto abajo. Dentro de cada grupo se conserva el orden de la edición. Si ninguna está abierta, el orden no cambia. La grilla de gestión del admin o editor sigue el orden de la edición.

Fuera de la ventana abierta: la línea 1 es el nombre y, si hay obra vinculada, « - » más `obras.titulo`; debajo, «Audición con orquesta» y «Audición sin orquesta». Sin controles de puntaje y sin promedios. Texto de si todavía no abre, está cerrada, o falta definir la ventana.

Con la ventana abierta: escala arriba y una fila por participante que no lo incluye, con el nombre, la obra, los dos fragmentos y los siete puntajes. Cada click persiste ese puntaje.

La boleta no colapsa: con la ventana abierta cada fila muestra de una el nombre, la obra, las audiciones y el puntaje con el tachito; si todavía no abre o ya cerró, se ve esa misma identidad y el texto de la ventana, sin acordeón ni puntaje.

## Editor y admin

El rol (`admin` o `editor`, no curador) decide pestañas, edición y resultados. La boleta no depende del rol: si el usuario está en el electorado de esa instancia, la ve igual que un músico. Con «Ver como…» activo, un admin que no es `ofrn.archivo@gmail.com` no pide `concerto_mi_boleta` ni muestra puntajes ni tachito de la persona impersonada; el ranking de promedios sigue. Esa cuenta, por la sesión real y no por el id que pinta «Ver como», es la única que sí ve esa boleta. Sin «Ver como», cada uno ve solo la suya.

Tres pestañas, estilo interruptor (fondo `slate-100`, pestaña activa blanca): «Inscripción», «Instancias» y «Resultados». Al elegir edición, la pestaña inicial es Inscripción si la edición tiene `inscripcion_hasta` y todavía no tiene instancias; si no, Instancias. «Actualizar» no cambia la pestaña elegida.

- Instancias: la gestión (edición, instancias, participantes, ventanas, votantes invitados) y, en cada instancia donde es electorado, la sección «Tu votación» con la misma boleta. Un editor que no está en esa gira ni fue invitado a esa instancia no vota ahí.
- Resultados: el ranking único de la edición elegida, sin la grilla de gestión.

Aunque también sea músico, ve el panel de gestión.

- Nombre, vigencia (`visible_desde`, `visible_hasta`) e «Inscripción hasta» (`inscripcion_hasta`, vacío = sin inscripción) de la edición se ven como texto. Editar los habilita; «Guardar cambios» vuelve a lectura. Los tres entran en el aviso de cambios sin guardar.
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

`fragmento_solista` y `fragmento_orquesta` son los textos del concurso, uno encima del otro. Todas las etiquetas «Audición con/sin orquesta» (participantes, boleta, modal, inscripción, `ConcertoFragmentoBloque`) usan `AudicionLabel` (`src/components/repertoire/AudicionLabel.jsx`), que subraya solo «con» o «sin». `observaciones` queda como columna legacy: la migración `20260929142915` copió el texto existente a `fragmento_orquesta` y dejó `fragmento_solista` vacío. La UI no vuelve a mostrar `observaciones`. No se copian al título del catálogo ni a `repertorio_obras.titulo_concierto`, y la competencia ya no escribe `repertorio_obras.notas_especificas`. Esa nota sigue siendo el post-it editable del repertorio.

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

## Inscripción (2026-12-18)

Modelo único: cada propuesta es una fila de `concerto_participantes` de la edición con `id_instancia` null. Asociarla a un concierto es asignarle `id_instancia`; desde ahí es un participante más (tabla de la instancia, boleta, bloque de la gira). No hay tabla aparte: `concerto_inscripciones` (migraciones `20261218203300` y `20261218203900`) se borró vacía en `20261218204500`.

Edición sembrada: **Concerto Competition 2027/2028** (id 2), visible desde 18/12/2026 00:00 hasta 29/03/2027 23:59 (-03), `inscripcion_hasta` 29/03/2027 23:59 (-03), sin instancias. La inscripción está abierta mientras `now < date_trunc('minute', inscripcion_hasta) + 1 minuto` (el minuto final cuenta); el cliente replica la regla en `inscripcionAbierta`.

**Una propuesta por persona y edición:** índice único parcial `concerto_participantes_una_propuesta_por_edicion (id_edicion, id_inscriptor) WHERE id_inscriptor IS NOT NULL`, y la RPC de alta lo chequea antes con mensaje claro. Después de eliminarla se puede volver a inscribir mientras siga abierta.

RPCs (`security definer`, auth propia con anon key):

- Músico (integrante no `es_simulacion`): `concerto_inscripcion_ediciones(p_id_integrante)` → ediciones con inscripción abierta o con propuesta propia en edición vigente; `concerto_mi_inscripcion(p_id_integrante, p_id_edicion)`; `concerto_inscripcion_alta(…, p_compositor, p_obra, p_duracion, p_enlace_audio, p_enlace_partitura, p_fragmento_orquesta, p_fragmento_solista, p_observaciones, p_borrador)` crea el participante (sin instancia, `orden` 0) y la fila en `concerto_participante_integrantes`; `concerto_inscripcion_editar` y `concerto_inscripcion_eliminar` solo sobre la propia, con la inscripción abierta y sin `id_instancia`. Respuesta `{ ok, error, participante }`.
- Editor o admin (`rol_sistema` con admin o editor): `concerto_inscripciones_listado(p_id_viewer, p_id_edicion)` (inscriptos de la edición, asignados o no); `concerto_participante_vincular_obra(p_id_viewer, p_id_participante, p_id_obra|null)` sin plazo; `concerto_participante_asignar_instancia(p_id_viewer, p_id_participante, p_id_instancia|null)`. Asignar exige misma edición, que no tenga instancia y que no esté en borrador; `orden` al final. Quitar se rechaza si hay votos; copia la obra de la fila de repertorio a `id_obra`, limpia `id_repertorio_obra` y devuelve `id_gira_anterior`.
- `merge_integrantes` mueve `id_inscriptor` a la ficha que queda (si las dos tenían propuesta en la misma edición, la de origen queda sin inscriptor).

UI (`ConcertoInscripcionTab`):

- Orden en la pestaña: el editor o admin (`isConcertoStaff`: `rol_sistema` con admin o editor) ve primero **Inscriptos** y después **Tu propuesta** / **Inscribirme**. El músico que no es staff ve solo su propuesta, en el mismo lugar de siempre.
- **Tu propuesta** (cualquiera que pueda inscribirse, sin «Ver como»): formulario Compositor, Obra, Duración (mismo `DurationTextInput` que WorkForm; `inputToSeconds`; un entero solo son minutos; se muestra con `formatSecondsToTime`), Enlace de audio, Enlace de Google Drive o IMSLP, Audición sin orquesta, Audición con orquesta y Otras observaciones. Las audiciones son los mismos `fragmento_orquesta` / `fragmento_solista` de la instancia (opcionales, como en el alta de participante). Observaciones van a `propuesta_observaciones` con formato enriquecido (`FimbaRichTextEditor` compacto; lectura con `RichTextPreview`); no se reabre `observaciones` legacy. Las audiciones siguen en texto plano, igual que en la instancia. Obligatorios para confirmar: compositor, obra, duración, audio y partitura. «Guardar borrador» persiste aunque falte alguno, si hay al menos un dato y los que están cargados tienen formato válido; queda `inscripcion_borrador` y no manda mail. «Inscribirme» confirma. Con propuesta: detalle con Editar / Eliminar. Alta, Guardar cambios, Guardar borrador y Eliminar piden confirmación; el botón dice «Guardando…». «Podés editar hasta el 29/03/2027 a las 23:59». Solo lectura si ya tiene instancia («ya está asignada a …») o si cerró. Cambios sin guardar → aviso de la app (`registerUnsavedLeaveGuard`). Un borrador se ve con el badge «Borrador».
- **Inscriptos** (editor o admin): tabla en escritorio y tarjetas en móvil con nombre de preferencia, instrumento, propuesta (enlaces en pestaña nueva, audiciones y observaciones), obra de repertorio, instancia y fecha. Un borrador se marca y no se puede asignar. Obra: `RepertoireWorkPickerModal` + el mismo render que 2026 (compositor, `RichTextPreview`, Drive, orgánico); una vez asignada se gestiona en la instancia. «Asignar a instancia…» (instancias de esa edición) con confirmación: la fila pasa a la tabla de la instancia y, si la instancia tiene gira y hay obra, `linkParticipanteObra` entra en la cola por gira. «Quitar de la instancia» (X) con confirmación: vuelve al listado y se encola la reconciliación de la gira anterior, que borra la fila huérfana del bloque y sus atajos de Drive.
- Edición sin `inscripcion_hasta`: los músicos no ven la pestaña; el editor la ve con un aviso para cargar la fecha en Editar.

**Partitura:** el enlace tiene que ser de Google Drive (`drive.google.com` o `docs.google.com`) o una ficha de IMSLP (`imslp.org/wiki/…`). Otro host se rechaza en el formulario y en `_concerto_propuesta_error`. Si es Drive, `concerto-partitura` (`verificar_drive`) pregunta con la cuenta OAuth del Archivo si puede abrir el archivo o la carpeta: alcanza con que sea público (cualquiera con el enlace) o que esté compartido con `ofrn.archivo@gmail.com`. Si no, no se guarda y el formulario pide compartir el enlace con esa cuenta como lector o dejar que cualquiera con el enlace pueda verlo. Si es IMSLP, la misma función (`imslp_ficha`) lee el wikitext, sigue redirects y lista las versiones de score (`Full Scores`, `Scores`, `Scores and Parts` y Complete Score sueltos bajo FILES, como en cuartetos) y, por cada grupo de `Parts` (por ejemplo Piano Solo y Orchestra), las versiones de partes. El músico elige una versión de score y una de cada grupo de partes. El selector muestra miniatura, descripción, editor, editorial, año, copyright, notas, número IMSLP, tamaño, páginas y cantidad de descargas, como en la ficha IMSLP. Esa selección se guarda en `concerto_participantes.partitura_imslp` (jsonb: `ficha_url`, `titulo`, `completa`, `score` y `partes[]` con `grupo`, `id`, `label`, `descripcion`, `editor`, `editorial`, `anio`, `copyright`, `notas`, `reprint`, `tipo`, `grabador`, `arreglista`, `escaner`, `uploader`, `fecha`, `imslp_id`, `paginas`, `tamano`, `descargas`, `region`, `miniatura` y `archivos[{nombre,url,miniatura,tamano,imslp_id,paginas,descargas}]`; migración `20261220025500`), no en Otras observaciones, que quedan solo para texto libre. Esa migración pasó los bloques viejos «Selección IMSLP» a la columna y los sacó de las observaciones. `concerto_inscripcion_alta` / `_editar` reciben `p_partitura_imslp` (default null; se guarda solo si el enlace es de IMSLP, con el mismo plazo y la regla de «sin instancia»). En el formulario, con la edición guardada se ve un resumen (editor de score y de cada grupo de partes, label completo y link a la ficha) y «Cambiar edición» vuelve a leer la ficha con la versión actual marcada (por `id` + `label`, o por `label` si la ficha cambió). Si el enlace pasa a otra obra, la edición se limpia y hay que elegir de nuevo. La edición entra en la comparación de cambios sin guardar y en el borrador. Confirmar exige la selección completa (si falta, se abre el selector); el borrador puede quedar sin elegir. En Inscriptos se ve el resumen corto con link a IMSLP, y el editor o admin puede cambiarla con el mismo selector en un modal (`concerto_participante_partitura_imslp`, sin plazo, como vincular obra). El mail de alta suma la fila «Edición IMSLP». IMSLP no informa el año por separado, así que `anio` queda null salvo que `imslp_ficha` lo devuelva. Un PDF suelto de IMSLP o `Special:ImagefromIndex` no alcanza: hace falta la ficha de la obra. El selector y el resumen de la edición son los mismos que usa WorkForm (`ImslpEdicion.jsx`).

**Estado del enlace de partitura (2026-12-20):** junto al campo (Drive o IMSLP) hay un indicador siempre visible (`EstadoEnlace` en `src/views/Concerto/ConcertoEnlaceEstado.jsx`). Campo vacío: nada. Sin verificar (nunca revisado, o el enlace cambió desde la última revisión): alerta ámbar «Sin verificar» y botón «Verificar», usable mientras se edita, sin guardar. Verificando: spinner y «Verificando…». Con acceso: check verde con fecha y hora (en Drive, «Archivo puede abrir «…»» y si es público o compartido). Sin acceso o error: alerta roja con el motivo y «Volver a verificar». El ícono es el botón (`aria-label` con el estado; tooltip `z-[110]`; resultado en `aria-live="polite"`): clic verifica o vuelve a verificar, también sobre el check. Editar el enlace vuelve a «Sin verificar».
- **Persistencia:** `concerto_participantes.partitura_verificada_url`, `partitura_verificada_en`, `partitura_verificacion_ok`, `partitura_verificacion_error`. Las escribe solo `concerto-partitura` cuando recibe `participanteId` y el enlace revisado es igual a `propuesta_enlace_partitura`. El resultado vale solo si `partitura_verificada_url` coincide con el enlace actual (`estadoVerificacionGuardada`). Al guardar la propuesta con un enlace no revisado en la base, el cliente lo revisa en segundo plano para dejarlo grabado. Un enlace nuevo, antes del primer guardado, vive solo en el formulario.
- **Músico** (su propuesta, en el formulario y en el detalle): «Volver a verificar» y, si es Drive sin acceso, los pasos para compartir con `ofrn.archivo@gmail.com` como Lector o «Cualquier persona con el enlace». No ve «Solicitar acceso»: el mail le llegaría a él mismo.
- **Editor o admin** (Inscriptos, cada fila): el mismo indicador, «Volver a verificar» y, si es Drive sin acceso, «Solicitar acceso». Pide confirmación (`useConfirmDialog`), dice «Enviando…» y avisa con toast. `concerto-partitura` (`solicitar_acceso`, `viewerId` con `rol_sistema` admin/editor) vuelve a revisar el enlace (si ya hay acceso no manda nada), y manda el mail al `integrantes.mail` del inscriptor, asunto «Concerto Competition — Solicitud de acceso a tu enlace de Drive», con el enlace y los dos caminos para compartir. Graba `propuesta_acceso_solicitado_en`; el botón queda deshabilitado 10 minutos (también en el servidor) y la fila muestra «Acceso pedido el …». Sin mail cargado (`inscriptor_tiene_mail`), el botón se deshabilita y lo explica.
- **Drive API:** no permite crear solicitudes de acceso. `accessproposals` solo tiene `get`, `list` y `resolve`, para quien aprueba ([guía](https://developers.google.com/workspace/drive/api/guides/pending-access): «Access proposals can't be created using the Drive API»). Por eso el pedido es un mail.
- **Remitente:** primero la Gmail API con el OAuth del Archivo (`G_REFRESH_TOKEN`, remitente `ofrn.archivo@gmail.com`); hoy ese token no tiene `gmail.send`. Si falta, SMTP del Archivo con el secret `ARCHIVO_GMAIL_PASS` (contraseña de aplicación, sin cargar todavía). Si tampoco, la cuenta `GMAIL_USER` de `mails_produccion`, que no es `ofrn.archivo@gmail.com`, con Reply-To a `ofrn.archivo@gmail.com`. El toast muestra desde qué cuenta salió.

**Duración de las audiciones:** solo en el formulario de inscripción, «Audición sin orquesta» va primero, con «Primera parte, interpretación individual · entre 4 y 6 minutos» bajo el label, y después «Audición con orquesta», con «Segunda parte, junto a la orquesta · entre 5 y 7 minutos». Debajo de cada duración va «Indicá claramente los números de compás o letras/números de ensayo». Las ayudas quedan fuera del `<label>` y se asocian al campo con `aria-describedby`, para que no se lean dos veces. Es texto fijo en `ConcertoInscripcionTab.jsx` y no se guarda en la base. Las demás vistas (repertorio, Mis Partes, participantes, boleta, modal, detalle y listado) siguen con «con orquesta» arriba y sin rangos.

**Salir con cambios:** el diálogo «Cambios sin guardar» (salir de la vista, cambiar de edición, Actualizar o Cancelar la edición) suma «Guardar borrador» (`secondaryAction` de `useConfirmDialog`) mientras la propuesta no esté enviada (nueva o ya en borrador): guarda el borrador en la base sin confirmación ni mail y la navegación sigue; si falla la validación del borrador, se queda en el formulario con el error. Con una propuesta ya enviada no aparece, porque guardarla como borrador la sacaría de enviada: solo «Seguir editando» y «Descartar».

**Mails:** alta y baja a `filarmonica.scrn+concerto@gmail.com` y `ofrn.archivo+concerto@gmail.com` por la edge function existente `mails_produccion` (`action: enviar_mail`, plantilla `html_libre`, `detalle.asunto` / `detalle.html`), con nombre, instrumento, compositor, obra, duración, enlaces, audiciones, observaciones y fecha. El mail de alta sale al confirmar, no al guardar un borrador. La baja de un borrador no manda mail. Si el mail falla, la propuesta queda guardada y aparece un toast de aviso (`enviarMailInscripcion` nunca lanza).

Migraciones: `20261218203300_concerto_inscripciones.sql` (columna `inscripcion_hasta`, edición 2027/2028, helpers), `20261218203900_concerto_inscripciones_obra.sql`, `20261218204500_concerto_inscripcion_participantes.sql` (modelo unificado), `20261219050107_concerto_inscripcion_borrador_fragmentos.sql` (audiciones, observaciones y borrador), `20261219050421_concerto_inscripcion_observaciones_html.sql` (observaciones en HTML), `20261220011953_concerto_inscripcion_partitura_drive_imslp.sql` (la partitura solo puede ser Drive o IMSLP), `20261220025500_concerto_inscripcion_partitura_imslp.sql` (edición IMSLP en columna propia; su `_concerto_participante_json` conserva los campos de verificación de `20261220024509` / `20261220024803`), `20261220024509_concerto_partitura_solicitud_acceso.sql` (`propuesta_acceso_solicitado_en`), `20261220024803_concerto_partitura_verificacion.sql` (resultado de la verificación), `20261220025600_concerto_participante_json_partitura.sql` (`_concerto_participante_json` con IMSLP, verificación, pedido de acceso e `inscriptor_tiene_mail`). Aplicadas al linked. La función `concerto-partitura` revisa el acceso de Drive y lee la ficha IMSLP.

Verificación (18/12/2026, super-admin, viewport móvil): alta con validación, edición (20 → 21:30), aviso de cambios sin guardar, baja; mails de alta y baja con 200 de `mails_produccion`; listado; vincular obra; asignar a una instancia de prueba sin gira de 2027/2028 y quitarla (la tarjeta propia pasa a solo lectura y vuelve). 2026 sin cambios (15 participantes con instancia, ranking igual). Datos de prueba borrados; queda solo la edición. No verificado de punta a punta: asignar a una instancia con gira (cola del bloque y Drive) y la vista de un músico sin rol.

Verificación (19/12/2026, admin, escritorio): borrador incompleto con audiciones en texto plano y Otras observaciones con barra enriquecida; detalle y listado muestran negrita, cursiva y viñeta sin tags; Inscribirme sin obra muestra «Indicá la obra.»; 2026 sigue en texto plano. Datos de prueba borrados. No se confirmó una inscripción completa en esta pasada (el mail de alta no se reenvió).

Verificación (19/12/2026, admin, escritorio): YouTube rechazado; Drive sin acceso pide compartir con `ofrn.archivo@gmail.com` o dejar lectura pública; carpeta pública de Farrenc aceptada; ficha IMSLP del Concierto n.º 5 de Beethoven lista score, piano solo y orquesta, y el borrador guarda la selección en Otras observaciones. Datos de prueba borrados. No se pulsó Inscribirme.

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
- `src/views/Concerto/ConcertoInscripcionTab.jsx`: pestaña Inscripción (propuesta propia y listado del editor).
- `src/utils/concertoInscripcion.js`: RPCs de inscripción, validación de la propuesta y mails.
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
