'use client';

import { useApp } from '@/context/AppContext';
import { IncidentCard } from './IncidentCard';
import { GlassCard } from '@/components/shared/GlassCard';
import { Search, Filter, AlertTriangle, Radio, List, Upload } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

export function IncidentPanel() {
  const { state, dispatch } = useApp();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const tabs = [
    { id: 'all', label: 'All', icon: List, count: state.incidents.length },
    { id: 'critical', label: 'Critical', icon: AlertTriangle, count: state.incidents.filter(i => i.severity === 'critical' || i.severity === 'high').length },
    { id: 'active', label: 'Active', icon: Radio, count: state.incidents.filter(i => i.status === 'active').length },
  ];

  const filteredIncidents = state.incidents.filter(incident => {
    const matchesTab = state.activeTab === 'all'
      || (state.activeTab === 'critical' && (incident.severity === 'critical' || incident.severity === 'high'))
      || (state.activeTab === 'active' && incident.status === 'active');
    const matchesSearch = incident.title.toLowerCase().includes(searchQuery.toLowerCase())
      || incident.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || incident.type === filterType;
    return matchesTab && matchesSearch && matchesFilter;
  });

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Tabs */}
      <GlassCard animate={true} className="p-1.5 flex gap-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id })}
            className={`
              flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold
              transition-all duration-200
              ${state.activeTab === tab.id 
                ? 'bg-primary text-white shadow-md shadow-primary/20' 
                : 'text-gray-600 hover:bg-white/60'
              }
            `}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
            <span className={`
              ml-0.5 px-1.5 py-0 rounded-full text-[10px] font-bold
              ${state.activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-200/60 text-gray-500'}
            `}>
              {tab.count}
            </span>
          </button>
        ))}
      </GlassCard>

      {/* Search & Filter */}
      <GlassCard animate={true} delay={0.1} className="p-2 flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search incidents..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-white/50 border border-white/50 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="pl-8 pr-6 py-1.5 bg-white/50 border border-white/50 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer transition-all"
          >
            <option value="all">All Types</option>
            <option value="accident">Accident</option>
            <option value="congestion">Congestion</option>
            <option value="signal_failure">Signal</option>
            <option value="roadwork">Roadwork</option>
            <option value="waterlogging">Waterlogging</option>
          </select>
        </div>
      </GlassCard>

      {/* Incident List */}
      <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1">
        <AnimatePresence>
          {filteredIncidents.map((incident, i) => (
            <motion.div
              key={incident.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2, delay: i * 0.05 }}
            >
              <IncidentCard
                incident={incident}
                isSelected={state.selectedIncident?.id === incident.id}
                onClick={() => dispatch({ type: 'SELECT_INCIDENT', payload: incident })}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        {filteredIncidents.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
            No incidents match your filters
          </div>
        )}
      </div>

      {/* Upload Footage Action */}
      <motion.button
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => router.push('/upload')}
        className="mt-2 w-full p-4 glass-card bg-primary/10 border-primary/20 hover:bg-primary/20 transition-all group flex flex-col items-center justify-center gap-2"
      >
        <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">
          <Upload className="w-5 h-5" />
        </div>
        <div className="text-center">
          <div className="text-xs font-bold text-primary tracking-tight">ANALYZER</div>
          <div className="text-[10px] font-medium text-primary/60">Upload New Footage</div>
        </div>
      </motion.button>
    </div>
  );
}
