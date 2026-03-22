'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import 'leaflet/dist/leaflet.css'

// ──────────────────────────────────────────────
// TYPE DEFINITIONS
// ──────────────────────────────────────────────
interface AccidentDot {
  id: string; position: [number,number]; size: number; pulsing: boolean;
  title: string; location: string; severity: string; severityScore: number;
  time: string; units: number; injured: number; status: string; routeKey: string;
}
interface CongestionDot {
  id: string; position: [number,number]; size: number;
  title: string; location: string; severity: string;
  time: string; units: number; delay: string; status: string; routeKey: string;
}
interface ClearDot {
  id: string; position: [number,number]; size: number;
  title: string; location: string;
  extraTime: string; distance: string; trafficLoad: string; status: string; routeKey: string;
}
interface SignalDot {
  id: string; position: [number,number]; size: number;
  name: string; label: string;
  prevGreen: number; newGreen: number; reduction: string;
  note: string; status: 'APPLIED' | 'PENDING' | 'MONITOR'; priority: string; routeKey: string;
}

// ──────────────────────────────────────────────
// HARDCODED DATA
// ──────────────────────────────────────────────
const RED_DOTS: AccidentDot[] = [
  {
    id: 'acc-001', position: [23.0469, 72.5521], size: 22, pulsing: true,
    title: 'Multi-vehicle Collision',
    location: 'SG Highway, near Iscon Cross Roads',
    severity: 'Critical', severityScore: 8,
    time: '2 min ago', units: 4, injured: 3, status: 'ACTIVE', routeKey: 'A',
  },
  {
    id: 'acc-002', position: [23.0310, 72.5980], size: 18, pulsing: false,
    title: 'Two-wheeler Skid',
    location: 'Nehru Bridge, Riverfront',
    severity: 'Medium', severityScore: 4,
    time: '30 min ago', units: 2, injured: 1, status: 'RESPONDING', routeKey: 'B',
  },
]

const YELLOW_DOTS: CongestionDot[] = [
  {
    id: 'cng-001', position: [23.0220, 72.5710], size: 18,
    title: 'Heavy Traffic Jam',
    location: 'Ashram Road, Income Tax Circle',
    severity: 'High', time: '8 min ago', units: 2, delay: '+12 min', status: 'ACTIVE', routeKey: 'B',
  },
  {
    id: 'cng-002', position: [23.0380, 72.5450], size: 18,
    title: 'Road Waterlogged',
    location: 'Relief Road, near Kalupur Station',
    severity: 'Medium', time: '22 min ago', units: 1, delay: '+8 min', status: 'ACTIVE', routeKey: 'C',
  },
  {
    id: 'cng-003', position: [23.0560, 72.5640], size: 16,
    title: 'Signal Malfunction',
    location: 'CG Road, Swastik Cross Roads',
    severity: 'High', time: '15 min ago', units: 2, delay: '+6 min', status: 'RESPONDING', routeKey: 'C',
  },
]

const GREEN_DOTS: ClearDot[] = [
  {
    id: 'clr-001', position: [23.0300, 72.5600], size: 18,
    title: 'Route A — SG Highway Alt',
    location: 'Via Sarkhej Rd → Bopal Circle',
    extraTime: '+8 min', distance: '7.2 km', trafficLoad: 'Low', status: 'CLEAR', routeKey: 'A',
  },
  {
    id: 'clr-002', position: [23.0180, 72.5300], size: 18,
    title: 'Route C — Ring Road South',
    location: 'Via Makarba → SP Ring Road',
    extraTime: '+19 min', distance: '9.1 km', trafficLoad: 'Low', status: 'CLEAR', routeKey: 'C',
  },
]

