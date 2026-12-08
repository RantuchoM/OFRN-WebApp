import { supabase } from "./supabase";
import {
  GESTION_CONTRATACIONES_GIRA_MIN_DATE,
  suggestBrutoFromNeto,
} from "../constants/gestionContrataciones";

async function throwIfError(result, label) {
  if (result.error) {
    console.error(label, result.error);
    throw result.error;
  }
  return result.data;
}

/* ---------- Fondos ---------- */

export async function listGestionFondos() {
  return throwIfError(
    await supabase
      .from("gestion_fondos")
      .select("*")
      .order("id", { ascending: true }),
    "listGestionFondos",
  );
}

export async function listFondoAsignaciones(idFondo) {
  let q = supabase
    .from("gestion_fondo_asignaciones")
    .select("*")
    .order("fecha_asignacion", { ascending: false });
  if (idFondo) q = q.eq("id_fondo", idFondo);
  return throwIfError(await q, "listFondoAsignaciones");
}

export async function createFondoAsignacion(row) {
  return throwIfError(
    await supabase
      .from("gestion_fondo_asignaciones")
      .insert([row])
      .select()
      .single(),
    "createFondoAsignacion",
  );
}

export async function updateFondoAsignacion(id, patch) {
  return throwIfError(
    await supabase
      .from("gestion_fondo_asignaciones")
      .update(patch)
      .eq("id", id)
      .select()
      .single(),
    "updateFondoAsignacion",
  );
}

export async function deleteFondoAsignacion(id) {
  return throwIfError(
    await supabase.from("gestion_fondo_asignaciones").delete().eq("id", id),
    "deleteFondoAsignacion",
  );
}

/** Saldo de un fondo de caja (orquesta). No aplica a modalidades factura/690. */
export async function saldoFondoOrquesta(idFondo) {
  const asignaciones = await listFondoAsignaciones(idFondo);
  const ingresos = (asignaciones || []).reduce(
    (s, a) => s + (Number(a.monto) || 0),
    0,
  );
  const { data: pagos } = await supabase
    .from("gestion_pagos")
    .select("monto")
    .eq("id_fondo", idFondo);
  const { data: contr } = await supabase
    .from("gestion_contrataciones")
    .select("cachet_ars")
    .eq("id_fondo", idFondo);
  const egresos =
    (pagos || []).reduce((s, p) => s + (Number(p.monto) || 0), 0) +
    (contr || []).reduce((s, c) => s + (Number(c.cachet_ars) || 0), 0);
  return ingresos - egresos;
}

/* ---------- Cuentas / movimientos reemplazo ---------- */

export async function listCuentasReemplazo() {
  return throwIfError(
    await supabase
      .from("gestion_cuentas_reemplazo")
      .select("*")
      .order("id", { ascending: true }),
    "listCuentasReemplazo",
  );
}

export async function createCuentaReemplazo(row) {
  return throwIfError(
    await supabase
      .from("gestion_cuentas_reemplazo")
      .insert([row])
      .select()
      .single(),
    "createCuentaReemplazo",
  );
}

export async function listMovimientosReemplazo({ idCuenta } = {}) {
  let q = supabase
    .from("gestion_movimientos_reemplazo")
    .select(
      "*, gestion_cuentas_reemplazo(id, nombre), giras_integrantes(id, id_gira, id_integrante)",
    )
    .order("created_at", { ascending: false });
  if (idCuenta) q = q.eq("id_cuenta", idCuenta);
  return throwIfError(await q, "listMovimientosReemplazo");
}

export async function createMovimientoReemplazo(row) {
  return throwIfError(
    await supabase
      .from("gestion_movimientos_reemplazo")
      .insert([row])
      .select()
      .single(),
    "createMovimientoReemplazo",
  );
}

export async function updateMovimientoReemplazo(id, patch) {
  return throwIfError(
    await supabase
      .from("gestion_movimientos_reemplazo")
      .update(patch)
      .eq("id", id)
      .select()
      .single(),
    "updateMovimientoReemplazo",
  );
}

