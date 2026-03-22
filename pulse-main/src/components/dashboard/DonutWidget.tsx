'use client';

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Cars', value: 73, color: '#1a3a8f' },
  { name: 'Trucks', value: 17, color: '#1a6bff' },
  { name: 'Bikes', value: 10, color: '#85b7eb' },
];

export function DonutWidget() {
  return (
    <div className="glass-widget p-3">
      <span className="text-[9px] font-semibold text-[#1a1f36] uppercase tracking-wider">Vehicle Types</span>
      <div className="flex items-center gap-3 mt-2">
        <ResponsiveContainer width={64} height={64}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={18}
              outerRadius={28}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-col gap-1.5">
          {data.map((item) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
              <span className="text-[9px] text-[#8892b0]">{item.name}</span>
              <span className="text-[9px] font-semibold text-[#1a1f36] ml-auto">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
