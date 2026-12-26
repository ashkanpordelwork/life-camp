import { CalendarDays, Home, PlusCircle, TrendingUp } from 'lucide-react';
import type { NavTab } from '@/types/domain';

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
}

/**
 * Floating Spatial UI capsule dock with a physically sliding active pill.
 * Physical right-to-left order per RTL-LOCALIZATION.md:
 * امروز | برنامه | ثبت | پیشرفت
 */
const TABS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'today', label: 'امروز', icon: Home },
  { id: 'plan', label: 'برنامه', icon: CalendarDays },
  { id: 'capture', label: 'ثبت', icon: PlusCircle },
  { id: 'progress', label: 'پیشرفت', icon: TrendingUp },
];

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  const activeIndex = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab),
  );

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-2">
      <nav
        aria-label="ناوبری اصلی"
        className="glass-dock pointer-events-auto relative w-full rounded-full p-1.5"
      >
        <div className="relative grid grid-cols-4">
          {/* Shared sliding active capsule (starts rightmost in RTL, moves left with -X) */}
          <span
            aria-hidden="true"
            className="glass-dark-pill pointer-events-none absolute top-0 bottom-0 right-0 w-1/4 rounded-full transition-transform duration-350 ease-[cubic-bezier(0.32,1.25,0.42,1)]"
            style={{
              transform: `translateX(${-activeIndex * 100}%)`,
            }}
          />

          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative z-10 flex min-h-[50px] w-full flex-col items-center justify-center gap-0.5 rounded-full transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 transition-transform duration-200 ${
                    isActive ? 'animate-icon-pop' : ''
                  }`}
                  strokeWidth={isActive ? 2.2 : 1.75}
                  aria-hidden="true"
                />
                <span
                  className={`text-[11px] leading-4 ${
                    isActive ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
