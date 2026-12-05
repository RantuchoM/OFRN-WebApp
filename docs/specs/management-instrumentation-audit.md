# Spec: Panel de Auditoría de Instrumentación (Gestión)

## Objetivo
Proveer una interfaz centralizada para comparar la instrumentación técnica requerida por las obras frente a los integrantes efectivamente convocados en cada programa/gira.

## Interfaz y Comportamiento
1. **Filtros**
   - Selector por **Tipo de Programa** (`programas.tipo`), con valor inicial **"Sinfónico"**.
   - El resto de los tipos disponibles se construyen dinámicamente a partir de los programas activos en Supabase.

2. **Lista de Programas (Acordeón)**
   - Cada ítem corresponde a un registro de `programas`.
   - Cabecera del acordeón (layout vertical usando `flex-col`):
     - **Nombre del programa** (`nombre_gira`) en bold.
     - **Rango de fechas** (`fecha_desde` – `fecha_hasta`) en formato legible.
     - **Zona** (`zona`) en texto auxiliar.
   - La cabecera debe ser clickeable y expandir/colapsar el cuerpo del acordeón.
   - **Expandir/ocultar todas las obras** (2026-11-24): en el header, `IconMusic` (mismo que Repertorio en Giras) muestra u oculta el desglose de obras de **todos** los programas filtrados (mismo efecto que clic en cada tarjeta).
   - Por obra real: lápiz (`IconEdit`) abre `WorkForm` en modal; Drive sigue con `IconFolder` si hay `link_drive`.
   - **Ausente desde exceso Conv (2026-11-24):** el botón Ausente del modal de convocados abre `RosterBajaModal` (motivo de baja, R/L/cobertura) y encola mails como en Nómina vía `NotificationQueuePanel`.

3. **Matriz de Comparación**
   - Se renderiza dentro del contenido expandido de cada acordeón.
   - **Columnas** (resumen en cabecera de card): `Fl`, `Ob`, `Cl`, `Fg`, `Cr`, `Tp`, `Tb`, `Tba`, `Perc`, `Har`, `Pno`, `Str`. `Tim` se oculta (se suma en `Perc`). No hay columnas Vn/Va/Vc/Cb: violín/viola/cello/contrabajo (`id_instr` 01–04) van a **Str**.
   - **Filas**:
     - **Conv**: vientos / perc / arpa / piano. Cuerdas no entran en este conteo (evita comparar ~20 arcos vs Req 0/1).
     - **Req Max**: requerido máximo de obras (misma lógica seating).
     - **Sug.**: delta Req−Conv (no aplica a `Str`).
     - **Vacantes**: plazas `es_simulacion` ya creadas, **incluye cuerdas** (01–04 o `instrumentos.familia` con `cuerd`). Ámbar `bg-amber-200` si hay conteo; tooltip con nombres/rótulos.
   - La tabla debe ser scrollable horizontalmente en pantallas pequeñas (`overflow-x-auto`) y mantener un diseño compacto (`text-xs`, paddings cortos).

4. **Alertas Visuales**
   - Para cada celda de la matriz:
     - Se compara el valor **Req** vs **Conv**.
     - Si los valores difieren, la celda se resalta con:
       - `bg-orange-500 text-white font-bold rounded`.
   - El comportamiento de comparación sigue las mismas reglas que el módulo de Seating:
     - **Cuerdas (`Str`)**:
       - Se normaliza a 0/1 (presencia o ausencia):
         - `requiredNorm = required > 0 ? 1 : 0`
         - `convokedNorm = convoked > 0 ? 1 : 0`
     - **Percusión (`Perc`)**:
       - Se compara usando el total `Tim + Perc`:
         - `requiredPercTotal = required.Tim + required.Perc`
         - `convokedPercTotal = convoked.Tim + convoked.Perc`
       - El valor mostrado en la columna `Perc` sigue siendo el valor específico de percusión, pero la alerta toma en cuenta el total combinado.

## Lógica de Datos