export async function deleteMovimientoReemplazo(id) {
  return throwIfError(
    await supabase.from("gestion_movimientos_reemplazo").delete().eq("id", id),
    "deleteMovimientoReemplazo",
  );
}

/**
 * Saldo por cuenta:
 * + movimientos efectuados
 * + misceláneos de expediente asignados a la cuenta
 * − pagos/gastos con id_cuenta_reemplazo
 * (negativo = a reponer).
 */
export async function saldosCuentasReemplazo() {
  const cuentas = await listCuentasReemplazo();
  const [movs, pagosCuenta, miscExps] = await Promise.all([
    throwIfError(
      await supabase
        .from("gestion_movimientos_reemplazo")
        .select("id_cuenta, monto, estado")
        .eq("estado", "efectuado"),
      "saldosCuentasReemplazo.movs",
    ),
    throwIfError(
      await supabase
        .from("gestion_pagos")
        .select("id_cuenta_reemplazo, monto")
        .not("id_cuenta_reemplazo", "is", null),
      "saldosCuentasReemplazo.pagos",
    ),
    throwIfError(
      await supabase
        .from("gestion_expedientes")
        .select("id_cuenta_miscelaneo, monto_miscelaneo")
        .not("id_cuenta_miscelaneo", "is", null),
      "saldosCuentasReemplazo.misc",
    ),
  ]);
  const byCuenta = new Map();
  for (const m of movs || []) {
    if (m.id_cuenta == null) continue;
    const prev = byCuenta.get(m.id_cuenta) || 0;
    byCuenta.set(m.id_cuenta, prev + (Number(m.monto) || 0));
  }
  for (const ex of miscExps || []) {
    if (ex.id_cuenta_miscelaneo == null) continue;
    const prev = byCuenta.get(ex.id_cuenta_miscelaneo) || 0;
    byCuenta.set(
      ex.id_cuenta_miscelaneo,
      prev + (Number(ex.monto_miscelaneo) || 0),
    );
  }
  for (const p of pagosCuenta || []) {
    if (p.id_cuenta_reemplazo == null) continue;
    const prev = byCuenta.get(p.id_cuenta_reemplazo) || 0;
    byCuenta.set(p.id_cuenta_reemplazo, prev - (Number(p.monto) || 0));
  }
  return (cuentas || []).map((c) => ({
    ...c,
    saldo: byCuenta.get(c.id) || 0,
  }));
}

/* ---------- Productores ---------- */

export async function listProductores() {
  return throwIfError(
    await supabase
      .from("gestion_productores")
      .select("*")
      .order("nombre", { ascending: true }),
    "listProductores",
  );
}

export async function createProductor(row) {
  return throwIfError(
    await supabase.from("gestion_productores").insert([row]).select().single(),
    "createProductor",
  );
}

export async function updateProductor(id, patch) {
  return throwIfError(
    await supabase
      .from("gestion_productores")
      .update(patch)
      .eq("id", id)
      .select()
      .single(),
    "updateProductor",
  );
}

/* ---------- Expedientes ---------- */

export async function listExpedientes({ idGira } = {}) {
  // No embeber gestion_fondos acá: hay 2 FKs (id_fondo + id_fondo_miscelaneo)
  // y PostgREST exige hint; el hub ya resuelve fondos por id desde listGestionFondos.
  let q = supabase
    .from("gestion_expedientes")
    .select(
      `*,
      gestion_productores(id, nombre),
      programas:id_gira(id, nomenclador, fecha_desde, mes_letra, zona, nombre_gira)`,
    )
    .order("created_at", { ascending: false });
  if (idGira) q = q.eq("id_gira", idGira);
  return throwIfError(await q, "listExpedientes");
}

export async function getExpediente(id) {
  return throwIfError(
    await supabase
      .from("gestion_expedientes")
      .select(
        `*,
        gestion_productores(*),
        fondo:gestion_fondos!gestion_expedientes_id_fondo_fkey(*),
        fondo_miscelaneo:gestion_fondos!gestion_expedientes_id_fondo_miscelaneo_fkey(*),
        gestion_contrataciones(*),
        gestion_pagos(*)`,
      )
      .eq("id", id)
      .single(),
    "getExpediente",
  );
}

