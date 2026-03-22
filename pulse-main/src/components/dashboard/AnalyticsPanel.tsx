'use client';

import { GlassCard } from '@/components/shared/GlassCard';
import { StatCard } from './StatCard';
import { stats, hourlyData, zoneData } from '@/data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';

export function AnalyticsPanel() {
  return (
    <div className="flex flex-col gap-3">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {stats.map((stat, i) => (
          <StatCard key={stat.label} stat={stat} delay={i * 0.1} />
        ))}
      </div>

      {/* Bar Chart */}
      <GlassCard className="p-4" animate={true} delay={0.3}>
        <h4 className="text-xs font-semibold text-foreground mb-3">Hourly Incidents</h4>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={hourlyData} barSize={12}>
            <XAxis 
              dataKey="hour" 
              tick={{ fontSize: 9, fill: '#9ca3af' }} 
              axisLine={false} 
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 9, fill: '#9ca3af' }} 
              axisLine={false} 
              tickLine={false}
              width={20}
            />
            <Tooltip
              contentStyle={{
                background: 'rgba(255,255,255,0.9)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.5)',
                borderRadius: '12px',
                fontSize: '11px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              }}
            />
            <Bar dataKey="incidents" fill="#1a6bff" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* Pie Chart */}
      <GlassCard className="p-4" animate={true} delay={0.4}>
        <h4 className="text-xs font-semibold text-foreground mb-3">Zone Distribution</h4>
        <div className="flex items-center gap-4">
          <ResponsiveContainer width="50%" height={110}>
            <PieChart>
              <Pie
                data={zoneData}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={48}
                paddingAngle={3}
                dataKey="value"
              >
                {zoneData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'rgba(255,255,255,0.9)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.5)',
                  borderRadius: '12px',
                  fontSize: '11px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex-1 space-y-1.5">
            {zoneData.map(zone => (
              <div key={zone.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: zone.color }} />
                <span className="text-gray-600 flex-1">{zone.name}</span>
                <span className="font-semibold text-foreground">{zone.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
