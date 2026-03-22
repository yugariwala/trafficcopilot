'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Search, Bell, PlusCircle } from 'lucide-react';

export function GlassNav() {
  const router = useRouter();
  const [now, setNow] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setNow(d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }));
      setDateStr(d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <nav className="glass-nav h-12 px-4 flex items-center gap-3 shrink-0 z-30">
      {/* Logo */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-[30px] h-[30px] blue-icon-box">
          <Shield className="w-3.5 h-3.5 text-white" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-[13px] font-semibold text-[#1a1f36]">TrafficCoPilot</span>
          <span className="text-[9px] text-[#8892b0]">Control Dashboard</span>
        </div>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-sm mx-auto">
        <div className="glass-input flex items-center gap-2 py-1.5 px-3">
          <Search className="w-3 h-3 text-[#8892b0] shrink-0" />
          <input
            type="text"
            placeholder="Search road, location, camera..."
            className="bg-transparent border-none outline-none text-[11px] text-[#1a1f36] placeholder:text-[#8892b0] w-full"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 shrink-0 ml-auto">
        {/* Timestamp */}
        <div className="text-right">
          <div className="text-[10px] font-semibold text-[#1a1f36]">{now}</div>
          <div className="text-[9px] text-[#8892b0]">{dateStr}</div>
        </div>

        {/* Bell */}
        <div className="relative">
          <button className="w-7 h-7 glass-widget rounded-lg flex items-center justify-center hover:bg-blue-50/60 transition-colors">
            <Bell className="w-3.5 h-3.5 text-[#8892b0]" />
          </button>
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#1a6bff] text-white text-[8px] font-bold rounded-full flex items-center justify-center border border-white">
            3
          </span>
        </div>

        {/* User */}
        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="text-[10px] font-semibold text-[#1a1f36]">James Roy</div>
            <div className="text-[9px] text-[#8892b0]">Admin Officer</div>
          </div>
          <div className="w-[26px] h-[26px] rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center text-[9px] font-semibold text-indigo-700 shadow-sm">
            JR
          </div>
        </div>

        {/* New Incident */}
        <button
          onClick={() => router.push('/upload')}
          className="flex items-center gap-1.5 bg-[#1a6bff] text-white text-[10px] font-semibold px-3 py-1.5 rounded-[7px] shrink-0 hover:bg-blue-700 transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{ boxShadow: '0 2px 8px rgba(26,107,255,0.35)' }}
        >
          <PlusCircle className="w-3 h-3" />
          New Incident
        </button>
      </div>
    </nav>
  );
}
