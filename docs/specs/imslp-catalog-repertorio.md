# Catálogo IMSLP en Repertorio

## Objetivo

Explorar en Archivo (Repertorio) el slice IMSLP de obras orquestales con partes disponibles, filtrar por título / compositor / nacionalidad / lista / orgánico, ver si ya están en OFRN, y **Solicitar** creando una obra en estado `Solicitud` (mail `nueva_obra` al Archivo).

## Estado

- [x] Tabla `imslp_catalog` + RLS (migración `20261205022920_imslp_catalog.sql`)
- [x] UI Repertorio: botón **IMSLP** → `ImslpCatalogView`
- [x] Service: `fetchImslpCatalog` + `solicitarImslpCatalogRow` (fecha_esperada null, tags sugeridos, mail archivista)
- [x] Script sync pasada A (`scripts/sync-imslp-orchestra-catalog.mjs`) — pendiente de ejecución completa
- [ ] Pasada A: poblar catálogo (~5k) + mails de progreso
- [ ] Pasada B: enrich (orgánico OFRN, duración, copyright fino, título programa)
- [ ] Pasada C: ranking ediciones 1–3

## Reglas de producto (pasada A UI)

| Tema | Decisión |
|------|----------|
| Roles Solicitar | `isEditor` \|\| `isArchivista` |
| Fecha esperada | siempre `null` al crear desde IMSLP |
| Mail | `mails_produccion` / `nueva_obra` → `ofrn.archivo@gmail.com` |
| Ya en OFRN | badge con `id_obra_ofrn` |
| Solicitada | badge + botón deshabilitado vía `id_obra_solicitada` |
| NON-PD US | se muestran; decisión de derechos fuera del filtro |
| Orgánico vacío | filtro de instrumentación no oculta filas sin enrich (misma heurística que Archivo) |

## Archivos

- `src/views/Repertoire/ImslpCatalogView.jsx`
- `src/services/imslpCatalogService.js`
- `src/views/Repertoire/RepertoireView.jsx` (entrada)
- `src/utils/imslpInstrDetail.js` + `scripts/lib/imslpInstrDetail.mjs`
- `scripts/sync-imslp-orchestra-catalog.mjs`
- `supabase/migrations/20261205022920_imslp_catalog.sql`
