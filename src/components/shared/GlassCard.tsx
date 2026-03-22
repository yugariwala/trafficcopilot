'use client';

import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
  delay?: number;
  hoverable?: boolean;
  hover?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function GlassCard({ 
  children, 
  className, 
  onClick, 
  hover, 
  hoverable,
  animate,
  delay,
  style 
}: GlassCardProps) {
  const isHoverable = hover || hoverable;
  return (
    <div
      onClick={onClick}
      style={style}
      className={cn(
        'glass-card',
        isHoverable && 'cursor-pointer transition-all duration-200 hover:border-blue-200/60 hover:shadow-lg hover:shadow-blue-100/30',
        className
      )}
    >
      {children}
    </div>
  );
}
