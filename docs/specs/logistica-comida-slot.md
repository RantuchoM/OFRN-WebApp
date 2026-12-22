# Spec: Ventana de comidas por slot (día + tipo)

## Objetivo
La cobertura de comidas de una regla logística (`comida_inicio` / `comida_fin`) identifica un **slot** — tipo base + día — no un `eventos.id`. Varios almuerzos el mismo día (convocatorias distintas) son instancias del mismo slot. Borrar o fusionar un evento no desasocia la regla.

Check-in y check-out siguen vinculados a un evento concreto. Early check-in / Late check-out son tipos 40/41 con FKs `id_evento_checkin_early` / `id_evento_checkout_late` (ver `docs/specs/early-late-checkin-checkout.md`).

La regla no persiste si check-in (o early) es posterior al check-out (o late), ni si la comida inicial es posterior a la final.

## Modelo

`giras_logistica_reglas`:

| Columna | Rol |
| --- | --- |
| `comida_inicio_fecha` | Día del slot de inicio |
| `comida_inicio_servicio` | Tipo base: `Desayuno` / `Almuerzo` / `Merienda` / `Cena` |
| `comida_fin_fecha` / `comida_fin_servicio` | Idem fin |

Se **eliminan** `id_evento_comida_inicio` e `id_evento_comida_fin`.

La elegibilidad (`isPersonEligibleForMealSlot` / `mealSlotKey`) no cambia: sigue comparando fecha+servicio. Catering sigue por día calendario dentro de inicio..fin.

## Matriz de Comidas y tramos

La grilla arma el rango con las fechas de las reglas y de las comidas sueltas, también fuera de `fecha_desde` / `fecha_hasta`. Con cortes, `mealBelongsToSegment` asigna cada slot a una pestaña.

- Primer tramo: inicio **abierto**. Una regla o comida el día anterior a `fecha_desde` aparece en Tramo 1.
- Último tramo: fin **abierto**. Una regla o comida posterior a `fecha_hasta` aparece en el último tramo.
- Cortes internos siguen cerrados (hora del corte).
- Las pestañas muestran `…` en el extremo abierto (`Tramo 1 (… – 17/04)`).
- Rooming, hotel y localía de tramo siguen usando `fecha_desde` / `fecha_hasta` de la gira.

## UI (Logística)

Picker de slot: chips D/A/M/C + calendario **sin tope de mes** (producción a veces viaja antes/después). Los días de `fecha_desde`…`fecha_hasta` se destacan; el resto es seleccionable. Abre en el mes del slot o del inicio de gira.

Tarjetas de celda (Inicio/Fin y Check-in/Check-out): fondo blanco, borde 2px del color del tipo, chip centrado + fecha/hora en negro (`text-slate-900`), `min-h-[56px]`, acciones al hover. Comidas: `getMealServiceStyle`. Check-in/out: `tipos_evento.color` (ids 22/23) y hora en la línea de fecha.

## Migración de giras existentes

Backfill desde el evento ancla (incluye `is_deleted`): fecha del evento; servicio = base ya guardada en la regla si es D/A/M/C/Catering, si no primera palabra del tipo (`Cena Técnica` → `Cena`) o ids 7–10. Luego se dropean las FKs. Eventos hard-deleted (FK ya null) no son recuperables.

## Traslado / duplicación

Al mover o duplicar, `comida_*_fecha` se desplaza el mismo delta que el resto de la gira. No se copian FKs de comida.

## Checklist

- [x] Columnas fecha restauradas + backfill + drop FKs de comida
- [x] Motor de cobertura/asistencia lee solo slot
- [x] Picker tipo + día (meses libres; días de gira destacados)
- [x] `manage-gira` move/duplicate desplaza fechas de slot
- [x] Matriz Comidas usa fechas de regla para el rango
- [x] Migración aplicada en remoto (`20260910134517`) + `manage-gira` deploy
- [x] Pestañas de tramo de la Matriz: primer inicio y último fin abiertos (comidas/reglas fuera de `fecha_desde`/`fecha_hasta`)
