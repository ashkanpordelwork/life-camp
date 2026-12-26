import type {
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

export const localAIService: AIService = {
  async makeEasier(mission: Mission): Promise<MakeEasierProposal> {
    // Small simulated pause so loading/feedback states feel natural
    await new Promise((r) => setTimeout(r, 260));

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
    await new Promise((r) => setTimeout(r, 220));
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
    await new Promise((r) => setTimeout(r, 220));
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
};
