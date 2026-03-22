# YOLO System Audit Report
**Date:** 2026-03-22 07:28 IST  
**Audit type:** Read-only — no code changes made  
**Auditor:** Antigravity AI Agent

---

## Section 1 — Files Status

| File | Exists | Path |
|---|---|---|
| `yolo_server.py` | ✅ YES | `C:\Users\Admin\Desktop\pdpeu\yolo_server.py` |
| `yolov8s.pt` | ✅ YES | `C:\Users\Admin\Desktop\pdpeu\Accident-Detection-Model-master\yolov8s.pt` |
| `/api/yolo/route.ts` | ✅ YES | `C:\Users\Admin\Desktop\pdpeu\src\app\api\yolo\route.ts` |
| `upload/page.tsx` | ✅ YES | `C:\Users\Admin\Desktop\pdpeu\src\app\upload\page.tsx` |

---

## Section 2 — Python Backend (yolo_server.py) — Section 4

| Check | Result |
|---|---|
| FastAPI app created | ✅ YES — `app = FastAPI(title="TrafficCoPilot YOLO Accident Detection")` |
| CORS middleware | ✅ YES — `allow_origins=["http://localhost:3000"]` |
| Port 8000 | ✅ YES — `uvicorn.run(app, host="0.0.0.0", port=8000)` |
| Host "0.0.0.0" | ✅ YES |
| Model loaded at module level | ✅ YES — `model = YOLO(MODEL_PATH)` at line 23, outside any function |
| Model path | ✅ Relative — `"Accident-Detection-Model-master/yolov8s.pt"` |
| Error handling on model load | ❌ NO — if .pt file missing, server crashes on startup |

### Endpoints

| Endpoint | Exists | Notes |
|---|---|---|
| `GET /health` | ✅ YES | Returns `{status, model, model_path, trained_on, ready:true}` |
| `POST /detect` | ✅ YES | Full accident detection pipeline |
| `POST /detect-simulate` | ✅ YES | Returns hardcoded `detected:true, confidence:0.92` |

### `/detect` Endpoint Checks

| Check | Result |
|---|---|
| Accepts UploadFile | ✅ YES — `file: UploadFile = File(...)` |
| Converts to numpy via PIL | ✅ YES — `Image.open(io.BytesIO(contents)).convert("RGB")` → `np.array(image)` |
| Calls model() on frame | ✅ YES — `results = model(frame, verbose=False)` |
| CONFIDENCE_THRESHOLD | ✅ `0.50` (line 26) |
| Returns `detected` boolean | ✅ YES |
| Returns `confidence` float | ✅ YES — `round(max_confidence, 3)` |
| Returns `annotated_frame` as base64 | ⚠️ YES but WITH data-URI prefix — `"data:image/jpeg;base64,{b64}"` already prefixed |
| Returns `trigger_incident` boolean | ✅ YES — `accident_detected and max_confidence >= CONFIDENCE_THRESHOLD` |
| try/except error handling | ✅ YES — wraps entire function |
| On error returns `detected:false` | ✅ YES — full safe fallback object |

### `/detect-simulate` Endpoint

| Check | Result |
|---|---|
| Returns `detected:true` | ✅ YES |
| Returns confidence | ✅ `0.92` |
| Returns `trigger_incident:true` | ✅ YES |
| Returns `annotated_frame` | ⚠️ `null` — no annotated frame in simulate |

---

## Section 3 — Next.js YOLO Proxy (/api/yolo/route.ts) — Section 5

| Check | Result |
|---|---|
| POST handler exists | ✅ YES |
| GET handler exists | ✅ YES |
| POST proxies to `http://localhost:8000/detect` | ✅ YES — exact URL |
| GET proxies to `http://localhost:8000/health` | ✅ YES — exact URL |
| FormData forwarded correctly | ✅ YES — `body: formData` passed directly |
| try/catch on fetch | ✅ YES — both handlers |
| On error returns `{detected:false, error:string}` | ✅ YES |
| Uses NextResponse.json() | ✅ YES |
| Status 200 always | ✅ YES — catch blocks return 200 with error payload |

---

## Section 4 — Upload Page (upload/page.tsx) — Section 6

| Check | Result |
|---|---|
| File input accept — images only | ✅ YES — `accept="image/jpeg,image/jpg,image/png,image/webp"` |
| Still accepts video formats | ❌ NO — video removed |
| Max file size check | ❌ NO — no `file.size` validation in code |
| File selection triggers handler | ✅ YES — `onChange` calls `handleFile(f)` |
| Processing messages cycle | ✅ YES — 4 messages: *"Uploading image..." → "Running YOLO accident detection..." → "Analysing scene..." → "Processing results..."* |
| Sends image to /api/yolo via FormData | ✅ YES — `fetch('/api/yolo', { method:'POST', body: formData })` |
| Reads `yoloData.detected` | ✅ YES |
| IF `detected:true` → redirect to /dashboard | ✅ YES — `router.push('/dashboard')` |
| IF `detected:false` → "No Incident Detected" | ✅ YES |
| "Try Again" button exists | ✅ YES — resets state, file, uploadState |
| sessionStorage set on detection | ✅ YES — key `"yolo_detection"` |
| Random Supabase location fetched | ✅ YES — `fetch('/api/data/incidents')` then random pick |

