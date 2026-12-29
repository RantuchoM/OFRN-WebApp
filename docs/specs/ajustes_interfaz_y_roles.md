# Especificación: Ajustes de Interfaz y Alternancia de Roles

## 1. Barra de Navegación (Command Bar)
- **Tamaño**: Reducir el padding y max-width en `App.jsx`.
- **Visibilidad**: Aplicar clases `hidden md:block` / `hidden md:flex` al contenedor de la barra vinculada a Ctrl+K para que no ocupe espacio en móviles.

## 2. Alternancia de Roles de Sistema
- **Funcionalidad**: Permitir que usuarios con roles elevados (admin, editor, difusion) conmuten su vista activa a `musico` para previsualizar su agenda personal.
- **Persistencia**: Se usará `localStorage` con la llave `pref_rol_{userId}`.
- **Botón "Predeterminado"**: En el menú de selección, una opción permitirá marcar el rol actual como el de inicio.
- **Integridad**: Al cargar la app, el sistema verificará si el rol guardado sigue siendo válido según los permisos reales del usuario en la base de datos. Si un editor pierde sus permisos, el sistema ignorará el valor de caché y volverá al rol base.

## 3. Selector "Ver como..." en Móvil
- **Ajuste**: En `UnifiedAgenda.jsx`, remover la clase `hidden` o restricciones de ancho que limiten la visibilidad del selector de músicos en pantallas pequeñas, asegurando que los admins puedan simular otros usuarios desde el celular.

## 4. Banner de cumpleaños
- **Estado**: Completado (2026-06-15). Ampliado (2026-06-16).
- **Comportamiento**: Banner flotante fijo arriba al centro cuando hay integrantes **Estables** vigentes (`fecha_baja` nula o futura, sin `es_simulacion`) cuya `fecha_nac` coincide con el día actual.
- **Texto**: `🎂 Hoy cumple años {Nombre A.} 🥳` (singular) o `🎂 Hoy cumplen años {lista} 🥳` (plural; nombre + inicial de apellido, unidos con comas y «y»).
- **Cierre**: botón ✕ con fondo, borde y mayor área clickeable; guarda en `localStorage` (`ofrn:birthday-banner-dismissed`) la fecha del día; no vuelve a mostrarse en ese dispositivo hasta el día siguiente.
- **Sidebar**: se agrega un botón de torta junto a modo oscuro y escala de interfaz. Abre un modal en portal (`document.body`, `z-[100]`) con cumpleaños de hoy y próximos 30 días. El badge numérico solo aparece cuando hay cumpleaños **hoy**; si no hay ninguno ese día, el botón queda sin número.
- **Listado ampliado**: el modal reutiliza los filtros del banner (Estables vigentes, sin simulación) y ordena por días restantes; separa "Hoy" y el rango futuro visible.
- **Carga incremental**: el modal incluye el botón **"Ver un mes más"**. Cada click suma 30 días al rango visible y vuelve a consultar con esa ventana ampliada.
- **Implementación**: `BirthdayBanner.jsx`, `BirthdaySidebarControl.jsx`, `BirthdayUpcomingModal.jsx`, `useBirthdaysToday.js`, `useUpcomingBirthdays.js`, `birthdayUtils.js`; montado en `ProtectedApp` (`App.jsx`).

## 5. Filtros por defecto en "Ver como..." (Agenda)
- **Estado**: Completado (2026-06-11)
- **Comportamiento**: Al elegir un integrante en el selector local de `UnifiedAgenda`, los filtros se reinician según los permisos de esa persona (no según los del editor ni el `localStorage` del integrante simulado).
- **Músico / personal**: `Solo mi transporte` y `Solo mis comidas` activos (también dentro de una gira en modo simulación); sin categoría Logística (id 3).
- **Solo mi transporte siempre tildado (2026-09-28):** si `defaultPersonalFilter` es verdadero (músico, técnico, enlace personal, «Ver como» de ese perfil), el checkbox arranca marcado en la agenda general **y** dentro de una gira. Un destilde guardado en `localStorage` no lo apaga al reabrir. En la sesión se puede destildar. Editor / gestión siguen con el default apagado (o lo que tengan guardado). `Solo mis comidas` dentro de una gira no cambia: solo simulación y enlace personal.
- **Editor / gestión / técnico**: filtros globales (en gira: todas las categorías permitidas; sin filtros personales).
- **Salir de "Ver como"**: restaura los filtros guardados del usuario logueado.
- **Implementación**: `deriveAgendaPermissions` en `src/utils/agendaPermissions.js`; `useAgendaFilters` recibe `isViewAsMode` y permisos efectivos desde `UnifiedAgenda`.

