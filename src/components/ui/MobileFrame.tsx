import type { ReactNode } from 'react';

/**
 * Spatial studio wrapper presenting the 390×844 floating glass frame on desktop
 * and full-bleed 100dvh on actual mobile devices.
 */
export function MobileFrame({
  children,
  topToolbar,
}: {
  children: ReactNode;
  topToolbar?: ReactNode;
}) {
  return (
    <div className="spatial-studio flex min-h-[100dvh] w-full flex-col items-center justify-center sm:py-5">
      {topToolbar && (
        <div className="mb-3 hidden w-full max-w-[390px] items-center justify-between px-1 sm:flex">
          {topToolbar}
        </div>
      )}
      <div className="spatial-canvas relative flex h-[100dvh] w-full flex-col overflow-hidden sm:h-[min(844px,calc(100dvh-64px))] sm:max-w-[390px] sm:rounded-[40px] sm:border sm:border-white/90 sm:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.22),0_4px_16px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]">
        {/* Subtle monochrome ambient depth orbs behind glass surfaces */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -start-16 h-56 w-56 rounded-full bg-white/90 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-44 -end-20 h-64 w-64 rounded-full bg-black/[0.045] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-16 start-8 h-48 w-48 rounded-full bg-white/80 blur-3xl"
        />
        <div className="relative z-10 flex h-full w-full flex-col overflow-hidden">
          {children}
        </div>
        {/* Dedicated portal root so BottomSheets always render above BottomNav & stacking contexts */}
        <div id="modal-root" className="pointer-events-none absolute inset-0 z-50" />
      </div>
    </div>
  );
}
