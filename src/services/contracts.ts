import type {
  Camp,
  CaptureDraftItem,
  CaptureItem,
  FocusSession,
  FrictionKind,
  MakeEasierProposal,
  Mission,
  MissionScheduleChange,
  OnboardingProfile,
  ScheduleAdjustmentPreview,
  User,
} from '@/types/domain';

export interface WorkspaceSnapshot {
  user: User;
  camp: Camp;
  missions: Mission[];
  captures: CaptureItem[];
  onboarding: OnboardingProfile;
  activeSession: FocusSession | null;
  syncQueueCount: number;
}

export interface AuthService {
  getSession(): Promise<User | null>;
  signInAsGuest(displayName?: string): Promise<User>;
  requestPhoneOtp(
    rawPhone: string,
  ): Promise<{ maskedPhone: string; expiresInSeconds: number }>;
  verifyPhoneOtp(rawPhone: string, rawCode: string): Promise<User>;
  signOut(): Promise<void>;
}

export interface DataRepository {
  loadWorkspace(): Promise<WorkspaceSnapshot>;
  saveMission(mission: Mission): Promise<Mission>;
  createMission(mission: Omit<Mission, 'id' | 'updatedAt'>): Promise<Mission>;
  createMicroMission(
    parentId: string,
    micro: Omit<Mission, 'id' | 'updatedAt'>,
  ): Promise<Mission>;
  applyScheduleChanges(changes: MissionScheduleChange[]): Promise<Mission[]>;
  updatePreferences(partial: Partial<User['preferences']>): Promise<User>;
  saveSessionSnapshot(session: FocusSession | null): Promise<void>;
  saveCapture(item: Omit<CaptureItem, 'id' | 'createdAt'>): Promise<CaptureItem>;
  markCaptureScheduled(captureId: string): Promise<void>;
  completeOnboarding(
    profile: OnboardingProfile,
    campTitle: string,
    initialMissions: Omit<Mission, 'id' | 'updatedAt' | 'campId'>[],
  ): Promise<WorkspaceSnapshot>;
  updateCampStatus(status: Camp['status']): Promise<Camp>;
  resetDemoData(): Promise<WorkspaceSnapshot>;
  flushSyncQueue(): Promise<number>;
}

export interface AIService {
  makeEasier(mission: Mission): Promise<MakeEasierProposal>;
  proposeReschedule(
    mission: Mission,
    dayMissions: Mission[],
  ): Promise<ScheduleAdjustmentPreview>;
  proposeLowEnergyPlan(
    dayMissions: Mission[],
  ): Promise<ScheduleAdjustmentPreview>;
  parseBrainDump(
    rawText: string,
    scheduledDate: string,
  ): Promise<CaptureDraftItem[]>;
  unblockMission(
    mission: Mission,
    friction: FrictionKind,
  ): Promise<MakeEasierProposal>;
}
