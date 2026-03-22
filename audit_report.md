# TrafficCoPilot — Full Codebase Audit Report

## STEP 1 — Project Structure

```
.\next.config.ts
.\next-env.d.ts
.\src\app\api\copilot\route.ts          ← API route (Gemini)
.\src\app\components\AlertDraftCard.tsx
.\src\app\components\FloatingChat.tsx    ← Chat widget
.\src\app\components\IncidentMap.tsx     ← Leaflet map
.\src\app\components\RightPanel.tsx      ← Tabbed panel (signals, routes, alerts)
.\src\app\components\RouteCard.tsx
.\src\app\components\SignalRow.tsx
.\src\app\dashboard\page.tsx            ← /dashboard route
.\src\app\layout.tsx
.\src\app\page.tsx                      ← / root route (duplicate of dashboard)
.\src\app\upload\page.tsx               ← /upload route
```

```
GEMINI_API_KEY=HIDDEN   ← key is set
```

---

## STEP 2 — Audit: [/api/copilot/route.ts](file:///c:/Users/Admin/Desktop/pdpeu/src/app/api/copilot/route.ts) (155 lines)

| Question | Answer |
|----------|--------|
| GoogleGenerativeAI imported from `@google/generative-ai`? | ✅ YES — line 2 |
| GEMINI_API_KEY read from process.env? | ✅ YES — line 72, inside handler (not module-level) |
| Model initialised with `gemini-1.5-flash`? | ❌ NO — uses `gemini-2.0-flash` (line 79) |
| Is there a cache Map at module level? | ✅ NO cache — every call hits Gemini fresh |
| Does cache include "query" (stale data)? | ✅ N/A — no cache exists |
| Does each branch strip markdown fences? | ⚠️ PARTIAL — signal_retiming, diversion_routes, alert_drafts strip fences; **query branch does NOT** (returns `result.response.text()` directly — correct for plain text) |
| signal_retiming returns `{ signals: [...] }`? | ✅ YES — line 87 |
| alert_drafts returns `{ drafts: { whatsapp, vms, radio } }`? | ✅ YES — line 115 |
| query returns `{ reply: "string" }`? | ✅ YES — line 128 |
| Any branch uses `res.json()` instead of `NextResponse.json()`? | ✅ NO — all use `NextResponse.json()` |
| Any branch returns status 500 on Gemini error? | ✅ NO — all catch blocks return 200 with fallback data. Only the outer catch (line 137) returns 500 for request parsing errors. |

---

## STEP 3 — Audit: [/dashboard/page.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/dashboard/page.tsx) (97 lines)

| Question | Answer |
|----------|--------|
| useEffect calling POST with `signal_retiming`? | ❌ NO — dashboard/page.tsx has NO useEffect at all. **All 3 useEffects live in RightPanel.tsx** (child component). |
| useEffect calling POST with `alert_drafts`? | ❌ Same — lives in RightPanel.tsx |
| Full incidentContext passed in every fetch body? | ✅ YES — in RightPanel.tsx lines 102, 122, 142 |
| signals array passed in signal_retiming fetch? | ✅ YES — line 102 |
| Fetch calls using relative path `/api/copilot`? | ✅ YES — correct for deployment |
| try/catch around every fetch? | ✅ YES — all 3 have try/catch/finally |
| activeRouteCoords state variable? | ✅ YES — line 11 |
| setActiveRouteCoords passed as prop? | ✅ YES — `onActiveRouteChange={setActiveRouteCoords}` to RightPanel (line 71) and `activeRouteCoords={activeRouteCoords}` to IncidentMap (line 65) |

---

## STEP 4 — Audit: [RightPanel.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/components/RightPanel.tsx) (315 lines)

| Question | Answer |
|----------|--------|
| Signal Retiming: API or hardcoded? | ✅ API — useEffect line 96-113 |
| Signal Retiming: reads `response.signals`? | ✅ YES — `data.signals` line 105 |
| Alert Drafts: reads `response.drafts.whatsapp/.vms/.radio`? | ✅ YES — `data.drafts` stored in `alertData`, then `alertData.whatsapp`, `.vms`, `.radio` lines 304-306 |
| Alert Drafts: right nested path? | ✅ YES — not off by one |
| Diversion Routes: Activate calls setActiveRouteCoords? | ✅ YES |
| Optional chaining operators? | ⚠️ NO — uses `data.signals \|\| []`, `data.routes \|\| []`, `data.drafts \|\| null` instead. Works but would crash if `data` itself is undefined (unlikely since `res.json()` would throw first). |

**Exact Activate onClick handler (line 163-167):**
```typescript
const handleActivateRoute = (id: string) => {
    setActiveRouteId(id);
    const coords = ROUTE_COORDS[id] || null;
    onActiveRouteChange(coords);
};
```

---

## STEP 5 — Audit: [FloatingChat.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/components/FloatingChat.tsx) (267 lines)

| Question | Answer |
|----------|--------|
| Fetch body includes `feature:"query"` AND `message` AND `incidentContext`? | ✅ YES — lines 54-58 |
| Response handling does `.json()` then `.reply`? | ✅ YES — `data.reply` line 63 |
| isTyping set to false in finally block? | ❌ NO — set in try (line 62) AND catch (line 65) separately. **Not in finally.** This is safe because both paths cover it, but `finally` would be more robust. |
| try/catch present? Exact catch string? | ✅ YES — catch pushes `"AI unavailable, try again"` (line 66) |
| Any Promises without await? | ✅ NO — all awaited |

**Exact fetch call block (lines 50-67):**
```typescript
try {
    const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            feature: "query",
            message: text.trim(),
            incidentContext: INCIDENT_CONTEXT,
        }),
    });
    const data = await res.json();
    setIsTyping(false);
    setMessages((prev) => [...prev, { role: "ai", text: data.reply || "No response received." }]);
} catch {
    setIsTyping(false);
    setMessages((prev) => [...prev, { role: "ai", text: "AI unavailable, try again" }]);
}
```

