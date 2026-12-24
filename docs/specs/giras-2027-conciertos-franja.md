# Spec: Conciertos 2027 alineados a franja desde/hasta

## Problema
Tras `20261123192550_sync_giras_sinfonico_camara_2027_desde_sheets`, las franjas `fecha_desde`/`fecha_hasta` de programas 2027 coincidían con el calendario, pero muchos `eventos` de tipo Concierto (`id_tipo_evento = 1`) quedaron en fechas del seed anterior. El listado de giras ordena por próximo concierto (`getProgramListDates`), así que tarjetas con franja en mayo aparecían antes de abril.

## Alcance
- Corregir conciertos fuera de franja según *Programas Sinfónicos y de Cámara 2027*.
- Jazz Band febrero: dejar en **Borrador** y venues «A definir» en la localidad del PDF.

## Cambios (migración `20261209172519_fix_conciertos_2027_fuera_franja`)
- [x] Voces: 2º concierto → sáb 6 mar 12h
- [x] Coincidencias: 19–20 mar (vie 21h / sáb 12h)
- [x] FIMBA: 15, 17 y 18 abr (21h / 21h / 17:30)
- [x] Beethoven 200: horas jue/sáb; soft-delete del dom 19
- [x] Ciclos Cámara I / II: fechas por ensamble (solapa PDF)
- [x] Ciclo III: didácticos +13 días (7–8 oct → 20–21 oct)

## Jazz Band febrero (migración `20261209173006_jazz_band_feb_borrador_locaciones_a_definir`)
- [x] Programa Jazz Band: estado Borrador, franja 3–7 feb 2027
- [x] Conciertos 4–7 feb en Viedma / Las Grutas / Sierra Grande / Playas Doradas con locación «A definir»
- [x] Locaciones placeholder «A definir» creadas/asignadas por localidad del PDF

## Sync planilla/PDF 23/12/2026 (migraciones `20261223193000` y `20261223194500`)
- [x] Repertorio, horarios, artistas, reactivación de P19 y minigira ECAS Falú (`20261223193000`)
- [x] Nombres de gira alineados a la columna Contexto / PDF: P2 El viento tiene su propia voz, P10 La música por venir, P13 Beethoven dos siglos después, P17 La tierra que suena, P18 La alegría de estar juntos, P19 La fiesta de las voces
- [x] Subtítulos: P1 Apertura de temporada; FIMBA 4/5/6; P13/P14 Bariloche Clásica; P17 provisional + 17b; Jazz dic Arbolito; ECAS La Música de Juan Falú
- [x] Bloques de giras con más de un programa: `Programa n · título artístico` (204, 211, 312)
- [x] P18 ya no conserva el nombre viejo «Beethoven — Novena Sinfonía» como subtítulo
- [x] P15 `nombre_gira` sin espacio final

## Mails 24/12/2026 (Fraile) — revisión y nota de material
Fuente: tres mails de Martín Fraile Milstein del 24/12/2026 y PDFs actualizados ese día (P10, FIMBA, P17, general).
- [x] Alta de catálogo `Scherzo para cuerdas` (Schreker) en `Solicitud`, con comentario interno: el material lo entregará Jorge Lhez (`20261224153000`)
- [x] P10: sale Holst; orden Schreker 4077 · Carreño 4078 · Loudet 4006 · Vasks 4074 · Skalkottas 4075 (`20261224200000`)
- [x] P17: Schreker · Vasks · Nielsen 2175 · Warlock 2334 · Skalkottas, sin Carreño ni Loudet
- [x] FIMBA P6: solista Guinga (guitarra, invitado) en lugar de Yamandú Costa; bloque 205 `en_definicion` y sin obras
- [x] Gira 312: `nombre_gira` «De boca en boca», un solo bloque `Programa 17`; se elimina el bloque vacío 17b (240)
- [x] Skalkottas **4075** *Cinco danzas griegas, AK 11b* (arr. Goehr) pasó a Oficial con 6 particellas IMSLP; sigue en P10 y P17
- [x] Brotons **3892** sigue en catálogo (Solicitud) y ya no está en ningún programa; el cache de Archivo podía seguir mostrando FIMBA en «Próxima gira» hasta el arreglo del delta (`20261224230852`, `CACHE_SCHEMA = 4`)

## Verificación
```sql
SELECT count(*) FROM programas p
JOIN eventos e ON e.id_gira = p.id AND e.is_deleted IS NOT TRUE AND e.id_tipo_evento = 1
WHERE p.fecha_desde >= '2027-01-01' AND p.fecha_desde < '2028-01-01'
  AND p.nombre_gira NOT ILIKE '%Jazz%'
  AND (e.fecha < p.fecha_desde OR e.fecha > p.fecha_hasta);
-- esperado: 0
```
