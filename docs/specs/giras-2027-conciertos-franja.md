# Spec: Conciertos 2027 alineados a franja desde/hasta

## Problema
Tras `20261123192550_sync_giras_sinfonico_camara_2027_desde_sheets`, las franjas `fecha_desde`/`fecha_hasta` de programas 2027 coincidían con el calendario, pero muchos `eventos` de tipo Concierto (`id_tipo_evento = 1`) quedaron en fechas del seed anterior. El listado de giras ordena por próximo concierto (`getProgramListDates`), así que tarjetas con franja en mayo aparecían antes de abril.

## Alcance
- Corregir conciertos fuera de franja según *Programas Sinfónicos y de Cámara 2027*.
- **Fuera de alcance:** Jazz Band de febrero (aún no cargada).

## Cambios (migración `20261209172519_fix_conciertos_2027_fuera_franja`)
- [x] Voces: 2º concierto → sáb 6 mar 12h
- [x] Coincidencias: 19–20 mar (vie 21h / sáb 12h)
- [x] FIMBA: 15, 17 y 18 abr (21h / 21h / 17:30)
- [x] Beethoven 200: horas jue/sáb; soft-delete del dom 19
- [x] Ciclos Cámara I / II: fechas por ensamble (solapa PDF)
- [x] Ciclo III: didácticos +13 días (7–8 oct → 20–21 oct)

## Verificación
```sql
SELECT count(*) FROM programas p
JOIN eventos e ON e.id_gira = p.id AND e.is_deleted IS NOT TRUE AND e.id_tipo_evento = 1
WHERE p.fecha_desde >= '2027-01-01' AND p.fecha_desde < '2028-01-01'
  AND p.nombre_gira NOT ILIKE '%Jazz%'
  AND (e.fecha < p.fecha_desde OR e.fecha > p.fecha_hasta);
-- esperado: 0
```
