# Combustible de ruta

Estimativo de kilómetros y costo de combustible para una secuencia de localidades. Vive en Gestión → **Combustible de ruta** (`/management/combustible`).

## Decisión

Ruta0 no publica una API. El HTML de una ruta (por ejemplo [Viedma a Bariloche](https://www.ruta0.com/ruta/argentina/viedma-a-bariloche/)) trae distancia, duración, litros y un precio, pero integrarlo por scraping se rompe con cada cambio de página y no está pensado para otros sitios.

- **No se integra** el motor de Ruta0 (peajes, estaciones, estado del camino, “ruta recomendada”).
- **Sí se abre** el mismo recorrido en Ruta0: `https://www.ruta0.com/ruta/argentina/{slug}-a-{slug}/`. `San Carlos de Bariloche` se traduce a `bariloche`.
- **Distancia:** ruta más rápida de OpenStreetMap vía el servidor público de OSRM. Las paradas obligan el camino (Viedma → Neuquén → Bariloche da ~995 km; la recomendada de Ruta0 por el valle es 982 km). Sin parada intermedia, Viedma → Bariloche sale por el camino más corto (~825 km, por Los Menucos). Si OSRM no responde, línea recta × 1,35 a 75 km/h.
- **Caché:** tabla `rutas_distancia`. La clave es la secuencia de `id_localidad` en el orden del viaje (`57,5` no es `57,60,30,16,5`). `estimarRuta` lee esa fila y no llama a Nominatim ni a OSRM. Si no está, calcula como antes y guarda el resultado (`osrm` o `linea-recta`). La pantalla dice «Recorrido guardado» o «Calculado ahora».
- **Precios:** una fila compartida en `combustible_precios` (id = 1). Promedio recortado (sin el 10% más caro ni el 10% más barato), solo horario diurno, 120 días hasta la fecha máxima del archivo. La pantalla lee esa fila; si no hay fila, usa `PRECIOS_REFERENCIA`. Una corrección manual del navegador (`ofrn-combustible-overrides`) gana hasta Restaurar y «Actualizar precios» no la pisa. Guardar escribe `ajustes_manuales` de esa fila: el catálogo nacional y, si el precio «en la ruta» sale de ciudades que ya están en el jsonb `ciudades`, esas ciudades. Si no hay ciudad en el jsonb, el ajuste de la ruta queda en `ajustes_manuales.nacional`. Lo ven todos. El botón Actualizar precios llama a `precios-combustible` en `sa-east-1`. La función hace HEAD y, si Energía responde, baja el CSV con un tope de ~18 s; la pantalla espera hasta 22 s y muestra el avance. Si falla, el mensaje dice la causa (conexión, 404, descarga, parseo o guardado) y no pisa la fila. El archivo vigente el 21/12/2026 sigue siendo el del 16/12/2026 (Last-Modified 14:11:56 UTC, 9 283 800 bytes). Esa agregación (corte 2026-08-18, 24 provincias, 383 ciudades, súper nacional 2231,2) se calculó en esta máquina y quedó escrita en la fila. El mismo bloque de precios (`PreciosCombustibleBloque`) está en Gestión y en la pestaña Precios del modal. El título de arriba es «Precios zona fría»; el catálogo nacional de abajo conserva su título. Con paradas cargadas, cada combustible muestra «en la ruta» y el promedio de esas ciudades cuando hay dato. En el modal esas paradas son las del recorrido activo: el transporte expandido, si ninguno está abierto el primero con paradas, y si no hay transportes el recorrido armado. El rótulo dice de qué recorrido es el promedio. No se promedian todos los transportes.
- **Consumo:** valores editables y compartidos en `combustible_consumos` (auto naftero 10 km/L, auto diesel 14, combi 8, micro 3,2, GNC 12 km/m³). Cada vehículo de **Datos → Transporte** (`transportes`) puede tener `km_por_unidad` y `tipo_combustible` propios; si están vacíos, no se inventa un default. Internamente el consumo se guarda y se calcula siempre como km por litro (o km por m³ si es GNC). En Datos → Transporte, en el formulario de la gira y en el modal de la calculadora hay un toggle de frontend: «km/L o km/m³» o «L/100 km o m³/100 km». L/100 km = 100 / (km/L); al revés, km/L = 100 / (L/100 km). Si el valor es 0 o vacío, no se divide. El toggle no se guarda en la base. La vista se redondea a 2 decimales; si el texto coincide con esa vista, al convertir de vuelta se conserva el km original (8 km/L ↔ 12,5 L/100 km). Al guardar desde L/100 km se convierte a km por unidad antes de persistir. El precio de cada combustible se puede corregir a mano en el cálculo (queda en el navegador hasta Restaurar) o en el catálogo nacional (`ajustes_manuales`), que ven todos y no se pisa al actualizar.
- **Un solo monto del recorrido:** la tabla, la calculadora y la línea de cada transporte muestran un solo costo: el del recorrido tal como está cargado (todas las paradas, en orden), con el km ya redondeado y, en la gira, más los km internos. Un solo `costoViaje` con los overrides de precio y consumo. Si el recorrido ya vuelve al origen, ese km es el circuito completo y no se multiplica por 2. Si no vuelve, el recorrido completo es el de las paradas y tampoco se duplica. No hay un segundo monto de ida.

## Hecho

- [x] Pantalla en Gestión con paradas del catálogo `localidades`, tramos, tabla de vehículos y enlace a Ruta0.
- [x] Precios por ciudades de las paradas cuando el archivo trae estaciones recientes; si no, provincia (con al menos 5 muestras) o promedio nacional.
- [x] Una corrección de precio de este cálculo, y la última ruta, quedan en el navegador. El consumo y el catálogo nacional se guardan en la base.
- [x] La tabla, la calculadora y la línea de cada transporte muestran un solo monto del recorrido cargado (paradas en orden + km internos). Si el recorrido cierra en el origen, ese km ya es el circuito. Si no cierra, no se duplica. El corte «Ida hasta {ciudad}» deja de mostrarse.
- [x] Tabla `combustible_precios` (migración `20261218194737_combustible_precios.sql`, aplicada en el linked). `anon` y `authenticated` leen; escribe la función con `service_role`. Semilla = `PRECIOS_REFERENCIA` (`ON CONFLICT DO NOTHING`). La fila vigente es el agregado del CSV del 16/12/2026.
- [x] Botón «Actualizar precios». El invoke en `sa-east-1` responde en ~14 s con error (no 504) y no cambia la fila. Los precios anteriores siguen.
- [x] El 21/12/2026 se midió de nuevo: desde esta máquina el CSV vigente baja en ~8,6 s; desde el edge y desde `pg_net` la conexión a `datos.energia.gob.ar` (A 168.101.26.134) no completa el handshake. El botón sigue sin poder reemplazar la fila. El mensaje ahora nombra timeout de conexión, 404, descarga, parseo o guardado.
- [x] Caché `rutas_distancia` (migración `20261218194332_rutas_distancia.sql`, aplicada en el proyecto linked). RLS: `anon` y `authenticated` pueden leer, insertar, actualizar y borrar (migración `20261218195611`). La intranet entra con la clave anónima (login contra `integrantes`, sin Supabase Auth), igual que `viaticos_recorridos_plantillas`.
- [x] Gestión de recorridos, consumos compartidos, catálogo nacional (`ajustes_manuales`) y, en la gira, km internos más el estimado del recorrido completo en Transportes y en Viáticos. No escribe `gasto_combustible`.
- [x] En la calculadora, cada transporte permite editar origen, escalas y destino en la sesión del modal. Recalcula esa fila con `estimarRuta` y `rutas_distancia`. No guarda el recorrido del transporte.
- [x] En cada fila del modal hay un selector de tipo de combustible (Nafta súper (Nafta SUPER), Nafta premium (INFINIA), Gasoil grado 2 (Diesel 500), Gasoil grado 3 (INFINIA Diesel), GNC (GNC)) con el precio por litro o m³ de ese recorrido. Cambiar el tipo recalcula litros y pesos de esa sesión. No guarda el tipo ni pisa `km_por_unidad` si el tipo ya no es el del vehículo.
- [x] Las etiquetas visibles de combustible (`FUELS.label` y el selector de Datos → Transporte) conservan el nombre actual y agregan el comercial YPF entre paréntesis: Nafta súper (Nafta SUPER), Nafta premium (INFINIA), Gasoil grado 2 (Diesel 500), Gasoil grado 3 (INFINIA Diesel), GNC (GNC). Las claves internas siguen siendo `super`, `premium`, `gasoil2`, `gasoil3`, `gnc`.
- [x] Cada vehículo del modal (transportes de la gira y vehículos de referencia) arranca colapsado: nombre, km del recorrido que se calcula y el monto de ese recorrido. Un clic en la fila o el chevron la abre o la cierra. Varias pueden estar abiertas a la vez.
- [x] En la fila colapsada de un transporte de la gira se ven el nombre del transporte (`giras_transportes.detalle`) y, debajo, el nombre del vehículo de catálogo (`transportes.nombre`, Datos → Transporte). Si no hay vehículo asignado, solo el del transporte. Los vehículos de referencia siguen con su nombre de siempre. Siguen los km y el único monto del recorrido.
- [x] En la fila expandida de un transporte, y en «Armar recorrido», las paradas se ven una sola vez: los desplegables. Entre un desplegable y el siguiente va el km de ese par (`rutas_distancia` o `estimarRuta`). Si el tramo no se puede medir, un guion.
- [x] Semilla de 50 recorridos `osrm` (18/12/2026). `57,5` es la medición ya hecha: 824,8 km y 38036 s (~825 km / 10:34 h por Los Menucos), no los 982 km del valle. El resto se midió una vez con Nominatim + OSRM: pares de eventos de giras desde 2025 con al menos 5 saltos, más las secuencias de `viaticos_recorridos_plantillas`. Ningún par falló.
- [x] Catálogo Datos → Transporte: cada vehículo tiene consumo promedio (`transportes.km_por_unidad`) y combustible estándar (`transportes.tipo_combustible`: `super`, `premium`, `gasoil2`, `gasoil3`, `gnc`). Migración `20261221121547`. Vacío queda vacío. La calculadora usa esos valores como base al abrir un transporte de la gira.
- [x] El encabezado de la calculadora tenía dos accesos que cerraban el modal: catálogo y precios. El camino principal para editar el catálogo pasó a ser la pestaña Transportes del mismo modal.
- [x] Toggle de unidad de consumo (2026-12-21): en Datos → Transporte, en el formulario de Gira → Transportes y en el modal de la calculadora se puede alternar entre km/L (o km/m³) y L/100 km (o m³/100 km). Se sigue guardando `km_por_unidad`. El costo del recorrido no cambia por el toggle.
- [x] El modal de la calculadora tiene pestañas «Calculadora» y «Transportes». La pestaña Transportes lista el catálogo y permite editar `tipo_combustible` y `km_por_unidad` de cada vehículo, igual que Datos → Transporte. Al volver a Calculadora, los transportes de la gira usan esos valores como base (override de gira si existe, si no catálogo, si no perfil). El toggle de unidad se ve en Calculadora y Transportes. «Abrir Datos → Transporte» queda como acceso secundario.
- [x] El modal tiene también la pestaña «Precios», con el mismo bloque que Gestión: precios del recorrido, catálogo nacional, Actualizar precios, Restaurar, Soltar ajustes y Guardar. Guardar persiste `combustible_precios.ajustes_manuales` para todos. «Abrir Gestión → Combustible» queda como acceso secundario.
- [x] El bloque de arriba se llama «Precios zona fría» en Gestión y en el modal. En el modal usa las paradas del recorrido activo (transporte expandido, si no el primero, si no el recorrido armado) y muestra «en la ruta» con el mismo promedio de ciudades que Gestión. El rótulo nombra ese recorrido. El catálogo nacional no cambia.

## Pendiente

- [ ] Que «Actualizar precios» baje solo el CSV y reemplace `combustible_precios`. Hoy el edge de Supabase no llega a `datos.energia.gob.ar`, así que el botón falla rápido y conserva la fila del 16/12/2026. Haría falta un camino que sí alcance ese host: una función en Vercel (`gru1`) si esa red completa el handshake, o un job (p. ej. GitHub Action) que baje el CSV, agregue y escriba la fila con service role. El navegador no puede bajarlo (CORS). No usar service role en el frontend.
- [ ] El servidor público de OSRM no es un servicio garantizado. Si el uso crece, hace falta un router propio o una API con clave.
- [ ] El enlace a Ruta0 depende del slug del nombre. Localidades con otro nombre comercial en Ruta0 pueden abrir una página vacía.
- [x] No carga el costo en `gasto_combustible` de viáticos: ese campo es un reintegro por persona. El estimado del vehículo se muestra aparte.
- [ ] Un recorrido que no está en `rutas_distancia` sigue dependiendo del OSRM público y de Nominatim (1,1 s por parada sin coordenada en el navegador).
- [ ] OSRM manda Bahía Blanca → Viedma por un rodeo de 474 km (la ida Viedma → Bahía Blanca es 277 km). La semilla guarda lo que devolvió el router.

## Actualizar precios (medido el 21/12/2026)

Fuente: [Precios en surtidor](https://datos.energia.gob.ar/dataset/precios-en-surtidor). Recurso vigente `3805dd67-4b26-456f-8d9f-261ccd37bb4a`. No hay datastore (`datastore_search` 404, `datastore_active` false). El otro recurso es el histórico (~793 MB) y no se usa. `datos.gob.ar` replica el mismo CSV en el mismo host.

| Prueba | Resultado |
| --- | --- |
| `curl -sI` del CSV | 200, 9 283 800 bytes, Last-Modified Wed, 16 Dec 2026 14:11:56 GMT, ~0,7 s |
| Descarga completa desde esta máquina | 9 283 800 bytes en 8613 ms |
| `package_show` desde esta máquina | 200, 3898 bytes, ~0,15 s |
| CORS del CSV | sin `Access-Control-Allow-Origin`; el navegador no puede leerlo |
| Invoke `precios-combustible` `sa-east-1` (antes del cambio) | HTTP 200 en 12,5 s, `Energía no respondió a tiempo` |
| Probe edge `sa-east-1` | `package_show`, HEAD, Range 2 KB y GET 20 s: todos TimeoutError. `example.com` 200 en 51 ms |
| Probe edge us-east-1, us-west-1, eu-west-1, eu-central-1, ap-southeast-1 | el mismo timeout a Energía |
| `pg_net` HTTPS a Energía, 8 s y 25 s | DNS ~0–600 ms; handshake TCP/SSL 8–25 s; HTTP 0 bytes |
| `pg_net` HTTP puerto 80 | handshake ~9 s, HTTP 0 bytes |
| `pg_net` con User-Agent de navegador | igual, handshake 8 s |
| `pg_net` `example.com` | 200 |
| Fila `combustible_precios` | `actualizado` 2026-12-16 14:11:56 UTC, `corte` 2026-08-18, súper 2231,2. No se reescribió: el archivo no cambió |
| Invoke después del cambio | HTTP 200 en 8,4 s, `causa: timeout-conexion`, mensaje «Energía no completó la conexión a tiempo». La fila no cambió |

Hace falta un job o un runtime que sí abra TCP a `168.101.26.134`. Vercel CLI no tenía token válido, así que no se midió `gru1`.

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
- **Precios:** el bloque de arriba se llama «Precios zona fría». `combustible_precios.ajustes_manuales` es `{ "nacional": { "super": 2100 }, "ciudades": { "rio negro|viedma": { "super": 2000 } } }`. `nacional` pisa el promedio del país; `ciudades` pisa el precio de esa ciudad. La cascada sigue siendo ciudad, después provincia (n ≥ 5), después ese nacional. El refresco de la edge function no manda esa columna. Un ajuste «en la ruta» puede quedar solo en el navegador hasta Restaurar. Guardar lo escribe en `ajustes_manuales`: ciudades de las paradas si esas claves ya están en el jsonb `ciudades`; si no, nacional.
- **En la gira:** km de costo = `Math.round(km de ruta) + km internos`. El monto = ese km / km por unidad × precio del perfil del vehículo (micro/bus gasoil 2 salvo combi, auto o avión). Es el costo del recorrido cargado. Si vuelve al origen, ese km ya es el circuito. Si no, no se duplica. No se calcula otro camino.
- **Dónde se ve:** en el formulario y la tarjeta de cada transporte. En Viáticos el encabezado de Combustible solo tiene un botón con `IconCalculator`. Abre un modal (`z-[100]`, portal a `document.body`). Están los transportes de la gira y los vehículos de referencia (auto naftero súper y premium, diesel grado 2 y 3, combi, micro/bus grado 2 y 3, GNC). Cada vehículo arranca colapsado. La fila cerrada de un transporte de la gira muestra el nombre del transporte y, debajo, el del vehículo de catálogo si hay uno asignado; la de un vehículo de referencia muestra solo su nombre. Siguen los km del recorrido que se está calculando (el circuito si vuelve al origen; el de las paradas si no) y un solo monto. Si hay km internos, el número los incluye y la fila lo dice. Un clic en la fila o el chevron (`IconChevronRight` / `IconChevronDown`) la abre o la cierra. Varias pueden estar abiertas a la vez. Abierta, la grilla queda alineada arriba: recorrido flexible con mínimo `22rem`, consumo `11rem`, km internos `6.5rem`, pesos `12rem`. Cada transporte de la gira tiene su campo «Km internos» (entero, default 0, solo de esa sesión: no se guarda). Esos km se suman una sola vez. Hay un solo input de pesos, editable, con un solo botón de copiar. Si el usuario ya editó ese peso, se conserva hasta que cambie el consumo, los km internos, las localidades de esa fila o el tipo de combustible. Si los transportes comparten un recorrido, los de referencia usan esa ruta original de la gira (caché `rutas_distancia` si ya está). Si no hay un recorrido único, el modal igual abre y se arman paradas con `estimarRuta`; el km interno de ese bloque suma solo a los vehículos de referencia. No hay columna «Combustible est.». No escribe `gasto_combustible`.
- **Localidades en el modal:** en la fila expandida de un transporte las paradas se editan solo con los desplegables (`SearchableSelect` del catálogo `localidades`): origen, escalas y destino, con agregar, quitar y reordenar. No hay una lista de solo lectura que repita esas mismas paradas. Entre un desplegable y el siguiente se muestra el km de ese tramo (de esa localidad a la siguiente). El km sale de `rutas_distancia` por el par de ids; si no está, `kmParDeLocalidades` llama a `estimarRuta` y lo cachea. No se parte el total del recorrido. Si el tramo no se puede calcular, se muestra un guion. Al quedar al menos dos paradas, `estimarRuta` recalcula km, litros y el monto solo de esa fila (lee `rutas_distancia` si la secuencia ya está). Esos cambios valen solo mientras el modal está abierto: no pisan el recorrido del transporte en la base y no hay guardado silencioso. Los vehículos de referencia muestran el listado etiquetado, sin un segundo editor en la fila. «Armar recorrido» sigue abajo para esos vehículos: también usa solo los desplegables, con el km de cada tramo entre uno y el siguiente.
- **Tipo de combustible en el modal:** cada fila de transporte y cada vehículo de referencia tiene un selector con Nafta súper (Nafta SUPER), Nafta premium (INFINIA), Gasoil grado 2 (Diesel 500), Gasoil grado 3 (INFINIA Diesel) y GNC (GNC). Al lado va el precio por litro o por m³ de ese recorrido (`precioSugerido`: ciudades de las paradas, si no provincia con n ≥ 5, si no nacional; catálogo `combustible_precios` o `PRECIOS_REFERENCIA`). Si cambia el tipo, se recalculan litros y pesos de esa fila con el consumo que corresponde a ese combustible. El consumo sigue editable. El tipo no se guarda en la base. Si el transporte tenía un `km_por_unidad` propio y el tipo ya no es el del vehículo, el blur del consumo no lo pisa.
- **Circuito y recorrido abierto:** si la primera y la última parada son la misma localidad, el km guardado ya es el circuito y no se multiplica por 2. El monto es ese circuito redondeado + km internos de la fila. No se muestra «Ida hasta {ciudad}». Si origen y destino difieren, el monto es el del recorrido que armaron las paradas + esos km internos; tampoco se duplica. Los km entre parada y parada se quedan. La misma regla vale en la tarjeta del transporte y en la tabla de Gestión.
- **Catálogo Datos → Transporte:** `transportes.km_por_unidad` (km por litro, o km por m³ si es GNC) y `transportes.tipo_combustible` (`super`, `premium`, `gasoil2`, `gasoil3`, `gnc`). El selector muestra las mismas etiquetas que `FUELS`: Nafta súper (Nafta SUPER), Nafta premium (INFINIA), Gasoil grado 2 (Diesel 500), Gasoil grado 3 (INFINIA Diesel), GNC (GNC). Migración `20261221121547`. Ambos admiten null. No se rellenan vehículos existentes con un default. Los vehículos de referencia (auto, combi, micro, GNC) no son filas de este catálogo: siguen `combustible_consumos`. El toggle de unidad está en el encabezado de esa tabla: cambia la vista y la edición, no la columna guardada. La unidad (`km/L`, `km/m³`, `L/100 km` o `m³/100 km`) va al lado del input.
- **Unidad de consumo:** el toggle es de frontend (`ofrn-consumo-unidad-vista` en el navegador). No se escribe en la base. Fórmula: L/100 km = 100 / (km/L) y km/L = 100 / (L/100 km). Vacío o 0 no se divide. Internamente el costo sigue siendo km / kmPorUnidad × precio.
- **Consumo del vehículo:** al abrir la calculadora, el tipo de un transporte de la gira arranca en `transportes.tipo_combustible` si está cargado; si no, se infiere por nombre e ícono como antes. El consumo arranca así: `giras_transportes.km_por_unidad` si la gira tiene override; si está vacío, `transportes.km_por_unidad` del catálogo; si también está vacío, el consumo compartido del perfil (`combustible_consumos`). El usuario puede cambiar tipo y consumo en el modal para esa sesión. El blur del consumo sigue guardando el override de la gira solo si el tipo de la fila sigue siendo el del vehículo. El consumo de los vehículos de referencia, si se cambia en el modal, vale solo para esa cuenta y no pisa `combustible_consumos`. Si en la pestaña Transportes se guarda el catálogo, al volver a Calculadora esas filas toman el tipo y el consumo nuevos del vehículo, salvo el override de la gira.
- **Copiar el peso:** en el modal hay un solo input de pesos. El botón copia el número que quedó en el input (el editado, si lo cambiaste), sin `$` y sin separador de miles: entero si está redondeado, con punto si tiene decimal. Feedback «Copiado». No copia litros. La tabla de Gestión tiene un botón al lado del único total en pesos. No hay «Agregar regreso».
- **Pestañas y accesos desde la calculadora:** el modal tiene «Calculadora», «Transportes» y «Precios». Transportes lista los vehículos de `transportes` y permite editar, por fila, el combustible estándar y el consumo promedio. Guardar persiste `transportes.tipo_combustible` y `transportes.km_por_unidad`. Precios muestra el mismo bloque que Gestión (`PreciosCombustibleBloque`): «Precios zona fría» con la etiqueta comercial entre paréntesis, catálogo nacional, Actualizar precios, Restaurar, Soltar ajustes y Guardar. Las paradas de ese bloque son las del recorrido activo de la calculadora: si hay un transporte expandido, las de esa fila (incluidos cambios de sesión); si ninguno está abierto, las del primer transporte con al menos dos paradas; si no hay transportes con recorrido, las del recorrido armado. El rótulo dice de qué recorrido es el promedio. No se arma un promedio de todos los transportes. Con esas ciudades y dato en el catálogo, cada combustible dice «en la ruta» y usa el mismo promedio que Gestión. Guardar escribe `combustible_precios.ajustes_manuales`. El toggle de unidad está en el encabezado de Calculadora y Transportes. «Abrir Gestión → Combustible» y «Abrir Datos → Transporte» quedan como accesos secundarios y cierran el modal.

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
