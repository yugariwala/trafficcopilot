'use client';

import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useApp } from '@/context/AppContext';
import { incidents, routeOptions } from '@/data/mockData';
import { GlassCard } from '@/components/shared/GlassCard';
import 'leaflet/dist/leaflet.css';

// Fix leaflet default icons
const createIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 28px; height: 28px; border-radius: 50%; 
      background: ${color}; border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex; align-items: center; justify-content: center;
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
};

const severityColors: Record<string, string> = {
  critical: '#ff4444',
  high: '#ffaa00',
  medium: '#fbbf24',
  low: '#00c97d',
};

function MapUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 14, { duration: 1 });
  }, [lat, lng, map]);
  return null;
}

export function MapPanel() {
  const { state } = useApp();

  const center = useMemo(() => {
    if (state.selectedIncident) {
      return { lat: state.selectedIncident.lat, lng: state.selectedIncident.lng };
    }
    return { lat: 23.0225, lng: 72.5714 };
  }, [state.selectedIncident]);

  const activeRoutes = routeOptions.filter(r => state.activatedRoutes.includes(r.id));

  return (
    <GlassCard className="flex-1 overflow-hidden p-0 min-h-0" animate={true} delay={0.1}>
      <div className="h-full w-full relative">
        <div className="absolute top-3 left-3 z-[1000] backdrop-blur-md bg-white/80 rounded-xl px-3 py-1.5 border border-white/50 shadow-sm">
          <span className="text-xs font-semibold text-foreground">Live Map</span>
          <span className="text-[10px] text-gray-500 ml-2">Ahmedabad</span>
        </div>
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapUpdater lat={center.lat} lng={center.lng} />
          
          {incidents.map(incident => (
            <Marker
              key={incident.id}
              position={[incident.lat, incident.lng]}
              icon={createIcon(severityColors[incident.severity])}
            >
              <Popup>
                <div className="text-xs">
                  <strong>{incident.title}</strong>
                  <br />
                  {incident.location}
                  <br />
                  <span className="text-gray-500">{incident.time}</span>
                </div>
              </Popup>
            </Marker>
          ))}

          {activeRoutes.map(route => (
            <Polyline
              key={route.id}
              positions={route.coords}
              pathOptions={{
                color: '#1a6bff',
                weight: 4,
                opacity: 0.8,
                dashArray: '10, 6',
              }}
            />
          ))}
        </MapContainer>
      </div>
    </GlassCard>
  );
}
