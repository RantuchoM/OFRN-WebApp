# Spec: Generador Automático de Scores para Arcos

## Objetivo
Permitir que los editores generen automáticamente copias de las particellas de **SCORE de Cuerdas (General)** (ID: 50) en la carpeta de Arcos de la gira para facilitar la revisión comparativa de arcos por parte de los guías.

## Lógica de Negocio
1. **Filtro de Usuario:** Visible para `isEditor`, `isManagement`, o quien ya puede editar el repertorio del programa (`canEdit`: coordinador general o coordinador de un ensamble fuente).
2. **Nombres en Drive (arcos):** Nunca usar `obras.titulo` para carpetas/shortcuts. La EF resuelve el nombre desde `obras.link_drive` (nombre real de la carpeta en Drive) + `nombreSet` del set de arcos. Si no hay `link_drive`, la operación falla con mensaje claro.
3. **Origen de Datos (scores):**
   - Se recorren todas las obras (`obras`) del programa.
   - Para cada obra, se busca en `obras_particellas` aquella con `id_instrumento === "50"` (SCORE Cuerdas General).
4. **Formato de `url_archivo`:**
   - Puede ser:
     - Un string simple con una URL de Google Drive.
     - Un JSON con un array de versiones `[{ url, name }]`. En ese caso, se toma la primera entrada con `url` válida.
5. **Acción de Drive (Edge Function):**
   - Se llama a `manage-drive` con una acción `COPY_FILES_BATCH`.
   - Payload: `files: Array<{ fileId, destinationFolderId, newName? }>` asociado al `giraId` actual.
   - La función debe copiar el archivo original y renombrarlo (ej: `[ARCOS] Nombre_Obra.pdf`).
6. **Destino (scores):** Misma jerarquía que los shortcuts. Con **más de un** bloque, `COPY_FILES_BATCH` (Scores para Arcos) copia a:
   `Arcos {nomenclador}/{orden}. {nombreBloque}/`
   Con un solo bloque (o sin `repertoireBlockId`), destino = raíz `id_folder_arcos`. Al copiar a subcarpeta se borran copias homónimas legadas en la raíz.
7. **Subcarpetas por bloque de repertorio (shortcuts de arcos):**
   - Si el programa tiene **más de un** bloque en `programas_repertorios`, los shortcuts S2 se crean bajo:
     `Arcos {nomenclador}/{orden}. {nombreBloque}/`
   - Si hay un solo bloque (o no se envía `repertoireBlockId`), los shortcuts quedan en la raíz de arcos de la gira (comportamiento previo).
   - `sync_bowing_to_program` recibe `repertoireBlockId` opcional; al acomodar/generar se limpia también el shortcut legado en la raíz de arcos.

## UI/UX
- Menú desplegable **「Arcos」** en la pestaña Repertorio de la gira (`ProgramRepertoire.jsx`), visible para `isEditor`, `isManagement` o `canEdit` (coordinadores de ensamble del programa).
- En **móvil**, el menú se renderiza con **portal** a `document.body` (posición `fixed`, `z-[110]`) para no quedar recortado por `overflow` del contenedor; la barra de acciones hace `flex-wrap`.
- Opciones del menú:
  1. **Carpeta de arcos** — abre en nueva pestaña `programas.id_folder_arcos` (fallback `id_shortcut_arcos_drive`). Si no existe, toast indicando usar «Generar toda la gira».
  2. **Generar toda la gira** — flujo batch (detalle abajo).
  3. **Acomodar Arcos** — repara shortcuts de Drive para todos los sets ya seleccionados en el repertorio (un sync por fila, con su `repertoireBlockId`).
  4. **Scores para Arcos** — copia particellas SCORE cuerdas (id 50) a la carpeta de arcos con prefijo `[ARCOS]`.
- **Generar toda la gira** (batch):
     - Por cada fila de `repertorio_obras` con obra vinculada: si ya tiene `id_arco_seleccionado`, no cambia la selección.
     - Si la obra tiene sets en `obras_arcos` pero ninguno seleccionado → asigna el primero (por `id` ascendente).
     - Si la obra no tiene ningún set → modal pidiendo nombre canónico del set (default `Arcos {nomenclador}`); crea el set vía `sync_bowing_to_program` + insert en `obras_arcos` y lo asigna a todas las filas de esa obra en el programa.
     - Al terminar, ejecuta **Acomodar Arcos** (`sync_bowing_to_program` con `targetDriveId` + `repertoireBlockId` por cada set seleccionado) para reparar shortcuts en Drive (incl. subcarpetas por bloque).
     - Modal final opcional: «¿Deseás además dejar una copia de los Scores…?» → si confirma, ejecuta **Scores para Arcos** (`COPY_FILES_BATCH`).
