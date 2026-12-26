import type {
  Camp,
  FocusSession,
  MakeEasierProposal,
  Mission,
  MissionScheduleChange,
  ScheduleAdjustmentPreview,
  User,
} from '@/types/domain';

export interface WorkspaceSnapshot {
  user: User;
  camp: Camp;
  missions: Mission[];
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
  createMicroMission(
    parentId: string,
    micro: Omit<Mission, 'id' | 'updatedAt'>,
  ): Promise<Mission>;
  applyScheduleChanges(changes: MissionScheduleChange[]): Promise<Mission[]>;
  updatePreferences(partial: Partial<User['preferences']>): Promise<User>;
  saveSessionSnapshot(session: FocusSession | null): Promise<void>;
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
}
