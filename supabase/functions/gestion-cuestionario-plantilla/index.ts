import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const GIRA_MIN_DATE = "2026-11-05";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return json({ error: "method_not_allowed" }, 405);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return json({ error: "server_misconfigured" }, 500);
    }

    const body = await req.json();
    const token = String(body?.token || "").trim();
    const action = String(body?.action || "").trim();
    if (!token) return json({ ok: false, error: "token_required" }, 400);

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: tok, error: tokErr } = await supabase
      .from("gestion_cuestionario_plantilla_tokens")
      .select("token, nombre, activo")
      .eq("token", token)
      .maybeSingle();
    if (tokErr) throw tokErr;
    if (!tok || !tok.activo) {
      return json({ ok: false, error: "unauthorized" }, 401);
    }

    if (action === "list") {
      const [{ data: preguntas, error }, cats] = await Promise.all([
        supabase
          .from("gestion_cuestionario_preguntas")
          .select(
            "id, codigo, titulo, enunciado, orden, dias_antes, activa, permite_texto, categoria, tipo, opciones:gestion_cuestionario_opciones(id, etiqueta, orden, activa)",
          )
          .order("orden", { ascending: true }),
        listCategorias(supabase, { includeInactivas: true }),
      ]);
      if (error) throw error;
      const rows = (preguntas || []).map((p) => ({
        ...p,
        opciones: [...(p.opciones || [])].sort(
          (a, b) => (a.orden || 0) - (b.orden || 0) || a.id - b.id,
        ),
      }));
      return json({
        ok: true,
        editor: tok.nombre,
        preguntas: rows,
        categorias: cats,
      });
    }

    if (action === "create_categoria") {
      const etiqueta = String(body?.etiqueta || "").trim();
      const hint = String(body?.hint || "").trim();
      if (!etiqueta) return json({ ok: false, error: "missing_etiqueta" }, 400);
      let codigo = String(body?.codigo || "").trim();
      if (!codigo) codigo = slugCodigo(etiqueta);
      if (!codigo) return json({ ok: false, error: "codigo_invalido" }, 400);
      if (codigo === "artista") {
        return json({ ok: false, error: "codigo_reservado" }, 400);
      }

      const { data: last } = await supabase
        .from("gestion_cuestionario_categorias")
        .select("orden")
        .order("orden", { ascending: false })
        .limit(1);
      const orden = (last?.[0]?.orden || 0) + 10;

      const { data, error } = await supabase
        .from("gestion_cuestionario_categorias")
        .insert([
          {
            codigo,
            etiqueta,
            hint: hint || `Seguimiento de ${etiqueta} (todas las giras).`,
            orden,
            ambito: "gira",
            activa: true,
          },
        ])
        .select()
        .single();
      if (error) throw error;
      return json({ ok: true, categoria: mapCategoria(data) });
    }

    if (action === "update_categoria") {
      const codigo = String(body?.codigo || body?.id || "").trim();
      if (!codigo) return json({ ok: false, error: "codigo_required" }, 400);
      const patch: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (body?.etiqueta != null) {
        const etiqueta = String(body.etiqueta).trim();
        if (!etiqueta) return json({ ok: false, error: "missing_etiqueta" }, 400);
        patch.etiqueta = etiqueta;
      }
      if (body?.hint != null) patch.hint = String(body.hint).trim() || null;
      if ("id_responsable" in (body || {})) {
        if (body.id_responsable === null || body.id_responsable === "") {
          patch.id_responsable = null;
        } else {
          const idResp = Number(body.id_responsable);
          if (!Number.isFinite(idResp) || idResp <= 0) {
            return json({ ok: false, error: "id_responsable_invalido" }, 400);
          }
          patch.id_responsable = idResp;
        }
      }
      if (Object.keys(patch).length <= 1) {
        return json({ ok: false, error: "nothing_to_update" }, 400);
      }
      const { data, error } = await supabase
        .from("gestion_cuestionario_categorias")
        .update(patch)
        .eq("codigo", codigo)
        .select(
          "codigo, etiqueta, hint, orden, activa, ambito, id_responsable, responsable:integrantes!gestion_cuestionario_categorias_id_responsable_fkey(id, apellido, nombre)",
        )
        .single();
      if (error) throw error;
      return json({ ok: true, categoria: mapCategoria(data) });
    }

    if (action === "search_personas") {
      const q = String(body?.q || "").trim().replace(/[%_,]/g, " ").slice(0, 60);
      if (q.length < 2) return json({ ok: true, personas: [] });
      const { data, error } = await supabase
        .from("integrantes")
        .select("id, apellido, nombre")
        .or(`apellido.ilike.%${q}%,nombre.ilike.%${q}%`)
        .order("apellido", { ascending: true })
        .limit(25);
      if (error) throw error;
      return json({
        ok: true,
        personas: (data || []).map((p: { id: number; apellido?: string; nombre?: string }) => ({
          id: p.id,
          label: personaLabel(p),
        })),
      });
    }

    if (action === "delete_categoria") {
      const codigo = String(body?.codigo || body?.id || "").trim();
      if (!codigo) return json({ ok: false, error: "codigo_required" }, 400);
      if (codigo === "artista") {
        return json({ ok: false, error: "categoria_protegida" }, 400);
      }
      const { data: cat, error: catErr } = await supabase
        .from("gestion_cuestionario_categorias")
        .select("codigo, etiqueta")
        .eq("codigo", codigo)
        .maybeSingle();
      if (catErr) throw catErr;
      if (!cat) return json({ ok: false, error: "not_found" }, 404);

      const { error: delPreg } = await supabase
        .from("gestion_cuestionario_preguntas")
        .delete()
        .eq("categoria", codigo);
      if (delPreg) throw delPreg;

      const { error: delInst } = await supabase
        .from("gestion_cuestionario_instancias")
        .delete()
        .eq("categoria", codigo);
      if (delInst) throw delInst;

      const { error: delCat } = await supabase
        .from("gestion_cuestionario_categorias")
        .delete()
        .eq("codigo", codigo);
      if (delCat) throw delCat;
      return json({ ok: true, deleted: codigo });
    }

    if (action === "delete_pregunta") {
      const id = Number(body?.id);
      if (!id) return json({ ok: false, error: "id_required" }, 400);
      const { error } = await supabase
        .from("gestion_cuestionario_preguntas")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return json({ ok: true, deleted: id });
    }

    if (action === "list_giras") {
      const { data, error } = await supabase
        .from("programas")
        .select(
          "id, nomenclador, fecha_desde, fecha_hasta, mes_letra, zona, nombre_gira, tipo",
        )
        .gte("fecha_desde", GIRA_MIN_DATE)
        .order("fecha_desde", { ascending: true });
      if (error) throw error;
      const giras = [...(data || [])].sort((a, b) =>
        String(b.fecha_desde || "").localeCompare(String(a.fecha_desde || "")),
      );
      return json({ ok: true, giras });
    }

    if (action === "get_mapa_gira") {
      const idGira = Number(body?.id_gira);
      if (!idGira) return json({ ok: false, error: "id_gira_required" }, 400);

      const { data: gira, error: giraErr } = await supabase
        .from("programas")
        .select(
          "id, nomenclador, fecha_desde, fecha_hasta, mes_letra, zona, nombre_gira, tipo",
        )
        .eq("id", idGira)
        .maybeSingle();
      if (giraErr) throw giraErr;
      if (!gira) return json({ ok: false, error: "gira_not_found" }, 404);

      const fechaRef = String(gira.fecha_desde || "").slice(0, 10);
      if (!fechaRef) {
        return json({ ok: false, error: "gira_sin_fecha" }, 400);
      }

      const catsGira = await listCategorias(supabase, {
        ambito: "gira",
        includeInactivas: false,
      });
      const catCodes = catsGira.map((c) => c.id);

      const { data: preguntas, error: pregErr } = await supabase
        .from("gestion_cuestionario_preguntas")
        .select(
          "id, codigo, titulo, enunciado, orden, dias_antes, activa, permite_texto, categoria, tipo",
        )
        .eq("activa", true)
        .in("categoria", catCodes.length ? catCodes : ["__none__"])
        .order("orden", { ascending: true });
      if (pregErr) throw pregErr;

      const logistica: Record<string, unknown> = {};
      for (const cat of catsGira) {
        const inst = await ensureInstanciaGira(
          supabase,
          idGira,
          cat.id,
          fechaRef,
        );
        const { data: resps, error: rErr } = await supabase
          .from("gestion_cuestionario_respuestas")
          .select("id, id_pregunta, hecho, fecha, nota, texto, respondido_at")
          .eq("id_instancia", inst.id);
        if (rErr) throw rErr;
        const byPregunta: Record<string, unknown> = {};
        for (const r of resps || []) {
          byPregunta[String(r.id_pregunta)] = r;
        }
        const idRespInst =
          inst.id_responsable != null ? Number(inst.id_responsable) : null;
        let responsableInstLabel = "";
        if (idRespInst) {
          const { data: per } = await supabase
            .from("integrantes")
            .select("id, apellido, nombre")
            .eq("id", idRespInst)
            .maybeSingle();
          responsableInstLabel = personaLabel(per);
        }
        logistica[cat.id] = {
          instancia: {
            id: inst.id,
            categoria: cat.id,
            fecha_referencia: fechaRef,
            id_responsable: idRespInst,
            responsable_label: responsableInstLabel || null,
          },
          responsable_default: {
            id: cat.id_responsable ?? null,
            label: cat.responsable_label || null,
          },
          preguntas: (preguntas || []).filter((p) => p.categoria === cat.id),
          respuestas: byPregunta,
        };
      }

      const { data: contrataciones, error: cErr } = await supabase
        .from("gestion_contrataciones")
        .select(
          `id,
          id_expediente,
          giras_integrantes!inner(
            id, id_gira, funcion, rol,
            integrantes!giras_integrantes_id_integrante_fkey(id, apellido, nombre)
          )`,
        )
        .eq("giras_integrantes.id_gira", idGira);
      if (cErr) throw cErr;

      const artistas = [];
      for (const c of contrataciones || []) {
        const gi = c.giras_integrantes as {
          funcion?: string;
          rol?: string;
          integrantes?: { apellido?: string; nombre?: string };
        } | null;
        const art = gi?.integrantes;
        const nombre = [art?.apellido, art?.nombre].filter(Boolean).join(" ").trim() ||
          `Contratación #${c.id}`;
        const { data: inst } = await supabase
          .from("gestion_cuestionario_instancias")
          .select("id, token, estado, respondido_at, fecha_referencia")
          .eq("id_contratacion", c.id)
          .eq("categoria", "artista")
          .maybeSingle();
        let respondidas = 0;
        if (inst?.id) {
          const { count } = await supabase
            .from("gestion_cuestionario_respuestas")
            .select("id", { count: "exact", head: true })
            .eq("id_instancia", inst.id);
          respondidas = count || 0;
        }
        artistas.push({
          id_contratacion: c.id,
          id_expediente: c.id_expediente,
          nombre,
          funcion: gi?.funcion || gi?.rol || null,
          instancia: inst || null,
          respondidas,
        });
      }

      return json({
        ok: true,
        gira,
        categorias_gira: catsGira,
        logistica,
        artistas,
        preguntas_artista_total: await countPreguntasArtista(supabase),
      });
    }

    if (action === "ensure_artista_link") {
      const idContratacion = Number(body?.id_contratacion);
      const idGira = Number(body?.id_gira);
      if (!idContratacion) {
        return json({ ok: false, error: "id_contratacion_required" }, 400);
      }
      let fechaRef = String(body?.fecha_referencia || "").slice(0, 10);
      if (!fechaRef && idGira) {
        const { data: gira } = await supabase
          .from("programas")
          .select("fecha_desde")
          .eq("id", idGira)
          .maybeSingle();
        fechaRef = String(gira?.fecha_desde || "").slice(0, 10);
      }
      if (!fechaRef) {
        return json({ ok: false, error: "fecha_referencia_required" }, 400);
      }

      const { data: existing } = await supabase
        .from("gestion_cuestionario_instancias")
        .select("*")
        .eq("id_contratacion", idContratacion)
        .eq("categoria", "artista")
        .maybeSingle();

      if (existing) {
        if (
          String(existing.fecha_referencia).slice(0, 10) !== fechaRef
        ) {
          const { data, error } = await supabase
            .from("gestion_cuestionario_instancias")
            .update({
              fecha_referencia: fechaRef,
              updated_at: new Date().toISOString(),
            })
            .eq("id", existing.id)
            .select()
            .single();
          if (error) throw error;
          return json({ ok: true, instancia: data });
        }
        return json({ ok: true, instancia: existing });
      }

      const { data, error } = await supabase
        .from("gestion_cuestionario_instancias")
        .insert([
          {
            id_contratacion: idContratacion,
            categoria: "artista",
            fecha_referencia: fechaRef,
          },
        ])
        .select()
        .single();
      if (error) throw error;
      return json({ ok: true, instancia: data });
    }

    if (action === "save_logistica") {
      const idInstancia = Number(body?.id_instancia);
      const idPregunta = Number(body?.id_pregunta);
      if (!idInstancia || !idPregunta) {
        return json({ ok: false, error: "missing_fields" }, 400);
      }

      const { data: inst, error: iErr } = await supabase
        .from("gestion_cuestionario_instancias")
        .select("id, categoria")
        .eq("id", idInstancia)
        .maybeSingle();
      if (iErr) throw iErr;
      if (!inst || inst.categoria === "artista") {
        return json({ ok: false, error: "instancia_invalida" }, 400);
      }
      const { data: catRow, error: catErr } = await supabase
        .from("gestion_cuestionario_categorias")
        .select("codigo, ambito, activa")
        .eq("codigo", inst.categoria)
        .maybeSingle();
      if (catErr) throw catErr;
      if (!catRow?.activa || catRow.ambito !== "gira") {
        return json({ ok: false, error: "instancia_invalida" }, 400);
      }

      const { data: preg, error: pErr } = await supabase
        .from("gestion_cuestionario_preguntas")
        .select("id, categoria, tipo, activa")
        .eq("id", idPregunta)
        .maybeSingle();
      if (pErr) throw pErr;
      if (!preg?.activa || preg.categoria !== inst.categoria) {
        return json({ ok: false, error: "pregunta_invalida" }, 400);
      }

      const patch: Record<string, unknown> = {
        id_instancia: idInstancia,
        id_pregunta: idPregunta,
        respondido_at: new Date().toISOString(),
      };
      if (body?.hecho != null) patch.hecho = Boolean(body.hecho);
      if ("fecha" in (body || {})) {
        patch.fecha = body.fecha ? String(body.fecha).slice(0, 10) : null;
      }
      if ("nota" in (body || {})) {
        patch.nota = body.nota != null ? String(body.nota).trim() || null : null;
      }
      if ("texto" in (body || {})) {
        const texto = body.texto != null ? String(body.texto).trim() || null : null;
        patch.texto = texto;
        if (preg.tipo === "proveedor") {
          patch.hecho = Boolean(texto);
        }
      }

      const { data, error } = await supabase
        .from("gestion_cuestionario_respuestas")
        .upsert(patch, { onConflict: "id_instancia,id_pregunta" })
        .select()
        .single();
      if (error) throw error;

      await supabase
        .from("gestion_cuestionario_instancias")
        .update({
          estado: "respondido",
          respondido_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", idInstancia);

      return json({ ok: true, respuesta: data });
    }

    if (action === "update_pregunta") {
      const id = Number(body?.id);
      const patch: Record<string, unknown> = {};
      if (body?.titulo != null) patch.titulo = String(body.titulo).trim();
      if (body?.enunciado != null) patch.enunciado = String(body.enunciado).trim();
      if ("dias_antes" in (body || {})) {
        if (body.dias_antes === null || body.dias_antes === "") {
          patch.dias_antes = null;
        } else {
          const n = Number(body.dias_antes);
          patch.dias_antes = Number.isFinite(n) ? n : null;
        }
      }
      if (body?.activa != null) patch.activa = Boolean(body.activa);
      if (body?.permite_texto != null) {
        patch.permite_texto = Boolean(body.permite_texto);
      }
      if (body?.categoria != null) patch.categoria = String(body.categoria);
      if (body?.tipo != null) patch.tipo = String(body.tipo);
      patch.updated_at = new Date().toISOString();
      const { data, error } = await supabase
        .from("gestion_cuestionario_preguntas")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return json({ ok: true, pregunta: data });
    }

    if (action === "create_opcion") {
      const idPregunta = Number(body?.id_pregunta);
      const etiqueta = String(body?.etiqueta || "").trim();
      if (!idPregunta || !etiqueta) {
        return json({ ok: false, error: "missing_fields" }, 400);
      }
      const { data: existing } = await supabase
        .from("gestion_cuestionario_opciones")
        .select("orden")
        .eq("id_pregunta", idPregunta)
        .order("orden", { ascending: false })
        .limit(1);
      const orden = (existing?.[0]?.orden || 0) + 1;
      const { data, error } = await supabase
        .from("gestion_cuestionario_opciones")
        .insert([{ id_pregunta: idPregunta, etiqueta, orden }])
        .select()
        .single();
      if (error) throw error;
      return json({ ok: true, opcion: data });
    }

    if (action === "update_opcion") {
      const id = Number(body?.id);
      const patch: Record<string, unknown> = {};
      if (body?.etiqueta != null) patch.etiqueta = String(body.etiqueta).trim();
      if (body?.activa != null) patch.activa = Boolean(body.activa);
      const { data, error } = await supabase
        .from("gestion_cuestionario_opciones")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return json({ ok: true, opcion: data });
    }

    if (action === "delete_opcion") {
      const id = Number(body?.id);
      const { error } = await supabase
        .from("gestion_cuestionario_opciones")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return json({ ok: true });
    }

    if (action === "create_pregunta") {
      const titulo = String(body?.titulo || "").trim();
      const enunciado = String(body?.enunciado || titulo).trim();
      const diasRaw = body?.dias_antes;
      const diasNum = Number(diasRaw);
      const dias_antes =
        diasRaw === null || diasRaw === undefined || diasRaw === ""
          ? null
          : Number.isFinite(diasNum)
            ? diasNum
            : null;
      const categoria = String(body?.categoria || "artista").trim() || "artista";
      const tipo = String(body?.tipo || "decision").trim() || "decision";
      if (!titulo) return json({ ok: false, error: "missing_titulo" }, 400);
      const codigo =
        String(body?.codigo || "").trim() ||
        `p_${Date.now().toString(36)}`;
      const { data: last } = await supabase
        .from("gestion_cuestionario_preguntas")
        .select("orden")
        .order("orden", { ascending: false })
        .limit(1);
      const orden = (last?.[0]?.orden || 0) + 10;
      const { data, error } = await supabase
        .from("gestion_cuestionario_preguntas")
        .insert([
          {
            codigo,
            titulo,
            enunciado,
            dias_antes,
            orden,
            permite_texto: tipo !== "hito",
            categoria,
            tipo,
          },
        ])
        .select()
        .single();
      if (error) throw error;
      return json({ ok: true, pregunta: data });
    }

    return json({ error: "unknown_action" }, 400);
  } catch (err) {
    return json({ error: String((err as Error)?.message || err) }, 500);
  }
});

