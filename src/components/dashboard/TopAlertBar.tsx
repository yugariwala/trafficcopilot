'use client';

import { useState, useEffect } from 'react';
import { AlertCircle, Timer, Bell, User } from 'lucide-react';

export function TopAlertBar() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
  };

  return (
    <div className="w-full bg-red-500/15 backdrop-blur-md border-b border-red-500/20 px-6 py-2.5 flex items-center justify-between z-40">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-danger rounded-full animate-pulse shadow-[0_0_8px_rgba(255,68,68,0.8)]" />
          <span className="text-[12px] font-black text-danger tracking-tight uppercase">Incident Active</span>
        </div>
        <div className="h-4 w-[1px] bg-red-200" />
        <span className="text-[12px] font-bold text-red-900/60 uppercase tracking-tighter">
          SG Highway, Sarkhej Rd, Ahmedabad
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="bg-danger text-white text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider">
          CRITICAL — 8/10
        </span>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 font-mono text-[13px] font-bold text-red-900 bg-red-50 px-3 py-1 rounded-lg border border-red-100 shadow-inner">
          <Timer className="w-4 h-4" />
          {formatTime(452 + elapsed)} {/* Start at 07:32 equivalent */}
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-xl bg-white/50 border border-white/80 transition-all hover:bg-white shadow-sm">
            <Bell className="w-4.5 h-4.5 text-gray-600" />
            <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">3</span>
          </button>

          <div className="flex items-center gap-2.5 px-3 py-1.5 bg-white/50 border border-white/80 rounded-2xl shadow-sm">
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-bold text-gray-800 leading-none">James Roy</span>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Admin Officer</span>
            </div>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 border border-blue-300 flex items-center justify-center font-bold text-blue-700 shadow-inner">
              JR
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
