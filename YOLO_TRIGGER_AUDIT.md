# YOLO → LLM Trigger Audit Report

**Date:** 2026-03-22 07:35 IST  
**Audit type:** Read-only — no code changes made  
**Files read:** upload/page.tsx, dashboard/page.tsx, RightSidebar.tsx, IncidentMap.tsx

---

## Flow Expected

```
Upload image → YOLO detects accident → random Ahmedabad location assigned →
sessionStorage → /dashboard → map shows new red marker →
ALL 4 LLM features re-fire with new location context →
Signals/Routes/Alerts show data for the YOLO-detected location
Chat responds to new incident location
```

---

## Flow Actual (Step by Step)

### Upload → sessionStorage ✅ WORKS
1. User uploads image → `startAnalysis()` → `POST /api/yolo` with FormData ✅
2. `yoloData.detected === true && confidence >= 0.5` → enters detected branch ✅
3. Fetches random Supabase incident → picks random from 6 rows ✅
4. `sessionStorage.setItem('yolo_detection', JSON.stringify({...}))` ✅
   - Contains: `detected, confidence, location_name, lat, lng, incident_id, type, severity, annotated_frame` ✅
5. `router.push('/dashboard')` ✅
6. If `detected === false` → shows "No Incident Detected" UI ✅

### Dashboard sessionStorage read ✅ WORKS
```typescript
// dashboard/page.tsx lines 44–63
useEffect(() => {
  const stored = sessionStorage.getItem('yolo_detection');
  if (stored) {
    const detection = JSON.parse(stored);
    if (detection.detected) {
      setYoloResult({ detected: true, confidence: detection.confidence });
      setYoloStatus('online');
      setNewIncidentMarker({
        lat: detection.lat,
        lng: detection.lng,
        location_name: detection.location_name,
        confidence: detection.confidence,
        type: detection.type,
      });
    }
    sessionStorage.removeItem('yolo_detection');
  }
}, []);
```
Sets: `yoloResult` ✅, `yoloStatus("online")` ✅, `newIncidentMarker` ✅

### Map shows new marker ✅ WORKS
- `<IncidentMap newIncidentMarker={newIncidentMarker} />` passed correctly ✅
- `CircleMarker` red dot rendered at `[lat, lng]` ✅
- Tooltip shows "YOLO DETECTED", location name, confidence% ✅
- Auto-zoom: `mapRef.current.setView([lat, lng], 15)` ✅

### LLM Features re-fire after YOLO ❌ DOES NOT WORK

**RightSidebar.tsx — 3 `useEffect`s, all with `[]` dependency:**
```typescript
// RightSidebar.tsx lines 111–123
useEffect(() => {
  fetchSignals();  // fires immediately at T+0
}, []);            // ← ONLY on component mount, NEVER again

useEffect(() => {
  const t = setTimeout(() => fetchRoutes(), 1000);  // T+1s
  return () => clearTimeout(t);
}, []);            // ← ONLY on component mount, NEVER again

useEffect(() => {
  const t = setTimeout(() => fetchAlerts(), 2000);  // T+2s
  return () => clearTimeout(t);
}, []);            // ← ONLY on component mount, NEVER again
```

**The `INCIDENT_CONTEXT` is a hardcoded constant at the top of RightSidebar.tsx (lines 13–24):**
```typescript
const INCIDENT_CONTEXT = {
  location: "SG Highway near Vastrapur Lake, Ahmedabad",
  type: "Multi-vehicle collision",
  severity: "CRITICAL",
  severity_score: 8,
  lanes_blocked: 2,
  total_lanes: 4,
  time_of_day: "14:32 IST",
  weather: "Clear",
  emergency_services: "2 ambulances dispatched, ETA 4 min",
  estimated_clearance_minutes: 45
};
```
This is **never updated** — not a state, not a prop. Always the same SG Highway hardcoded context.

**RightSidebar accepts ZERO props related to YOLO:**
```typescript
interface RightSidebarProps {
  onActiveRouteChange: (coords: [number, number][]) => void;
  // ← no incidentContext, no refreshTrigger, no yoloDetection
}
```

---

## What IS Connected (Working)

| Item | Status |
|---|---|
| Image upload → YOLO POST `/api/yolo` | ✅ Working |
| YOLO result → sessionStorage `"yolo_detection"` | ✅ Working |
| sessionStorage → dashboard read on mount | ✅ Working |
| `newIncidentMarker` → red `CircleMarker` on map | ✅ Working |
| Map auto-zoom to detected location | ✅ Working |
| YOLO badge "Online" / "Detecting..." in header | ✅ Working |
| ACCIDENT DETECTED banner in header | ✅ Working |
| Simulate YOLO button → real FastAPI `/detect-simulate` | ✅ Working |
| All 4 LLM endpoints individually (tested) | ✅ All return 200 with real AI data |
| orchestrate → Groq → returns briefing + urgent_actions | ✅ `200 OK` |
| signal_retiming → Gemini → returns 4 signal timings | ✅ `200 OK` |
| diversion_routes → Groq → returns 3 routes | ✅ `200 OK` |
| alert_drafts → OpenRouter → returns WhatsApp/VMS/Radio | ✅ `200 OK` |

---

## What Is NOT Connected (Gaps)