## 6. Consulta General: sin eventos Téc / ocultos en Agenda
- **Estado**: Completado.
- **Comportamiento**: Con rol efectivo `consulta_general`, la Agenda oculta eventos `tecnica: true` y paradas con `visible_agenda === false` de buses ajenos (las del vehículo asignado sí se ven). Sin UI de "Filtro Técnica" ni toggle de marca Téc.
- **Permisos**: `canSeeTechEvents` / `canSeeHiddenAgendaEvents` en `deriveAgendaPermissions` (excluyen `consulta_general`; siguen incluyendo admin/editor/curador/coord_general/produccion_general/director y, para Téc, `tecnico`).
- **Backline / Rider (view-only, 2026-09-11)**: `consulta_general` es `isManagement` → ve íconos **Ver Backline** / **Ver Rider** en `UnifiedAgenda` cuando el evento aplica (misma regla que resto de gestión). En FIMBA, `rol_fimba=consulta` usa `canSeeRider` para los ítems RO del kebab Agenda. Spec detallada: `docs/specs/fimba-plataforma.md` § Agenda · Consulta Backline / Rider.
- **Implementación**: `agendaPermissions.js`, `useAgendaFilters.js`, `UnifiedAgenda.jsx`, `FimbaAgendaPage.jsx` (`canSeeRider`).

## 7. Búsqueda por detalle y locación (Agenda)
- **Estado**: Completado (2026-08-10). Actualizado: input con debounce (UX).
- **UI**: Input con ícono de lupa a la izquierda del botón Filtros en `UnifiedAgenda.jsx` (placeholder «Buscar…», botón limpiar con ✕). Componente `AgendaSearchField`: valor local inmediato; el padre recibe la query con debounce (~250 ms) y `startTransition`. Con texto activo: borde indigo resaltado + ring sutil; fondo blanco (sin lavado violeta).
- **Móvil (< md, 2026-10-03)**: la búsqueda es solo `IconSearch` (botón redondo). Al tocarlo se abre el campo en la misma fila (`flex-1`, mínimo ~7.5rem). Vacío + blur o limpiar vuelve a la lupa. Desde `md` el campo queda siempre visible (`md:w-[10.5rem]`).
- **Alcance del match**: nombre de `tipos_evento`, descripción/detalle del evento (HTML aplanado), detalle de transporte vinculado, y campos de locación (`nombre`, `dirección`, `localidad`). Insensible a tildes/mayúsculas; **palabras sueltas en cualquier orden** (`matchesMultiTokenSearch`).
- **Comportamiento**: filtra la lista ya acotada por fecha/categoría/etc.; con búsqueda activa se ocultan separadores de programa. Las coincidencias se resaltan con `<mark>` amarillo **por token** en tipo (badge y fallback sin descripción), detalle y locación. El texto del input no espera al re-render de la lista.
- **Helpers**: `eventMatchesAgendaSearch`, `highlightHtmlSearch`, `getAccentInsensitiveHighlightRanges` (delega en `getSearchHighlightRanges`) en `agendaHelpers.js`. Spec global: `docs/specs/busqueda-texto.md`.
- **Perf**: No atar el input controlled al estado de filtro del árbol grande (`UnifiedAgenda`); si no, cada tecla re-filtra y re-renderiza toda la agenda y la letra tarda en verse.

