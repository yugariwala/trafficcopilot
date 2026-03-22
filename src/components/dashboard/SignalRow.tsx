'use client';

import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Signal {
  id: string;
  name: string;
  currentGreen: number;
  recommended: number;
  priority: 'IMMEDIATE' | 'NEXT_CYCLE' | 'MONITOR';
  reason: string;
}

interface SignalRowProps {
  signal: Signal;
  isApplied: boolean;
  onApply: (id: string) => void;
}

const PRIORITY_STYLES = {
  IMMEDIATE: 'bg-red-100 text-red-700',
  NEXT_CYCLE: 'bg-orange-100 text-orange-700',
  MONITOR: 'bg-green-100 text-green-700',
};

export function SignalRow({ signal, isApplied, onApply }: SignalRowProps) {
  return (
    <div className="bg-white/50 border border-white/60 rounded-xl p-3 shadow-sm hover:border-[#1a6bff]/30 transition-all group">
      <div className="flex items-center justify-between mb-2">
        <div className="min-w-0">
          <div className="text-[11px] font-bold text-[#18181b] truncate">{signal.name}</div>
          <p className="text-[9px] text-[#71717a] mt-0.5 leading-tight">{signal.reason}</p>
        </div>
        
        {isApplied ? (
          <span className="flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700 transition-all duration-300">
            <CheckCircle2 className="w-3 h-3" /> Applied
          </span>
        ) : (
          <span className={cn(
            "text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter transition-all duration-300",
            PRIORITY_STYLES[signal.priority]
          )}>
            {signal.priority.replace('_', ' ')}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-center">
            <div className="text-[10px] text-gray-400 font-bold leading-none">NOW</div>
            <div className="text-[13px] font-mono font-bold text-gray-500">{signal.currentGreen}s</div>
          </div>
          <div className="text-gray-300">→</div>
          <div className="text-center">
            <div className="text-[10px] text-[#1a6bff] font-bold leading-none">REC</div>
            <div className="text-[13px] font-mono font-bold text-[#1a6bff]">{signal.recommended}s</div>
          </div>
        </div>

        {!isApplied && (
          <button 
            onClick={() => onApply(signal.id)}
            className="text-[10px] font-bold text-[#1a6bff] px-3 py-1 rounded-lg border border-[#1a6bff]/20 hover:bg-[#1a6bff] hover:text-white transition-all"
          >
            Apply
          </button>
        )}
      </div>
    </div>
  );
}