async function countPreguntasArtista(
  // deno-lint-ignore no-explicit-any
  supabase: any,
) {
  const { count } = await supabase
    .from("gestion_cuestionario_preguntas")
    .select("id", { count: "exact", head: true })
    .eq("activa", true)
    .eq("categoria", "artista");
  return count || 0;
}

function slugCodigo(texto: string) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 40);
}

function personaLabel(p?: { apellido?: string | null; nombre?: string | null } | null) {
  if (!p) return "";
  return [p.apellido, p.nombre].filter(Boolean).join(", ").trim();
}

function mapCategoria(row: {
  codigo: string;
  etiqueta: string;
  hint?: string | null;
  orden?: number;
  activa?: boolean;
  ambito?: string;
  id_responsable?: number | null;
  responsable?:
    | { id?: number; apellido?: string | null; nombre?: string | null }
    | { id?: number; apellido?: string | null; nombre?: string | null }[]
    | null;
}) {
  const resp = Array.isArray(row.responsable)
    ? row.responsable[0]
    : row.responsable;
  const idResp =
    row.id_responsable != null
      ? Number(row.id_responsable)
      : resp?.id != null
        ? Number(resp.id)
        : null;
  return {
    id: row.codigo,
    codigo: row.codigo,
    label: row.etiqueta,
    etiqueta: row.etiqueta,
    hint: row.hint || "",
    orden: row.orden || 0,
    activa: row.activa !== false,
    ambito: row.ambito || "gira",
    id_responsable: idResp,
    responsable_label: personaLabel(resp) || null,
  };
}

