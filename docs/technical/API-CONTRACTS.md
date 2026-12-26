# API & Service Contracts — Life Camp

All client-side state talks to the TypeScript contracts defined in `src/services/contracts.ts`.

## `AuthService`
- `getSession(): Promise<User | null>`
- `signInAsGuest(displayName?: string): Promise<User>`
- `requestPhoneOtp(rawPhone: string): Promise<{ maskedPhone: string; expiresInSeconds: number }>`
- `verifyPhoneOtp(rawPhone: string, rawCode: string): Promise<User>`
- `signOut(): Promise<void>`

> Phone numbers and OTP codes accept Persian or Latin digits and are normalized before validation/storage.

## `DataRepository`
- `loadWorkspace(): Promise<{ user: User; camp: Camp; missions: Mission[]; syncQueueCount: number }>`
- `saveMission(mission: Mission): Promise<Mission>`
- `createMicroMission(parentId: string, micro: Omit<Mission, 'id' | 'updatedAt'>): Promise<Mission>`
- `applyScheduleChanges(changes: MissionScheduleChange[]): Promise<Mission[]>`
- `updatePreferences(partial: Partial<User['preferences']>): Promise<User>`
- `saveSessionSnapshot(session: FocusSession | null): Promise<void>`
- `flushSyncQueue(): Promise<number>`

## `AIService`
- `makeEasier(mission: Mission): Promise<MakeEasierProposal>`
  - Returns a 5-minute concrete micro-action with Persian `title`, `definitionOfDone`, `estimatedMinutes`, and a calm `reason`.
- `proposeReschedule(mission: Mission, dayMissions: Mission[]): Promise<ScheduleAdjustmentPreview>`
  - Returns `before` and `after` mission snapshots plus a Persian `summary`. Requires explicit user confirmation before `applyScheduleChanges` is called.
- `proposeLowEnergyPlan(dayMissions: Mission[]): Promise<ScheduleAdjustmentPreview>`
  - Simplifies the day to keep the single highest-value mission and defer soft-window items.

## Error Semantics
Errors returned to UI are localized Persian messages with retryability metadata (`retryable: boolean`). Offline mode never blocks timer execution or reading cached missions.