## 8. Agenda: expandir pasado (editores)
- **Estado**: Completado (2026-08-10). Actualizado: precarga + “1 mes antes”.
- **UI**: Fuera del menú Filtros. En el sticky del **primer mes**, solo si `isEditor`: botones **1 semana antes** y **1 mes antes**.
- **Comportamiento**: Retrocede `filterDateFrom` 7 días o 1 mes (repetible). En agenda general, el fetch inicial ya trae ~1 mes de pasado (`AGENDA_PRELOAD_PAST_MONTHS`); la vista sigue filtrando “desde hoy”. Dentro de esa ventana, expandir **solo re-filtra en cliente**. **Re-fetch** si el rango pide fechas anteriores a `getAgendaPreloadFromDateLocal()` (p. ej. el primer “1 mes antes” desde hoy, o semanas que salgan de la ventana). En gira se acota al primer evento. Ancla de scroll al expandir.
- **Implementación**: `dates.js` (`getAgendaPreloadFromDateLocal`, `getAgendaQueryFromDateLocal`), `useAgendaData.js`, `UnifiedAgenda.jsx` (`handleOneWeekBefore` / `handleOneMonthBefore` + header primer mes).

## 8b. Agenda general: ver próximo año (nov–dic)
- **Estado**: Completado (2026-12-04).
- **UI**: En `UnifiedAgenda` **sin** `giraId` (Agenda general), desde noviembre: botón **«Ver próximo año»** debajo del último mes/evento del año en curso (si ya no queda ninguno del año, al inicio del listado / lista vacía).
- **Comportamiento**: pone `filterDateTo` en el **31/12 del año siguiente** (la query usa `getAgendaQueryToDateLocal` = max(Hasta, hoy+monthsLimit)). Se oculta cuando el techo efectivo ya llega a ese tope. Misma idea que el listado de Giras (`shouldSuggestExtendToNextYear` / `endOfNextYearLocal`).
- **Implementación**: `UnifiedAgenda.jsx`; helpers en `giraDateRange.js` + `dates.js`.

## 9. Agenda OFRN: toggle «con FIMBA»
- **Estado**: Completado (2026-08-27). Actualizado (2026-10-03): el chip no está siempre visible.
- **UI**: Chip sticky arriba (junto a Importar / Buscar), label **con FIMBA**, solo para staff (`filterIsEditor` / `filterIsManagement` / `filterIsTechnician`, incl. «Ver como…» según permisos efectivos). Músicos **no** ven el toggle.
- **Cuándo se muestra**: solo si el payload ya cargado (`items` de `useAgendaData`) tiene al menos un evento que el toggle revelaría u ocultaría (`isFimbaOnlyAgendaEvent`). Si no hay ninguno en esa ventana, el control no se renderiza. Con el toggle ON y eventos en el payload, el chip sigue visible para poder apagarlo. No hay query extra ni `getSession` por fila: el fetch de agenda ya trae `audiencia_ofrn`, `eventos_grupos` e `id_gira_transporte`.
- **Default OFF**: oculta eventos **solo-FIMBA** (`audiencia_ofrn === 'none'`, sin `eventos_grupos`, sin `id_gira_transporte`). ON: los incluye junto a la agenda OFRN normal.
- **Músicos**: eventos solo-FIMBA **siempre ocultos**. Si el evento también convoca OFRN (Tutti / grupos / general) o es parada de flota OFRN, aplica las reglas normales de convocatoria/grupo — no es “solo FIMBA”.
- **Helper**: `isFimbaOnlyAgendaEvent` en `agendaHelpers.js`; select + caché agenda `audiencia_ofrn` (`useAgendaData` v11).
- **Sin persistencia** localStorage (estado de componente).

