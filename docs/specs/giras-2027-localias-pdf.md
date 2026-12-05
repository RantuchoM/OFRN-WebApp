# Giras 2027 — localías según PDF Temporada

## Objetivo

Alinear `giras_localidades` (y notas de concierto que nombraban la ciudad) de los programas Sinfónico / Camerata Filarmónica 1–16 con el PDF interno *OFRN Temporada 2027 · Programas 1 a 16* (4 dic 2026).

## Alcance

- Localías de gira (`giras_localidades`), tramos (`giras_tramo_cortes` / `giras_tramo_segmentos` / `giras_tramo_localidades`) y observaciones de conciertos desactualizadas.
- `programas.zona` no se toca: Andina / Atlántica / Valle ya coincidían con el PDF.
- Fuera de alcance: ciclos de cámara, Jazz Band, fechas/horas de ensayos, convocatorias, repertorio, split de P14/14b (#312).

## Correcciones aplicadas

| PDF | id | Nomenclador | Localías / tramos finales |
|---|---|---|---|
| 2 | 202 | Sinf 02/27 | 1 tramo: Viedma |
| 3 | 203 | Sinf 03/27 | 2 tramos: Villa Regina → General Roca (último día Roca) |
| 5 | 206 | Sinf 05/27 | 2 tramos: Bariloche → El Bolsón (último día Bolson) |
| 6 | 207 | Sinf 06/27 | 1 tramo: Viedma (se quitó el Cipo→Regina heredado) |
| 7 | 205 | Sinf 07/27 | 2 tramos: Cipolletti → Villa Regina (último día Regina) |
| 12 | 212 | CF 05/27 | 2 tramos: General Roca → Cipolletti (último día Cipolletti) |
| 13 | 213 | Sinf 13/27 | 1 tramo: Viedma (se quitó el Cipo→Regina heredado) |

Migraciones:
- `supabase/migrations/20261205133756_fix_localias_giras_2027_pdf.sql`
- `supabase/migrations/20261205134002_fix_tramos_localias_giras_2027.sql`
- `supabase/migrations/20261205163116_clear_subtitulos_import_giras_2027.sql` (null de `subtitulo` importado en todas las giras 2027)

Convención: multi-ciudad con conciertos en días distintos → un corte en `fecha_hasta` (10:00), tramo 0 = primera ciudad, tramo 1 = segunda (último día).

## Checklist

- [x] Informe previo PDF vs DB (chat)
- [x] Migración data-only con guard por `id` + `nomenclador`
- [x] Deploy a proyecto linked
- [x] Verificación post-apply de las 7 giras
- [x] Tramos Cipolletti→Regina en P7; limpieza en P6/P13
- [x] Subtítulos de importación 2027 anulados (directores/solistas/ciudades duplicados)
