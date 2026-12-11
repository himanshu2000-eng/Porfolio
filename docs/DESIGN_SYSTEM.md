# Design system

Phase 2 implements a dark-first interface with a compact monogram, clear typography, restrained teal and indigo accents, technical linework, and spacious Bento layouts. It is an original visual system; no third-party product UI or unapproved project imagery is copied.

## Token source

`frontend/src/styles.scss` is the single source of color, spacing, typography and radius values. `frontend/src/tailwind.css` maps selected CSS variables into Tailwind v4 utility names without duplicating values. Component SCSS uses the CSS variables directly.

| Token | Value | Purpose |
| --- | --- | --- |
| `--color-canvas` | `#09090b` | Page background |
| `--color-surface` | `#111113` | Cards and panels |
| `--color-surface-raised` | `#18181b` | Controls and elevated panels |
| `--color-accent` | `#2dd4bf` | Primary actions and focus |
| `--color-accent-secondary` | `#818cf8` | Limited secondary emphasis |
| `--color-text` | `#fafafa` | Primary text |
| `--color-text-muted` | `#a1a1aa` | Secondary text |
| `--color-border` | `#27272a` | Decorative separators |
| `--color-control-border` | `#62626b` | Control boundaries with non-text contrast |
| `--radius-card` | `1.25rem` | Cards |
| `--radius-control` | `0.75rem` | Inputs and buttons |
| `--content-max` | `80rem` | Content measure |

The spacing scale uses `--space-1` through `--space-24` in quarter-rem increments where practical. Page gutters are fluid. The system font stack starts with Segoe UI Variable and falls back to platform sans-serif; code uses Cascadia Code or a platform monospace. No network font request is required.

## Contrast review

WCAG contrast ratios were calculated from the sRGB token values. Key pairings meet AA thresholds:

| Pairing | Ratio |
| --- | --- |
| Primary text on canvas | 19.06:1 |
| Muted text on canvas | 7.76:1 |
| Muted text on surface | 7.36:1 |
| Teal accent on surface | 10.13:1 |
| Indigo accent on surface | 6.32:1 |
| Dark button text on teal accent | 10.16:1 |
| Control border on surface | 3.12:1 |

A small system-map number initially measured 3.69:1 and was lightened to `#92989c`, producing 5.80:1 on its card background. Decorative card borders are intentionally subtler; interactive control boundaries use the separate control-border token. Contrast must be rechecked when future phases introduce new colors or images.

## Components and ownership

| Component | Location | Behavior |
| --- | --- | --- |
| Header and footer | `frontend/src/app/shared/layout/` | Desktop links, mobile disclosure navigation, internal routes and skip target |
| Bento grid/card | `frontend/src/app/shared/ui/` | 12-column desktop grid, two-column tablet, one-column mobile |
| Project card and skill badge | `shared/ui/` | Reusable presentation; project content remains approval-gated |
| Button and field directives | `shared/ui/` | Shared styles on semantic native controls |
| Dialog and tooltip | `shared/ui/` | Native modal dialog with focus return; hover and keyboard tooltip |
| Code block and terminal | `shared/ui/` | Labeled example code, copy feedback and static terminal transcript |
| Skeleton, empty and error states | `shared/ui/` | Reusable status patterns previewed in the lab |
| Home and lab pages | `frontend/src/app/features/` | Lazy-loaded feature pages, with locally filtered skills and planned modules |

## Responsive and interaction rules

- Desktop layouts use a 12-column Bento grid and three-column project or lab grids. At roughly 950px, Bento cards use two columns; at 620px and below, content stacks in a single reading column.
- Navigation changes to a disclosure menu below 850px. Escape closes the menu and restores focus to its trigger.
- Native `<dialog>` supplies modal semantics and Escape behavior. Closing restores focus to the opener. Tooltip visibility combines hover and focus state so one input mode cannot hide the other.
- Focus rings use the teal accent and remain visible on dark surfaces. Inputs have explicit labels; buttons and icon controls have accessible names.
- Router view transitions and page entrance motion are short and use opacity/translation only. `prefers-reduced-motion: reduce` removes their animation through CSS. Skeleton animation also stops under this preference.
- Each route has one main landmark and one level-one heading. The skip link reaches `#main`.

## Visual review artifacts

The Phase 2 Playwright suite captures home and lab screenshots at desktop (1440×900), tablet (820×1180), and mobile (390×844), plus a mobile dialog view. See [the Phase 2 report](reports/PHASE_02_IMPLEMENTATION_REPORT.md) and `docs/reports/screenshots/`.

## Phase 3 profile presentation

The hero gives the supplied professional headline priority, with four actions that resolve to the selected-work section, Engineering Lab, an accessible missing-resume notice, and an on-page contact notice. The profile section pairs a concise professional summary with a single-entry current-role timeline; unknown employment dates are visibly marked for review. Eight skill categories use pressed-state buttons and a live description panel, with professional, portfolio-demo and review context labels. All supplied profile facts and skill descriptions come from `frontend/src/app/content/portfolio-content.ts`.

## Phase 4 case study presentation

The case study index reuses project cards and adds pressed-state domain filters with an announced result count. Detail pages use a large project heading, a visible evidence-status note, a desktop table of contents and a single-column mobile reading order. Supplied topics appear in a compact inventory. Unsourced narrative sections share a distinct pending-evidence panel; the screenshot area explicitly states that no approved images are available. The related demo panel labels its destination as a separate, planned synthetic portfolio experience.

## Phase 5 diagram interaction

Diagram nodes use native buttons with pressed state and visible focus. The scrollable viewport accepts keyboard focus on narrow screens; the full node and flow text alternative remains available in a disclosure below each view. Zoom is limited to 75–150% with a reset action. Semantic colors identify clients, services, data and boundaries, with the same categories written in the legend. Screenshot lightboxes use native `dialog`, include labels and captions, and restore focus to the opening thumbnail.

## Phase 6 accounting interface

The accounting page uses semantic forms and labeled inputs, document, journal, chart of accounts, trial-balance and profit-and-loss tables with captions and column or row headers. Long tables scroll inside their own viewport on mobile. Request failures are announced with an alert; busy state is announced with a status message and disables mutation controls. The synthetic-data and educational limits are visible before the forms.