const SIGNAL_DOTS: SignalDot[] = [
  {
    id: 'sig-001', position: [23.0440, 72.5380], size: 24,
    name: 'Sarkhej–SG Junction', label: 'SIG-001',
    prevGreen: 90, newGreen: 45, reduction: '-50%',
    note: 'Closest to incident – reduce green to flush queue toward alternate route.',
    status: 'PENDING', priority: 'IMMEDIATE', routeKey: 'A',
  },
  {
    id: 'sig-002', position: [23.0330, 72.5530], size: 24,
    name: 'Shivranjani Cross', label: 'SIG-002',
    prevGreen: 120, newGreen: 80, reduction: '-33%',
    note: 'Secondary corridor – moderate reduction to balance load.',
    status: 'APPLIED', priority: 'NEXT CYCLE', routeKey: 'B',
  },
  {
    id: 'sig-003', position: [23.0250, 72.5750], size: 24,
    name: 'Nehru Nagar Circle', label: 'SIG-003',
    prevGreen: 75, newGreen: 60, reduction: '-20%',
    note: 'Monitor for spillover from SG Highway diversion.',
    status: 'MONITOR', priority: 'MONITOR', routeKey: 'B',
  },
  {
    id: 'sig-004', position: [23.0390, 72.5620], size: 24,
    name: 'Prahladnagar Rd Signal', label: 'SIG-004',
    prevGreen: 90, newGreen: 55, reduction: '-39%',
    note: 'Key diversion path – extend green for alternate route traffic.',
    status: 'PENDING', priority: 'NEXT CYCLE', routeKey: 'C',
  },
]

const ROUTE_COORDS: Record<string, [number,number][]> = {
  'A': [[23.0469,72.5521],[23.0420,72.5480],[23.0380,72.5520],[23.0340,72.5580],[23.0300,72.5600],[23.0250,72.5660]],
  'B': [[23.0469,72.5521],[23.0380,72.5600],[23.0310,72.5700],[23.0220,72.5710],[23.0180,72.5780]],
  'C': [[23.0469,72.5521],[23.0430,72.5460],[23.0380,72.5450],[23.0280,72.5380],[23.0180,72.5300]],
}

const ROUTE_STYLES: Record<string, { color: string; weight: number; dashArray: string; opacity: number }> = {
  'A': { color: '#22c55e', weight: 4, dashArray: '10 6', opacity: 0.9 },
  'B': { color: '#1a6bff', weight: 4, dashArray: '10 6', opacity: 0.9 },
  'C': { color: '#f59e0b', weight: 4, dashArray: '10 6', opacity: 0.9 },
}

// ──────────────────────────────────────────────
// POPUP CONTENT BUILDERS
// ──────────────────────────────────────────────
function redPopupHTML(dot: AccidentDot): string {
  const badgeStyle = dot.severity === 'Critical'
    ? 'background:#fee2e2;color:#dc2626'
    : 'background:#fef3c7;color:#b45309'
  return `
    <div style="padding:12px 14px;min-width:210px;font-family:Inter,sans-serif">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
        <div style="width:8px;height:8px;border-radius:50%;background:#ef4444;flex-shrink:0"></div>
        <span style="font-size:12px;font-weight:600;color:#1a1f36;flex:1">${dot.title}</span>
        <span style="font-size:9px;font-weight:700;${badgeStyle};padding:2px 8px;border-radius:20px">${dot.severity.toUpperCase()}</span>
      </div>
      <div style="font-size:10px;color:#8892b0;margin-bottom:10px">📍 ${dot.location}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:10px">
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Injured</div>
          <div style="font-size:17px;font-weight:700;color:#ef4444;line-height:1">${dot.injured}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Units</div>
          <div style="font-size:17px;font-weight:700;color:#1a6bff;line-height:1">${dot.units}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Detected</div>
          <div style="font-size:11px;font-weight:600;color:#1a1f36">${dot.time}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Status</div>
          <div style="font-size:11px;font-weight:700;color:${dot.status==='ACTIVE'?'#dc2626':'#d97706'}">${dot.status}</div>
        </div>
      </div>
    </div>`
}

function yellowPopupHTML(dot: CongestionDot): string {
  return `
    <div style="padding:12px 14px;min-width:210px;font-family:Inter,sans-serif">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
        <div style="width:8px;height:8px;border-radius:50%;background:#f59e0b;flex-shrink:0"></div>
        <span style="font-size:12px;font-weight:600;color:#1a1f36;flex:1">${dot.title}</span>
        <span style="font-size:9px;font-weight:700;background:#fef3c7;color:#b45309;padding:2px 8px;border-radius:20px">${dot.severity.toUpperCase()}</span>
      </div>
      <div style="font-size:10px;color:#8892b0;margin-bottom:10px">📍 ${dot.location}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:10px">
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Delay</div>
          <div style="font-size:17px;font-weight:700;color:#f59e0b;line-height:1">${dot.delay}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Units</div>
          <div style="font-size:17px;font-weight:700;color:#1a6bff;line-height:1">${dot.units}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Reported</div>
          <div style="font-size:11px;font-weight:600;color:#1a1f36">${dot.time}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Status</div>
          <div style="font-size:11px;font-weight:700;color:${dot.status==='RESPONDING'?'#d97706':'#dc2626'}">${dot.status}</div>
        </div>
      </div>
    </div>`
}

