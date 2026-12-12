> Superseded by [the final neon implementation report](PHASE_15_NEON_THEME_IMPLEMENTATION_REPORT.md), following the latest attached brief.

# Phase 15 — Interim visual refinement (superseded)

Date: 2026-12-12 (Asia/Calcutta)

## Scope and decision

The owner clarified that the original black and green theme must remain dominant, with purple limited to a small supporting role. The target visual balance is approximately 90% black, 8% green, and 2% purple. This is a design target, not a measured pixel percentage. The first purple replacement attempt was corrected: original green tokens, buttons, glows, feature colors, and the favicon were restored.

Purple now appears in the small homepage location badge, an illustration glyph and signal bar, the middle node in shared project artwork, a lab illustration label, and global keyboard focus outlines. Green remains the primary action and brand accent. The existing dark canvas and surfaces remain unchanged.

Muted text and control borders were lightened for the earlier contrast request. WCAG sRGB contrast calculations:

| Pair | Before | After | Change |
| --- | ---: | ---: | ---: |
| Muted text on surface | 7.36:1 | 8.97:1 | +21.9% |
| Muted text on canvas | 7.76:1 | 9.46:1 | +21.9% |
| Control border on surface | 3.12:1 | 3.64:1 | +16.5% |
| Primary green on surface | 10.13:1 | 10.13:1 | Unchanged |
| Purple secondary accent on surface | — | 9.36:1 | New pairing |

Primary text remains 19.06:1 on canvas, already near the 21:1 maximum. No dependency was added or changed; dependency compatibility selection was not needed.

## Modified files

- `frontend/src/styles.scss` — secondary accent, muted text, control border, and keyboard focus.
- `frontend/src/app/features/home/home.page.scss`, `frontend/src/app/features/lab/lab.page.scss`, `frontend/src/app/shared/ui/_ui.scss` — sparse purple details.
- `docs/DESIGN_SYSTEM.md`, `docs/PORTFOLIO_BLUEPRINT.md`, `docs/IMPLEMENTATION_STATUS.md`, this report — clarified design and status.
- `docs/reports/screenshots/phase-15-home-desktop.png`, `phase-15-home-mobile.png`, `phase-15-lab-desktop.png` — current visual review captures.

The pre-existing edit in `frontend/angular.json` was not made or changed in this phase.

## Verification

- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm test` — passed: 3 files, 5 tests.
- `npm run build` — passed: 13 prerendered routes, no style budget warning after a small CSS adjustment.
- `npx playwright test e2e/portfolio-ui.spec.ts --reporter=line` — passed: 8 browser tests covering home and lab layouts, mobile navigation, keyboard focus, skills, and reduced motion. The local dev server needed sandbox escalation after `listen EPERM` in the default sandbox.
- Desktop and mobile screenshots reviewed for the requested color balance. Historical Phase 4 screenshots were restored after the browser suite rewrote them.

## Limitations

The 90/8/2 target was reviewed visually, not measured as pixel area. Token contrast was calculated; a full element-by-element accessibility audit was not performed. No deployment or publication was performed. Existing content and asset approval gates remain open.
