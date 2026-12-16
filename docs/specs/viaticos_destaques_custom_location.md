# Spec: Lugar de Comisión Personalizado para Destaques Masivos

## Estado

Completado.

## Objetivo

Permitir que el usuario defina un "Lugar de Comisión" específico para el proceso de exportación de Destaques Masivos, que actúe como *fallback* o sobreescritura del lugar general de la gira, similar a la implementación actual del motivo.

## Cambios Técnicos

### ViaticosManager.jsx

- Extender el objeto `config` inicial para incluir `lugar_comision_destaques_exportacion`.
- Asegurar que `updateConfig` persista este valor en la tabla `giras_viaticos_config`.
- En `handleExportLocationBatch`, priorizar `config.lugar_comision_destaques_exportacion` sobre `config.lugar_comision` al construir el objeto `richData`.

### DestaquesLocationPanel.jsx

- Añadir un campo de entrada (input) en el header del panel, al lado del input de "Motivo Personalizado".
- Conectar el input a `globalConfig.lugar_comision_destaques_exportacion` y usar `onUpdateGlobalConfig` para los cambios.

## Reglas de Negocio

- Si `lugar_comision_destaques_exportacion` está presente, se usa para todos los PDFs de destaques generados masivamente.
- Si está vacío, se utiliza `config.lugar_comision` (el valor general de la gira).

### Listado por localidad (DestaquesLocationPanel)

- [x] Las localidades que son **sedes de la gira** (`giras_localidades` / `sedeIds` de `useLogistics`) se muestran al **final** del listado.
- [x] El checkbox **Todas las localidades**: 1.er clic selecciona solo localidades **no sede**; 2.º clic agrega las sedes locales; 3.er clic deselecciona todo.
- [x] Badge visual **Sede local** en grupos correspondientes.
- [x] En exportación por localidad, **todos** los miembros del grupo usan el mismo día y horario general de la **ciudad de viáticos** (`headerInfo` / reglas de ruta de la localidad). La logística personal solo rellena huecos (`mergeTravelPreferringLocality`); no pisa fechas/horas grupales.
- [x] **Viático del lote (2026-09-23):** con **Viáticos** tildado y `porcentaje_destaques` **> 0**, el PDF usa el mismo prorrateo y plantilla dual que la tabla (`calcValorDiarioProporcional` → `exportViaticosToPDFForm`). Un solo % global del panel. **% = 0**: sin lógica dual. Destaque + viático en el mismo lote: el destaque sigue en $0; el viático conserva montos.
- [x] **Patente del lote (2026-09-25):** el PDF de destaque/viático por localidad usa la misma patente que el panel (header del bus → alguien del grupo con placa → logística personal / catálogo). Ya no depende solo de `giras_destaques_config.patente_oficial` ni de `patente_oficial` vacío en el detalle.
- [x] **Renuncia en destaque (2026-09-25):** con `porcentaje_destaques` = 0 y la opción tildada, el destaque pone **RENUNCIA A VIÁTICOS** en `gasto_anticipo`. El checkbox de exportación se ve con Destaques y/o Viáticos marcados.

### Recorridos y casos particulares

- [x] El modal permite definir un **lugar de comisión particular por localidad**, con prioridad sobre el cálculo automático del recorrido.
- [x] Un caso particular vacío conserva el cálculo normal; los recorridos guardados anteriormente siguen siendo compatibles.
- [x] La configuración se guarda en el mismo JSON de recorridos mediante `personalizados`, usando el ID numérico de localidad como clave.
- [x] El modal se renderiza mediante React Portal en `document.body` con `z-[100]`.
- [x] El estado editable se inicializa únicamente al abrir el modal; renders o cambios de referencia en la lista de localidades no descartan recorridos ni casos particulares aún sin guardar.
- [x] **Plantillas estándar por zona (2026-10-29):** tabla `viaticos_recorridos_plantillas` (nombre, zona, `es_preferida`, `recorridos` como `[{ ids }]`). Como máximo una preferida por zona. La zona se elige en un desplegable: Atlántica, Andina, Valle u «Otro...» (texto libre, p. ej. Alto Valle). El mismo control está en el formulario de la gira. El listado de plantillas queda oculto detrás del botón **Plantillas**. Si la gira no tiene recorrido ni texto de lugar, el modal abre ya con ese listado. Cada plantilla muestra abajo la cadena de localidades (en gris las que esta gira no tiene), así se puede **Aplicar** sin entrar a editar. **Editar** abre la plantilla sobre el catálogo de `localidades`. Aplicar copia a esta gira solo las localidades presentes, en el orden de la plantilla; los casos particulares se mantienen. Guardar la plantilla no toca las giras. «Guardar recorridos» sigue persistiendo solo `lugar_comision_destaques_exportacion`. Si la gira no tiene lugar guardado y hay preferida de su zona, el editor arranca con esa plantilla. Semilla: Andina «Viedma → Bariloche», Atlántica «Bariloche → Viedma», Alto Valle «Bolsón y Viedma» (último recorrido JSON de cada zona). Valle queda para crearla en el modal.

