'use client';

import { useApp } from '@/context/AppContext';
import { RouteCard } from './RouteCard';
import { routeOptions } from '@/data/mockData';
import { GlassCard } from '@/components/shared/GlassCard';
import { Megaphone, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function ActionPanel() {
  const { state, dispatch } = useApp();

  const handlePublish = () => {
    dispatch({ type: 'SET_PUBLISH_STATUS', payload: 'publishing' });
    setTimeout(() => {
      dispatch({ type: 'SET_PUBLISH_STATUS', payload: 'published' });
      setTimeout(() => {
        dispatch({ type: 'SET_PUBLISH_STATUS', payload: 'idle' });
      }, 3000);
    }, 2000);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Routes */}
      <GlassCard className="p-3.5" animate={true} delay={0.5}>
        <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          Suggested Diversions
        </h4>
        <div className="space-y-2">
          {routeOptions.map((route, i) => (
            <RouteCard
              key={route.id}
              route={route}
              isActive={state.activatedRoutes.includes(route.id)}
              onToggle={() => dispatch({ type: 'TOGGLE_ROUTE', payload: route.id })}
            />
          ))}
        </div>
      </GlassCard>

      {/* Publish Advisory */}
      <GlassCard className="p-3.5" animate={true} delay={0.6}>
        <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-ai-purple" />
          Public Advisory
        </h4>
        <p className="text-xs text-gray-500 mb-3 leading-relaxed">
          Publish AI-generated traffic advisory to citizens via SMS, app notifications, and digital signboards.
        </p>
        <button
          onClick={handlePublish}
          disabled={state.publishStatus !== 'idle'}
          className={`
            w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2
            transition-all duration-300 active:scale-[0.98]
            ${state.publishStatus === 'idle' 
              ? 'bg-gradient-to-r from-primary to-blue-600 text-white shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30' 
              : state.publishStatus === 'publishing'
                ? 'bg-primary/80 text-white cursor-wait'
                : 'bg-success text-white shadow-md shadow-success/20'
            }
          `}
        >
          <AnimatePresence mode="wait">
            {state.publishStatus === 'idle' && (
              <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                <Megaphone className="w-4 h-4" />
                Publish Advisory
              </motion.span>
            )}
            {state.publishStatus === 'publishing' && (
              <motion.span key="publishing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Publishing...
              </motion.span>
            )}
            {state.publishStatus === 'published' && (
              <motion.span key="published" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Published Successfully!
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </GlassCard>
    </div>
  );
}
