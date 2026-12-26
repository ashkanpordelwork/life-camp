import { useState } from 'react';
import {
  Check,
  Clock,
  Inbox,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { formatMinutes, formatTime24, toPersianDigits } from '@/lib/locale';
import { useAppStore } from '@/store/useAppStore';

export function CaptureTabScreen() {
  const [rawText, setRawText] = useState('');
  const aiLoading = useAppStore((s) => s.aiLoading);
  const captureDrafts = useAppStore((s) => s.captureDrafts);
  const captures = useAppStore((s) => s.captures);
  const parseBrainDump = useAppStore((s) => s.parseBrainDump);
  const toggleDraftSelected = useAppStore((s) => s.toggleDraftSelected);
  const updateDraftItem = useAppStore((s) => s.updateDraftItem);
  const clearCaptureDrafts = useAppStore((s) => s.clearCaptureDrafts);
  const confirmBrainDumpToSchedule = useAppStore(
    (s) => s.confirmBrainDumpToSchedule,
  );
  const saveBrainDumpToInbox = useAppStore((s) => s.saveBrainDumpToInbox);

  const selectedCount = captureDrafts.filter((d) => d.selected).length;
  const inboxItems = captures.filter((c) => c.status === 'inbox');

  const handleParse = async () => {
    if (!rawText.trim()) return;
    await parseBrainDump(rawText);
  };

  const handleConfirm = async () => {
    await confirmBrainDumpToSchedule(rawText);
    setRawText('');
  };

  const handleSaveInbox = async () => {
    await saveBrainDumpToInbox(rawText);
    setRawText('');
  };

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pb-28 pt-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1 text-start">
          <h1 className="text-[24px] font-bold text-text-primary">ثبت سریع</h1>
          <p className="mt-0.5 text-[13px] leading-6 text-text-secondary">
            هرچی توی ذهنته بنویس تا به قدم‌های قابل انجام تبدیلش کنیم
          </p>
        </div>
        <img
          src="./illustrations/capture.png"
          alt=""
          aria-hidden="true"
          className="peep-art animate-float-gentle h-28 w-auto shrink-0 object-contain"
        />
      </div>

      {/* CAP-01: Brain Dump Input */}
      <Card tone="elevated" className="space-y-3.5 p-4">
        <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-text-primary">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>تخلیه ذهن</span>
        </div>

        <textarea
          rows={4}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="مثلاً: پرداخت قبض برق، زنگ زدن به مامان، مرتب کردن میز کار، انتخاب یک پروژه برای پورتفولیو..."
          className="w-full rounded-2xl border border-black/10 bg-white/85 p-3.5 text-[16px] leading-6 text-text-primary placeholder:text-text-secondary/50 focus:border-black focus:outline-none"
        />

        <div className="flex flex-col gap-2">
          <Button
            fullWidth
            loading={aiLoading}
            disabled={!rawText.trim()}
            icon={<Sparkles className="h-4 w-4" />}
            onClick={() => void handleParse()}
          >
            برام مرتبش کن
          </Button>
          <Button
            variant="secondary"
            fullWidth
            disabled={!rawText.trim() || aiLoading}
            icon={<Inbox className="h-4 w-4" />}
            onClick={() => void handleSaveInbox()}
          >
            ذخیره در صندوق
          </Button>
        </div>

        <p className="text-[12px] leading-5 text-text-secondary">
          موارد با کاما یا خط جدید از هم جدا می‌شوند و هیچ مأموریتی بدون تأیید تو
          به برنامه اضافه نمی‌شود.
        </p>
      </Card>

      {/* CAP-02 / CAP-04: Parsed Editable Preview */}
      {captureDrafts.length > 0 && (
        <section aria-label="پیشنهادهای استخراج‌شده" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[13px] font-semibold text-text-secondary">
              مأموریت‌های پیشنهادی ({toPersianDigits(selectedCount)} از{' '}
              {toPersianDigits(captureDrafts.length)})
            </h2>
            <button
              type="button"
              onClick={clearCaptureDrafts}
              className="inline-flex items-center gap-1 text-[12px] text-text-secondary hover:text-text-primary cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              پاک کردن
            </button>
          </div>

          <div className="space-y-2.5">
            {captureDrafts.map((draft) => (
              <Card
                key={draft.id}
                tone={draft.selected ? 'default' : 'soft'}
                className={`space-y-3 p-3.5 transition-opacity ${
                  draft.selected ? 'opacity-100' : 'opacity-60'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    aria-label={draft.selected ? 'لغو انتخاب' : 'انتخاب'}
                    onClick={() => toggleDraftSelected(draft.id)}
                    className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
                      draft.selected
                        ? 'border-black bg-[#0b0b0c] text-white'
                        : 'border-black/25 bg-white/70'
                    }`}
                  >
                    {draft.selected && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      updateDraftItem(draft.id, { title: e.target.value })
                    }
                    className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white/85 px-3 py-2 text-[16px] font-medium text-text-primary focus:border-black focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 pe-1 ps-8">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] px-2.5 py-1 text-[11px] text-text-secondary">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <bdi dir="ltr">{formatTime24(draft.scheduledTime)}</bdi>
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      updateDraftItem(draft.id, {
                        estimatedMinutes:
                          draft.estimatedMinutes >= 30
                            ? 10
                            : draft.estimatedMinutes + 5,
                      })
                    }
                    className="rounded-full bg-black/[0.05] px-2.5 py-1 text-[11px] font-medium text-text-primary hover:bg-black/[0.09] cursor-pointer"
                  >
                    {formatMinutes(draft.estimatedMinutes)}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateDraftItem(draft.id, {
                        deadlineType:
                          draft.deadlineType === 'hard' ? 'soft' : 'hard',
                      })
                    }
                    className="cursor-pointer"
                  >
                    <Badge
                      tone={
                        draft.deadlineType === 'hard' ? 'warning' : 'neutral'
                      }
                    >
                      {draft.deadlineType === 'hard'
                        ? 'مهلت قطعی'
                        : 'بازه پیشنهادی'}
                    </Badge>
                  </button>
                </div>
              </Card>
            ))}
          </div>

          <Button
            fullWidth
            disabled={selectedCount === 0}
            onClick={() => void handleConfirm()}
          >
            تأیید و افزودن {toPersianDigits(selectedCount)} مأموریت به امروز
          </Button>
        </section>
      )}

      {/* CAP-05: Inbox */}
      {inboxItems.length > 0 && (
        <section aria-label="موارد ثبت‌شده" className="space-y-2.5">
          <h2 className="px-1 text-[13px] font-semibold text-text-secondary">
            موارد ثبت‌شده ({toPersianDigits(inboxItems.length)})
          </h2>
          <div className="space-y-2">
            {inboxItems.map((item) => (
              <Card key={item.id} tone="soft" className="p-3.5">
                <p className="text-[14px] leading-6 text-text-primary">
                  {item.rawText}
                </p>
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setRawText(item.rawText);
                      void parseBrainDump(item.rawText);
                    }}
                    className="text-[12px] font-semibold text-text-primary underline underline-offset-4 cursor-pointer"
                  >
                    تبدیل به مأموریت
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
