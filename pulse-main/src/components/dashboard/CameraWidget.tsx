'use client';

import { Camera, Circle } from 'lucide-react';

const cameras = [
  { id: 'CAM-01', location: 'SG Highway, Sarkhej Jct', status: 'live' },
  { id: 'CAM-02', location: 'Vastrapur, Iscon Circle', status: 'live' },
];

export function CameraWidget() {
  return (
    <div className="glass-widget p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[9px] font-semibold text-[#1a1f36] uppercase tracking-wider">Live Cameras</span>
        <Camera className="w-3 h-3 text-[#8892b0]" />
      </div>
      <div className="flex flex-col gap-2">
        {cameras.map((cam) => (
          <div key={cam.id} className="rounded-xl overflow-hidden border border-white/50">
            {/* Dark preview area */}
            <div
              className="h-12 relative flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(15,20,40,0.9) 0%, rgba(26,40,80,0.85) 100%)',
              }}
            >
              <div className="absolute inset-0 opacity-20"
                style={{
                  background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                }}
              />
              {/* LIVE badge */}
              <span className="absolute top-1.5 left-2 bg-[#ff4444] text-white text-[7px] font-black px-1.5 py-0.5 rounded-sm tracking-widest flex items-center gap-1 z-10">
                <Circle className="w-1 h-1 fill-white animate-pulse" />
                LIVE
              </span>
              <Camera className="w-5 h-5 text-white/30" />
            </div>
            {/* Info bar */}
            <div className="bg-white/60 px-2 py-1 flex items-center justify-between">
              <div>
                <div className="text-[8px] font-semibold text-[#1a1f36]">{cam.id}</div>
                <div className="text-[7px] text-[#8892b0]">{cam.location}</div>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00c97d] animate-pulse" />
                <span className="text-[7px] text-[#00c97d] font-semibold">Active</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
