# Life Camp Design System — Draft

## Brand
Calm, structured, intelligent, mature, warm minimalism. Avoid childish game aesthetics and clinical UI.

## Proposed palette (to validate)
| Token | Hex |
|---|---|
| Primary | #426B57 |
| Primary soft | #E4EFE8 |
| Background | #F7F8F5 |
| Surface | #FFFFFF |
| Text primary | #202923 |
| Text secondary | #56645B |
| Border | #DFE5DF |
| Success | #287A50 |
| Warning | #946018 |
| Error | #B83B3B |

Test *actual* text/background combinations for WCAG 2.2 AA contrast.

## Typography
Primary **Vazirmatn** (or licensed IRANSansX); Persian first; no artificial letter spacing. Proposed:
Display ۳۲/۴۸ Bold; H1 ۲۸/۴۲ Bold; H2 ۲۴/۳۶ Bold; H3 ۲۰/۳۲ SemiBold; Body L ۱۸/۳۰; Body ۱۶/۲۸; Body S ۱۴/۲۴; Caption ۱۲/۲۰; CTA ۱۶/۲۴ SemiBold; Timer ۵۶/۷۲ tabular if supported.
Support accessible font scaling and line wrapping.

## Layout
Reference viewport 390×844 px; safe areas; 20 px side padding; 8px spacing base with 4,8,12,16,20,24,32,40,48,64; touch targets ≥48×48 px. Radii 8/12/16/24/full.

## Components
Button (primary/secondary/tertiary/icon), field, textarea, search, radio, checkbox, switch, chip, badge, mission card, goal card, timer, progress indicator, timeline item, calendar cell, header, bottom nav, bottom sheet, dialog, snackbar, empty/skeleton/error. Variants: default, selected, pressed, focused, disabled, loading, error, completed, paused.

## RTL
Use logical start/end, RTL Auto Layout. Full details in [RTL-LOCALIZATION](RTL-LOCALIZATION.md).

## Content hierarchy
One dominant CTA per screen. Focus mode removes global nav. Show up to two 'next' missions on Today. Prefer progressive disclosure over dense dashboards.

## Bottom sheets
RTL content, handle, title, concise body, one primary action and differentiated secondary actions. Safe-area support and confirmation before losing unsaved or destructive data.

## Motion
Subtle, optional and respectful of reduced-motion settings; no urgent flashing or punitive streak celebrations.

**Design decisions remain hypotheses** until validated in realistic screens.
