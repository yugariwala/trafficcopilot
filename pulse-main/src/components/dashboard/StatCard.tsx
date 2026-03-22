'use client';

import { GlassCard } from '@/components/shared/GlassCard';
import { StatData } from '@/data/mockData';
import { AlertTriangle, Clock, Car, Brain, TrendingUp, TrendingDown } from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  AlertTriangle,
  Clock,
  Car,
  Brain,
};

interface StatCardProps {
  stat: StatData;
  delay?: number;
}

export function StatCard({ stat, delay = 0 }: StatCardProps) {
  const Icon = iconMap[stat.icon] || AlertTriangle;
  const isPositive = stat.trend === 'down' && stat.label === 'Avg Response' ? true : stat.trend === 'up';

  return (
    <GlassCard hoverable className="p-3" delay={delay}>
      <div className="flex items-start justify-between mb-2">
        <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <div className={`flex items-center gap-0.5 text-[10px] font-semibold ${
          (stat.label === 'Avg Response' ? stat.trend === 'down' : stat.trend === 'up') 
            ? 'text-success' 
            : 'text-danger'
        }`}>
          {stat.trend === 'up' ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          {stat.change}
        </div>
      </div>
      <div className="text-xl font-bold text-foreground">{stat.value}</div>
      <div className="text-[10px] text-gray-500 font-medium mt-0.5">{stat.label}</div>
    </GlassCard>
  );
}