### 1. Instrumentación Requerida (Req Max)
- Fuente principal: `obras.instrumentacion` (sincronizada por trigger desde `obras_particellas`; ver `20260630120000_obras_instrumentacion_sync_trigger.sql`).
- Por fila de programa (`repertorio_obras`):
  - Si `tiene_asignaciones_multiples = false` → Req de esa obra = `obras.instrumentacion` (vía `buildWorkInstrumentationAuditRow` con `preferObrasInstrumentacion`).
  - Si `tiene_asignaciones_multiples = true` → Req con lógica completa de seating (`calculateInstrumentationFromSeatingAssignments` + híbrido por familia).
- Flag `tiene_asignaciones_multiples`: trigger en `seating_asignaciones` cuando algún músico tiene >1 particella de la obra en el programa (`20260630130000_repertorio_obras_asignaciones_multiples.sql`).
- Relación de datos:
  - `programas` → `programas_repertorios` → `repertorio_obras` → `obras.instrumentacion`
- Se consideran únicamente las obras no excluidas (`repertorio_obras.excluir` falsy).
- Para cada obra (camino rápido o completo según flag):
  - Se toma el string `obras.instrumentacion` (ej: `"2.2.2.2 - 4.3.3.1 - Timp+2 Perc - Hp - Key - Str"`).
  - Para cada instrumento estándar se obtiene el valor numérico usando:
    - `getInstrumentValue(obra.instrumentacion, instrumentKey)` de `src/utils/instrumentation.js`.
  - Claves internas:
    - **Fl** → `"fl"`
    - **Ob** → `"ob"`
    - **Cl** → `"cl"`
    - **Fg** → `"bn"`
    - **Cr** → `"hn"`
    - **Tp** → `"tpt"`
    - **Tb** → `"tbn"`
    - **Tba** → `"tba"`
    - **Tim** → `"timp"`
    - **Perc** → `"perc"`
    - **Har** → `"harp"`
    - **Pno** → `"key"`
    - **Cuerdas** → `"str"`
- Para cada clave se almacena el **máximo** encontrado entre todas las obras del programa.
- Resultado: un mapa por programa:
  - `required = { Fl, Ob, Cl, Fg, Cr, Tp, Tb, Tba, Tim, Perc, Har, Pno, Str }`.

> **Regla crítica**: siempre utilizar `getInstrumentValue` para interpretar los strings de instrumentación (por ejemplo `"2+1"` debe considerarse 3) y no hacer parseos manuales.

### 2. Instrumentación Convocada (Conv)
- **Cache:** `programas.organico_convocado_map` (mismo `computeConvoked` que los badges). En la matriz, `Str` de ese mapa se fuerza a 0: las cuerdas no entran en Conv y solo aparecen en Vacantes. El texto `programas.organico_convocado` se muestra en la meta del programa.
- **Recálculo manual:** en la barra, **Recalcular vigentes** actualiza todos los programas vigentes o futuros y muestra `hechos/total`. En cada tarjeta, el botón de refresco recalcula solo ese programa. El cron automático corre una vez por día a las 07:00 ART.
- Si el cache todavía es null, esa carga usa el conteo del roster y lo guarda.
- Vacantes, nombres del tooltip y fuentes siguen saliendo del roster cargado para el informe.
- El sandbox usa el cache como lado producción cuando no hay borrador distinto. Con borrador, el lado draft se calcula en vivo. Al aplicar el borrador se refresca el cache.
- Fuente de verdad del conteo (cuando se recalcula): roster de `fetchRosterForGira`, no un agregado SQL.
- Relación de datos:
  - `giras_integrantes.id_gira` ↔ `programas.id`
- Filtro de filas:
  - Se consideran solo registros con `estado != 'ausente'`.
