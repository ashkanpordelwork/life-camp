import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const portalRoot =
    (typeof document !== 'undefined' && document.getElementById('modal-root')) ||
    (typeof document !== 'undefined' ? document.body : null);

  if (!portalRoot) return null;

  return createPortal(
    <div
      className="animate-fade-in pointer-events-auto absolute inset-0 z-50 flex items-end justify-center bg-black/32 backdrop-blur-[8px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="animate-sheet-up flex w-full max-h-[88%] flex-col overflow-hidden rounded-t-[32px] border-t border-white/95 bg-[#f7f7f9]/95 shadow-[0_-18px_48px_rgba(0,0,0,0.22)] backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle + Header */}
        <div className="shrink-0 px-5 pt-3 pb-3">
          <div
            className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-black/15"
            aria-hidden="true"
          />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 text-start">
              <h2 className="text-[19px] font-bold leading-7 text-text-primary">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-0.5 text-[13px] leading-5 text-text-secondary">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-text-primary transition-colors hover:bg-black/[0.12] active:scale-95 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Scrollable body with iPhone safe-area padding */}
        <div className="app-scroll overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-1">
          {children}
        </div>
      </div>
    </div>,
    portalRoot,
  );
}
