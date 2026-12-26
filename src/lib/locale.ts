const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** Converts Latin/Arabic digits in a string or number to Persian digits. */
export function toPersianDigits(input: string | number): string {
  return String(input)
    .replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)])
    .replace(/[٠-٩]/g, (d) => PERSIAN_DIGITS[ARABIC_DIGITS.indexOf(d)]);
}

/** Normalizes Persian/Arabic digits back to ASCII Latin digits for validation/storage. */
export function normalizeDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

/** Formats seconds as Persian MM:SS with zero padding. */
export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const raw = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return toPersianDigits(raw);
}

/** Formats a 24h HH:mm string to Persian digits (render inside <bdi dir="ltr">). */
export function formatTime24(time: string): string {
  return toPersianDigits(time);
}

/** Formats duration in minutes using natural Persian copy. */
export function formatMinutes(minutes: number): string {
  return `${toPersianDigits(minutes)} دقیقه`;
}

/** Formats a Jalali date string for display using Intl Persian calendar. */
export function formatJalaliDate(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
  } catch {
    return toPersianDigits(date.toISOString().slice(0, 10));
  }
}

/** Returns Saturday-first weekday labels for the Persian weekly calendar. */
export const SATURDAY_FIRST_WEEKDAYS = [
  'ش',
  'ی',
  'د',
  'س',
  'چ',
  'پ',
  'ج',
] as const;

/** Normalizes Iranian mobile input into E.164 (+989XXXXXXXXX) or returns null if invalid. */
export function normalizeIranPhone(raw: string): string | null {
  const digits = normalizeDigits(raw).replace(/[\s\-()]/g, '');
  if (/^\+989\d{9}$/.test(digits)) return digits;
  if (/^00989\d{9}$/.test(digits)) return `+${digits.slice(2)}`;
  if (/^09\d{9}$/.test(digits)) return `+98${digits.slice(1)}`;
  if (/^9\d{9}$/.test(digits)) return `+98${digits}`;
  return null;
}

/** Masks an E.164 phone number for UI confirmation messages. */
export function maskPhone(e164: string): string {
  if (e164.length < 8) return toPersianDigits(e164);
  return toPersianDigits(`${e164.slice(0, 6)}•••${e164.slice(-4)}`);
}
