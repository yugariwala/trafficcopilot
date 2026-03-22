'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface RouteCardProps {
  title?: string;
  via?: string;
  delta?: string;
  distance?: string;
  traffic?: 'Low' | 'Medium' | 'High' | 'low' | 'medium' | 'high';
  recommended?: boolean;
  reason?: string;
  isActive: boolean;
  onActivate?: () => void;
  onToggle?: () => void;
  route?: any;
}

const trafficDot: Record<string, string> = {
  Low: '#00c97d',
  Medium: '#ffaa00',
  High: '#ff4444',
  low: '#00c97d',
  medium: '#ffaa00',
  high: '#ff4444',
};

export function RouteCard({ 
  title, 
  via, 
  delta, 
  distance, 
  traffic = 'Low', 
  recommended, 
  reason, 
  isActive, 
  onActivate,
  onToggle,
  route
}: RouteCardProps) {
  const displayTitle = title || route?.name;
  const displayVia = via || route?.from;
  const displayDelta = delta || route?.eta;
  const displayDistance = distance || route?.distance;
  const displayTraffic = (traffic || route?.congestion || 'Low') as string;
  const handleToggle = onActivate || onToggle;

  return (
    <div
      onClick={handleToggle}
      className={cn(
        'rounded-xl border p-2.5 mb-2 cursor-pointer transition-all duration-200',
        isActive
          ? 'border-[#00c97d] bg-green-50/60'
          : 'border-gray-200/80 bg-white/60 hover:border-blue-200/60'
      )}
    >
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-semibold text-[#1a1f36]">{displayTitle}</span>
          {recommended && (
            <span className="text-[8px] font-bold px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full uppercase tracking-tight">
              Recommended
            </span>
          )}
          {isActive && (
            <span className="text-[8px] font-bold px-1.5 py-0.5 bg-[#1a6bff] text-white rounded-full uppercase tracking-tight">
              Active
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <div className="w-2 h-2 rounded-full" style={{ background: trafficDot[displayTraffic] || trafficDot['Low'] }} />
          <span className="text-[8px] text-[#8892b0] font-medium">{displayTraffic}</span>
        </div>
      </div>

      <p className="text-[9px] text-[#8892b0] mb-1 italic leading-relaxed">Via {displayVia}</p>
      {reason && <p className="text-[9px] text-[#71717a] mb-2 leading-relaxed">{reason}</p>}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn('text-[9px] font-semibold', isActive ? 'text-[#00c97d]' : 'text-[#ff4444]')}>{displayDelta}</span>
          <span className="text-[9px] text-[#8892b0]">{displayDistance}</span>
        </div>
        <button
          className={cn(
            'text-[9px] font-bold px-2.5 py-1 rounded-lg transition-all',
            isActive
              ? 'bg-[#00c97d] text-white shadow-sm'
              : 'border border-gray-200 text-[#8892b0] hover:border-[#1a6bff] hover:text-[#1a6bff]'
          )}
        >
          {isActive ? <span className="flex items-center gap-1"><Check className="w-2.5 h-2.5" />Active</span> : 'Activate'}
        </button>
      </div>

      {isActive && (
        <div className="mt-2 flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00c97d] animate-pulse" />
          <span className="text-[9px] font-semibold text-[#00c97d]">Diversion live on map</span>
        </div>
      )}
    </div>
  );
}
