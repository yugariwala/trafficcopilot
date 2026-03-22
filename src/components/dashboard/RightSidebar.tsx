'use client';

import { useState, useEffect } from 'react';
import { TrafficCone, Navigation, Megaphone, AlertTriangle, RefreshCw } from 'lucide-react';
import { SignalRow } from './SignalRow';
import { RouteCard } from './RouteCard';
import { AlertDraftCard } from './AlertDraftCard';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type Tab = 'Signals' | 'Routes' | 'Drafts';

const INCIDENT_CONTEXT = {
  location: "SG Highway near Vastrapur Lake, Ahmedabad",
  type: "Multi-vehicle collision",
  severity: "CRITICAL",
  severity_score: 8,
  lanes_blocked: 2,
  total_lanes: 4,
  time_of_day: "14:32 IST",
  weather: "Clear",
  emergency_services: "2 ambulances dispatched, ETA 4 min",
  estimated_clearance_minutes: 45
};

// Custom Skeleton Components
const SkeletonRow = () => <div className="h-12 w-full bg-gray-200/50 rounded-xl animate-pulse mb-2" />;
const SkeletonCard = () => <div className="h-24 w-full bg-gray-200/50 rounded-xl animate-pulse mb-3" />;
const SkeletonDraft = () => <div className="h-32 w-full bg-gray-200/50 rounded-xl animate-pulse mb-2" />;

interface RightSidebarProps {
  onActiveRouteChange: (coords: [number, number][]) => void;
  incidentContext?: {
    location: string;
    type: string;
    severity: string;
    severity_score: number;
    lanes_blocked: number;
    total_lanes: number;
    time_of_day: string;
    weather: string;
    emergency_services: string;
    estimated_clearance_minutes: number;
  };
  refreshTrigger?: number;
}