| Gap | Impact |
|---|---|
| `RightSidebar` does not accept `incidentContext` prop | LLM features always use hardcoded SG Highway context, never the YOLO-detected location |
| `RightSidebar` does not accept `refreshTrigger` prop | LLM features fire only once on mount, never re-fire after YOLO detection |
| `dashboard/page.tsx` does not pass any YOLO data to `<RightSidebar>` | No way for RightSidebar to know YOLO detected anything |
| `INCIDENT_CONTEXT` is a hardcoded constant, not state | Even if re-triggered, the location would still be "SG Highway" not the random Supabase location |
| No `orchestrate` call after YOLO detection on dashboard | Orchestrate briefing never updates to reflect the detected incident |
| `LeftSidebar` incident summary still shows hardcoded data | Does not update to show YOLO-detected location |

---

## Root Cause

**There is zero wiring between the YOLO detection result and the 3 RightSidebar LLM fetches.**

When `newIncidentMarker` is set in `dashboard/page.tsx`, it is only passed to `<IncidentMap>`. `<RightSidebar>` receives no signal that YOLO fired. The 3 `useEffect([], [])` hooks in RightSidebar already ran when the component first mounted — they will **never run again** unless the component re-mounts.

The `INCIDENT_CONTEXT` in RightSidebar is a module-level constant. Even if the 3 fetches somehow re-ran, they would still send the hardcoded "SG Highway" location — they would not use the random Supabase location that YOLO detected.

---

## Fix Required

### File 1: `dashboard/page.tsx`

Add a `refreshTrigger` state counter. Increment it when YOLO detects an incident. Pass both `incidentContext` (built from detection) and `refreshTrigger` to `<RightSidebar>`.

```typescript
// Add state:
const [refreshTrigger, setRefreshTrigger] = useState(0);
const [incidentContext, setIncidentContext] = useState(DEFAULT_INCIDENT_CONTEXT);

// In the sessionStorage useEffect, after setting newIncidentMarker:
setIncidentContext({
  location: detection.location_name,
  type: detection.type,
  severity: detection.severity,
  // ... etc
});
setRefreshTrigger(prev => prev + 1);

// Also in handleSimulateYolo, after setting newIncidentMarker:
setIncidentContext({ location: random.location_name, type: random.type, ... });
setRefreshTrigger(prev => prev + 1);

// Pass to RightSidebar:
<RightSidebar
  onActiveRouteChange={setActiveRouteCoords}
  incidentContext={incidentContext}
  refreshTrigger={refreshTrigger}
/>
```

### File 2: `RightSidebar.tsx`

Accept `incidentContext` and `refreshTrigger` props. Change `useEffect` deps from `[]` to `[refreshTrigger]`. Replace hardcoded `INCIDENT_CONTEXT` with the prop.

```typescript
interface RightSidebarProps {
  onActiveRouteChange: (coords: [number, number][]) => void;
  incidentContext?: typeof DEFAULT_INCIDENT_CONTEXT;  // ← add
  refreshTrigger?: number;                             // ← add
}

// Use prop instead of constant:
body: JSON.stringify({ feature: "signal_retiming", incidentContext: incidentContext || INCIDENT_CONTEXT, ... })

// Change deps:
useEffect(() => { fetchSignals(); }, [refreshTrigger]); // ← re-fires on YOLO
useEffect(() => { const t = setTimeout(() => fetchRoutes(), 1000); return () => clearTimeout(t); }, [refreshTrigger]);
useEffect(() => { const t = setTimeout(() => fetchAlerts(), 2000); return () => clearTimeout(t); }, [refreshTrigger]);
```

---

## Priority Fix Order

| # | Fix | File | What to change |
|---|---|---|---|
| 1 | 🔴 Add `refreshTrigger` state + `incidentContext` state to dashboard | `dashboard/page.tsx` | New state + populate from sessionStorage + Simulate + pass to RightSidebar |
| 2 | 🔴 Accept `refreshTrigger` + `incidentContext` props in RightSidebar | `RightSidebar.tsx` | Add to interface + replace constant + change `useEffect` deps |
| 3 | 🟡 Call orchestrate on YOLO trigger | `dashboard/page.tsx` | `POST /api/copilot {feature:"orchestrate"}` after YOLO detected, show briefing |

---

## API Tests (Live, Step 5)

| Endpoint | Status | Model | Notes |
|---|---|---|---|
| `GET http://localhost:8000/health` | ✅ `200 online ready:true` | YOLOv8s | Server running |
| `POST http://localhost:8000/detect-simulate` | ✅ `detected:true, confidence:0.92, trigger_incident:true` | YOLOv8s | Returns correctly |
| `POST /api/copilot orchestrate` | ✅ `200` | llama-3.3-70b-groq-orchestrator | Briefing + 3 urgent_actions |
| `POST /api/copilot signal_retiming` | ✅ `200` | gemini-2.0-flash | 4 signals with timings |
| `POST /api/copilot diversion_routes` | ✅ `200` | llama-3.3-70b-groq | 3 routes with coords |
| `POST /api/copilot alert_drafts` | ✅ `200` | llama-4-scout-openrouter | WhatsApp/VMS/Radio |

---

## Overall YOLO → LLM Status

**[X] PARTIALLY WORKING**

- ✅ YOLO detection → map marker flow: **complete and working**
- ❌ YOLO detection → LLM re-trigger: **NOT wired** — RightSidebar never re-fetches
- ❌ YOLO detected location → LLM context: **NOT wired** — always uses hardcoded "SG Highway"

---

*Audit: read-only, zero code changes made.*  
*TrafficCoPilot · AETRIX 2026 · PDEU Gujarat*
