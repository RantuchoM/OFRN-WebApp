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
    const action = String(body?.action || "").trim();
    const token = String(body?.token || "").trim();
    if (!token) {
      return json({ ok: false, error: "token_required" }, 400);
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (action === "get") {
      const { data, error } = await supabase.rpc(
        "gestion_cuestionario_public_get",
        { p_token: token },
      );
      if (error) throw error;
      return json(data ?? { ok: false, error: "empty" });
    }

    if (action === "save") {
      const respuestas = body?.respuestas;
      const { data, error } = await supabase.rpc(
        "gestion_cuestionario_public_save",
        {
          p_token: token,
          p_respuestas: respuestas,
        },
      );
      if (error) throw error;
      return json(data ?? { ok: false, error: "empty" });
    }

    return json({ error: "unknown_action" }, 400);
  } catch (err) {
    return json(
      { error: String((err as Error)?.message || err) },
      500,
    );
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
