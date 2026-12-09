import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import OpenAI from "https://esm.sh/openai@4.20.1";

const MAX_SYSTEM_PROMPT_LENGTH = 50000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

function buildResponseHeaders(req: Request): HeadersInit {
  return {
    ...corsHeaders,
    "Access-Control-Allow-Origin": req.headers.get("Origin") || "*",
    "Content-Type": "application/json",
  };
}

function jsonResponse(req: Request, body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    headers: buildResponseHeaders(req),
    status,
  });
}

const OPTIMIZATION_SYSTEM_INSTRUCTION = `You are an expert prompt engineer. Rewrite the user's system prompt so it is clearer, tighter, and more reliable for modern LLMs.

Strict rules:
1. Preserve the exact original language of the input prompt (e.g., English stays English, Chinese stays Chinese, Japanese stays Japanese).
2. Preserve EVERY template variable placeholder such as {{variable_name}} verbatim — never rename, translate, remove, or alter placeholders inside {{...}}.
3. Keep all domain requirements, constraints, tone, and output expectations intact while removing filler and bloated boilerplate (do NOT add Author/Version/Profile/Attention/Initialization headers).
4. Use clean, concise structure only when it improves clarity (short headings or bullet points).
5. Output ONLY the optimized system prompt text — no preamble, no explanation, and no surrounding markdown code fences.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        ...corsHeaders,
        "Access-Control-Allow-Origin": req.headers.get("Origin") || "*",
      },
    });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabaseClient = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
      global: {
        headers: authHeader ? { Authorization: authHeader } : {},
      },
    });

    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser();

    if (userError || !user) {
      return jsonResponse(req, { error: "Unauthorized" }, 401);
    }

    let body: { systemPrompt?: unknown };
    try {
      body = await req.json();
    } catch {
      return jsonResponse(req, { error: "Invalid JSON request body" }, 400);
    }

    if (typeof body?.systemPrompt !== "string" || body.systemPrompt.trim().length === 0) {
      return jsonResponse(req, { error: "System prompt is required" }, 400);
    }

    if (body.systemPrompt.length > MAX_SYSTEM_PROMPT_LENGTH) {
      return jsonResponse(req, { error: `System prompt must be ${MAX_SYSTEM_PROMPT_LENGTH} characters or fewer` }, 400);
    }

    const openAiKey = Deno.env.get("OPENAI_API_KEY") ?? "";
    const deepSeekKey = Deno.env.get("DEEPSEEK_API_KEY") ?? "";
    const apiKey = openAiKey || deepSeekKey;

    if (!apiKey) {
      console.error("Configuration error: OPENAI_API_KEY / DEEPSEEK_API_KEY not set");
      return jsonResponse(req, { error: "Service configuration error" }, 500);
    }

    const { data: limitData, error: limitError } = await supabaseClient.rpc("optimize_prompt_daily_limit");
    if (limitError) {
      console.error("Rate limit RPC error:", limitError);
      return jsonResponse(req, { error: "Failed to check daily AI Optimize limit" }, 500);
    }

    const limitRow = Array.isArray(limitData) ? limitData[0] : limitData;
    if (!limitRow?.allowed) {
      return jsonResponse(
        req,
        {
          error: "Daily AI Optimize limit reached (20/day).",
          code: "daily_limit_exceeded",
          daily_limit: limitRow?.daily_limit ?? 20,
          used_count: limitRow?.used_count ?? 20,
          remaining: 0,
          reset_at: limitRow?.reset_at ?? null,
        },
        429
      );
    }

    const rawBaseURL = Deno.env.get("OPENAI_BASE_URL") || (deepSeekKey && !openAiKey ? "https://api.deepseek.com" : "https://api.openai.com/v1");
    const baseURL = rawBaseURL.replace(/\/+$/, "");
    const model = Deno.env.get("OPENAI_MODEL") || (deepSeekKey && !openAiKey ? "deepseek-chat" : "gpt-4o-mini");

    const openai = new OpenAI({
      baseURL,
      apiKey,
    });

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: OPTIMIZATION_SYSTEM_INSTRUCTION },
        {
          role: "user",
          content: `Optimize the following system prompt and return only the optimized prompt text:\n\n${body.systemPrompt}`,
        },
      ],
      temperature: 0.4,
      max_tokens: 2000,
    });

    const optimizedPrompt = completion.choices[0]?.message?.content?.trim();
    if (!optimizedPrompt) {
      return jsonResponse(req, { error: "Empty response from optimization model" }, 502);
    }

    return jsonResponse(req, { optimizedPrompt }, 200);
  } catch (error) {
    console.error("Error optimizing system prompt:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return jsonResponse(req, { error: message }, 500);
  }
});
