import { ArrowRight, WifiOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { toPersianDigits } from '@/lib/locale';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  trailing?: ReactNode;
}

/**
 * RTL Spatial header: Back button sits on the leading (RIGHT) edge
 * inside a floating frosted circle with an arrow pointing RIGHT.
 */
export function Header({ title, subtitle, onBack, trailing }: HeaderProps) {
  return (
    <header className="flex min-h-[64px] shrink-0 items-center justify-between gap-2 px-5 pt-4 pb-2">
      <div className="flex min-w-0 items-center gap-2.5">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="بازگشت"
            className="glass-card flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-text-primary hover:bg-white/95 active:scale-95 transition-all cursor-pointer"
          >
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        )}
        <div className="min-w-0 text-start">
          <h1 className="truncate text-[18px] font-bold leading-7 text-text-primary">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-[12px] leading-5 text-text-secondary">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </header>
  );
}

export function OfflineBanner({
  offline,
  pendingCount,
}: {
  offline: boolean;
  pendingCount: number;
}) {
  if (!offline) return null;
  return (
    <div
      role="status"
      className="glass-dark-pill mx-5 mb-3 flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 text-[12px] leading-5 text-white"
    >
      <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden="true" />
      <p>
        به اینترنت دسترسی نداری. مأموریت‌های ذخیره‌شده و تایمر همچنان در دسترسن.
        {pendingCount > 0
          ? ` (${toPersianDigits(pendingCount)} تغییر در صف همگام‌سازی)`
          : ''}
      </p>
    </div>
  );
}

export function ProgressBar({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label ?? 'پیشرفت'}
      className="h-2 w-full overflow-hidden rounded-full bg-black/[0.08]"
    >
      {/* In RTL dir context, start is right, so fill originates from the right */}
      <div
        className="h-full rounded-full bg-[#0b0b0c] transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
