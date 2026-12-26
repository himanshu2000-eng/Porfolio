# Content source and approval ledger

## Professional AI knowledge approval draft (2026-12-20)

`AI_RAG_PROJECT_KNOWLEDGE_APPROVAL.md` is a six-project owner-review draft
based on the sanitized engineering evidence. It is not an approval or public
knowledge source. The user requested separate project sections and explicitly
withheld ingestion until each relevant section is approved. No title, business
problem, module, architecture, personal contribution or interview answer from
that draft was added to `backend/app/rag/knowledge.json`. The approved corpus
remains at 16 documents. The separate proposed-project question set is also
inactive until its source sections are approved and indexed.

## AI knowledge review (2026-12-20)

The owner asked to keep professional project details out of the public AI knowledge
base until separately approved. The expanded manifest therefore adds only the
previously supplied profile, experience and skills, an explicit education evidence
status, and facts about this portfolio's own AI, API, accounting and WebSocket
demonstrations. The eight new entries are grounded in this ledger and the local
implementation; none attributes portfolio demonstration code to professional work.
The named professional projects and their functionality remain excluded. The
[AI RAG owner review queue](research/AI_RAG_OWNER_REVIEW_QUEUE.md) lists the
publication decisions needed before they can enter the manifest.

## Gemini knowledge update (2026-12-19)

The versioned manifest adds one approved contact-path entry from the owner-supplied public GitHub and LinkedIn URLs and points visitors to `/connect`. It does not add named professional project narratives or private source material. Project names, personal contributions, actual architecture and detailed functionality remain excluded from AI republication pending the existing owner approval gates.

## Himanshu AI knowledge upgrade

`backend/app/rag/knowledge.json` is a versioned representation of the same seven approved public documents previously embedded in `corpus.py`. No new professional project narrative, resume, individual contribution or unapproved Phase 15 draft was added. The `approved` flag is an operator assertion and must be backed by this ledger and owner review before a new entry is enabled. Project-specific functionality remains unavailable to the public assistant until publication clearance. The manifest can be edited without application-code changes, then validated and indexed through the operator CLI.


## Phase 15 local review additions

The current Phase 15 request supplies the names **Nordic Bank API** and **Fuel Station Mobile App** and asks for dedicated studies. Read-only checks of extracted source support limited repository-level descriptions in [Nordic analysis](research/NORDIC_BANK_ENGINEERING_ANALYSIS.md) and [mobile analysis](research/FUEL_STATION_MOBILE_ENGINEERING_ANALYSIS.md). This request authorizes local drafting, not public release of professional claims. Both projects have `internal-review` status; production file replacements exclude their content and diagrams from frontend bundles. The AI corpus is unchanged. No owner-confirmed individual contribution, outcome, screenshot, financial integration permission or architecture clearance has been added.


This ledger distinguishes user-provided facts from unverified details. A fact being supplied here permits drafting but does not by itself authorize publication of third-party assets or confidential details. Update this file when the owner supplies or approves new material.

## User-provided professional facts

| Claim | Source | Status |
| --- | --- | --- |
| Name: Himanshu Gondaliya | Initial project instruction | Supplied |
| Title: Python Backend & Product Engineer | Initial project instruction | Supplied |
| Experience: 4 years | Initial project instruction | Supplied; refresh before publication if time-sensitive |
| Current designation: Python Developer | Initial project instruction | Supplied; verify before publication |
| Current company: Keypress IT Service | Initial project instruction | Supplied; verify before publication |
| Location: Rajkot, Gujarat, India | Initial project instruction | Supplied |
| Expertise: Python, FastAPI, Angular, Flutter, REST APIs, WebSocket, accounting systems, real-time communication, production deployment, CI/CD, monitoring | Initial project instruction | Supplied; use as areas of expertise, not quantified achievements |

## Material still needed for publication

| Item | Required evidence or approval | Current status |
| --- | --- | --- |
| Three professional case studies | Problems, constraints, personal role, technical decisions, outcomes, and permission to publish the detailed narratives | Project names and topic lists supplied in Phase 4; narrative evidence and publication approval not supplied |
| Project screenshots | Owner-approved files and rights, with sensitive data removed | Not supplied |
| Architecture details from professional work | Owner-approved, sanitized descriptions | Not supplied |
| GitHub profile/repositories | Exact URL and permission to show public API metadata | `https://github.com/himanshu2000-eng` supplied in Phase 11; public repositories only, automatic recent selection clearly labeled |
| LinkedIn profile | Exact URL | `https://in.linkedin.com/in/himanshu-gondaliya-b11ba335a` supplied in Phase 11; direct link only |
| Resume | Approved, current versioned PDF and download filename | Owner said a PDF and version label will be supplied; file not yet received |
| Contact destination | Approved email or service destination and privacy copy | Not supplied |
| Portrait, logo, company marks | Files and usage rights, if desired | Not supplied |
| Project outcomes or metrics | Verifiable, publishable source and precise attribution | Not supplied |

