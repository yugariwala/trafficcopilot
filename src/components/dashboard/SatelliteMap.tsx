'use client';

import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// FIX 11: Circle pulsing DivIcon
const incidentIcon = L.divIcon({
  html: `
    <div style="position:relative; width:16px; height:16px;">
      <div 
        style="
          position:absolute; 
          width:100%; height:100%; 
          background:#ff4444; 
          border-radius:50%; 
          z-index:2;
          box-shadow: 0 0 8px rgba(255,68,68,0.5);
        "
      ></div>
      <div 
        class="incident-pulse-ring"
        style="
          position:absolute; 
          width:100%; height:100%; 
          background:#ff4444; 
          border-radius:50%; 
          z-index:1;
        "
      ></div>
    </div>
  `,
  className: 'incident-marker-container',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

// Standard Icon helper
const createTagIcon = (color: string) => L.divIcon({
  html: `<div style="background:${color}; width:12px; height:12px; border-radius:50%; border:2px solid white; box-shadow:0 2px 4px rgba(0,0,0,0.2);"></div>`,
  className: 'tag-marker',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

interface SatelliteMapProps {
  activeRouteCoords: [number, number][] | null;
}

export function SatelliteMap({ activeRouteCoords }: SatelliteMapProps) {
  return (
    <div className="flex-1 relative overflow-hidden">
      {/* Pulse Animation Styles */}
      <style>{`
        @keyframes incidentPulse {
          0% { transform: scale(1); opacity: 0.8; }
          70% { transform: scale(3.5); opacity: 0; }
          100% { transform: scale(4); opacity: 0; }
        }
        .incident-pulse-ring {
          animation: incidentPulse 2s infinite ease-out;
        }
      `}</style>

      <MapContainer
        center={[23.0469, 72.5521]}
        zoom={15}
        zoomControl={false}
        className="w-full h-full"
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution="&copy; Esri World Imagery"
        />

        {/* FIX 11: Incident Marker at specific coordinates */}
        <Marker position={[23.0469, 72.5521]} icon={incidentIcon}>
          <Popup>
            <div className="text-[11px] font-bold text-red-600 uppercase">
              Incident Center: SG Highway
            </div>
          </Popup>
        </Marker>

        {/* CCTV / Unit Markers */}
        <Marker position={[23.0480, 72.5530]} icon={createTagIcon('#1a6bff')} />
        <Marker position={[23.0450, 72.5510]} icon={createTagIcon('#1a6bff')} />
        
        {/* Blocked corridor */}
        <Polyline 
          positions={[[23.0460, 72.5521], [23.0500, 72.5521]]} 
          pathOptions={{ color: '#ff4444', weight: 6, dashArray: '8, 8', opacity: 0.6 }} 
        />

        {/* Active Diversion Route */}
        {activeRouteCoords && (
          <Polyline 
            positions={activeRouteCoords} 
            pathOptions={{ color: '#00c97d', weight: 4, opacity: 0.9 }} 
          />
        )}
      </MapContainer>

      {/* Floating Tactical Overlay */}
      <div className="absolute top-4 left-4 z-[1000] bg-white/70 backdrop-blur-md p-3 rounded-2xl border border-white/50 shadow-sm">
        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-0.5">Tactical Map View</div>
        <div className="text-[12px] font-semibold text-[#18181b]">Ahmedabad City Command</div>
      </div>
    </div>
  );
}