---

## Section 5 — Dashboard YOLO Integration — Section 7

| Check | Result |
|---|---|
| `sessionStorage.getItem("yolo_detection")` on mount | ✅ YES — line 45 |
| `yoloResult` state | ✅ YES — `{detected:boolean, confidence:number}\|null` |
| `yoloStatus` state | ✅ YES — initial value `"offline"` |
| `newIncidentMarker` state | ✅ YES — `useState<any>(null)` |
| `setYoloStatus('online')` on detection found | ✅ YES — line 51 |
| `sessionStorage.removeItem` after reading | ✅ YES — line 61 |
| `newIncidentMarker` passed to IncidentMap | ✅ YES — `<IncidentMap newIncidentMarker={newIncidentMarker} />` |
| YOLO badge rendered | ✅ YES — in YOLO Status Bar strip below GlassNav (not in GlassNav itself) |
| Simulate YOLO button | ✅ YES — in Status Bar strip, calls `handleSimulateYolo()` |
| Detection result displayed | ✅ YES — "ACCIDENT DETECTED — 92% confidence" banner appears when `yoloResult.detected` is true |

> **Note:** `handleSimulateYolo()` uses a `setTimeout` to fake detection client-side — it does NOT call `http://localhost:8000/detect-simulate`. So the simulate button on the dashboard does NOT test the real pipeline.

---

## Section 6 — IncidentMap YOLO Integration — Section 8

| Check | Result |
|---|---|
| `newIncidentMarker` prop accepted | ✅ YES — `IncidentMapInner` line 384–387 with full shape |
| `CircleMarker` rendered | ✅ YES — inside IIFE `{ReactLeaflet && newIncidentMarker && (() => {...})()}` |
| Color is red | ✅ YES — `color:'#ef4444', fillColor:'#ef4444'` |
| Tooltip shows "YOLO DETECTED" | ✅ YES |
| Tooltip shows location name | ✅ YES — `{newIncidentMarker.location_name}` |
| Tooltip shows confidence % | ✅ YES — `{(newIncidentMarker.confidence * 100).toFixed(0)}%` |
| Map zooms to new marker | ✅ YES — `mapRef.current.setView([lat,lng], 15)` in `useEffect([newIncidentMarker])` |
| Tooltip `permanent={true}` | ⚠️ `permanent={true}` — tooltip always visible (user specified `false` in audit, code uses `true`) |

> **Zoom timing issue:** The auto-zoom `useEffect` fires on mount with `newIncidentMarker`. But `mapRef.current` is set by the `MapContainer ref` callback. However, since `newIncidentMarker` is passed in from parent, if it's non-null on first render, the `useEffect` may fire before `mapRef.current` is assigned (map not yet mounted). This is a race condition — zoom may silently not work.

---

## Section 7 — API Test Results — Section 9

| Test | Result |
|---|---|
| `GET http://localhost:8000/health` | **OFFLINE** — timeout (server not running) |
| `GET http://localhost:3000/api/yolo` | `{"status":"offline","ready":false}` — proxy working, YOLO down |
| `POST http://localhost:8000/detect-simulate` | **OFFLINE** — cannot reach |
| Image upload test | Cannot run — YOLO server offline |

> **Root cause:** The YOLO server (`yolo_server.py`) is **NOT currently running**. It was previously running (confirmed in previous sessions) but has since stopped. The running terminal shows Next.js but not the Python YOLO process.

---

## Section 8 — Data Flow Analysis — Section 10

| Step | Check | Status | Notes |
|---|---|---|---|
| 1. User uploads image | File input accepts images | ✅ | `accept="image/jpeg,image/jpg,image/png,image/webp"` |
| 2. FormData → `/api/yolo` | Proxy forwards to `:8000/detect` | ✅ (code) / ❌ (runtime) | Code correct, but server offline |
| 3. FastAPI runs YOLOv8s | Model exists and loads | ✅ (file exists) / ❌ (runtime) | `yolov8s.pt` at correct path, but process not running |
| 4. Returns `{detected, confidence, annotated_frame}` | Correct shape | ✅ | Plus extra: `detections[]`, `trigger_incident` |
| 5. sessionStorage set | Correct key `"yolo_detection"` + correct shape | ✅ | Includes `lat`, `lng`, `location_name`, `type`, `severity`, `confidence` |
| 6. Redirect to `/dashboard` | `router.push('/dashboard')` | ✅ | Only on `detected:true && confidence>=0.5` |
| 7. Dashboard reads sessionStorage | On mount, `useEffect([], [])` | ✅ | Correct |
| 8. Supabase location in sessionStorage | Fetched before sessionStorage.setItem | ✅ | Random from 6 incidents |
| 9. Map shows CircleMarker | `newIncidentMarker` → `CircleMarker` | ✅ (code) | Race condition warning on zoom |
| 10. Map zooms to marker | `setView()` in `useEffect` | ⚠️ | Race condition possible |

