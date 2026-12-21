# Google Stitch — Design Brief & Generation Order

## Copy/paste master brief (English instructions; **Persian UI only**)

You are a senior mobile product designer skilled in Persian-first RTL UX, ADHD-sensitive interaction design, accessibility and design systems.

Design **Life Camp**, a coherent **native mobile iOS/Android** application, not a website. It is an AI-assisted life execution system for adults with task initiation, planning and time-management difficulties. The value is not an AI chatbot: it gives users **one feasible next mission**, supports focus sessions and recovers gracefully when the plan breaks. This is not a medical diagnosis/treatment app.

**Hard requirements:** EVERY user-facing string is natural Persian (fa-IR), EVERY screen and component is designed **RTL-native**, not merely mirrored from LTR. Right-edge is logical start. Bottom navigation physical right→left: «امروز» | «برنامه» | «ثبت» | «پیشرفت». Correct mirrored directional arrows but do not mirror play/pause/clock. Display Persian numerals, Jalali dates, Saturday-first week; 24-hour digital clock with correct bidi isolation. Use Vazirmatn. Never output English UI labels or Lorem Ipsum. Use realistic sample user «آرش» and camp «نظم دوباره».

Visual direction: calm mature warm minimalism; background #F7F8F5, primary #426B57, white surfaces, readable dark text. 390×844 reference viewport, 20px horizontal padding, ≥48px targets, accessible contrast, generous whitespace, dynamic Persian typography, one dominant primary CTA per screen. Component-based, not disconnected mockups. Do not add chat tab, dense dashboards, punitive streaks or unrelated features.

Product logic:
- Camp → Goal → Mission → Focus Session.
- Main Today card shows one mission, duration, first step; start, «ساده‌ترش کن», «الان نه».
- Timer state is separate from task completion. At timer end ask whether done, partial, needs time, or couldn't start.
- Make it easier creates a tiny step while preserving parent mission work.
- Missed missions trigger neutral recovery, not shame.
- AI-suggested replanning must show a before/after preview and require confirmation; hard deadlines and fixed commitments cannot change silently.
- Offline mode retains cached missions and timer. Design loading/empty/error/retry variants.

Use these files as normative references: `docs/product/PRD.md`, `docs/design/UX-SPECIFICATION.md`, `docs/design/USER-FLOWS.md`, `docs/design/EDGE-CASES.md`, `docs/design/SCREEN-INVENTORY.md`, `docs/design/RTL-LOCALIZATION.md`, `docs/design/DESIGN-SYSTEM.md`. **RTL-LOCALIZATION takes precedence.**

## Work in six passes; do NOT generate everything at once
1. **Foundation:** typography, navigation, spacing, buttons, mission cards, progress, bottom sheets and state variants in RTL.
2. **Core:** TDY-01, MSN-01, EXE-01–06. Show normal, partial, paused and completed variations.
3. **Recovery:** RCV-01–05; missed and low-energy states; return from absence.
4. **Onboarding:** ONB-01–12, one question at a time, editable camp preview.
5. **Capture + plan:** CAP-01–05 and PLN-01–05, Persian unstructured input, AI review, Jalali timeline.
6. **Progress + settings:** PRG, SET, SYS states; validate the full end-to-end flows.

## First design slice — 6 screens
1. Today: «روز ۳ از ۷», primary «یک پروژه برای پورتفولیو انتخاب کن», «۱۵ دقیقه», button «شروع مأموریت».
2. Mission details: definition of done, concrete first step.
3. Focus session: big stable ۱۵:۰۰ timer, pause, finish, stuck.
4. Completion outcome: done / partial / more time / couldn't start.
5. Make it easier: micro-action «فایل پورتفولیو رو باز کن.»
6. Missed/replanning: proposed changes and explicit confirm/reject.

## Final quality audit
No dead ends, no competing CTAs, no mismatched mission states, no duplicated navigation, no LTR leakage, no broken Persian text, no invented time slots, no hidden hard-deadline edits; all critical actions have loading, empty/error and recovery paths.

**Stitch is a design-generation tool; manually inspect the output.** Do not assume prototype logic or localization is correct just because screens render.
