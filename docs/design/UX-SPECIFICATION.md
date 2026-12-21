# UX Specification — Life Camp (v0.1)

**Normative:** Entire experience is mobile, **fa-IR and native RTL**. Read [RTL-LOCALIZATION](RTL-LOCALIZATION.md) first.

## IA
Bottom nav physical order **right → left**: امروز، برنامه، ثبت، پیشرفت. Profile/settings from top. No AI chat tab.

## Models and states
Camp → goal → mission → session.
Mission: `captured → unscheduled → scheduled → ready → in_progress ↔ paused → completed / partial`; unfinished can be deferred, missed or cancelled. Partial work is retained and can be rescheduled. Timer state is separate from mission completion.

## Main screen: Today
- Header: Persian date, avatar, camp day (e.g., «روز ۳ از ۷»).
- One primary mission: life area, concrete title, estimated duration, proposed execution window, first step.
- Primary: «شروع مأموریت».
- Secondary: «ساده‌ترش کن»; tertiary «الان نه».
- Up next: maximum two missions; link to full plan.
- Subtle daily progress; entry «امروز کارها برام زیاده».
- Variants: no missions, all completed, missed, low energy, inactive return.

## Mission detail
Title; why it matters (optional); definition of done; duration; first concrete step; dependencies; execution window. Actions: Start, make easier, reschedule, edit.

## Execution
Ready/start → immersive timer with mission + current step → pause/resume or finish → ask actual outcome:
- «کامل انجام شد»
- «بخشی از کار انجام شد»
- «زمان بیشتری می‌خوام»
- «نتونستم شروع کنم»

Timer end must **not** auto-complete mission.
Partial: save progress; +۵/+۱۰ دقیقه, continue later or break down. Stuck: smaller step and a no-pressure exit. Completed: calm feedback, next mission or break.

## Recovery
«ساده‌ترش کن»: AI proposes tiny executable action while preserving parent mission. Parent completes only when its actual definition of done is met.
«حالت سبک»: hide backlog, present one tiny feasible step or rest; changes to remaining day require user confirmation.
Missed: neutral status, options to reschedule, reduce, defer or cancel. No punitive messaging.

## Onboarding
Welcome → benefits → challenges → life areas → availability/irregular commitments → intensity → focus duration → brain dump → AI clarification (max 3 essential questions) → loading → editable camp preview → optional notification permission → Today.
Skips supported for optional questions. User cannot be forced to permit notifications or disclose diagnosis.

## Planning
Daily vertical timeline: fixed appointments vs flexible missions/breaks. Weekly overview with **Saturday rightmost**, Friday leftmost. Edit/skip/reschedule/add. Proposed AI adjustment uses before/after preview and **explicit confirmation**.
Hard external deadlines are never silently changed; soft windows are adjustable. Respect buffer, rest and dependencies. Impossible schedules display conflicts, not fake feasibility.

## Capture
Unstructured Persian text → AI interpretation → editable detected goals/tasks/deadlines → ask needed clarification → schedule proposal → confirm or save unscheduled. Never auto-add uncertain or invented deadlines.

## Progress
Camp day, completed missions, time spent, progress by life area, evidence-based insights, optional daily reflection, end-of-camp next-camp decision. Avoid punitive streaks and competitive leaderboards.

## Notifications
Opt-in, configurable frequency and quiet hours, snooze ۵/۱۵/۳۰ دقیقه or later. Neutral copy; hide sensitive details on lock screen by default. Deep-link to relevant mission and prevent duplicate reminders after replanning.

## Offline / error
Cached day and local timer usable without network. AI unavailable → manual edit/capture plus retry; keep existing plan. Preserve unsaved/partial state. All async actions require loading, retry and failure variants.

## Usability bar
Single dominant CTA per screen; concrete microcopy, low information density, consistent RTL navigation, readable Persian type, accessible targets, reduced motion, no unexpected loss of progress. See [Screen Inventory](SCREEN-INVENTORY.md).