export function RightSidebar({ onActiveRouteChange, incidentContext, refreshTrigger = 0 }: RightSidebarProps) {
  const ACTIVE_CONTEXT = incidentContext || INCIDENT_CONTEXT;
  const [activeTab, setActiveTab] = useState<Tab>('Signals');
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);
  const [appliedSignals, setAppliedSignals] = useState<string[]>([]);

  // API States
  const [signalData, setSignalData] = useState<any[] | null>(null);
  const [routeData, setRouteData] = useState<any | null>(null);
  const [alertData, setAlertData] = useState<any | null>(null);

  const [isLoadingSignals, setIsLoadingSignals] = useState(false);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(false);
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false);

  const [signalError, setSignalError] = useState(false);
  const [routeError, setRouteError] = useState(false);
  const [alertError, setAlertError] = useState(false);

  // Hardcoded route coordinates for Fix 5
  const ROUTE_COORDS: Record<string, [number, number][]> = {
    "A": [[23.0469,72.5521],[23.0420,72.5480],[23.0380,72.5520],[23.0340,72.5580]],
    "B": [[23.0469,72.5521],[23.0500,72.5580],[23.0460,72.5650],[23.0400,72.5700]],
    "C": [[23.0469,72.5521],[23.0420,72.5400],[23.0360,72.5350],[23.0300,72.5450]]
  };

  const fetchSignals = async () => {
    setIsLoadingSignals(true);
    setSignalData(null);
    setSignalError(false);
    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feature: "signal_retiming",
          forceRefresh: refreshTrigger > 0,
          incidentContext: ACTIVE_CONTEXT,
          signals: [
            { id: "SIG-001", name: "Sarkhej-SG Junction", currentGreen: 90, distance_m: 300 },
            { id: "SIG-002", name: "Shivranjani Cross", currentGreen: 120, distance_m: 800 },
            { id: "SIG-003", name: "Nehru Nagar Circle", currentGreen: 75, distance_m: 1100 },
            { id: "SIG-004", name: "Prahladnagar Rd Signal", currentGreen: 90, distance_m: 1400 }
          ]
        })
      });
      const data = await res.json();
      setSignalData(data.signals);
    } catch (e) { setSignalError(true); } finally { setIsLoadingSignals(false); }
  };

  const fetchRoutes = async () => {
    setIsLoadingRoutes(true);
    setRouteData(null);
    setRouteError(false);
    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feature: "diversion_routes", forceRefresh: refreshTrigger > 0, incidentContext: ACTIVE_CONTEXT })
      });
      const data = await res.json();
      setRouteData(data);
    } catch (e) { setRouteError(true); } finally { setIsLoadingRoutes(false); }
  };

  const fetchAlerts = async () => {
    setIsLoadingAlerts(true);
    setAlertData(null);
    setAlertError(false);
    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feature: "alert_drafts", forceRefresh: refreshTrigger > 0, incidentContext: ACTIVE_CONTEXT })
      });
      const data = await res.json();
      setAlertData(data.drafts);
    } catch (e) { setAlertError(true); } finally { setIsLoadingAlerts(false); }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchSignals();
  }, [refreshTrigger]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = setTimeout(() => fetchRoutes(), 1000);
    return () => clearTimeout(t);
  }, [refreshTrigger]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = setTimeout(() => fetchAlerts(), 2000);
    return () => clearTimeout(t);
  }, [refreshTrigger]);

  const handleApplySignal = (id: string) => {
    setAppliedSignals(prev => prev.includes(id) ? prev : [...prev, id]);
  };

  const handleApplyAll = () => {
    if (signalData) setAppliedSignals(signalData.map(s => s.id));
  };

  const handleActivateRoute = (id: string) => {
    setActiveRouteId(id);
    onActiveRouteChange(ROUTE_COORDS[id]);
  };

  const ErrorCard = ({ onRetry }: { onRetry: () => void }) => (
    <div className="p-4 bg-red-50/50 border border-red-200 rounded-2xl text-center backdrop-blur-sm">
      <AlertTriangle className="w-6 h-6 text-red-500 mx-auto mb-2" />
      <p className="text-[12px] font-semibold text-red-700 mb-3">Failed to load AI data</p>
      <button 
        onClick={onRetry}
        className="flex items-center gap-1.5 px-4 py-1.5 bg-red-500 text-white text-[11px] font-bold rounded-lg mx-auto hover:bg-red-600 transition-colors"
      >
        <RefreshCw className="w-3 h-3" /> Retry
      </button>
    </div>
  );

  return (
    <aside className="w-[300px] shrink-0 flex flex-col overflow-hidden z-20"
      style={{
        background: 'rgba(255,255,255,0.72)',
        backdropFilter: 'blur(20px)',
        borderLeft: '1px solid rgba(255,255,255,0.4)',
      }}
    >
      {/* Tab bar - shadcn Tabs inspired pill style */}
      <div className="p-3 border-b border-white/40 bg-white/40">
        <div className="flex p-1 bg-gray-200/50 rounded-full gap-1">
          {[
            { id: 'Signals', label: 'Signal Retiming' },
            { id: 'Routes', label: 'Diversion Routes' },
            { id: 'Drafts', label: 'Alert Drafts' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={cn(
                'flex-1 py-1.5 text-[10px] font-bold rounded-full transition-all duration-300',
                activeTab === tab.id
                  ? 'bg-[#1a6bff] text-white shadow-md'
                  : 'text-gray-500 hover:text-gray-900'
              )}
            >
              {tab.id}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        <AnimatePresence mode="wait">
          
          {/* SIGNALS TAB */}
          {activeTab === 'Signals' && (
            <motion.div key="signals" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <TrafficCone className="w-4 h-4 text-orange-500" />
                <h3 className="text-[13px] font-semibold text-[#18181b]">Signal Optimizations</h3>
              </div>

              {isLoadingSignals ? (
                Array(4).fill(0).map((_, i) => <SkeletonRow key={i} />)
              ) : signalError ? (
                <ErrorCard onRetry={fetchSignals} />
              ) : (
                <div className="space-y-2">
                  {signalData?.map(signal => (
                    <SignalRow 
                      key={signal.id} 
                      signal={signal} 
                      isApplied={appliedSignals.includes(signal.id)}
                      onApply={handleApplySignal}
                    />
                  ))}
                  <button 
                    onClick={handleApplyAll}
                    disabled={appliedSignals.length === signalData?.length}
                    className="w-full h-10 mt-2 bg-[#1a6bff] disabled:bg-gray-200 text-white text-[11px] font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    Apply All Recommendations
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* ROUTES TAB */}
          {activeTab === 'Routes' && (
            <motion.div key="routes" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Navigation className="w-4 h-4 text-[#1a6bff]" />
                <h3 className="text-[13px] font-semibold text-[#18181b]">Diversion Routes</h3>
              </div>

              {isLoadingRoutes ? (
                Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)
              ) : routeError ? (
                <ErrorCard onRetry={fetchRoutes} />
              ) : (
                <div className="space-y-3">
                  {routeData?.summary && (
                    <p className="text-[11px] text-[#71717a] italic leading-relaxed px-1">
                      {routeData.summary}
                    </p>
                  )}
                  {routeData?.routes.map((route: any) => (
                    <RouteCard 
                      key={route.id}
                      title={route.name}
                      via={Array.isArray(route.via) ? route.via.join(' → ') : (route.via || '')}
                      delta={`+${route.extraMinutes} min`}
                      distance={`${route.distanceKm} km`}
                      traffic={route.trafficLoad}
                      recommended={route.recommended}
                      reason={route.reason}
                      isActive={activeRouteId === route.id}
                      onActivate={() => handleActivateRoute(route.id)}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* DRAFTS TAB */}
          {activeTab === 'Drafts' && (
            <motion.div key="drafts" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Megaphone className="w-4 h-4 text-green-500" />
                <h3 className="text-[13px] font-semibold text-[#18181b]">Emergency Alerts</h3>
              </div>

              {isLoadingAlerts ? (
                <>
                  <SkeletonDraft />
                  <div className="flex gap-2">
                    <SkeletonRow />
                    <SkeletonRow />
                  </div>
                </>
              ) : alertError ? (
                <ErrorCard onRetry={fetchAlerts} />
              ) : (
                <div className="space-y-6">
                  <AlertDraftCard platform="whatsapp" content={alertData?.whatsapp || ''} />
                  <AlertDraftCard platform="vms" content={alertData?.vms || ''} />
                  <AlertDraftCard platform="radio" content={alertData?.radio || ''} />
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </aside>
  );
}
