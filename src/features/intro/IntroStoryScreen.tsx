import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';

interface IntroSlide {
  badge: string;
  title: string;
  body: string;
  image: string;
  cta: string;
}

const SLIDES: IntroSlide[] = [
  {
    badge: 'قول می‌دیم چک‌لیست جدید نباشیم',
    title: 'سلام! می‌دونیم مغزت دقیقاً چطوری کار می‌کنه.',
    body: '۵۰ تا تب باز، یه لیست بلند از کارهایی که «یه روز» انجام می‌دی، و مغزی که درست لحظه شروع، هوس مرتب کردن کشو می‌کنه. کاملاً آشناست، نه؟',
    image: './illustrations/welcome.png',
    cta: 'آره، دقیقاً همینه',
  },
  {
    badge: 'قانون شماره ۱: فقط یکی',
    title: 'اینجا خبری از کوهِ کارها نیست.',
    body: 'قرار نیست صبح با ۱۲ تا تسک قرمز بترسونیمت. فقط یک قدم جلوی چشمت می‌ذاریم — با یه دکمه شیطنت‌آمیز به اسم «فقط ۲ دقیقه» که مقاومت شروع رو آب می‌کنه.',
    image: './illustrations/today.png',
    cta: 'باحاله، بعدی',
  },
  {
    badge: 'پارکینگِ فکرهای یه‌هویی',
    title: 'وسط کار یادت افتاد قبض رو ندادی؟',
    body: 'نیازی نیست همه‌چیز رو ول کنی! دکمه «پارک فکر» وسط تایمر، اون فکر پرسرصدا رو بی‌سرصدا پارک می‌کنه تا تو سر جات بمونی.',
    image: './illustrations/capture.png',
    cta: 'چه خوبه، یکی دیگه',
  },
  {
    badge: 'صفر درصد عذاب وجدان',
    title: 'برنامه به‌هم خورد؟ فدای سرت!',
    body: 'اینجا اگه چند روز نبودی یا کارها موند، اپ برات اخم نمی‌کنه و استریک نمی‌سوزونه. فقط می‌پرسه: «الان چقدر انرژی داری؟» و دوباره آروم شروع می‌کنیم.',
    image: './illustrations/done.png',
    cta: 'بزن بریم شروع کنیم',
  },
];

export function IntroStoryScreen() {
  const [index, setIndex] = useState(0);
  const finishIntro = useAppStore((s) => s.finishIntro);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const handleNext = () => {
    if (isLast) {
      void finishIntro();
    } else {
      setIndex((i) => i + 1);
    }
  };

  const handleBack = () => {
    setIndex((i) => Math.max(0, i - 1));
  };

  return (
    <div className="flex flex-1 flex-col justify-between px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
      {/* Top bar: Skip + back button */}
      <div className="flex min-h-[44px] items-center justify-between">
        {index > 0 ? (
          <button
            type="button"
            onClick={handleBack}
            aria-label="صفحه قبلی"
            className="glass-card flex h-10 w-10 items-center justify-center rounded-full text-text-primary hover:bg-white/95 active:scale-95 transition-all cursor-pointer"
          >
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        ) : (
          <span className="text-[13px] font-bold tracking-tight text-text-primary">
            لایف کمپ
          </span>
        )}

        <button
          type="button"
          onClick={() => void finishIntro()}
          className="rounded-full px-3 py-1.5 text-[13px] font-medium text-text-secondary hover:bg-black/[0.04] hover:text-text-primary transition-colors cursor-pointer"
        >
          رد کردن
        </button>
      </div>

      {/* Main animated slide */}
      <div
        key={index}
        className="animate-spatial-enter my-auto flex flex-col items-center gap-5 py-4 text-center"
      >
        <div className="relative flex h-56 w-full items-center justify-center">
          <div
            aria-hidden="true"
            className="glass-card-soft absolute h-48 w-48 rounded-full"
          />
          <img
            src={slide.image}
            alt=""
            aria-hidden="true"
            className="peep-art animate-float-gentle relative z-10 h-52 w-auto object-contain"
          />
        </div>

        <Card tone="elevated" className="w-full space-y-3 p-6 text-center">
          <div className="flex justify-center">
            <Badge tone="primary">{slide.badge}</Badge>
          </div>
          <h1 className="text-[22px] font-bold leading-8 text-text-primary">
            {slide.title}
          </h1>
          <p className="text-[14px] leading-7 text-text-secondary">
            {slide.body}
          </p>
        </Card>
      </div>

      {/* Bottom progress dots + CTA */}
      <div className="space-y-4">
        <div
          className="flex items-center justify-center gap-1.5"
          aria-label="پیشرفت معرفی"
        >
          {SLIDES.map((_, idx) => {
            const active = idx === index;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`اسلاید ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  active ? 'w-7 bg-[#0b0b0c]' : 'w-2 bg-black/15 hover:bg-black/30'
                }`}
              />
            );
          })}
        </div>

        <Button
          fullWidth
          icon={!isLast ? <ArrowLeft className="h-4.5 w-4.5" /> : undefined}
          onClick={handleNext}
        >
          {slide.cta}
        </Button>
      </div>
    </div>
  );
}