## 10. Agenda: conciertos de programa en Borrador
- **Estado**: Completado (2026-08-30). Actualizado (2026-09-22): músicos ven borradores de cámara/jazz y nunca Sinfónico, Comisión ni Camerata.
- **Músicos de fila** (no editor, no gestión, no técnico, no coordinador de ensamble; también «Ver como» un músico): en Filtros aparece **Mostrar borradores**, **activo por defecto**. Con eso se ven los eventos de programas `Borrador` de Ensamble y Jazz Band. Programas `Borrador` de tipo **Sinfónico**, **Comisión** y **Camerata Filarmónica** no se muestran, aunque el toggle esté activo. Pausada sigue oculta. La elección del toggle se recuerda (`musicianDraftsChoice`).
- **Editores y gestión**: sin cambio. Con el filtro de giras activas (sin «Mostrar borradores»), los **conciertos** (`id_tipo_evento = 1`) de un programa en estado `Borrador` se muestran por defecto, con tag **Borrador**. Ensayos, comidas, logística y demás tipos del mismo programa borrador siguen ocultos hasta activar el toggle en la agenda general.
- **Agenda de una gira concreta (`giraId`) en `Borrador`**: se muestran todos los eventos de esa gira (comidas, check-in/out, ensayos, logística) sin depender de «Mostrar borradores». El toggle solo aplica a la agenda general. `Cancelada` y los programas Borrador excluidos para músicos (Sinfónico, Comisión, Camerata) siguen ocultos. Corrige que giras Borrador con varios tramos (ej. `Jazz 01/27`) mostraran solo conciertos. ✅
- **Giras listado**: el músico entra con estado **Vigente + Borrador**. Esos borradores excluyen los tres tipos de arriba. Editor/admin ven todos los programas del año (chip **Cancelada** disponible pero destildado por defecto; coordinadores/músicos no ven canceladas). El resumen anual del músico no cuenta borradores de esos tipos ni Cancelada.
- **Cancelada (soft)**: no hard-delete desde la UI. Eventos ocultos en Agenda/ICS/calendarios. Ver `docs/spec-gira-deletion-ux.md`. Sin `notificacion_inicial_enviada`, traslado y cancelación no notifican por defecto.
- **Ayuda Borrador en listado** (2026-11-13): junto al tag **Borrador**, editores/admins/curadores y **coordinadores de ensamble** (solo en programas que ya pueden editar via `canEditGira`) ven un círculo `?`. Al tocarlo, un modal (portal `z-[100]`) explica que el programa aún no aparece en la agenda ni para difusión, y ofrece **Pasar a Vigente** o **Cancelar**. El músico de fila no ve el `?` ni el CTA (sigue el tag plano). Componente: `ProgramBorradorHelpBadge.jsx` en tarjeta y tabla.
- **Difusión · solista** (2026-11-23): en Material de Prensa → Sección Artistas, debajo del nombre del solista confirmado se muestra el instrumento efectivo de la gira (`giras_integrantes.id_instr` vía roster / `applyEffectiveGiraInstrument`); si no hay override, el de su ficha.
- **Difusión / listado Giras · nacionalidad** (2026-12-05): en Material de Prensa → Sección Artistas, y en el listado de giras (tarjetas + tabla), directores y solistas confirmados muestran la `nacionalidad` de ficha **solo si no son planta estable** (`condicion !== Estable`). Helper: `giraGuestArtistNationality` / `withGiraGuestNationality` en `integranteDisplayName.js`. El listado de músicos instrumentistas de Difusión no cambia. En **vista tabla**, los nombres van completos (`Apellido, Nombre`), uno por línea, con columna más ancha y sin truncar.
- **Excepciones previas**: paradas del vehículo asignado siguen visibles con **Transporte tildado** aunque el programa no esté vigente, salvo que el programa sea un borrador excluido para el músico. Si Filtros → Categorías destilda **Transporte**, esas paradas **no** se muestran.
- **Implementación**: `giraUtils.js` (`isMusicianExcludedDraftProgram`), `GirasView.jsx`, `GiraCard.jsx`, `GirasTableList.jsx`, `ProgramBorradorHelpBadge.jsx`, `useAgendaFilters.js`, `UnifiedAgenda.jsx`.

