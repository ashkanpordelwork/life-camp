# Screen Inventory — v0.1

**Legend:** P0 = MVP, P1 = later. Every screen is Persian RTL, with appropriate loading/empty/error variants. Avoid duplicate full-screen frames when a component variant suffices.

| Group | ID | Screen | Priority |
|---|---|---|---|
| Auth | AUTH-01 | Sign in / login | P0 |
| Auth | AUTH-02 | Create account | P0 |
| Auth | AUTH-03 | Verification | P0 |
| Auth | AUTH-04 | Auth error | P0 |
| Onboarding | ONB-01 | Welcome | P0 |
| Onboarding | ONB-02 | Product introduction | P0 |
| Onboarding | ONB-03 | Challenges | P0 |
| Onboarding | ONB-04 | Life areas | P0 |
| Onboarding | ONB-05 | Availability | P0 |
| Onboarding | ONB-06 | Intensity | P0 |
| Onboarding | ONB-07 | Focus preferences | P0 |
| Onboarding | ONB-08 | Brain dump | P0 |
| Onboarding | ONB-09 | AI clarification | P0 |
| Onboarding | ONB-10 | Plan generation | P0 |
| Onboarding | ONB-11 | Camp preview | P0 |
| Onboarding | ONB-12 | Notification permission | P0 |
| Today | TDY-01 | Main today | P0 |
| Today | TDY-02 | Morning check-in | P0 |
| Today | TDY-03 | No missions | P0 |
| Today | TDY-04 | All completed | P0 |
| Today | TDY-05 | Missed mission | P0 |
| Today | TDY-06 | Low energy | P0 |
| Today | TDY-07 | Return from absence | P0 |
| Mission | MSN-01 | Mission detail | P0 |
| Mission | MSN-02 | Edit mission | P0 |
| Execution | EXE-01 | Ready to start | P0 |
| Execution | EXE-02 | Active session | P0 |
| Execution | EXE-03 | Paused | P0 |
| Execution | EXE-04 | Timer finished | P0 |
| Execution | EXE-05 | Completed | P0 |
| Execution | EXE-06 | Partial | P0 |
| Execution | EXE-07 | Stuck | P0 |
| Recovery | RCV-01 | Make it easier | P0 |
| Recovery | RCV-02 | Simplified mode | P0-lite |
| Recovery | RCV-03 | Reschedule | P0 |
| Recovery | RCV-04 | Skip confirmation | P0 |
| Recovery | RCV-05 | Rest | P0 |
| Plan | PLN-01 | Daily timeline | P0 |
| Plan | PLN-02 | Weekly overview | P0 |
| Plan | PLN-03 | Adjustment preview | P0 |
| Plan | PLN-04 | Scheduling conflict | P0 |
| Plan | PLN-05 | Empty plan | P0 |
| Capture | CAP-01 | Brain dump | P0 |
| Capture | CAP-02 | AI interpretation | P0 |
| Capture | CAP-03 | Clarification | P0 |
| Capture | CAP-04 | Schedule preview | P0 |
| Capture | CAP-05 | Inbox | P0 |
| Progress | PRG-01 | Dashboard | P0 |
| Progress | PRG-02 | Weekly insights | P0-lite |
| Progress | PRG-03 | Camp complete | P0 |
| Progress | PRG-04 | Next camp preview | P0 |
| Settings | SET-01 | Profile | P0 |
| Settings | SET-02 | Camp preferences | P0 |
| Settings | SET-03 | Availability | P0 |
| Settings | SET-04 | Notifications | P0 |
| Settings | SET-05 | Accessibility | P0 |
| Settings | SET-06 | Privacy / data | P0 |
| Settings | SET-07 | Pause camp | P0 |
| Settings | SET-08 | Account delete | P0 |
| System | SYS-01–06 | Loading / AI down / offline / error / retry / unsaved | P0 |

Design in slices: Today → Execute → Recover first; then onboarding, capture, plan, progress and settings.
