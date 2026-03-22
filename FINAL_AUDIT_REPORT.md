# === POST-MERGE AUDIT REPORT ===

**Audit Date:** 2026-03-22 05:42 IST  
**Project:** TrafficCoPilot — Next.js 16 + FastAPI + Supabase + Multi-LLM  
**Files Scanned:** 35 source files (excl. node_modules, .next, pulse-main, backups)  
**APIs Tested:** 8/8  
**Env Vars:** 5/5 present (GEMINI_API_KEY, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, GROQ_API_KEY, OPENROUTER_API_KEY)

---

## SECTION 1 — CRITICAL BUGS (breaking features)

**Bug #1:** `RightSidebar.tsx` → line 235 → **`route.via.join(' → ')` crashes**  
- **Problem:** API returns `via` as a **string** (e.g. `"Judges Bungalow Jn → Shivranjani Cross → 100 Feet Road"`). Calling `.join()` on a string throws `TypeError: route.via.join is not a function`. This breaks the **entire Routes tab**.  
- **Exact Fix:** Change `via={route.via.join(' → ')}` to `via={Array.isArray(route.via) ? route.via.join(' → ') : route.via}`

**Bug #2:** `route.ts` → **No `orchestrate` branch exists**  
- **Problem:** Line 341 returns `{ error: "Unknown feature" }` with status 400 for `feature: "orchestrate"`. If any frontend code calls orchestrate, it gets a 400 error.  
- **Exact Fix:** Not a blocker for current frontend (dashboard/page.tsx doesn't call orchestrate). But if YOLO integration is re-added, this needs an orchestrate branch.

**Bug #3:** `StatCards.tsx` → **Dark theme in light glassmorphism dashboard**  
- **Problem:** Uses `bg-gray-900/90`, `bg-gray-800/80`, `text-white`, `text-gray-400`, `border-gray-700/50` — this is the old dark mode theme. The rest of the dashboard is light glassmorphism.  
- **Exact Fix:** Change to light glass theme: `bg-white/70 backdrop-blur-md`, `border-white/50`, `text-[#18181b]`, `text-[#71717a]` matching the rest of the UI.

---

## SECTION 2 — VARIABLE MISMATCHES (frontend expects X, API returns Y)

**Mismatch #1:** `RouteCard.tsx` → `traffic` prop typed as `'Low' | 'Medium' | 'High'`  
- API returns: `"light"`, `"moderate"`, `"heavy"` (lowercase, different words)  
- **Fix:** Either change RouteCard's `trafficDot` keys to `{ light: '#00c97d', moderate: '#ffaa00', heavy: '#ff4444' }`, or normalize in RightSidebar before passing.

**Mismatch #2:** `RightSidebar.tsx` hardcodes `ROUTE_COORDS` with keys `"A"`, `"B"`, `"C"`  
- API route.ts normalizes to `"A"`, `"B"`, `"C"` (line 267-270) ✅  
- But API also returns `coordinates` array in each route — frontend ignores this and uses its own hardcoded coords.  
- **Fix:** Low priority — works as-is, but could use API coords instead.

---

## SECTION 3 — MISSING FILES OR IMPORTS

**Missing #1:** `src/app/components/` directory (OLD) still exists with 6 dead files  
- Old files: `AlertDraftCard.tsx`, `FloatingChat.tsx`, `IncidentMap.tsx`, `RightPanel.tsx`, `RouteCard.tsx`, `SignalRow.tsx`  
- These are NOT imported by anything (dashboard uses `@/components/dashboard/` path)  
- **Fix:** Delete `src/app/components/` directory — it's dead code from the pre-merge backend.

**Missing #2:** No `src/lib/supabase.ts` existed before merge — was copied from pulse-main  
- Now exists at `src/lib/supabase.ts` ✅ — API routes import from `@/lib/supabase` ✅  
- **Status:** WORKING

---

## SECTION 4 — SILENT FAILURES (no error but wrong data)

**Failure #1:** `LeftSidebar.tsx` → All incident data is **hardcoded**  
- Shows "SG Highway, Vastrapur Lake", "3 Injured", "1 Critical", "4 Vehicles", etc.  
- Does NOT fetch from `/api/data/incidents`  
- **Fix:** Could wire to Supabase incident data, but acceptable for demo.

**Failure #2:** `IncidentMap.tsx` → All map dots/signals are **hardcoded**  
- RED_DOTS, YELLOW_DOTS, GREEN_DOTS, SIGNAL_DOTS arrays are all static  
- Does NOT respond to signal retiming "Apply" actions  
- **Fix:** Acceptable for demo — map dots are decorative and look correct.

**Failure #3:** `GlassNav.tsx` → "New Incident" button navigates to `/upload`  
- Upload page exists but doesn't connect to YOLO backend  
- **Fix:** Low priority — decorative for demo.

---

## SECTION 5 — CONFIRMED WORKING

| Feature | Status | Notes |
|---|---|---|
| Animated intro page (`/`) | ✅ WORKING | Canvas animation, countdown, auto-redirect |
| Dashboard layout (`/dashboard`) | ✅ WORKING | 3-column glassmorphism layout |
| GlassNav header | ✅ WORKING | Live clock, branding, search bar |
| LeftSidebar | ✅ WORKING | Incident summary, casualty stats, response checklist |
| IncidentMap | ✅ WORKING | Ahmedabad map, red/yellow/green dots, signal markers, popups, route polylines |
| RightSidebar Signals tab | ✅ WORKING | Fetches real Gemini data, shows signal cards with Apply buttons |
| RightSidebar Alerts tab | ✅ WORKING | Fetches real OpenRouter data, shows WhatsApp/VMS/Radio with Publish buttons |
| FloatingChat | ✅ WORKING | feature:"query" + message string → Groq AI reply |
| Supabase signals API | ✅ WORKING | Returns real signal data |
| Supabase incidents API | ✅ WORKING | Returns real incident data |
| YOLO health API | ✅ WORKING | Python FastAPI backend online |
| All fetch paths relative | ✅ VERIFIED | All use `/api/copilot`, `/api/data/*`, `/api/yolo` |
| Tailwind v3 + PostCSS | ✅ WORKING | @import before @tailwind, autoprefixer configured |
| All 5 API routes preserved | ✅ VERIFIED | copilot, data/signals, data/speed, data/incidents, yolo |

---

## SECTION 6 — API TEST RESULTS

| Endpoint | Status | Type | Shape Valid | Notes |
|---|---|---|---|---|
| signal_retiming | 200 | REAL (Gemini) | ✅ `{signals:[...]}` | Returns 4 signals with id, name, currentGreen, recommended, priority, reason |
| diversion_routes | 200 | REAL (Groq) | ✅ `{routes:[...]}` | IDs normalized to A/B/C ✅, `via` is string (causes crash in frontend) |
| alert_drafts | 200 | REAL (OpenRouter) | ✅ `{drafts:{...}}` | whatsapp, vms, radio fields present |
| query | 200 | REAL (Groq) | ✅ `{reply:string}` | Returns actionable response |
| orchestrate | **400** | **NO BRANCH** | ❌ | Returns `{"error":"Unknown feature"}` |
| Supabase signals | 200 | REAL | ✅ `{signals:[...]}` | Multiple rows |
| Supabase incidents | 200 | REAL | ✅ `{incidents:[...]}` | Multiple rows |
| YOLO health | 200 | REAL | ✅ | Backend online, model loaded |

---

## SECTION 7 — PRIORITY FIX ORDER

**Fix 1 (CRITICAL):** `RightSidebar.tsx` line 235  
→ Change `via={route.via.join(' → ')}` to `via={Array.isArray(route.via) ? route.via.join(' → ') : route.via}`  
→ Without this fix, the **Routes tab crashes** every time.

**Fix 2 (VISUAL):** `StatCards.tsx` — Replace dark theme with light glassmorphism  
→ Change `bg-gray-900/90` → `bg-white/60 backdrop-blur-md`  
→ Change `bg-gray-800/80` → `bg-white/50 border border-white/40`  
→ Change `text-white` / `text-gray-400` → `text-[#18181b]` / `text-[#71717a]`  
→ Without this fix, the stat cards look completely out of place (dark bar in light UI).

**Fix 3 (DATA):** `RouteCard.tsx` line 18  
→ Change `trafficDot` keys from `{ Low: ..., Medium: ..., High: ... }` to `{ light: ..., moderate: ..., heavy: ..., Low: ..., Medium: ..., High: ... }` to handle both API responses.

**Fix 4 (CLEANUP):** Delete `src/app/components/` directory  
→ `Remove-Item -Recurse -Force src/app/components`  
→ These 6 old files are dead code that could cause confusion.

**Fix 5 (OPTIONAL):** Add `orchestrate` branch to `route.ts`  
→ Only needed if YOLO simulation trigger is re-added to dashboard.  
→ Can combine signal_retiming + diversion_routes + alert_drafts in one call.
