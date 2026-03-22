'use client';

import { Incident } from '@/data/mockData';
import { GlassCard } from '@/components/shared/GlassCard';
import { StatusBadge, StatusTypeBadge } from '@/components/shared/StatusBadge';
import { MapPin, Clock, Users, AlertTriangle, TrafficCone, Zap, Droplets, Car } from 'lucide-react';
import { cn } from '@/lib/utils';

interface IncidentCardProps {
  incident: Incident;
  isSelected: boolean;
  onClick: () => void;
}

const typeIcons: Record<string, React.ElementType> = {
  accident: AlertTriangle,
  congestion: Car,
  roadwork: TrafficCone,
  signal_failure: Zap,
  waterlogging: Droplets,
};

const typeColors: Record<string, string> = {
  accident: 'text-danger bg-danger/10',
  congestion: 'text-warning bg-warning/10',
  roadwork: 'text-gray-600 bg-gray-100',
  signal_failure: 'text-ai-purple bg-ai-purple/10',
  waterlogging: 'text-primary bg-primary/10',
};

export function IncidentCard({ incident, isSelected, onClick }: IncidentCardProps) {
  const Icon = typeIcons[incident.type] || AlertTriangle;
  const colorClass = typeColors[incident.type] || 'text-gray-600 bg-gray-100';

  return (
    <GlassCard
      animate={false}
      hoverable
      onClick={onClick}
      className={cn(
        'p-3.5 transition-all duration-200',
        isSelected && 'ring-2 ring-primary/40 bg-primary/5 shadow-md'
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', colorClass)}>
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4 className="text-sm font-semibold text-foreground truncate">{incident.title}</h4>
            <StatusBadge severity={incident.severity} />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1.5">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{incident.location}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {incident.time}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {incident.units} units
              </span>
            </div>
            <StatusTypeBadge status={incident.status} />
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