function greenPopupHTML(dot: ClearDot): string {
  return `
    <div style="padding:12px 14px;min-width:210px;font-family:Inter,sans-serif">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
        <div style="width:8px;height:8px;border-radius:50%;background:#22c55e;flex-shrink:0"></div>
        <span style="font-size:12px;font-weight:600;color:#1a1f36;flex:1">${dot.title}</span>
        <span style="font-size:9px;font-weight:700;background:#dcfce7;color:#16a34a;padding:2px 8px;border-radius:20px">CLEAR</span>
      </div>
      <div style="font-size:10px;color:#8892b0;margin-bottom:10px">📍 ${dot.location}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:10px">
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Extra Time</div>
          <div style="font-size:17px;font-weight:700;color:#22c55e;line-height:1">${dot.extraTime}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Distance</div>
          <div style="font-size:17px;font-weight:700;color:#1a6bff;line-height:1">${dot.distance}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:11px;font-weight:700;color:#22c55e">${dot.trafficLoad}</div>
        </div>
        <div style="background:rgba(240,244,255,0.9);border-radius:8px;padding:6px 8px">
          <div style="font-size:9px;color:#8892b0;margin-bottom:2px">Status</div>
          <div style="font-size:11px;font-weight:700;color:#16a34a">${dot.status}</div>
        </div>
      </div>
    </div>`
}

function signalPopupHTML(dot: SignalDot): string {
  const sc = dot.status === 'APPLIED' ? '#16a34a' : dot.status === 'MONITOR' ? '#d97706' : '#4f46e5'
  const scBg = dot.status === 'APPLIED' ? '#dcfce7' : dot.status === 'MONITOR' ? '#fef3c7' : '#ede9fe'
  const statusLabel = dot.status === 'APPLIED' ? 'Timing applied & active' : dot.status === 'MONITOR' ? 'Monitoring — no change yet' : 'Pending implementation'
  return `
    <div style="padding:13px 15px;min-width:240px;font-family:Inter,sans-serif">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px">
        <div style="display:flex;align-items:center;gap:6px">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${sc}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="7" r="2" fill="#ef4444" stroke="none"/><circle cx="12" cy="12" r="2" fill="#f59e0b" stroke="none"/><circle cx="12" cy="17" r="2" fill="#22c55e" stroke="none"/></svg>
          <span style="font-size:9px;color:#8892b0;letter-spacing:0.4px">${dot.label}</span>
        </div>
        <span style="font-size:9px;font-weight:700;background:${scBg};color:${sc};padding:2px 8px;border-radius:20px">${dot.priority}</span>
      </div>
      <div style="font-size:12px;font-weight:700;color:#1a1f36;margin-bottom:10px">${dot.name}</div>
      <div style="background:rgba(240,244,255,0.9);border-radius:10px;padding:10px 12px;margin-bottom:10px">
        <div style="font-size:8px;color:#8892b0;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:8px">Signal Timing</div>
        <div style="display:flex;align-items:center;gap:8px">
          <div style="flex:1;text-align:center">
            <div style="font-size:8px;color:#8892b0;margin-bottom:2px">PREVIOUS</div>
            <div style="font-size:22px;font-weight:400;color:rgba(0,0,0,0.28);line-height:1">${dot.prevGreen}s</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:2px">
            <svg width="20" height="13" viewBox="0 0 20 13" fill="none"><path d="M1 6.5h14M11 2l6 4.5-6 4.5" stroke="${sc}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span style="font-size:9px;font-weight:700;color:${sc}">${dot.reduction}</span>
          </div>
          <div style="flex:1;text-align:center">
            <div style="font-size:8px;color:#8892b0;margin-bottom:2px">CURRENT</div>
            <div style="font-size:22px;font-weight:800;color:${sc};line-height:1">${dot.newGreen}s</div>
          </div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:5px;margin-bottom:7px">
        <span style="width:7px;height:7px;border-radius:50%;background:${sc};display:inline-block;flex-shrink:0"></span>
        <span style="font-size:10px;color:#4a5568">${statusLabel}</span>
      </div>
      <div style="font-size:9.5px;color:#8892b0;border-top:1px solid rgba(0,0,0,0.07);padding-top:7px;line-height:1.5">${dot.note}</div>
    </div>`
}

