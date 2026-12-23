# Spec: Gestión → Pedidos de compra de partituras

## Objetivo

Staff gestiona en **Gestión** (`/management/pedidos_partituras`) los pedidos de compra de partituras: obra de catálogo, solicitante, aprobación y compra. Al marcar **comprado** se crea un **gasto** real en `gestion_pagos` (mismo motor que aéreos y Pagos / Gastos).

El listado **no** vive dentro de la pestaña Expedientes. Un gasto puede colgarse de un expediente o quedar suelto.

## Permisos

Mismos que Gestión: `isManagement`.

## Modelo de datos

Tabla `gestion_pedidos_partitura`:

| Columna | Rol |
|---------|-----|
| `id_obra` | Obra de catálogo. **UNIQUE**: un pedido por obra |
| `id_solicitante` | `integrantes.id` numérico; no vacantes |
| `fecha_maxima` | Opcional |
| `link` | URL de compra o de la partitura |
| `presupuesto_usd` / `presupuesto_ars` | Al menos uno informado (0 vale para partituras gratis) |
| `estado` | `pendiente` → `aprobado` → `comprado`; también `rechazado` |
| `motivo_rechazo` | Si se rechaza |
| `monto_compra_ars` | Obligatorio al comprar |
| `monto_compra_usd` / `tasa_cambio` | Opcionales; USD × tasa sugiere ARS |
| `id_fondo` | Obligatorio al comprar |
| `id_cuenta_reemplazo` | Obligatorio si el fondo es reemplazos |
| `id_expediente` | Opcional |
| `id_pago_gasto` | FK a `gestion_pagos` (`clase = gasto`) |
| `created_by` | Staff que cargó |

El estado de compra **no** cambia `obras.estado`. El Archivo sigue su propio flujo.

Si la obra no existe, el alta la crea en `Solicitud` (`id_usuario_carga` = solicitante, `fecha_esperada` = fecha máxima, mail `nueva_obra` al Archivo; si el mail falla, el pedido igual se guarda).

## Flujo

1. Staff crea el pedido (obra existente o Solicitud nueva). Queda `pendiente`. El fondo no se pide todavía.
2. **Aprobar** o **Rechazar** (motivo).
3. **Marcar comprado**: monto real ARS, fondo, cuenta si reemplazos, expediente opcional. Se crea el gasto `Partitura · {compositor} · {titulo}` y el pedido guarda `id_pago_gasto`.
4. Si el update del pedido falla, se borra el gasto recién creado.
5. Borrar un pedido comprado borra también el gasto vinculado.
6. Si se borra el gasto desde Pagos / Gastos, el pedido queda comprado con `id_pago_gasto` null y el listado muestra alerta.

Transiciones: pendiente→aprobado, pendiente→rechazado, aprobado→comprado. Rechazado y comprado quedan cerrados. Borrar el pedido libera la obra.

## UI

- Card y ruta en Gestión; entrada Ctrl+K.
- Tabla desde `md`, tarjetas en móvil.
- Cada fila muestra el **link de compra** completo (URL clicable), en columna propia en escritorio.
- Filtros: estado, solicitante, búsqueda obra/compositor, fecha máxima, moneda, fondo.
- La columna de `fecha_maxima` se muestra como **Fecha** en tabla, tarjetas, Excel y PDF.
- Excel y PDF de las filas filtradas, con totales de presupuesto y de monto real ARS de comprados.
- El total USD suma todos los `presupuesto_usd`. El total ARS suma `presupuesto_ars` solo en filas sin valor en dólares, para no contar dos veces el mismo presupuesto.
- PDF apaisado A4, cuerpo 10 pt; el título de la obra puede ocupar varias líneas. La columna Link muestra un ícono clicable que abre la URL de compra.
- Modal de alta/edición y modal de compra en portal `z-[100]`. Iconos de `Icons.jsx`.
- Junto al título de cada obra hay un `IconEdit` que abre el `WorkForm` de esa obra en portal `z-[100]`. Al cerrar se recarga el listado.

## Ejemplos

Pedidos de Pablo Sosa (`integrantes.id` 1722676) a partir del presupuesto Beethoven 2027 del Ensamble del Alto Bronce (cotización MuseScore 17/12/2026): seis partituras de pago y tres de comunidad gratis. Cada arreglo es obra propia en `Solicitud` (no se reutilizan arreglos distintos ya archivados).

Pedidos reales cargados el 23/12/2026, todos `pendiente` y solo en USD:

| Solicitante | Obra | Pedido |
|-------------|------|--------|
| Enzo Maldonado (`1767967586842`) | Nueva `Solicitud` 4073: Sinfonía n.º 7 completa para quinteto de cuerdas (Steiner / FCMUSIC). Distinta de 4048 (solo 2.º mov.) y de 2460 (orquesta). | US$ 36 · Sheet Music Plus |
| Martín Fraile Milstein (`4574063`) | Reutiliza `Solicitud` 4045 Moscow Cheryomushki, op. 105, suite (Cramer). Compositor: Shostakovich, Dimitri (`307`). | US$ 100 · Trevco |
| Martín Fraile Milstein (`4574063`) | Reutiliza `Solicitud` 4062 Sonata op. 17, versión para quinteto de cuerdas (Khym). Fecha máxima 01/02/2027, tomada de `obras.fecha_esperada`. | US$ 28 · Paul Nemeth |

## Checklist

- [x] Spec viva
- [x] Migración + deploy linked
- [x] Hub + palette
- [x] Gasto al marcar comprado (fondo, cuenta, expediente opcional)
- [x] Filtros + Excel + PDF
- [x] Ejemplos PDF cargados
- [x] Pedidos reales Enzo / Martín Fraile cargados
- [x] Shostakovich unificado en Dimitri (`compositores.id` 307); se eliminó la ficha Dmitry (`3282`)

## Fuera de alcance

- Pedidos hechos por músicos
- Meter el listado dentro de Expedientes
- Elegir fondo al crear o aprobar
- Cambiar el estado de la obra al comprar
- Mails de aprobación/rechazo
