import { ArrowLeft, Sparkles } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { formatMinutes, formatTime24 } from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';

export function RecoverySheets() {
  const makeEasierProposal = useAppStore((s) => s.makeEasierProposal);
  const acceptMakeEasier = useAppStore((s) => s.acceptMakeEasier);
  const dismissMakeEasier = useAppStore((s) => s.dismissMakeEasier);

  const schedulePreview = useAppStore((s) => s.schedulePreview);
  const confirmSchedulePreview = useAppStore((s) => s.confirmSchedulePreview);
  const dismissSchedulePreview = useAppStore((s) => s.dismissSchedulePreview);

  return (
    <>
      {/* RCV-01: Make It Easier sheet */}
      <BottomSheet
        open={Boolean(makeEasierProposal)}
        onClose={dismissMakeEasier}
        title="بیا کوچیک‌ترش کنیم"
        subtitle="مأموریت اصلی سر جایش می‌ماند؛ فقط یک قدم ۵ دقیقه‌ای برای شروع می‌سازیم."
      >
        {makeEasierProposal && (
          <div className="space-y-4">
            <Card tone="soft" className="space-y-2.5 p-4">
              <Badge tone="primary">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {formatMinutes(makeEasierProposal.estimatedMinutes)}
              </Badge>
              <h3 className="text-[18px] font-bold leading-7 text-text-primary">
                {makeEasierProposal.title}
              </h3>
              <p className="text-[13px] leading-6 text-text-secondary">
                {makeEasierProposal.reason}
              </p>
              <p className="border-t border-black/10 pt-2 text-[13px] text-text-primary">
                <span className="font-semibold">معیار انجام: </span>
                {makeEasierProposal.definitionOfDone}
              </p>
            </Card>

            <div className="space-y-2">
              <Button fullWidth onClick={() => void acceptMakeEasier()}>
                شروع این قدم کوچک
              </Button>
              <Button variant="ghost" fullWidth onClick={dismissMakeEasier}>
                فعلاً نه
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* RCV-03: Before/After Reschedule & Low-Energy Preview sheet */}
      <BottomSheet
        open={Boolean(schedulePreview)}
        onClose={dismissSchedulePreview}
        title={schedulePreview?.title ?? 'پیش‌نمایش تغییر برنامه'}
        subtitle="هیچ تغییری بدون تأیید تو اعمال نمی‌شود."
      >
        {schedulePreview && (
          <div className="space-y-4">
            <p className="text-[14px] leading-6 text-text-secondary">
              {schedulePreview.summary}
            </p>

            {schedulePreview.changes.length > 0 && (
              <div className="space-y-2">
                {schedulePreview.changes.map((ch) => (
                  <Card
                    key={ch.missionId}
                    tone="outlined"
                    className="space-y-2 p-3.5"
                  >
                    <p className="text-[14px] font-semibold text-text-primary">
                      {ch.title}
                    </p>
                    <div className="flex items-center gap-2 text-[12px]">
                      <Badge tone="neutral">
                        {ch.beforeStatus === 'missed'
                          ? 'از دست رفته '
                          : 'قبل: '}
                        <bdi dir="ltr">{formatTime24(ch.beforeTime)}</bdi>
                      </Badge>
                      <ArrowLeft
                        className="h-3.5 w-3.5 text-text-primary"
                        aria-hidden="true"
                      />
                      <Badge tone="primary">
                        {ch.afterStatus === 'skipped' ? (
                          'انتقال به بعد'
                        ) : (
                          <>
                            جدید:{' '}
                            <bdi dir="ltr">{formatTime24(ch.afterTime)}</bdi>
                          </>
                        )}
                      </Badge>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Button
                fullWidth
                onClick={() => void confirmSchedulePreview()}
              >
                تأیید و به‌روزرسانی برنامه
              </Button>
              <Button
                variant="tertiary"
                fullWidth
                onClick={dismissSchedulePreview}
              >
                انصراف
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
