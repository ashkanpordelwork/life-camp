# Data Model — Life Camp

Compatible with both **Firestore** (document collections) and **PostgreSQL** (normalized tables). All timestamps are stored as ISO-8601 UTC strings and formatted to **Jalali (fa-IR)** at the UI boundary.

## Entities

### `User`
| Field | Type | Notes |
|---|---|---|
| `id` | `string` | UUID or auth UID |
| `displayName` | `string` | e.g., `آرش` |
| `phone` | `string \| null` | Normalized E.164 (`+989...`) |
| `authMode` | `'guest' \| 'phone' \| 'email'` | |
| `preferences.intensity` | `'gentle' \| 'balanced' \| 'structured'` | |
| `preferences.focusMinutes` | `number` | Default `25` |
| `preferences.quietHours` | `{ start: string; end: string }` | 24h `HH:mm` |
| `preferences.reducedMotion` | `boolean` | Accessibility |
| `preferences.lowEnergyToday` | `boolean` | Daily check-in flag |
| `createdAt` | `string` | ISO-8601 |

### `Camp`
| Field | Type | Notes |
|---|---|---|
| `id` | `string` | |
| `userId` | `string` | Owner |
| `title` | `string` | e.g., `نظم دوباره` |
| `startDate` | `string` | ISO date `YYYY-MM-DD` |
| `totalDays` | `number` | Default `7` |
| `currentDay` | `number` | `1..7` |
| `intensity` | `'gentle' \| 'balanced' \| 'structured'` | |
| `status` | `'active' \| 'paused' \| 'completed'` | |

### `Mission`
| Field | Type | Notes |
|---|---|---|
| `id` | `string` | |
| `campId` | `string` | |
| `parentMissionId` | `string \| null` | Set for micro-actions created via «ساده‌ترش کن» |
| `title` | `string` | Natural Persian action |
| `description` | `string` | Optional concise context |
| `definitionOfDone` | `string` | Clear completion criterion |
| `scheduledTime` | `string` | 24h `HH:mm` |
| `scheduledDate` | `string` | ISO date `YYYY-MM-DD` |
| `deadlineType` | `'hard' \| 'soft'` | `مهلت قطعی` vs `بازه پیشنهادی` |
| `estimatedMinutes` | `number` | |
| `energyLevel` | `'low' \| 'medium' \| 'high'` | |
| `status` | `'planned' \| 'ready' \| 'in_progress' \| 'completed' \| 'partial' \| 'stuck' \| 'missed' \| 'skipped'` | |
| `partialNote` | `string \| null` | User note when outcome is `partial` |
| `order` | `number` | Sorting within day |
| `updatedAt` | `string` | ISO-8601 |

### `FocusSession`
| Field | Type | Notes |
|---|---|---|
| `id` | `string` | |
| `missionId` | `string` | |
| `plannedSeconds` | `number` | |
| `accumulatedSeconds` | `number` | Persisted across pauses/reloads |
| `startedAt` | `number \| null` | Epoch ms while actively ticking |
| `status` | `'ready' \| 'active' \| 'paused' \| 'finished'` | |
| `outcome` | `'done' \| 'partial' \| 'stuck' \| null` | |
| `endedAt` | `string \| null` | ISO-8601 |

### `SyncQueueItem`
| Field | Type | Notes |
|---|---|---|
| `id` | `string` | |
| `entity` | `'user' \| 'camp' \| 'mission' \| 'session'` | |
| `entityId` | `string` | |
| `operation` | `'upsert' \| 'delete'` | |
| `payload` | `unknown` | |
| `createdAt` | `string` | ISO-8601 |
| `synced` | `boolean` | |
