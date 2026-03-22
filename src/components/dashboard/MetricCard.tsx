'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isUp: boolean;
  };
  colorAccent?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export function MetricCard({ 
  label, 
  value, 
  icon, 
  trend, 
  colorAccent = 'primary', 
  className,
  size = 'md' 
}: MetricCardProps) {
  return (
    <div className={cn(
      "bg-white/50 rounded-xl p-3 border border-white/40 flex flex-col justify-between",
      className
    )}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
          {label}
        </span>
        {icon && <div className={cn("text-xs opacity-60", `text-${colorAccent}`)}>{icon}</div>}
      </div>
      
      <div className="flex items-end justify-between">
        <div className={cn(
          "font-bold tracking-tight",
          size === 'md' ? "text-2xl" : "text-lg",
          `text-${colorAccent === 'primary' ? 'foreground' : colorAccent}`
        )}>
          {value}
        </div>
        
        {trend && (
          <div className={cn(
            "text-[10px] font-bold flex items-center",
            trend.isUp ? "text-success" : "text-danger"
          )}>
            {trend.isUp ? '↑' : '↓'} {trend.value}
          </div>
        )}
      </div>
    </div>
  );
}