- Para cada registro de `giras_integrantes`:
  - Se obtiene el integrante vía `fetchRosterForGira` (roster normalizado):
    - **Instrumento efectivo:** `giras_integrantes.id_instr ?? integrantes.id_instr` (ver `docs/specs/gira-instrument-override.md`).
    - Campos usados en conteo: `id_instr` efectivo + `instrumentos.instrumento` / `familia`.
  - Se mapea el instrumento real a una de las columnas de la matriz usando las mismas heurísticas que `ProgramSeating`:
    - Si `id_instr` efectivo ∈ `["01", "02", "03", "04"]` → **no** suma en Conv (cuerdas fuera del semáforo Req/Conv). Si `es_simulacion`, sí suma en la fila **Vacantes** → `Str`.
    - Si `instrumentos.instrumento` contiene:
      - `"flaut"` o `"picc"` → **Fl**
      - `"oboe"` o `"corno ing"` → **Ob**
      - `"clarin"`, `"requinto"` o `"basset"` → **Cl**
      - `"fagot"` o `"contraf"` → **Fg**
      - `"corno"` o `"trompa"` → **Cr**
      - `"trompet"` o `"fliscorno"` → **Tp**
      - `"trombon"` o `"trombón"` → **Tb**
      - `"tuba"` o `"bombard"` → **Tba**
      - `"timbal"` → **Tim**
      - `"perc"`, `"bombo"`, `"platillo"`, `"caja"` → **Perc**
      - `"arpa"` → **Har**
      - `"piano"`, `"teclado"`, `"celesta"`, `"órgano"`, `"organo"` → **Pno**
    - Si ninguna de las anteriores coincide:
      - Si `instrumentos.familia` incluye `"cuerd"` → igual que 01–04: fuera de Conv; vacante simulada → **Vacantes / Str**.
- Cada integrante de viento/perc/arpa/piano suma `+1` en Conv. Las vacantes de cuerda solo aparecen en Vacantes.
- Resultado: un mapa por programa:
  - `convoked = { Fl, Ob, Cl, Fg, Cr, Tp, Tb, Tba, Tim, Perc, Har, Pno, Str }`.

### 3. Comparación y Resaltado
- Para cada programa se comparan los mapas `required` y `convoked`.
- Reglas de comparación:
  - Para `Str` (Cuerdas):
    - `requiredNorm = required.Str > 0 ? 1 : 0`
    - `convokedNorm = convoked.Str > 0 ? 1 : 0`
  - Para `Perc`:
    - `requiredPercTotal = (required.Tim || 0) + (required.Perc || 0)`
    - `convokedPercTotal = (convoked.Tim || 0) + (convoked.Perc || 0)`
  - Para el resto de las claves:
    - Se compara el número entero directamente (`required[id]` vs `convoked[id]`).
- Si hay diferencia en la clave asociada a una celda:
  - Esa celda de la tabla se pinta con:
    - `bg-orange-500 text-white font-bold rounded`.

## Integración en la Vista de Gestión

### Archivo y Ruta
- Nuevo componente React:
  - `src/views/Management/InstrumentationAudit.jsx`
- Registro en el panel de Gestión:
  - `src/views/Management/ManagementView.jsx`
  - Se añade una pestaña `"Instrumentación"` junto a las existentes:
    - `"Espacios"` (venues)
    - `"Informes Seating"`

### Comportamiento en `ManagementView`
- La pestaña `"Instrumentación"`:
  - Cambia el `activeTab` interno de `ManagementView`.
  - Renderiza el componente `InstrumentationAudit` cuando está activa.
  - Reutiliza el mismo estilo de tabs (`inline-flex rounded-lg ...`) que las otras pestañas.

## Diseño y UX
- Layout general:
  - Contenedor principal en `ManagementView`: mantiene el estilo actual (`bg-slate-50`, tarjetas blancas con bordes suaves).
  - El panel de Auditoría se presenta como:
    - Un bloque de filtros en la parte superior.
    - Una lista de acordeones debajo, uno por programa.
- Filtros:
  - Selector compacto de tipo de programa (`<select>` o componente custom equivalente) alineado con el resto de filtros del módulo de Gestión.
  - Etiquetas con tipografía pequeña (`text-xs`) y mayúsculas (`uppercase`) para consistencia.
  - Barra de filtros con `flex-wrap` (no `nowrap`) para que en móvil no se comprima el informe.
