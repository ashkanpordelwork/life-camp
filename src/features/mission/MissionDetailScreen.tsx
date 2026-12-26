import { useState } from 'react';
import {
  CheckSquare,
  Clock,
  Edit3,
  RefreshCw,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { Header } from '@/components/ui/Header';
import { formatMinutes, formatTime24 } from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';

export function MissionDetailScreen({ missionId }: { missionId: string }) {
  const mission = useAppStore((s) =>
    s.missions.find((m) => m.id === missionId),
  );
  const goBackToToday = useAppStore((s) => s.goBackToToday);
  const startMissionFlow = useAppStore((s) => s.startMissionFlow);
  const updateMission = useAppStore((s) => s.updateMission);
  const skipMission = useAppStore((s) => s.skipMission);
  const requestMakeEasier = useAppStore((s) => s.requestMakeEasier);
  const requestReschedule = useAppStore((s) => s.requestReschedule);
  const aiLoading = useAppStore((s) => s.aiLoading);

  const [editOpen, setEditOpen] = useState(false);
  const [skipOpen, setSkipOpen] = useState(false);

  const [draftTitle, setDraftTitle] = useState(mission?.title ?? '');
  const [draftMinutes, setDraftMinutes] = useState(
    mission?.estimatedMinutes ?? 25,
  );
  const [draftTime, setDraftTime] = useState(mission?.scheduledTime ?? '11:00');
  const [draftDeadline, setDraftDeadline] = useState<'hard' | 'soft'>(
    mission?.deadlineType ?? 'soft',
  );

  if (!mission) {
    return (
      <div className="flex flex-1 flex-col">
        <Header title="جزئیات مأموریت" onBack={goBackToToday} />
        <div className="p-6 text-center text-[14px] text-text-secondary">
          این مأموریت پیدا نشد.
        </div>
      </div>
    );
  }

  const openEdit = () => {
    setDraftTitle(mission.title);
    setDraftMinutes(mission.estimatedMinutes);
    setDraftTime(mission.scheduledTime);
    setDraftDeadline(mission.deadlineType);
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!draftTitle.trim()) return;
    await updateMission({
      ...mission,
      title: draftTitle.trim(),
      estimatedMinutes: Math.max(5, Math.min(180, draftMinutes)),
      scheduledTime: draftTime,
      deadlineType: draftDeadline,
    });
    setEditOpen(false);
  };

  return (
    <div className="flex flex-1 flex-col">
      <Header
        title="جزئیات مأموریت"
        onBack={goBackToToday}
        trailing={
          <button
            type="button"
            onClick={openEdit}
            aria-label="ویرایش مأموریت"
            className="glass-card flex h-10 w-10 items-center justify-center rounded-full text-text-primary hover:bg-white/95 active:scale-95 transition-all cursor-pointer"
          >
            <Edit3 className="h-4.5 w-4.5" />
          </button>
        }
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto app-scroll px-5 pb-8 pt-2">
        <Card tone="elevated" className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              tone={mission.deadlineType === 'hard' ? 'warning' : 'neutral'}
            >
              {mission.deadlineType === 'hard' ? 'مهلت قطعی' : 'بازه پیشنهادی'}
            </Badge>
            <Badge tone="primary">
              {formatMinutes(mission.estimatedMinutes)}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-2.5 py-1 text-[11px] text-text-secondary">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <bdi dir="ltr">{formatTime24(mission.scheduledTime)}</bdi>
            </span>
          </div>

          <h2 className="text-[22px] font-bold leading-9 text-text-primary">
            {mission.title}
          </h2>

          {mission.description && (
            <p className="text-[14px] leading-7 text-text-secondary">
              {mission.description}
            </p>
          )}
        </Card>

        <Card tone="soft" className="space-y-2 p-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-text-primary">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
            <span>چه وقتی این کار تمام‌شده حساب می‌شود؟</span>
          </div>
          <p className="text-[14px] leading-6 text-text-secondary">
            {mission.definitionOfDone}
          </p>
        </Card>

        <div className="mt-auto space-y-2.5 pt-4">
          <Button
            fullWidth
            onClick={() => void startMissionFlow(mission.id)}
          >
            شروع مأموریت
          </Button>

          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              fullWidth
              loading={aiLoading}
              icon={<Sparkles className="h-4 w-4" />}
              className="text-[14px]"
              onClick={() => void requestMakeEasier(mission)}
            >
              ساده‌ترش کن
            </Button>
            <Button
              variant="tertiary"
              fullWidth
              loading={aiLoading}
              icon={<RefreshCw className="h-4 w-4" />}
              className="text-[14px]"
              onClick={() => void requestReschedule(mission)}
            >
              تغییر زمان
            </Button>
          </div>

          <Button
            variant="ghost"
            fullWidth
            icon={<SkipForward className="h-4 w-4" />}
            className="text-[13px]"
            onClick={() => setSkipOpen(true)}
          >
            فعلاً ردش کن
          </Button>
        </div>
      </div>

      {/* MSN-02: Edit Mission Sheet */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="ویرایش مأموریت"
      >
        <div className="space-y-5">
          <div>
            <label
              htmlFor="edit-mission-title"
              className="mb-2 block text-[13px] font-semibold text-text-secondary"
            >
              عنوان مأموریت
            </label>
            <input
              id="edit-mission-title"
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              className="h-[50px] w-full rounded-2xl border border-black/10 bg-white px-4 text-[16px] text-text-primary shadow-[0_1px_2px_rgba(0,0,0,0.03)] focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-2 block text-[13px] font-semibold text-text-secondary">
              مدت‌زمان
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[10, 15, 20, 25, 30, 45].map((mins) => {
                const active = draftMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDraftMinutes(mins)}
                    className={`min-h-[42px] rounded-2xl text-[13px] font-semibold transition-all cursor-pointer ${
                      active
                        ? 'glass-dark-pill'
                        : 'border border-black/[0.08] bg-white/85 text-text-primary hover:bg-white'
                    }`}
                  >
                    {formatMinutes(mins)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-mission-time"
              className="mb-2 block text-[13px] font-semibold text-text-secondary"
            >
              ساعت پیشنهادی
            </label>
            <div className="flex h-[50px] w-full items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] focus-within:border-black">
              <Clock
                className="h-4.5 w-4.5 shrink-0 text-text-secondary"
                aria-hidden="true"
              />
              <input
                id="edit-mission-time"
                type="time"
                value={draftTime}
                onChange={(e) => setDraftTime(e.target.value)}
                dir="ltr"
                className="h-full min-w-0 flex-1 bg-transparent text-end text-[16px] font-semibold text-text-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-[13px] font-semibold text-text-secondary">
              نوع زمان‌بندی
            </span>
            <div className="grid grid-cols-2 rounded-full border border-black/[0.06] bg-black/[0.05] p-1">
              {(['soft', 'hard'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setDraftDeadline(type)}
                  className={`min-h-[42px] rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                    draftDeadline === type
                      ? 'glass-dark-pill'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {type === 'soft' ? 'بازه پیشنهادی' : 'مهلت قطعی'}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1">
            <Button fullWidth onClick={() => void handleSaveEdit()}>
              ذخیره تغییرات
            </Button>
          </div>
        </div>
      </BottomSheet>

      {/* RCV-04: Skip confirmation sheet */}
      <BottomSheet
        open={skipOpen}
        onClose={() => setSkipOpen(false)}
        title="این مأموریت برای امروز رد شود؟"
        subtitle="هیچ اشکالی ندارد. اگر امروز وقت یا انرژی‌اش را نداری، می‌تونی کنارش بگذاری."
      >
        <div className="space-y-2.5">
          <Button
            variant="destructive"
            fullWidth
            onClick={() => {
              setSkipOpen(false);
              void skipMission(mission.id);
            }}
          >
            بله، فعلاً ردش کن
          </Button>
          <Button
            variant="tertiary"
            fullWidth
            onClick={() => setSkipOpen(false)}
          >
            نه، نگهش دار
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
