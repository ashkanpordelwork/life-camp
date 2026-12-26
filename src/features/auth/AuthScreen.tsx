import { useState } from 'react';
import { LogOut, RotateCcw, ShieldCheck, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { Header } from '@/components/ui/Header';
import { toPersianDigits } from '@/lib/locale';
import { localAuthService } from '@/services/localAdapter';
import { useAppStore } from '@/store/useAppStore';

export function AuthScreen() {
  const user = useAppStore((s) => s.user);
  const goBackToToday = useAppStore((s) => s.goBackToToday);
  const verifyPhoneOtp = useAppStore((s) => s.verifyPhoneOtp);
  const signOut = useAppStore((s) => s.signOut);
  const resetDemo = useAppStore((s) => s.resetDemo);

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleRequestOtp = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await localAuthService.requestPhoneOtp(phoneInput);
      setMaskedPhone(res.maskedPhone);
      setStep('otp');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'خطا در ارسال کد.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setBusy(true);
    try {
      await verifyPhoneOtp(phoneInput, otpInput);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'کد تأیید نامعتبر است.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <Header title="حساب کاربری" onBack={goBackToToday} />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto app-scroll px-5 pb-8 pt-2">
        {user && (
          <Card tone="soft" className="flex items-center justify-between p-4">
            <div className="text-start">
              <p className="text-[16px] font-bold text-text-primary">
                {user.displayName}
              </p>
              <p className="mt-0.5 text-[12px] text-text-secondary">
                {user.authMode === 'phone' && user.phone ? (
                  <bdi dir="ltr">{toPersianDigits(user.phone)}</bdi>
                ) : (
                  'حالت مهمان محلی (ذخیره روی دستگاه)'
                )}
              </p>
            </div>
            <Badge tone={user.authMode === 'phone' ? 'primary' : 'neutral'}>
              {user.authMode === 'phone' ? 'تأیید شده' : 'مهمان'}
            </Badge>
          </Card>
        )}

        <Card tone="elevated" className="space-y-4">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-text-primary">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            <span>
              {step === 'phone'
                ? 'ورود با شماره موبایل'
                : 'وارد کردن کد تأیید'}
            </span>
          </div>

          {step === 'phone' ? (
            <>
              <div>
                <label className="mb-1.5 block text-[13px] text-text-secondary">
                  شماره موبایل (فارسی یا انگلیسی)
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  placeholder="09123456789"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="bidi-ltr min-h-[48px] w-full rounded-2xl border border-black/10 bg-white/80 px-4 text-center text-[16px] tracking-wide text-text-primary focus:border-black focus:outline-none"
                />
              </div>
              {error && (
                <p
                  className="rounded-xl bg-black/[0.06] px-3 py-2 text-[13px] font-medium text-text-primary"
                  role="alert"
                >
                  {error}
                </p>
              )}
              <Button
                fullWidth
                loading={busy}
                onClick={() => void handleRequestOtp()}
              >
                دریافت کد تأیید
              </Button>
            </>
          ) : (
            <>
              <p className="text-[13px] leading-6 text-text-secondary">
                کد ارسال‌شده به{' '}
                <bdi dir="ltr" className="font-semibold text-text-primary">
                  {maskedPhone}
                </bdi>{' '}
                را وارد کن. (برای تست محلی: ۱۲۳۴۵)
              </p>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                maxLength={6}
                placeholder="12345"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                className="bidi-ltr min-h-[52px] w-full rounded-2xl border border-black/10 bg-white/80 px-4 text-center text-[22px] font-bold tracking-[0.35em] text-text-primary focus:border-black focus:outline-none"
              />
              {error && (
                <p
                  className="rounded-xl bg-black/[0.06] px-3 py-2 text-[13px] font-medium text-text-primary"
                  role="alert"
                >
                  {error}
                </p>
              )}
              <Button
                fullWidth
                loading={busy}
                onClick={() => void handleVerifyOtp()}
              >
                تأیید و ورود
              </Button>
              <Button
                variant="ghost"
                fullWidth
                onClick={() => {
                  setStep('phone');
                  setError(null);
                }}
              >
                ویرایش شماره
              </Button>
            </>
          )}

          <p className="flex items-start gap-2 rounded-2xl bg-black/[0.035] p-3 text-[12px] leading-5 text-text-secondary">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-text-primary"
              aria-hidden="true"
            />
            این جریان از طریق قرارداد AuthService پیاده شده تا هنگام اتصال به
            بک‌اند واقعی (مثل Firebase Auth یا سرویس پیامک)، بدون تغییر UI کار
            کند.
          </p>
        </Card>

        <div className="mt-auto space-y-2 pt-2">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => useAppStore.getState().openIntro()}
          >
            دیدن دوباره معرفی اپ
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => useAppStore.getState().openOnboarding()}
          >
            راه‌اندازی کمپ ۷ روزه جدید
          </Button>
          <Button
            variant="tertiary"
            fullWidth
            icon={<RotateCcw className="h-4 w-4" />}
            onClick={() => void resetDemo()}
          >
            بازنشانی داده‌های نمونه
          </Button>
          {user?.authMode === 'phone' && (
            <Button
              variant="ghost"
              fullWidth
              icon={<LogOut className="h-4 w-4" />}
              onClick={() => void signOut()}
            >
              خروج از حساب
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