- Acordeones:
  - Cabecera con `flex flex-col` para apilar:
    - Nombre del programa (bold).
    - Rango de fechas.
    - Zona.
  - **Móvil / < lg (2026-12-05):** la cabecera de cada card apila verticalmente meta → matriz con scroll horizontal → acciones. En desktop (`lg+`) se mantiene el layout horizontal (meta fija + matriz + acciones).
  - **Chips de brechas (móvil):** bajo la meta, chips `Fl +2` / `Cl -1` (naranja déficit, azul exceso) para leer el semáforo sin depender del scroll de la matriz.
  - Un icono de despliegue (`chevron`) a la derecha ayuda a indicar el estado expandido/colapsado.
  - El cuerpo se anima sutilmente en la apertura/cierre (`transition` de altura/margen).
- Matriz:
  - Tabla responsive con:
    - `overflow-x-auto` + `touch-pan-x` / `overscroll-x-contain`.
    - `text-xs`.
    - Encabezados de columna con abreviaturas (`Fl`, `Ob`, `Cl`, etc.).
  - Fila `"Req Max"`:
    - Estilo de encabezado suave (`bg-slate-50`, `font-semibold`).
  - Fila `"Conv"`:
    - Fondo neutro (`bg-white`) y uso de `font-mono` para facilitar la lectura rápida.
  - Las celdas con discrepancias en naranja sirven como **semáforo visual** inmediato.
- **Export Excel / PDF (2026-12-05):** botones `Excel` y `PDF` en el header de Auditoría vía `src/utils/instrumentationAuditExport.js`.
  - Excel (`Instrumentacion_<tipo>_<fecha>.xlsx`, ExcelJS + file-saver): hojas `Resumen`, `Brechas`, `Obras`, `Filtros`.
  - PDF apaisado A4 (`Instrumentacion_<tipo>_<fecha>.pdf`, jsPDF + autoTable): cabecera con filtros, tabla de **Brechas**, luego por programa la matriz Conv/Req/Sug/Vacantes (con resaltado déficit/exceso) y desglose de obras.

## Estado Actual de Implementación
- Panel implementado en:
  - `src/views/Management/InstrumentationAudit.jsx`:
    - Fetch masivo de programas (`programas`), repertorio asociado (`programas_repertorios` → `repertorio_obras` → `obras.instrumentacion`) y convocados (`giras_integrantes` + `integrantes`).
    - El select de `repertorio_obras` incluye `id_obra`, `titulo_placeholder` e `instrumentacion_placeholder` para distinguir slots de reserva de obras reales (evita que el cuadro de obras muestre solo «Reserva»).
    - Cálculo de mapas `required` y `convoked` por programa reutilizando `getInstrumentValue` de `src/utils/instrumentation.js`.
    - Render de la lista de acordeones con cabecera vertical y matriz comparativa de dos filas (Req Max / Conv).
    - Resaltado naranja (`bg-orange-500 text-white font-bold rounded`) en celdas con discrepancias, con reglas especiales para `Perc` (Tim+Perc) y `Str` (presencia/ausencia).
  - `src/views/Management/ManagementView.jsx`:
    - Nueva pestaña `"Instrumentación"` en el selector de tabs del módulo de Gestión.
    - Render condicionado de `InstrumentationAudit` cuando la pestaña está activa.
- **Modo Sandbox** (toggle Auditoría / Sandbox en el header): ver `docs/specs/instrumentacion-sandbox.md`. Vista lazy `InstrumentationSandbox.jsx` con layout 40/20/40, borrador en `instrumentacion_sandbox` + `instrumentacion_sandbox_gira`.
- El panel respeta la línea visual existente del módulo de Gestión (uso de `Icons`, `Loader`, tarjetas blancas, tipografía compacta).
- **Responsive (2026-12-05):** layout apilado en móvil + chips de brechas + descarga Excel; en desktop se conserva la matriz densa alineada.