const POPUP_CSS = `
  .leaflet-popup-content-wrapper {
    background: rgba(255,255,255,0.96) !important;
    backdrop-filter: blur(16px) !important;
    -webkit-backdrop-filter: blur(16px) !important;
    border: 1px solid rgba(255,255,255,0.85) !important;
    border-radius: 14px !important;
    box-shadow: 0 8px 32px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.08) !important;
    padding: 0 !important;
  }
  .leaflet-popup-content { margin: 0 !important; }
  .leaflet-popup-tip-container { display: none !important; }
  .leaflet-popup-close-button {
    top: 8px !important; right: 10px !important;
    color: #8892b0 !important; font-size: 18px !important; font-weight: 300 !important;
  }
  @keyframes pulseRing {
    0%   { transform: scale(0.7); opacity: 0.9; }
    100% { transform: scale(2.4); opacity: 0; }
  }
  @keyframes signalBlink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.4; }
  }
`

// ──────────────────────────────────────────────
// DIVICON BUILDER
// ──────────────────────────────────────────────
function buildDivIcon(color: string, size: number, iconSVG: string, pulsing = false) {
  const pulseHTML = pulsing
    ? `<div style="position:absolute;width:100%;height:100%;border-radius:50%;border:2px solid ${color}99;animation:pulseRing 1.8s ease-out infinite;pointer-events:none;top:0;left:0"></div>`
    : ''
  const html = `<div style="
    width:${size}px;height:${size}px;border-radius:50%;
    background:${color};border:2.5px solid white;
    box-shadow:0 2px 8px rgba(0,0,0,0.28),0 0 0 3px ${color}33;
    display:flex;align-items:center;justify-content:center;
    cursor:pointer;position:relative;
  ">${iconSVG}${pulseHTML}</div>`

  // @ts-ignore
  return window.L.divIcon({
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 8)],
    className: '',
  })
}

