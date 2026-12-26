import { useState } from 'react';
import { CheckCircle2, Clock, Plus } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import {
  SATURDAY_FIRST_WEEKDAYS,
  formatMinutes,
  formatTime24,
  toPersianDigits,
} from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';
import type { DeadlineType } from '@/types/domain';

type FilterMode = 'all' | 'open' | 'done';

export function PlanTabScreen() {
  const missions = useAppStore((s) => s.missions);
  const camp = useAppStore((s) => s.camp);
  const openMission = useAppStore((s) => s.openMission);
  const createMission = useAppStore((s) => s.createMission);

  const defaultDay = camp ? (camp.currentDay - 1) % 7 : 2;
  const [selectedDay, setSelectedDay] = useState(defaultDay);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [addOpen, setAddOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('14:00');
  const [newMinutes, setNewMinutes] = useState(20);
  const [newDeadline, setNewDeadline] = useState<DeadlineType>('soft');

  const isTodaySelected = selectedDay === defaultDay;

  const filteredMissions = missions.filter((m) => {
    if (filter === 'done') return m.status === 'completed';
    if (filter === 'open') {
      return m.status !== 'completed' && m.status !== 'skipped';
    }
    return true;
  });

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    await createMission({
      title: newTitle.trim(),
      scheduledTime: newTime,
      estimatedMinutes: newMinutes,
      deadlineType: newDeadline,
    });
    setNewTitle('');
    setAddOpen(false);
  };

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pb-28 pt-4">
      <div className="flex items-start justify-between gap-3">
        <div className="text-start">
          <h1 className="text-[24px] font-bold text-text-primary">برنامه</h1>
          <p className="mt-0.5 text-[13px] text-text-secondary">
            نمای هفتگی (شنبه آغاز هفته) و تایم‌لاین روز
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          aria-label="افزودن مأموریت جدید"
          className="glass-dark-pill flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {/* Saturday-first interactive Spatial weekly strip */}
      <Card tone="elevated" className="p-2.5">
        <div className="grid grid-cols-7 gap-1 text-center">
          {SATURDAY_FIRST_WEEKDAYS.map((day, idx) => {
            const isSelected = idx === selectedDay;
            const isPast = idx < defaultDay;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(idx)}
                className={`flex flex-col items-center gap-1 rounded-[18px] py-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'glass-dark-pill'
                    : isPast
                      ? 'bg-black/[0.06] text-text-primary'
                      : 'text-text-secondary hover:bg-black/[0.04]'
                }`}
              >
                <span className="text-[11px] font-medium">{day}</span>
                <span className="text-[14px] font-bold">
                  {toPersianDigits(idx + 1)}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Filter pills */}
      <div className="flex items-center gap-2">
        {(
          [
            ['all', 'همه'],
            ['open', 'باز'],
            ['done', 'انجام شده'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`min-h-[36px] rounded-full px-3.5 text-[12px] font-semibold transition-all cursor-pointer ${
              filter === id
                ? 'glass-dark-pill'
                : 'glass-card text-text-secondary hover:text-text-primary'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Daily timeline */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[13px] font-semibold text-text-secondary">
            {isTodaySelected
              ? 'تایم‌لاین امروز'
              : `برنامه روز ${toPersianDigits(selectedDay + 1)} کمپ`}
          </h2>
          {isTodaySelected && (
            <span className="text-[12px] text-text-secondary">
              {toPersianDigits(filteredMissions.length)} مورد
            </span>
          )}
        </div>

        {!isTodaySelected ? (
          <Card tone="soft" className="py-8 text-center">
            <p className="text-[15px] font-semibold text-text-primary">
              {selectedDay < defaultDay
                ? 'روزهای قبلی ثبت شده‌اند'
                : 'برای این روز هنوز مأموریتی چیده نشده'}
            </p>
            <p className="mt-1 text-[13px] text-text-secondary">
              برای مدیریت مأموریت‌های امروز به روز{' '}
              {toPersianDigits(defaultDay + 1)} برگرد.
            </p>
            <div className="mt-4">
              <Button
                variant="secondary"
                className="min-h-[40px] px-4 text-[13px]"
                onClick={() => setSelectedDay(defaultDay)}
              >
                بازگشت به امروز
              </Button>
            </div>
          </Card>
        ) : filteredMissions.length === 0 ? (
          <Card tone="soft" className="py-8 text-center text-[13px] text-text-secondary">
            موردی در این فیلتر وجود ندارد.
          </Card>
        ) : (
          <div className="space-y-2.5">
            {filteredMissions.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => openMission(m.id)}
                className="glass-card flex w-full items-center gap-3 rounded-[22px] p-3.5 text-start hover:bg-white/95 active:scale-[0.99] transition-all cursor-pointer"
              >
                <span className="w-12 shrink-0 text-[13px] font-semibold text-text-secondary">
                  <bdi dir="ltr">{formatTime24(m.scheduledTime)}</bdi>
                </span>
                <span className="h-8 w-0.5 rounded-full bg-black/15" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-text-primary">
                    {m.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-text-secondary">
                    <span>{formatMinutes(m.estimatedMinutes)}</span>
                    {m.deadlineType === 'hard' && (
                      <Badge tone="warning" className="px-2 py-0.5 text-[10px]">
                        مهلت قطعی
                      </Badge>
                    )}
                    {m.status === 'skipped' && (
                      <Badge tone="neutral" className="px-2 py-0.5 text-[10px]">
                        رد شده
                      </Badge>
                    )}
                  </div>
                </div>
                {m.status === 'completed' ? (
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-text-primary" />
                ) : (
                  <Clock className="h-4 w-4 shrink-0 text-text-secondary/50" />
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Add mission bottom sheet (iOS 16px+ inputs) */}
      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="افزودن مأموریت جدید"
        subtitle="یک قدم مشخص و کوچک برای امروز اضافه کن."
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-text-secondary">
              عنوان مأموریت
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="مثلاً: مرور نوت‌های جلسه"
              className="min-h-[48px] w-full rounded-2xl border border-black/10 bg-white/85 px-4 text-[16px] text-text-primary focus:border-black focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-text-secondary">
                زمان (دقیقه)
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={newMinutes}
                onChange={(e) => setNewMinutes(Number(e.target.value))}
                className="min-h-[48px] w-full rounded-2xl border border-black/10 bg-white/85 px-4 text-[16px] text-text-primary focus:border-black focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-text-secondary">
                ساعت شروع
              </label>
              <input
                type="time"
                dir="ltr"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-black/10 bg-white/85 px-4 text-[16px] text-text-primary focus:border-black focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['soft', 'hard'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setNewDeadline(type)}
                className={`min-h-[44px] rounded-full border text-[13px] font-semibold transition-all cursor-pointer ${
                  newDeadline === type
                    ? 'glass-dark-pill border-transparent'
                    : 'border-black/10 bg-white/75 text-text-secondary'
                }`}
              >
                {type === 'soft' ? 'بازه پیشنهادی' : 'مهلت قطعی'}
              </button>
            ))}
          </div>

          <Button
            fullWidth
            disabled={!newTitle.trim()}
            onClick={() => void handleAdd()}
          >
            افزودن به برنامه امروز
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
