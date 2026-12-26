import { create } from 'zustand';
import type {
  Camp,
  CaptureDraftItem,
  CaptureItem,
  DeadlineType,
  EnergyLevel,
  FocusSession,
  MakeEasierProposal,
  Mission,
  NavTab,
  OnboardingProfile,
  ScheduleAdjustmentPreview,
  SessionOutcome,
  User,
} from '@/types/domain';
import { toPersianDigits } from '@/lib/locale';
import { localAIService } from '@/services/aiAdapter';
import { localAuthService, localDataRepository } from '@/services/localAdapter';

export type AppView =
  | { name: 'tab'; tab: NavTab }
  | { name: 'mission_detail'; missionId: string }
  | { name: 'execution'; missionId: string }
  | { name: 'auth' }
  | { name: 'onboarding' };

export function computeElapsedSeconds(
  session: FocusSession | null,
  nowMs: number = Date.now(),
): number {
  if (!session) return 0;
  if (session.status === 'active' && session.startedAt !== null) {
    const delta = Math.max(0, Math.floor((nowMs - session.startedAt) / 1000));
    return session.accumulatedSeconds + delta;
  }
  return session.accumulatedSeconds;
}

interface AppState {
  hydrated: boolean;
  user: User | null;
  camp: Camp | null;
  missions: Mission[];
  captures: CaptureItem[];
  onboarding: OnboardingProfile | null;
  captureDrafts: CaptureDraftItem[];
  activeSession: FocusSession | null;
  syncQueueCount: number;
  offlineSimulated: boolean;
  isBrowserOnline: boolean;
  view: AppView;
  toast: string | null;

  // Recovery / AI modals
  aiLoading: boolean;
  makeEasierProposal: MakeEasierProposal | null;
  schedulePreview: ScheduleAdjustmentPreview | null;

  // Actions
  hydrate: () => Promise<void>;
  setBrowserOnline: (online: boolean) => void;
  toggleOfflineSimulated: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;

  // Navigation
  goToTab: (tab: NavTab) => void;
  openMission: (missionId: string) => void;
  startMissionFlow: (missionId: string) => Promise<void>;
  openAuth: () => void;
  openOnboarding: () => void;
  goBackToToday: () => void;

  // Mission mutations
  createMission: (input: {
    title: string;
    scheduledTime: string;
    estimatedMinutes: number;
    deadlineType: DeadlineType;
    energyLevel?: EnergyLevel;
    definitionOfDone?: string;
  }) => Promise<void>;
  updateMission: (mission: Mission) => Promise<void>;
  skipMission: (missionId: string) => Promise<void>;
  markMissionMissedForDemo: (missionId: string) => Promise<void>;

  // Capture / Brain dump mutations
  parseBrainDump: (rawText: string) => Promise<void>;
  toggleDraftSelected: (draftId: string) => void;
  updateDraftItem: (draftId: string, partial: Partial<CaptureDraftItem>) => void;
  clearCaptureDrafts: () => void;
  confirmBrainDumpToSchedule: (rawText: string) => Promise<void>;
  saveBrainDumpToInbox: (rawText: string) => Promise<void>;

  // Onboarding & Camp
  completeOnboarding: (
    profile: OnboardingProfile,
    campTitle: string,
    drafts: CaptureDraftItem[],
  ) => Promise<void>;
  toggleCampPause: () => Promise<void>;

  // Execution timer mutations
  beginTimer: () => Promise<void>;
  pauseTimer: () => Promise<void>;
  resumeTimer: () => Promise<void>;
  finishTimerPrompt: () => Promise<void>;
  recordOutcome: (outcome: SessionOutcome, partialNote?: string) => Promise<void>;
  exitExecution: () => void;

  // Recovery & AI proposals (user-approved)
  requestMakeEasier: (mission: Mission) => Promise<void>;
  acceptMakeEasier: () => Promise<void>;
  dismissMakeEasier: () => void;

  requestReschedule: (mission: Mission) => Promise<void>;
  requestLowEnergyPlan: () => Promise<void>;
  confirmSchedulePreview: () => Promise<void>;
  dismissSchedulePreview: () => void;

