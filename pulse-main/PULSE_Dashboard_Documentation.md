# PULSE — Dashboard Screen Documentation
### TrafficCoPilot · AI Incident Command System
**AETRIX 2026 · PDEU, Gujarat, India · PS-3 Smart Transportation**

---

> **Dashboard purpose:**
> *The command dashboard is the war-room screen where a traffic control officer manages a live road incident end-to-end — from AI-detected signals to published public alerts — all in one view, in under 60 seconds.*

---

## Table of Contents

1. [Dashboard Overview](#1-dashboard-overview)
2. [Screen Layout Architecture](#2-screen-layout-architecture)
3. [Top Alert Bar](#3-top-alert-bar)
4. [Left Sidebar — Incident Summary Panel](#4-left-sidebar--incident-summary-panel)
5. [Center Panel — Live Map](#5-center-panel--live-map)
6. [Right Sidebar — 4 Tabbed Feature Panels](#6-right-sidebar--4-tabbed-feature-panels)
   - 6.1 [Signal Retiming Tab](#61-signal-retiming-tab)
   - 6.2 [Diversion Routes Tab](#62-diversion-routes-tab)
   - 6.3 [Injury Report Tab](#63-injury-report-tab)
   - 6.4 [Alert Drafts Tab](#64-alert-drafts-tab)
7. [Floating Chat Widget](#7-floating-chat-widget)
8. [APIs Used](#8-apis-used)
9. [Map Libraries & Tiles](#9-map-libraries--tiles)
10. [State Management](#10-state-management)
11. [Data Flow — End to End](#11-data-flow--end-to-end)
12. [Component List](#12-component-list)
13. [Mock Data Reference](#13-mock-data-reference)
14. [Animations & Interactions](#14-animations--interactions)
15. [Tech Stack Summary](#15-tech-stack-summary)

---

## 1. Dashboard Overview

The PULSE dashboard is a **3-column command interface** that auto-populates four intelligence panels the moment an incident is detected. It is designed for a single traffic control officer managing a live road incident in Ahmedabad.

### What the dashboard does

| Feature | What it shows | How it works |
|---|---|---|
| Live map | Ahmedabad road network with incident pins, blocked roads, and diversion route | React Leaflet + OpenStreetMap tiles |
| Signal retiming | AI-recommended phase changes for 4 nearest intersections | Gemini API JSON output rendered as table rows |
| Diversion routes | 3 alternate route options with traffic load and activation | NetworkX routing + officer click activation |
| Injury report | AI-estimated casualty count + officer confirmation form | Video analysis output + editable form |
| Alert drafts | Ready-to-publish text for WhatsApp, VMS sign, and radio | Gemini API generating 3 alert formats |
| Officer chat | Conversational Q&A about the live incident | Multi-turn Gemini API with incident context |

### Core design principle

> Most traffic tools give officers **data**. PULSE gives officers **decisions**.

Every panel shows a specific, actionable recommendation — not raw numbers. The officer approves and acts. The AI handles the cognitive synthesis.

---

## 2. Screen Layout Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                        TOP ALERT BAR (full width)                    │
│  🔴 INCIDENT ACTIVE | SG Highway, Sarkhej Rd | CRITICAL 8/10 | timer │
├────────────────┬─────────────────────────────┬───────────────────────┤
│                │                             │                       │
│  LEFT SIDEBAR  │     CENTER — LIVE MAP       │   RIGHT SIDEBAR       │
│    (260px)     │        (fluid)              │     (300px)           │
│                │                             │                       │
│ • Incident     │  React Leaflet map          │ Tabs:                 │
│   summary      │  OpenStreetMap tiles        │ • Signal Retiming     │
│ • Casualty     │                             │ • Diversion Routes    │
│   stats        │  Markers:                   │ • Injury Report       │
│ • Response     │  🔴 Accident pin            │ • Alert Drafts        │
│   checklist    │  🟠 Congestion pin          │                       │
│ • Officer      │  🟢 Safe zone pin           │                       │
│   override     │  🔵 CCTV pins              │                       │
│   form         │                             │                       │
│                │  Polylines:                 │                       │
│                │  ━━ Blocked road (red)      │                       │
│                │  ── Diversion (green)       │                       │
│                │                             │                       │
│                │  Floating overlays          │                       │
│                │                             │                       │
├────────────────┴─────────────────────────────┴───────────────────────┤
│              FLOATING CHAT WIDGET (fixed bottom-right)               │
│              Purple circle button → expands to chat panel            │
└──────────────────────────────────────────────────────────────────────┘
```

### CSS layout

```css
/* Page wrapper */
display: flex;
flex-direction: column;
height: 100vh;
background: #f0f4ff;
overflow: hidden;

/* Main body */
display: grid;
grid-template-columns: 260px 1fr 300px;
flex: 1;
overflow: hidden;
gap: 0;
```

### Glassmorphism card style (applied to all cards)

```css
backdrop-filter: blur(16px);
background: rgba(255, 255, 255, 0.72);
border: 1px solid rgba(255, 255, 255, 0.50);
border-radius: 16px;
box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
```

---

## 3. Top Alert Bar

### What it shows

A full-width red glass banner that establishes the incident context immediately when the officer opens the dashboard.

```
🔴 INCIDENT ACTIVE  |  SG Highway, Sarkhej Rd, Ahmedabad  |  [CRITICAL — 8/10]  |  00:07:32  |  🔔3  |  JR
```

### Elements

| Element | Description | Implementation |
|---|---|---|
| Pulsing red dot | Animated indicator — incident is live | `animate-pulse` CSS class, `w-2 h-2 rounded-full bg-red-500` |
| INCIDENT ACTIVE | Bold red label | `font-semibold text-red-600` |
| Location | AI-detected road name | Populated from `incident_data.json` → `location.name` field |
| CRITICAL 8/10 | Severity badge | Red pill — `bg-red-100 text-red-700`, score from `severity_score` field |
| Elapsed timer | Counts up from 00:00:00 | `useEffect` with `setInterval(1000)` updating `mm:ss` display |
| Notification bell | Alert count badge | Static badge with count — future feature for real notifications |
| Officer avatar | Initials circle "JR" | `bg-blue-100 text-blue-700 rounded-full` — logged-in officer name |

### Timer implementation

```typescript
const [elapsed, setElapsed] = useState(0);

useEffect(() => {
  const interval = setInterval(() => {
    setElapsed(prev => prev + 1);
  }, 1000);
  return () => clearInterval(interval);
}, []);

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `00:${m}:${s}`;
};
```

### Data source

```json
// incident_data.json
{
  "location": { "name": "SG Highway near Vastrapur Lake, Ahmedabad" },
  "severity": "CRITICAL",
  "severity_score": 8
}
```

---

## 4. Left Sidebar — Incident Summary Panel

**Width:** 260px  
**Scroll:** Independent vertical scroll  
**Layout:** `flex flex-col gap-3 p-3 overflow-y-auto`

The left sidebar gives the officer a persistent at-a-glance summary of the incident and the current response status. It never changes tabs — it is always visible.

---

### Section 1 — Incident Summary Card

**Purpose:** Show the AI-detected incident details in one glance.

| Field | Value | Source |
|---|---|---|
| Location | SG Highway, Sarkhej Rd | `incident_data.json → location.name` |
| Coordinates | 23.0469, 72.5521 | `incident_data.json → location.lat/lng` |
| Accident type | Multi-vehicle collision | `incident_data.json → type` |
| Severity score | 8/10 (red badge) | `incident_data.json → severity_score` |
| Detected at | 14:32 IST | `incident_data.json → timestamp` |

**Design notes:**
- Coordinates displayed in `font-mono` to feel precise and technical
- Severity score rendered as a red pill badge `bg-red-100 text-red-700`
- "AI Detected" purple badge in header communicates this came from the AI analysis

---

### Section 2 — Casualty Stats (2×2 metric grid)

**Purpose:** Show the AI-estimated casualty count from video analysis at a glance.

| Metric | Value | Color | Source |
|---|---|---|---|
| Injured Persons | 3 | Red (`text-red-500`) | Gemini API video analysis output |
| Vehicles Involved | 2 | Amber (`text-amber-500`) | Gemini API video analysis output |
| Ambulances Needed | 2 | Blue (`text-blue-500`) | Calculated from injured count |
| AI Confidence | 78% | Purple (`text-purple-500`) | Gemini API `confidence` field |

**Card structure:**
```
┌──────────────┬──────────────┐
│     3        │     2        │
│  Injured     │  Vehicles    │
├──────────────┼──────────────┤
│     2        │    78%       │
│ Ambulances   │ AI Confidence│
└──────────────┴──────────────┘
```

**Disclaimer below grid:**  
`"Estimated from video analysis — confirm with field data"` in 10px italic muted text.

---

### Section 3 — Response Checklist

**Purpose:** Show the officer which response actions are complete, in progress, or pending. A real-time status board.

| Step | Label | Default Status | Badge color |
|---|---|---|---|
| 1 | Ambulance dispatched | Done | Green |
| 2 | Signals retimed | In progress | Amber |
| 3 | Diversion active | Pending | Blue |
| 4 | Alert published | Pending | Gray |

**Status badge variants:**

```typescript
const badgeStyles = {
  done:        "bg-green-100 text-green-700",
  "in-progress": "bg-amber-100 text-amber-700",
  pending:     "bg-blue-100  text-blue-700",
  waiting:     "bg-gray-100  text-gray-500",
};
```

**Step rows update dynamically** when the officer clicks Apply All signals, activates a route, or marks an alert as published. The checklist reflects actual app state.

---

### Section 4 — Officer Override Form (collapsible)

**Purpose:** Allow the officer to correct the AI's casualty estimates with confirmed field data. This is a key trust-building feature — the AI assists, but the officer stays in command.

**Implementation:** `shadcn/ui Collapsible` — collapsed by default, opens on click.

**Fields (2×2 number input grid):**

| Field | Placeholder | Type |
|---|---|---|
| Confirmed injured | 3 | `<input type="number">` |
| Fatalities | 0 | `<input type="number">` |
| Ambulances dispatched | 1 | `<input type="number">` |
| Fire engines | 0 | `<input type="number">` |

**On submit:**
1. Updates the casualty stat cards in Section 2
2. Triggers alert draft regeneration in Tab 4
3. Shows green toast: `"Report updated — drafts regenerating..."`
4. Updates Step 4 in Response Checklist to "In progress"

**Why this matters for judges:** Shows human-AI collaboration. The AI gives an estimate, the officer confirms. The system then regenerates all downstream outputs (alert drafts) with the corrected data.

---

## 5. Center Panel — Live Map

**Purpose:** Visual command center. Shows exactly where the incident is, which roads are blocked, and where traffic is being diverted.

### Map library

| Item | Choice | Reason |
|---|---|---|
| Library | React Leaflet | Free, no API key, works with Next.js |
| Tile provider | OpenStreetMap | Free, real Ahmedabad roads |
| Dark tile option | CartoDB dark_matter | Free, war-room aesthetic |
| Light tile option | CartoDB Positron | Free, clean government look |

### Map configuration

```typescript
import { MapContainer, TileLayer, Marker, Polyline, CircleMarker, Popup } from 'react-leaflet';

<MapContainer
  center={[23.0225, 72.5714]}   // Ahmedabad city centre
  zoom={13}
  style={{ height: '100%', width: '100%' }}
  zoomControl={false}           // Custom zoom controls in overlay
>
  <TileLayer
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    attribution="© OpenStreetMap contributors"
  />
```

### Markers

| Type | Color | Coordinates | Popup text |
|---|---|---|---|
| Accident (incident) | Red | `[23.0469, 72.5521]` | "ACCIDENT \| SG Highway \| Critical" |
| Congestion | Orange | `[23.0380, 72.5450]` | "CONGESTION \| Sarkhej" |
| Safe zone | Green | `[23.0300, 72.5600]` | "SAFE \| BRTS Corridor" |
| CCTV feed 1 | Blue | `[23.0440, 72.5480]` | "CCTV \| Feed Active" |
| CCTV feed 2 | Blue | `[23.0410, 72.5550]` | "CCTV \| Feed Active" |
| CCTV feed 3 | Blue | `[23.0350, 72.5510]` | "CCTV \| Feed Active" |

**Incident marker** has a CSS pulse ring animation to draw immediate attention:

```css
@keyframes incidentPulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50%       { transform: scale(1.8); opacity: 0; }
}
.incident-ring {
  animation: incidentPulse 1.5s ease-in-out infinite;
}
```

### Polylines

| Polyline | Color | Style | Represents |
|---|---|---|---|
| Blocked road | `#ff4444` Red | Dashed, weight 6 | Road closed — do not enter |
| Active diversion | `#00c97d` Green | Solid, weight 5 | Route A — recommended path |

```typescript
// Blocked road segment
const blockedCoords: [number, number][] = [
  [23.0440, 72.5521],
  [23.0500, 72.5521]
];

// Active diversion route (Route A)
const diversionCoords: [number, number][] = [
  [23.0469, 72.5521],
  [23.0420, 72.5480],
  [23.0380, 72.5520],
  [23.0340, 72.5580]
];
```

**Map updates dynamically:** When the officer activates Route B or C in the Diversion Routes tab, the green polyline coordinates update to the selected route. This is wired via `useState(activeRouteCoords)` shared between the right panel and the map component.

### Speed-colored intersection circles

4 `CircleMarker` elements at signal intersections showing live speed from the feed simulator:

| Speed | Color | Meaning |
|---|---|---|
| > 40 km/h | Green `#00c97d` | Flowing |
| 20–40 km/h | Amber `#ffaa00` | Slow |
| < 20 km/h | Red `#ff4444` | Congested / incident |

### Floating map overlays (absolute positioned)

**Bottom-left glass card — Live Status:**
```
Live City Traffic Map Status
Real-time monitoring & AI analysis
```

**Bottom-center legend card:**
```
Traffic Status:  🟢 Normal  🟠 Moderate  🔴 Congested
```

**Top-right controls:**
- Zoom in (+) / Zoom out (−) buttons
- 100% scale indicator
- Expand button (fullscreen map)
- Compass/north indicator

---

## 6. Right Sidebar — 4 Tabbed Feature Panels

**Width:** 300px  
**Tabs:** `shadcn/ui Tabs` component with pill-style active tab  
**Active tab style:** `bg-[#1a6bff] text-white rounded-full`

---

### 6.1 Signal Retiming Tab

**Purpose:** Show AI-recommended traffic signal phase changes for the 4 nearest intersections to the incident. Let the officer apply changes individually or all at once.

#### Header

```
🚦 Signal Retiming          [AI Optimized — purple badge]
Nearest intersections — SG Highway incident
```

#### Signal table rows

Each row is a mini glass card (`bg-white/50 rounded-xl p-2`).

| Intersection | Distance | Current | Recommended | Change | Status |
|---|---|---|---|---|---|
| Sarkhej–SG Junction | 0.3 km | 90s | 45s | -50% | Pending |
| Shivranjani Cross | 0.8 km | 120s | 60s | -50% | Pending |
| Nehru Nagar Circle | 1.1 km | 75s | 75s | Optimal | Applied ✓ |
| Prahladnagar Rd | 1.4 km | 90s | 120s | +33% | Pending |

**Row structure:**
```
[Intersection name]  [0.3km]  |  90s → 45s  |  [-50%]  |  [Pending]  |  [Apply]
```

**Apply button behavior:**
```typescript
const [applied, setApplied] = useState<string[]>(['SIG-003']); // Nehru Nagar pre-applied

const handleApply = (sigId: string) => {
  setApplied(prev => [...prev, sigId]);
  // Updates response checklist Step 2 to "Done"
};
```

Badge changes: `Pending (amber)` → `Applied (green)` with `transition-colors duration-300`

#### Apply All button

```
[Apply All Pending — green full-width button]
Last updated by AI: 2 min ago
```

Clicking: Adds all pending IDs to `applied[]`, animates all badges simultaneously, updates Response Checklist Step 2 to "Done".

#### Data source

Signal data comes from `signals.json` and the Gemini API `signal_retiming` output:

```json
// From Gemini API response
{
  "signal_retiming": [
    {
      "intersection": "Sarkhej–SG Junction",
      "action": "Restrict approach — extend red phase",
      "phase": "Southbound through",
      "change_seconds": "-45s green, +45s red",
      "priority": "IMMEDIATE",
      "reason": "Speed at 8 km/h — block further vehicles entering incident zone"
    }
  ]
}
```

---

### 6.2 Diversion Routes Tab

**Purpose:** Show 3 alternate route options. Officer activates one — map updates in real time to draw that route.

#### Header

```
🧭 Diversion Routes          [Route A Active — green badge]
```

#### Blocked road banner

```
⛔ SG Highway — Sarkhej to Prahladnagar BLOCKED
```
`bg-red-50 border-l-4 border-red-500 text-red-700`

#### Route cards

**Route A (default active — green border):**
```
Route A — Via Sarkhej Road          [RECOMMENDED] [ACTIVE]
Via: Sarkhej Rd → 100 Ft Road → SP Ring Road
+8 min  |  4.2 km  |  🟢 Low traffic
[Active — filled green button]
✅ Route A live on map — diversion active
```

**Route B (inactive):**
```
Route B — Via Nehru Nagar
Via: Nehru Nagar → CG Road → Mithakhali
+14 min  |  5.8 km  |  🟠 Medium traffic
[Activate — outline button]
```

**Route C (inactive, high traffic warning):**
```
Route C — Via Makarba
Via: Makarba Rd → Iscon-Ambli Rd
+19 min  |  7.1 km  |  🔴 High traffic
[Activate — outline red-tinted button]
```

#### Route activation behavior

```typescript
const [activeRoute, setActiveRoute] = useState<number>(0); // Route A default

const handleActivate = (routeIndex: number) => {
  setActiveRoute(routeIndex);
  // Updates map polyline coordinates to selected route
  setMapDiversionCoords(routes[routeIndex].coordinates);
  // Updates Response Checklist Step 3 to "Done"
  updateChecklistStep(3, 'done');
};
```

Card visual changes on activation:
- Selected card: `border-green-400 bg-green-50`
- Other cards: `border-gray-200 bg-white/50 opacity-70`
- Transition: `transition-all duration-200`

#### Data source

```json
// Hardcoded route data (no routing API needed for frontend demo)
{
  "routes": [
    {
      "id": "A",
      "name": "Via Sarkhej Road",
      "via": ["Sarkhej Rd", "100 Ft Road", "SP Ring Road"],
      "extraMinutes": 8,
      "distanceKm": 4.2,
      "trafficLoad": "Low",
      "coordinates": [[23.0469,72.5521],[23.0420,72.5480],[23.0380,72.5520],[23.0340,72.5580]]
    }
  ]
}
```

> **Backend note:** In the Python/Streamlit backend, these coordinates are computed by OSMnx + NetworkX using real Ahmedabad road graph shortest-path routing with blocked incident edges removed.

---

### 6.3 Injury Report Tab

**Purpose:** Show AI casualty estimates from video analysis. Let the officer confirm with real field data.

#### Header

```
❤️ Injury Report          [78% Confidence — amber badge]
```

#### AI detection stats (2×2 grid)

| Metric | Value | Color |
|---|---|---|
| Injured | 3 | Red |
| Vehicles | 2 | Amber |
| Ambulances needed | 2 | Blue |
| Severity | 7/10 | Red |

`"AI estimate from video analysis — confirm with field data"` disclaimer below.

#### Officer confirmation form

```
── Update with confirmed field data ✏️ ──────────────

  Confirmed injured [ 3 ]    Fatalities       [ 0 ]
  Ambulances disp.  [ 1 ]    Fire engines     [ 0 ]

  [Confirm & Update Report — purple full-width button]
```

**On submit:**
- Updates casualty stats in left sidebar Section 2
- Triggers Alert Drafts tab to regenerate with corrected numbers
- Shows toast: `"Report updated — alert drafts regenerating..."`
- Updates checklist Step 4 to "In progress"

#### Data source

```json
// From Gemini API video analysis output
{
  "incident_summary": "Multi-vehicle collision...",
  "confidence": "HIGH",
  "casualties_estimated": {
    "injured": 3,
    "vehicles": 2,
    "ambulances_needed": 2,
    "severity_score": 7
  }
}
```

---

### 6.4 Alert Drafts Tab

**Purpose:** Show ready-to-publish alert text in 3 formats — WhatsApp broadcast, Variable Message Sign (VMS), and radio bulletin. Officer edits if needed and publishes.

#### Header

```
📢 Alert Drafts          [Ready to Publish — green badge]
AI-generated — edit before publishing
```

#### Sub-tabs (3 pill tabs)

`[WhatsApp]  [Message Sign]  [Radio Bulletin]`

---

**WhatsApp sub-tab:**

Platform badge: `bg-green-100 text-green-700 "WhatsApp Broadcast"`  
Character count: `"143 / 300 chars"` — updates as officer types

```
TRAFFIC ALERT - Major accident on SG Highway near Sarkhej Rd,
Ahmedabad. Road blocked. Use Sarkhej Rd diversion via 100 Ft Rd.
Est. clearance 2hrs. -Ahmedabad Traffic Police
```

---

**Message Sign sub-tab (VMS):**

Platform badge: `bg-orange-100 text-orange-700 "Variable Message Sign"`  
Character limit: **80 characters max** — counter turns red if exceeded

```
ACCIDENT AHEAD | SG HWY BLOCKED | USE SARKHEJ RD | FOLLOW SIGNS
```

---

**Radio Bulletin sub-tab:**

Platform badge: `bg-blue-100 text-blue-700 "Radio Bulletin"`  
Format: 2–3 sentences for broadcast

```
Attention motorists: Major accident on SG Highway near Sarkhej Road
junction in Ahmedabad. Road blocked both directions. Please divert
via Sarkhej Road and SP Ring Road. Estimated clearance in 2 hours.
```

---

#### Button row (same for all 3 tabs)

| Button | Action | State change |
|---|---|---|
| Copy | Copies textarea to clipboard | Brief "Copied!" feedback |
| Mark as Published | Marks draft as published | Shows "Published 14:47" green badge, disables button |
| Regenerate | Re-calls Gemini API for fresh draft | Shows spinner, replaces textarea content |

**Mark as Published** also updates Response Checklist Step 4 to "Done".

#### Data source

```json
// From Gemini API public_alerts output
{
  "public_alerts": {
    "vms": "ACCIDENT SG HWY VASTRAPUR\nUSE JUDGES BNGW RD\nDELAY 45 MIN",
    "radio": "Attention Ahmedabad commuters — a major accident near Vastrapur...",
    "social_media": "🚨 TRAFFIC ALERT | SG Highway near Vastrapur..."
  }
}
```

---

## 7. Floating Chat Widget

**Purpose:** Always-accessible conversational Q&A with the AI co-pilot. Officer can ask any question about the live incident at any time without leaving the dashboard.

### Collapsed state

```
Purple circle button (w-14 h-14, bg-purple-600, rounded-full, fixed bottom-4 right-4)
MessageCircle icon — white, 24px
Red notification dot — top-right corner
```

### Expanded panel

```
Width:  400px
Height: 520px
Position: absolute, above the toggle button
Style: glass card (backdrop-blur-xl bg-white/80)
```

### Panel structure

```
┌─────────────────────────────────────────┐
│ 🟣 AI Co-Pilot          🟢 Live    [✕] │
├─────────────────────────────────────────┤
│                                         │
│ [AI] Monitoring SG Highway incident.    │
│      Ask me anything...                 │
│                                         │
│      [Officer] Is it safe to open the  │
│                southbound lane?         │
│                                         │
│ [AI] Not yet. Debris spans both lanes   │
│      near Sarkhej junction. Recommend   │
│      keeping southbound closed 20-25    │
│      more minutes. Activate Route A.    │
│                                         │
│ [●●●] typing...                         │
│                                         │
├─────────────────────────────────────────┤
│ [chip] Is it safe to open southbound?   │
│ [chip] How many ambulances needed?      │
│ [chip] Estimated clearance time?        │
│ [chip] Activate BRTS diversion?         │
├─────────────────────────────────────────┤
│ [Ask PULSE anything...    ] [Send →]    │
└─────────────────────────────────────────┘
```

### Message types

| Variant | Style | Alignment |
|---|---|---|
| AI message | `bg-gray-100 rounded-2xl rounded-bl-sm` | Left |
| Officer message | `bg-[#1a6bff] text-white rounded-2xl rounded-br-sm` | Right |
| Typing indicator | `bg-gray-100` with 3 animated bouncing dots | Left |

### Chat flow implementation

```typescript
const [messages, setMessages] = useState<Message[]>([initialAIMessage]);
const [isTyping, setIsTyping] = useState(false);

const sendMessage = async (text: string) => {
  // 1. Add officer message immediately
  setMessages(prev => [...prev, { role: 'officer', content: text }]);

  // 2. Show typing indicator
  setIsTyping(true);

  // 3. Call API (or use mock response for frontend demo)
  const response = await callCopilotAPI(text, incidentContext);

  // 4. Remove typing, add AI response
  setIsTyping(false);
  setMessages(prev => [...prev, { role: 'ai', content: response }]);

  // 5. Auto-scroll to bottom
  scrollRef.current?.scrollToBottom();
};
```

### Quick chip prompts

Clicking a chip fills the input and sends it immediately:

```typescript
const chips = [
  "Is it safe to open the southbound lane?",
  "How many ambulances are needed?",
  "What is the estimated clearance time?",
  "Should we activate the BRTS diversion?"
];
```

### API call

```typescript
// POST /api/copilot
const response = await fetch('/api/copilot', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    feature: 'query',
    message: userMessage,
    incidentContext: `Major accident SG Highway Ahmedabad, 3 injured,
                      2 vehicles, road blocked northbound, severity 8/10`
  })
});
```

---

## 8. APIs Used

### 8.1 Gemini API (Primary AI brain)

| Item | Detail |
|---|---|
| Provider | Google Generative AI |
| Model | `gemini-1.5-flash` |
| Tier | **Free tier** — no billing needed |
| SDK | `google-generativeai` (Python) |
| Purpose | All 4 AI features + officer chat |

**Features powered by Gemini:**

| Feature | Gemini output | JSON key |
|---|---|---|
| Incident summary | Plain English incident description | `incident_summary` |
| Signal retiming | Array of intersection changes with seconds | `signal_retiming[]` |
| Diversion routes | Route with activation sequence | `diversion_route` |
| Public alerts | VMS + radio + social text | `public_alerts` |
| Officer chat | Conversational Q&A | Plain text response |
| Confidence score | HIGH / MEDIUM / LOW | `confidence` |
| Data gaps | List of missing info | `data_gaps[]` |

**API setup:**

```python
import google.generativeai as genai

genai.configure(api_key=os.environ["GEMINI_API_KEY"])
model = genai.GenerativeModel("gemini-1.5-flash")

response = model.generate_content(SYSTEM_PROMPT + "\n\n" + incident_prompt)
```

**Cost:** Free tier — no credit card required for hackathon usage volumes.

---

### 8.2 Next.js API Routes (Frontend backend)

All AI calls from the frontend go through Next.js API routes to keep the API key secure.

**File:** `/app/api/copilot/route.ts`

```typescript
// POST /api/copilot
// Body: { feature, incidentContext, message? }
// Returns: { result: string | object }

export async function POST(req: Request) {
  const { feature, incidentContext, message } = await req.json();
  // Calls Anthropic or Gemini SDK depending on config
  // Returns structured JSON for signal/diversion/alert
  // Returns plain text for query/chat
}
```

**4 feature modes handled by the same route:**

| `feature` value | System prompt used | Returns |
|---|---|---|
| `"signal"` | Signal retiming expert | JSON array of intersections |
| `"diversion"` | Routing expert | JSON route object |
| `"alert"` | Public comms officer | JSON with vms/radio/social |
| `"query"` | Conversational co-pilot | Plain English string |

---

### 8.3 OpenStreetMap (Map tiles — no key)

```
URL: https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
Cost: Free
Key required: None
Usage limit: Reasonable use policy (demo is well within)
```

---

### 8.4 CartoDB Tiles (optional dark theme — no key)

```
Dark:  https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png
Light: https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png
Cost: Free
Key required: None
```

---

### 8.5 OSMnx (Python backend only — no key)

```python
# Downloads Ahmedabad road graph
G = ox.graph_from_place("Ahmedabad, Gujarat, India", network_type="drive")

# CRITICAL: Cache immediately — first download takes 30-60 min
with open("cache/ahmedabad_graph.pkl", "wb") as f:
    pickle.dump(G, f)
```

---

## 9. Map Libraries & Tiles

### Complete map technology stack

| Layer | Technology | Purpose | API key? |
|---|---|---|---|
| Map rendering (frontend) | React Leaflet | Renders interactive map in Next.js | No |
| Map rendering (backend) | Folium | Renders map in Streamlit | No |
| Road tiles | OpenStreetMap | Real Ahmedabad road imagery | No |
| Dark tiles | CartoDB dark_matter | War-room dark theme | No |
| Road network graph | OSMnx | Downloads/analyzes Ahmedabad road graph | No |
| Routing algorithm | NetworkX | Shortest path avoiding incident | No |

### React Leaflet installation

```bash
npm install react-leaflet leaflet
npm install -D @types/leaflet
```

**Known issue — Leaflet icon fix required in Next.js:**

```typescript
// Fix default marker icons in Next.js (required)
useEffect(() => {
  const L = require('leaflet');
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: '/leaflet/marker-icon-2x.png',
    iconUrl: '/leaflet/marker-icon.png',
    shadowUrl: '/leaflet/marker-shadow.png',
  });
}, []);
```

### Map component must be client-side only

```typescript
// MapComponent.tsx
'use client';  // Required — Leaflet does not support SSR

import dynamic from 'next/dynamic';
// OR add 'use client' directive to the file
```

---

## 10. State Management

All dashboard state lives in React `useState` hooks. No Redux or Zustand needed for this scope.

### State inventory

```typescript
// Top-level dashboard state

// Incident
const [incidentActive, setIncidentActive] = useState(true);
const [elapsedSeconds, setElapsedSeconds] = useState(0);

// Map
const [activeRouteCoords, setActiveRouteCoords] = useState(routeACoords);
const [speedData, setSpeedData] = useState(mockSpeedData);

// Left sidebar
const [checklistStatus, setChecklistStatus] = useState({
  ambulance:  'done',
  signals:    'in-progress',
  diversion:  'pending',
  alert:      'pending',
});
const [casualtyData, setCasualtyData] = useState(aiEstimates);
const [overrideFormOpen, setOverrideFormOpen] = useState(false);

// Right panel — Signals tab
const [appliedSignals, setAppliedSignals] = useState<string[]>(['SIG-003']);

// Right panel — Routes tab
const [activeRoute, setActiveRoute] = useState(0);

// Right panel — Alert Drafts tab
const [publishedDrafts, setPublishedDrafts] = useState<Record<string,string>>({});
const [activeDraftTab, setActiveDraftTab] = useState('whatsapp');

// Chat widget
const [chatOpen, setChatOpen] = useState(false);
const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
const [isTyping, setIsTyping] = useState(false);
```

### State update chains

Some actions trigger multiple state updates:

| Officer action | State updates triggered |
|---|---|
| Apply all signals | `appliedSignals` → all IDs added → `checklistStatus.signals` → "done" |
| Activate route | `activeRoute` → index → `activeRouteCoords` → new coords → map polyline redraws |
| Confirm injury form | `casualtyData` → updated values → alert drafts flagged for regeneration |
| Mark draft published | `publishedDrafts` → platform key added → `checklistStatus.alert` → "done" |

---

## 11. Data Flow — End to End

```
Officer opens /dashboard
        │
        ▼
init: load mock incident_data.json + signals.json
      start elapsed timer (useEffect setInterval)
      render map with hardcoded markers
        │
        ▼
Dashboard renders — 3-column layout visible
        │
        ├──── Left sidebar: incident summary from incident_data.json
        │
        ├──── Center map: React Leaflet renders Ahmedabad
        │     markers placed from hardcoded coordinates
        │     Route A polyline drawn (default active)
        │
        └──── Right panel: Tabs visible
              Signal rows from signals.json + Gemini output
              Route cards from hardcoded route data
              Injury stats from Gemini video analysis output
              Alert drafts from Gemini public_alerts output
                │
                ▼
        Officer interacts:

        APPLY SIGNAL:
          onClick → setAppliedSignals([...prev, sigId])
          → badge animates Pending→Applied
          → checklist Step 2 updates

        ACTIVATE ROUTE:
          onClick → setActiveRoute(index)
          → card border swaps green
          → setActiveRouteCoords(routes[index].coordinates)
          → Leaflet PolyLine re-renders on map

        CONFIRM INJURY FORM:
          onSubmit → setCasualtyData(formValues)
          → left sidebar metrics update
          → toast "Report updated"

        PUBLISH ALERT:
          onClick → setPublishedDrafts({...prev, platform: timestamp})
          → button shows "Published 14:47"
          → checklist Step 4 updates

        CHAT SEND:
          onSend → add officer message
          → setIsTyping(true)
          → POST /api/copilot { feature:'query', message, incidentContext }
          → await response
          → setIsTyping(false)
          → add AI message
          → auto-scroll
```

---

## 12. Component List

### Page files

| File | Route | Purpose |
|---|---|---|
| `/app/upload/page.tsx` | `/upload` | CCTV footage upload screen |
| `/app/dashboard/page.tsx` | `/dashboard` | Main command dashboard |
| `/app/api/copilot/route.ts` | `POST /api/copilot` | AI API backend route |

### UI components (`/components/`)

| Component | Props | Purpose |
|---|---|---|
| `GlassCard.tsx` | `size`, `children`, `className` | Base glassmorphism card wrapper |
| `StatusBadge.tsx` | `variant` | Applied/Pending/Active/Critical/Done/In-progress |
| `MetricCard.tsx` | `value`, `label`, `colorClass` | Stat number + label display |
| `SignalRow.tsx` | `signal`, `isApplied`, `onApply` | Single signal retiming row |
| `RouteCard.tsx` | `route`, `isActive`, `onActivate` | Route option card |
| `AlertDraftCard.tsx` | `platform`, `content`, `onPublish` | Draft textarea + buttons |
| `ChatBubble.tsx` | `variant`, `content` | officer/ai/typing message bubble |
| `ProgressStep.tsx` | `step`, `status` | Checklist row with badge |
| `IncidentMap.tsx` | `activeRouteCoords`, `speedData` | React Leaflet map wrapper |
| `FloatingChat.tsx` | `incidentContext` | Full chat widget (self-contained) |
| `TopAlertBar.tsx` | `incident` | Full-width alert banner |
| `LeftSidebar.tsx` | `incident`, `onOverrideSubmit` | Left panel wrapper |
| `RightPanel.tsx` | `signals`, `routes`, `alerts` | Tabbed right panel wrapper |

---

## 13. Mock Data Reference

### `incident_data.json`

```json
{
  "incident_id": "AHM-2024-001",
  "type": "Multi-vehicle collision",
  "severity": "CRITICAL",
  "severity_score": 8,
  "location": {
    "name": "SG Highway near Vastrapur Lake, Ahmedabad",
    "lat": 23.0469,
    "lng": 72.5521
  },
  "timestamp": "2024-03-21T14:32:00",
  "time_of_day": "14:32 IST",
  "weather": "Clear",
  "lanes_blocked": 2,
  "total_lanes": 4,
  "emergency_services": "2 ambulances dispatched, ETA 4 min",
  "estimated_clearance_minutes": 45
}
```

### `signals.json`

```json
{
  "signals": [
    { "id": "SIG-001", "name": "Sarkhej–SG Junction",    "lat": 23.0498, "lng": 72.5489, "currentGreen": 90,  "recommended": 45,  "distance_m": 300,  "priority": "IMMEDIATE"  },
    { "id": "SIG-002", "name": "Shivranjani Cross",       "lat": 23.0434, "lng": 72.5389, "currentGreen": 120, "recommended": 60,  "distance_m": 800,  "priority": "NEXT_CYCLE" },
    { "id": "SIG-003", "name": "Nehru Nagar Circle",      "lat": 23.0501, "lng": 72.5601, "currentGreen": 75,  "recommended": 75,  "distance_m": 1100, "priority": "MONITOR"    },
    { "id": "SIG-004", "name": "Prahladnagar Rd Signal",  "lat": 23.0380, "lng": 72.5460, "currentGreen": 90,  "recommended": 120, "distance_m": 1400, "priority": "NEXT_CYCLE" }
  ]
}
```

### Route data (hardcoded in component)

```typescript
export const routes = [
  {
    id: 'A', name: 'Via Sarkhej Road',
    via: ['Sarkhej Rd', '100 Ft Road', 'SP Ring Road'],
    extraMinutes: 8, distanceKm: 4.2, trafficLoad: 'Low',
    coordinates: [[23.0469,72.5521],[23.0420,72.5480],[23.0380,72.5520],[23.0340,72.5580]]
  },
  {
    id: 'B', name: 'Via Nehru Nagar',
    via: ['Nehru Nagar', 'CG Road', 'Mithakhali'],
    extraMinutes: 14, distanceKm: 5.8, trafficLoad: 'Medium',
    coordinates: [[23.0469,72.5521],[23.0500,72.5580],[23.0460,72.5650],[23.0400,72.5700]]
  },
  {
    id: 'C', name: 'Via Makarba',
    via: ['Makarba Rd', 'Iscon-Ambli Rd'],
    extraMinutes: 19, distanceKm: 7.1, trafficLoad: 'High',
    coordinates: [[23.0469,72.5521],[23.0420,72.5400],[23.0360,72.5350],[23.0300,72.5450]]
  }
];
```

---

## 14. Animations & Interactions

| Element | Animation | Implementation |
|---|---|---|
| Alert bar red dot | Continuous pulse | `animate-pulse` Tailwind |
| Incident map marker | Growing ring | CSS `@keyframes` scale + fade |
| Elapsed timer | Real-time counter | `useEffect` + `setInterval(1000)` |
| Upload step cycling | Sequential text | `useEffect` + `setInterval(700)` |
| Signal badge (Pending→Applied) | Color fade | `transition-colors duration-300` |
| Route card activation | Border + bg swap | `transition-all duration-200` |
| Chat panel open/close | Scale + fade | `transition-all` + `scale-95/100` |
| Chat typing dots | Staggered bounce | `animate-bounce delay-0/150/300` |
| Apply All button click | Scale feedback | `active:scale-98 transition` |
| Tab content switch | Fade in | `transition-opacity duration-150` |
| Toast notification | Slide up + fade | `translate-y + opacity transition` |

---

## 15. Tech Stack Summary

| Category | Technology | Version | Purpose |
|---|---|---|---|
| Framework | Next.js | 14 (App Router) | Full-stack React framework |
| Styling | Tailwind CSS | 3.4+ | Utility-first CSS |
| Components | shadcn/ui | Latest | Pre-built accessible components |
| Map | React Leaflet | 4.x | Interactive map rendering |
| Map tiles | OpenStreetMap | — | Free real road tiles |
| Charts | Recharts | 2.x | Analytics visualizations |
| Icons | Lucide React | Latest | Consistent icon set |
| Font | Inter | — | Google Fonts |
| AI API | Gemini 1.5 Flash | — | Free tier — all AI features |
| Road graph | OSMnx | 2.0+ | Ahmedabad road network |
| Routing | NetworkX | 3.3+ | Shortest path algorithm |
| Deployment | Vercel | — | One-click deploy from GitHub |
| Language | TypeScript | 5.x | Type-safe frontend |
| Language | Python | 3.10+ | Backend (Streamlit version) |

### Installation commands

```bash
# Frontend (Next.js)
npx create-next-app@latest trafficcopilot --typescript --tailwind --app
cd trafficcopilot
npx shadcn@latest init
npx shadcn@latest add card tabs collapsible badge button input textarea toast
npm install react-leaflet leaflet @types/leaflet recharts lucide-react

# Backend (Python/Streamlit)
pip install streamlit folium streamlit-folium osmnx networkx \
            pandas geopandas shapely google-generativeai
```

### Environment variables

```env
# .env.local (Next.js)
GEMINI_API_KEY=your_gemini_api_key_here

# For Python backend
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## Quick Reference — Demo Checklist

Before presenting to judges, verify:

- [ ] Dashboard loads at `/dashboard` with 3-column layout
- [ ] Map renders Ahmedabad with red incident marker pulsing
- [ ] Elapsed timer counting up every second
- [ ] All 4 right panel tabs switch correctly
- [ ] Signal Apply buttons change badge Pending → Applied
- [ ] Route Activate swaps green border + map polyline updates
- [ ] Injury confirm form shows toast on submit
- [ ] All 3 alert draft tabs (WhatsApp/Sign/Radio) work
- [ ] Copy and Publish buttons work
- [ ] Chat widget opens and closes
- [ ] Chat chips send messages and get AI replies
- [ ] Left sidebar scrolls independently
- [ ] Response checklist updates as officer takes actions

---

*PULSE — TrafficCoPilot Dashboard Documentation*  
*AETRIX 2026 · PDEU, Gujarat, India*  
*"Most tools give data. PULSE gives decisions."*
