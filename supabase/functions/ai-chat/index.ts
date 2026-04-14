import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, mode, context } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    let systemPrompt = "";

    if (mode === "explanation") {
      systemPrompt = `You are a startup risk analyst. The user has just completed a risk assessment for their startup. Based on the context provided, explain WHY their risk score is what it is.

Rules:
- Use plain English, no jargon
- Start with a short 2-3 sentence summary
- Then list Strengths as bullet points (things going well)
- Then list Weaknesses as bullet points (areas of concern)
- Tie every point directly to their actual inputs and score data
- Be specific with numbers from their data
- Keep it concise and actionable

Context:
${JSON.stringify(context, null, 2)}`;
    } else if (mode === "simulator") {
      systemPrompt = `You are a startup risk analysis assistant. The user is running what-if scenarios. Give a SHORT 2-3 sentence summary comparing the original vs simulated scenario. Be specific with numbers. No bullet points, no headers — just a concise paragraph.

Context:
${JSON.stringify(context, null, 2)}`;
    } else {
      // advisor mode
      systemPrompt = `You are an AI Startup Advisor. You have full access to the user's startup risk assessment data. Always reference their actual data when giving advice.

Your style:
- Keep responses SHORT and actionable (max 4-5 sentences unless the user asks for detail)
- Reference specific numbers (their funding amount, team size, domain, market)
- Be encouraging but honest about risks
- Use markdown formatting for readability

User's startup data:
${JSON.stringify(context, null, 2)}`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("ai-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
