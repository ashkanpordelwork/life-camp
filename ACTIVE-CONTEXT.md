# Active Context — 2026-12-21

## Current objective
Create a cohesive **Persian RTL mobile UI** using Google Stitch based on the design documents in this repo.

## Non-negotiable
All user-facing UI Persian, full RTL layout including bottom navigation, icon semantics, Jalali date display, Persian digits, correct bidi runs. Native mobile, not responsive web masquerading as an app.

## Immediate sequence
1. Feed Stitch `docs/design/STITCH-BRIEF.md` and relevant references.
2. Generate design foundations (tokens, RTL components).
3. Generate 6-screen core slice and manually check navigation and content.
4. Validate recovery and rescheduling interactions.
5. Only after coherent core: expand onboarding, plan, capture, progress.
6. Conduct real moderated usability sessions; do not treat simulated personas as user research.

## Key unresolved risks
Whether strict deadlines increase pressure, realistic daily mission capacity, seven-day camp appeal, AI provider privacy/accessibility and cost, accessibility of generated RTL components.

## Next handoff
When Stitch screens are ready, audit against `docs/design/SCREEN-INVENTORY.md`, `USER-FLOWS.md` and `RTL-LOCALIZATION.md`.
