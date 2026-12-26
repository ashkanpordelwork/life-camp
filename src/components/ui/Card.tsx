import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  tone?: 'default' | 'soft' | 'outlined' | 'elevated';
}

export function Card({
  children,
  tone = 'default',
  className = '',
  ...rest
}: CardProps) {
  const toneClass =
    tone === 'elevated'
      ? 'glass-card-elevated'
      : tone === 'soft'
        ? 'glass-card-soft'
        : tone === 'outlined'
          ? 'bg-white/60 border border-black/10 backdrop-blur-md'
          : 'glass-card';

  return (
    <div className={`rounded-[26px] p-5 ${toneClass} ${className}`} {...rest}>
      {children}
    </div>
  );
}

type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error';

const BADGE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-black/[0.05] text-text-secondary border border-black/[0.06]',
  primary: 'bg-[#0b0b0c] text-white border border-black/10',
  success: 'bg-black/[0.08] text-[#0b0b0c] border border-black/15 font-semibold',
  warning: 'bg-white/85 text-[#0b0b0c] border border-black/25',
  error: 'bg-[#0b0b0c] text-white border border-black',
};

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium leading-4 backdrop-blur-sm ${BADGE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
