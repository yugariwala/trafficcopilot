'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { GlassNav } from '@/components/shared/GlassNav';
import { LeftSidebar } from '@/components/dashboard/LeftSidebar';
import { RightSidebar } from '@/components/dashboard/RightSidebar';
import { FloatingChat } from '@/components/dashboard/FloatingChat';
import { StatCards } from '@/components/dashboard/StatCards';

const IncidentMap = dynamic(
  () => import('@/components/dashboard/IncidentMap'),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center"
        style={{ background: '#e8edf5' }}>
        <div className="text-sm font-semibold uppercase tracking-widest text-[#8892b0] animate-pulse">
          Initialising map…
        </div>
      </div>
    ),
  }
);

export default function DashboardPage() {
  const [activeRouteCoords, setActiveRouteCoords] = useState<[number, number][] | null>(null);
  const [elapsed, setElapsed] = useState(452);

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <main
      className="flex flex-col h-screen overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #c8d8f0 0%, #b8cce4 40%, #a8c0d8 100%)' }}
    >
      <GlassNav />

      {/* FIX 3: Top Stat Cards Row */}
      <StatCards />

      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        <LeftSidebar />
        <IncidentMap activeRouteCoords={activeRouteCoords} />
        <RightSidebar onActiveRouteChange={setActiveRouteCoords} />
      </div>

      <FloatingChat />
    </main>
  );
}
