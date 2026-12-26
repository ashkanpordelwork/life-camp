import type {
  Camp,
  CaptureItem,
  FocusSession,
  Mission,
  MissionScheduleChange,
  OnboardingProfile,
  SyncQueueItem,
  User,
} from '@/types/domain';
import { maskPhone, normalizeDigits, normalizeIranPhone } from '@/lib/locale';
import type {
  AuthService,
  DataRepository,
  WorkspaceSnapshot,
} from './contracts';

const STORAGE_KEY = 'life_camp_workspace_v3';
const QUEUE_KEY = 'life_camp_sync_queue_v1';

const TODAY_ISO = new Date().toISOString().slice(0, 10);

export function createSeedWorkspace(): Omit<WorkspaceSnapshot, 'syncQueueCount'> {
  const user: User = {
    id: 'user-arash',
    displayName: 'آرش',
    phone: null,
    authMode: 'guest',
    preferences: {
      intensity: 'balanced',
      focusMinutes: 25,
      quietHours: { start: '22:30', end: '07:30' },
      reducedMotion: false,
      lowEnergyToday: false,
      brainState: 'normal',
      introSeen: false,
    },
    createdAt: new Date().toISOString(),
  };

  const camp: Camp = {
    id: 'camp-reset-1',
    userId: user.id,
    title: 'نظم دوباره',
    startDate: TODAY_ISO,
    totalDays: 7,
    currentDay: 3,
    intensity: 'balanced',
    status: 'active',
  };

  const now = new Date().toISOString();

  const missions: Mission[] = [
    {
      id: 'm-1',
      campId: camp.id,
      parentMissionId: null,
      title: 'آماده کردن صبحانه',
      description: 'یک شروع ساده و آرام بدون عجله برای شروع روز.',
      definitionOfDone: 'یک صبحانه سبک آماده و خورده شده باشد.',
      scheduledTime: '08:00',
      scheduledDate: TODAY_ISO,
      deadlineType: 'soft',
      estimatedMinutes: 15,
      energyLevel: 'low',
      status: 'completed',
      partialNote: null,
      order: 1,
      updatedAt: now,
    },
    {
      id: 'm-2',
      campId: camp.id,
      parentMissionId: null,
      title: 'پاسخ به دو ایمیل مهم',
      description: 'فقط دو ایمیل اصلی صندوق ورودی را کوتاه و مشخص جواب بده.',
      definitionOfDone: 'هر دو ایمیل ارسال یا آرشیو شده باشند.',
      scheduledTime: '09:30',
      scheduledDate: TODAY_ISO,
      deadlineType: 'hard',
      estimatedMinutes: 20,
      energyLevel: 'medium',
      status: 'completed',
      partialNote: null,
      order: 2,
      updatedAt: now,
    },
    {
      id: 'm-3',
      campId: camp.id,
      parentMissionId: null,
      title: 'انتخاب یک پروژه برای پورتفولیو',
      description:
        'لازم نیست کل پورتفولیو را بسازی؛ فقط یک پروژه را از بین کارهای قبلی انتخاب کن و دلیلش را یادداشت کن.',
      definitionOfDone: 'نام یک پروژه مشخص و ۲ خط درباره هدفش نوشته شده باشد.',
      scheduledTime: '11:00',
      scheduledDate: TODAY_ISO,
      deadlineType: 'soft',
      estimatedMinutes: 25,
      energyLevel: 'medium',
      status: 'ready',
      partialNote: null,
      order: 3,
      updatedAt: now,
    },
    {
      id: 'm-4',
      campId: camp.id,
      parentMissionId: null,
      title: 'پیاده‌روی کوتاه',
      description: 'یک دور کوتاه بیرون از خانه یا حوالی کوچه برای تجدید انرژی.',
      definitionOfDone: 'حداقل ۱۵ دقیقه قدم زدن بدون صفحه گوشی.',
      scheduledTime: '16:30',
      scheduledDate: TODAY_ISO,
      deadlineType: 'soft',
      estimatedMinutes: 15,
      energyLevel: 'low',
      status: 'planned',
      partialNote: null,
      order: 4,
      updatedAt: now,
    },
    {
      id: 'm-5',
      campId: camp.id,
      parentMissionId: null,
      title: 'مرتب کردن میز کار',
      description: 'فقط جمع کردن وسایل اضافه روی میز برای سبک شدن فضای کار.',
      definitionOfDone: 'سطح اصلی میز خالی و مرتب باشد.',
      scheduledTime: '19:00',
      scheduledDate: TODAY_ISO,
      deadlineType: 'soft',
      estimatedMinutes: 10,
      energyLevel: 'low',
      status: 'planned',
      partialNote: null,
      order: 5,
      updatedAt: now,
    },
  ];

  const onboarding: OnboardingProfile = {
    completed: true,
    displayName: 'آرش',
    challenges: ['شروع کردن کارها'],
    lifeAreas: ['کار و تمرکز', 'نظم روزانه'],
    availability: 'morning',
    intensity: 'balanced',
    focusMinutes: 25,
    notificationsEnabled: false,
  };

  return {
    user,
    camp,
    missions,
    captures: [],
    onboarding,
    activeSession: null,
  };
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota errors should never crash offline execution
  }
}

