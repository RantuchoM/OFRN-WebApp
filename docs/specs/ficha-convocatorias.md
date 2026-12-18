# Convocatorias en la ficha del integrante

Pestaña **Convocatorias** de `MusicianForm` (`MusicianTourManager`). El id interno de la pestaña sigue siendo `giras`.

## Listado

- Por defecto **Solo convocadas** está activo: solo programas con el integrante presente (`computedStatus === "CONVOCADO"`). Ausentes y no convocados quedan afuera hasta desactivar el filtro o buscar.
- Rango de fechas arriba. Default: **hoy → 31/12 del año en curso**. Un programa entra si su intervalo pisa el rango (`fecha_desde` ≤ hasta y `fecha_hasta` o, si falta, `fecha_desde` ≥ desde).
- **Todo este año**: 1/1–31/12 del año en curso. **Año que viene**: 1/1–31/12 del año siguiente.
- Buscador de programas (nomenclador, `mes_letra`, título `nombre_gira`, subtítulo). Con texto, la búsqueda incluye convocados y no convocados dentro del rango y no aplica el filtro de estado. El filtro de tipo sigue vigente.
- Filas no convocadas: fondo `slate-50` y texto `slate-600`, sin opacidad ni escala de grises.
- La ficha ya guardada no tiene pie. **Sincronizado** está en el encabezado, junto a la X. **Cerrar** no está: cierra la X. **Crear ficha** queda en una barra fija debajo del scroll, solo mientras no hay `id`.

## Rol y función

- Convocado o ausente: chips de rol (color de `roles`) y de función (Reemplazo, Refuerzo, Pasante, Indiv), iguales a la nómina (`RosterRolFuncionTags`).
- El chip abre `RosterRolModal` (desplegable de rol centrado y tags de función editables). Persiste `giras_integrantes.rol`, `funcion` e `id_cubre_a`.
- No convocado: el texto **No convocado/a** y **Sumar Adicional** abren el mismo modal en modo Convocar (rol + función, y ausente a cubrir si es reemplazo) antes de dar el alta.
- La función solo se elige si la persona no es Estable y el rol es músico (`canChooseFuncionGira`).

## Notificaciones al cerrar

- Alta, baja y ausencia siguen encolándose solas si la gira ya notificó, las notificaciones están habilitadas y el integrante tiene mail. A los 6 segundos se envían si nadie cancela.
- Con mails en cola, la X de la ficha no cierra. Abre un diálogo (portal `z-[100000]`, por encima de la ficha y de los overlays de nómina): **Enviar todo ahora**, **Cancelar todos y salir** o **Permanecer aquí**. Mientras está abierto, la cuenta regresiva queda en pausa.
- La pestaña Convocatorias sigue montada al cambiar de pestaña, así la cola y el diálogo no se pierden. El listado se oculta; la cola sigue visible.
- Cerrar la pestaña del navegador sigue disparando el aviso nativo. Ese aviso no ofrece enviar o cancelar: si se abandona la página, el mail no sale.
