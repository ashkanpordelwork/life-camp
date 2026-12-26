export type Intensity = 'gentle' | 'balanced' | 'structured';
export type DeadlineType = 'hard' | 'soft';
export type EnergyLevel = 'low' | 'medium' | 'high';
export type AuthMode = 'guest' | 'phone' | 'email';

export type MissionStatus =
  | 'planned'
  | 'ready'
  | 'in_progress'
  | 'completed'
  | 'partial'
  | 'stuck'
  | 'missed'
  | 'skipped';

export type SessionStatus = 'ready' | 'active' | 'paused' | 'finished';
export type SessionOutcome = 'done' | 'partial' | 'stuck';

export type NavTab = 'today' | 'plan' | 'capture' | 'progress';

export type BrainState = 'charged' | 'normal' | 'foggy';
export type FrictionKind = 'too_big' | 'unclear' | 'low_energy' | 'distracted';

export interface UserPreferences {
  intensity: Intensity;
  focusMinutes: number;
  quietHours: {
    start: string;
    end: string;
  };
  reducedMotion: boolean;
  lowEnergyToday: boolean;
  brainState?: BrainState;
  introSeen?: boolean;
}

export interface User {
  id: string;
  displayName: string;
  phone: string | null;
  authMode: AuthMode;
  preferences: UserPreferences;
  createdAt: string;
}

export interface Camp {
  id: string;
  userId: string;
  title: string;
  startDate: string; // ISO YYYY-MM-DD
  totalDays: number;
  currentDay: number;
  intensity: Intensity;
  status: 'active' | 'paused' | 'completed';
}

export interface Mission {
  id: string;
  campId: string;
  parentMissionId: string | null;
  title: string;
  description: string;
  definitionOfDone: string;
  scheduledTime: string; // 24h HH:mm
  scheduledDate: string; // ISO YYYY-MM-DD
  deadlineType: DeadlineType;
  estimatedMinutes: number;
  energyLevel: EnergyLevel;
  status: MissionStatus;
  partialNote: string | null;
  order: number;
  updatedAt: string;
}

export interface FocusSession {
  id: string;
  missionId: string;
  plannedSeconds: number;
  accumulatedSeconds: number;
  startedAt: number | null; // Epoch ms while actively ticking
  status: SessionStatus;
  outcome: SessionOutcome | null;
  endedAt: string | null;
}

export interface SyncQueueItem {
  id: string;
  entity: 'user' | 'camp' | 'mission' | 'session';
  entityId: string;
  operation: 'upsert' | 'delete';
  payload: unknown;
  createdAt: string;
  synced: boolean;
}

export interface MakeEasierProposal {
  parentMissionId: string;
  title: string;
  definitionOfDone: string;
  estimatedMinutes: number;
  reason: string;
}

export interface MissionScheduleChange {
  missionId: string;
  title: string;
  beforeTime: string;
  afterTime: string;
  beforeStatus: MissionStatus;
  afterStatus: MissionStatus;
  note: string;
}

export interface ScheduleAdjustmentPreview {
  kind: 'reschedule' | 'low_energy';
  title: string;
  summary: string;
  changes: MissionScheduleChange[];
}

export interface CaptureDraftItem {
  id: string;
  title: string;
  estimatedMinutes: number;
  scheduledTime: string;
  scheduledDate: string;
  deadlineType: DeadlineType;
  energyLevel: EnergyLevel;
  definitionOfDone: string;
  selected: boolean;
}

export interface CaptureItem {
  id: string;
  rawText: string;
  createdAt: string;
  status: 'inbox' | 'scheduled';
}

export interface OnboardingProfile {
  completed: boolean;
  displayName: string;
  challenges: string[];
  lifeAreas: string[];
  availability: 'morning' | 'afternoon' | 'evening' | 'flexible';
  intensity: Intensity;
  focusMinutes: number;
  notificationsEnabled: boolean;
}

export interface ServiceError {
  messageFa: string;
  retryable: boolean;
}
