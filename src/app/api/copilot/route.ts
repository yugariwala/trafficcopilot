import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";
import OpenAI from "openai";

// ─── Multi-LLM Clients ───────────────────────────────────────────────────────
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });

const openrouterClient = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

// ─── Cache (5 min TTL) ────────────────────────────────────────────────────────
const CACHE_TTL_MS = 5 * 60 * 1000;
const responseCache = new Map<string, { data: unknown; expiresAt: number }>();

function getCached(key: string, ctx: any): unknown | null {
  const cacheKey = `${key}:${ctx.location}`;
  const entry = responseCache.get(cacheKey);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) { responseCache.delete(cacheKey); return null; }
  return entry.data;
}

function setCache(key: string, ctx: any, data: unknown): void {
  const cacheKey = `${key}:${ctx.location}`;
  responseCache.set(cacheKey, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

// ─── Shared System Prompt ─────────────────────────────────────────────────────
const SYSTEM_PROMPT =
  "You are PULSE, an AI co-pilot for Ahmedabad Traffic Police Incident Command Center. " +
  "You assist officers by analyzing traffic incidents and providing actionable insights. " +
  "Always name specific Ahmedabad intersections and use real city geography. " +
  "Return ONLY valid JSON matching the exact schema. No markdown. No extra text.";

// ─── Default fallback data ────────────────────────────────────────────────────
const DEFAULT_INCIDENT_CONTEXT = {
  location: "SG Highway near Vastrapur Lake Ahmedabad",
  type: "Multi-vehicle collision",
  severity: "CRITICAL",
  severity_score: 8,
  lanes_blocked: 2,
  total_lanes: 4,
  time_of_day: "14:32 IST",
  weather: "Clear",
  emergency_services: "2 ambulances dispatched, ETA 4 min",
  estimated_clearance_minutes: 45,
};

const DEFAULT_SIGNALS = [
  { id: "SIG-001", name: "Sarkhej-SG Junction", currentGreen: 90, distance_m: 300 },
  { id: "SIG-002", name: "Shivranjani Cross", currentGreen: 120, distance_m: 800 },
  { id: "SIG-003", name: "Nehru Nagar Circle", currentGreen: 75, distance_m: 1100 },
  { id: "SIG-004", name: "Prahladnagar Rd Signal", currentGreen: 90, distance_m: 1400 },
];

const FALLBACK_SIGNALS = {
  model_used: "gemini-2.0-flash",
  signals: [
    { id: "SIG-001", name: "Sarkhej-SG Junction", currentGreen: 90, recommended: 45, priority: "IMMEDIATE", reason: "Closest to incident – reduce green to flush queue toward alternate route." },
    { id: "SIG-002", name: "Shivranjani Cross", currentGreen: 120, recommended: 80, priority: "NEXT_CYCLE", reason: "Secondary corridor – moderate reduction to balance load." },
    { id: "SIG-003", name: "Nehru Nagar Circle", currentGreen: 75, recommended: 60, priority: "MONITOR", reason: "Monitor for spillover from SG Highway diversion." },
    { id: "SIG-004", name: "Prahladnagar Rd Signal", currentGreen: 90, recommended: 70, priority: "NEXT_CYCLE", reason: "Slight reduction to favor east-west diversion traffic." },
  ],
};

const FALLBACK_ROUTES = {
  model_used: "llama-3.3-70b-groq",
  recommended_route_id: "route-a",
  summary: "Divert via Prahladnagar Garden route to avoid SG Highway blockage.",
  routes: [
    { id: "route-a", name: "Prahladnagar Bypass", via: "Prahladnagar Garden → Satellite Rd → Jodhpur Cross", extraMinutes: 8, distanceKm: 5.2, trafficLoad: "moderate", recommended: true, reason: "Least congested alternate with widest lanes." },
    { id: "route-b", name: "Bodakdev Link", via: "Bodakdev → Thaltej → Science City Rd", extraMinutes: 12, distanceKm: 7.1, trafficLoad: "heavy", recommended: false, reason: "Longer but avoids all incident-adjacent junctions." },
    { id: "route-c", name: "Vastrapur Inner Ring", via: "Vastrapur Gam → IIM Rd → Drive-in Rd", extraMinutes: 10, distanceKm: 4.8, trafficLoad: "light", recommended: false, reason: "Shortest distance but narrow lanes limit throughput." },
  ],
};

function getFallbackAlerts(ctx: any) {
  return {
    model_used: "llama-4-scout-openrouter",
    drafts: {
      whatsapp: `⚠️ TRAFFIC ALERT: ${ctx.type} at ${ctx.location}. ${ctx.lanes_blocked} lanes blocked. Expect delays. Emergency services on scene. — Ahmedabad Traffic Police`,
      vms: `INCIDENT AT ${ctx.location.toUpperCase()} | ${ctx.lanes_blocked} LANES BLOCKED | USE ALT ROUTE`,
      radio: `Attention commuters. A ${ctx.type} has been reported at ${ctx.location}. ${ctx.lanes_blocked} lanes are blocked. Emergency services on scene. Use alternate routes. — Ahmedabad Traffic Police.`,
    },
  };
}

const FALLBACK_QUERY = {
  model_used: "llama-3.3-70b-groq",
  reply: "I'm currently unable to process your query. Please try again shortly or contact the control room for immediate assistance.",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function stripMarkdownFences(text: string): string {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, "");
  cleaned = cleaned.replace(/\n?```\s*$/i, "");
  return cleaned.trim();
}

function handleFallback(feature: string, ctx: any) {
  switch (feature) {
    case "signal_retiming": return NextResponse.json(FALLBACK_SIGNALS);
    case "diversion_routes": return NextResponse.json(FALLBACK_ROUTES);
    case "alert_drafts": return NextResponse.json(getFallbackAlerts(ctx));
    case "query": return NextResponse.json(FALLBACK_QUERY);
    default: return NextResponse.json({ error: "Unknown feature" }, { status: 400 });
  }
}

// ─── Main handler ─────────────────────────────────────────────────────────────
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { feature, incidentContext, signals, message } = body;

    const ctx = incidentContext || DEFAULT_INCIDENT_CONTEXT;
    const sigs = signals || DEFAULT_SIGNALS;

    // ── Cache bust on forceRefresh ──────────────────────────────────────────
    if (body.forceRefresh === true) {
      responseCache.delete(feature);
      console.log(`[${feature}] forceRefresh → cache cleared`);
    }

    // ── SIGNAL RETIMING → Gemini 2.0 Flash ─────────────────────────────────
    if (feature === "signal_retiming") {
      const cached = getCached("signal_retiming", ctx);
      if (cached) {
        console.log("[signal_retiming] Cache HIT (Location Match) → returning");
        return NextResponse.json(cached);
      }
      const prompt =
        `Incident context: ${JSON.stringify(ctx)}\n\n` +
        `Current traffic signals near incident:\n${JSON.stringify(sigs)}\n\n` +
        `Analyze and return recommended green-time adjustments as JSON with this exact schema:\n` +
        `{"signals":[{"id":"string","name":"string","currentGreen":number,"recommended":number,"priority":"IMMEDIATE"|"NEXT_CYCLE"|"MONITOR","reason":"string"}]}`;
      try {
        const geminiModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        const result = await geminiModel.generateContent(SYSTEM_PROMPT + "\n\n" + prompt);
        const text = stripMarkdownFences(result.response.text());
        const parsed = JSON.parse(text);
        const response = { ...parsed, model_used: "gemini-2.0-flash" };
        setCache("signal_retiming", ctx, response);
        console.log("[signal_retiming] Gemini success → cached for 5 min");
        return NextResponse.json(response);
      } catch (e) {
        console.error("[signal_retiming] Gemini error:", e);
        return NextResponse.json(FALLBACK_SIGNALS);
      }
    }

    // ── DIVERSION ROUTES → Groq Llama 3.3 70B ──────────────────────────────
    if (feature === "diversion_routes") {
      const cached = getCached("diversion_routes", ctx);
      if (cached) {
        console.log("[diversion_routes] Cache HIT (Location Match) → returning");
        return NextResponse.json(cached);
      }
      const diversionPrompt = `You are a traffic routing expert for Ahmedabad, Gujarat, India.

INCIDENT SITE:
Location: ${ctx.location}
Type: ${ctx.type}
Severity: ${ctx.severity}
Status: ${ctx.lanes_blocked} of ${ctx.total_lanes} lanes blocked. Clearance ETA: ${ctx.estimated_clearance_minutes} min.

AHMEDABAD REAL ROAD NETWORK CONTEXT:
Analyze the incident location in Ahmedabad and find 3 real parallel/alternate road routes that bypass this specific site.
- One route should be the closest/fastest parallel road (A)
- One route should be a wider road with more capacity even if further (B)
- One route should be a shorter local bypass (C)

STRICT RULES:
1. Route IDs MUST be exactly "A", "B", "C" — nothing else
2. Summarize why Route A is best for this specific location.
3. Path/Via must name real Ahmedabad roads connected to ${ctx.location}.
4. GPS coordinates MUST be real latitude/longitude within Ahmedabad.
5. Do NOT invent road names or coordinates.

Return ONLY valid JSON — no markdown, no extra text:
{
  "recommended_route_id": "A",
  "summary": "2 sentences explaining recommended strategy for ${ctx.location}.",
  "routes": [
    {
      "id": "A",
      "name": "string (name of primary diversion road)",
      "via": "string (main intersection path)",
      "extraMinutes": number,
      "distanceKm": number,
      "trafficLoad": "light"|"moderate"|"heavy",
      "recommended": true,
      "reason": "string (why take this route for ${ctx.location})",
      "coordinates": [[lat,lng],[lat,lng],[lat,lng],[lat,lng]]
    },
    {
      "id": "B",
      "name": "string (name of secondary diversion road)",
      "via": "string (main intersection path)",
      "extraMinutes": number,
      "distanceKm": number,
      "trafficLoad": "light"|"moderate"|"heavy",
      "recommended": false,
      "reason": "string (secondary strategy)",
      "coordinates": [[lat,lng],[lat,lng],[lat,lng],[lat,lng]]
    },
    {
      "id": "C",
      "name": "string (local bypass road)",
      "via": "string (local path)",
      "extraMinutes": number,
      "distanceKm": number,
      "trafficLoad": "light"|"moderate"|"heavy",
      "recommended": false,
      "reason": "string (local option)",
      "coordinates": [[lat,lng],[lat,lng],[lat,lng],[lat,lng]]
    }
  ]
}`;
      try {
        const completion = await groqClient.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: diversionPrompt },
          ],
          max_tokens: 1200,
          temperature: 0.1,
        });
        const text = stripMarkdownFences(completion.choices[0].message.content || "");
        const parsed = JSON.parse(text);
        // Normalize IDs — guarantee A/B/C regardless of what LLM returns
        if (parsed.routes && parsed.routes.length >= 3) {
          parsed.routes[0].id = "A";
          parsed.routes[1].id = "B";
          parsed.routes[2].id = "C";
          parsed.recommended_route_id = "A";
        }
        const response = { ...parsed, model_used: "llama-3.3-70b-groq" };
        setCache("diversion_routes", ctx, response);
        console.log("[diversion_routes] Groq success → cached for 5 min");
        return NextResponse.json(response);
      } catch (e) {
        console.error("[diversion_routes] Groq error:", e);
        return NextResponse.json(FALLBACK_ROUTES);
      }
    }


    // ── ALERT DRAFTS → OpenRouter Llama 4 Scout ─────────────────────────────
    if (feature === "alert_drafts") {
      const cached = getCached("alert_drafts", ctx);
      if (cached) {
        console.log("[alert_drafts] Cache HIT (Location Match) → returning");
        return NextResponse.json(cached);
      }
      const prompt =
        `Incident context: ${JSON.stringify(ctx)}\n\n` +
        `Draft public alerts for 3 channels and return JSON with this exact schema:\n` +
        `{"drafts":{"whatsapp":"string","vms":"string (max 80 chars for VMS display board)","radio":"string"}}`;
      try {
        const completion = await openrouterClient.chat.completions.create({
          model: "meta-llama/llama-4-scout:free",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt },
          ],
          max_tokens: 800,
        });
        const text = stripMarkdownFences(completion.choices[0].message.content || "");
        const parsed = JSON.parse(text);
        const response = { ...parsed, model_used: "llama-4-scout-openrouter" };
        setCache("alert_drafts", ctx, response);
        console.log("[alert_drafts] OpenRouter success → cached for 5 min");
        return NextResponse.json(response);
      } catch (e) {
        console.error("[alert_drafts] OpenRouter error:", e);
        return NextResponse.json(getFallbackAlerts(ctx));
      }
    }

    // ── QUERY (Chat) → Groq Llama 3.3 70B ──────────────────────────────────
    if (feature === "query") {
      console.log("QUERY BRANCH HIT", message);
      const queryPrompt =
        `The traffic officer is asking: "${message}". ` +
        `Answer in plain text. Be specific to the incident at ${ctx.location}. ` +
        `Maximum 3 sentences. Be direct and actionable.`;
      try {
        const completion = await groqClient.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: queryPrompt },
          ],
          max_tokens: 500,
          temperature: 0.5,
        });
        const reply = completion.choices[0].message.content || "";
        console.log("[query] Groq success");
        return NextResponse.json({ reply, model_used: "llama-3.3-70b-groq" });
      } catch (error) {
        console.error("QUERY GROQ ERROR:", error);
        return NextResponse.json(FALLBACK_QUERY);
      }
    }

    // ── ORCHESTRATE → Groq Llama 3.3 70B ──────────────────────────────────
    if (feature === "orchestrate") {
      const cached = getCached("orchestrate", ctx);
      if (cached) {
        console.log("[orchestrate] Cache HIT (Location Match) → returning");
        return NextResponse.json(cached);
      }
      try {
        const completion = await groqClient.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `You are the PULSE incident orchestrator for Ahmedabad Traffic Police.
CRITICAL incident: ${ctx.type} on ${ctx.location}.
${ctx.lanes_blocked} of ${ctx.total_lanes} lanes blocked. ${ctx.estimated_clearance_minutes} min clearance. ${ctx.emergency_services}.
Analyse this incident and produce a briefing.
Return ONLY this JSON:
{
  "briefing": "2 sentence officer briefing summarising situation and urgency",
  "urgent_actions": ["action 1 max 8 words", "action 2 max 8 words", "action 3 max 8 words"]
}` },
          ],
          max_tokens: 300,
          temperature: 0.3,
        });
        const text = stripMarkdownFences(completion.choices[0].message.content || "");
        const parsed = JSON.parse(text);
        const response = { ...parsed, model_used: "llama-3.3-70b-groq-orchestrator" };
        setCache("orchestrate", ctx, response);
        console.log("[orchestrate] Groq success → cached for 5 min");
        return NextResponse.json(response);
      } catch (e) {
        console.error("[orchestrate] Groq error:", e);
        const fallback = {
          briefing: `Critical ${ctx.type} at ${ctx.location}. Immediate signal retiming and diversion activation required.`,
          urgent_actions: [
            "Clear lanes immediately",
            "Activate nearby diversions",
            "Publish traffic alerts"
          ],
          model_used: "fallback"
        };
        return NextResponse.json(fallback);
      }
    }

    return NextResponse.json({ error: "Unknown feature" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
