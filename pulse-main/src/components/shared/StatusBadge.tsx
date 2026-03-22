'use client';

import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  severity: 'critical' | 'high' | 'medium' | 'low';
  className?: string;
}

const severityConfig = {
  critical: {
    bg: 'bg-danger/15 text-danger',
    dot: 'bg-danger',
    label: 'Critical',
    pulse: true,
  },
  high: {
    bg: 'bg-warning/15 text-orange-600',
    dot: 'bg-warning',
    label: 'High',
    pulse: false,
  },
  medium: {
    bg: 'bg-yellow-100 text-yellow-700',
    dot: 'bg-yellow-500',
    label: 'Medium',
    pulse: false,
  },
  low: {
    bg: 'bg-success/15 text-success',
    dot: 'bg-success',
    label: 'Low',
    pulse: false,
  },
};

export function StatusBadge({ severity, className }: StatusBadgeProps) {
  const config = severityConfig[severity];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold transition-all duration-300',
        config.bg,
        config.pulse && 'badge-critical',
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  );
}

interface StatusTypeBadgeProps {
  status: 'active' | 'responding' | 'resolved';
}

export function StatusTypeBadge({ status }: StatusTypeBadgeProps) {
  const statusConfig = {
    active: 'bg-danger/10 text-danger border-danger/20',
    responding: 'bg-warning/10 text-orange-600 border-warning/20',
    resolved: 'bg-success/10 text-success border-success/20',
  };

  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider border',
      statusConfig[status]
    )}>
      {status}
    </span>
  );
}
