import { useState } from 'react';
import { Bell, Check, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { Header, ProgressBar } from '@/components/ui/Header';
import { formatMinutes, formatTime24, toPersianDigits } from '@/lib/locale';
import { localAIService } from '@/services/aiAdapter';
import { useAppStore } from '@/store/useAppStore';
import type { CaptureDraftItem, Intensity, OnboardingProfile } from '@/types/domain';

const CHALLENGES = [
  'شروع کردن کارها',
  'به‌هم‌ریختن برنامه',
  'تمام کردن کارها',
  'حواس‌پرتی در میانه کار',
  'فشار و شلوغی ذهن',
];

const LIFE_AREAS = [
  'کار و تمرکز',
  'نظم روزانه',
  'سلامت و حرکت',
  'یادگیری',
  'کارهای شخصی و خانه',
];

const INTENSITY_OPTIONS: { id: Intensity; title: string; desc: string }[] = [
  { id: 'gentle', title: 'سبک و آرام', desc: 'حداکثر ۱ تا ۲ قدم کوچک در روز' },
  { id: 'balanced', title: 'متعادل', desc: '۳ قدم مشخص با انعطاف بالا' },
  { id: 'structured', title: 'ساختاریافته', desc: 'برنامه دقیق‌تر با زمان‌بندی روشن' },
];

const TOTAL_STEPS = 6;

export function OnboardingScreen() {
  const user = useAppStore((s) => s.user);
  const goBackToToday = useAppStore((s) => s.goBackToToday);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState(user?.displayName ?? 'آرش');
  const [campTitle, setCampTitle] = useState('نظم دوباره');
  const [challenges, setChallenges] = useState<string[]>(['شروع کردن کارها']);
  const [lifeAreas, setLifeAreas] = useState<string[]>(['کار و تمرکز', 'نظم روزانه']);
  const [availability, setAvailability] =
    useState<OnboardingProfile['availability']>('morning');
  const [intensity, setIntensity] = useState<Intensity>('balanced');
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [brainDump, setBrainDump] = useState(
    'انتخاب یک پروژه برای پورتفولیو، پیاده‌روی کوتاه، مرتب کردن میز کار',
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [drafts, setDrafts] = useState<CaptureDraftItem[]>([]);
  const [generating, setGenerating] = useState(false);

  const toggleItem = (
    list: string[],
    setter: (next: string[]) => void,
    item: string,
  ) => {
    if (list.includes(item)) {
      setter(list.filter((i) => i !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleGeneratePreview = async () => {
    setGenerating(true);
    const today = new Date().toISOString().slice(0, 10);
    const parsed = await localAIService.parseBrainDump(
      brainDump || 'مرتب کردن یک گوشه از میز',
      today,
    );
    setDrafts(parsed);
    setGenerating(false);
    setStep(6);
  };

  const handleFinish = async () => {
    await completeOnboarding(
      {
        completed: true,
        displayName,
        challenges,
        lifeAreas,
        availability,
        intensity,
        focusMinutes,
        notificationsEnabled,
      },
      campTitle,
      drafts,
    );
  };

  const handleBack = () => {
    if (step === 1) {
      goBackToToday();
    } else {
      setStep((s) => s - 1);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <Header
        title={`راه‌اندازی کمپ ۷ روزه`}
        subtitle={`گام ${toPersianDigits(step)} از ${toPersianDigits(TOTAL_STEPS)}`}
        onBack={handleBack}
      />

      <div className="px-5 pb-2">
        <ProgressBar
          value={step}
          max={TOTAL_STEPS}
          label="پیشرفت راه‌اندازی کمپ"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto app-scroll px-5 pb-8 pt-3">
        {/* Step 1: Welcome (ONB-01 / ONB-02) */}
        {step === 1 && (
          <Card tone="elevated" className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge tone="primary">شروع کمپ جدید</Badge>
            </div>
            <img
              src="./illustrations/welcome.png"
              alt=""
              aria-hidden="true"
              className="peep-art animate-float-gentle mx-auto h-44 w-auto object-contain"
            />
            <h2 className="text-center text-[26px] font-bold leading-10 text-text-primary">
              هر بار، فقط یک قدم.
            </h2>
            <p className="text-[14px] leading-7 text-text-secondary">
              لایف کمپ کمکت می‌کند کارهای ذهنت را به مأموریت‌های کوچک و قابل
              انجام تبدیل کنی و هر وقت برنامه به‌هم خورد، بدون فشار برگردی.
            </p>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-text-secondary">
                دوست داری چه اسمی صدات کنیم؟
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-black/10 bg-white/85 px-4 text-[16px] text-text-primary focus:border-black focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-text-secondary">
                اسم کمپ ۷ روزه‌ات چی باشه؟
              </label>
              <input
                type="text"
                value={campTitle}
                onChange={(e) => setCampTitle(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-black/10 bg-white/85 px-4 text-[16px] text-text-primary focus:border-black focus:outline-none"
              />
            </div>
          </Card>
        )}

        {/* Step 2: Challenges (ONB-03) */}
        {step === 2 && (
          <div className="space-y-3">
            <h2 className="text-[22px] font-bold leading-9 text-text-primary">
              انجام دادن کارها کجا برات سخت می‌شه؟
            </h2>
            <p className="text-[13px] text-text-secondary">
              می‌تونی چند گزینه را انتخاب کنی.
            </p>
            <div className="space-y-2">
              {CHALLENGES.map((item) => {
                const selected = challenges.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(challenges, setChallenges, item)}
                    className={`flex min-h-[52px] w-full items-center justify-between rounded-2xl px-4 text-[15px] font-medium transition-all cursor-pointer ${
                      selected
                        ? 'glass-dark-pill'
                        : 'glass-card text-text-primary'
                    }`}
                  >
                    <span>{item}</span>
                    {selected && <Check className="h-4.5 w-4.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Life Areas (ONB-04) */}
        {step === 3 && (
          <div className="space-y-3">
            <h2 className="text-[22px] font-bold leading-9 text-text-primary">
              کدوم بخش‌های زندگی‌ات به نظم بیشتری نیاز دارن؟
            </h2>
            <div className="flex flex-wrap gap-2 pt-1">
              {LIFE_AREAS.map((area) => {
                const selected = lifeAreas.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => toggleItem(lifeAreas, setLifeAreas, area)}
                    className={`min-h-[46px] rounded-full px-4 text-[14px] font-medium transition-all cursor-pointer ${
                      selected
                        ? 'glass-dark-pill'
                        : 'glass-card text-text-primary'
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 4: Availability, Intensity & Focus (ONB-05 / 06 / 07) */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-[22px] font-bold leading-9 text-text-primary">
              چقدر ساختار و برنامه‌ریزی برات مناسبه؟
            </h2>
            <div className="space-y-2.5">
              {INTENSITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setIntensity(opt.id)}
                  className={`flex w-full items-center justify-between rounded-[22px] p-4 text-start transition-all cursor-pointer ${
                    intensity === opt.id
                      ? 'glass-dark-pill'
                      : 'glass-card text-text-primary'
                  }`}
                >
                  <div>
                    <p className="text-[15px] font-bold">{opt.title}</p>
                    <p
                      className={`mt-0.5 text-[12px] ${
                        intensity === opt.id
                          ? 'text-white/75'
                          : 'text-text-secondary'
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </div>
                  {intensity === opt.id && <Check className="h-4.5 w-4.5" />}
                </button>
              ))}
            </div>

            <Card tone="soft" className="space-y-3 p-4">
              <p className="text-[13px] font-semibold text-text-primary">
                معمولاً چقدر می‌تونی روی یک کار تمرکز کنی؟
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[10, 15, 25].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setFocusMinutes(mins)}
                    className={`min-h-[44px] rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                      focusMinutes === mins
                        ? 'glass-dark-pill'
                        : 'bg-white/75 text-text-primary border border-black/10'
                    }`}
                  >
                    {formatMinutes(mins)}
                  </button>
                ))}
              </div>
            </Card>

            <Card tone="soft" className="space-y-2.5 p-4">
              <p className="text-[13px] font-semibold text-text-primary">
                بهترین زمان شروع روزت؟
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['morning', 'صبح‌ها'],
                    ['afternoon', 'بعدازظهر'],
                    ['evening', 'عصر و شب'],
                    ['flexible', 'شناور'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAvailability(id)}
                    className={`min-h-[42px] rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                      availability === id
                        ? 'glass-dark-pill'
                        : 'bg-white/75 text-text-primary border border-black/10'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Step 5: Brain dump (ONB-08 / ONB-10) */}
        {step === 5 && (
          <Card tone="elevated" className="space-y-3.5">
            <h2 className="text-[22px] font-bold leading-9 text-text-primary">
              هرچی توی ذهنته، اینجا بنویس.
            </h2>
            <p className="text-[13px] leading-6 text-text-secondary">
              لازم نیست مرتب بنویسی؛ فقط با خط جدید یا کاما جداشون کن.
            </p>
            <textarea
              rows={5}
              value={brainDump}
              onChange={(e) => setBrainDump(e.target.value)}
              placeholder="مرتب کردن میز، پیاده‌روی کوتاه، پاسخ به ایمیل‌ها..."
              className="w-full rounded-2xl border border-black/10 bg-white/85 p-3.5 text-[16px] leading-6 text-text-primary focus:border-black focus:outline-none"
            />
          </Card>
        )}

        {/* Step 6: Editable Camp Preview + Optional Notifications (ONB-11 / ONB-12) */}
        {step === 6 && (
          <div className="space-y-3.5">
            <Card tone="elevated" className="space-y-2 p-4">
              <Badge tone="primary">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                کمپ تو آماده‌ست
              </Badge>
              <h2 className="text-[22px] font-bold text-text-primary">
                «{campTitle || 'نظم دوباره'}»
              </h2>
              <p className="text-[13px] text-text-secondary">
                ۷ روز · تمرکز {formatMinutes(focusMinutes)} ·{' '}
                {toPersianDigits(drafts.filter((d) => d.selected).length)}{' '}
                مأموریت برای روز اول
              </p>
            </Card>

            <div className="space-y-2">
              {drafts.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() =>
                    setDrafts((prev) =>
                      prev.map((x) =>
                        x.id === d.id ? { ...x, selected: !x.selected } : x,
                      ),
                    )
                  }
                  className={`glass-card flex w-full items-center gap-3 rounded-2xl p-3.5 text-start transition-opacity cursor-pointer ${
                    d.selected ? 'opacity-100' : 'opacity-45'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      d.selected
                        ? 'border-black bg-[#0b0b0c] text-white'
                        : 'border-black/25 bg-white'
                    }`}
                  >
                    {d.selected && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-text-primary">
                      {d.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-[12px] text-text-secondary">
                      <Clock className="h-3 w-3" />
                      <bdi dir="ltr">{formatTime24(d.scheduledTime)}</bdi>
                      <span>·</span>
                      <span>{formatMinutes(d.estimatedMinutes)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setNotificationsEnabled((v) => !v)}
              className="glass-card flex min-h-[54px] w-full items-center justify-between rounded-2xl px-4 text-start cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 text-[13px] font-medium text-text-primary">
                <Bell className="h-4 w-4" aria-hidden="true" />
                برای شروع کارها بهت یادآوری کنیم؟
              </span>
              <Badge tone={notificationsEnabled ? 'primary' : 'neutral'}>
                {notificationsEnabled ? 'فعال' : 'فعلاً نه'}
              </Badge>
            </button>
          </div>
        )}

        {/* Footer CTA */}
        <div className="mt-auto pt-4">
          {step < 5 && (
            <Button fullWidth onClick={() => setStep((s) => s + 1)}>
              {step === 1 ? 'شروع کنیم' : 'ادامه'}
            </Button>
          )}
          {step === 5 && (
            <Button
              fullWidth
              loading={generating}
              icon={<Sparkles className="h-4 w-4" />}
              onClick={() => void handleGeneratePreview()}
            >
              {generating ? 'داریم کارهات رو مرتب می‌کنیم' : 'برام مرتبش کن'}
            </Button>
          )}
          {step === 6 && (
            <Button fullWidth onClick={() => void handleFinish()}>
              شروع کمپ
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
