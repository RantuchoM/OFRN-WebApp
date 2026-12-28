# Avisos y Gestor General de Pendientes

## Objetivo

Unificar el panel de comentarios por entidad y el Gestor General de Pendientes: un tema = un mensaje raíz + respuestas. El gestor es la bandeja para buscar, filtrar, responder y resolver. El panel lateral sigue siendo el lugar para crear un tema nuevo en esa gira, evento, obra o habitación.

## Superficies

| Superficie | Archivo | Rol |
|------------|---------|-----|
| Gestor global / por gira | `src/components/comments/GlobalCommentsViewer.jsx` | Bandeja. Header, ruta `?tab=avisos`, menú de gira |
| Panel lateral | `src/components/comments/CommentsManager.jsx` | Conversación de una entidad; crear tema |
| Semáforo | `src/components/comments/CommentButton.jsx` | Badge por entidad |
| Contadores header | `src/App.jsx` | Hilos no leídos + menciones no leídas |
| Aviso en vivo | `src/components/ui/NotificationsListener.jsx` | Toast al ser mencionado |
| Helpers | `src/utils/commentThreads.js` | Hilos, menciones, lecturas, navegación |
| UI compartida | `src/components/comments/commentUi.jsx` | Avatar, menciones, composer, hilo |

## Modelo

- Tabla `sistema_comentarios`. Tipos: `GIRA`, `EVENTO`, `OBRA`, `HABITACION`. `PROGRAMA` se trata como `GIRA`.
- Un **hilo** es un mensaje raíz (`parent_id` nulo o padre ausente) más todo el árbol de respuestas.
- Lectura: `comentarios_lecturas` por `(user_id, entidad_tipo, entidad_id)`. Un hilo está no leído si algún mensaje ajeno es posterior a `last_read_at`. `PROGRAMA` y `GIRA` son la misma entidad: si hay dos marcas, vale la más reciente.
- Resolver / archivar recorre el árbol completo.
- `resuelto_por` + `fecha_resolucion` al resolver.
- Menciones: `etiquetados` jsonb de ids numéricos. El composer inserta `@Nombre Apellido`. También se detecta `@nombre` o `@apellido` si el match es único (tildes ignoradas).

## Gestor

- Portal a `document.body`, `z-[100]`. En `?tab=avisos` se muestra como página (sin overlay).
- Búsqueda multi-token (`matchesMultiTokenSearch`) sobre gira, contexto, autor y texto.
- Filtros: no leídos, menciones, tipo, gira, míos.
- Orden: mención no leída, no leído, más reciente.
- Acciones: marcar todo leído; responder en la tarjeta; resolver el tema; abrir conversación en el panel; ir al contexto (agenda / repertorio / rooming).
- Historial de resueltos y archivados.
- Deep link: `?tab=avisos&hilo=GIRA_208` (entidad) o `?tab=avisos&hilo=123` (id del mensaje raíz).

## Completado

- [x] Spec inicial
- [x] Helpers y UI compartida
- [x] Gestor: hilos por tema, búsqueda, filtros, menciones, reply, portal
- [x] Panel alineado (árbol completo, menciones, portal)
- [x] Navegación gira / global, contadores por hilo, toast de mención
- [x] Deep link `hilo`, historial en el gestor
- [x] Columna `resuelto_por` e índices de pendientes
- [x] El historial no pisa los contadores de hilos no leídos
- [x] Archivar un mensaje recorre también sus respuestas
- [x] Marcar leído no se pisa con lecturas legado `PROGRAMA`
