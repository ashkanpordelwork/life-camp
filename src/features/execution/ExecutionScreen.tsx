import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudLightning,
  HelpCircle,
  Pause,
  Play,
  Plus,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { formatMinutes, formatTimer } from '@/lib/locale';
import { computeElapsedSeconds, useAppStore } from '@/store/useAppStore';

/**
 * Generates an SVG pie/wedge path representing remaining time (Time Timer style)
 * so ADHD brains literally SEE time shrinking instead of doing clock math.
 */
function describeRemainingWedge(remainingRatio: number): string {
  const clamped = Math.max(0, Math.min(1, remainingRatio));
  if (clamped <= 0.001) return '';
  if (clamped >= 0.999) {
    return 'M 100 100 m -84 0 a 84 84 0 1 0 168 0 a 84 84 0 1 0 -168 0';
  }
  const angle = clamped * 2 * Math.PI;
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + angle;
  const x1 = 100 + 84 * Math.cos(startAngle);
  const y1 = 100 + 84 * Math.sin(startAngle);
  const x2 = 100 + 84 * Math.cos(endAngle);
  const y2 = 100 + 84 * Math.sin(endAngle);
  const largeArc = clamped > 0.5 ? 1 : 0;
  return `M 100 100 L ${x1} ${y1} A 84 84 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export function ExecutionScreen({ missionId }: { missionId: string }) {
  const mission = useAppStore((s) =>
    s.missions.find((m) => m.id === missionId),
  );
  const session = useAppStore((s) => s.activeSession);
  const isRampSession = useAppStore((s) => s.isRampSession);
  const beginTimer = useAppStore((s) => s.beginTimer);
  const pauseTimer = useAppStore((s) => s.pauseTimer);
  const resumeTimer = useAppStore((s) => s.resumeTimer);
  const extendFocusSession = useAppStore((s) => s.extendFocusSession);
  const finishTimerPrompt = useAppStore((s) => s.finishTimerPrompt);
  const recordOutcome = useAppStore((s) => s.recordOutcome);
  const exitExecution = useAppStore((s) => s.exitExecution);
  const openFrictionRouter = useAppStore((s) => s.openFrictionRouter);
  const parkThought = useAppStore((s) => s.parkThought);

  const [tick, setTick] = useState(0);
  const [partialNote, setPartialNote] = useState('');
  const [showPartialInput, setShowPartialInput] = useState(false);

  // Floating Thought Parking sheet (NEVER pauses the timer!)
  const [parkOpen, setParkOpen] = useState(false);
  const [thoughtText, setThoughtText] = useState('');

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
  const remainingRatio =
    session.plannedSeconds > 0
      ? Math.max(0, Math.min(1, remaining / session.plannedSeconds))
      : 0;

  const isFinished =
    session.status === 'finished' || (remaining === 0 && elapsed > 0);
  const wedgePath = describeRemainingWedge(remainingRatio);

  const handleParkSubmit = async () => {
    if (!thoughtText.trim()) return;
    await parkThought(thoughtText);
    setThoughtText('');
    setParkOpen(false);
  };

  return (
    <div className="flex flex-1 flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
      {/* Minimal spatial focus header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Badge tone={session.status === 'active' ? 'primary' : 'neutral'}>
            {isRampSession && !isFinished
              ? 'رمپ ۲ دقیقه‌ای'
              : session.status === 'ready'
                ? 'آماده شروع'
                : session.status === 'active'
                  ? 'در حال تمرکز'
                  : session.status === 'paused'
                    ? 'متوقف شده'
                    : 'پایان جلسه'}
          </Badge>
        </div>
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
      <div className="mt-5 text-center">
        <h1 className="text-[22px] font-bold leading-9 text-text-primary">
          {mission.title}
        </h1>
        <p className="mx-auto mt-1 max-w-[300px] text-[13px] leading-6 text-text-secondary">
          {isRampSession
            ? 'فقط ۲ دقیقه درش رو باز کن — هیچ تعهدی بیشتر از این نداری.'
            : mission.definitionOfDone}
        </p>
      </div>

      {/* Visual Time-Timer Shrinking Disk (anti Time-Blindness) */}
      <div className="my-auto flex flex-col items-center justify-center py-5">
        <div
          className={`glass-card-elevated relative flex h-64 w-64 items-center justify-center rounded-full transition-shadow ${
            session.status === 'active' ? 'animate-pulse-halo' : ''
          }`}
        >
          <svg
            className="h-[232px] w-[232px]"
            viewBox="0 0 200 200"
            aria-hidden="true"
          >
            {/* Subtle clock ticks */}
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="rgba(11,11,12,0.045)"
              stroke="rgba(11,11,12,0.1)"
              strokeWidth="1.5"
            />
            {/* Shrinking monochrome wedge */}
            {wedgePath && (
              <path
                d={wedgePath}
                fill="rgba(11,11,12,0.12)"
                className="transition-all duration-300"
              />
            )}
            {/* Outer progress ring */}
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="#0B0B0C"
              strokeWidth="6"
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
              strokeDasharray={2 * Math.PI * 88}
              strokeDashoffset={2 * Math.PI * 88 * (1 - remainingRatio)}
              className="transition-all duration-300"
            />
          </svg>
          <div className="glass-card absolute flex h-32 w-32 flex-col items-center justify-center rounded-full">
            <span className="tabular-timer text-[36px] font-bold leading-10 tracking-tight text-text-primary">
              {formatTimer(remaining)}
            </span>
            <span className="mt-0.5 text-[11px] text-text-secondary">
              {isRampSession
                ? 'رمپ بدون فشار'
                : `از ${formatMinutes(Math.round(session.plannedSeconds / 60))}`}
            </span>
          </div>
        </div>
      </div>

      {/* Controls or Outcome selection */}
      {isFinished ? (
        isRampSession ? (
          <Card tone="elevated" className="space-y-3 p-5 text-center">
            <img
              src="./illustrations/done.png"
              alt=""
              aria-hidden="true"
              className="peep-art mx-auto h-24 w-auto object-contain"
            />
            <h2 className="text-[19px] font-bold text-text-primary">
              همین که شروع کردی بُرده!
            </h2>
            <p className="text-[13px] text-text-secondary">
              اگه افتادی روی ریل، ادامه بده. اگه نه، همین‌جا هم عالی بود.
            </p>
            <div className="space-y-2 pt-1">
              <Button
                fullWidth
                icon={<Plus className="h-4.5 w-4.5" />}
                onClick={() => void extendFocusSession(10)}
              >
                آره، ۱۰ دقیقه دیگه ادامه می‌دم
              </Button>
              <Button
                variant="secondary"
                fullWidth
                onClick={() => void recordOutcome('partial', 'رمپ ۲ دقیقه‌ای انجام شد')}
              >
                برای الان همین هم کافیه
              </Button>
            </div>
          </Card>
        ) : (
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
                  گیر کردم — کمکم کن بازش کنم
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  rows={2}
                  value={partialNote}
                  onChange={(e) => setPartialNote(e.target.value)}
                  placeholder="چه مقدارش انجام شد؟ (اختیاری)"
                  className="w-full rounded-2xl border border-black/10 bg-white/85 p-3 text-[16px] text-text-primary placeholder:text-text-secondary/55 focus:border-black focus:outline-none"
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
        )
      ) : (
        <div className="space-y-3">
          {/* Killer ADHD Feature: 1-tap Thought Parking WITHOUT stopping the timer */}
          <button
            type="button"
            onClick={() => setParkOpen(true)}
            className="glass-card flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold text-text-primary hover:bg-white/95 active:scale-[0.985] transition-all cursor-pointer"
          >
            <CloudLightning className="h-4 w-4" aria-hidden="true" />
            <span>یه فکر اومد؟ پارکش کن (تایمر قطع نمی‌شه)</span>
          </button>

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
            onClick={() => openFrictionRouter(mission)}
            className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full text-[13px] font-medium text-text-secondary hover:bg-black/[0.04] hover:text-text-primary transition-colors cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>گیر کردی؟ ببینیم مانع چیه</span>
          </button>
        </div>
      )}

      {/* Thought Parking Sheet (timer keeps running silently in background!) */}
      <BottomSheet
        open={parkOpen}
        onClose={() => setParkOpen(false)}
        title="پارکینگ فکرهای یه‌هویی"
        subtitle="اینجا بنویسش تا بعداً یادت بمونه. تایمر همچنان در حال اجراست."
      >
        <div className="space-y-4">
          <input
            type="text"
            value={thoughtText}
            onChange={(e) => setThoughtText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleParkSubmit();
            }}
            placeholder="مثلاً: قبض اینترنت، جواب پیام سارا..."
            className="h-[50px] w-full rounded-2xl border border-black/10 bg-white px-4 text-[16px] text-text-primary focus:border-black focus:outline-none"
          />
          <Button
            fullWidth
            disabled={!thoughtText.trim()}
            onClick={() => void handleParkSubmit()}
          >
            پارکش کن و برگردیم سر کار
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
