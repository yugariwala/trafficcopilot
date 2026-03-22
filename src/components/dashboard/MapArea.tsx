'use client';

import { MapContainer, TileLayer, Marker, Popup, Polyline, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Shield } from 'lucide-react';

const incidentIcon = (color: string) => new L.DivIcon({
  html: `<div class="marker-pin" style="background: ${color}; box-shadow: 0 0 15px ${color}80;"><div class="inner"></div></div>`,
  className: 'custom-div-icon',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const cctvIcon = new L.DivIcon({
  html: `<div class="cctv-pin"><svg viewBox="0 0 24 24" width="16" height="16" stroke="white" stroke-width="2" fill="none" class="lucide lucide-video"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg></div>`,
  className: 'custom-div-icon',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export function MapArea() {
  const center: [number, number] = [23.0469, 72.5521]; // Focused on Sarkhej

  return (
    <div className="flex-1 relative overflow-hidden bg-slate-200">
      <MapContainer 
        center={center} 
        zoom={14} 
        scrollWheelZoom={true} 
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {/* Incident Markers */}
        <Marker position={[23.0469, 72.5521]} icon={incidentIcon('#ff4444')}>
          <Popup className="custom-popup">
            <div className="font-bold text-danger">ACCIDENT | CRITICAL</div>
            <div className="text-xs text-gray-500">SG Highway, Sarkhej Rd</div>
          </Popup>
        </Marker>

        <Marker position={[23.0380, 72.5450]} icon={incidentIcon('#ffaa00')}>
          <Popup className="custom-popup">
            <div className="font-bold text-amber-600">CONGESTION | HIGH</div>
            <div className="text-xs text-gray-500">Sarkhej Jct Approach</div>
          </Popup>
        </Marker>

        <Marker position={[23.0300, 72.5600]} icon={incidentIcon('#00c97d')}>
          <Popup className="custom-popup">
            <div className="font-bold text-success">SAFE ZONE</div>
            <div className="text-xs text-gray-500">BRTS Corridor Fluid</div>
          </Popup>
        </Marker>

        {/* CCTV Markers */}
        <Marker position={[23.0490, 72.5550]} icon={cctvIcon} />
        <Marker position={[23.0440, 72.5490]} icon={cctvIcon} />
        <Marker position={[23.0410, 72.5580]} icon={cctvIcon} />

        {/* Lines */}
        <Polyline 
          positions={[[23.0440, 72.5521], [23.0500, 72.5521]]} 
          pathOptions={{ color: '#ff4444', weight: 8, dashArray: '10, 10', opacity: 0.8 }} 
        />
        
        <Polyline 
          positions={[[23.0469, 72.5521], [23.0420, 72.5480], [23.0380, 72.5520], [23.0340, 72.5580]]} 
          pathOptions={{ color: '#00c97d', weight: 6, opacity: 0.8 }} 
        />

        <ZoomControl position="topright" />
      </MapContainer>

      {/* Floating Overlays */}
      <div className="absolute bottom-6 left-6 z-[1000] space-y-4">
        <div className="bg-white/80 backdrop-blur-md border border-white/50 p-4 rounded-3xl shadow-2xl flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h4 className="text-[12px] font-bold text-gray-800 leading-tight">City Traffic Status</h4>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Real-time Monitoring</p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-md border border-white/50 p-4 rounded-[24px] shadow-2xl flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-success rounded-full" />
            <span className="text-[10px] font-bold text-gray-600 uppercase">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-amber-500 rounded-full" />
            <span className="text-[10px] font-bold text-gray-600 uppercase">Moderate</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-danger rounded-full" />
            <span className="text-[10px] font-bold text-gray-600 uppercase">Congested</span>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .marker-pin {
          width: 24px;
          height: 24px;
          border-radius: 50% 50% 50% 0;
          position: absolute;
          transform: rotate(-45deg);
          left: 50%;
          top: 50%;
          margin: -12px 0 0 -12px;
          border: 3px solid white;
          animation: markerPulse 1.5s infinite;
        }
        .marker-pin .inner {
          width: 8px;
          height: 8px;
          background: white;
          border-radius: 50%;
          position: absolute;
          left: 50%;
          top: 50%;
          margin: -4px 0 0 -4px;
        }
        .cctv-pin {
          width: 24px;
          height: 24px;
          background: #1a6bff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid white;
          box-shadow: 0 4px 10px rgba(26,107,255,0.4);
        }
        @keyframes markerPulse {
          0% { transform: scale(1) rotate(-45deg); }
          50% { transform: scale(1.1) rotate(-45deg); }
          100% { transform: scale(1) rotate(-45deg); }
        }
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          padding: 8px;
          border: 1px solid rgba(255,255,255,0.5);
          background: rgba(255,255,255,0.9);
          backdrop-filter: blur(8px);
        }
      `}</style>
    </div>
  );
}
