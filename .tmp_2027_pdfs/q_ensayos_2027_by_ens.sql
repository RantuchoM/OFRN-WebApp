SELECT en.ensamble, en.id, count(*)::int AS n,
  min(e.fecha) AS desde, max(e.fecha) AS hasta
FROM eventos e
JOIN eventos_ensambles ee ON ee.id_evento = e.id
JOIN ensambles en ON en.id = ee.id_ensamble
WHERE e.id_tipo_evento = 13
  AND coalesce(e.is_deleted, false) = false
  AND e.fecha >= '2027-01-01'
  AND e.fecha <= '2027-12-31'
GROUP BY en.ensamble, en.id
ORDER BY en.ensamble;