const TRIANGLE_SVG = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>`
const DOT_SVG   = `<div style="width:5px;height:5px;border-radius:50%;background:white"></div>`
const CHECK_SVG = `<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`

function buildSignalIcon(dot: SignalDot) {
  const c = dot.status === 'APPLIED' ? '#16a34a' : dot.status === 'MONITOR' ? '#d97706' : '#4f46e5'
  const glow = dot.status === 'APPLIED' ? 'rgba(22,163,74,0.25)' : dot.status === 'MONITOR' ? 'rgba(217,119,6,0.25)' : 'rgba(79,70,229,0.25)'
  const blink = dot.status === 'PENDING' ? 'animation:signalBlink 1.2s ease-in-out infinite;' : ''
  const { size } = dot
  const svgSize = Math.round(size * 0.58)
  const html = `<div style="
    width:${size}px;height:${size}px;
    background:#ffffff;
    border-radius:6px;
    border:2.5px solid ${c};
    box-shadow:0 2px 10px ${glow},0 1px 4px rgba(0,0,0,0.12);
    display:flex;align-items:center;justify-content:center;
    cursor:pointer;position:relative;${blink}
  "><svg width="${svgSize}" height="${svgSize}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="5" y="2" width="14" height="20" rx="2"/>
    <circle cx="12" cy="7" r="2" fill="#ef4444" stroke="none"/>
    <circle cx="12" cy="12" r="2" fill="#f59e0b" stroke="none"/>
    <circle cx="12" cy="17" r="2" fill="#22c55e" stroke="none"/>
  </svg></div>`
  // @ts-ignore
  return window.L.divIcon({
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 8)],
    className: '',
  })
}

// ──────────────────────────────────────────────
// TILE SWITCHER (TOP LEVEL)
// ──────────────────────────────────────────────
function TileLayerSwitcher({ isSatellite, setIsSatellite, TileLayer, useMap }: any) {
  const map = useMap()
  useEffect(() => {
    if (!map) return
    const handleZoom = () => {
      setIsSatellite(map.getZoom() >= 15)
    }
    map.on('zoomend', handleZoom)
    return () => { map.off('zoomend', handleZoom) }
  }, [map, setIsSatellite])

  return isSatellite ? (
    <TileLayer
      key="satellite"
      url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      attribution="© Esri World Imagery"
      maxZoom={20}
    />
  ) : (
    <TileLayer
      key="osm"
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution="© OpenStreetMap contributors"
      maxZoom={19}
    />
  )
}

// ──────────────────────────────────────────────
// INNER COMPONENT
// ──────────────────────────────────────────────
function IncidentMapInner({ activeRouteCoords, newIncidentMarker }: {
  activeRouteCoords?: [number, number][] | null;
  newIncidentMarker?: { lat: number; lng: number; location_name: string; confidence: number; type: string } | null;
}) {
  const [activeRouteKey, setActiveRouteKey] = useState<string | null>(null)
  const [isSatellite, setIsSatellite] = useState(false)
  const [L, setL] = useState<any>(null)
  const [ReactLeaflet, setReactLeaflet] = useState<any>(null)
  const mapRef = useRef<any>(null)

  useEffect(() => {
    if (typeof document === 'undefined') return
    if (!document.getElementById('incident-map-css')) {
      const style = document.createElement('style')
      style.id = 'incident-map-css'
      style.textContent = POPUP_CSS
      document.head.appendChild(style)
    }
  }, [])

  // Auto-zoom to YOLO-detected marker
  useEffect(() => {
    if (newIncidentMarker && mapRef.current) {
      mapRef.current.setView([newIncidentMarker.lat, newIncidentMarker.lng], 15)
    }
  }, [newIncidentMarker])

  useEffect(() => {
    Promise.all([
      import('leaflet'),
      import('react-leaflet')
    ]).then(([lMod, rlMod]) => {
      // Fix default icons
      delete (lMod.default.Icon.Default.prototype as any)._getIconUrl
      lMod.default.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })
      // @ts-ignore
      window.L = lMod.default
      setL(lMod.default)
      setReactLeaflet(rlMod)
    })
  }, [])

  if (!L || !ReactLeaflet) {
    return (
      <div style={{ width: '100%', height: '100%', background: '#e8edf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 12, color: '#8892b0' }}>Initialising...</div>
      </div>
    )
  }

  const { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } = ReactLeaflet

  function handleDotClick(routeKey: string) {
    setActiveRouteKey(prev => prev === routeKey ? null : routeKey)
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <MapContainer
        center={[23.0225, 72.5714]}
        zoom={13}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
        ref={mapRef}
      >
        <TileLayerSwitcher 
          isSatellite={isSatellite} 
          setIsSatellite={setIsSatellite} 
          TileLayer={TileLayer} 
          useMap={useMap} 
        />

        {activeRouteCoords && activeRouteCoords.length > 0 && (
          <Polyline
            positions={activeRouteCoords}
            pathOptions={{ color: '#22c55e', weight: 4, dashArray: '10 5', opacity: 0.9 }}
          />
        )}

        {activeRouteKey && ROUTE_COORDS[activeRouteKey] && (
          <Polyline
            positions={ROUTE_COORDS[activeRouteKey]}
            pathOptions={ROUTE_STYLES[activeRouteKey]}
          />
        )}

        {RED_DOTS.map(dot => (
          <Marker
            key={dot.id}
            position={dot.position}
            icon={buildDivIcon('#ef4444', dot.size, TRIANGLE_SVG, dot.pulsing)}
            eventHandlers={{ click: () => handleDotClick(dot.routeKey) }}
          >
            <Popup><div dangerouslySetInnerHTML={{ __html: redPopupHTML(dot) }} /></Popup>
          </Marker>
        ))}

        {YELLOW_DOTS.map(dot => (
          <Marker
            key={dot.id}
            position={dot.position}
            icon={buildDivIcon('#f59e0b', dot.size, DOT_SVG, false)}
            eventHandlers={{ click: () => handleDotClick(dot.routeKey) }}
          >
            <Popup><div dangerouslySetInnerHTML={{ __html: yellowPopupHTML(dot) }} /></Popup>
          </Marker>
        ))}

        {GREEN_DOTS.map(dot => (
          <Marker
            key={dot.id}
            position={dot.position}
            icon={buildDivIcon('#22c55e', dot.size, CHECK_SVG, false)}
            eventHandlers={{ click: () => handleDotClick(dot.routeKey) }}
          >
            <Popup><div dangerouslySetInnerHTML={{ __html: greenPopupHTML(dot) }} /></Popup>
          </Marker>
        ))}

        {SIGNAL_DOTS.map(dot => (
          <Marker
            key={dot.id}
            position={dot.position}
            icon={buildSignalIcon(dot)}
            eventHandlers={{ click: () => handleDotClick(dot.routeKey) }}
          >
            <Popup><div dangerouslySetInnerHTML={{ __html: signalPopupHTML(dot) }} /></Popup>
          </Marker>
        ))}

        {/* YOLO-detected incident marker */}
        {ReactLeaflet && newIncidentMarker && (() => {
          const { CircleMarker, Tooltip } = ReactLeaflet
          return (
            <CircleMarker
              center={[newIncidentMarker.lat, newIncidentMarker.lng]}
              radius={14}
              pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.9, weight: 3 }}
            >
              <Tooltip direction="top" permanent={false} opacity={1} className="">
                <div style={{ fontSize: '12px', minWidth: '160px', fontFamily: 'Inter, sans-serif' }}>
                  <div style={{ fontWeight: 'bold', color: '#dc2626', marginBottom: '4px' }}>YOLO DETECTED</div>
                  <div style={{ fontWeight: 600, color: '#1a1f36' }}>{newIncidentMarker.location_name}</div>
                  <div style={{ color: '#6b7280', fontSize: '11px' }}>{newIncidentMarker.type}</div>
                  <div style={{ color: '#dc2626', fontSize: '11px', marginTop: '4px' }}>
                    Confidence: {(newIncidentMarker.confidence * 100).toFixed(0)}%
                  </div>
                </div>
              </Tooltip>
            </CircleMarker>
          )
        })()}
      </MapContainer>

      {/* Overlays */}
      <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 1000, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.7)', borderRadius: 10, padding: '7px 11px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
        <div style={{ fontSize: 9, fontWeight: 600, color: '#1a1f36' }}>TACTICAL MAP VIEW</div>
        <div style={{ fontSize: 8, color: '#8892b0', marginTop: 1 }}>Ahmedabad City Command</div>
      </div>

      <div style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', zIndex: 1000, background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.7)', borderRadius: 20, padding: '5px 14px', display: 'flex', gap: 12, fontSize: 9, color: '#4a5568', whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
        <span><span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#ef4444', marginRight: 3, verticalAlign: 'middle' }}></span>Accident</span>
        <span><span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#f59e0b', marginRight: 3, verticalAlign: 'middle' }}></span>Congestion</span>
        <span><span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#22c55e', marginRight: 3, verticalAlign: 'middle' }}></span>Clear Route</span>
        <span><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: '#fff', border: '1.5px solid #4f46e5', marginRight: 3, verticalAlign: 'middle' }}></span>Signal Retiming</span>
      </div>

      <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 1000, background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.7)', borderRadius: 9, padding: 3, display: 'flex', gap: 2, boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
        {['+', '−'].map((label, i) => (
          <button key={i} onClick={() => { if (mapRef.current) label === '+' ? mapRef.current.zoomIn() : mapRef.current.zoomOut() }} style={{ width: 26, height: 26, borderRadius: 7, border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18, color: '#4a5568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</button>
        ))}
      </div>

      {isSatellite && <div style={{ position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)', zIndex: 1000, background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20, padding: '4px 12px', fontSize: 9, color: 'rgba(96,165,250,0.9)', fontWeight: 500 }}>SATELLITE VIEW</div>}

      {activeRouteKey && <div style={{ position: 'absolute', bottom: 42, left: '50%', transform: 'translateX(-50%)', zIndex: 1000, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.8)', borderRadius: 10, padding: '7px 16px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 10, boxShadow: '0 2px 12px rgba(0,0,0,0.12)' }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: ROUTE_STYLES[activeRouteKey].color }} />
        <span style={{ fontWeight: 600 }}>{activeRouteKey === 'A' ? 'SG Highway Diversion' : activeRouteKey === 'B' ? 'Ashram Road Alt' : 'Ring Road Bypass'}</span>
        <button onClick={() => setActiveRouteKey(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#8892b0', fontSize: 14 }}>×</button>
      </div>}
    </div>
  )
}

// ──────────────────────────────────────────────
// EXPORT wrapper
// ──────────────────────────────────────────────
interface NewIncidentMarker {
  lat: number; lng: number;
  location_name: string;
  confidence: number;
  type: string;
}

export default function IncidentMap({
  activeRouteCoords,
  newIncidentMarker,
}: {
  activeRouteCoords?: [number, number][] | null;
  newIncidentMarker?: NewIncidentMarker | null;
}) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  if (!mounted) return null
  return <IncidentMapInner activeRouteCoords={activeRouteCoords} newIncidentMarker={newIncidentMarker} />
}
