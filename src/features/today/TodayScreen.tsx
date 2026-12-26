import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  Clock,
  Dices,
  HelpCircle,
  Play,
  RefreshCw,
  Shuffle,
  Sparkles,
  UserRound,
  Wind,
  X,
} from 'lucide-react';
import { Badge, Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  formatJalaliDate,
  formatMinutes,
  formatTime24,
  toPersianDigits,
} from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';
import type { BrainState, Mission } from '@/types/domain';

const BRAIN_STATES: { id: BrainState; label: string }[] = [
  { id: 'charged', label: 'شارژم' },
  { id: 'normal', label: 'معمولی' },
  { id: 'foggy', label: 'مه‌آلود' },
];

function computeDayHorizonPct(): { pct: number; label: string } {
  const now = new Date();
  const minsNow = now.getHours() * 60 + now.getMinutes();
  const startDay = 7 * 60; // 07:00
  const endDay = 23 * 60; // 23:00
  const pct = Math.min(
    100,
    Math.max(4, Math.round(((minsNow - startDay) / (endDay - startDay)) * 100)),
  );
  const hoursLeft = Math.max(0, Math.round((endDay - minsNow) / 60));
  const label =
    hoursLeft > 0
      ? `حدود ${toPersianDigits(hoursLeft)} ساعت تا پایان امروز`
      : 'وقت استراحته، فردا ادامه می‌دیم';
  return { pct, label };
}

function pickPrimaryMission(
  openMissions: Mission[],
  activeSessionMissionId: string | undefined,
  rouletteId: string | null,
  brainState: BrainState,
): Mission | null {
  if (openMissions.length === 0) return null;
  if (activeSessionMissionId) {
    const active = openMissions.find((m) => m.id === activeSessionMissionId);
    if (active) return active;
  }
  if (rouletteId) {
    const picked = openMissions.find((m) => m.id === rouletteId);
    if (picked) return picked;
  }
  if (brainState === 'foggy') {
    // Surface shortest / lowest-energy win when foggy
    return [...openMissions].sort(
      (a, b) => a.estimatedMinutes - b.estimatedMinutes,
    )[0];
  }
  if (brainState === 'charged') {
    // Surface highest-focus / ready mission when charged
    return (
      openMissions.find((m) => m.energyLevel === 'high') ??
      openMissions.find((m) => m.status === 'ready') ??
      openMissions[0]
    );
  }
  return (
    openMissions.find((m) => m.status === 'in_progress') ??
    openMissions.find((m) => m.status === 'ready') ??
    openMissions[0]
  );
}