function enqueue(item: Omit<SyncQueueItem, 'id' | 'createdAt' | 'synced'>): void {
  const queue = readJson<SyncQueueItem[]>(QUEUE_KEY) ?? [];
  queue.push({
    ...item,
    id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    synced: false,
  });
  writeJson(QUEUE_KEY, queue);
}

function getOrSeed(): Omit<WorkspaceSnapshot, 'syncQueueCount'> {
  const stored = readJson<Omit<WorkspaceSnapshot, 'syncQueueCount'>>(STORAGE_KEY);
  if (stored?.user && stored?.camp && Array.isArray(stored.missions)) {
    return {
      ...stored,
      captures: Array.isArray(stored.captures) ? stored.captures : [],
      onboarding: stored.onboarding ?? createSeedWorkspace().onboarding,
    };
  }
  const seed = createSeedWorkspace();
  writeJson(STORAGE_KEY, seed);
  return seed;
}

export const localAuthService: AuthService = {
  async getSession() {
    const ws = getOrSeed();
    return ws.user;
  },

  async signInAsGuest(displayName = 'آرش') {
    const ws = getOrSeed();
    const updatedUser: User = {
      ...ws.user,
      displayName: displayName.trim() || 'آرش',
      authMode: 'guest',
    };
    writeJson(STORAGE_KEY, { ...ws, user: updatedUser });
    return updatedUser;
  },

  async requestPhoneOtp(rawPhone: string) {
    const normalized = normalizeIranPhone(rawPhone);
    if (!normalized) {
      throw new Error('شماره موبایل معتبر نیست. مثال: ۰۹۱۲۳۴۵۶۷۸۹');
    }
    return {
      maskedPhone: maskPhone(normalized),
      expiresInSeconds: 120,
    };
  },

  async verifyPhoneOtp(rawPhone: string, rawCode: string) {
    const normalized = normalizeIranPhone(rawPhone);
    const code = normalizeDigits(rawCode).trim();
    if (!normalized) {
      throw new Error('شماره موبایل معتبر نیست.');
    }
    if (!/^\d{4,6}$/.test(code)) {
      throw new Error('کد تأیید باید ۴ تا ۶ رقم باشد. (در حالت تست: ۱۲۳۴۵)');
    }
    const ws = getOrSeed();
    const updatedUser: User = {
      ...ws.user,
      phone: normalized,
      authMode: 'phone',
    };
    writeJson(STORAGE_KEY, { ...ws, user: updatedUser });
    enqueue({
      entity: 'user',
      entityId: updatedUser.id,
      operation: 'upsert',
      payload: updatedUser,
    });
    return updatedUser;
  },

  async signOut() {
    const ws = getOrSeed();
    const guestUser: User = { ...ws.user, authMode: 'guest', phone: null };
    writeJson(STORAGE_KEY, { ...ws, user: guestUser });
  },
};

