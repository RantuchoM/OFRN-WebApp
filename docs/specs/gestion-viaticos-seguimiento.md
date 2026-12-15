# Spec: Gestión → Seguimiento de viáticos

## Objetivo

Informe en **Gestión → Seguimiento viáticos** (`/management/viaticos_seguimiento`) que consolida **todos los viáticos individuales** (`giras_viaticos_detalle`) del año seleccionado en una planilla estilo Sheets, con marca de color editable.

## Alcance

- Fuente: solo `giras_viaticos_detalle` (no manuales, no destaques, no SCRN).
- **Solo lectura:** persona/rol/tramo, salida, regreso, programa, monto.
- **Editable y persistido:** `seguimiento_color` (`amarillo` | `verde` | `celeste` | `rojo`).
- La misma marca se ve y se cambia en la tabla de viáticos de la gira (`ViaticosTable`, columna Color a la **derecha**) con el control compartido; no hay un segundo sistema de color. En `ViaticosTable` el tinte pinta **toda la fila** salvo **Salida**, **Llegada** y **Días** (quedan blancas). El panel masivo de la gira la ofrece como **tercera opción al cargar** (junto a Editar Datos y Exportar y Comunicar), con el desplegable visible sin entrar a Editar Datos; también sigue en el acordeón de edición combinada.
- Filtro por año de `programas.fecha_desde` (default: año calendario actual) + búsqueda por nombre/programa.
- Filtro de **persona** en la barra (y el de columna, mismo estado): valores únicos de apellido y nombre.
- Filtro de barra **Dev/Reint**: Todos / Solo devoluciones / Solo reintegros (filas con `devolucion` o `reintegro` &gt; 0). Aplica también a Excel/PDF.
- Filtros por columna (valores únicos con checkboxes) en persona, salida, regreso, programa y color.
- Filtros por **rango** en columnas numéricas Anticipo, Dev/Reint y Rendición: Desde (≥), Hasta (≤) o ambos (rango inclusivo). Aplica también a Excel/PDF.
- Export **Excel** y **PDF** de las filas filtradas, con total al pie (anticipo, rendición, dev/reint y desglose).
- Excel: columnas visibles de la planilla. El desglose de anticipo (`Ant. …`) y de rendición (`Rend. …`) va agrupado y oculto; el `+` de Anticipo y de Rendición lo despliega.
- PDF apaisado (A4 horizontal): cada fila ocupa dos renglones, anticipo (naranja) arriba y rendición (verde) abajo, como las celdas apiladas de `ViaticosTable`. Persona, salida, regreso, programa, dev/reint y color abarcan las dos filas.

## Columnas (UI)

| Columna | Origen |
|--------|--------|
| Persona / Tramo / Rol | `Apellido, Nombre` + `etiqueta_tramo`/`Tramo N` + `cargo` o `giras_integrantes.rol` |
| Salida | `backup_fecha/hora_salida` (fallback eventos de tramo) + vehículo (`patente_oficial` / particular / otros) |
| Regreso | Idem llegada |
| Programa | `formatProgramNomenMes` (`mes_letra \| nomenclador \| zona`) |
| Anticipo | Total anticipado (viático efectivo + gastos), previo a rendición. Ojo 👁 despliega desglose (Viático + Movilidad/Combustible/Alojamiento/Capacit./Mov. Otros/Otros) |
| Dev/Reint | Si rendido &lt; anticipo → **Dev** (celeste); si rendido &gt; anticipo → **Reint** (rojo). Colores invertidos respecto al diseño inicial. |
| Rendición | Suma de `rendicion_viaticos` + gastos rendidos. Ojo 👁 muestra los mismos conceptos en modo rendición (apilado naranja/verde/diff si ambos ojos activos) |
| Color | desplegable persistido (`seguimiento_color`) con muestra de color; pinta la fila |

La marca es **por fila** de `giras_viaticos_detalle` (si hay tramos, cada tramo puede tener color distinto). No es un color del integrante en catálogo.

La columna **Tipo** (`seguimiento_tipo`: Viatico / Reintegro) se retiró de la planilla. El campo sigue en DB por compatibilidad pero ya no se edita ni exporta desde Gestión.

## Base de datos

Migración `20260831201720_giras_viaticos_detalle_seguimiento.sql`:

- `seguimiento_tipo text` nullable, check `viatico|reintegro` (legado, no se usa en UI)
- `seguimiento_color text` nullable, check `amarillo|verde|celeste|rojo`

## Archivos

| Área | Archivo |
|------|--------|
| Servicio | `src/services/viaticosSeguimientoService.js` |
| Filtros (tipo Dev/Reint + rangos) | `src/utils/viaticosSeguimientoFilters.js` |
| Control de color | `src/components/viaticos/SeguimientoColorSelect.jsx` (también `ViaticosTable` y panel masivo) |
| Panel masivo gira | `src/views/Giras/Viaticos/ViaticosBulkEditPanel.jsx` + `ViaticosManager.jsx` |
| Vista | `src/views/Management/ViaticosSeguimientoReport.jsx` |
| Shell Gestión | `src/views/Management/ManagementView.jsx`, `src/constants/managementPalette.js`, `src/App.jsx` |
| Migración | `supabase/migrations/20260831201720_giras_viaticos_detalle_seguimiento.sql` |

## Checklist

- [x] Migración aplicada en proyecto linked (Local = Remote)
- [x] Informe en menú Gestión + Ctrl+K
- [x] Carga consolidada por año
- [x] Patch de color
- [x] Export Excel (detalle de anticipo y rendición agrupado y oculto, total al pie)
- [x] Export PDF horizontal (anticipo sobre rendición, total al pie)
- [x] Filtro por persona en la barra, aplicado a ambas exportaciones
- [x] Filtro de barra Solo devoluciones / Solo reintegros
- [x] Filtro por rango (Desde/Hasta) en Anticipo, Dev/Reint y Rendición
- [x] Spec
- [x] Columna `backup_viatico` asegurada en remoto (`20260831202349_…_ensure`)
- [x] Colores Dev/Reint invertidos (Dev = celeste, Reint = rojo)
- [x] Columna Tipo retirada de UI y Excel
- [x] Desplegable de color con swatch visible
- [x] Misma marca editable en gira → Viáticos (`ViaticosTable` + `SeguimientoColorSelect`)
- [x] Color masivo como 3.ª opción al cargar el sidebar (Editar Datos / Exportar y Comunicar / Color de seguimiento)
- [x] Tinte de fila en `ViaticosTable` (toda la fila salvo Salida / Llegada / Días)
- [x] Acceso desde Viáticos de la gira: botón **Seguimiento Viáticos** al lado de **Agregar...** (`ViaticosManager`) abre `/management/viaticos_seguimiento`

## Fuera de alcance

- Editar montos desde Gestión.
- Sync con Google Sheets.
- Viáticos manuales / destaques.