export async function createExpediente(row) {
  return throwIfError(
    await supabase.from("gestion_expedientes").insert([row]).select().single(),
    "createExpediente",
  );
}

export async function updateExpediente(id, patch) {
  return throwIfError(
    await supabase
      .from("gestion_expedientes")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single(),
    "updateExpediente",
  );
}

export function computeBrutoSugeridoExpediente(contrataciones, miscelaneo = 0) {
  const neto = (contrataciones || []).reduce(
    (s, c) => s + (Number(c.cachet_ars) || 0),
    0,
  );
  return suggestBrutoFromNeto(neto, miscelaneo);
}

/* ---------- Contrataciones ---------- */

export async function listGirasElegiblesGestion() {
  const rows = await throwIfError(
    await supabase
      .from("programas")
      .select(
        "id, nomenclador, fecha_desde, fecha_hasta, mes_letra, zona, nombre_gira, tipo",
      )
      .gte("fecha_desde", GESTION_CONTRATACIONES_GIRA_MIN_DATE)
      .order("fecha_desde", { ascending: true }),
    "listGirasElegiblesGestion",
  );
  // Preferir giras con nomenclador (las del piloto operativo) al frente del selector.
  return [...(rows || [])].sort((a, b) => {
    const aNom = (a.nomenclador || "").trim() ? 0 : 1;
    const bNom = (b.nomenclador || "").trim() ? 0 : 1;
    if (aNom !== bNom) return aNom - bNom;
    return String(a.fecha_desde || "").localeCompare(String(b.fecha_desde || ""));
  });
}

export async function listContrataciones({ idExpediente, idGira } = {}) {
  let q = supabase
    .from("gestion_contrataciones")
    .select(
      `*,
      gestion_expedientes(
        id, nombre, numero_expediente, titular_nombre, id_gira,
        programas:id_gira(id, nomenclador, fecha_desde, mes_letra, zona, nombre_gira)
      ),
      gestion_fondos!gestion_contrataciones_id_fondo_fkey(id, codigo, nombre),
      giras_integrantes(
        id, id_gira, id_integrante, funcion, rol,
        integrantes!giras_integrantes_id_integrante_fkey(id, nombre, apellido, condicion),
        programas:id_gira(id, nomenclador, fecha_desde, mes_letra, zona, nombre_gira, tipo)
      )`,
    )
    .order("created_at", { ascending: false });
  if (idExpediente) q = q.eq("id_expediente", idExpediente);
  const data = await throwIfError(await q, "listContrataciones");
  if (idGira == null) return data;
  return (data || []).filter(
    (c) => String(c.giras_integrantes?.id_gira) === String(idGira),
  );
}

