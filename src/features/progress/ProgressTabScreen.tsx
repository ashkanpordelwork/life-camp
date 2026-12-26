import { Pause, Play, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/Header';
import {
  SATURDAY_FIRST_WEEKDAYS,
  formatMinutes,
  toPersianDigits,
} from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';

export function ProgressTabScreen() {
  const camp = useAppStore((s) => s.camp);
  const missions = useAppStore((s) => s.missions);
  const openOnboarding = useAppStore((s) => s.openOnboarding);
  const toggleCampPause = useAppStore((s) => s.toggleCampPause);

  const doneMissions = missions.filter((m) => m.status === 'completed');
  const partialCount = missions.filter((m) => m.status === 'partial').length;
  const openCount = missions.filter(
    (m) =>
      m.status === 'planned' ||
      m.status === 'ready' ||
      m.status === 'in_progress' ||
      m.status === 'missed',
  ).length;
  const skippedCount = missions.filter((m) => m.status === 'skipped').length;

  const focusMinutesDone = doneMissions.reduce(
    (sum, m) => sum + m.estimatedMinutes,
    0,
  );
  const total = Math.max(missions.length, 1);
  const currentDayIdx = camp ? (camp.currentDay - 1) % 7 : 2;

  // Calm monochrome 7-day completion bars (simulated past days + live today ratio)
  const todayRatio = Math.round((doneMissions.length / total) * 100);
  const weeklyBars = SATURDAY_FIRST_WEEKDAYS.map((label, idx) => {
    if (idx < currentDayIdx) {
      return { label, pct: idx % 2 === 0 ? 78 : 64, state: 'past' as const };
    }
    if (idx === currentDayIdx) {
      return { label, pct: Math.max(12, todayRatio), state: 'today' as const };
    }
    return { label, pct: 8, state: 'upcoming' as const };
  });

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pb-28 pt-4">
      <div className="text-start">
        <h1 className="text-[24px] font-bold text-text-primary">پیشرفت</h1>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          مرور آرام بدون فشار و استریک تنبیهی
        </p>
      </div>

      {/* Active camp overview */}
      <Card tone="elevated" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-bold text-text-primary">
              کمپ «{camp?.title ?? 'نظم دوباره'}»
            </h2>
            <p className="mt-0.5 text-[12px] text-text-secondary">
              روز {toPersianDigits(camp?.currentDay ?? 3)} از{' '}
              {toPersianDigits(camp?.totalDays ?? 7)}
            </p>
          </div>
          <Badge tone={camp?.status === 'paused' ? 'neutral' : 'primary'}>
            {camp?.status === 'paused' ? 'متوقف' : 'فعال'}
          </Badge>
        </div>

        <ProgressBar
          value={doneMissions.length}
          max={total}
          label="پیشرفت امروز"
        />

        <p className="text-[13px] text-text-secondary">
          امروز {toPersianDigits(doneMissions.length)} مأموریت از{' '}
          {toPersianDigits(total)} مأموریت انجام شده (
          {formatMinutes(focusMinutesDone)} تمرکز).
        </p>
      </Card>

      {/* Monochrome stats grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <Card className="p-4 text-start">
          <p className="text-[12px] text-text-secondary">انجام شده</p>
          <p className="mt-1 text-[26px] font-bold text-text-primary">
            {toPersianDigits(doneMissions.length)}
          </p>
        </Card>
        <Card className="p-4 text-start">
          <p className="text-[12px] text-text-secondary">بخشی انجام شده</p>
          <p className="mt-1 text-[26px] font-bold text-text-primary">
            {toPersianDigits(partialCount)}
          </p>
        </Card>
        <Card className="p-4 text-start">
          <p className="text-[12px] text-text-secondary">در پیش رو</p>
          <p className="mt-1 text-[26px] font-bold text-text-primary">
            {toPersianDigits(openCount)}
          </p>
        </Card>
        <Card className="p-4 text-start">
          <p className="text-[12px] text-text-secondary">کنار گذاشته</p>
          <p className="mt-1 text-[26px] font-bold text-text-primary">
            {toPersianDigits(skippedCount)}
          </p>
        </Card>
      </div>

      {/* 7-day monochrome bar overview */}
      <Card tone="soft" className="space-y-3 p-4">
        <h3 className="text-[13px] font-semibold text-text-primary">
          روند ۷ روزه کمپ
        </h3>
        <div className="flex h-28 items-end justify-between gap-2 pt-2">
          {weeklyBars.map((bar) => (
            <div
              key={bar.label}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <div className="flex h-20 w-full items-end justify-center">
                <div
                  className={`w-full max-w-[26px] rounded-full transition-all duration-300 ${
                    bar.state === 'today'
                      ? 'bg-[#0b0b0c]'
                      : bar.state === 'past'
                        ? 'bg-black/35'
                        : 'bg-black/10'
                  }`}
                  style={{ height: `${bar.pct}%` }}
                />
              </div>
              <span
                className={`text-[11px] ${
                  bar.state === 'today'
                    ? 'font-bold text-text-primary'
                    : 'text-text-secondary'
                }`}
              >
                {bar.label}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Camp controls */}
      <div className="space-y-2.5">
        <Button
          fullWidth
          icon={<Sparkles className="h-4 w-4" />}
          onClick={openOnboarding}
        >
          شروع یا بازتنظیم کمپ ۷ روزه
        </Button>
        <Button
          variant="secondary"
          fullWidth
          icon={
            camp?.status === 'paused' ? (
              <Play className="h-4 w-4" />
            ) : (
              <Pause className="h-4 w-4" />
            )
          }
          onClick={() => void toggleCampPause()}
        >
          {camp?.status === 'paused' ? 'ادامه کمپ فعلی' : 'توقف موقت کمپ'}
        </Button>
      </div>
    </div>
  );
}
