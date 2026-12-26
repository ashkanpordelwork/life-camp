import type {
  CaptureDraftItem,
  DeadlineType,
  EnergyLevel,
  FrictionKind,
  MakeEasierProposal,
  Mission,
  ScheduleAdjustmentPreview,
} from '@/types/domain';
import { toPersianDigits } from '@/lib/locale';
import type { AIService } from './contracts';

function suggestNextTime(currentTime: string): string {
  const [h, m] = currentTime.split(':').map(Number);
  const total = (h || 11) * 60 + (m || 0) + 120;
  const clamped = Math.min(20 * 60 + 30, total);
  const nh = Math.floor(clamped / 60);
  const nm = clamped % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

function splitBrainDumpSegments(rawText: string): string[] {
  return rawText
    .split(/[\n،,;؛]+/)
    .map((line) => line.replace(/^[-•*\d۰-۹.)\s]+/, '').trim())
    .filter((line) => line.length >= 2)
    .slice(0, 6);
}

function inferMinutes(text: string): number {
  if (/زنگ|تماس|پیامک|ایمیل|قبض|پرداخت/.test(text)) return 10;
  if (/پیاده|ورزش|مرتب|خرید|مطالعه/.test(text)) return 20;
  if (/پروژه|گزارش|پورتفولیو|نوشتن|برنامه/.test(text)) return 25;
  return 15;
}

function inferEnergy(text: string): EnergyLevel {
  if (/پروژه|گزارش|پورتفولیو|ارائه|طراحی/.test(text)) return 'high';
  if (/زنگ|پیام|قبض|آب|مرتب|پیاده/.test(text)) return 'low';
  return 'medium';
}

function inferDeadline(text: string): DeadlineType {
  return /فوری|امروز|حتماً|مهلت|قطعی|قبض|قرار/.test(text) ? 'hard' : 'soft';
}