export function TodayScreen() {
  const user = useAppStore((s) => s.user);
  const camp = useAppStore((s) => s.camp);
  const missions = useAppStore((s) => s.missions);
  const activeSession = useAppStore((s) => s.activeSession);
  const brainState = useAppStore((s) => s.brainState);
  const selectedRouletteId = useAppStore((s) => s.selectedRouletteId);
  const lastWinMessage = useAppStore((s) => s.lastWinMessage);

  const setBrainState = useAppStore((s) => s.setBrainState);
  const pickRandomMission = useAppStore((s) => s.pickRandomMission);
  const archiveMissedWithoutGuilt = useAppStore(
    (s) => s.archiveMissedWithoutGuilt,
  );
  const dismissWinCelebration = useAppStore((s) => s.dismissWinCelebration);
  const openMission = useAppStore((s) => s.openMission);
  const startMissionFlow = useAppStore((s) => s.startMissionFlow);
  const startTwoMinuteRamp = useAppStore((s) => s.startTwoMinuteRamp);
  const openFrictionRouter = useAppStore((s) => s.openFrictionRouter);
  const requestReschedule = useAppStore((s) => s.requestReschedule);
  const openAuth = useAppStore((s) => s.openAuth);
  const aiLoading = useAppStore((s) => s.aiLoading);

  const [restExpanded, setRestExpanded] = useState(false);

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

  const primaryMission = pickPrimaryMission(
    openMissions,
    activeSession?.missionId,
    selectedRouletteId,
    brainState,
  );

  const otherOpen = primaryMission
    ? openMissions.filter((m) => m.id !== primaryMission.id)
    : [];

  const brainIdx = Math.max(
    0,
    BRAIN_STATES.findIndex((b) => b.id === brainState),
  );
  const horizon = computeDayHorizonPct();

  return (
    <div className="flex flex-1 flex-col gap-4 px-5 pb-28 pt-2">
      {/* Top greeting + Account */}
      <div className="flex items-start justify-between gap-3 pt-2">
        <div className="text-start">
          <p className="text-[12px] font-medium leading-5 text-text-secondary">
            {formatJalaliDate()} · روز {toPersianDigits(camp.currentDay)} از{' '}
            {toPersianDigits(camp.totalDays)}
          </p>
          <h1 className="mt-0.5 text-[24px] font-bold leading-9 tracking-tight text-text-primary">
            سلام {user.displayName}، الان فقط یکی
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

      {/* Brain-State 3-way sliding router */}
      <div
        role="radiogroup"
        aria-label="الان چقدر انرژی داری؟"
        className="glass-card relative rounded-full p-1"
      >
        <div className="relative grid grid-cols-3">
          <span
            aria-hidden="true"
            className="glass-dark-pill pointer-events-none absolute top-0 bottom-0 right-0 w-1/3 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.32,1.25,0.42,1)]"
            style={{ transform: `translateX(${-brainIdx * 100}%)` }}
          />
          {BRAIN_STATES.map((st) => {
            const active = brainState === st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => void setBrainState(st.id)}
                className={`relative z-10 min-h-[38px] rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Calm Day-Time Horizon (anti Time-Blindness) */}
      <div className="space-y-1.5 px-1">
        <div className="flex items-center justify-between text-[11px] text-text-secondary">
          <span>{horizon.label}</span>
          <span>
            {toPersianDigits(completedCount)} انجام‌شده امروز
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07]">
          <div
            className="h-full rounded-full bg-black/35 transition-all duration-500"
            style={{ width: `${horizon.pct}%` }}
          />
        </div>
      </div>

      {/* Micro-celebration banner after completing a mission */}
      {lastWinMessage && (
        <Card
          tone="elevated"
          className="animate-spatial-enter relative flex items-center gap-3 p-3.5"
        >
          <img
            src="./illustrations/done.png"
            alt=""
            aria-hidden="true"
            className="peep-art h-16 w-auto shrink-0 object-contain"
          />
          <div className="min-w-0 flex-1 text-start">
            <Badge tone="primary">بُرد امروز</Badge>
            <p className="mt-1 text-[14px] font-bold leading-6 text-text-primary">
              {lastWinMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={dismissWinCelebration}
            aria-label="بستن"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-text-secondary cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </Card>
      )}

      {/* Zero-shame missed reset banner */}
      {missedMissions.length > 0 && (
        <Card tone="soft" className="space-y-3 border-black/15 p-4">
          <div className="flex items-start gap-2.5 text-start">
            <Wind className="mt-0.5 h-4.5 w-4.5 shrink-0 text-text-primary" />
            <div>
              <p className="text-[14px] font-bold text-text-primary">
                {toPersianDigits(missedMissions.length)} کار از قبل مونده — هیچ
                اشکالی نداره
              </p>
              <p className="mt-0.5 text-[12px] leading-5 text-text-secondary">
                می‌تونی یکی‌شو جابه‌جا کنی یا همه‌شو بی‌سرصدا بفرستی کنار تا
                مغزت نفس بکشه.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              className="min-h-[40px] px-3 text-[12px]"
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              loading={aiLoading}
              onClick={() => void requestReschedule(missedMissions[0])}
            >
              تغییر زمان
            </Button>
            <Button
              variant="tertiary"
              className="min-h-[40px] px-3 text-[12px]"
              onClick={() => void archiveMissedWithoutGuilt()}
            >
              پاک‌سازی بی‌عذاب
            </Button>
          </div>
        </Card>
      )}

      {/* ONE Dominant "NOW" Spatial Card */}
      {primaryMission ? (
        <Card tone="elevated" className="relative overflow-hidden p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="primary">
                {brainState === 'foggy'
                  ? 'قدم سبک پیشنهادی'
                  : brainState === 'charged'
                    ? 'اولویت تمرکز'
                    : 'الان وقت اینه'}
              </Badge>
              <Badge tone="neutral">
                {formatMinutes(primaryMission.estimatedMinutes)}
              </Badge>
              {primaryMission.parentMissionId && (
                <Badge tone="neutral">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  میکرو-قدم
                </Badge>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-[12px] text-text-secondary">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <bdi dir="ltr">{formatTime24(primaryMission.scheduledTime)}</bdi>
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => openMission(primaryMission.id)}
              className="group min-w-0 flex-1 text-start cursor-pointer"
            >
              <h2 className="text-[21px] font-bold leading-8 text-text-primary transition-opacity group-hover:opacity-75">
                {primaryMission.title}
              </h2>
              <p className="mt-1.5 text-[13px] leading-6 text-text-secondary">
                {primaryMission.definitionOfDone}
              </p>
            </button>
            <img
              src="./illustrations/today.png"
              alt=""
              aria-hidden="true"
              className="peep-art animate-float-gentle h-28 w-auto shrink-0 object-contain"
            />
          </div>

          {/* Primary Launch Actions: 2-Min Launch Ramp + Full Start */}
          <div className="mt-5 space-y-2">
            {activeSession?.missionId === primaryMission.id ? (
              <Button
                fullWidth
                icon={<Play className="h-4.5 w-4.5" />}
                onClick={() => void startMissionFlow(primaryMission.id)}
              >
                ادامه جلسه فعال
              </Button>
            ) : (
              <Button
                fullWidth
                icon={<Sparkles className="h-4.5 w-4.5" />}
                onClick={() => void startTwoMinuteRamp(primaryMission.id)}
              >
                فقط ۲ دقیقه شروع کن
              </Button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                className="min-h-[44px] px-3 text-[13px]"
                icon={<Play className="h-3.5 w-3.5" />}
                onClick={() => void startMissionFlow(primaryMission.id)}
              >
                شروع کامل
              </Button>
              <Button
                variant="tertiary"
                className="min-h-[44px] px-3 text-[13px]"
                icon={<HelpCircle className="h-3.5 w-3.5" />}
                onClick={() => openFrictionRouter(primaryMission)}
              >
                نمی‌تونم شروع کنم
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card tone="elevated" className="py-8 text-center">
          <img
            src="./illustrations/done.png"
            alt=""
            aria-hidden="true"
            className="peep-art animate-float-gentle mx-auto h-40 w-auto object-contain"
          />
          <h2 className="mt-2 text-[21px] font-bold text-text-primary">
            همه‌چیز برای الان جمع شد
          </h2>
          <p className="mt-1 text-[13px] leading-6 text-text-secondary">
            واقعاً نیاز نیست چیز دیگه‌ای اضافه کنی. استراحت کن و لذت ببر.
          </p>
        </Card>
      )}

      {/* Decision paralysis buster + folded rest of day */}
      {otherOpen.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRestExpanded((v) => !v)}
              className="glass-card flex min-h-[46px] flex-1 items-center justify-between rounded-full px-4 text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              <span>
                بقیه امروز ({toPersianDigits(otherOpen.length)} مورد)
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  restExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>
            <button
              type="button"
              onClick={pickRandomMission}
              aria-label="تو برام انتخاب کن"
              className="glass-card flex h-[46px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-semibold text-text-primary hover:bg-white/95 active:scale-95 transition-all cursor-pointer"
            >
              {selectedRouletteId ? (
                <Shuffle className="h-4 w-4" />
              ) : (
                <Dices className="h-4 w-4" />
              )}
              <span>تو انتخاب کن</span>
            </button>
          </div>

          {restExpanded && (
            <div className="animate-spatial-enter space-y-2">
              {otherOpen.map((mission) => (
                <button
                  key={mission.id}
                  type="button"
                  onClick={() => openMission(mission.id)}
                  className="glass-card flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[20px] px-4 py-2.5 text-start hover:bg-white/95 transition-all cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-text-primary">
                      {mission.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-text-secondary">
                      <bdi dir="ltr">{formatTime24(mission.scheduledTime)}</bdi>{' '}
                      · {formatMinutes(mission.estimatedMinutes)}
                    </p>
                  </div>
                  <ChevronLeft
                    className="h-4 w-4 shrink-0 text-text-secondary/50"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