  // Auth
  signInAsGuest: (name?: string) => Promise<void>;
  verifyPhoneOtp: (phone: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;

  // Demo helper
  resetDemo: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  user: null,
  camp: null,
  missions: [],
  captures: [],
  onboarding: null,
  captureDrafts: [],
  activeSession: null,
  syncQueueCount: 0,
  offlineSimulated: false,
  isBrowserOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  view: { name: 'tab', tab: 'today' },
  toast: null,
  aiLoading: false,
  makeEasierProposal: null,
  schedulePreview: null,

  hydrate: async () => {
    const ws = await localDataRepository.loadWorkspace();
    set({
      hydrated: true,
      user: ws.user,
      camp: ws.camp,
      missions: ws.missions,
      captures: ws.captures,
      onboarding: ws.onboarding,
      activeSession: ws.activeSession,
      syncQueueCount: ws.syncQueueCount,
    });
  },

  setBrowserOnline: (online) => {
    set({ isBrowserOnline: online });
    if (online && !get().offlineSimulated && get().syncQueueCount > 0) {
      void localDataRepository.flushSyncQueue().then((count) => {
        set({ syncQueueCount: count });
        get().showToast('تغییرات آفلاین با موفقیت همگام‌سازی شدند.');
      });
    }
  },

  toggleOfflineSimulated: () => {
    const next = !get().offlineSimulated;
    set({ offlineSimulated: next });
    if (!next && get().isBrowserOnline && get().syncQueueCount > 0) {
      void localDataRepository.flushSyncQueue().then((count) => {
        set({ syncQueueCount: count });
        get().showToast('اتصال برقرار شد و تغییرات همگام شدند.');
      });
    }
  },

  showToast: (message) => {
    set({ toast: message });
    window.setTimeout(() => {
      if (get().toast === message) {
        set({ toast: null });
      }
    }, 3200);
  },

  clearToast: () => set({ toast: null }),

  goToTab: (tab) => set({ view: { name: 'tab', tab } }),
  openMission: (missionId) => set({ view: { name: 'mission_detail', missionId } }),
  openAuth: () => set({ view: { name: 'auth' } }),
  openOnboarding: () => set({ view: { name: 'onboarding' } }),
  goBackToToday: () => set({ view: { name: 'tab', tab: 'today' } }),

  startMissionFlow: async (missionId) => {
    const { missions, activeSession } = get();
    const mission = missions.find((m) => m.id === missionId);
    if (!mission) return;

    if (activeSession && activeSession.missionId === missionId) {
      set({ view: { name: 'execution', missionId } });
      return;
    }

    const session: FocusSession = {
      id: `sess-${Date.now()}`,
      missionId,
      plannedSeconds: mission.estimatedMinutes * 60,
      accumulatedSeconds: 0,
      startedAt: null,
      status: 'ready',
      outcome: null,
      endedAt: null,
    };
    await localDataRepository.saveSessionSnapshot(session);
    set({ activeSession: session, view: { name: 'execution', missionId } });
  },

  createMission: async (input) => {
    const camp = get().camp;
    if (!camp) return;
    const today = new Date().toISOString().slice(0, 10);
    await localDataRepository.createMission({
      campId: camp.id,
      parentMissionId: null,
      title: input.title.trim(),
      description: '',
      definitionOfDone:
        input.definitionOfDone?.trim() ||
        `انجام بخش اصلی «${input.title.trim()}» و بستن آن برای امروز.`,
      scheduledTime: input.scheduledTime,
      scheduledDate: today,
      deadlineType: input.deadlineType,
      estimatedMinutes: Math.max(5, Math.min(180, input.estimatedMinutes)),
      energyLevel: input.energyLevel ?? 'medium',
      status: 'planned',
      partialNote: null,
      order: 0,
    });
    const ws = await localDataRepository.loadWorkspace();
    set({ missions: ws.missions, syncQueueCount: ws.syncQueueCount });
    get().showToast('مأموریت جدید به برنامه اضافه شد.');
  },

  updateMission: async (mission) => {
    const saved = await localDataRepository.saveMission(mission);
    set((s) => ({
      missions: s.missions.map((m) => (m.id === saved.id ? saved : m)),
      syncQueueCount: s.syncQueueCount + 1,
    }));
    get().showToast('تغییرات مأموریت ذخیره شد.');
  },

  skipMission: async (missionId) => {
    const mission = get().missions.find((m) => m.id === missionId);
    if (!mission) return;
    const saved = await localDataRepository.saveMission({
      ...mission,
      status: 'skipped',
    });
    set((s) => ({
      missions: s.missions.map((m) => (m.id === saved.id ? saved : m)),
      syncQueueCount: s.syncQueueCount + 1,
      view: { name: 'tab', tab: 'today' },
    }));
    get().showToast('مأموریت برای امروز کنار گذاشته شد.');
  },

  markMissionMissedForDemo: async (missionId) => {
    const mission = get().missions.find((m) => m.id === missionId);
    if (!mission) return;
    const saved = await localDataRepository.saveMission({
      ...mission,
      status: 'missed',
    });
    set((s) => ({
      missions: s.missions.map((m) => (m.id === saved.id ? saved : m)),
    }));
  },

  parseBrainDump: async (rawText) => {
    if (!rawText.trim()) return;
    set({ aiLoading: true });
    const today = new Date().toISOString().slice(0, 10);
    const drafts = await localAIService.parseBrainDump(rawText, today);
    set({ aiLoading: false, captureDrafts: drafts });
  },

  toggleDraftSelected: (draftId) => {
    set((s) => ({
      captureDrafts: s.captureDrafts.map((d) =>
        d.id === draftId ? { ...d, selected: !d.selected } : d,
      ),
    }));
  },

  updateDraftItem: (draftId, partial) => {
    set((s) => ({
      captureDrafts: s.captureDrafts.map((d) =>
        d.id === draftId ? { ...d, ...partial } : d,
      ),
    }));
  },

  clearCaptureDrafts: () => set({ captureDrafts: [] }),

  confirmBrainDumpToSchedule: async (rawText) => {
    const { captureDrafts, camp } = get();
    if (!camp) return;
    const selected = captureDrafts.filter((d) => d.selected && d.title.trim());
    if (selected.length === 0) return;

    for (const draft of selected) {
      await localDataRepository.createMission({
        campId: camp.id,
        parentMissionId: null,
        title: draft.title.trim(),
        description: '',
        definitionOfDone: draft.definitionOfDone,
        scheduledTime: draft.scheduledTime,
        scheduledDate: draft.scheduledDate,
        deadlineType: draft.deadlineType,
        estimatedMinutes: draft.estimatedMinutes,
        energyLevel: draft.energyLevel,
        status: 'planned',
        partialNote: null,
        order: 0,
      });
    }
    if (rawText.trim()) {
      await localDataRepository.saveCapture({
        rawText: rawText.trim(),
        status: 'scheduled',
      });
    }

    const ws = await localDataRepository.loadWorkspace();
    set({
      missions: ws.missions,
      captures: ws.captures,
      syncQueueCount: ws.syncQueueCount,
      captureDrafts: [],
      view: { name: 'tab', tab: 'today' },
    });
    get().showToast(
      `${toPersianDigits(selected.length)} مأموریت با تأیید تو به برنامه اضافه شد.`,
    );
  },

  saveBrainDumpToInbox: async (rawText) => {
    if (!rawText.trim()) return;
    await localDataRepository.saveCapture({
      rawText: rawText.trim(),
      status: 'inbox',
    });
    const ws = await localDataRepository.loadWorkspace();
    set({ captures: ws.captures, captureDrafts: [] });
    get().showToast('در موارد ثبت‌شده ذخیره شد.');
  },

  completeOnboarding: async (profile, campTitle, drafts) => {
    const today = new Date().toISOString().slice(0, 10);
    const initialMissions = drafts
      .filter((d) => d.selected && d.title.trim())
      .map((d, idx) => ({
        parentMissionId: null,
        title: d.title.trim(),
        description: '',
        definitionOfDone: d.definitionOfDone,
        scheduledTime: d.scheduledTime,
        scheduledDate: today,
        deadlineType: d.deadlineType,
        estimatedMinutes: d.estimatedMinutes,
        energyLevel: d.energyLevel,
        status: (idx === 0 ? 'ready' : 'planned') as Mission['status'],
        partialNote: null,
        order: idx + 1,
      }));

    const fallbackMissions =
      initialMissions.length > 0
        ? initialMissions
        : [
            {
              parentMissionId: null,
              title: 'مرتب کردن یک گوشه از میز',
              description: 'یک شروع ساده برای روز اول کمپ.',
              definitionOfDone: 'یک بخش کوچک از میز مرتب شده باشد.',
              scheduledTime: '11:00',
              scheduledDate: today,
              deadlineType: 'soft' as DeadlineType,
              estimatedMinutes: 10,
              energyLevel: 'low' as EnergyLevel,
              status: 'ready' as Mission['status'],
              partialNote: null,
              order: 1,
            },
          ];

    const ws = await localDataRepository.completeOnboarding(
      profile,
      campTitle,
      fallbackMissions,
    );
    set({
      user: ws.user,
      camp: ws.camp,
      missions: ws.missions,
      onboarding: ws.onboarding,
      activeSession: null,
      view: { name: 'tab', tab: 'today' },
    });
    get().showToast(`کمپ «${ws.camp.title}» شروع شد.`);
  },

  toggleCampPause: async () => {
    const camp = get().camp;
    if (!camp) return;
    const nextStatus = camp.status === 'paused' ? 'active' : 'paused';
    const updated = await localDataRepository.updateCampStatus(nextStatus);
    set({ camp: updated });
    get().showToast(
      nextStatus === 'paused'
        ? 'کمپ موقتاً متوقف شد.'
        : 'کمپ دوباره فعال شد.',
    );
  },

  beginTimer: async () => {
    const { activeSession, missions } = get();
    if (!activeSession) return;
    const session: FocusSession = {
      ...activeSession,
      status: 'active',
      startedAt: Date.now(),
    };
    await localDataRepository.saveSessionSnapshot(session);
    const mission = missions.find((m) => m.id === session.missionId);
    if (mission && mission.status !== 'in_progress') {
      const saved = await localDataRepository.saveMission({
        ...mission,
        status: 'in_progress',
      });
      set((s) => ({
        missions: s.missions.map((m) => (m.id === saved.id ? saved : m)),
        syncQueueCount: s.syncQueueCount + 1,
      }));
    }
    set({ activeSession: session });
  },

  pauseTimer: async () => {
    const { activeSession } = get();
    if (!activeSession || activeSession.status !== 'active') return;
    const elapsed = computeElapsedSeconds(activeSession);
    const session: FocusSession = {
      ...activeSession,
      accumulatedSeconds: elapsed,
      startedAt: null,
      status: 'paused',
    };
    await localDataRepository.saveSessionSnapshot(session);
    set({ activeSession: session });
  },

  resumeTimer: async () => {
    const { activeSession } = get();
    if (!activeSession) return;
    const session: FocusSession = {
      ...activeSession,
      startedAt: Date.now(),
      status: 'active',
    };
    await localDataRepository.saveSessionSnapshot(session);
    set({ activeSession: session });
  },

  finishTimerPrompt: async () => {
    const { activeSession } = get();
    if (!activeSession) return;
    const elapsed = computeElapsedSeconds(activeSession);
    const session: FocusSession = {
      ...activeSession,
      accumulatedSeconds: elapsed,
      startedAt: null,
      status: 'finished',
    };
    await localDataRepository.saveSessionSnapshot(session);
    set({ activeSession: session });
  },

  recordOutcome: async (outcome, partialNote) => {
    const { activeSession, missions } = get();
    if (!activeSession) return;
    const mission = missions.find((m) => m.id === activeSession.missionId);
    if (!mission) return;

    const status =
      outcome === 'done'
        ? 'completed'
        : outcome === 'partial'
          ? 'partial'
          : 'stuck';

    const saved = await localDataRepository.saveMission({
      ...mission,
      status,
      partialNote: partialNote ?? mission.partialNote,
    });

    await localDataRepository.saveSessionSnapshot(null);

    set((s) => ({
      missions: s.missions.map((m) => (m.id === saved.id ? saved : m)),
      activeSession: null,
      syncQueueCount: s.syncQueueCount + 1,
    }));

    if (outcome === 'done') {
      get().showToast('مأموریت انجام شد.');
      set({ view: { name: 'tab', tab: 'today' } });
    } else if (outcome === 'partial') {
      get().showToast('بخشی از کار ثبت شد؛ همین هم قدم ارزشمندی است.');
      set({ view: { name: 'tab', tab: 'today' } });
    } else {
      set({ view: { name: 'tab', tab: 'today' } });
      void get().requestMakeEasier(saved);
    }
  },

  exitExecution: () => {
    set({ view: { name: 'tab', tab: 'today' } });
  },

  requestMakeEasier: async (mission) => {
    set({ aiLoading: true });
    const proposal = await localAIService.makeEasier(mission);
    set({ aiLoading: false, makeEasierProposal: proposal });
  },

  acceptMakeEasier: async () => {
    const { makeEasierProposal, missions, camp } = get();
    if (!makeEasierProposal || !camp) return;
    const parent = missions.find((m) => m.id === makeEasierProposal.parentMissionId);
    if (!parent) return;

    const micro = await localDataRepository.createMicroMission(parent.id, {
      campId: camp.id,
      parentMissionId: parent.id,
      title: makeEasierProposal.title,
      description: makeEasierProposal.reason,
      definitionOfDone: makeEasierProposal.definitionOfDone,
      scheduledTime: parent.scheduledTime,
      scheduledDate: parent.scheduledDate,
      deadlineType: 'soft',
      estimatedMinutes: makeEasierProposal.estimatedMinutes,
      energyLevel: 'low',
      status: 'ready',
      partialNote: null,
      order: parent.order,
    });

    const ws = await localDataRepository.loadWorkspace();
    set({
      missions: ws.missions,
      syncQueueCount: ws.syncQueueCount,
      makeEasierProposal: null,
    });
    get().showToast('یک قدم کوچک ۵ دقیقه‌ای آماده شد.');
    await get().startMissionFlow(micro.id);
  },

  dismissMakeEasier: () => set({ makeEasierProposal: null }),

  requestReschedule: async (mission) => {
    set({ aiLoading: true });
    const preview = await localAIService.proposeReschedule(mission, get().missions);
    set({ aiLoading: false, schedulePreview: preview });
  },

  requestLowEnergyPlan: async () => {
    set({ aiLoading: true });
    const preview = await localAIService.proposeLowEnergyPlan(get().missions);
    set({ aiLoading: false, schedulePreview: preview });
  },

  confirmSchedulePreview: async () => {
    const { schedulePreview, user } = get();
    if (!schedulePreview) return;
    const missions = await localDataRepository.applyScheduleChanges(
      schedulePreview.changes,
    );
    let nextUser = user;
    if (schedulePreview.kind === 'low_energy' && user) {
      nextUser = await localDataRepository.updatePreferences({ lowEnergyToday: true });
    }
    set((s) => ({
      missions,
      user: nextUser,
      schedulePreview: null,
      syncQueueCount: s.syncQueueCount + schedulePreview.changes.length,
      view: { name: 'tab', tab: 'today' },
    }));
    get().showToast('برنامه با تأیید تو به‌روزرسانی شد.');
  },

  dismissSchedulePreview: () => set({ schedulePreview: null }),

  signInAsGuest: async (name) => {
    const user = await localAuthService.signInAsGuest(name);
    set({ user, view: { name: 'tab', tab: 'today' } });
    get().showToast(`خوش برگشتی، ${user.displayName}.`);
  },

  verifyPhoneOtp: async (phone, code) => {
    const user = await localAuthService.verifyPhoneOtp(phone, code);
    set((s) => ({
      user,
      syncQueueCount: s.syncQueueCount + 1,
      view: { name: 'tab', tab: 'today' },
    }));
    get().showToast('شماره موبایل با موفقیت تأیید شد.');
  },

  signOut: async () => {
    await localAuthService.signOut();
    const user = await localAuthService.getSession();
    set({ user });
    get().showToast('از حساب کاربری خارج شدی.');
  },

  resetDemo: async () => {
    const ws = await localDataRepository.resetDemoData();
    set({
      user: ws.user,
      camp: ws.camp,
      missions: ws.missions,
      captures: ws.captures,
      onboarding: ws.onboarding,
      captureDrafts: [],
      activeSession: null,
      syncQueueCount: 0,
      offlineSimulated: false,
      makeEasierProposal: null,
      schedulePreview: null,
      view: { name: 'tab', tab: 'today' },
    });
    get().showToast('داده‌های نمونه بازنشانی شدند.');
  },
}));
