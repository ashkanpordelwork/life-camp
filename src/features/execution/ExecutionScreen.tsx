import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { formatMinutes, formatTimer } from '@/lib/locale';
import { computeElapsedSeconds, useAppStore } from '@/store/useAppStore';

/**
 * Spatial Monochrome Focus Mode (EXE-01 to EXE-07).
 * Intentionally hides floating BottomNav dock.
 * Play, Pause, and Timer icons are NEVER mirrored in RTL.
 */
export function ExecutionScreen({ missionId }: { missionId: string }) {
  const mission = useAppStore((s) =>
    s.missions.find((m) => m.id === missionId),
  );
  const session = useAppStore((s) => s.activeSession);
  const beginTimer = useAppStore((s) => s.beginTimer);
  const pauseTimer = useAppStore((s) => s.pauseTimer);
  const resumeTimer = useAppStore((s) => s.resumeTimer);
  const finishTimerPrompt = useAppStore((s) => s.finishTimerPrompt);
  const recordOutcome = useAppStore((s) => s.recordOutcome);
  const exitExecution = useAppStore((s) => s.exitExecution);
  const requestMakeEasier = useAppStore((s) => s.requestMakeEasier);

  const [tick, setTick] = useState(0);
  const [partialNote, setPartialNote] = useState('');
  const [showPartialInput, setShowPartialInput] = useState(false);

  useEffect(() => {
    if (session?.status !== 'active') return;
    const id = window.setInterval(() => setTick((t) => t + 1), 500);
    return () => window.clearInterval(id);
  }, [session?.status]);

  if (!mission || !session) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-[15px] text-text-secondary">
          جلسه تمرکزی فعال نیست.
        </p>
        <Button onClick={exitExecution}>بازگشت به امروز</Button>
      </div>
    );
  }

  void tick;
  const elapsed = computeElapsedSeconds(session);
  const remaining = Math.max(0, session.plannedSeconds - elapsed);
  const progress =
    session.plannedSeconds > 0
      ? Math.min(1, elapsed / session.plannedSeconds)
      : 0;

  const isFinished =
    session.status === 'finished' || (remaining === 0 && elapsed > 0);

  return (
    <div className="flex flex-1 flex-col px-5 pb-8 pt-4">
      {/* Minimal spatial focus header */}
      <div className="flex items-center justify-between">
        <Badge tone={session.status === 'active' ? 'primary' : 'neutral'}>
          {session.status === 'ready'
            ? 'آماده شروع'
            : session.status === 'active'
              ? 'در حال تمرکز'
              : session.status === 'paused'
                ? 'متوقف شده'
                : 'پایان جلسه'}
        </Badge>
        <button
          type="button"
          onClick={exitExecution}
          aria-label="خروج از حالت تمرکز"
          className="glass-card flex h-10 w-10 items-center justify-center rounded-full text-text-primary hover:bg-white/95 active:scale-95 transition-all cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Mission context */}
      <div className="mt-6 text-center">
        <h1 className="text-[22px] font-bold leading-9 text-text-primary">
          {mission.title}
        </h1>
        <p className="mx-auto mt-1.5 max-w-[300px] text-[13px] leading-6 text-text-secondary">
          {mission.definitionOfDone}
        </p>
      </div>

      {/* Spatial frosted circular timer dial */}
      <div className="my-auto flex flex-col items-center justify-center py-6">
        <div
          className={`glass-card-elevated relative flex h-60 w-60 items-center justify-center rounded-full transition-shadow ${
            session.status === 'active' ? 'animate-pulse-halo' : ''
          }`}
        >
          <svg
            className="h-[220px] w-[220px] -rotate-90"
            viewBox="0 0 200 200"
            aria-hidden="true"
          >
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="rgba(11,11,12,0.08)"
              strokeWidth="8"
            />
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="#0B0B0C"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 88}
              strokeDashoffset={2 * Math.PI * 88 * (1 - progress)}
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="tabular-timer text-[48px] font-bold leading-[56px] tracking-tight text-text-primary">
              {formatTimer(remaining)}
            </span>
            <span className="mt-1 text-[12px] text-text-secondary">
              از {formatMinutes(mission.estimatedMinutes)}
            </span>
          </div>
        </div>
      </div>

      {/* Controls or Outcome selection */}
      {isFinished ? (
        <Card tone="elevated" className="space-y-3 p-5">
          <h2 className="text-center text-[18px] font-bold text-text-primary">
            چطور پیش رفت؟
          </h2>
          {!showPartialInput ? (
            <div className="space-y-2.5">
              <Button
                fullWidth
                icon={<CheckCircle2 className="h-5 w-5" />}
                onClick={() => void recordOutcome('done')}
              >
                انجام شد
              </Button>
              <Button
                variant="secondary"
                fullWidth
                onClick={() => setShowPartialInput(true)}
              >
                بخشی از کار انجام شد
              </Button>
              <Button
                variant="tertiary"
                fullWidth
                icon={<HelpCircle className="h-4 w-4" />}
                onClick={() => void recordOutcome('stuck')}
              >
                گیر کردم — ساده‌ترش کن
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                rows={2}
                value={partialNote}
                onChange={(e) => setPartialNote(e.target.value)}
                placeholder="چه مقدارش انجام شد؟ (اختیاری)"
                className="w-full rounded-2xl border border-black/10 bg-white/80 p-3 text-[16px] text-text-primary placeholder:text-text-secondary/60 focus:border-black focus:outline-none"
              />
              <Button
                fullWidth
                onClick={() => void recordOutcome('partial', partialNote)}
              >
                ثبت پیشرفت نسبی
              </Button>
              <Button
                variant="ghost"
                fullWidth
                onClick={() => setShowPartialInput(false)}
              >
                بازگشت
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {session.status === 'ready' && (
            <Button
              fullWidth
              icon={<Play className="h-5 w-5" />}
              onClick={() => void beginTimer()}
            >
              شروع تایمر
            </Button>
          )}

          {session.status === 'active' && (
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="secondary"
                icon={<Pause className="h-5 w-5" />}
                onClick={() => void pauseTimer()}
              >
                توقف موقت
              </Button>
              <Button
                icon={<Square className="h-4 w-4" />}
                onClick={() => void finishTimerPrompt()}
              >
                پایان جلسه
              </Button>
            </div>
          )}

          {session.status === 'paused' && (
            <div className="grid grid-cols-2 gap-3">
              <Button
                icon={<Play className="h-5 w-5" />}
                onClick={() => void resumeTimer()}
              >
                ادامه
              </Button>
              <Button
                variant="secondary"
                icon={<Square className="h-4 w-4" />}
                onClick={() => void finishTimerPrompt()}
              >
                ثبت نتیجه
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void requestMakeEasier(mission)}
            className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full text-[13px] font-medium text-text-secondary hover:bg-black/[0.04] hover:text-text-primary transition-colors cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>ساده‌ترش کن (یک قدم کوچک‌تر)</span>
          </button>
        </div>
      )}
    </div>
  );
}