export async function getContratacionByGirasIntegrante(idGirasIntegrantes) {
  const { data, error } = await supabase
    .from("gestion_contrataciones")
    .select("*")
    .eq("id_giras_integrantes", idGirasIntegrantes)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertContratacion(row) {
  return throwIfError(
    await supabase
      .from("gestion_contrataciones")
      .upsert(row, { onConflict: "id_giras_integrantes" })
      .select()
      .single(),
    "upsertContratacion",
  );
}

export async function updateContratacion(id, patch) {
  return throwIfError(
    await supabase
      .from("gestion_contrataciones")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single(),
    "updateContratacion",
  );
}

/* ---------- Pagos ---------- */

export async function listPagos({ idExpediente } = {}) {
  let q = supabase
    .from("gestion_pagos")
    .select(
      `*,
      gestion_fondos!gestion_pagos_id_fondo_fkey(id, codigo, nombre),
      gestion_cuentas_reemplazo!gestion_pagos_id_cuenta_reemplazo_fkey(id, nombre),
      gestion_expedientes(
        id, nombre, numero_expediente,
        programas:id_gira(id, nomenclador, fecha_desde)
      )`,
    )
    .order("created_at", { ascending: false });
  if (idExpediente) q = q.eq("id_expediente", idExpediente);
  return throwIfError(await q, "listPagos");
}

export async function createPago(row) {
  return throwIfError(
    await supabase.from("gestion_pagos").insert([row]).select().single(),
    "createPago",
  );
}

export async function updatePago(id, patch) {
  return throwIfError(
    await supabase
      .from("gestion_pagos")
      .update(patch)
      .eq("id", id)
      .select()
      .single(),
    "updatePago",
  );
}

export async function deletePago(id) {
  return throwIfError(
    await supabase.from("gestion_pagos").delete().eq("id", id),
    "deletePago",
  );
}

/* ---------- Cuestionario de contratación ---------- */

function personaLabelFromRow(p) {
  if (!p) return null;
  const label = [p.apellido, p.nombre].filter(Boolean).join(", ").trim();
  return label || null;
}

export async function listCuestionarioCategorias({
  includeInactivas = false,
  ambito = null,
} = {}) {
  let q = supabase
    .from("gestion_cuestionario_categorias")
    .select(
      "codigo, etiqueta, hint, orden, activa, ambito, id_responsable, responsable:integrantes!gestion_cuestionario_categorias_id_responsable_fkey(id, apellido, nombre)",
    )
    .order("orden", { ascending: true });
  if (!includeInactivas) q = q.eq("activa", true);
  if (ambito) q = q.eq("ambito", ambito);
  const data = await throwIfError(await q, "listCuestionarioCategorias");
  return (data || []).map((c) => {
    const resp = Array.isArray(c.responsable) ? c.responsable[0] : c.responsable;
    return {
      id: c.codigo,
      codigo: c.codigo,
      label: c.etiqueta,
      etiqueta: c.etiqueta,
      hint: c.hint || "",
      orden: c.orden || 0,
      activa: c.activa !== false,
      ambito: c.ambito || "gira",
      id_responsable: c.id_responsable != null ? Number(c.id_responsable) : null,
      responsable_label: personaLabelFromRow(resp),
    };
  });
}

export async function updateCuestionarioCategoria(codigo, patch = {}) {
  const code = String(codigo || "").trim();
  if (!code) throw new Error("Falta el código de categoría");
  const row = { updated_at: new Date().toISOString() };
  if (patch.etiqueta != null) row.etiqueta = String(patch.etiqueta).trim();
  if (patch.hint != null) row.hint = String(patch.hint).trim() || null;
  if ("id_responsable" in patch) {
    row.id_responsable =
      patch.id_responsable == null || patch.id_responsable === ""
        ? null
        : Number(patch.id_responsable);
  }
  const data = await throwIfError(
    await supabase
      .from("gestion_cuestionario_categorias")
      .update(row)
      .eq("codigo", code)
      .select(
        "codigo, etiqueta, hint, orden, activa, ambito, id_responsable, responsable:integrantes!gestion_cuestionario_categorias_id_responsable_fkey(id, apellido, nombre)",
      )
      .single(),
    "updateCuestionarioCategoria",
  );
  const resp = Array.isArray(data.responsable)
    ? data.responsable[0]
    : data.responsable;
  return {
    id: data.codigo,
    codigo: data.codigo,
    label: data.etiqueta,
    etiqueta: data.etiqueta,
    hint: data.hint || "",
    orden: data.orden || 0,
    activa: data.activa !== false,
    ambito: data.ambito || "gira",
    id_responsable:
      data.id_responsable != null ? Number(data.id_responsable) : null,
    responsable_label: personaLabelFromRow(resp),
  };
}

export async function listIntegrantesPicker({ q = "", limit = 400 } = {}) {
  let query = supabase
    .from("integrantes")
    .select("id, apellido, nombre")
    .order("apellido", { ascending: true })
    .limit(limit);
  const term = String(q || "").trim();
  if (term.length >= 2) {
    query = query.or(`apellido.ilike.%${term}%,nombre.ilike.%${term}%`);
  }
  const data = await throwIfError(await query, "listIntegrantesPicker");
  return (data || []).map((p) => ({
    id: p.id,
    label: personaLabelFromRow(p) || `#${p.id}`,
  }));
}

export async function createCuestionarioCategoria({
  etiqueta,
  hint = "",
  codigo = null,
}) {
  const slug = String(codigo || etiqueta || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 40);
  if (!slug || slug === "artista") {
    throw new Error("Código de categoría inválido");
  }
  const existing = await listCuestionarioCategorias({ includeInactivas: true });
  const maxOrden = Math.max(0, ...existing.map((c) => Number(c.orden) || 0));
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_categorias")
      .insert([
        {
          codigo: slug,
          etiqueta: String(etiqueta || "").trim(),
          hint: String(hint || "").trim() || null,
          orden: maxOrden + 10,
          ambito: "gira",
          activa: true,
        },
      ])
      .select()
      .single(),
    "createCuestionarioCategoria",
  );
}

