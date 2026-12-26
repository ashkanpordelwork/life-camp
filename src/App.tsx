import { useEffect } from 'react';
import { Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { BottomNav } from '@/components/ui/BottomNav';
import { OfflineBanner } from '@/components/ui/Header';
import { MobileFrame } from '@/components/ui/MobileFrame';
import { AuthScreen } from '@/features/auth/AuthScreen';
import { CaptureTabScreen } from '@/features/capture/CaptureTabScreen';
import { ExecutionScreen } from '@/features/execution/ExecutionScreen';
import { IntroStoryScreen } from '@/features/intro/IntroStoryScreen';
import { MissionDetailScreen } from '@/features/mission/MissionDetailScreen';
import { OnboardingScreen } from '@/features/onboarding/OnboardingScreen';
import { PlanTabScreen } from '@/features/plan/PlanTabScreen';
import { ProgressTabScreen } from '@/features/progress/ProgressTabScreen';
import { RecoverySheets } from '@/features/recovery/RecoverySheets';
import { TodayScreen } from '@/features/today/TodayScreen';
import { useAppStore } from '@/store/useAppStore';

export default function App() {
  const hydrated = useAppStore((s) => s.hydrated);
  const hydrate = useAppStore((s) => s.hydrate);
  const view = useAppStore((s) => s.view);
  const goToTab = useAppStore((s) => s.goToTab);
  const toast = useAppStore((s) => s.toast);

  const isBrowserOnline = useAppStore((s) => s.isBrowserOnline);
  const offlineSimulated = useAppStore((s) => s.offlineSimulated);
  const setBrowserOnline = useAppStore((s) => s.setBrowserOnline);
  const toggleOfflineSimulated = useAppStore((s) => s.toggleOfflineSimulated);
  const syncQueueCount = useAppStore((s) => s.syncQueueCount);

  const missions = useAppStore((s) => s.missions);
  const markMissionMissedForDemo = useAppStore(
    (s) => s.markMissionMissedForDemo,
  );

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [setBrowserOnline]);

  const effectiveOffline = !isBrowserOnline || offlineSimulated;
  const showBottomNav = view.name === 'tab';

  const triggerMissedDemo = () => {
    const candidate = missions.find(
      (m) => m.status === 'planned' || m.status === 'ready',
    );
    if (candidate) {
      void markMissionMissedForDemo(candidate.id);
    }
  };

  // Monochrome Spatial QA bar (desktop only)
  const devToolbar = (
    <>
      <span className="text-[12px] font-medium text-text-secondary">
        لایف کمپ · Spatial UI (سیاه و سفید)
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={triggerMissedDemo}
          className="glass-card inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-text-primary hover:bg-white/95 cursor-pointer"
        >
          <AlertTriangle className="h-3 w-3" />
          تست از دست رفته
        </button>
        <button
          type="button"
          onClick={toggleOfflineSimulated}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-all ${
            effectiveOffline
              ? 'glass-dark-pill'
              : 'glass-card text-text-primary hover:bg-white/95'
          }`}
        >
          {effectiveOffline ? (
            <WifiOff className="h-3 w-3" />
          ) : (
            <Wifi className="h-3 w-3" />
          )}
          {effectiveOffline ? 'آفلاین' : 'آنلاین'}
        </button>
      </div>
    </>
  );

  if (!hydrated) {
    return (
      <MobileFrame topToolbar={devToolbar}>
        <div className="flex flex-1 items-center justify-center text-[14px] text-text-secondary">
          در حال آماده‌سازی...
        </div>
      </MobileFrame>
    );
  }

  return (
    <MobileFrame topToolbar={devToolbar}>
      {/* Main scrollable content */}
      <main className="flex flex-1 flex-col overflow-y-auto app-scroll">
        <div className="pt-2">
          <OfflineBanner
            offline={effectiveOffline}
            pendingCount={syncQueueCount}
          />
        </div>

        <div
          key={view.name === 'tab' ? `tab-${view.tab}` : view.name}
          className="animate-spatial-enter flex flex-1 flex-col"
        >
          {view.name === 'intro' && <IntroStoryScreen />}
          {view.name === 'tab' && view.tab === 'today' && <TodayScreen />}
          {view.name === 'tab' && view.tab === 'plan' && <PlanTabScreen />}
          {view.name === 'tab' && view.tab === 'capture' && <CaptureTabScreen />}
          {view.name === 'tab' && view.tab === 'progress' && (
            <ProgressTabScreen />
          )}
          {view.name === 'mission_detail' && (
            <MissionDetailScreen missionId={view.missionId} />
          )}
          {view.name === 'execution' && (
            <ExecutionScreen missionId={view.missionId} />
          )}
          {view.name === 'auth' && <AuthScreen />}
          {view.name === 'onboarding' && <OnboardingScreen />}
        </div>
      </main>

      {/* Floating Spatial Dock (hidden in focus mode, mission detail & auth) */}
      {showBottomNav && (
        <BottomNav activeTab={view.tab} onChange={goToTab} />
      )}

      {/* Global Recovery Bottom Sheets */}
      <RecoverySheets />

      {/* Spatial Snackbar / Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-x-4 bottom-24 z-40 flex justify-center"
        >
          <div className="glass-dark-pill animate-toast-in rounded-full px-4 py-2.5 text-[13px] font-medium text-white">
            {toast}
          </div>
        </div>
      )}
    </MobileFrame>
  );
}