async function listCategorias(
  // deno-lint-ignore no-explicit-any
  supabase: any,
  opts: { ambito?: string; includeInactivas?: boolean } = {},
) {
  let q = supabase
    .from("gestion_cuestionario_categorias")
    .select(
      "codigo, etiqueta, hint, orden, activa, ambito, id_responsable, responsable:integrantes!gestion_cuestionario_categorias_id_responsable_fkey(id, apellido, nombre)",
    )
    .order("orden", { ascending: true });
  if (!opts.includeInactivas) q = q.eq("activa", true);
  if (opts.ambito) q = q.eq("ambito", opts.ambito);
  const { data, error } = await q;
  if (error) throw error;
  return (data || []).map(mapCategoria);
}

async function ensureInstanciaGira(
  // deno-lint-ignore no-explicit-any
  supabase: any,
  idGira: number,
  categoria: string,
  fechaRef: string,
) {
  const { data: existing, error } = await supabase
    .from("gestion_cuestionario_instancias")
    .select("*")
    .eq("id_gira", idGira)
    .eq("categoria", categoria)
    .maybeSingle();
  if (error) throw error;
  if (existing) {
    if (String(existing.fecha_referencia).slice(0, 10) !== fechaRef) {
      const { data, error: uErr } = await supabase
        .from("gestion_cuestionario_instancias")
        .update({
          fecha_referencia: fechaRef,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select()
        .single();
      if (uErr) throw uErr;
      return data;
    }
    return existing;
  }
  const { data, error: iErr } = await supabase
    .from("gestion_cuestionario_instancias")
    .insert([
      {
        id_gira: idGira,
        categoria,
        fecha_referencia: fechaRef,
      },
    ])
    .select()
    .single();
  if (iErr) throw iErr;
  return data;
}

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