- Feedback mediante `sonner` (toast) en todo el flujo batch y al copiar scores.

## SQL (Supabase Editor)
Verifica que la tabla `programas` tenga el campo necesario:

```sql
-- Asegurar que el campo para la carpeta de arcos existe
ALTER TABLE public.programas 
ADD COLUMN IF NOT EXISTS id_folder_arcos TEXT;

-- Comentario para documentación
COMMENT ON COLUMN public.programas.id_folder_arcos IS 'ID de Google Drive de la carpeta destinada a las particellas de arcos';
```

## Quitar obra del programa → limpiar arcos
Al sacar una obra del repertorio (o reemplazar/borrar el bloque) hay que borrar su carpeta/shortcut de arcos en la gira:

1. Acción EF `delete_work_shortcuts` (`programId`, `obraId`, opcional `repertoireBlockId`).
2. Destino canónico: `programas.id_folder_arcos` (`Arcos {nomenclador}`), **no** la carpeta `{nomenclador}` suelta (legado de `create_bowing_set`).
3. Con varios bloques: limpia la subcarpeta `{orden}. {nombreBloque}` si existe + la raíz (legado plano). Sin `repertoireBlockId`, barre también todas las subcarpetas de bloque.
4. Borra shortcuts, carpetas y scores `[ARCOS]` cuyo nombre contiene el de la carpeta Drive de la obra (`link_drive`).
5. Callers: `RepertoireManager.removeWork`, `removeDirectRepertorioAssignment` (AssignProgramModal), import REPLACE en `ProgramRepertoire`, `delete_repertoire_block` (borra la subcarpeta de arcos del bloque o limpia ítems si hay un solo bloque), Ciclo NMA / Concerto al desvincular.

## Estado de Implementación
- **Edge Function `manage-drive`**: acciones `COPY_FILES_BATCH`, `sync_bowing_to_program` y `delete_work_shortcuts` (limpia `Arcos {nomenclador}` / subcarpetas de bloque); `resolveTourArcosShortcutsParent` crea subcarpetas por bloque cuando hay >1 repertorio.
- **Frontend `ProgramRepertoire.jsx`**:
  - Menú **Arcos** con portal fijo en móvil/desktop y cuatro acciones: «Carpeta de arcos», «Generar toda la gira», «Acomodar Arcos», «Scores para Arcos» (`isEditor`, `isManagement` o `canEdit`).
  - `executeGenerateBowScores` / `executeRepairArcos` reutilizados por el flujo batch y el modal final de scores.
  - `handleSyncArco` / `syncBowingToProgram` pasan `repertoireBlockId`.
  - Lógica que filtra `obras_particellas` por `id_instrumento === "50"` y parsea `url_archivo` como string o JSON de versiones.
  - Scores: `executeGenerateBowScores` envía `repertoireBlockId` por archivo; `COPY_FILES_BATCH` anida con `resolveTourArcosShortcutsParent` cuando hay >1 bloque.
- **Permisos**:
  - Menú Arcos: visible para `isEditor`, `isManagement` o `canEdit` (coordinador general / coordinador de ensamble fuente del programa).
  - «Importar Repertorio» y «Sincronizar Drive»: visibles para `isEditor` o `canEdit` (misma base que la edición del repertorio).
- **Migración gira/programa 12 (Sinf 11/26, 2026-08-31):**
  - Bloques con arcos: Gala Lírica (14), King Crimson (12), Bob Marley (16). Alba Carmona sin obras.
  - Shortcuts: `sync_bowing_to_program` × 42 (0 fallos) → subcarpetas por bloque.
- **Alta masiva sets de arcos 2027 (2026-12-10):** Sinfónicos y Camerata Filarmónica 2027 (programas 201–213, 215, 216). Set `Arcos {nomenclador}` por obra y programa (46 sets), creado vía `sync_bowing_to_program` + fila en `obras_arcos` + `id_arco_seleccionado` en `repertorio_obras`. Omitidas: obras sin `link_drive` (Sinfonietta da camera, Imaginarios sonoros, Magnificat K.193, Suites/estreno de Falú) y programas sin repertorio (CF 03/27, CF 06/27) o sin nomenclador/carpeta Drive (programa 214). Scores `[ARCOS]` no generados.
  - Scores `[ARCOS]`: 31 PDFs movidos a las mismas subcarpetas (Gala 14, King Crimson 1, Bob Marley 16); raíz de arcos solo con las 3 carpetas de bloque.