## 11. Agenda móvil: sin overflow horizontal
- **Estado**: Completado (2026-09-08).
- **Problema:** En teléfonos, la Agenda de gira (y la Agenda general) se podía desplazar de costado: gutter vacío a la derecha, texto de locación truncado y restos de la toolbar (p. ej. puntos del overflow) alineados al borde. No era un recorte visual de un widget: el scrollport entero era más ancho que el viewport.
- **Causa:** La barra sticky de `UnifiedAgenda` (Importar + chip «con FIMBA» + Buscar de ancho fijo `shrink-0` + Filtros + PDF / «Ver como…») era una fila `flex` sin wrap. En staff eso supera ~390px y ensancha el contenido. El shell de gira (`GirasView` scroll container) tenía `overflow-x-auto`, así que toda la página se podía panear. El FAB de feedback (`position: fixed`) seguía anclado al borde real de la pantalla.
- **Fix (móvil; desktop ≥ md casi igual):**
  - Toolbar (2026-10-03): una sola fila `flex-nowrap` (estado, «con FIMBA» si hay solo-FIMBA en el payload, lupa, filtros, «Ver como» en ícono `IconUser` bajo `md`, imprimir). La búsqueda móvil es solo lupa hasta que se abre. Si la fila no entra (p. ej. gira con Grupos), el scroll es interno de la barra (`overflow-x-auto`), no de la página. Desde `md`, «Ver como» vuelve al campo de ~160px y la búsqueda queda como input.
  - Toolbar histórica: `flex-wrap` + `min-w-0`; búsqueda `flex-1 min-w-[6.5rem]` (en `sm+` vuelve al ancho fijo). Reemplazada en móvil por la fila única de arriba.
  - En gira, el título duplicado («Vista Compacta») se oculta en `< md` (el header de `GirasView` ya muestra el programa).
  - Contención: `UnifiedAgenda` y el listado `overflow-x-hidden` / `min-w-0`; en `GirasView`, `overflow-x-hidden` solo en `AGENDA` y `FULL_AGENDA` (Logística y otras vistas siguen con `overflow-x-auto` para tablas).
  - Tarjetas móviles: `min-w-0 max-w-full overflow-x-hidden`; columna de tipo sin `min-w-[7rem]`; locación con `min-w-0` + truncate; riel de iconos `shrink-0` en columna (no ensancha la página).
  - Header de gira / filtro Grupos / chrome de `App.jsx`: `min-w-0` y `overflow-x-hidden` de red de seguridad.
- **Rutas afectadas:** Agenda de gira (`view=AGENDA`) y Agenda general (`FULL_AGENDA`); ambas usan `UnifiedAgenda`.
- **Implementación:** `UnifiedAgenda.jsx`, `GirasView.jsx`, `GiraGruposFilterControl.jsx`, `ConnectionBadge.jsx`, `App.jsx`.

## 12. Agenda: categoría Transporte = visibilidad de paradas
- **Estado:** Completado (2026-09-22).
- **Problema:** En Filtros → Categorías, destildar **Transporte** dejaba filas de parada/traslado (charter, camioneta, chips TRASLADO) en vista compacta y las demás, porque `isAssignedVehicleAgendaStop` salteaba el filtro de categoría.
- **Comportamiento:** el checkbox de categoría es el interruptor. Sin Transporte, no se listan eventos de transporte. Con Transporte tildado, la excepción de vehículo asignado sigue aplicando a **convocatoria** (tag Crimson/Vergara no oculta la subida).
- **Helper:** `eventPassesAgendaCategoryFilter` / `isAgendaTransportCategoryEvent` en `agendaHelpers.js`. Compacta y vista expandida de `UnifiedAgenda` (Agenda de gira y Agenda general) usan el mismo `filteredItems`.
- **Solo mi transporte (2026-09-28):** `eventPassesOnlyMyTransportFilter` oculta traslados ajenos de la categoría Transporte, no solo paradas 11/12/35 con vehículo. «Traslado Solista» (tipo 28, sin `id_gira_transporte`) deja de aparecer — caso Campos Neto / Lars Hoefs / Charbonnier en La Fuerza del Legado. El bus asignado y el INTERNO (tipo 35) siguen. Detalle en `refactor-transporte-enum.md`.
- **Implementación:** `agendaHelpers.js`, `UnifiedAgenda.jsx`. Specs: `refactor-transporte-enum.md`, `giras-grupos-convocatoria.md`.