### Cuadro de Firmas

- [x] La grilla PDF limita la altura vertical de cada celda/firma a un máximo de **1/6 de hoja A4** cuando hay pocas firmas, evitando que una fila única ocupe toda la página.
- [x] El cuadro puede descargarse también como **Word (.docx)** en una hoja A4, reutilizando el mismo cálculo de columnas/filas, proporciones y orden de personas del PDF.
- [x] En el DOCX, cada recuadro (borde + firma + DNI + aclaración) se exporta como **una sola imagen** por celda, evitando que Word separe firma y texto al editar.
- [x] Un único botón **Cuadro de firmas** ofrece elegir **PDF** o **Word** (destaques y transportes).
- [x] **Roster (2026-11-06):** la flecha negra de exportación (Excel / PDF) también ofrece cuadro de firmas con PDF, Word en blanco y Word + nota. Usa la nómina visible, sin ausentes ni vacantes; el encargado va primero.
- [x] **Word + nota:** una sola opción para subir un `.docx`; las firmas se insertan al final del contenido (antes del `sectPr` del documento), con 2 líneas en blanco y sin salto de página forzado. Si Word repagina solo porque no entra el cuadro, queda en la hoja siguiente.
- [x] Carga de firmas para Word/PDF: timeout 25 s, hasta 3 reintentos, descargas en paralelo, acepta `application/octet-stream` (Storage) y log en consola si una firma falla (`Cuadro de firmas: …`).
- [x] **Márgenes de hoja (2026-09-25):** PDF y Word standalone usan **12 mm** en los cuatro lados (rango de impresión 10–15 mm). La grilla se calcula sobre el área útil para no achicar nombres. **Word + nota** no suma margen extra de grilla: usa los márgenes del `.docx` host.
- [x] **Espacio encima de firmas (2026-09-25):** tres **Enters** (párrafos vacíos, 8 mm de alto cada uno) **encima** del bloque de firmas, en PDF y Word. No hay renglones dibujados (`drawLine`) ni tabla de 3 filas con borde inferior. **Word + nota** conserva las 2 líneas en blanco del merge (después del contenido host) y además incluye esos 3 Enters antes de la grilla.
- [x] **Menores no firman (2026-09-25, corrección 2026-09-25):** menor de firmas = instrumento **Menor** (`integrantes.id_instr` → `instrumentos.instrumento`, label exacto «Menor», case-insensitive). La persona **sigue en la hoja** (nombre + DNI) pero **sin recuadro ni imagen de firma**. Etiqueta gris «Menor» en el lugar de la firma. Quien tenga menos de 18 años pero **no** sea instrumento Menor **sí firma**. CNRT / lista de pasajeros (`transportExport.js`, columna MENOR) **sigue** usando `fecha_nac` edad &lt; 18; no comparte helper con el cuadro. Si falta el join, se resuelve el nombre por `id_instr` en `instrumentos` (respeta override de gira) y, si no hay ID, se rehidrata desde `integrantes`. Sin nombre no se asume menor. Familia sale de `instrumentos`; IDs de integrantes son numéricos.
- [x] Firmas **PNG** (p. ej. con transparencia) se conservan como PNG al rasterizar; el cuadro rehidrata `firma` desde `integrantes` antes de exportar.
- [x] **Word + nota:** al fusionar, solo se copian relaciones de imagen, se registran PNG/JPEG en `[Content_Types].xml` del host y la tabla usa ancho fijo en DXA (no `100%`).

## SQL

```sql
-- Ejecutar en el SQL Editor de Supabase
-- Añade la columna si no existe en la tabla de configuración
ALTER TABLE giras_viaticos_config 
ADD COLUMN IF NOT EXISTS lugar_comision_destaques_exportacion TEXT;
```


- [x] **Catálogo de zonas (2026-12-16):** la zona ya no es texto libre ni «Otro...». Vive en la tabla `zonas` (`nombre` único, sin distinguir mayúsculas; semilla Atlántica, Andina, Valle). `programas.zona` y `viaticos_recorridos_plantillas.zona` siguen siendo texto pero con FK a `zonas.nombre` (`ON UPDATE CASCADE`, sin borrado si está en uso). `ZonaSelect` (formulario de gira y editor de plantillas) es un selector con búsqueda y botón **+** que crea la zona en el momento (como `LocalitySelectWithCreate`); si el nombre ya existe con otra grafía, selecciona la existente. Se puede limpiar (queda NULL). Los chips de zona del modal salen del catálogo. Los modelos de logística (`logistica_reglas_modelos`) siguen con las tres zonas base (CHECK).
