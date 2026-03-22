<div align="center">

[![AETRIX 2026](https://img.shields.io/badge/AETRIX_2026-PDEU_Gandhinagar_Gujarat-1a6bff?style=for-the-badge)](https://pdeu.ac.in)
[![PS-3](https://img.shields.io/badge/Problem_Statement-PS--3_Smart_Transportation-6366f1?style=for-the-badge)]()
[![Domain](https://img.shields.io/badge/Domain-AI_+_Urban_Infrastructure-00c97d?style=for-the-badge)]()
[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Supabase](https://img.shields.io/badge/Supabase_PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![YOLOv8](https://img.shields.io/badge/YOLOv8s_Custom-FF6B35?style=for-the-badge)](https://ultralytics.com)

# PULSE — TrafficCoPilot

### AI Co-Pilot for Traffic Incident Command

> *"PULSE helps traffic control officers manage live road incidents by combining a custom-trained YOLO accident detection model, a real Supabase PostgreSQL database, a multi-LLM orchestrator architecture, and an interactive war-room dashboard — so they can make signal, diversion, and public alert decisions in under 60 seconds."*

</div>

---

## Hackathon Details

| Field | Detail |
|-------|--------|
| **Event** | AETRIX 2026 |
| **Organiser** | PDEU — Pandit Deendayal Energy University, Gandhinagar, Gujarat, India |
| **Problem Statement** | PS-3 — Smart Transportation |
| **Domain / Track** | AI + Urban Infrastructure |
| **Team Size** | 4 members |
| **Format** | 24-hour hackathon |

---

## Team

| Member | Role |
|--------|------|
| [Name 1] | Frontend Developer — Next.js dashboard, map system, glassmorphism UI, animations |
| [Name 2] | Backend Developer — Multi-LLM orchestrator, Supabase integration, API design |
| [Name 3] | AI / CV Engineer — YOLOv8s custom training, FastAPI server, prompt engineering |
| [Name 4] | Full Stack — State management, YOLO→LLM wiring, deployment, demo flow |

> Replace `[Name 1]` through `[Name 4]` with actual team member names before submission.

---

## Problem Statement

When a major accident occurs in Ahmedabad, a traffic control officer must simultaneously manage:

- Radio calls from field units reporting the scene
- Live speed sensor feeds from surrounding intersections
- Manual diversion route calculation using road knowledge
- Drafting VMS board text, radio broadcasts, and social media alerts
- Coordinating ambulances, police, and emergency responders

**All of this at once. Across disconnected systems. Under extreme time pressure.**

Every delayed minute extends clearance time, allows secondary congestion to form, and increases risk to emergency responders. No existing tool synthesises all of this into a single decision surface.

**PULSE collapses this entire workflow into one screen with five integrated layers — CV model, real database, three LLMs, an orchestrator, and an interactive war-room dashboard.**

---

## What PULSE Actually Does

When an incident is detected or simulated:

1. The **custom YOLOv8s model** (trained on 3,200 accident images, 0.72 confidence threshold) runs inference on the uploaded frame with multi-condition validation
2. Detection triggers **sessionStorage** state transfer → the dashboard reads the detected location and builds a dynamic `incidentContext`
3. The **orchestrator agent** (Groq Llama 3.3 70B) fires first — generating a 2-sentence incident briefing and 3 urgent action items before specialist agents complete
4. Three **specialist LLM agents** run in staggered sequence (T+0s / T+1s / T+2s), each producing one AI output panel with `forceRefresh` to bypass cache
5. The **Supabase database** provides real Ahmedabad intersection GPS coordinates, current signal timing, and incident records
6. All LLM prompts and responses are **dynamically location-aware** — the AI adapts to whichever Ahmedabad location YOLO detected

**The four AI output panels:**

| Panel | Model | Output |
|-------|-------|--------|
| Signal Retiming | Gemini 2.0 Flash | 4 signal cards — intersection name, current timing, AI-recommended timing, priority badge (IMMEDIATE / NEXT_CYCLE / MONITOR), reason |
| Diversion Routes | Groq Llama 3.3 70B | 3 real Ahmedabad road options with GPS coordinates, extra minutes, traffic load, activation reason |
| Alert Drafts | OpenRouter Llama 4 Scout | WhatsApp message, VMS board text (≤80 chars), Radio broadcast (2–3 sentences) |
| Officer Chat | Groq Llama 3.3 70B | Conversational Q&A with full incident context — replies in <1 second |

**Plus the orchestrator briefing bar** across the top of the dashboard — always visible, always first.

---

## What Is Simulated — We Are Honest About This

| Component | What it actually is |
|-----------|-------------------|
| YOLO live stream | Static image upload or `/detect-simulate` mock endpoint (92% confidence) |
| Incident trigger | Button click or YOLO detection result setting `refreshTrigger` state |
| Road network | Real Ahmedabad OSM data via React Leaflet (frontend) |
| Signal and incident data | Real Supabase PostgreSQL rows — real Ahmedabad intersection GPS and road names |
| LLM responses | Real API calls to Gemini, Groq, and OpenRouter — not pre-cached outputs |
| Location awareness | Dynamic — YOLO detection location propagates to all LLM prompts |

We never claim live CCTV streaming. The simulate button triggers the same pipeline a real detection would.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     DATA INGESTION LAYER                         │
│                                                                  │
│  Upload Page                    yolo_server.py                   │
│  Image → /api/yolo              FastAPI on port 8000             │
│  10MB max, JPG/PNG/WEBP         yolov8s.pt custom model          │
│  sessionStorage transfer        conf=0.72, iou=0.45, max_det=10 │
│                                 POST /detect  (real inference)   │
│                                 POST /detect-simulate (demo)     │
│                                 _is_normal_traffic() validator   │
└───────────────┬──────────────────────────┬───────────────────────┘
                │ sessionStorage           │ detection_result
                ▼                          ▼
┌──────────────────────────────────────────────────────────────────┐
│                    SUPABASE DATABASE LAYER                        │
│                                                                  │
│  PostgreSQL · Free Tier · 3 tables                               │
│  signals (real Ahmedabad intersections with GPS + timing)        │
│  speed_feed (speed history per junction)                         │
│  incidents (incident records with casualties + response data)    │
│                                                                  │
│  Next.js API routes → @supabase/supabase-js                     │
│  GET /api/data/signals   /api/data/speed   /api/data/incidents   │
│  GET+POST /api/yolo  ←→  FastAPI port 8000                      │
└───────────────────────────────┬──────────────────────────────────┘
                                │ real DB data + YOLO result
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│               MULTI-LLM ORCHESTRATOR LAYER                       │
│                                                                  │
│  POST /api/copilot — 5 feature branches                          │
│                                                                  │
│  T+0s  ORCHESTRATE    Groq Llama 3.3 70B  → briefing + actions  │
│  T+0s  SIGNAL         Gemini 2.0 Flash    → JSON timing changes  │
│  T+1s  DIVERSION      Groq Llama 3.3 70B  → route selection     │
│  T+2s  ALERTS         OpenRouter Llama 4  → 3-format alert text  │
│        CHAT           Groq Llama 3.3 70B  → Q&A, never cached   │
│                                                                  │
│  5-min TTL cache (location-keyed) · forceRefresh on YOLO detect  │
│  Dynamic incidentContext propagation · fallback chain per feature │
└───────────────────────────────┬──────────────────────────────────┘
                                │ AI decisions
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│          NEXT.JS 16 DASHBOARD — localhost:3000/dashboard          │
│                                                                  │
│  LEFT SIDEBAR     CENTER MAP           RIGHT PANEL (3 tabs)      │
│  Supabase         React Leaflet OSM    Signal Retiming           │
│  incidents        Red incident dot     Diversion Routes          │
│  Casualty stats   Green diversion      Alert Drafts              │
│  Response check   Speed-colour tiles                             │
│  YOLO badge       Hover → signal                                 │
│                   timer tooltip                                   │
│                                                                  │
│  Floating Chat — Groq Llama 3.3 70B — replies in <1 second      │
│  YOLO Status Bar — Online/Offline/Detecting + Simulate button    │
│  refreshTrigger — YOLO fires → all 4 LLM panels re-fetch        │
└──────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Frontend — Next.js

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 16.2.1 (Turbopack, App Router) | Full-stack framework — frontend + API routes |
| TypeScript | 5.x | Type-safe frontend and backend |
| Tailwind CSS | 4.x | Glassmorphism war-room UI |
| React Leaflet | 4.x | Interactive Ahmedabad map — OSM tiles |
| Framer Motion | Latest | Smooth UI animations and transitions |
| Lucide React | Latest | Icons |
| @supabase/supabase-js | Latest | Type-safe Supabase queries from Next.js |

### Backend — Python

| Technology | Version | Purpose |
|-----------|---------|---------|
| FastAPI + uvicorn | Python 3.12 | YOLO inference server on port 8000 |
| Ultralytics YOLOv8 | Latest | Loads and runs `yolov8s.pt` custom model |
| Pillow | Latest | Image handling (no OpenCV dependency) |
| NumPy | Latest | Frame array manipulation |

### AI Models — All Free Tier

| Model | Provider | Feature | Why This Model |
|-------|---------|---------|---------------|
| Gemini 2.0 Flash | Google AI Studio | Signal retiming | Best structured JSON with exact numbers |
| Llama 3.3 70B | Groq | Orchestrator + routes + chat | Sub-1-second responses, fastest inference |
| Llama 4 Scout | OpenRouter | Alert drafts | Strong creative writing for multi-format alerts |
| **Combined** | | **3 providers = no single-point rate limit** | |

### Computer Vision

| Component | Detail |
|-----------|--------|
| Model architecture | YOLOv8s (small — fast CPU inference) |
| Training dataset | 3,200 accident images |
| Confidence threshold | 0.72 (tuned to eliminate false positives from normal traffic) |
| Inference parameters | `conf=0.72, iou=0.45, imgsz=640, max_det=10` |
| Normal traffic filter | `_is_normal_traffic()` — rejects 6+ evenly-spaced vehicles, requires bbox overlap |
| Inference endpoint | `POST /detect` via FastAPI on port 8000 |
| Demo endpoint | `POST /detect-simulate` — returns mock 92% confidence |

### Database — Supabase

| Detail | Value |
|--------|-------|
| Type | PostgreSQL |
| Tier | Free |
| Tables | 3 (`signals`, `speed_feed`, `incidents`) |
| signals | Real Ahmedabad intersections with GPS coordinates + signal timing |
| speed_feed | Speed history per junction |
| incidents | Incident records with casualties and response data |

### Map

| Source | Used for | Cost |
|--------|---------|------|
| OpenStreetMap (React Leaflet) | Interactive Ahmedabad map — real road network | Free |

---

## Multi-LLM Design — Why Three Models

**Rate limit distribution:** 3 models × separate provider quotas = combined throughput far exceeding a single model. The demo can sustain many calls without hitting limits.

**Specialisation:** Each model is assigned the task it does best:
- **Gemini 2.0 Flash** → structured JSON with exact numbers (signal timing recommendations)
- **Groq Llama 3.3 70B** → sub-1-second responses (orchestrator, routes, chat)
- **OpenRouter Llama 4 Scout** → creative language writing (WhatsApp, VMS, radio alerts)

**Fallback chain — no panel ever breaks:**
```
signal_retiming:  Gemini fails  → hardcoded fallback immediately
diversion_routes: Groq fails    → hardcoded fallback immediately
alert_drafts:     OpenRouter fails → dynamic fallback using incident context
query:            Groq fails    → "AI temporarily unavailable"
orchestrate:      Groq fails    → dynamic fallback briefing
```

**Orchestrator-first pattern:**
```
T+0s → Orchestrator (Groq) fires immediately
        → 2-sentence incident briefing
        → 3 urgent action items for officer
        → Output visible in header bar before specialist agents complete

T+0s → Signal agent (Gemini) — fires in parallel
T+1s → Route agent (Groq) — staggered +1s
T+2s → Alert agent (Llama 4 Scout) — staggered +2s

Chat agent (Groq) receives context about the current incident
→ answers questions knowing the location and severity
```

**Location-keyed cache:** All features except `query` are cached for 5 minutes with the cache key including the incident location. When YOLO detects a new incident at a different location, `forceRefresh: true` busts the old cache and triggers fresh LLM calls with the new `incidentContext`.

---

## YOLO Detection Engine

The custom YOLOv8s model is served via a FastAPI server running independently on port 8000.

**Endpoints:**
```
GET  /health           → { status, model, confidence_threshold, ready }
POST /detect           → accepts image file → yolov8s.pt inference → annotated frame
POST /detect-simulate  → returns mock 92% confidence result (demo button)
```

**Detection logic — multi-condition validation:**
```python
from ultralytics import YOLO
model = YOLO("yolov8s.pt")       # custom weights — 3,200 training images
CONFIDENCE_THRESHOLD = 0.72      # tuned to reject normal traffic

results = model(frame, conf=0.72, iou=0.45, imgsz=640, max_det=10)

# 4-condition accident check:
accident_detected = (
    len(detections) >= 1 and              # at least one detection
    max_confidence >= 0.72 and            # high confidence only
    any(d["confidence"] >= 0.72 ...) and  # confirmed high-conf detection
    not _is_normal_traffic(detections)    # NOT normal flowing traffic
)
```

**Normal traffic filter (`_is_normal_traffic`):**
- If 6+ high-confidence vehicles detected → busy highway, not an accident
- If no bounding boxes overlap → vehicles are spaced normally → normal traffic
- Only returns False (accident) when vehicles are abnormally close/overlapping (IoU > 0.15)

**YOLO → Dashboard → LLM pipeline:**
```
Image Upload → /api/yolo → FastAPI /detect → detection result
     ↓
sessionStorage stores: detected, confidence, lat, lng, location_name, type, severity
     ↓
Dashboard reads sessionStorage → sets activeIncidentContext + refreshTrigger++
     ↓
RightSidebar useEffect([refreshTrigger]) → re-fetches all 3 LLM features
     ↓
/api/copilot receives forceRefresh:true → cache busted → fresh LLM calls
     ↓
All panels update with location-specific AI responses
```

---

## Database — Supabase Tables

### signals — Real Ahmedabad Intersections

| Signal ID | Intersection Name | Current Green | GPS Coordinates |
|-----------|------------------|--------------|-----------------|
| SIG-001 | Sarkhej–SG Highway Junction | 90s | Real Ahmedabad GPS |
| SIG-002 | Shivranjani Cross Roads | 120s | Real Ahmedabad GPS |
| SIG-003 | Nehru Nagar Circle | 75s | Real Ahmedabad GPS |
| SIG-004 | Prahladnagar Rd Signal | 90s | Real Ahmedabad GPS |

### incidents — Active Incidents

| Location | Type | Severity |
|----------|------|---------|
| SG Highway near Vastrapur Lake | Multi-vehicle collision | CRITICAL 8/10 |
| Ashram Road near Income Tax Circle | Heavy traffic jam | HIGH 6/10 |
| CG Road near Swastik Cross Roads | Signal malfunction | HIGH 5/10 |
| Relief Road near Kalupur Station | Road waterlogged | MEDIUM 4/10 |
| Nehru Bridge Riverfront | Two-wheeler skid | MEDIUM 4/10 |
| Maninagar Cross Roads | Power outage signal | HIGH 5/10 |

---

## File Structure

```
project-root/
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── copilot/route.ts          ← Multi-LLM backend (5 features, 3 models)
│   │   │   ├── data/
│   │   │   │   ├── signals/route.ts      ← Supabase: SELECT * FROM signals
│   │   │   │   ├── speed/route.ts        ← Supabase: SELECT * FROM speed_feed
│   │   │   │   └── incidents/route.ts    ← Supabase: SELECT * FROM incidents
│   │   │   └── yolo/route.ts             ← Proxy: Next.js → FastAPI port 8000
│   │   ├── dashboard/page.tsx            ← War-room command dashboard
│   │   ├── upload/page.tsx               ← Image upload → YOLO → redirect
│   │   ├── page.tsx                      ← Animated intro → /dashboard
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── GlassNav.tsx              ← Top nav, live clock, user badge
│   │   │   ├── LeftSidebar.tsx           ← Supabase incidents, checklist, stats
│   │   │   ├── IncidentMap.tsx           ← React Leaflet, speed dots, tooltips
│   │   │   ├── RightSidebar.tsx          ← 3-tab panel: Signals / Routes / Drafts
│   │   │   ├── FloatingChat.tsx          ← Groq Q&A widget
│   │   │   ├── StatCards.tsx             ← 5 incident metric cards
│   │   │   ├── SignalRow.tsx             ← Single signal card + Apply button
│   │   │   ├── RouteCard.tsx             ← Single diversion route card
│   │   │   └── AlertDraftCard.tsx        ← WhatsApp / VMS / Radio draft
│   │   └── shared/
│   │       ├── GlassNav.tsx              ← Glassmorphism navigation bar
│   │       └── GlassCard.tsx             ← Reusable glass card component
│   │
│   └── lib/
│       └── supabase.ts                   ← Supabase client initialisation
│
├── yolo_server.py                        ← FastAPI server (port 8000)
├── Accident-Detection-Model-master/
│   └── yolov8s.pt                        ← Custom trained YOLOv8s weights
├── START.bat                             ← One-click launcher (both servers + browser)
├── .env.local                            ← All API keys (see Environment Setup)
├── package.json
└── next.config.ts
```

---

## Setup and Run Instructions

### Prerequisites

```
Node.js  ≥ 18.0.0
Python   ≥ 3.10
npm
```

### Step 1 — Clone and install frontend

```bash
git clone https://github.com/yugariwala/traffic-copilot
cd traffic-copilot
npm install
```

### Step 2 — Environment variables

Create `.env.local` in the project root:

```env
# LLM APIs — all free tier
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
OPENROUTER_API_KEY=your_openrouter_api_key

# Supabase — real Ahmedabad data
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get API keys (all free):
- Gemini: https://aistudio.google.com/app/apikey
- Groq: https://console.groq.com
- OpenRouter: https://openrouter.ai/keys
- Supabase: https://supabase.com/dashboard

### Step 3 — Python environment and YOLO server

```bash
# Create virtual environment
python -m venv yolo_env
source yolo_env/bin/activate        # Windows: yolo_env\Scripts\activate

# Install dependencies
pip install fastapi uvicorn ultralytics pillow numpy

# Confirm yolov8s.pt is in place
ls Accident-Detection-Model-master/yolov8s.pt   # must exist

# Start the YOLO FastAPI server
python yolo_server.py
# Server starts at http://localhost:8000
# Verify: curl http://localhost:8000/health
```

### Step 4 — Start the Next.js frontend

```bash
# In a separate terminal (YOLO server must stay running)
npm run dev
# Dashboard at http://localhost:3000
```

### Step 5 — Or use the one-click launcher (Windows)

```
Double-click START.bat
# Starts both servers + opens dashboard in browser automatically
```

### Step 6 — Verify everything is running

```
http://localhost:8000/health     → { "ready": true, "confidence_threshold": 0.72 }
http://localhost:3000            → Animated intro screen
http://localhost:3000/dashboard  → War-room dashboard
http://localhost:3000/upload     → Image upload page
```

---

## Pre-Demo Checklist

```
Environment
[ ] All 5 keys in .env.local — GEMINI, GROQ, OPENROUTER, SUPABASE_URL, SUPABASE_ANON_KEY
[ ] .env.local is NOT committed to git

Python / YOLO
[ ] python yolo_server.py running in terminal 1
[ ] curl http://localhost:8000/health returns { "ready": true }
[ ] CONFIDENCE_THRESHOLD = 0.72 in yolo_server.py
[ ] yolov8s.pt path confirmed

Database
[ ] Supabase project reachable
[ ] /api/data/signals returns data
[ ] /api/data/incidents returns data
[ ] /api/data/speed returns data

Frontend
[ ] npm run dev running in terminal 2 — zero errors
[ ] Animated intro plays and redirects to /dashboard
[ ] YOLO Online badge visible (green dot)
[ ] Signal tab — 4 signals visible, Apply / Apply All works
[ ] Routes tab — 3 Ahmedabad roads with GPS coordinates
[ ] Alerts tab — WhatsApp/VMS/Radio visible
[ ] Chat — Groq reply in under 2 seconds
[ ] YOLO simulate button → 92% detection badge appears
[ ] After simulate → all 3 right panels reload with fresh data
[ ] "AI features updated for: [Location]" banner appears

Demo
[ ] Demo rehearsed 3 times minimum
[ ] All members can answer: "Why 3 LLMs?"
[ ] All members can answer: "What does YOLO detect?"
[ ] All members can answer: "Is the data real?"
[ ] Laptop plugged in, one browser tab, screen brightness maximum
```

---

## Demo Script

> Total time: 2 minutes. Rehearse minimum 3 times.

| Time | Action | What judges see |
|------|--------|----------------|
| T+0:00 | Open dashboard | Ahmedabad map, stat cards, 6 incidents in left sidebar, YOLO Online badge |
| T+0:10 | Point to stat cards | *"CRITICAL incident — 2 of 4 lanes blocked — 45 min clearance — 2 ambulances dispatched."* |
| T+0:20 | Click Simulate YOLO | 92% confidence badge appears — *"Our custom YOLOv8s model detected the accident."* |
| T+0:30 | Point to blue banner | *"refreshTrigger fired — all 4 AI agents re-fetched with the new location context."* |
| T+0:40 | Click Signal Retiming tab | 4 signal cards: IMMEDIATE / NEXT_CYCLE / MONITOR. *"Sarkhej Junction — 90s cut to 45s — IMMEDIATE."* → Click Apply All |
| T+0:55 | Click Diversion Routes | *"Groq recommended 3 real Ahmedabad roads with GPS coordinates."* → Click Activate → green polyline on map |
| T+1:10 | Click Alert Drafts | *"Llama 4 Scout drafted WhatsApp, VMS board, and radio alerts. VMS is within the 80-char limit."* |
| T+1:25 | Open chat, type: "Is lane 2 safe to open?" | Groq replies in <1 second with context-aware answer |
| T+1:45 | Closing | *"Custom CV model. Real Supabase database. Three LLMs. One screen. Sixty seconds. YOLO sees it. The LLMs decide. The officer commands."* |
| T+2:00 | Questions | — |

---

## Judge Q&A — Prepared Answers

**"Why 3 LLMs?"**
Each model is used for what it does best. Gemini for structured JSON with exact signal timing numbers, Groq for sub-1-second responses in the orchestrator and chat, Llama 4 Scout for creative multi-format alert writing. Using 3 separate providers eliminates single-point rate limit risk.

**"What does YOLO detect?"**
We trained a YOLOv8s model on 3,200 accident images. It runs with a 0.72 confidence threshold and a multi-condition validator that checks bounding box overlap — so normal highway traffic with evenly-spaced vehicles doesn't trigger false positives. Only real collision patterns pass.

**"Is the data real?"**
The Supabase database has real Ahmedabad intersection GPS coordinates and real road names. The incidents are constructed scenarios at real locations. LLM responses are real API calls — not pre-cached.

**"What's the database?"**
Supabase PostgreSQL — 3 tables. Real Ahmedabad intersections with GPS coordinates, speed history, and incident records including casualty counts and response times.

**"Why not Google Maps API?"**
Google Maps doesn't allow road removal for routing simulation — you can't model a road closure. React Leaflet with OpenStreetMap is free, has no quota risk mid-demo, and gives us the real Ahmedabad road network.

**"What if a model is slow or fails?"**
Every feature has a fallback chain. If any LLM fails, hardcoded or dynamically-generated fallback data is returned. The dashboard never shows an error to the officer — a panel always has something useful.

**"How does YOLO trigger the LLMs?"**
YOLO detection → sessionStorage → dashboard reads it → sets `refreshTrigger++` and `activeIncidentContext` → RightSidebar's `useEffect([refreshTrigger])` re-fetches all 3 features with `forceRefresh: true` → cache is busted → fresh LLM calls with the new location.

---

## What This Is Not

We built exactly what is described above. These things are not built and not claimed:

- **No live RTSP or CCTV stream** — image upload triggers `yolov8s.pt` on a static frame, or the simulate button is used
- **No real IoT sensor integration** — speed data is from Supabase; we never claim live sensors
- **No user authentication** — judges do not need to log in
- **No Docker** — `python yolo_server.py` and `npm run dev` is the entire startup (or `START.bat`)
- **No multi-city support** — Ahmedabad corridor only
- **No mobile layout** — designed for desktop command stations
- **No additional YOLO training** — 3,200 images is the training set used

---

<div align="center">

**PULSE · TrafficCoPilot · AETRIX 2026 · PDEU, Gandhinagar, Gujarat**

*YOLOv8s custom model · Supabase PostgreSQL · Gemini + Groq + Llama 4 Scout · Next.js 16*

*Built in 24 hours for PS-3 Smart Transportation.*

---

> *"YOLO sees it. The LLMs decide. The officer commands."*

</div>