## 13. Agenda: multi-select editor + trash + historial icon-only
- **Estado:** Completado (2026-09-22).
- **Quién:** mismo criterio de mutación que el lápiz (`isGlobalEditor` / `canUserEditEvent`). Músicos y viewers: sin check ni trash de fila.
- **Check:** tilde pequeña **debajo de la hora** (vista compacta y grilla), **centrada horizontalmente bajo el texto** de la hora (`inline-flex` del ancho de `20:00`, no de toda la columna).
- **Trash de fila:** `IconTrash` rojo a la derecha (como vacante de roster); abre el confirm de papelera existente.
- **Barra (≥1):** Eliminar (papelera + confirm), Ocultar (ojo/TÉC existente: `visible_agenda` en transporte, `tecnica` en el resto), Etiqueta de grupo (misma gira + `giras_grupos`). Esc limpia. No rompe Filtros → Categorías.
- **Historial:** botón solo ícono (`IconHistory`); `title` / `aria-label` «Ver historial». Sin la palabra «Historial» en `ConcertHistoryControls`, UnifiedAgenda ni EventForm. **Sin** línea «Creado el …» en la tarjeta de agenda (el alta y los diffs van en `EventHistoryModal`).
- **Implementación:** `UnifiedAgenda.jsx`, `EventGruposAssignModal.jsx`, `ConcertHistoryControls.jsx`, `EventForm.jsx`. Specs: `giras-grupos-convocatoria.md`, `011-event-change-logs.md`.

## 13b. Agenda de gira: contador de servicios
- **Estado:** Completado (2026-12-16).
- **Quién:** `admin` y `editor` (`canSeeGiraAgendaServicios`). No lo ven curador, gestión, técnico ni músico. En «Ver como» sigue el rol de la persona simulada.
- **Dónde:** barra de `UnifiedAgenda` solo con `giraId` (agenda dentro de una gira). El chip es una suma con `+` entre términos: `n ens + m ens 0,5 + x conc + y did 0,5 = total`. `n` y `m` son cantidades de ensayos (2 h o más, y más de 30 min y menos de 2 h). `y` es la cantidad de didácticos; cada uno vale ½ en el total. Un rubro en 0 no se muestra (si no hay nada, queda `= 0`). Colores: Ensayo `#4090f2`, Ensayo Ensamble `#1b7c0e`, Concierto `#dc2626`, didáctico `#d97706` (no tiene tipo propio). El total va en pastilla oscura. El mismo formato se repite en cada fila del panel de grupos.
- **Con grupos** (`giras_grupos` de esa gira): el chip es **Tutti** (eventos de servicio sin `eventos_grupos`). La lupa abre un panel portal `z-[110]` con Tutti y una fila por grupo (`nombre` + color). Un evento etiquetado en varios grupos suma en cada uno. Sin grupos, el chip sigue siendo el total del programa y no hay lupa.
- **Qué suma:** `summarizeAgendaServicios` / `summarizeAgendaServiciosPorGrupo` = `classifyServicioEvent` sobre los eventos cargados de esa gira (carga del programa, sin convocatoria personal). Ensayo ≥2 h = 1; más de 30 min y menos de 2 h = ½; concierto = 1; didáctico = ½ y va en su propio término. No cuentan técnicos, eliminados, comidas, viajes ni bloques de 30 min o menos. El filtro de la vista no cambia el número.
- **Implementación:** `serviciosCantidad.js`, `agendaPermissions.js`, `UnifiedAgenda.jsx`.

