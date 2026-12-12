# Phase 15 — Premium emerald neon and subtle violet

Date: 2026-12-12 (Asia/Calcutta)

## Audit and scope

Inspected existing shared SCSS tokens, header, cards, controls, page styles, diagrams, routes and browser coverage, alongside the repository's architecture, design, content, security, blueprint and implementation status documents. The existing Angular app implements the features through Phase 14 with one dark theme. It has no light-theme switch to preserve. Local styles include illustration colors and semantic diagram categories. The owner's latest brief supersedes the earlier 90/8/2 direction with an approximate 75/20/5 dark/emerald/violet visual balance. No reference image was available with the text attachment.

## Design and final tokens

Existing token names were retained; no parallel theme system was created.

| Token | Value |
| --- | --- |
| canvas | #080d12 |
| surface | #10191f |
| surface-raised | #152128 |
| accent | #00e5a0 |
| accent-hover | #34f5b5 |
| accent-soft | #103b30 |
| violet | #8b5cf6 |
| accent-secondary (readable violet) | #d2a3ff |
| text | #f1f5f9 |
| text-muted | #b2b2bc |
| border | emerald at 14% |
| border-strong | emerald at 45% |
| control-border | #6c6c78 |
| green-glow / violet-glow | emerald at 12% / violet at 8% |

Muted text remains lighter than the brief's initial suggestion to retain readability. Final contrast calculations are in DESIGN_SYSTEM.md. Proportions are visual targets, not measured pixel percentages.

## Shared improvements

Quiet emerald and violet radial atmosphere; emerald hero emphasis with a restrained text glow; translucent slate navigation with emerald active links; shared Bento and project card illumination and 3px elevation; emerald button hover glow; emerald architecture connections with matching arrows. Existing semantic diagram categories and textual legends remain available. Feature pages inherit the shared surfaces, borders, controls and text tokens. Selected illustration details use violet without changing primary CTAs or headings.

## Animation, accessibility and performance

Existing entrance animations and reduced-motion handling are retained. Card transitions are 250ms; no new looping animations, data-flow effects or JavaScript animation dependencies were added. Mobile and reduced-motion overrides suppress card/button elevation and page gradients. Keyboard focus remains visible. Header blur is limited to the navigation surface. No layout dimensions, route loading behavior, SSR guards or dependencies changed.

## Modified files

- frontend/src/styles.scss
- frontend/src/app/shared/ui/_ui.scss
- frontend/src/app/shared/layout/site-header.component.scss
- frontend/src/app/features/home/home.page.scss
- frontend/src/app/features/lab/lab.page.scss
- frontend/src/app/features/case-studies/architecture-diagram.component.scss
- frontend/e2e/neon-theme.spec.ts
- docs/DESIGN_SYSTEM.md, docs/ARCHITECTURE.md, docs/PORTFOLIO_BLUEPRINT.md, docs/IMPLEMENTATION_STATUS.md
- This report and Phase 15 screenshots.

The pre-existing frontend/angular.json edit is untouched. The earlier PHASE_15_VISUAL_REFINEMENT.md describes the superseded interim design.

## Verification

Lint, TypeScript check and all 5 unit tests passed. Production build passed, prerendering 13 routes without budget warnings. Browser results are recorded below. Initial browser execution had five failures caused by the unavailable local backend; it was started and the suite rerun.

## Screenshot references

Before: screenshots/phase-15-before-home-desktop.png, phase-15-before-home-mobile.png, phase-15-before-lab-desktop.png.

After: screenshots/phase-15-neon-home-{375,390,768,1280,1440}.png. These are actual application captures, not generated project evidence.

## Boundaries and limitations

No business logic, backend contract, database schema, route, claim, case study narrative, metadata or publication restriction was changed. No packages were selected or installed. No commit, push or deployment was performed. Live external provider delivery and generation remain outside this visual verification; browser tests use existing offline/unavailable/mocked paths where configured. Full element-by-element accessibility certification and device performance benchmarking were not performed.

## Final browser results

All 41 tests passed after starting the local backend. The new matrix checks all 13 existing routes at 375, 390, 768, 1280 and 1440px (65 combinations): no document overflow, uncaught page errors or hydration errors were detected. Existing tests passed for keyboard navigation, reduced motion, accounting, WebSocket exchanges, API interactions, assistant, agent, case study diagrams, professional integrations and SEO. Intentional WebSocket disconnects emitted development-proxy ECONNRESET/EPIPE messages; a clean proxy log is not claimed. Other console messages are not exhaustively asserted. Historical screenshot files were restored, with new captures saved as phase-15-after-* and phase-15-neon-home-*.
