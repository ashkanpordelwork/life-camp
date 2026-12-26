import { CalendarDays, Home, PlusCircle, TrendingUp } from 'lucide-react';
import type { NavTab } from '@/types/domain';

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
}

/**
 * Floating Spatial UI capsule dock.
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
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-2">
      <nav
        aria-label="ناوبری اصلی"
        className="glass-dock pointer-events-auto w-full rounded-full p-1.5"
      >
        <ul className="grid grid-cols-4 gap-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-full transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'glass-dark-pill'
                      : 'text-text-secondary hover:text-text-primary hover:bg-black/[0.04]'
                  }`}
                >
                  <Icon
                    className="h-4.5 w-4.5"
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
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