## Content rules

- Do not write a professional case study from the skill list alone. If evidence is unavailable, leave the section pending rather than fabricate a narrative.
- Label personal demonstrations as **Portfolio demo · synthetic data** or an equivalent visible phrase. Do not present demo results as professional achievements.
- Use invented names, transactions, messages, and documents only inside clearly marked demonstrations. Do not model a real customer or employer dataset.
- Do not include source code or screenshots from Keypress IT Service or any client without explicit permission.
- Link only to exact owner-confirmed GitHub and LinkedIn profiles. Do not guess URLs from the name.
- Review time-sensitive profile facts and all external links immediately before launch.

## Phase 2 presentation

The homepage uses only the supplied identity, role, location, experience length, company and expertise list. The three visible project cards are explicit placeholders labeled **Professional case study · pending approval**. Lab cards are labeled as planned synthetic demonstrations. No resume, profile URLs, professional screenshots, outcomes or metrics were added.

## Phase 3 profile presentation

The owner explicitly supplied the homepage headline and supporting statement in the Phase 3 request. These are approved for the local portfolio draft and are stored in `frontend/src/app/content/portfolio-content.ts` with the earlier profile facts. The experience timeline contains only the supplied current designation and company. Its dates and any earlier roles are visibly pending owner review.

The eight requested skill category names are navigation labels, not independent evidence of professional experience. Backend, Angular, Flutter, WebSocket, accounting, deployment, CI/CD and monitoring descriptions use the supplied expertise list. PostgreSQL is described only as part of this portfolio foundation; professional database scope is pending review. ERP responsibilities are pending review. AI engineering is labeled as a planned portfolio demonstration, not work experience.

The resume path remains null and the Download Resume action explains that no approved file is available. Contact information remains unpublished; Contact Me moves to an on-page review notice. Featured work cards remain placeholders until project material and publication rights are supplied.

## Phase 4 case study source inventory

The owner supplied these project titles and topic lists in the Phase 4 request. They are an editorial scope for local drafts, not evidence that every listed function was implemented, that Himanshu personally delivered each part, or that the names and details are cleared for public release.

| Project | Owner-supplied topics | Still needed |
| --- | --- | --- |
| Fuel Station ERP | FastAPI backend architecture; invoice and vendor bill workflows; payment registration; partial payments and reconciliation; accounting journal entries; customer credit management; subscription management; shift-based fuel operations; financial reporting; inventory accounting | Business problem, actual architecture, personal role, specific decisions and challenges, security/testing approach, lessons, screenshots, release permission |
| Cloakroom Communication Platform | Workspace-based architecture; direct and group messaging; channel permissions; WebSocket communication; delivery and read receipts; active and away presence; WebRTC calling; screen sharing and recording; real-time synchronization | Same evidence fields, including approved media and permission details |
| Cloakroom Flutter Mobile | Flutter architecture; REST API integration; WebSocket lifecycle; cross-platform interface; WebRTC integration; push notifications; mobile resource management; automated testing and release hardening | Same evidence fields, including actual test/release practices and mobile assets |

The three pages in `frontend/src/app/features/case-studies/` present all supplied topics as a review inventory. Every unsourced narrative section is visibly marked **Verified detail pending**. The technology lists include only technology names explicitly provided by the owner; their exact roles and versions need review. No company or client screenshots, code, measurements, system topology or project-specific security claims were added. Related Engineering Lab links now point to separate, synthetic portfolio demos, not to the professional projects.

## Phase 5 architecture and screenshot boundary

The Phase 5 request names components and three workflows for visualization. It does not supply a verified project topology, implementation roles, persistence model, authentication scheme, message guarantees, state-management package or calling signaling path. All six diagrams are visibly labeled conceptual and use conditional language for connections and responsibilities. No diagram is evidence of individual contribution or actual deployment.

No approved project screenshot files or publication rights were available when Phase 5 was implemented. The gallery approval ledger (`frontend/src/app/content/approved-screenshots.ts`) is empty for all three projects. Phase report screenshots from the portfolio itself are not project evidence and are not used in the gallery.

## Phase 6 synthetic accounting content

The accounting simulator uses invented counterparties (`Demo Customer A/B` and `Sample Vendor A/B`) and predefined synthetic amounts. The chart of accounts, journal examples, scenarios and explanatory copy are educational model choices, not descriptions of Fuel Station ERP implementation. The case study links to the separate demo with an explicit synthetic-data label. No proprietary code, records, customer names or accounting outcomes were incorporated.