export async function deleteCuestionarioCategoria(codigo) {
  const code = String(codigo || "").trim();
  if (!code || code === "artista") {
    throw new Error("Esta categoría no se puede eliminar");
  }
  await throwIfError(
    await supabase
      .from("gestion_cuestionario_preguntas")
      .delete()
      .eq("categoria", code),
    "deleteCuestionarioCategoriaPreguntas",
  );
  await throwIfError(
    await supabase
      .from("gestion_cuestionario_instancias")
      .delete()
      .eq("categoria", code),
    "deleteCuestionarioCategoriaInstancias",
  );
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_categorias")
      .delete()
      .eq("codigo", code),
    "deleteCuestionarioCategoria",
  );
}

export async function deleteCuestionarioPregunta(id) {
  return throwIfError(
    await supabase.from("gestion_cuestionario_preguntas").delete().eq("id", id),
    "deleteCuestionarioPregunta",
  );
}

export async function listCuestionarioPreguntas({ includeInactivas = false } = {}) {
  let q = supabase
    .from("gestion_cuestionario_preguntas")
    .select(
      `*,
      opciones:gestion_cuestionario_opciones(*)`,
    )
    .order("orden", { ascending: true });
  if (!includeInactivas) q = q.eq("activa", true);
  const data = await throwIfError(await q, "listCuestionarioPreguntas");
  return (data || []).map((p) => ({
    ...p,
    opciones: [...(p.opciones || [])]
      .filter((o) => includeInactivas || o.activa)
      .sort((a, b) => (a.orden || 0) - (b.orden || 0) || a.id - b.id),
  }));
}

export async function createCuestionarioPregunta(row) {
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_preguntas")
      .insert([row])
      .select()
      .single(),
    "createCuestionarioPregunta",
  );
}

export async function updateCuestionarioPregunta(id, patch) {
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_preguntas")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single(),
    "updateCuestionarioPregunta",
  );
}

export async function createCuestionarioOpcion(row) {
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_opciones")
      .insert([row])
      .select()
      .single(),
    "createCuestionarioOpcion",
  );
}

export async function updateCuestionarioOpcion(id, patch) {
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_opciones")
      .update(patch)
      .eq("id", id)
      .select()
      .single(),
    "updateCuestionarioOpcion",
  );
}

export async function deleteCuestionarioOpcion(id) {
  return throwIfError(
    await supabase.from("gestion_cuestionario_opciones").delete().eq("id", id),
    "deleteCuestionarioOpcion",
  );
}

