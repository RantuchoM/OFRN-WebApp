# Spec: Modelos de reglas logísticas base

## Objetivo

Catálogo editable en **Gestión → Modelos logística**. Hay **6 modelos** (packs):

| | Noche | Mediodía |
| --- | --- | --- |
| Atlántica | pack | pack |
| Andina | pack | pack |
| Valle | pack | pack |

Cada pack contiene **filas** de aplicación (p. ej. Locales, Directores+Producción, No locales+Solistas+Externos) con hitos de hotel y comidas. Los días son relativos a **Desde** / **Hasta** del tramo (ref. mental mié→sáb).

## Modelo

### Pack — `logistica_reglas_modelos`

| Columna | Rol |
| --- | --- |
| `nombre` | Etiqueta editable |
| `zona` | `Atlántica` \| `Andina` \| `Valle` |
| `hora_ultimo_concierto` | `mediodia` \| `noche` |
| `orden` | Orden en el cuadro |

### Fila — `logistica_reglas_modelos_filas`

| Columna | Rol |
| --- | --- |
| `id_modelo` | FK al pack |
| `nombre` | Etiqueta de la fila |
| `target_categories` / `target_localities` / `target_ensambles` / `target_regions` | A quién aplica |
| `checkin_*` | Relativo a **Desde** (`NULL` = sin hotel) |
| `checkout_*` | Relativo a **Hasta** |
| `comida_inicio_*` | Slot + offset Desde |
| `comida_fin_*` | Slot + offset Hasta |

UI Gestión (colapsado al abrir): **Zona** (Atlántica / Andina / Valle) → **Mediodía | Noche** → tabla de reglas. Chips solo activos + «+» (Categoría / Localidad / Ensamble).

## Seeds

Cada pack nace con 3 filas (misma lógica por hora; se puede editar por zona):

**Noche** — Locales (sin CI/CO, Almuerzo Desde → Cena Hasta); Dir+Prod (Early Desde−1 → Late Hasta+1); No locales+… (Check Desde → Check Hasta+1, Almuerzo Desde+1 → Desayuno Hasta+1).

**Mediodía** — Locales (Almuerzo→Almuerzo); Dir+Prod (Early Desde−1 → Late Hasta); No locales+… (Check Desde → Late Hasta, Almuerzo Desde+1 → Almuerzo Hasta).

## Aplicar a gira

Logística → **Modelos**: Desde/Hasta → clic en un pack → **previsualización** con fechas reales (estética tipo panel Logística) → destildar reglas → aplicar solo las tildadas (+ eventos CI/CO).

## Checklist

- [x] 6 packs zona × hora + filas (`20261204150000`)
- [x] CRUD pack/fila en Gestión
- [x] Aplicar pack desde Logística con preview + destildar filas
- [x] Offsets Desde/Hasta
- [x] Chips activos + «+»
