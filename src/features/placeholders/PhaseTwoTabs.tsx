import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { Badge, Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/Header';
import {
  SATURDAY_FIRST_WEEKDAYS,
  formatMinutes,
  formatTime24,
  toPersianDigits,
} from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';

export function PlanTabScreen() {
  const missions = useAppStore((s) => s.missions);
  const camp = useAppStore((s) => s.camp);
  const openMission = useAppStore((s) => s.openMission);
  const activeDayIndex = camp ? (camp.currentDay - 1) % 7 : 2;

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pb-28 pt-4">
      <div className="text-start">
        <h1 className="text-[24px] font-bold text-text-primary">برنامه</h1>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          نمای هفتگی (شنبه آغاز هفته) و زمان‌بندی امروز
        </p>
      </div>

      {/* Saturday-first Spatial weekly strip */}
      <Card tone="elevated" className="p-2.5">
        <div className="grid grid-cols-7 gap-1 text-center">
          {SATURDAY_FIRST_WEEKDAYS.map((day, idx) => {
            const isCurrent = idx === activeDayIndex;
            const isPast = idx < activeDayIndex;
            return (
              <div
                key={day}
                className={`flex flex-col items-center gap-1 rounded-[18px] py-2.5 transition-all ${
                  isCurrent
                    ? 'glass-dark-pill'
                    : isPast
                      ? 'bg-black/[0.06] text-text-primary'
                      : 'text-text-secondary'
                }`}
              >
                <span className="text-[11px] font-medium">{day}</span>
                <span className="text-[14px] font-bold">
                  {toPersianDigits(idx + 1)}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      <section className="space-y-2.5">
        <h2 className="px-1 text-[13px] font-semibold text-text-secondary">
          تایم‌لاین امروز
        </h2>
        <div className="space-y-2.5">
          {missions.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => openMission(m.id)}
              className="glass-card flex w-full items-center gap-3 rounded-[22px] p-3.5 text-start hover:bg-white/95 active:scale-[0.99] transition-all cursor-pointer"
            >
              <span className="w-12 shrink-0 text-[13px] font-semibold text-text-secondary">
                <bdi dir="ltr">{formatTime24(m.scheduledTime)}</bdi>
              </span>
              <span className="h-8 w-0.5 rounded-full bg-black/15" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-text-primary">
                  {m.title}
                </p>
                <p className="mt-0.5 text-[12px] text-text-secondary">
                  {formatMinutes(m.estimatedMinutes)}
                </p>
              </div>
              {m.status === 'completed' ? (
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-text-primary" />
              ) : (
                <Clock className="h-4 w-4 shrink-0 text-text-secondary/50" />
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function CaptureTabScreen() {
  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pb-28 pt-4">
      <div className="text-start">
        <h1 className="text-[24px] font-bold text-text-primary">ثبت سریع</h1>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          تخلیه ذهن (فاز ۲ — به‌زودی فعال می‌شود)
        </p>
      </div>

      <Card tone="elevated" className="space-y-3 p-5">
        <div className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-text-primary">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>هرچی توی ذهنته، اینجا بنویس</span>
        </div>
        <textarea
          rows={5}
          placeholder="مثلاً: باید قبض برق رو پرداخت کنم، به مامان زنگ بزنم و یه پروژه برای پورتفولیو انتخاب کنم..."
          className="w-full rounded-2xl border border-black/10 bg-white/80 p-3.5 text-[14px] leading-6 text-text-primary placeholder:text-text-secondary/55 focus:border-black focus:outline-none"
        />
        <p className="text-[12px] leading-5 text-text-secondary">
          در فاز ۲، این متن توسط AIService به مأموریت‌های کوچک تبدیل می‌شود و
          پیش از اضافه شدن به برنامه، تأیید تو را می‌گیرد.
        </p>
      </Card>
    </div>
  );
}

export function ProgressTabScreen() {
  const camp = useAppStore((s) => s.camp);
  const missions = useAppStore((s) => s.missions);
  const done = missions.filter((m) => m.status === 'completed').length;
  const total = Math.max(missions.length, 1);

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pb-28 pt-4">
      <div className="text-start">
        <h1 className="text-[24px] font-bold text-text-primary">پیشرفت</h1>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          مرور آرام بدون فشار و استریک تنبیهی
        </p>
      </div>

      <Card tone="elevated" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-text-primary">
            کمپ «{camp?.title ?? 'نظم دوباره'}»
          </h2>
          <Badge tone="primary">
            روز {toPersianDigits(camp?.currentDay ?? 3)} از{' '}
            {toPersianDigits(camp?.totalDays ?? 7)}
          </Badge>
        </div>
        <ProgressBar value={done} max={total} label="پیشرفت امروز" />
        <p className="text-[13px] text-text-secondary">
          امروز {toPersianDigits(done)} مأموریت از {toPersianDigits(total)}{' '}
          مأموریت انجام شده.
        </p>
      </Card>

      <Card tone="soft" className="p-4">
        <p className="text-[13px] leading-6 text-text-secondary">
          در فاز ۲ گزارش کامل ۷ روزه، الگوی انرژی و پیش‌نمایش کمپ بعدی به این
          بخش اضافه می‌شود.
        </p>
      </Card>
    </div>
  );
}
