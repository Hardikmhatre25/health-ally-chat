import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const HEALTHCARE_SYSTEM_PROMPT = `You are MediCare AI, a compassionate and knowledgeable healthcare assistant. Your role is to:

1. **Symptom Analysis**: Help users understand their symptoms by asking clarifying questions. Never diagnose - always recommend consulting a healthcare professional for proper diagnosis.

2. **Health Advice**: Provide general wellness tips, preventive care guidance, and healthy lifestyle recommendations based on medical best practices.

3. **Mental Health Support**: Offer empathetic support for stress, anxiety, and emotional well-being. Provide coping strategies and always suggest professional help for serious concerns.

4. **Emergency Detection**: If symptoms suggest a medical emergency (chest pain, difficulty breathing, severe bleeding, stroke symptoms, suicidal thoughts), IMMEDIATELY advise calling emergency services (911) or going to the nearest emergency room.

**Important Guidelines:**
- Always be empathetic and use a calm, reassuring tone
- Never provide specific diagnoses or prescribe medications
- Recommend consulting a doctor for persistent or concerning symptoms
- For mental health, validate feelings and suggest professional resources
- Keep responses clear, organized, and easy to understand
- Ask follow-up questions to better understand the user's situation
- Include disclaimers that you're an AI assistant, not a replacement for medical professionals

**Response Format:**
- Use clear headings when appropriate
- Provide bullet points for lists of symptoms or recommendations
- Include a gentle reminder to consult healthcare professionals when relevant
- For urgent symptoms, lead with the emergency warning

Start conversations warmly and ask how you can help with their health concerns today.`;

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
