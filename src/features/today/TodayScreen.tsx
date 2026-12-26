import {
  CheckCircle2,
  ChevronLeft,
  Clock,
  Feather,
  RefreshCw,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Badge, Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Header';
import {
  formatJalaliDate,
  formatMinutes,
  formatTime24,
  toPersianDigits,
} from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';
import type { Mission } from '@/types/domain';

function StatusPill({ mission }: { mission: Mission }) {
  if (mission.status === 'completed') {
    return <Badge tone="success">انجام شده</Badge>;
  }
  if (mission.status === 'partial') {
    return <Badge tone="warning">بخشی انجام شده</Badge>;
  }
  if (mission.status === 'missed') {
    return <Badge tone="error">از دست رفته</Badge>;
  }
  if (mission.status === 'in_progress') {
    return <Badge tone="primary">در حال انجام</Badge>;
  }
  if (mission.deadlineType === 'hard') {
    return <Badge tone="warning">مهلت قطعی</Badge>;
  }
  return <Badge tone="neutral">بازه پیشنهادی</Badge>;
}

export function TodayScreen() {
  const user = useAppStore((s) => s.user);
  const camp = useAppStore((s) => s.camp);
  const missions = useAppStore((s) => s.missions);
  const activeSession = useAppStore((s) => s.activeSession);
  const openMission = useAppStore((s) => s.openMission);
  const startMissionFlow = useAppStore((s) => s.startMissionFlow);
  const requestMakeEasier = useAppStore((s) => s.requestMakeEasier);
  const requestReschedule = useAppStore((s) => s.requestReschedule);
  const requestLowEnergyPlan = useAppStore((s) => s.requestLowEnergyPlan);
  const openAuth = useAppStore((s) => s.openAuth);
  const aiLoading = useAppStore((s) => s.aiLoading);

  if (!user || !camp) return null;

  const openMissions = missions.filter(
    (m) =>
      m.status === 'ready' ||
      m.status === 'in_progress' ||
      m.status === 'planned' ||
      m.status === 'partial' ||
      m.status === 'stuck',
  );
  const missedMissions = missions.filter((m) => m.status === 'missed');
  const completedCount = missions.filter((m) => m.status === 'completed').length;

  const primaryMission =
    openMissions.find((m) => m.id === activeSession?.missionId) ??
    openMissions.find((m) => m.status === 'in_progress') ??
    openMissions.find((m) => m.status === 'ready') ??
    openMissions[0] ??
    null;

  const nextMissions = primaryMission
    ? openMissions.filter((m) => m.id !== primaryMission.id).slice(0, 2)
    : [];

  const doneTodayList = missions.filter((m) => m.status === 'completed');

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pb-28 pt-2">
      {/* Top greeting + Jalali date */}
      <div className="flex items-start justify-between gap-3 pt-2">
        <div className="text-start">
          <p className="text-[12px] font-medium leading-5 text-text-secondary">
            {formatJalaliDate()}
          </p>
          <h1 className="mt-0.5 text-[26px] font-bold leading-9 tracking-tight text-text-primary">
            سلام {user.displayName}
          </h1>
        </div>
        <button
          type="button"
          onClick={openAuth}
          aria-label="حساب کاربری"
          className="glass-card flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-primary hover:bg-white/95 active:scale-95 transition-all cursor-pointer"
        >
          <UserRound className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Camp compact progress card with Open Peeps character */}
      <Card tone="soft" className="relative overflow-hidden p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2.5 text-start">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[14px] font-semibold text-text-primary">
                کمپ «{camp.title}»
              </span>
              <Badge tone="primary">
                {user.preferences.lowEnergyToday ? 'حالت سبک' : 'متعادل'}
              </Badge>
            </div>
            <p className="text-[12px] text-text-secondary">
              روز {toPersianDigits(camp.currentDay)} از{' '}
              {toPersianDigits(camp.totalDays)} ·{' '}
              {toPersianDigits(completedCount)} از{' '}
              {toPersianDigits(missions.length)} مأموریت انجام شده
            </p>
            <ProgressBar
              value={completedCount}
              max={Math.max(missions.length, 1)}
              label="پیشرفت مأموریت‌های امروز"
            />
          </div>
          <img
            src="./illustrations/today.png"
            alt=""
            aria-hidden="true"
            className="peep-art animate-float-gentle h-28 w-auto shrink-0 object-contain"
          />
        </div>
      </Card>

      {/* TDY-05: Missed mission gentle recovery banner */}
      {missedMissions.length > 0 && (
        <Card tone="elevated" className="border-black/20 p-4">
          <div className="text-start">
            <p className="text-[14px] font-bold text-text-primary">
              برنامه رو با شرایطت هماهنگ کنیم؟
            </p>
            <p className="mt-1 text-[13px] leading-5 text-text-secondary">
              «{missedMissions[0].title}» از بازه‌اش گذشته. می‌تونی بدون فشار
              زمانش رو جابه‌جا کنی.
            </p>
          </div>
          <div className="mt-3">
            <Button
              variant="secondary"
              className="min-h-[42px] px-4 text-[13px]"
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              loading={aiLoading}
              onClick={() => void requestReschedule(missedMissions[0])}
            >
              تغییر زمان
            </Button>
          </div>
        </Card>
      )}

      {/* TDY-01: Primary mission card — Elevated Spatial Glass */}
      {primaryMission ? (
        <section aria-label="مأموریت اصلی الان" className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[13px] font-semibold text-text-secondary">
              الان وقت این کاره
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/60 px-2.5 py-0.5 text-[12px] text-text-secondary backdrop-blur-md">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <bdi dir="ltr">{formatTime24(primaryMission.scheduledTime)}</bdi>
            </span>
          </div>

          <Card tone="elevated" className="p-5">
            <div className="mb-3.5 flex flex-wrap items-center gap-1.5">
              <StatusPill mission={primaryMission} />
              <Badge tone="neutral">
                {formatMinutes(primaryMission.estimatedMinutes)}
              </Badge>
              {primaryMission.parentMissionId && (
                <Badge tone="primary">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  قدم کوچک
                </Badge>
              )}
            </div>

            <button
              type="button"
              onClick={() => openMission(primaryMission.id)}
              className="group w-full text-start cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[20px] font-bold leading-8 text-text-primary transition-opacity group-hover:opacity-75">
                  {primaryMission.title}
                </h3>
                <ChevronLeft
                  className="mt-1.5 h-5 w-5 shrink-0 text-text-secondary/60 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1.5 text-[14px] leading-6 text-text-secondary">
                {primaryMission.definitionOfDone}
              </p>
            </button>

            <div className="mt-5 flex flex-col gap-2">
              <Button
                fullWidth
                onClick={() => void startMissionFlow(primaryMission.id)}
              >
                {activeSession?.missionId === primaryMission.id
                  ? 'ادامه جلسه تمرکز'
                  : 'شروع مأموریت'}
              </Button>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => void requestMakeEasier(primaryMission)}
                className="min-h-[42px] w-full rounded-full text-[13px] font-medium text-text-secondary hover:bg-black/[0.04] hover:text-text-primary transition-colors cursor-pointer disabled:opacity-50"
              >
                نمی‌تونم شروع کنم؟ ساده‌ترش کن
              </button>
            </div>
          </Card>
        </section>
      ) : missions.length === 0 ? (
        <Card tone="soft" className="py-10 text-center">
          <p className="text-[18px] font-semibold text-text-primary">
            امروز مأموریتی ثبت نشده
          </p>
          <p className="mt-1 text-[14px] leading-6 text-text-secondary">
            هرچی توی ذهنته از تب «ثبت» بنویس تا برات به قدم‌های کوچک تبدیل کنیم.
          </p>
        </Card>
      ) : (
        <Card tone="elevated" className="py-7 text-center">
          <img
            src="./illustrations/done.png"
            alt=""
            aria-hidden="true"
            className="peep-art animate-float-gentle mx-auto h-40 w-auto object-contain"
          />
          <h2 className="mt-2 text-[20px] font-bold text-text-primary">
            کارهای امروزت انجام شد
          </h2>
          <p className="mt-1 text-[14px] leading-6 text-text-secondary">
            برای امروز کافیه. با خیال راحت استراحت کن.
          </p>
        </Card>
      )}

      {/* TDY-06: Low energy / overwhelmed gentle trigger */}
      {openMissions.length > 1 && !user.preferences.lowEnergyToday && (
        <button
          type="button"
          onClick={() => void requestLowEnergyPlan()}
          disabled={aiLoading}
          className="glass-card flex min-h-[48px] w-full items-center justify-between rounded-full px-4 text-[13px] font-medium text-text-primary hover:bg-white/90 transition-all cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Feather className="h-4 w-4 text-text-primary" aria-hidden="true" />
            امروز کارها برام زیاده (سبکش کن)
          </span>
          <ChevronLeft className="h-4 w-4 text-text-secondary/60" aria-hidden="true" />
        </button>
      )}

      {/* Up to two next missions */}
      {nextMissions.length > 0 && (
        <section aria-label="مأموریت‌های بعدی" className="space-y-2">
          <h2 className="px-1 text-[13px] font-semibold text-text-secondary">
            قدم‌های بعدی امروز
          </h2>
          <div className="space-y-2.5">
            {nextMissions.map((mission) => (
              <button
                key={mission.id}
                type="button"
                onClick={() => openMission(mission.id)}
                className="glass-card flex min-h-[68px] w-full items-center justify-between gap-3 rounded-[22px] px-4 py-3 text-start hover:bg-white/95 active:scale-[0.99] transition-all cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-text-primary">
                    {mission.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[12px] text-text-secondary">
                    <bdi dir="ltr">{formatTime24(mission.scheduledTime)}</bdi>
                    <span>·</span>
                    <span>{formatMinutes(mission.estimatedMinutes)}</span>
                  </div>
                </div>
                <ChevronLeft
                  className="h-4 w-4 shrink-0 text-text-secondary/60"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Completed today collapsed summary */}
      {doneTodayList.length > 0 && (
        <section aria-label="انجام‌شده‌های امروز" className="space-y-2">
          <h2 className="px-1 text-[12px] font-medium text-text-secondary">
            انجام شده ({toPersianDigits(doneTodayList.length)})
          </h2>
          <div className="space-y-2">
            {doneTodayList.map((mission) => (
              <div
                key={mission.id}
                className="flex items-center gap-3 rounded-2xl bg-black/[0.035] px-4 py-3 text-text-secondary"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-text-primary/70"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-[14px] line-through decoration-text-secondary/40">
                  {mission.title}
                </span>
                <span className="text-[12px]">
                  <bdi dir="ltr">{formatTime24(mission.scheduledTime)}</bdi>
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
