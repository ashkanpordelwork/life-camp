import {
  ArrowLeft,
  BatteryLow,
  CloudLightning,
  Compass,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { formatMinutes, formatTime24 } from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';
import type { FrictionKind } from '@/types/domain';

const FRICTION_OPTIONS: {
  id: FrictionKind;
  title: string;
  subtitle: string;
  icon: typeof Maximize2;
}[] = [
  {
    id: 'too_big',
    title: 'خیلی بزرگه و حوصله‌ام نمی‌رسه',
    subtitle: 'تبدیلش می‌کنیم به یک قدم ۲ دقیقه‌ای بی‌دردسر',
    icon: Maximize2,
  },
  {
    id: 'unclear',
    title: 'مبهمه، نمی‌دونم از کجا شروع کنم',
    subtitle: 'فقط یک حرکت فیزیکی مشخص می‌سازیم',
    icon: Compass,
  },
  {
    id: 'low_energy',
    title: 'باتریم خالیه / بی‌انرژیم',
    subtitle: 'یه شارژ کوتاه یا کار سبک‌تر پیشنهاد می‌دیم',
    icon: BatteryLow,
  },
  {
    id: 'distracted',
    title: 'حواسم پیش یه چیز دیگه‌ست',
    subtitle: 'فکر مزاحم رو پارک می‌کنیم تا آروم برگردی',
    icon: CloudLightning,
  },
];

export function RecoverySheets() {
  const frictionMission = useAppStore((s) => s.frictionMission);
  const dismissFrictionRouter = useAppStore((s) => s.dismissFrictionRouter);
  const selectFrictionReason = useAppStore((s) => s.selectFrictionReason);

  const makeEasierProposal = useAppStore((s) => s.makeEasierProposal);
  const acceptMakeEasier = useAppStore((s) => s.acceptMakeEasier);
  const dismissMakeEasier = useAppStore((s) => s.dismissMakeEasier);

  const schedulePreview = useAppStore((s) => s.schedulePreview);
  const confirmSchedulePreview = useAppStore((s) => s.confirmSchedulePreview);
  const dismissSchedulePreview = useAppStore((s) => s.dismissSchedulePreview);

  return (
    <>
      {/* Friction-Aware 4-Way Diagnostic Router */}
      <BottomSheet
        open={Boolean(frictionMission)}
        onClose={dismissFrictionRouter}
        title="الان چی جلوت رو گرفته؟"
        subtitle="فقط یکیش رو بزن تا دقیقاً همون گره رو باز کنیم."
      >
        <div className="space-y-2.5">
          {FRICTION_OPTIONS.map(({ id, title, subtitle, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => void selectFrictionReason(id)}
              className="glass-card flex w-full items-center gap-3.5 rounded-[22px] p-4 text-start hover:bg-white active:scale-[0.99] transition-all cursor-pointer"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-text-primary">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-bold text-text-primary">
                  {title}
                </p>
                <p className="mt-0.5 text-[12px] text-text-secondary">
                  {subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Targeted Micro-Action Proposal */}
      <BottomSheet
        open={Boolean(makeEasierProposal)}
        onClose={dismissMakeEasier}
        title="این گره اینطوری باز می‌شه"
        subtitle="مأموریت اصلی سر جاشه؛ فعلاً فقط همین قدم کوتاه."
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
                {makeEasierProposal.estimatedMinutes <= 2
                  ? 'شروع ۲ دقیقه بدون فشار'
                  : 'شروع این قدم کوچک'}
              </Button>
              <Button variant="ghost" fullWidth onClick={dismissMakeEasier}>
                فعلاً نه
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Before/After Reschedule & Low-Energy Preview sheet */}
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
