# Design system

Phase 15 keeps the original black and green foundation and adds purple only as a small supporting accent. The visual target is approximately 75% black/dark slate, 20% emerald and 5% violet; these are design proportions, not a measured pixel audit. Purple appears in small illustration details and keyboard focus while green remains the primary action and brand color. Muted text and control borders are lightened for at least 10% higher contrast in those representative pairings.

Phase 14 presents seven capability sections through the existing responsive Bento card component. The AI Engineering Lab card is explicitly labeled as a portfolio demonstration; professional focus cards retain their own context. The existing case-study diagram component now displays a classification label, with all public diagrams remaining conceptual. No screenshot, third-party mark or private diagram draft was added to the public interface.

Phase 2 implemented a dark-first interface with a compact monogram, clear typography, restrained teal and indigo accents, technical linework, and spacious Bento layouts. Phase 15 changes the secondary indigo emphasis to sparse purple highlights. It is an original visual system; no third-party product UI or unapproved project imagery is copied.

## Token source

`frontend/src/styles.scss` is the single source of color, spacing, typography and radius values. `frontend/src/tailwind.css` maps selected CSS variables into Tailwind v4 utility names without duplicating values. Component SCSS uses the CSS variables directly.

| Token | Value | Purpose |
| --- | --- | --- |
| `--color-canvas` | `#080d12` | Page background |
| `--color-surface` | `#10191f` | Cards and panels |
| `--color-surface-raised` | `#152128` | Controls and elevated panels |
| `--color-accent` | `#00e5a0` | Primary actions and brand accents |
| `--color-accent-secondary` | `#d2a3ff` | Sparse purple highlights and keyboard focus |
| `--color-text` | `#f1f5f9` | Primary text |
| `--color-text-muted` | `#b2b2bc` | Secondary text |
| `--color-border` | `rgb(0 229 160 / 14%)` | Decorative separators |
| `--color-control-border` | `#6c6c78` | Control boundaries with non-text contrast |
| `--radius-card` | `1.25rem` | Cards |
| `--radius-control` | `0.75rem` | Inputs and buttons |
| `--content-max` | `80rem` | Content measure |

The spacing scale uses `--space-1` through `--space-24` in quarter-rem increments where practical. Page gutters are fluid. The system font stack starts with Segoe UI Variable and falls back to platform sans-serif; code uses Cascadia Code or a platform monospace. No network font request is required.

## Contrast review

Final solid-color token ratios (decorative translucent borders are not control boundaries):

| Pair | Ratio |
| --- | --- |
| Primary text on canvas | 17.80:1 |
| Muted text on surface | 8.46:1 |
| Emerald on surface | 10.77:1 |
| Violet highlight on surface | 8.83:1 |
| Button text on emerald | 11.45:1 |
| Control border on surface | 3.43:1 |

Violet atmosphere uses #8b5cf6 at low opacity; readable violet details use #d2a3ff. Mobile and reduced-motion styles remove card elevation and decorative page gradients.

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
- Global focus outlines use the purple secondary accent and remain visible on dark surfaces; focused inputs retain their green border and glow. Inputs have explicit labels; buttons and icon controls have accessible names.
- Router view transitions and page entrance motion are short and use opacity/translation only. `prefers-reduced-motion: reduce` removes their animation through CSS. Skeleton animation also stops under this preference.
- Each route has one main landmark and one level-one heading. The skip link reaches `#main`.

## Visual review artifacts

The Phase 2 Playwright suite captures home and lab screenshots at desktop (1440×900), tablet (820×1180), and mobile (390×844), plus a mobile dialog view. See [the Phase 2 report](reports/PHASE_02_IMPLEMENTATION_REPORT.md) and `docs/reports/screenshots/`.

## Phase 3 profile presentation

The hero gives the supplied professional headline priority, with four actions that resolve to the selected-work section, Engineering Lab, an accessible missing-resume notice, and an on-page contact notice. The profile section pairs a concise professional summary with a single-entry current-role timeline; unknown employment dates are visibly marked for review. Eight skill categories use pressed-state buttons and a live description panel, with professional, portfolio-demo and review context labels. All supplied profile facts and skill descriptions come from `frontend/src/app/content/portfolio-content.ts`.

