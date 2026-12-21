# RTL & Persian Localization — Binding Design Requirements

**P0, overrides all conflicting examples.** Target **native mobile iOS + Android**, primary locale **fa-IR**, fully **RTL**. Do not merely mirror an English prototype.

## Writing system
All user-visible labels, errors, prompts, empty states, onboarding, notifications, sample data and AI messages must be natural Persian. Correct «ی» and «ک», half-spaces, punctuation and consistent terminology. English identifiers are allowed only in documentation and internal tokens.

## Direction
- Logical leading edge is **right**, trailing is **left**; align body copy right unless center alignment is semantically appropriate (timer).
- Bottom tab **physical right→left:** «امروز» | «برنامه» | «ثبت» | «پیشرفت».
- Back on right, arrow pointing **right**. Forward chevron on left, pointing **left**.
- List leading icons, avatar, checkbox/radio and search icon on right; list detail chevrons on left.
- Stepper, progress fill and horizontal carousels originate right.
- Weekly calendar starts Saturday **rightmost**, Friday **leftmost**. Daily timeline labels originate right.
- Mirror *directional* arrows/reply/indent only; never blindly mirror clock, search, play, pause, timer, camera or checkmark.
- Respect iOS/Android navigation and keyboard behavior without contradictory manual mirroring.

## Persian type
Recommended Vazirmatn (licensed IRANSansX alternative). Comfortable line height, right-aligned labels and inputs, wrapping for long titles, no arbitrary letter spacing; responsive dynamic type and screen reader labels.

## Numbers, time and dates
- Display Persian numerals throughout UI: «۱۵ دقیقه»، «۲ از ۵»، «۷۵٪».
- Jalali / Solar Hijri default; weekdays Saturday→Friday.
- Default 24-hour time, such as «۱۴:۳۰».
- **Use bidi isolation (LTR run) for digital times, emails, URLs, phone numbers, OTP codes and technical identifiers** so digits retain correct sequence; localize the glyphs where appropriate. Input can accept Persian or Latin numbers; normalize for storage.
- Timestamps stored internally in standard machine-readable form; display localized calendar/time zone.
- Show correct Jalali dates across leap years, Nowruz, month boundaries and timezone changes.

## UI copy / glossary
| Internal | UI Persian |
|---|---|
| Camp | کمپ |
| Mission | مأموریت |
| Goal | هدف |
| Session | جلسه تمرکز |
| Today | امروز |
| Plan | برنامه |
| Capture | ثبت |
| Progress | پیشرفت |
| Make it easier | ساده‌ترش کن |
| Reschedule | تغییر زمان |
| Recovery | تنظیم مجدد |
| Deadline | مهلت انجام |
| Hard deadline | مهلت قطعی |
| Soft window | بازه پیشنهادی |
| Brain dump | تخلیه ذهن |
| Overwhelmed mode | حالت سبک |
| Inbox | موارد ثبت‌شده |

## Examples
- Welcome «هر بار، فقط یک قدم.»
- Today's challenge «الان وقت این کاره»
- Mission «یک پروژه برای پورتفولیو انتخاب کن.»
- CTA «شروع مأموریت»
- Difficulty «نمی‌تونم شروع کنم» → «ساده‌ترش کن»
- Partial «بخشی از کار انجام شد»
- Recovery «برنامه رو با شرایطت هماهنگ کنیم.»
- Offline «به اینترنت دسترسی نداری. مأموریت‌های ذخیره‌شده همچنان در دسترسن.»
- Error «فعلاً نتونستیم برنامه جدید رو آماده کنیم.»
- Done «مأموریت انجام شد.»

## Onboarding Persian screen copy
ONB-01: «هر بار، فقط یک قدم.» → «شروع کنیم»
ONB-03: «انجام دادن کارها کجا برات سخت می‌شه؟»
ONB-04: «کدوم بخش‌های زندگی‌ات به نظم بیشتری نیاز دارن؟»
ONB-05: «روز معمولی تو چطوری می‌گذره؟»
ONB-06: «چقدر ساختار و برنامه‌ریزی برات مناسبه؟»
ONB-07: «معمولاً چقدر می‌تونی روی یک کار تمرکز کنی؟»
ONB-08: «هرچی توی ذهنته، اینجا بنویس.» → «برام مرتبش کن»
ONB-10: «داریم کارهات رو مرتب می‌کنیم.» (no fake loading percentage)
ONB-11: «کمپ تو آماده‌ست.» → «شروع کمپ»
ONB-12: «برای شروع کارها، بهت یادآوری کنیم؟» → «فعال کردن یادآوری‌ها» / «فعلاً نه»

## UI sample
User «آرش», camp «نظم دوباره», «روز ۳ از ۷», intensity «متعادل». Tasks:
۰۸:۰۰ — آماده کردن صبحانه — انجام شده
۰۹:۳۰ — پاسخ به دو ایمیل مهم — انجام شده
۱۱:۰۰ — انتخاب یک پروژه برای پورتفولیو — آماده شروع
۱۶:۳۰ — پیاده‌روی کوتاه — برنامه‌ریزی شده
۱۹:۰۰ — مرتب کردن میز کار — برنامه‌ریزی شده

## Iran-specific behavior
Design for unreliable connectivity; cached missions and timer. Suggested phone/SMS login supports +98, Persian/Latin digit input, OTP expiry, resend, delivery and rate-limit errors; this authentication method remains subject to technical/product validation. Notifications hide sensitive content by default. Localize error and permission education; never force notification permission.

## RTL QA checklist
All strings Persian; native RTL layout; right-to-left tabs and timelines; correct arrow direction; correct numeric bidi ordering; Saturday-first Jalali dates; appropriate long-text wrapping; dynamic font sizes; RTL keyboard interactions; consistent Persian wording; offline and error states translated; no English placeholders.

**Accessibility target:** WCAG 2.2 AA.
