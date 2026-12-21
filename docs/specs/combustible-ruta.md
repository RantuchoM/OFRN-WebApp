# Combustible de ruta

Estimativo de kilómetros y costo de combustible para una secuencia de localidades. Vive en Gestión → **Combustible de ruta** (`/management/combustible`).

## Decisión

Ruta0 no publica una API. El HTML de una ruta (por ejemplo [Viedma a Bariloche](https://www.ruta0.com/ruta/argentina/viedma-a-bariloche/)) trae distancia, duración, litros y un precio, pero integrarlo por scraping se rompe con cada cambio de página y no está pensado para otros sitios.

- **No se integra** el motor de Ruta0 (peajes, estaciones, estado del camino, “ruta recomendada”).
- **Sí se abre** el mismo recorrido en Ruta0: `https://www.ruta0.com/ruta/argentina/{slug}-a-{slug}/`. `San Carlos de Bariloche` se traduce a `bariloche`.
- **Distancia:** ruta más rápida de OpenStreetMap vía el servidor público de OSRM. Las paradas obligan el camino (Viedma → Neuquén → Bariloche da ~995 km; la recomendada de Ruta0 por el valle es 982 km). Sin parada intermedia, Viedma → Bariloche sale por el camino más corto (~825 km, por Los Menucos). Si OSRM no responde, línea recta × 1,35 a 75 km/h.
- **Caché:** tabla `rutas_distancia`. La clave es la secuencia de `id_localidad` en el orden del viaje (`57,5` no es `57,60,30,16,5`). `estimarRuta` lee esa fila y no llama a Nominatim ni a OSRM. Si no está, calcula como antes y guarda el resultado (`osrm` o `linea-recta`). La pantalla dice «Recorrido guardado» o «Calculado ahora».
- **Precios:** una fila compartida en `combustible_precios` (id = 1). Promedio recortado (sin el 10% más caro ni el 10% más barato), solo horario diurno, 120 días hasta la fecha máxima del archivo. La pantalla lee esa fila; si no hay fila, usa `PRECIOS_REFERENCIA`. Una corrección manual del navegador (`ofrn-combustible-overrides`) gana hasta Restaurar y «Actualizar precios» no la pisa. El botón llama a `precios-combustible` en `sa-east-1` con un tope de 12 s. No hay datastore ni OData de ese recurso (`datastore_active` es false). Desde el edge ni el JSON del dataset ni el CSV de ~9 MB terminan, así que el botón muestra el error y deja la fila como está. El archivo vigente el 18/12/2026 sigue siendo el del 16/12/2026 (Last-Modified 14:11:56 UTC). Esa agregación (corte 2026-08-18, 24 provincias, 383 ciudades) se calculó en esta máquina y quedó escrita en la fila.
- **Consumo:** valores editables y compartidos en `combustible_consumos` (auto naftero 10 km/L, auto diesel 14, combi 8, micro 3,2, GNC 12 km/m³). El precio de cada combustible se puede corregir a mano en el cálculo (queda en el navegador hasta Restaurar) o en el catálogo nacional (`ajustes_manuales`), que ven todos y no se pisa al actualizar.
- **Ida y vuelta en la tabla:** siempre hay columnas Ida y Vuelta (cantidad y total). Un solo `costoViaje` con el km ya redondeado y con los overrides de precio y consumo. Vuelta muestra el doble de los litros y de los pesos ya redondeados de esa ida (así 82,5 L se lee 165 L y el total en pesos es el doble del que se ve). No estima otro camino.

## Hecho

- [x] Pantalla en Gestión con paradas del catálogo `localidades`, tramos, tabla de vehículos y enlace a Ruta0.
- [x] Precios por ciudades de las paradas cuando el archivo trae estaciones recientes; si no, provincia (con al menos 5 muestras) o promedio nacional.
- [x] Una corrección de precio de este cálculo, y la última ruta, quedan en el navegador. El consumo y el catálogo nacional se guardan en la base.
- [x] La tabla muestra siempre Ida y Vuelta. Vuelta = litros y pesos de la ida ×2. No recalcula la ruta.
- [x] Tabla `combustible_precios` (migración `20261218194737_combustible_precios.sql`, aplicada en el linked). `anon` y `authenticated` leen; escribe la función con `service_role`. Semilla = `PRECIOS_REFERENCIA` (`ON CONFLICT DO NOTHING`). La fila vigente es el agregado del CSV del 16/12/2026.
- [x] Botón «Actualizar precios». El invoke en `sa-east-1` responde en ~14 s con error (no 504) y no cambia la fila. Los precios anteriores siguen.
- [x] Caché `rutas_distancia` (migración `20261218194332_rutas_distancia.sql`, aplicada en el proyecto linked). RLS: `anon` y `authenticated` pueden leer, insertar, actualizar y borrar (migración `20261218195611`). La intranet entra con la clave anónima (login contra `integrantes`, sin Supabase Auth), igual que `viaticos_recorridos_plantillas`.
- [x] Gestión de recorridos, consumos compartidos, catálogo nacional (`ajustes_manuales`) y, en la gira, km internos más el estimado de ida y vuelta en Transportes y en Viáticos. No escribe `gasto_combustible`.
- [x] En la calculadora, cada transporte permite editar origen, escalas y destino en la sesión del modal. Recalcula esa fila con `estimarRuta` y `rutas_distancia`. No guarda el recorrido del transporte.
- [x] En cada fila del modal hay un selector de tipo de combustible (súper, premium, gasoil 2, gasoil 3, GNC) con el precio por litro o m³ de ese recorrido. Cambiar el tipo recalcula litros y pesos de esa sesión. No guarda el tipo ni pisa `km_por_unidad` si el tipo ya no es el del vehículo.
- [x] Cada vehículo del modal (transportes de la gira y vehículos de referencia) arranca colapsado: nombre, km del recorrido que se calcula e ida y vuelta. Un clic en la fila o el chevron la abre o la cierra. Varias pueden estar abiertas a la vez.
- [x] En la fila expandida de un transporte, y en «Armar recorrido», las paradas se ven una sola vez: los desplegables. Entre un desplegable y el siguiente va el km de ese par (`rutas_distancia` o `estimarRuta`). Si el tramo no se puede medir, un guion.
- [x] Semilla de 50 recorridos `osrm` (18/12/2026). `57,5` es la medición ya hecha: 824,8 km y 38036 s (~825 km / 10:34 h por Los Menucos), no los 982 km del valle. El resto se midió una vez con Nominatim + OSRM: pares de eventos de giras desde 2025 con al menos 5 saltos, más las secuencias de `viaticos_recorridos_plantillas`. Ningún par falló.

## Pendiente

- [ ] Que «Actualizar precios» baje solo el CSV cuando Energía responda desde `sa-east-1` en menos de 12 s. Hoy el botón falla rápido y conserva la fila del 16/12/2026.
- [ ] El servidor público de OSRM no es un servicio garantizado. Si el uso crece, hace falta un router propio o una API con clave.
- [ ] El enlace a Ruta0 depende del slug del nombre. Localidades con otro nombre comercial en Ruta0 pueden abrir una página vacía.
- [x] No carga el costo en `gasto_combustible` de viáticos: ese campo es un reintegro por persona. El estimado del vehículo se muestra aparte.
- [ ] Un recorrido que no está en `rutas_distancia` sigue dependiendo del OSRM público y de Nominatim (1,1 s por parada sin coordenada en el navegador).
- [ ] OSRM manda Bahía Blanca → Viedma por un rodeo de 474 km (la ida Viedma → Bahía Blanca es 277 km). La semilla guarda lo que devolvió el router.

## Tabla `rutas_distancia`

| Columna | Uso |
| --- | --- |
| `clave` | PK. Ids en orden, separados por coma (`57,5`). |
| `secuencia` | Los mismos ids como `bigint[]`. Tienen que existir en `localidades`. |
| `km` | Kilómetros, una decimal. |
| `segundos` | Duración. |
| `fuente` | `osrm`, `linea-recta` o `manual`. |
| `tramos` | JSON `[{distance, duration}]` en metros y segundos, para el desglose. |
| `updated_at` | Última escritura. |

## Gestión

- **Recorridos:** la pantalla lista `rutas_distancia`. Corregir el km guarda `fuente = manual` y no lo vuelve a pisar un cálculo automático. Borrar saca la fila.
- **Consumos:** `combustible_consumos` (migración `20261218195611_combustible_gestion_distancias_consumos.sql`). La pantalla lee y guarda ahí.
- **Precios:** `combustible_precios.ajustes_manuales` es `{ "nacional": { "super": 2100 } }`. La cascada sigue siendo ciudad, después provincia (n ≥ 5), después ese nacional. El refresco de la edge function no manda esa columna.
- **En la gira:** km de costo = `Math.round(km de ruta) + km internos`. Ida = ese km / km por unidad × precio del perfil del vehículo (micro/bus gasoil 2 salvo combi, auto o avión). Vuelta = pesos de esa ida ya redondeados ×2. No se calcula otro camino de vuelta.
- **Dónde se ve:** en el formulario y la tarjeta de cada transporte. En Viáticos el encabezado de Combustible solo tiene un botón con `IconCalculator`. Abre un modal (`z-[100]`). Están los transportes de la gira y los vehículos de referencia (auto naftero súper y premium, diesel grado 2 y 3, combi, micro/bus grado 2 y 3, GNC). Cada vehículo arranca colapsado. La fila cerrada muestra el nombre, los km del recorrido que se está calculando (el circuito si vuelve al origen; el km de ida si no) y, en una línea, ida y vuelta. Si hay km internos, el número los incluye y la fila lo dice. Un clic en la fila o el chevron (`IconChevronRight` / `IconChevronDown`) la abre o la cierra. Varias pueden estar abiertas a la vez. Abierta, la grilla queda alineada arriba: recorrido flexible con mínimo `22rem`, consumo `7.5rem`, km internos `6.5rem`, pesos `15rem`. Cada transporte de la gira tiene su campo «Km internos» (entero, default 0, solo de esa sesión: no se guarda). Esos km se suman una sola vez. Si el usuario ya editó un peso, se conserva hasta que cambie el consumo, los km internos, las localidades de esa fila, el tipo de combustible o el corte de la ida. Si los transportes comparten un recorrido, los de referencia usan esa ruta original de la gira (caché `rutas_distancia` si ya está). Si no hay un recorrido único, el modal igual abre y se arman paradas con `estimarRuta`; el km interno de ese bloque suma solo a los vehículos de referencia. No hay columna «Combustible est.». No escribe `gasto_combustible`.
- **Localidades en el modal:** en la fila expandida de un transporte las paradas se editan solo con los desplegables (`SearchableSelect` del catálogo `localidades`): origen, escalas y destino, con agregar, quitar y reordenar. No hay una lista de solo lectura que repita esas mismas paradas. Entre un desplegable y el siguiente se muestra el km de ese tramo (de esa localidad a la siguiente). El km sale de `rutas_distancia` por el par de ids; si no está, `kmParDeLocalidades` llama a `estimarRuta` y lo cachea. No se parte el total del recorrido. Si el tramo no se puede calcular, se muestra un guion. Al quedar al menos dos paradas, `estimarRuta` recalcula km, litros e ida/vuelta solo de esa fila (lee `rutas_distancia` si la secuencia ya está). Esos cambios valen solo mientras el modal está abierto: no pisan el recorrido del transporte en la base y no hay guardado silencioso. Los vehículos de referencia muestran el listado etiquetado, sin un segundo editor en la fila. «Armar recorrido» sigue abajo para esos vehículos: también usa solo los desplegables, con el km de cada tramo entre uno y el siguiente.
- **Tipo de combustible en el modal:** cada fila de transporte y cada vehículo de referencia tiene un selector con nafta súper, nafta premium, gasoil grado 2, gasoil grado 3 y GNC. Al lado va el precio por litro o por m³ de ese recorrido (`precioSugerido`: ciudades de las paradas, si no provincia con n ≥ 5, si no nacional; catálogo `combustible_precios` o `PRECIOS_REFERENCIA`). Si cambia el tipo, se recalculan litros y pesos de esa fila con el consumo que corresponde a ese combustible. El consumo sigue editable. El tipo no se guarda en la base. Si el transporte tenía un `km_por_unidad` propio y el tipo ya no es el del vehículo, el blur del consumo no lo pisa.
- **Circuito en el modal:** si la primera y la última parada son la misma localidad, el km guardado ya es el circuito y no se multiplica por 2. El fin de la ida es la parada intermedia con más km acumulados desde el origen (tramos de `rutas_distancia`; si falta un tramo, `estimarRuta` lo calcula y lo cachea). No se usa la mitad. Ida = ese prefijo redondeado + km internos de la fila. Vuelta = circuito redondeado + esos mismos km internos. La fila dice «Ida hasta {ciudad}». Si origen y destino difieren, la ida es el recorrido y la vuelta sigue siendo el peso de la ida ×2. La tarjeta del transporte y la tabla de Gestión no cambian esa regla de ×2.
- **Consumo del vehículo:** `giras_transportes.km_por_unidad` (migración `20261218201450`, null = el consumo compartido del perfil). Se edita en la tarjeta y en el formulario del transporte, y también en el modal de la calculadora (ahí sí se guarda en el vehículo, solo si el tipo de combustible de la fila sigue siendo el del perfil). El consumo de los vehículos de referencia, si se cambia en el modal, vale solo para esa cuenta y no pisa `combustible_consumos`.
- **Copiar el peso:** en el modal, ida y vuelta son inputs. El botón copia el número que quedó en el input (el editado, si lo cambiaste), sin `$` y sin separador de miles: entero si está redondeado, con punto si tiene decimal. Feedback «Copiado». No copia litros. La tabla de Gestión sigue con un botón al lado de cada total en pesos de ida y de vuelta. No hay «Agregar regreso».

## Semilla

| Clave | Recorrido | km | s |
| --- | --- | --- | --- |
| 57,5 | Viedma → San Carlos de Bariloche | 824,8 | 38036 |
| 5,57 | San Carlos de Bariloche → Viedma | 824,5 | 38014 |
| 16,60 | Cipolletti → Villa Regina | 85,9 | 4563 |
| 30,16 | General Roca → Cipolletti | 42,8 | 2516 |
| 57,60 | Viedma → Villa Regina | 466,7 | 20446 |
| 60,30 | Villa Regina → General Roca | 45,6 | 2277 |
| 60,57 | Villa Regina → Viedma | 466,4 | 20328 |
| 60,5 | Villa Regina → San Carlos de Bariloche | 527,2 | 25188 |
| 45,16 | Neuquén → Cipolletti | 8,6 | 993 |
| 57,16 | Viedma → Cipolletti | 551,8 | 24852 |
| 5,16 | San Carlos de Bariloche → Cipolletti | 442,9 | 21028 |
| 5,60 | San Carlos de Bariloche → Villa Regina | 527,3 | 25218 |
| 16,30 | Cipolletti → General Roca | 42,9 | 2577 |
| 16,45 | Cipolletti → Neuquén | 7,8 | 879 |
| 16,57 | Cipolletti → Viedma | 552 | 24847 |
| 57,51 | Viedma → San Antonio Oeste | 183 | 8322 |
| 60,16 | Villa Regina → Cipolletti | 85,4 | 4509 |
| 16,5 | Cipolletti → San Carlos de Bariloche | 442,8 | 21002 |
| 30,60 | General Roca → Villa Regina | 45,6 | 2306 |
| 23,5 | El Bolsón → San Carlos de Bariloche | 121,1 | 5597 |
| 5,23 | San Carlos de Bariloche → El Bolsón | 121,1 | 5601 |
| 51,57 | San Antonio Oeste → Viedma | 182,5 | 8301 |
| 57,71 | Viedma → Bahía Blanca | 277,3 | 13842 |
| 30,57 | General Roca → Viedma | 511,6 | 22590 |
| 48,45 | Plottier → Neuquén | 16,3 | 1434 |
| 71,57 | Bahía Blanca → Viedma | 474 | 21120 |
| 5,30 | San Carlos de Bariloche → General Roca | 484,3 | 23233 |
| 29,30 | General Fernández Oro → General Roca | 36,6 | 2143 |
| 30,29 | General Roca → General Fernández Oro | 37 | 2132 |
| 45,48 | Neuquén → Plottier | 15,7 | 1331 |
| 45,57 | Neuquén → Viedma | 556,6 | 25207 |
| 51,60 | San Antonio Oeste → Villa Regina | 329,8 | 14873 |
| 5,51 | San Carlos de Bariloche → San Antonio Oeste | 657,8 | 30935 |
| 16,51 | Cipolletti → San Antonio Oeste | 414,7 | 19193 |
| 51,5 | San Antonio Oeste → San Carlos de Bariloche | 658 | 30992 |
| 5,45 | San Carlos de Bariloche → Neuquén | 438,8 | 20800 |
| 5,48 | San Carlos de Bariloche → Plottier | 416,1 | 19578 |
| 30,5 | General Roca → San Carlos de Bariloche | 484,6 | 23195 |
| 36,51 | Las Grutas → San Antonio Oeste | 61,3 | 3733 |
| 45,5 | Neuquén → San Carlos de Bariloche | 430,7 | 20694 |
| 48,5 | Plottier → San Carlos de Bariloche | 415,9 | 19501 |
| 51,36 | San Antonio Oeste → Las Grutas | 61,9 | 3819 |
| 57,30 | Viedma → General Roca | 511,9 | 22620 |
| 57,36 | Viedma → Las Grutas | 228,6 | 10864 |
| 57,60,30,16,5 | Viedma → Villa Regina → General Roca → Cipolletti → San Carlos de Bariloche | 997,9 | 46241 |
| 57,60,30,16,5,23 | Viedma → Villa Regina → General Roca → Cipolletti → San Carlos de Bariloche → El Bolsón | 1119 | 51842 |
| 23,5,16,30,60,57 | El Bolsón → San Carlos de Bariloche → Cipolletti → General Roca → Villa Regina → Viedma | 1118,9 | 51835 |
| 23,5,16 | El Bolsón → San Carlos de Bariloche → Cipolletti | 564 | 26624 |
| 57,60,30,16 | Viedma → Villa Regina → General Roca → Cipolletti | 555,1 | 25239 |
| 5,48,45,16,29,30,60 | San Carlos de Bariloche → Plottier → Neuquén → Cipolletti → General Fernández Oro → General Roca → Villa Regina | 530,9 | 27220 |