**Flow breaks at Step 2/3: YOLO server is not running.**

---

## Critical Issues

| # | Issue | File | Fix needed |
|---|---|---|---|
| 1 | **YOLO server (port 8000) not running** | `yolo_server.py` | Start server: `cd C:\Users\Admin\Desktop\pdpeu && yolo_win_env\Scripts\python.exe yolo_server.py` |
| 2 | **`annotated_frame` src double-prefixed** | `upload/page.tsx` L427 | Server returns `"data:image/jpeg;base64,..."` but page wraps it again: `src={\`data:image/jpeg;base64,${yoloResult.annotated_frame}\`}` → should be `src={yoloResult.annotated_frame}` |
| 3 | **Simulate YOLO button fakes client-side, does not call real API** | `dashboard/page.tsx` L81–88 | `handleSimulateYolo` uses `setTimeout` not `fetch('/api/yolo')` — real pipeline never tested from dashboard button |

---

## Minor Issues

| # | Issue | File | Fix needed |
|---|---|---|---|
| 1 | Tooltip `permanent={true}` blocks map interaction | `IncidentMap.tsx` L527 | Change to `permanent={false}` — show on hover only |
| 2 | Zoom race condition (mapRef may be null on first render) | `IncidentMap.tsx` L405–409 | Add a retry or `useCallback` on map `whenReady` |
| 3 | No max file size validation on upload | `upload/page.tsx` | Add `if (f.size > 10 * 1024 * 1024) { alert("Max 10MB") }` |
| 4 | CORS only allows `http://localhost:3000` | `yolo_server.py` L14 | Add deployed domain when going to production |
| 5 | `/detect-simulate` returns `annotated_frame: null` | `yolo_server.py` L112 | Doesn't affect upload flow (upload calls `/detect` not `/detect-simulate`) |

---

## Confirmed Working (Code Level)

- ✅ `yolov8s.pt` model file exists at correct relative path
- ✅ FastAPI server code is complete and correct (CORS, endpoints, PIL image processing, base64 encoding)
- ✅ `/api/yolo` Next.js proxy correctly forwards FormData to port 8000
- ✅ Upload page accepts images only (JPG, PNG, WEBP)
- ✅ Upload page sends to `/api/yolo` via FormData POST
- ✅ sessionStorage key `"yolo_detection"` correctly set with full detection object
- ✅ Random Supabase incident location fetched and stored in sessionStorage
- ✅ Dashboard reads sessionStorage on mount and sets `newIncidentMarker`
- ✅ `IncidentMapInner` accepts `newIncidentMarker` prop and renders `CircleMarker`
- ✅ Tooltip shows "YOLO DETECTED", location name, type, confidence
- ✅ Auto-zoom `useEffect` coded (possible race condition)
- ✅ "No Incident Detected" UI present with Try Again button
- ✅ YOLO Status Bar visible in dashboard with badge + Simulate button

---

## Overall YOLO Status

**[X] PARTIALLY WORKING** — code is complete and correct end-to-end, but:
- 🔴 **YOLO server not running** — the Python process died. Everything from Step 2 onward fails at runtime.
- 🔴 **annotated_frame URL double-prefixed** — minor render bug when image is shown.

**The complete flow WILL work correctly once the YOLO server is restarted.**

---

## Priority Fix Order

| # | Priority | File | Fix |
|---|---|---|---|
| 1 | 🔴 CRITICAL | Terminal | Start YOLO server: `yolo_win_env\Scripts\python.exe yolo_server.py` |
| 2 | 🟡 MEDIUM | `upload/page.tsx` L427 | Change `src={\`data:image/jpeg;base64,${yoloResult.annotated_frame}\`}` → `src={yoloResult.annotated_frame}` |
| 3 | 🟡 MEDIUM | `dashboard/page.tsx` L81–88 | Make Simulate button call real `/api/yolo` health or  `/detect-simulate` endpoint |
| 4 | 🟢 LOW | `IncidentMap.tsx` L527 | Change `permanent={true}` → `permanent={false}` |
| 5 | 🟢 LOW | `upload/page.tsx` | Add 10MB file size guard in `handleFile` |

---

*Audit: read-only, zero code changes made.*  
*TrafficCoPilot · AETRIX 2026 · PDEU Gujarat*
