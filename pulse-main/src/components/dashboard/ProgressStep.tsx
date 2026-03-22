'use client';

import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProgressStepProps {
  label: string;
  status: 'done' | 'in-progress' | 'pending';
  badge?: string;
}

export function ProgressStep({ label, status, badge }: ProgressStepProps) {
  const statusConfig = {
    done: {
      icon: <CheckCircle2 className="w-4 h-4 text-success" />,
      bg: 'bg-success/10 text-success',
      text: 'Done'
    },
    'in-progress': {
      icon: <Clock className="w-4 h-4 text-amber-500 animate-spin-slow" />,
      bg: 'bg-amber-100 text-amber-700 font-bold',
      text: 'In Progress'
    },
    pending: {
      icon: <Circle className="w-4 h-4 text-gray-300" />,
      bg: 'bg-gray-100 text-gray-400',
      text: 'Pending'
    }
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center justify-between py-1.5">
      <div className="flex items-center gap-2.5">
        <div className="flex-shrink-0">{config.icon}</div>
        <span className={cn(
          "text-[12px] font-medium",
          status === 'pending' ? 'text-gray-400' : 'text-gray-700'
        )}>
          {label}
        </span>
      </div>
      <span className={cn(
        "text-[9px] px-1.5 py-0.5 rounded-md uppercase tracking-tighter font-bold",
        config.bg
      )}>
        {badge || config.text}
      </span>
    </div>
  );
}
