# Architecture Specification — Life Camp

**Status:** Phase 1 baseline (provider-agnostic, offline-first)

## High-Level Layers

```mermaid
flowchart TD
    UI["UI Layer (React + TypeScript + Tailwind RTL)"]
    Store["State & Timer Persistence (Zustand + localStorage)"]
    Contracts["Service Contracts (src/services/contracts.ts)"]
    Local["Local Offline-First Adapter (src/services/localAdapter.ts)"]
    Cloud["Future Cloud Adapter (Firebase Auth + Firestore / REST API)"]
    AI["AI Provider Adapter (src/services/aiAdapter.ts)"]

    UI --> Store
    Store --> Contracts
    Contracts --> Local
    Contracts -.-> Cloud
    Contracts --> AI
```

## Key Design Principles
1. **Persian-first, RTL-native:** `lang="fa-IR" dir="rtl"`, Vazirmatn font bundled locally via `@fontsource/vazirmatn` for offline reliability, logical CSS properties only (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`).
2. **Offline-first execution:** Cached missions, camp state, and active focus timer survive network loss and page refreshes. Timer state stores `startedAt` and `accumulatedSeconds` rather than relying on fragile intervals alone.
3. **Provider-agnostic backend & auth:** UI never imports Firebase, Supabase, or REST SDKs directly. All auth, camp, mission, session, and AI operations pass through `AuthService`, `DataRepository`, and `AIService`.
4. **User agency guardrail:** `AIService` produces structured proposals (`MakeEasierProposal`, `ScheduleAdjustmentPreview`). No mission or schedule is mutated until the user explicitly confirms.
5. **Mobile-first shell:** On desktop viewports the app renders inside a `390×844` mobile frame with safe-area padding; on mobile viewports it renders full-bleed (`100dvh`). Ready for PWA packaging or Capacitor wrapping for iOS/Android.

## Authentication Strategy
- Default Phase 1 entry supports both **guest local mode** (immediate usability for UX validation) and a structured **+98 Phone + OTP** flow (supports Persian/Latin digit input, normalized E.164 storage, bidi isolation for phone/OTP runs).
- Email/Google sign-in can be added to the same `AuthService` interface when connecting a live cloud provider (e.g., Firebase Auth).
- Phone/SMS provider selection remains `Open` in [DECISIONS.md](../../DECISIONS.md).

## Sync Strategy (Phase 2+)
- Every local write appends an idempotent mutation record to `sync_queue`.
- On reconnect (`navigator.onLine`), queued mutations are replayed in order with client timestamps (`updatedAt`).
- Conflicts favor explicit user resolution when both client and server modified the same mission schedule; completed sessions merge additively.
