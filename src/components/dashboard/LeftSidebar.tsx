'use client';

import { useState } from 'react';
import { RefreshCw, CheckCircle2, Pencil, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

// Helper for labels/values
const InfoRow = ({ label, value, isPill, isMono }: { label: string, value: string | React.ReactNode, isPill?: boolean, isMono?: boolean }) => (
  <div className="flex justify-between items-center py-1 border-b border-white/20 last:border-0">
    <span className="text-[11px] text-[#71717a] font-medium">{label}</span>
    <span className={cn(
      "text-[12px] font-medium text-[#18181b]",
      isPill && "bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold",
      isMono && "font-mono"
    )}>
      {value}
    </span>
  </div>
);

// Progress Step Component for Checklist
const ProgressStep = ({ num, label, status, color }: { num: number, label: string, status: string, color: string }) => (
  <div className="flex items-center justify-between py-1.5 px-2 hover:bg-white/40 rounded-lg transition-colors">
    <div className="flex items-center gap-2">
      <div className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-500 shadow-sm">
        {num}
      </div>
      <span className="text-[11px] font-medium text-[#18181b]">{label}</span>
    </div>
    <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tighter", color)}>
      {status}
    </span>
  </div>
);

interface LeftSidebarProps {
  incidents?: any[];
}

export function LeftSidebar({ incidents = [] }: LeftSidebarProps) {
  const [isOverrideOpen, setIsOverrideOpen] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  };

  return (
    <aside className="w-[280px] h-full overflow-y-auto flex flex-col gap-4 p-4 z-20 shrink-0 custom-scrollbar">
      
      {/* Toast Notification */}
      {toastVisible && (
        <div className="fixed top-20 left-4 z-50 bg-[#00c97d] text-white px-4 py-2.5 rounded-xl text-[12px] font-semibold shadow-lg animate-in fade-in slide-in-from-left-4">
          Report updated — drafts regenerating...
        </div>
      )}

      {/* CARD 1: Incident Summary */}
      <div className="bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[13px] font-semibold text-[#18181b]">Incident Summary</h3>
          <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full uppercase tracking-tight">
            AI Detected
          </span>
        </div>
        <div className="space-y-0.5">
          <InfoRow label="Location" value="SG Highway, Vastrapur Lake" />
          <InfoRow label="Coordinates" value="23.0469, 72.5521" isMono />
          <InfoRow label="Type" value="Multi-vehicle collision" />
          <InfoRow label="Severity" value="8/10" isPill />
          <InfoRow label="Detected at" value="14:32 IST" />
          <InfoRow label="Weather" value="Clear" />
          <InfoRow label="Lanes blocked" value="2 of 4" />
        </div>
      </div>

      {/* CARD 2: Casualty Stats (2x2 Grid) */}
      <div className="bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl p-4 shadow-sm">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/50 rounded-xl p-3 text-center border border-white/40">
            <div className="text-2xl font-bold text-orange-500 leading-none mb-1">3</div>
            <div className="text-[11px] font-medium text-[#71717a]">Injured</div>
          </div>
          <div className="bg-white/50 rounded-xl p-3 text-center border border-white/40">
            <div className="text-2xl font-bold text-red-600 leading-none mb-1">1</div>
            <div className="text-[11px] font-medium text-[#71717a]">Critical</div>
          </div>
          <div className="bg-white/50 rounded-xl p-3 text-center border border-white/40">
            <div className="text-2xl font-bold text-blue-500 leading-none mb-1">4</div>
            <div className="text-[11px] font-medium text-[#71717a]">Vehicles</div>
          </div>
          <div className="bg-white/50 rounded-xl p-3 text-center border border-white/40">
            <div className="text-2xl font-bold text-green-600 leading-none mb-1">7 min</div>
            <div className="text-[11px] font-medium text-[#71717a]">Response</div>
          </div>
        </div>
      </div>

      {/* CARD 3: Response Status Checklist */}
      <div className="bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[13px] font-semibold text-[#18181b]">Response Status</h3>
          <RefreshCw className="w-3.5 h-3.5 text-gray-400 cursor-pointer hover:rotate-180 transition-transform duration-500" />
        </div>
        <div className="space-y-1">
          <ProgressStep num={1} label="Ambulance dispatched" status="Done" color="bg-green-100 text-green-700" />
          <ProgressStep num={2} label="Signals retimed" status="In Progress" color="bg-amber-100 text-amber-700" />
          <ProgressStep num={3} label="Diversion active" status="Pending" color="bg-blue-100 text-blue-700" />
          <ProgressStep num={4} label="Alert published" status="Pending" color="bg-gray-100 text-gray-400" />
        </div>
      </div>

      {/* CARD 4: Officer Override Form (Collapsible) */}
      <div className="bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl overflow-hidden shadow-sm">
        <button 
          onClick={() => setIsOverrideOpen(!isOverrideOpen)}
          className="w-full flex items-center justify-between p-4 hover:bg-white transition-colors"
        >
          <div className="flex items-center gap-2">
            <Pencil className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-[13px] font-semibold text-[#18181b]">Confirm Field Data</span>
          </div>
          {isOverrideOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        
        {isOverrideOpen && (
          <form onSubmit={handleUpdate} className="p-4 pt-0 space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Confirmed Injured', id: 'ci' },
                { label: 'Fatalities', id: 'fa' },
                { label: 'Ambulances', id: 'am' },
                { label: 'Fire Engines', id: 'fe' }
              ].map(item => (
                <div key={item.id}>
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter block mb-1">
                    {item.label}
                  </label>
                  <input 
                    type="number" 
                    defaultValue={0} 
                    className="w-full h-8 bg-white/50 border border-gray-200 rounded-lg text-center text-[12px] font-medium outline-none focus:ring-1 focus:ring-[#1a6bff]"
                  />
                </div>
              ))}
            </div>
            <button 
              type="submit"
              className="w-full h-9 bg-[#1a6bff] text-white text-[11px] font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
            >
              Confirm & Update Report
            </button>
          </form>
        )}
      </div>

      {/* CARD 5: Live Incidents from Supabase */}
      {incidents.length > 0 && (
        <div className="bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl p-4 shadow-sm">
          <h3 className="text-[13px] font-semibold text-[#18181b] mb-3">Live Incidents ({incidents.length})</h3>
          <div className="space-y-2.5">
            {incidents.map((inc: any) => (
              <div key={inc.id} className="bg-white/50 rounded-xl p-2.5 border border-white/40">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-semibold text-[#18181b] truncate">{inc.location_name || inc.location || 'Unknown'}</span>
                  <span className={cn(
                    'text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase',
                    inc.severity === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                    inc.severity === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                    'bg-yellow-100 text-yellow-700'
                  )}>{inc.severity}</span>
                </div>
                <div className="text-[10px] text-[#71717a]">
                  {inc.type}{inc.casualties > 0 ? ` · ${inc.casualties} injured` : ''}
                </div>
                <div className="text-[10px] text-[#94a3b8] mt-0.5">
                  {inc.status || 'Active'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </aside>
  );
}
