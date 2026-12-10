# UI/UX Design — Bike Maintenance Log

This directory contains the approved interactive HTML prototypes for Bike Maintenance Log. These designs serve as the visual reference for Phase 4 of development and document the intended appearance and interaction patterns of the application.

The prototypes are design references, not production application code. Sample records, amounts, dates and simulated interactions are illustrative.

## Viewing the designs

Open any HTML prototype in a modern web browser. No build process or development server is required. An internet connection is required for prototypes that load fonts and icons from external CDNs.

The production application will bundle its fonts and icons locally and will not depend on these CDNs.

## Design principles

- Clean, consistent, light-theme interface.
- Clear visual hierarchy and readable typography.
- Predictable navigation and consistent interaction patterns.
- Minimal visual clutter, with emphasis on maintenance and expense information.
- Offline-first operation without an account requirement.
- Accessible controls and informative feedback.

## Screen coverage

| Area | Designs |
| --- | --- |
| Home | Dashboard and maintenance overview |
| Garage | Bicycle overview, edit bicycle, add distance and confirmation |
| Components | Component details, editing and replacement |
| Service | Record service and service history |
| Expenses | Expense list, add/edit expense, expense details and deletion confirmation |
| Reports | Annual expense report |
| Settings | Preferences and maintenance intervals |
| Maintenance | Individual reminder details |
| Application information | About, privacy policy, licenses list and individual license details |
| Onboarding | Welcome, currency, maintenance intervals and summary |
| Startup | Initialization error and retry/loading state |

## Design system

### Color palette

| Token | Color | Usage |
| --- | --- | --- |
| Background | `#F4F7FB` | Screen background |
| Surface | `#FFFFFF` | Cards and footers |
| Primary | `#2563EB` | Actions, active states and key metrics |
| Primary dark | `#1D4ED8` | Segmented action icon backgrounds |
| Accent | `#60A5FA` | Supporting blue accents |
| Text | `#182B42` | Primary content |
| Strong text | `#101828` | Prominent headings and form labels |
| Secondary text | `#64748B` | Descriptions and supporting information |
| Primary muted | `#EFF6FF` | Icon containers and highlighted surfaces |
| Primary track | `#DBEAFE` | Progress tracks and active navigation backgrounds |
| Divider | `#E8EEF5` | Card separators |
| Input background | `#F8FAFC` | Form controls |
| Input border | `#CBD5E1` | Form control outlines |
| Warning | `#E5A33D` | Maintenance warning indicators |
| Warning text | `#A16207` | Warning labels |
| Warning surface | `#FFFBEB` | Warning notices |
| Danger | `#DC2626` | Overdue states, destructive actions and required markers |
| Danger surface | `#FEF2F2` | Destructive and error surfaces |

Status colors must be accompanied by meaningful text or icons. Contrast must be verified during implementation; this palette is not a completed accessibility audit.

### Typography

[Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) is the primary interface font. [Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans) is used for currency symbols to ensure glyph coverage.

| Element | Typical size | Weight |
| --- | --- | --- |
| Main screen title | 24 sp | SemiBold (600) |
| Secondary screen title | 21 sp | SemiBold (600) |
| Onboarding heading | 22–25 sp | Bold (700) |
| Section heading | 18 sp | SemiBold (600) |
| Card title | 14–16 sp | Medium / SemiBold (500–600) |
| Form label | 14 sp | Bold (700) |
| Body text | 14 sp | Regular (400) |
| Supporting text | 12–13 sp | Regular (400) |
| Key metric | 28–36 sp | Bold (700) |
| Primary action | 16 sp | SemiBold (600) |
| Bottom navigation label | 10 sp | Regular (400) |

Sizes are reference values, not restrictions on system font scaling. Native system controls may use system typography.

### Iconography

Use [Phosphor Icons](https://phosphoricons.com/) in the Regular weight throughout the application. The intended React Native library is `phosphor-react-native`. Avoid mixing icon libraries. The custom cyclist illustration in the distance-entry control is an intentional exception.

### Layout and components

- Screen horizontal padding: typically 16 dp.
- Cards: white surface, 12 dp corner radius, approximately 14 dp internal padding and subtle shadow.
- Reference web shadow: `0 4px 8px rgba(24, 43, 66, 0.16)`; adapt to native platform rendering.
- Section headings appear outside cards; content titles appear inside cards.
- Inputs use rounded 8 dp corners, a light background and a blue focused border.
- Required fields use red asterisks; optional fields use subdued text.
- Primary actions generally use 48–52 dp height and 8 dp corners. Segmented actions use a darker blue icon area where specified by the approved prototype.
- Onboarding actions use solid blue buttons with centered text and no icon.
- Secondary screens use a back arrow and omit the bottom tab bar.
- Main tabs: Home, Garage, Expenses, Reports and Settings.

## Interaction guidelines

Preserve the existing application behavior unless an approved design explicitly calls for a change. Use shared components for forms, dialogs, cards, navigation and status indicators.

- Confirm distance additions before saving; cancellation preserves the entered value.
- Confirm destructive expense deletion explicitly.
- Prevent duplicate submissions while saving.
- Keep currency selection permanent after onboarding; default fresh installations to USD.
- Allow maintenance intervals to be adjusted after onboarding.
- Display actual distance for overdue components while clamping the visual progress indicator to its track.
- Treat maintenance reminders as estimates, not guarantees of component condition or riding safety.
- Retry failed initialization without automatically resetting the database.
- Preserve original third-party license and notice text. Clearly distinguish dependency licenses from the application license.

## Accessibility

Accessibility is part of the implementation, not an optional visual mode.

- Support VoiceOver and TalkBack with appropriate labels, roles, states, values and hints.
- Respect system font scaling and allow content to wrap or reflow.
- Aim for touch targets of at least 48 × 48 dp, including hit areas around smaller icons.
- Do not communicate status through color alone.
- Provide accessible alternatives to gesture-based controls, including manual distance entry.
- Maintain logical reading and focus order, including modal focus and validation feedback.
- Respect reduced-motion preferences and hide decorative illustrations from screen readers.
- Use WCAG 2.2 AA contrast criteria as a reference and verify contrast during implementation.

Comprehensive accessibility and functional testing is planned for the dedicated testing phase.

## Implementation and maintenance

The approved HTML prototypes are the visual baseline for Phase 4. Implement the shared theme, bundled fonts, icons and reusable UI components before migrating individual screens.

Keep the prototypes separate from runtime application assets. Verify production packaging excludes design documentation before release.

When a design changes, update its corresponding prototype and this document where applicable. Git history records earlier revisions; retain the current approved version of each design in this directory.

## Licensing and external assets

The application is governed by the repository's [LICENSE](../../LICENSE). Third-party fonts, icons and software retain their respective licenses. Plus Jakarta Sans and Noto Sans use the SIL Open Font License; Phosphor Icons uses the MIT License. Include the applicable notices for bundled assets in the production application license registry.

## Status

Individual screen designs are approved. Shared UI states will be refined during implementation. The prototypes do not establish that the redesign has been implemented, tested or released. Backup and restore is planned separately for Phase 5, followed by comprehensive testing and release preparation in Phase 6.
