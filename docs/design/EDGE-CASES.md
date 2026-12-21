# Edge Cases & Expected UX

| Situation | UX / system expectation |
|---|---|
| No goals | Optional example or manual capture, no forced AI |
| No availability today | Rest/empty state, don't invent free time |
| Vague goal | One focused clarification |
| Mission too long | Split or propose new feasible window |
| Overlapping tasks | Prevent conflict and propose alternatives |
| Impossible fixed deadline | Explain and ask for trade-off |
| User completes early | Offer break or next mission |
| Timer hits zero | Ask actual outcome; no auto-completion |
| Partial completion | Persist progress, reschedule unfinished portion |
| User can't start | Suggest micro-step / rest; no shame |
| Repeated deferrals | Suggest reducing or questioning priority |
| User loses focus / app closes | Restore elapsed timer via persisted timestamps |
| Restart or crash | Resume recoverable session state |
| Multi-day inactivity | No avalanche of missed tasks; recovery preview |
| Changed time zone | Preserve real timestamps, review absolute commitments |
| Changed work hours | Revalidate future flexible missions |
| Low energy | Propose lighter plan, require confirmation |
| All done | Completion state, not artificially generated busywork |
| AI timeout/malformed response | Safe fallback; no corrupt saves |
| AI invents a deadline | Reject unconfirmed hard deadline |
| AI offline | Existing plan, manual actions and timer still work |
| Duplicate capture | Suggest merge; do not silently discard |
| Denied notifications | Complete function with in-app view |
| Quiet hours | Do not send disruptive reminders |
| Multiple reminders after rescheduling | Cancel obsolete reminders |
| Goal deletion impacts missions | Show impact, explicit confirmation |
| Accidental completion | Undo action |
| Camp paused | Pause notifications, preserve records |
| Delete account | Confirmation and data handling explanation |
| Sensitive capture | Minimal provider sharing, user deletion control |
| Long Persian title | Wrapping, no cropped critical CTA |
| Persian + English mixed | Bidi isolates for emails, URLs and codes |
| Persian numerals in phone field | Normalize input, preserve digit sequence |
| Iranian date boundary / Nowruz | Correct Jalali rendering |
| Large accessibility font | Reflow, not clip |
| RTL directional arrow | Mirror semantic arrows only |
| No API budget / rate-limited | Manual fallback, controlled retry |
| Two-device edits | Conflict resolution, avoid data loss |

## Safety
No ADHD diagnosis or treatment claims. Not a substitute for professional care. Deadline intensity is a user-configurable experiment, never a punishment mechanism.
