# Convocatorias: Grupos

Grilla de Gestión en `/management/convocatorias_grupos`. El informe de asistencia sigue en `/management/convocatorias` con el nombre **Convocatorias: Informe**.

Quien puede abrir Gestión ve la grilla. Solo `isEditor` (admin, editor, curador) cambia celdas. El resto ve los estados sin desplegable.

## Filtros

- Fechas con el mismo `DateRangePicker` del listado de giras. Arranca en **Desde hoy** (hoy → 31/12). Un programa entra si `programOverlapsDateRange` pisa el rango. Cancelada no entra.
- Tipos: Sinfónico, Camerata Filarmónica y Jazz Band activos. Ensamble y Comisión se tildan aparte. El chip usa `getProgramStyle`.

## Grilla

Columnas: programas del filtro, por `fecha_desde`. Encabezado con el color de `PROGRAM_TYPES` (fecha y nomenclador). Pasar el mouse o hacer click abre el mismo popover que Convocatorias: Informe (`ProgramaHeaderTooltip`): tipo, zona, nomenclador, fechas, localidades, título, convocatoria y enlace al repertorio. El click deja el popover fijo hasta otro click, Escape o scroll. El cuerpo de la columna usa el mismo tono, atenuado. La primera columna queda fija.

Filas: familias (`Cuerdas`, `Maderas`, `Bronces`, `Percusión`) y, en el mismo bloque, el ensamble `Prod.` (convocatoria de ensamble, no familia). Después un separador, las cameratas (nombre que empieza con CF, más Jazz Band), otro separador, y abajo los ensambles regionales (`listEnsamblesForServiciosReport`: sin CF, sin Jazz Band, sin Prueba, sin Prod.).

La celda de ensamble usa `classifyProgramaEnsambleConvocatoria`:

| Estado | Acción |
| --- | --- |
| No | Convocar (`ENSAMBLE` de ese id) |
| Familia o CF | Excluir (`EXCL_ENSAMBLE`; la fuente de familia o camerata queda) |
| Ensamble | Descartar (saca solo esa fila `ENSAMBLE`) |
| Excluido | Quitar exclusión |

Familia, CF y Prod.: **No** / **Convocar**, **Sí** / **Descartar**. La celda de Prod. no muestra Familia, CF, Ensamble ni Excluido. Familia escribe `FAMILIA`. CF y Prod. escriben `ENSAMBLE` de ese id. Convocar también saca un `EXCL_ENSAMBLE` de ese id si existía.

El control cerrado usa el color del estado: No slate, Sí y Ensamble esmeralda, Familia índigo, CF fucsia, Excluido rojo. Cada opción del menú usa el color del estado al que lleva.

El cambio reescribe las fuentes de **ese** programa (`ENSAMBLE`, `FAMILIA`, `EXCL_ENSAMBLE`) y no toca otros tipos si el reemplazo los vuelve a omitir: es el mismo reemplazo que ya hace la nómina.

## Avisos

Misma regla que la nómina (`giraFuentesGrupos.js` + `RosterBajaModal`). No ausenta.

- Alta: la casilla elige quién recibe el mail. Quien queda destildado entra igual, sin mail.
- Baja: la casilla elige a quién se desconvoca. Quien queda destildado se queda como convocatoria manual, sin mail.

El mail sale si `notificacion_inicial_enviada` y `notificaciones_habilitadas`. Si no, el modal dice que entran o salen sin mail. La cola espera 6 segundos. Salir de la pantalla con mails en cola pide enviar, cancelar o quedarse.