## Phase 4 case study presentation

The case study index reuses project cards and adds pressed-state domain filters with an announced result count. Detail pages use a large project heading, a visible evidence-status note, a desktop table of contents and a single-column mobile reading order. Supplied topics appear in a compact inventory. Unsourced narrative sections share a distinct pending-evidence panel; the screenshot area explicitly states that no approved images are available. The related demo panel labels its destination as a separate synthetic portfolio experience.

## Phase 5 diagram interaction

Diagram nodes use native buttons with pressed state and visible focus. The scrollable viewport accepts keyboard focus on narrow screens; the full node and flow text alternative remains available in a disclosure below each view. Zoom is limited to 75–150% with a reset action. Semantic colors identify clients, services, data and boundaries, with the same categories written in the legend. Screenshot lightboxes use native `dialog`, include labels and captions, and restore focus to the opening thumbnail.

## Phase 6 accounting interface

The accounting page uses semantic forms and labeled inputs, document, journal, chart of accounts, trial-balance and profit-and-loss tables with captions and column or row headers. Long tables scroll inside their own viewport on mobile. Request failures are announced with an alert; busy state is announced with a status message and disables mutation controls. The synthetic-data and educational limits are visible before the forms.

## Phase 7 real-time interface

The real-time page presents two semantic client regions side by side on wide screens and stacked on narrow screens. Each has visible connection and health state, labeled synthetic-message selection, send/typing/disconnect/reconnect controls, message state and an explicit read action. A bounded event log displays outgoing and incoming JSON payloads as text. The measurement explanation distinguishes observed browser timing from the deliberate local disconnect. Status and typing updates use short text labels; controls use native buttons and selects.

## Phase 8 API playground interface

The API page pairs a fixed endpoint explorer and labeled request editors with response panels. Native select and textarea controls support keyboard use; status and error text describe outcomes without relying on color. The response displays HTTP status, browser-measured elapsed time, headers and formatted body. Presets explain the expected operation, while the accounting guide orders the session and document calls. On narrow screens the panels stack and long code content scrolls within its panel. The cURL control copies the currently selected request with a local cookie jar for the accounting examples.

## Phase 9 assistant interface

The assistant page uses one labeled question field, preset buttons, and keyboard-operable retrieval and event-stream controls. A persistent mode notice distinguishes live grounded generation from offline keyword examples. The response area names refusals and unavailable states in text. The inspection disclosure shows linked source titles, excerpts, score type, score interpretation and retrieval duration. The two columns stack on narrow screens; excerpts wrap without page overflow. No private prompt or hidden reasoning is displayed.

## Phase 10 agent trace interface

The agent page separates manual tool inspection from provider-selected execution with explicit radio labels and a persistent availability notice. The tool picker displays the validated input schema and editable JSON arguments. The result panel lists observable tool names, statuses, sanitized arguments, structured results, per-call duration and the final grounded summary. Native controls have labels and keyboard access; long JSON scrolls within panels, and the columns stack on mobile. The UI never shows hidden prompts or private reasoning.

## Phase 11 recruiter paths

The header and footer expose GitHub and contact routes. The homepage adds direct approved GitHub and LinkedIn links, a public-repository path near the work section and a clear recruiter call to action. `/github` groups an automatically selected recent trio and the full returned public list, showing descriptions, language and update date with a visible stale/unavailable state. `/connect` separates verified professional links and resume availability from a labeled contact form, privacy copy and delivery status. Both pages use the shared dark tokens, semantic headings, keyboard-friendly links and controls, and stacked mobile layouts. Resume view/download actions appear only after an approved versioned file is configured.

## Phase 12 visual and metadata review

The production build prerenders route text, headings and metadata while keeping Angular feature chunks lazy. Desktop, tablet and mobile browser captures review the current home Bento grid, Engineering Lab layout and narrow architecture view. Existing keyboard, mobile menu, diagram zoom/text alternative and reduced-motion checks remain part of the full browser suite. The interface has no raster images to compress or resize; the only shipped image is a small SVG favicon. Case study drafts remain visibly evidence-gated and marked `noindex` until publication approval.