export async function getCuestionarioInstanciaByContratacion(idContratacion) {
  const { data, error } = await supabase
    .from("gestion_cuestionario_instancias")
    .select("*")
    .eq("id_contratacion", idContratacion)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function ensureCuestionarioInstancia({
  idContratacion,
  fechaReferencia,
}) {
  const existing = await getCuestionarioInstanciaByContratacion(idContratacion);
  if (existing) {
    if (
      fechaReferencia &&
      String(existing.fecha_referencia).slice(0, 10) !==
        String(fechaReferencia).slice(0, 10)
    ) {
      return throwIfError(
        await supabase
          .from("gestion_cuestionario_instancias")
          .update({
            fecha_referencia: String(fechaReferencia).slice(0, 10),
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id)
          .select()
          .single(),
        "updateCuestionarioInstanciaFecha",
      );
    }
    return existing;
  }
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_instancias")
      .insert([
        {
          id_contratacion: idContratacion,
          categoria: "artista",
          fecha_referencia: String(fechaReferencia).slice(0, 10),
        },
      ])
      .select()
      .single(),
    "createCuestionarioInstancia",
  );
}

export async function getCuestionarioInstanciaGira(idGira, categoria) {
  const { data, error } = await supabase
    .from("gestion_cuestionario_instancias")
    .select("*")
    .eq("id_gira", idGira)
    .eq("categoria", categoria)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function ensureCuestionarioInstanciaGira({
  idGira,
  categoria,
  fechaReferencia,
}) {
  const existing = await getCuestionarioInstanciaGira(idGira, categoria);
  if (existing) {
    if (
      fechaReferencia &&
      String(existing.fecha_referencia).slice(0, 10) !==
        String(fechaReferencia).slice(0, 10)
    ) {
      return throwIfError(
        await supabase
          .from("gestion_cuestionario_instancias")
          .update({
            fecha_referencia: String(fechaReferencia).slice(0, 10),
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id)
          .select()
          .single(),
        "updateCuestionarioInstanciaGiraFecha",
      );
    }
    return existing;
  }
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_instancias")
      .insert([
        {
          id_gira: idGira,
          categoria,
          fecha_referencia: String(fechaReferencia).slice(0, 10),
        },
      ])
      .select()
      .single(),
    "createCuestionarioInstanciaGira",
  );
}

/** Override de responsable por gira+categoría. null = volver al default de plantilla. */
export async function updateCuestionarioInstanciaResponsable(
  idInstancia,
  idResponsable,
) {
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_instancias")
      .update({
        id_responsable:
          idResponsable == null || idResponsable === ""
            ? null
            : Number(idResponsable),
        updated_at: new Date().toISOString(),
      })
      .eq("id", idInstancia)
      .select()
      .single(),
    "updateCuestionarioInstanciaResponsable",
  );
}

/** Upsert respuesta de hito/proveedor (staff, logística de gira). */
export async function upsertCuestionarioRespuesta({
  idInstancia,
  idPregunta,
  patch,
}) {
  const row = {
    id_instancia: idInstancia,
    id_pregunta: idPregunta,
    respondido_at: new Date().toISOString(),
    ...patch,
  };
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_respuestas")
      .upsert(row, { onConflict: "id_instancia,id_pregunta" })
      .select(
        `*,
        gestion_cuestionario_preguntas(id, codigo, titulo, tipo, categoria),
        gestion_cuestionario_opciones(id, etiqueta)`,
      )
      .single(),
    "upsertCuestionarioRespuesta",
  );
}

export async function listRespuestasCuestionario(idInstancia) {
  return throwIfError(
    await supabase
      .from("gestion_cuestionario_respuestas")
      .select(
        `*,
        gestion_cuestionario_preguntas(id, codigo, titulo),
        gestion_cuestionario_opciones(id, etiqueta)`,
      )
      .eq("id_instancia", idInstancia)
      .order("id", { ascending: true }),
    "listRespuestasCuestionario",
  );
}

export async function getCuestionarioPublicoByToken(token) {
  const { data, error } = await supabase.rpc("gestion_cuestionario_public_get", {
    p_token: token,
  });
  if (error) throw error;
  return data;
}

export async function saveCuestionarioPublicoByToken(token, respuestas) {
  const { data, error } = await supabase.rpc("gestion_cuestionario_public_save", {
    p_token: token,
    p_respuestas: respuestas,
  });
  if (error) throw error;
  return data;
}

/** HTML estático en /public (sin depender del build de React para el contenido). */
export function cuestionarioPublicUrl(token, origin = window.location.origin) {
  return `${origin}/contratacion-cuestionario.html?t=${encodeURIComponent(token)}`;
}

/** Fecha límite = fecha_referencia − dias_antes (ISO date string). Sin días = sin límite. */
export function cuestionarioFechaLimite(fechaReferencia, diasAntes) {
  if (!fechaReferencia) return null;
  if (diasAntes == null || diasAntes === "") return null;
  const n = Number(diasAntes);
  if (!Number.isFinite(n)) return null;
  const d = new Date(`${String(fechaReferencia).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}
