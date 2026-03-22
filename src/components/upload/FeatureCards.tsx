'use client';

import { GlassCard } from '@/components/shared/GlassCard';
import { Scan, Navigation, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: Scan,
    title: 'Incident Detection',
    description: 'AI-powered real-time accident and anomaly detection from CCTV feeds',
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    icon: Navigation,
    title: 'Route Optimization',
    description: 'Smart traffic diversion recommendations using live congestion data',
    color: 'text-ai-purple',
    bg: 'bg-ai-purple/10',
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    description: 'Live dashboards with zone-wise metrics and predictive insights',
    color: 'text-success',
    bg: 'bg-success/10',
  },
];

export function FeatureCards() {
  return (
    <div className="grid grid-cols-3 gap-5 max-w-3xl w-full mt-10">
      {features.map((feature, i) => (
        <GlassCard key={feature.title} hoverable delay={0.4 + i * 0.1} className="p-5">
          <div className={`w-10 h-10 ${feature.bg} rounded-xl flex items-center justify-center mb-3`}>
            <feature.icon className={`w-5 h-5 ${feature.color}`} />
          </div>
          <h4 className="font-semibold text-foreground text-sm mb-1">{feature.title}</h4>
          <p className="text-xs text-gray-500 leading-relaxed">{feature.description}</p>
        </GlassCard>
      ))}
    </div>
  );
}
