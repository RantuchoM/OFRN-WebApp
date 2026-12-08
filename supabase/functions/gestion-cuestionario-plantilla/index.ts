import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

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
      const { data: preguntas, error } = await supabase
        .from("gestion_cuestionario_preguntas")
        .select(
          "id, codigo, titulo, enunciado, orden, dias_antes, activa, permite_texto, categoria, tipo, opciones:gestion_cuestionario_opciones(id, etiqueta, orden, activa)",
        )
        .order("orden", { ascending: true });
      if (error) throw error;
      const rows = (preguntas || []).map((p) => ({
        ...p,
        opciones: [...(p.opciones || [])].sort(
          (a, b) => (a.orden || 0) - (b.orden || 0) || a.id - b.id,
        ),
      }));
      return json({ ok: true, editor: tok.nombre, preguntas: rows });
    }

    if (action === "update_pregunta") {
      const id = Number(body?.id);
      const patch: Record<string, unknown> = {};
      if (body?.titulo != null) patch.titulo = String(body.titulo).trim();
      if (body?.enunciado != null) patch.enunciado = String(body.enunciado).trim();
      if (body?.dias_antes != null) patch.dias_antes = Number(body.dias_antes) || 0;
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
      const dias = Number(body?.dias_antes);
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
            dias_antes: Number.isFinite(dias) ? dias : 30,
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

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
