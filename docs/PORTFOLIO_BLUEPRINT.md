# Portfolio blueprint and implementation roadmap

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
| Later explicit phase — Remaining engineering lab | Real-time WebSocket demo and bounded API playground | Behavior, reset paths, rate limits, accessibility, and API tests verified |
| Later explicit phase — AI lab | Provider-independent AI adapter, curated RAG demo, portfolio assistant, allowlisted agent tools | Grounding and fallback behavior, prompt abuse checks, cost controls, and tests verified |
| Later explicit phase — Production hardening | Contact workflow, monitoring, deployment configuration, security review, performance and accessibility pass, production CI | End-to-end and deployment checks, documented operational runbook, no known release-blocking issues |

Dependencies and exact versions are deliberately unselected in Phase 0. Before Phase 1, verify Angular/TypeScript/Node/Tailwind compatibility and Python/FastAPI/Pydantic/PostgreSQL/pgvector support using current official documentation. Recheck AI, testing, and deployment packages in their implementation phases.

## Feature ownership by phase

| Required feature | Planned phase |
| --- | --- |
| Dark theme, Bento Grid and shared UI system | 2 |
| Professional homepage, profile and interactive skills | 3 |
| Resume download, GitHub and LinkedIn integration | After approved assets and URLs are supplied in an explicitly requested phase |
| Three case study pages and project filtering | 4; narrative detail and screenshots remain gated by source and asset approval |
| Interactive architecture diagrams and approved screenshots | 5; conceptual diagrams are labeled, and actual project diagrams/screenshots remain gated by approval |
| Accounting simulator | 6 |
| WebSocket demonstration and API playground | Later explicit phase |
| RAG, AI portfolio assistant, agent tool-calling playground | Later explicit phase |
| Contact form | Later explicit phase |
| SEO, accessibility, and mobile optimization | Begin in 1–2; verify comprehensively in 6 |

## Content gates

The supplied identity and skill list are usable as attributed profile inputs. Case study topics, personal contribution, technical decisions, outcomes, screenshot rights, GitHub and LinkedIn URLs, resume file, and contact destination remain unverified. These do not block the documentation phase. They do block publication of corresponding claims or assets. See [CONTENT_SOURCE.md](CONTENT_SOURCE.md).

## Phase completion checklist

1. Compare delivered scope with this roadmap and the explicit phase request.
2. Review changes for correctness, source approval, accessibility, and security.
3. Run relevant tests, lint, and compilation or build checks; fix regressions.
4. Update status with verified results and clearly labeled unknowns.
5. Write a phase-specific report listing modified files, checks, limitations, and pending work.
