'use client';

import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export function GlassCard({ children, className, onClick, hover }: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'glass-card',
        hover && 'cursor-pointer transition-all duration-200 hover:border-blue-200/60 hover:shadow-lg hover:shadow-blue-100/30',
        className
      )}
    >
      {children}
    </div>
  );
}
