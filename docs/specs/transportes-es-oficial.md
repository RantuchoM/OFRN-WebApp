# Spec: `transportes.es_oficial`

## Objetivo

Marcar en el catálogo `transportes` si un vehículo es **oficial** (flota OFRN). Esa marca:

1. Muestra un check azul estilo verificación (Instagram) junto a patente/nombre en **Gira → Transportes** y en **Viáticos / Destaques**.
2. En la **exportación** de viáticos individuales y destaques, tilda automáticamente el check de **vehículo oficial** del PDF/Excel.

## Base de datos

Migración `20260901120152_transportes_es_oficial.sql`:

```sql
ALTER TABLE public.transportes
  ADD COLUMN IF NOT EXISTS es_oficial boolean NOT NULL DEFAULT false;
```

- Default `false` (charters / particulares no se marcan).
- Editable en **Datos → Transporte** (checkbox) y al editar el vehículo en **Gira → Transportes**.
- En la misma grilla de **Datos → Transporte** se editan el consumo promedio y el combustible estándar del vehículo. El consumo se puede ver en km/L (o km/m³) o cada 100 km; se guarda siempre `km_por_unidad`. Detalle en `docs/specs/combustible-ruta.md`.

## Lógica

- **Fuente de verdad**: `transportes.es_oficial` (catálogo), no `giras_transportes`.
- Logística (`useLogistics`, `viaticosLogisticsSchedule`) propaga `es_oficial` junto con la patente del bus de subida.
- Export viáticos: `check_patente_oficial = stored || logData.es_oficial`.
- Export destaques: `check_patente_oficial = massConfig || person || travelData.es_oficial || logística personal`.
- Patente en PDF (`patente`): override → logística de tabla → travel del lote → buses del integrante (`transportes.patente` || `giras_transportes.patente`).
- [x] **Patente visible/editable en Gira → Transportes (2026-12-02):** la placa del card usa `giras_transportes.patente` con fallback a `transportes.patente`. El formulario de edición permite cargar/override por unidad de gira (útil en charters sin patente de catálogo).
- Un override manual en `true` sigue valiendo; si el vehículo es oficial, el check no se puede apagar (el PDF debe coincidir con la flota).
- [x] **Combustible estimado (2026-12-18):** al editar el transporte se ve un solo monto del recorrido de sus paradas, más `giras_transportes.km_internos` (default 0, se suman al km redondeado antes de litros y pesos) y `km_por_unidad` (consumo propio; null usa el compartido). Si el recorrido vuelve al origen, ese km ya es el circuito. Si no, no se duplica. En Viáticos el encabezado de Combustible es solo un botón: abre un modal con las opciones precalculadas, un peso editable por vehículo y copiar. Los km internos de cada fila del modal son de esa sesión (default 0) y no pisan `giras_transportes.km_internos`. No escribe `gasto_combustible`. Detalle en `docs/specs/combustible-ruta.md`.
- [x] **Consumo y combustible del catálogo (2026-12-21):** en **Datos → Transporte** cada vehículo tiene `km_por_unidad` (consumo promedio: km/L, o km/m³ si es GNC) y `tipo_combustible` (`super`, `premium`, `gasoil2`, `gasoil3`, `gnc`). Migración `20261221121547`. Null queda null: no se inventa un default. La calculadora usa el tipo y el consumo del catálogo como base; si la gira tiene `giras_transportes.km_por_unidad`, ese override gana. Si el catálogo no tiene consumo, cae al perfil compartido. Los vehículos de referencia no son filas de `transportes`. El mismo catálogo se edita en la pestaña Transportes del modal de la calculadora. El toggle de unidad (km/L ↔ L/100 km) es solo de vista.


## UI

- Badge: `IconVerifiedBadge` + `TransporteOficialBadge` (círculo azul + tilde blanca).
- `TransportVehicleIdentity`: badge al lado del nombre.
- Viáticos tabla: badge junto a la patente logística y chips de nombre de bus; checkbox OFICIAL auto-tildado/deshabilitado si `es_oficial`.
- Destaques: badge junto al nombre del bus del grupo; checkbox OFICIAL auto-tildado si el bus es oficial.

## Checklist

- [x] Migración en repo y aplicada en proyecto linked
- [x] Catálogo Datos + edición en Gira Transportes
- [x] Badge en Transportes Manager
- [x] Badge + auto-check en Viáticos y Destaques
- [x] Export PDF/Excel usa el check automático
- [x] Consumo promedio y combustible estándar editables en Datos → Transporte
- [x] Toggle de unidad de consumo en Datos, formulario de gira y calculadora
- [x] Pestaña Transportes en el modal de la calculadora para editar el catálogo
