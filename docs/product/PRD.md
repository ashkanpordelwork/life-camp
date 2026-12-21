# Life Camp — Product Requirements Document (v0.1)

**Status:** Draft, hypotheses not yet validated. **Platform:** iOS & Android mobile. **Primary UI:** Persian, native RTL.

## Vision
Life Camp is an AI-assisted **life execution system**: it reduces the burden of planning and choosing by turning responsibilities into small, time-bound missions and helping users recover when a plan breaks.

**Promise:** «هر بار، فقط یک قدم.»

## Problem / JTBD
People with ADHD or executive-function difficulties may know what they need to do yet struggle with starting, prioritizing, estimating duration, switching, remembering and finishing. Conventional productivity tools often demand more planning than these users can sustain.

**Primary JTBD:** When responsibilities feel overwhelming, help me discover and start one feasible next action without first building a complex organizational system.

Supporting jobs:
1. Convert ambiguous goals into executable steps.
2. Make starting easier through tiny first actions.
3. Adapt to available time and energy.
4. Recover from a missed task without shame or an ever-growing backlog.
5. Preserve agency to reject, edit or postpone suggestions.

## Audiences
- Primary: Adults (18+) with ADHD or self-reported executive functioning difficulties and multiple responsibilities.
- Secondary: People repeatedly abandoning productivity apps because maintaining them becomes work.
- Excluded: Clinical diagnosis/treatment, enterprise team-project management.

**Do not require an ADHD diagnosis or collect medical history as an onboarding prerequisite.**

## Principles
1. Execution > organization.
2. One dominant actionable mission at a time.
3. Progressive disclosure; minimal choices.
4. Adaptive structure; respect fixed commitments.
5. No punitive streaks or shame.
6. User remains in control of AI-suggested changes.
7. Rest is legitimate; avoid over-scheduling.
8. Persian-first RTL-native across the whole experience.

## Product model
- **Camp / کمپ:** structured time period (initial hypothesis: 7 days).
- **Goal / هدف:** desired outcome.
- **Mission / مأموریت:** specific action with definition of done, duration and optional deadline.
- **Session / جلسه تمرکز:** timed work interval associated with a mission.
- **Check-in / بررسی وضعیت:** short user feedback about energy/workload.

Hierarchy: Camp → Goals → Missions → Sessions. A goal can span multiple camps; a mission may take multiple sessions.

## Life areas
کار، پروژه‌های شخصی، ورزش و سلامتی، یادگیری، خانه، روابط، کارهای روزمره، استراحت.

## Core loop
Capture goals → learn constraints → suggest camp → user reviews → recommend next mission → start session → collect outcome → adjust plan → repeat.

## Camp intensity — initial hypotheses
- سبک: ≤3 missions/day, shorter sessions.
- متعادل: ≤5 missions/day.
- ساختاریافته: ≤7 missions/day, clearer windows/check-ins.
- Default 20% unscheduled buffer. These caps are **experiments**, not clinical recommendations or verified user needs.

## Product requirements
**Onboarding:** progressive challenges, life areas, availability, intensity, focus preferences, unstructured brain dump, targeted AI clarification, preview, optional notifications.
**Today:** one visually dominant mission; short step; duration; one CTA; up to two upcoming items; light progress.
**Execute:** ready/start, timer, pause/resume, finished/partial/more time/couldn't start; timer ≠ completion.
**Recover:** make it easier, reschedule, rest, simplified mode, return after absence.
**Plan:** daily timeline and Saturday-first weekly calendar; differentiate immutable commitments from flexible windows.
**Capture:** unstructured Persian text → structured editable suggestions → confirmation → schedule or inbox.
**Progress:** meaningful accomplishments, camp summary, self-reported pressure, no punitive gamification.
**Settings:** availability, reminders, accessibility, privacy, pause camp, account deletion.

## AI and deterministic logic
Use AI for parsing brain dumps, breaking down goals, suggesting first steps, priorities, workload adjustments and recovery plans. App/backend handles persistence, notifications, timers, permission checks, scheduling validation and confirmations. AI returns structured mission fields (title, action, definition of done, first step, estimated duration, life area, priority, deadline type, dependency, parent goal).

No clinical claims; minimize sensitive data sent to providers. AI is advisory, not an autonomous scheduler with permission to overwrite user's fixed plans.

## Non-goals for initial release
AI-first chat, community/social features, medical treatment, wearables, deep calendar integrations and enterprise collaboration.

## Research assumptions and risks
- Continuous deadlines may increase anxiety; distinguish hard vs soft windows.
- Users may reject a rigid seven-day format.
- Users may disengage if daily check-ins are repetitive.
- AI may hallucinate deadlines or create unrealistic workloads.
- Privacy and provider access constraints matter for Iranian users.

## Acceptance criteria
A user can enter an unstructured responsibility, receive an editable Persian plan, initiate one mission, pause/resume, record partial or complete progress, make it easier, miss a window and recover, and continue if AI is unavailable. All critical states and navigation must be RTL and accessible.

See [UX Spec](../design/UX-SPECIFICATION.md) and [RTL requirements](../design/RTL-LOCALIZATION.md).