export const localDataRepository: DataRepository = {
  async loadWorkspace(): Promise<WorkspaceSnapshot> {
    const ws = getOrSeed();
    const queue = readJson<SyncQueueItem[]>(QUEUE_KEY) ?? [];
    return {
      ...ws,
      syncQueueCount: queue.filter((q) => !q.synced).length,
    };
  },

  async saveMission(mission: Mission): Promise<Mission> {
    const ws = getOrSeed();
    const next: Mission = { ...mission, updatedAt: new Date().toISOString() };
    const missions = ws.missions.map((m) => (m.id === next.id ? next : m));
    writeJson(STORAGE_KEY, { ...ws, missions });
    enqueue({
      entity: 'mission',
      entityId: next.id,
      operation: 'upsert',
      payload: next,
    });
    return next;
  },

  async createMission(
    mission: Omit<Mission, 'id' | 'updatedAt'>,
  ): Promise<Mission> {
    const ws = getOrSeed();
    const maxOrder = ws.missions.reduce((max, m) => Math.max(max, m.order), 0);
    const created: Mission = {
      ...mission,
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      order: mission.order || maxOrder + 1,
      updatedAt: new Date().toISOString(),
    };
    const missions = [...ws.missions, created].sort((a, b) =>
      a.scheduledTime.localeCompare(b.scheduledTime),
    );
    writeJson(STORAGE_KEY, { ...ws, missions });
    enqueue({
      entity: 'mission',
      entityId: created.id,
      operation: 'upsert',
      payload: created,
    });
    return created;
  },

  async createMicroMission(
    parentId: string,
    micro: Omit<Mission, 'id' | 'updatedAt'>,
  ): Promise<Mission> {
    const ws = getOrSeed();
    const created: Mission = {
      ...micro,
      id: `m-micro-${Date.now()}`,
      parentMissionId: parentId,
      updatedAt: new Date().toISOString(),
    };
    const parent = ws.missions.find((m) => m.id === parentId);
    const parentOrder = parent ? parent.order : 0;
    const adjusted = ws.missions.map((m) =>
      m.order >= parentOrder ? { ...m, order: m.order + 1 } : m,
    );
    const missions = [...adjusted, { ...created, order: parentOrder }].sort(
      (a, b) => a.order - b.order,
    );
    writeJson(STORAGE_KEY, { ...ws, missions });
    enqueue({
      entity: 'mission',
      entityId: created.id,
      operation: 'upsert',
      payload: created,
    });
    return { ...created, order: parentOrder };
  },

  async applyScheduleChanges(
    changes: MissionScheduleChange[],
  ): Promise<Mission[]> {
    const ws = getOrSeed();
    const byId = new Map(changes.map((c) => [c.missionId, c]));
    const now = new Date().toISOString();
    const missions = ws.missions.map((m) => {
      const ch = byId.get(m.id);
      if (!ch) return m;
      return {
        ...m,
        scheduledTime: ch.afterTime,
        status: ch.afterStatus,
        updatedAt: now,
      };
    });
    writeJson(STORAGE_KEY, { ...ws, missions });
    for (const ch of changes) {
      enqueue({
        entity: 'mission',
        entityId: ch.missionId,
        operation: 'upsert',
        payload: ch,
      });
    }
    return missions;
  },

  async updatePreferences(partial: Partial<User['preferences']>): Promise<User> {
    const ws = getOrSeed();
    const user: User = {
      ...ws.user,
      preferences: { ...ws.user.preferences, ...partial },
    };
    writeJson(STORAGE_KEY, { ...ws, user });
    enqueue({
      entity: 'user',
      entityId: user.id,
      operation: 'upsert',
      payload: user.preferences,
    });
    return user;
  },

  async saveSessionSnapshot(session: FocusSession | null): Promise<void> {
    const ws = getOrSeed();
    writeJson(STORAGE_KEY, { ...ws, activeSession: session });
  },

  async saveCapture(
    item: Omit<CaptureItem, 'id' | 'createdAt'>,
  ): Promise<CaptureItem> {
    const ws = getOrSeed();
    const created: CaptureItem = {
      ...item,
      id: `cap-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toISOString(),
    };
    const captures = [created, ...ws.captures].slice(0, 30);
    writeJson(STORAGE_KEY, { ...ws, captures });
    return created;
  },

  async markCaptureScheduled(captureId: string): Promise<void> {
    const ws = getOrSeed();
    const captures = ws.captures.map((c) =>
      c.id === captureId ? { ...c, status: 'scheduled' as const } : c,
    );
    writeJson(STORAGE_KEY, { ...ws, captures });
  },

  async completeOnboarding(
    profile: OnboardingProfile,
    campTitle: string,
    initialMissions: Omit<Mission, 'id' | 'updatedAt' | 'campId'>[],
  ): Promise<WorkspaceSnapshot> {
    const ws = getOrSeed();
    const now = new Date().toISOString();
    const user: User = {
      ...ws.user,
      displayName: profile.displayName.trim() || ws.user.displayName,
      preferences: {
        ...ws.user.preferences,
        intensity: profile.intensity,
        focusMinutes: profile.focusMinutes,
        lowEnergyToday: false,
      },
    };
    const camp: Camp = {
      id: `camp-${Date.now()}`,
      userId: user.id,
      title: campTitle.trim() || 'شروع دوباره',
      startDate: TODAY_ISO,
      totalDays: 7,
      currentDay: 1,
      intensity: profile.intensity,
      status: 'active',
    };
    const missions: Mission[] = initialMissions.map((m, idx) => ({
      ...m,
      id: `m-onb-${Date.now()}-${idx}`,
      campId: camp.id,
      status: idx === 0 ? 'ready' : 'planned',
      order: idx + 1,
      updatedAt: now,
    }));
    const nextWs = {
      ...ws,
      user,
      camp,
      missions,
      onboarding: { ...profile, completed: true },
      activeSession: null,
    };
    writeJson(STORAGE_KEY, nextWs);
    const queue = readJson<SyncQueueItem[]>(QUEUE_KEY) ?? [];
    return { ...nextWs, syncQueueCount: queue.filter((q) => !q.synced).length };
  },

  async updateCampStatus(status: Camp['status']): Promise<Camp> {
    const ws = getOrSeed();
    const camp: Camp = { ...ws.camp, status };
    writeJson(STORAGE_KEY, { ...ws, camp });
    return camp;
  },

  async resetDemoData(): Promise<WorkspaceSnapshot> {
    const seed = createSeedWorkspace();
    writeJson(STORAGE_KEY, seed);
    writeJson(QUEUE_KEY, []);
    return { ...seed, syncQueueCount: 0 };
  },

  async flushSyncQueue(): Promise<number> {
    writeJson(QUEUE_KEY, []);
    return 0;
  },
};
