'use client';

import { Shield, Radio, Wifi } from 'lucide-react';
import { motion } from 'framer-motion';

interface HeaderProps {
  showBack?: boolean;
  onBack?: () => void;
}

export function Header({ showBack, onBack }: HeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full backdrop-blur-md bg-white/70 border-b border-white/50 px-6 py-3 flex items-center justify-between sticky top-0 z-50"
    >
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={onBack}
            className="p-1.5 rounded-xl hover:bg-white/50 transition-colors mr-1"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-primary/20">
            <Shield className="w-5 h-5 text-white" onClick={() => (window.location.href = "/")} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight tracking-tight">
              TrafficCoPilot
            </h1>
            <p className="text-[10px] text-gray-500 font-medium -mt-0.5">Ahmedabad Traffic Police</p>
          </div>
        </div>
        <div className="ml-3 flex items-center gap-1.5 bg-ai-purple/10 text-ai-purple px-2.5 py-1 rounded-full">
          <Radio className="w-3 h-3" />
          <span className="text-xs font-semibold">AI-Powered</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Wifi className="w-4 h-4 text-success" />
          <span className="font-medium">Live</span>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
          </span>
        </div>
        <div className="text-xs text-gray-500 font-medium bg-white/50 px-3 py-1.5 rounded-xl">
          {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} • {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}
        </div>
      </div>
    </motion.header>
  );
}