## Phase 7 synthetic real-time content

All message text is selected from four invented, fixed phrases. The dual-client room, protocol events, receipt behavior, presence and latency measurements are part of a standalone educational portfolio demonstration. They are not evidence of Cloakroom's implementation, infrastructure, service guarantees or individual contribution. The Cloakroom case study pages link to this separate demo with a synthetic-data label. No production endpoint, code, user message, customer detail or third-party asset was added.

## Phase 8 synthetic API content

The API item labels, validation payloads and error examples are invented for this portfolio. Accounting examples use the separate synthetic Phase 6 ledger and its fixed demo counterparties. The endpoint catalog and generated OpenAPI document describe portfolio-owned demonstration routes only. They are not an inventory or documentation of any professional or customer API, nor evidence that these exact implementations were used in the named case studies. No customer record, private hostname, credential or production API path was added.

## Phase 9 AI retrieval corpus

`backend/app/rag/corpus.py` is the only ingestion source. It includes the owner-supplied profile and skill facts, clearly limited case study evidence status and conceptual diagram status, and descriptions of this portfolio's own synthetic labs. Case study names, detailed professional narratives, achievements, outcomes, actual architecture and resume text are excluded because publication approval or source files are unavailable. The corpus explicitly says those details are not verified. Updating it requires content review and a new corpus version before operator-run re-ingestion. User questions and provider responses are not stored in the vector table.

## Phase 10 agent tool content

The profile and skills tools use the owner-supplied public facts already in this ledger. Project tools return generic draft labels and evidence status; they do not republish case study names, topic inventories or unsupported implementation claims. Knowledge search uses only the Phase 9 curated corpus. Invoice totals and journal entries are fresh synthetic educational calculations, not records from a professional system. At the end of Phase 10, the GitHub tool returned unavailable because no exact approved URL had been supplied. Phase 11 connected it to a sanitized public-repository cache after the owner supplied the URL. Manual tool examples are labeled as manual execution, never as provider-selected AI behavior.

## Phase 11 professional links and assets

The owner explicitly supplied the exact GitHub and LinkedIn profile URLs above. The GitHub page uses only the public user-repository API, filters out private/foreign records and labels the three most recently updated public repositories as an automatic feature selection. Repository descriptions, languages and update dates come from that API; no contributions, activity metrics or employment claims are inferred. The LinkedIn link is direct; no profile scraping or API use occurs. The Phase 10 public GitHub summary tool now reads the same sanitized cache, replacing its prior unavailable state.

The resume remains gated until the promised PDF and version label are received, reviewed for unnecessary personal information and added as a versioned public asset. Contact email, SMTP provider settings and an approved recipient have not yet been supplied. The contact form is therefore visibly unavailable for delivery. No contact address, resume file or invented professional detail is published in this phase.

## Phase 12 publication and SEO gate

The owner confirmed that the public domain is undecided. The default build therefore omits canonical URLs, Open Graph URLs and a sitemap; the build generator enables them only for an approved HTTPS origin. Owner-named professional case study drafts remain accessible for local review but emit `noindex,follow` and are excluded from a configured sitemap because detailed publication permission and evidence are still missing. The structured Person data contains only the approved name, title and the two owner-supplied public profile URLs. No resume, contact destination, case study outcome, customer detail or third-party asset was added in this audit.

## Phase 13 source research boundary

Read-only source review found implementations behind several previously supplied ERP and Cloakroom topics and identified a financial API as a possible third case study. The sanitized findings are in `docs/research/`. They verify repository functionality only. They do not establish Himanshu's authorship, exact responsibilities, deployment behavior, publication rights, outcomes or metrics. The requested `cloakroom-api` directory was not found; a related checkout named `cloakroom-api-staging` was reviewed and labeled accordingly. No new professional claim is approved for the portfolio UI or AI corpus. See `docs/research/OWNER_APPROVAL_CHECKLIST.md`.

## Phase 14 owner-review content

The Phase 14 request supplies a supporting statement and seven professional positioning areas. The homepage uses those as a local draft and visibly separates the AI lab from professional experience. Specific financial API responsibility remains expressly pending owner confirmation. Source-informed ERP, Cloakroom and financial narratives and diagram drafts are stored only in Git-ignored `docs/private/phase14/`; they are not publication approvals and are not imported into the frontend, API, prerender output or AI corpus. The existing third Cloakroom Flutter Mobile page remains in place. See `docs/research/PHASE_14_CONTENT_BOUNDARY.md`.
# AI corpus boundary (2026-12-20)

The OpenRouter assistant indexes only `backend/app/rag/knowledge.json`, which requires each
document to be explicitly marked approved. The migration adds no professional claims or
external assets. Owner review of this manifest remains required before public activation.