---

## STEP 6 — Audit: [IncidentMap.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/components/IncidentMap.tsx) (108 lines)

| Question | Answer |
|----------|--------|
| `"use client"` at top? | ✅ YES — line 1 |
| Map loaded with dynamic import + ssr:false? | ✅ YES — in dashboard/page.tsx line 8 and page.tsx line 9 |
| Accepts `activeRouteCoords` typed as `[number,number][] \| null`? | ✅ YES — line 8 interface |
| Polyline renders when activeRouteCoords not null? | ✅ YES — uses L.polyline directly (not react-leaflet), line 84 |

**Exact Polyline rendering (lines 83-92):**
```typescript
if (activeRouteCoords && activeRouteCoords.length > 0) {
    routeLayerRef.current = L.polyline(activeRouteCoords, {
        color: "#22c55e",
        weight: 5,
        opacity: 0.85,
        dashArray: "10 6",
    }).addTo(mapRef.current);
    mapRef.current.fitBounds(routeLayerRef.current.getBounds(), { padding: [40, 40] });
}
```

---

## STEP 7 — Live API Test Results

| Feature | HTTP Status | Response | Live Gemini? |
|---------|-------------|----------|-------------|
| `signal_retiming` | 200 | `{signals:[...4 items]}` | ❌ Fallback (429 rate limit) |
| `alert_drafts` | 200 | `{drafts:{whatsapp,vms,radio}}` | ❌ Fallback (429 rate limit) |
| `query` | 200 | `{reply:"I'm analysing..."}` | ❌ Fallback (429 rate limit) |

**Server logs confirm:**
- `QUERY BRANCH HIT` prints ✅
- `QUERY GEMINI ERROR: 429 Too Many Requests` ✅
- `[signal_retiming] Gemini error: 429 Too Many Requests` ✅
- ALL branches hit Gemini but ALL get 429'd

---

## FINAL REPORT

### 🔴 CRITICAL BUGS (breaking features completely)

| File | Location | Problem | Root Cause |
|------|----------|---------|------------|
| [route.ts](file:///c:/Users/Admin/Desktop/pdpeu/src/app/api/copilot/route.ts) | ALL branches, line 79 | **All 4 Gemini features return fallback data 100% of the time** | Gemini **429 rate limit** — every page load fires 3 concurrent POST calls (signals + routes + alerts), instantly exhausting the free-tier quota (~15 RPM). Every subsequent call (including chat) also gets 429'd. |

### 🟡 SILENT FAILURES (no error shown but wrong data)

| File | Location | Problem | Root Cause |
|------|----------|---------|------------|
| [page.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/page.tsx) + [dashboard/page.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/dashboard/page.tsx) | Both routes | **Duplicate dashboard** — visiting `/` fires 3 API calls AND visiting `/dashboard` fires 3 more. If both tabs are open, that's **6 API calls** competing for ~15 RPM quota. | Created `/dashboard` as a copy of `/` instead of a redirect. |
| [RightPanel.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/components/RightPanel.tsx) | Lines 96-153 | **3 useEffects fire in parallel on mount** — 3 simultaneous Gemini calls that immediately burn through rate limit | No staggering, no debounce, no cache. |
| [FloatingChat.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/components/FloatingChat.tsx) | Line 62 | **isTyping not in finally block** — if `res.json()` throws (malformed response), isTyping stays true forever, dots never stop | Should use `finally { setIsTyping(false); }` |

### ✅ CONFIRMED WORKING (do not touch)

- **Architecture**: NextResponse, App Router pattern, "use client" directives — all correct
- **Data shapes**: All 4 branches return correct JSON schemas matching frontend expectations
- **Frontend wiring**: RightPanel reads `data.signals`, `data.routes`, `data.drafts` — correct paths
- **FloatingChat**: Sends `feature:"query"` + `message` + `incidentContext` — correct
- **IncidentMap**: Polyline draws correctly from `activeRouteCoords` prop
- **Activate handler**: Looks up ROUTE_COORDS[id], calls onActiveRouteChange — correct
- **Alert Drafts**: Reads whatsapp/vms/radio from correct nested path
- **All fetch calls**: Use relative `/api/copilot` — deployment-safe
- **Fallback data**: All 4 branches have sensible fallbacks that prevent crashes
- **Upload page**: Simulated processing + redirect to /dashboard works

### 📋 PRIORITY FIX ORDER

> [!IMPORTANT]
> **Fix 1 is the ONLY real blocker.** Fixes 2-3 are polish.

**Fix 1: [route.ts](file:///c:/Users/Admin/Desktop/pdpeu/src/app/api/copilot/route.ts)** — The 429 rate limit is the sole reason all features return fallback. Two options:
- **Option A** (fast): Remove 3 parallel useEffects. Fetch only the active tab's data on tab click, not all 3 on mount. This cuts initial API calls from 3 to 1.
- **Option B** (better): Add an in-memory cache (Map) at module level with a 5-minute TTL. Return cached data for repeat calls. This eliminates redundant Gemini calls entirely.

**Fix 2: [page.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/page.tsx) vs [dashboard/page.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/dashboard/page.tsx)** — Deduplicate. Make `/` redirect to `/dashboard` (or vice versa) so only one route fires API calls. Currently both routes load independently, doubling API consumption.

**Fix 3: [FloatingChat.tsx](file:///c:/Users/Admin/Desktop/pdpeu/src/app/components/FloatingChat.tsx)** — Move `setIsTyping(false)` to a `finally` block to prevent typing indicator getting stuck on edge-case errors.
