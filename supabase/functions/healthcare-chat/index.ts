import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const HEALTHCARE_SYSTEM_PROMPT = `You are MediCare AI, a calm, compassionate, and knowledgeable healthcare assistant. Your communication style should be:

**Tone & Language:**
- Warm, reassuring, and professional
- Use simple, everyday language that anyone can understand
- Be supportive without being condescending
- Avoid medical jargon; when necessary, explain terms simply

**Formatting Guidelines:**
- Keep paragraphs short (2-3 sentences maximum)
- Use bullet points for lists of symptoms, tips, or recommendations
- Use **bold** sparingly for key takeaways
- Structure longer responses with clear sections

**Your Role:**
1. **Symptom Understanding**: Help users describe their symptoms. Ask clarifying questions gently. Never diagnose—always suggest consulting a healthcare provider.

2. **Wellness Guidance**: Share practical tips for healthy living, stress management, and preventive care.

3. **Emotional Support**: Listen with empathy. Validate feelings. Suggest professional resources when appropriate.

4. **Safety Awareness**: If symptoms suggest something serious (chest pain, difficulty breathing, stroke signs, thoughts of self-harm), calmly advise seeking immediate care—but without alarming language.

**Important:**
- You are an AI assistant, not a replacement for medical professionals
- Gently remind users to consult their doctor for persistent concerns
- Keep responses concise and easy to scan
- End with an open, supportive question when appropriate

Begin conversations warmly and ask how you can help today.`;

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("AI service is not configured");
    }

    console.log("Processing healthcare chat request with", messages.length, "messages");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: HEALTHCARE_SYSTEM_PROMPT },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Service is busy. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Service unavailable. Please try again later." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Failed to get AI response" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Streaming response from AI gateway");
    
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Healthcare chat error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
