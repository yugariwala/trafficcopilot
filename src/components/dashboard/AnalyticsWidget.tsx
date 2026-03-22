'use client';

import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from 'recharts';

const data = [
  { month: 'Jan', incidents: 28 },
  { month: 'Feb', incidents: 32 },
  { month: 'Mar', incidents: 30 },
  { month: 'Apr', incidents: 45 },
  { month: 'May', incidents: 38 },
  { month: 'Jun', incidents: 52 },
  { month: 'Jul', incidents: 44 },
  { month: 'Aug', incidents: 48 },
];

export function AnalyticsWidget() {
  return (
    <div className="glass-widget p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[9px] font-semibold text-[#1a1f36] uppercase tracking-wider">Traffic Analytics</span>
        <span className="text-[8px] text-[#8892b0] font-medium">Monthly trend</span>
      </div>
      <ResponsiveContainer width="100%" height={70}>
        <AreaChart data={data} margin={{ top: 2, right: 2, left: -30, bottom: 0 }}>
          <defs>
            <linearGradient id="incidentGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1a6bff" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#1a6bff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            tick={{ fontSize: 7, fill: '#8892b0', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid rgba(255,255,255,0.65)',
              borderRadius: '8px',
              fontSize: '10px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
          />
          <Area
            type="monotone"
            dataKey="incidents"
            stroke="#1a6bff"
            strokeWidth={1.5}
            fill="url(#incidentGradient)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