export const localAIService: AIService = {
  async makeEasier(mission: Mission): Promise<MakeEasierProposal> {
    await new Promise((r) => setTimeout(r, 240));

    if (mission.title.includes('پورتفولیو')) {
      return {
        parentMissionId: mission.id,
        title: 'فقط لیست ۳ پروژه قبلی را بنویس',
        definitionOfDone: 'اسم سه پروژه روی کاغذ یا نوت گوشی نوشته شده باشد.',
        estimatedMinutes: 5,
        reason:
          'انتخاب نهایی فشار زیادی دارد؛ فعلاً فقط گزینه‌ها را روی صفحه بیاور تا شروع ساده شود.',
      };
    }

    if (mission.title.includes('پیاده‌روی')) {
      return {
        parentMissionId: mission.id,
        title: 'فقط ۵ دقیقه هوای آزاد کنار پنجره یا حیاط',
        definitionOfDone: '۵ دقیقه نفس عمیق و حرکت سبک دور از میز.',
        estimatedMinutes: 5,
        reason: 'اگر بیرون رفتن الان سخت است، یک وقفه کوتاه هم همان اثر را شروع می‌کند.',
      };
    }

    if (mission.title.includes('میز')) {
      return {
        parentMissionId: mission.id,
        title: 'فقط لیوان‌ها و کاغذهای اضافه روی میز را بردار',
        definitionOfDone: 'یک گوشه میز خالی شده باشد.',
        estimatedMinutes: 5,
        reason: 'لازم نیست کل میز کامل مرتب شود؛ همین قدم کوچک کافی است.',
      };
    }

    return {
      parentMissionId: mission.id,
      title: `شروع ۵ دقیقه‌ای: ${mission.title}`,
      definitionOfDone: 'فقط بخش اول این کار را باز کنی و ۵ دقیقه روی آن بمانی.',
      estimatedMinutes: 5,
      reason: 'وقتی زمان شروع را کوتاه می‌کنیم، مقاومت ذهنی کمتر می‌شود.',
    };
  },

  async proposeReschedule(
    mission: Mission,
  ): Promise<ScheduleAdjustmentPreview> {
    await new Promise((r) => setTimeout(r, 200));
    const afterTime = suggestNextTime(mission.scheduledTime);
    return {
      kind: 'reschedule',
      title: 'پیش‌نمایش تغییر زمان',
      summary: `«${mission.title}» بدون فشار اضافی به ساعت ${toPersianDigits(afterTime)} منتقل می‌شود تا بقیه روز به‌هم نریزد.`,
      changes: [
        {
          missionId: mission.id,
          title: mission.title,
          beforeTime: mission.scheduledTime,
          afterTime,
          beforeStatus: mission.status,
          afterStatus: 'planned',
          note: 'انتقال به بازه آرام‌تر امروز',
        },
      ],
    };
  },

  async proposeLowEnergyPlan(
    dayMissions: Mission[],
  ): Promise<ScheduleAdjustmentPreview> {
    await new Promise((r) => setTimeout(r, 200));
    const open = dayMissions.filter(
      (m) => m.status === 'planned' || m.status === 'ready' || m.status === 'missed',
    );
    const keep = open[0];
    const defer = open.slice(1);

    return {
      kind: 'low_energy',
      title: 'پیشنهاد برنامه سبک امروز',
      summary: keep
        ? `برای اینکه امروز سبک بماند، فقط «${keep.title}» در تمرکز می‌ماند و ${toPersianDigits(defer.length)} مورد دیگر موقتاً کنار گذاشته می‌شوند.`
        : 'امروز مأموریت بازِ دیگری برای سبک‌کردن وجود ندارد.',
      changes: defer.map((m) => ({
        missionId: m.id,
        title: m.title,
        beforeTime: m.scheduledTime,
        afterTime: m.scheduledTime,
        beforeStatus: m.status,
        afterStatus: 'skipped',
        note: 'انتقال به بعد تا فشار امروز کم شود',
      })),
    };
  },

  async parseBrainDump(
    rawText: string,
    scheduledDate: string,
  ): Promise<CaptureDraftItem[]> {
    await new Promise((r) => setTimeout(r, 320));
    const segments = splitBrainDumpSegments(rawText);
    const timeSlots = ['11:30', '13:00', '15:00', '16:30', '18:00', '19:30'];

    return segments.map((title, idx) => ({
      id: `draft-${Date.now()}-${idx}`,
      title,
      estimatedMinutes: inferMinutes(title),
      scheduledTime: timeSlots[idx % timeSlots.length],
      scheduledDate,
      deadlineType: inferDeadline(title),
      energyLevel: inferEnergy(title),
      definitionOfDone: `انجام بخش اصلی «${title}» و بستن آن برای امروز.`,
      selected: true,
    }));
  },

  async unblockMission(
    mission: Mission,
    friction: FrictionKind,
  ): Promise<MakeEasierProposal> {
    await new Promise((r) => setTimeout(r, 180));

    if (friction === 'too_big') {
      return {
        parentMissionId: mission.id,
        title: `فقط ۲ دقیقه از «${mission.title}»`,
        definitionOfDone:
          'قول می‌دیم بیشتر از ۲ دقیقه نشه؛ فقط درش رو باز کن و همون تیکه اولش رو لمس کن.',
        estimatedMinutes: 2,
        reason: 'مغز از کوه‌های بزرگ فرار می‌کنه، ولی با ۲ دقیقه هیچ‌وقت دعواش نمی‌شه.',
      };
    }

    if (friction === 'unclear') {
      return {
        parentMissionId: mission.id,
        title: `حرکت فیزیکی اول برای «${mission.title}»`,
        definitionOfDone:
          'فقط صفحه یا وسیله مرتبط را جلوی دستت باز کن و ۳ کلمه درباره قدم بعدی بنویس.',
        estimatedMinutes: 3,
        reason: 'وقتی کار مبهمه، انرژی توی حدس‌زدن هدر می‌ره. فقط یه حرکت فیزیکی ساده کافیه!',
      };
    }

    if (friction === 'low_energy') {
      return {
        parentMissionId: mission.id,
        title: 'یک لیوان آب + ۳ دقیقه نفس و کشش',
        definitionOfDone:
          'یکم از صفحه دور شو، شونه‌هات رو رها کن و بعد فقط اگر دوست داشتی برگرد.',
        estimatedMinutes: 3,
        reason: 'باتری خالی با زور زدن پر نمی‌شه. اول یه شارژ ریز بزن، هیچ عجله‌ای نیست.',
      };
    }

    // distracted
    return {
      parentMissionId: mission.id,
      title: `قرارداد ۲ دقیقه‌ای با حواس‌پرتی`,
      definitionOfDone:
        'فکر مزاحم رو پارک کن، فقط ۲ دقیقه اینجا بمون؛ بعدش اگه هنوز مهم بود سراغش برو.',
      estimatedMinutes: 2,
      reason: 'فکرهای وسط کار معمولاً مهم‌تر نیستن، فقط پرسرصداترینن! فعلاً پارک‌شون کن.',
    };
  },
};
