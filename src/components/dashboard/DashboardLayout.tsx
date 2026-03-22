'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface DashboardLayoutProps {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
}

export function DashboardLayout({ left, center, right }: DashboardLayoutProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex-1 grid grid-cols-[320px_1fr_340px] gap-4 p-4 overflow-hidden"
      style={{ height: 'calc(100vh - 57px)' }}
    >
      <div className="overflow-y-auto pr-1">{left}</div>
      <div className="flex flex-col gap-4 overflow-hidden">{center}</div>
      <div className="overflow-y-auto pl-1">{right}</div>
    </motion.div>
  );
}
