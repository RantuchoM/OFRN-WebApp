# Giras 2027 — localías según PDF Temporada

## Objetivo

Alinear `giras_localidades` (y notas de concierto que nombraban la ciudad) de los programas Sinfónico / Camerata Filarmónica 1–16 con el PDF interno *OFRN Temporada 2027 · Programas 1 a 16* (4 dic 2026).

## Alcance

- Solo localías de gira (`giras_localidades`) y observaciones de conciertos desactualizadas.
- `programas.zona` no se toca: Andina / Atlántica / Valle ya coincidían con el PDF.
- Fuera de alcance: ciclos de cámara, Jazz Band, fechas/horas de ensayos, convocatorias, repertorio, split de P14/14b (#312).

## Correcciones aplicadas

| PDF | id | Nomenclador | Localías finales |
|---|---|---|---|
| 2 | 202 | Sinf 02/27 | Viedma |
| 3 | 203 | Sinf 03/27 | Villa Regina, General Roca |
| 5 | 206 | Sinf 05/27 | Bariloche, El Bolsón |
| 6 | 207 | Sinf 06/27 | Viedma |
| 7 | 205 | Sinf 07/27 | Cipolletti, Villa Regina |
| 12 | 212 | CF 05/27 | General Roca, Cipolletti |
| 13 | 213 | Sinf 13/27 | Viedma |

Migración: `supabase/migrations/20261205133756_fix_localias_giras_2027_pdf.sql`.

## Checklist

- [x] Informe previo PDF vs DB (chat)
- [x] Migración data-only con guard por `id` + `nomenclador`
- [x] Deploy a proyecto linked
- [x] Verificación post-apply de las 7 giras
