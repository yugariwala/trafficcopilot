'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { GlassNav } from '@/components/shared/GlassNav';
import { LeftSidebar } from '@/components/dashboard/LeftSidebar';
import { RightSidebar } from '@/components/dashboard/RightSidebar';
import { FloatingChat } from '@/components/dashboard/FloatingChat';
import { StatCards } from '@/components/dashboard/StatCards';

const IncidentMap = dynamic(
  () => import('@/components/dashboard/IncidentMap'),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center"
        style={{ background: '#e8edf5' }}>
        <div className="text-sm font-semibold uppercase tracking-widest text-[#8892b0] animate-pulse">
          Initialising map…
        </div>
      </div>
    ),
  }
);

const DEFAULT_INCIDENT_CONTEXT = {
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

export default function DashboardPage() {
  const [activeRouteCoords, setActiveRouteCoords] = useState<[number, number][] | null>(null);
  const [elapsed, setElapsed] = useState(452);

  // YOLO state
  const [yoloStatus, setYoloStatus] = useState<"online"|"offline"|"detecting">("offline");
  const [yoloResult, setYoloResult] = useState<{detected:boolean,confidence:number}|null>(null);
  const [newIncidentMarker, setNewIncidentMarker] = useState<any>(null);

  // LLM re-trigger state
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeIncidentContext, setActiveIncidentContext] = useState(DEFAULT_INCIDENT_CONTEXT);

  // Supabase incidents state
  const [incidents, setIncidents] = useState<any[]>([]);

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Read YOLO detection from sessionStorage (set by upload page)
  useEffect(() => {
    const stored = sessionStorage.getItem('yolo_detection');
    if (stored) {
      try {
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

          // Build new incident context from detected location
          const newCtx = {
            location: detection.location_name,
            type: detection.type || "Traffic Incident",
            severity: detection.severity || "HIGH",
            severity_score: 7,
            lanes_blocked: 2,
            total_lanes: 4,
            time_of_day: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + " IST",
            weather: "Clear",
            emergency_services: "Emergency services dispatched",
            estimated_clearance_minutes: 30,
          };
          setActiveIncidentContext(newCtx);
          setRefreshTrigger(prev => prev + 1);

          // Fire orchestrate for the new detected location
          fetch("/api/copilot", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ feature: "orchestrate", forceRefresh: true, incidentContext: newCtx }),
          }).catch(() => {});
        }
      } catch {}
      sessionStorage.removeItem('yolo_detection');
    }
  }, []);

  // Check YOLO health on mount
  useEffect(() => {
    fetch("/api/yolo")
      .then(r => r.json())
      .then(d => setYoloStatus(s => s === 'online' ? s : (d.ready ? "online" : "offline")))
      .catch(() => setYoloStatus(s => s === 'online' ? s : 'offline'));
  }, []);

  // Fetch Supabase incidents on mount
  useEffect(() => {
    fetch("/api/data/incidents")
      .then(r => r.json())
      .then(d => setIncidents(d.incidents || []))
      .catch(() => {});
  }, []);

  const handleSimulateYolo = async () => {
    setYoloStatus("detecting");
    try {
      const res = await fetch("http://localhost:8000/detect-simulate", { method: "POST" });
      const data = await res.json();
      setYoloResult(data);
      setYoloStatus("online");
      if (data.trigger_incident) {
        const locRes = await fetch("/api/data/incidents");
        const locData = await locRes.json();
        const incidents = locData.incidents || [];
        const random = incidents[Math.floor(Math.random() * incidents.length)];
        if (random) {
          setNewIncidentMarker({
            lat: random.lat,
            lng: random.lng,
            location_name: random.location_name,
            confidence: data.confidence,
            type: random.type,
          });

          // Build new incident context from random Supabase location
          const newCtx = {
            location: random.location_name,
            type: random.type || "Traffic Incident",
            severity: random.severity || "HIGH",
            severity_score: random.severity_score || 7,
            lanes_blocked: random.lanes_blocked || 2,
            total_lanes: random.total_lanes || 4,
            time_of_day: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + " IST",
            weather: "Clear",
            emergency_services: random.emergency_units || "Emergency services dispatched",
            estimated_clearance_minutes: random.response_time_min || 30,
          };
          setActiveIncidentContext(newCtx);
          setRefreshTrigger(prev => prev + 1);
        }
      }
    } catch {
      setYoloStatus("offline");
    }
  };

  return (
    <main
      className="flex flex-col h-screen overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #c8d8f0 0%, #b8cce4 40%, #a8c0d8 100%)' }}
    >
      <GlassNav />

      {/* YOLO Status Bar */}
      <div className="flex items-center gap-2 px-4 py-1.5 shrink-0 z-30"
        style={{ background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.4)' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          background: yoloStatus === "online" ? "#dcfce7" : yoloStatus === "detecting" ? "#fef9c3" : "#f1f5f9",
          color: yoloStatus === "online" ? "#16a34a" : yoloStatus === "detecting" ? "#ca8a04" : "#64748b",
          padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600,
          border: `1px solid ${yoloStatus === "online" ? "#bbf7d0" : yoloStatus === "detecting" ? "#fde68a" : "#e2e8f0"}`
        }}>
          <span style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: yoloStatus === "online" ? "#16a34a" : yoloStatus === "detecting" ? "#ca8a04" : "#94a3b8",
          }}/>
          YOLO {yoloStatus === "detecting" ? "Detecting..." : yoloStatus.charAt(0).toUpperCase() + yoloStatus.slice(1)}
        </span>

        <button
          onClick={handleSimulateYolo}
          disabled={yoloStatus === "detecting"}
          style={{
            background: yoloStatus === "detecting" ? "#fbbf24" : "#ef4444",
            color: 'white', border: 'none',
            padding: '3px 12px', borderRadius: '6px', fontSize: '11px',
            fontWeight: 600, cursor: yoloStatus === "detecting" ? 'wait' : 'pointer',
            opacity: yoloStatus === "detecting" ? 0.7 : 1
          }}
        >
          {yoloStatus === "detecting" ? "Analysing..." : "Simulate YOLO"}
        </button>

        {yoloResult && yoloResult.detected && (
          <div style={{
            background: '#fef2f2', border: '1px solid #fecaca',
            borderRadius: '8px', padding: '3px 12px', fontSize: '11px',
            color: '#dc2626', fontWeight: 600
          }}>
            ACCIDENT DETECTED — {(yoloResult.confidence * 100).toFixed(0)}% confidence
            <span style={{ color: '#6b7280', fontWeight: 400, marginLeft: '8px', fontSize: '10px' }}>
              YOLOv8s Custom · 3,200 imgs
            </span>
          </div>
        )}

        {refreshTrigger > 0 && (
          <div style={{
            background: '#eff6ff', border: '1px solid #bfdbfe',
            borderRadius: '8px', padding: '3px 12px', fontSize: '11px',
            color: '#1d4ed8', fontWeight: 600
          }}>
            ⟳ AI features updated for: {activeIncidentContext.location.split(',')[0]}
          </div>
        )}

        <span style={{ marginLeft: 'auto', fontSize: '10px', color: '#94a3b8', fontWeight: 500 }}>
          Elapsed: {Math.floor(elapsed / 60)}m {elapsed % 60}s
        </span>
      </div>

      <StatCards />

      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        <LeftSidebar incidents={incidents} />
        <IncidentMap activeRouteCoords={activeRouteCoords} newIncidentMarker={newIncidentMarker} />
        <RightSidebar
          onActiveRouteChange={setActiveRouteCoords}
          incidentContext={activeIncidentContext}
          refreshTrigger={refreshTrigger}
        />
      </div>

      <FloatingChat />
    </main>
  );
}
