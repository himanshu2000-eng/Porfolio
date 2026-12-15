# Portfolio blueprint and implementation roadmap

The separately requested Phase 15 project expansion adds two internal-review studies to the development catalog, bringing the local review inventory to five. Production content remains approval gated. The earlier three-study roadmap and Phase 15 visual refinement notes below are historical scope descriptions.


Phase 15 is the owner-requested visual refinement: retain the black and green theme, add purple sparingly at an approximate 75/20/5 black/green/purple visual balance, and improve contrast for secondary text and controls.

Phase 14 is an explicitly requested content refinement after the original roadmap. It prepares owner-review case-study and diagram drafts outside the public build, retains the existing third Flutter case study, and improves the homepage's supplied professional positioning. No financial case study publication is implied. See `docs/research/PHASE_14_CONTENT_BOUNDARY.md`.

## Goal and audience

Build a premium, production-grade engineering portfolio for Himanshu Gondaliya that shows how he approaches backend and product engineering. Primary audiences are recruiters, engineering managers, technical interviewers, and product companies. The portfolio should make technical depth legible quickly while offering optional deeper interaction.

## Product principles

- Lead with a concise professional identity and evidence that can be verified.
- Explain problems, constraints, decisions, tradeoffs, and outcomes in case studies; do not invent outcomes or metrics.
- Make each demo useful without requiring a visitor account, API key, or contact details.
- Label synthetic and simulated behavior visibly. Never imply demos are connected to an employer's systems.
- Favor fast, accessible reading paths over animation or novelty.
- Reveal implementation details through architecture diagrams and API examples without publishing confidential material.

## Intended information architecture

| Area | Visitor purpose | Planned content or interaction |
| --- | --- | --- |
| Home | Understand fit in seconds | Professional headline, concise expertise, featured evidence, clear navigation |
| Profile | Assess background | Confirmed role, experience, location, engineering focus, resume download when supplied |
| Skills | Inspect capabilities | Grouped, interactive skills with evidence links; no unsupported ratings |
| Case studies | Review engineering thinking | Three approved narratives with context, constraints, design, personal contribution, and outcomes where substantiated |
| Architecture | Explore system decisions | Interactive diagrams paired with readable text alternatives |
| Lab | Try technical work | Accounting, WebSocket, API, RAG, AI assistant, and tool-calling demos using synthetic data |
| Contact | Start a conversation | Approved GitHub/LinkedIn links and a protected contact form |

## Phase roadmap

Only an explicitly requested phase may be implemented. A phase may be split further if scope or evidence requires it.

| Phase | Scope | Exit evidence |
| --- | --- | --- |
| 0 — Documentation | Inspect repository; establish project rules, architecture, design, content governance, security, status, and reports | Documents exist, agree on scope, and identify unknowns; documentation checks recorded |
| 1 — Foundation | Select compatible versions; scaffold Angular and FastAPI; establish design tokens, routing, configuration, CI, Docker development setup | Reproducible setup; clean lint, type, compile, and baseline test checks |
| 2 — Premium UI and design system | Dark-first responsive Bento system, shared controls, navigation and Engineering Lab layout | Mobile and keyboard review; build and browser checks |
| 3 — Professional homepage and profile | Approved identity, professional summary, dated-only-if-sourced timeline, interactive skill categories, featured project placeholders, lab preview and graceful missing-asset actions | Content fact check, responsive and keyboard review, build and browser checks |
| 4 — Professional engineering case studies | Three owner-named project pages, topic inventories, source review states, filtering and responsive presentation | Every published narrative claim and asset has approved evidence; unsourced detail is visibly pending |
| 5 — Interactive system architecture | Conceptual, evidence-labeled diagrams and workflow views; screenshot gallery shell gated by asset approval | Interaction, mobile, accessibility and content checks; Phase 5 report |
| 6 — Interactive accounting engine simulator | Synthetic INR ledger, invoices, bills, payments, reconciliation, reports, session isolation and browser controls | Accounting invariants, security bounds and browser flow tests; Phase 6 report |
| 7 — Real-time WebSocket engineering lab | Isolated synthetic two-client room, receipts, presence, health and live payload inspection | Protocol, isolation, reconnect, rate and browser tests; Phase 7 report |
| 8 — Interactive FastAPI playground | Fixed-catalog API client with live synthetic endpoints, curated OpenAPI and accounting examples | Real requests, security bounds, failure states, accessibility and browser tests; Phase 8 report |
| 9 — RAG and AI portfolio assistant | Curated public corpus, pgvector retrieval, configurable provider, grounded answers and labeled offline examples | Retrieval and grounding tests, request bounds, browser checks and Phase 9 report |
| 10 — AI agent tool-calling playground | Eight allowlisted public or synthetic tools, structured provider calls, manual inspection and observable traces | Schema, limit, provider failure, browser and abuse checks; Phase 10 report |
| 11 — Professional integrations | Verified public profile links, cached public GitHub repositories, gated versioned resume and validated contact delivery | Public-only and provider-failure tests, responsive review, Phase 11 report |
| 12 — Final production readiness and release audit | Cross-phase functional, visual, SEO, performance, security and deployment review; fix confirmed issues without publishing | Actual local results, release gates, runbook and final readiness report |
| Later explicit phase — Production hardening | Contact workflow, monitoring, deployment configuration, security review, performance and accessibility pass, production CI | End-to-end and deployment checks, documented operational runbook, no known release-blocking issues |

Dependencies and exact versions are deliberately unselected in Phase 0. Before Phase 1, verify Angular/TypeScript/Node/Tailwind compatibility and Python/FastAPI/Pydantic/PostgreSQL/pgvector support using current official documentation. Recheck AI, testing, and deployment packages in their implementation phases.

## Feature ownership by phase

| Required feature | Planned phase |
| --- | --- |
| Dark theme, Bento Grid and shared UI system | 2 |
| Professional homepage, profile and interactive skills | 3 |
| GitHub and LinkedIn integration | 11; exact profile URLs supplied by owner |
| Resume viewing and download | 11 implementation; publication gated by owner-approved versioned PDF |
| Three case study pages and project filtering | 4; narrative detail and screenshots remain gated by source and asset approval |
| Interactive architecture diagrams and approved screenshots | 5; conceptual diagrams are labeled, and actual project diagrams/screenshots remain gated by approval |
| Accounting simulator | 6 |
| WebSocket demonstration | 7 |
| API playground | 8 |
| RAG and AI portfolio assistant | 9 |
| Agent tool-calling playground | 10 |
| Contact form | 11; sending gated by approved recipient and provider settings |
| SEO, accessibility, and mobile optimization | Begin in 1–2; verify comprehensively during production hardening |

## Content gates

The supplied identity and skill list are usable as attributed profile inputs. GitHub and LinkedIn URLs were supplied in Phase 11. Case study topics, personal contribution, technical decisions, outcomes, screenshot rights, resume file, and contact destination remain unverified. These do not block the documentation phase. They do block publication of corresponding claims or assets. See [CONTENT_SOURCE.md](CONTENT_SOURCE.md).

## Phase completion checklist

1. Compare delivered scope with this roadmap and the explicit phase request.
2. Review changes for correctness, source approval, accessibility, and security.
3. Run relevant tests, lint, and compilation or build checks; fix regressions.
4. Update status with verified results and clearly labeled unknowns.
5. Write a phase-specific report listing modified files, checks, limitations, and pending work.