## 14. Agenda general: ventana futura y «Cargar más meses»
- **Estado:** Completado (2026-09-23). **No estaba en `origin/main`** (solo WIP local): production seguía cortando ~26/10.
- **Por qué 26/10:** PostgREST devuelve máx. 1000 filas (`order fecha asc`). La query general arranca ~1 mes atrás (hoy 23/09 → ~23/08). Esas 1000 filas llenan hasta ~26/10. El filtro visual 20/10→25/11 **no cambiaba el fetch** en production: `UnifiedAgenda` no re-consultaba al cambiar Hasta (deps sin `filterDateTo` / `fetchAgenda`) y, sin `.range` paginado, un refetch igual devolvía las mismas 1000 filas desde agosto. La caché `v11` (array, sin ventana) re-pintaba esa lista corta.
- **Comportamiento:**
  - Query general: `fecha` en `yyyy-MM-dd` desde `getAgendaQueryFromDateLocal` hasta `getAgendaQueryToDateLocal` = **max(Hasta del filtro, hoy + monthsLimit)**. Default `monthsLimit = 3`.
  - Se pagina con `.range` de a 1000 hasta agotar la ventana (tope 30 páginas).
  - Cambiar **Desde o Hasta**, o pulsar **Cargar más meses**, re-consulta esa ventana. El botón suma 3 meses a `monthsLimit` y, si Hasta está seteado, también lo extiende 3 meses (mismo patrón que Difusión).
  - Caché: una sola clave `agenda_cache_*_v11`. El snapshot es `{ from, to, items }` (meta de ventana, sin keys extra). Arrays v11 legacy de agenda general se ignoran (truncados). Si el rango pedido es más amplio que `from`/`to` guardados, se salta la caché y se pisa el mismo key.
  - Roster: no se embebe `giras_integrantes` completo en cada evento (cuota / payload). Se pide la fila del usuario por gira y se adjunta.
- **Implementación:** `dates.js`, `useAgendaData.js`, `UnifiedAgenda.jsx`.

## 15. Sidebar: luna visible en modo oscuro
- **Estado**: Completado (2026-10-12).
- **Causa**: El modo oscuro es el filtro `invert` de `html.dark` (`index.css`). En el botón del sidebar, `text-indigo-400` no es un índigo sólido: en `tailwind.config.js` la escala `indigo` es opacidad de `--theme-primary` (400 = 40%). Ese trazo se funde con `bg-slate-800`, que el filtro vuelve un chip claro.
- **Fix**: icono `text-white` con el chip `bg-slate-800`. Tras el invert, la luna queda oscura y legible. El sol en modo claro sigue en `text-orange-500`.
- **Implementación**: botón «Cambiar Modo» en `App.jsx`. `ThemeController` no cambia.

## 16. Super-admin por mail
- **Marca:** la cuenta cuyo mail es `ofrn.archivo@gmail.com` (`integrantes.mail`). No hay un `rol_sistema` aparte: tiene el rol `admin` que ya existe.
- **Permisos:** un admin, en Gestión de usuarios, no puede bajarle los roles. El control queda en candado (`UsersManager`, `isProtectedIntegrante`). El trigger `integrantes_protect_owner_accounts` rechaza cambiar `rol_sistema` o el mail y rechaza borrar esa fila. Misma lista en `src/utils/protectedIntegrantes.js` y `integrantes_is_protected_email`.
- **Boletas:** con «Ver como…», es la única sesión real que ve la boleta de la persona impersonada. Un admin común no la carga. Detalle en `concerto-competicion-votacion.md`.

## 17. Listado Giras · vista tabla: accesos personales en ⋮
- **Estado**: Completado (2026-12-01).
- **Quién:** solo no editores (`!isEditor` en la fila = no puede editar ese programa; con rol efectivo músico/personal). Difusión-only sigue viendo solo Difusión.
- **Qué:** dentro del menú ⋮, bloque **Mis accesos**: Agenda, Mis Partes, Drive, Mis Comidas, Mi Alojamiento (equivalente a los iconos rápidos de la tarjeta). No se agregan botones sueltos en la fila para no ensanchar la columna sticky.
- **Mi Alojamiento:** modal compartido `MyRoomingModal` (también tarjeta); incluye dirección del hotel.
- **Implementación:** `GiraActionMenu.jsx`, `GirasTableList.jsx`, `MyRoomingModal.jsx`, `GiraCard.jsx`, `giraService.getMyRoomingStatus`.
