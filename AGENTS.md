# Permanent repository instructions

AI generation and embeddings must use external APIs only. Never add local model inference, model downloads, GPU dependencies, or a Docker requirement to the native startup path.

These instructions apply to all future work in this repository. The user's current request and explicit instructions take precedence.

## Scope and workflow

1. Implement only the phase explicitly requested. Phase 0 is documentation only; the roadmap does not authorize later phases.
2. Inspect existing code, documentation, and working tree before editing. Preserve working behavior and avoid unnecessary rewrites.
3. Consult the blueprint, architecture, design system, content source, security, and implementation status documents before phase work. Update them when decisions or verified facts change.
4. Use clean architecture and SOLID principles where they improve clarity. Prefer small, reusable components, strict TypeScript types, explicit Python types, centralized design tokens, and minimal dependencies.
5. Validate stable, supported dependency versions against official compatibility information before selecting or installing them. Record the chosen versions and evidence in the relevant phase report.
6. At the end of each implementation phase, review the changes, run relevant tests, lint and compilation or build checks, fix regressions, update `docs/IMPLEMENTATION_STATUS.md`, and create `docs/reports/PHASE_<N>_<NAME>.md`. Report modified files, results, limitations, and pending work. Label checks that could not run; never claim unverified functionality works.
7. Do not commit, push, deploy, publish, or expose a service unless explicitly requested.

## Content and privacy

- Treat `docs/CONTENT_SOURCE.md` as the source of truth for approved professional claims and assets. Never invent achievements, metrics, dates, project ownership, links, or work history.
- Distinguish professional experience from personal demonstration projects in both copy and interface.
- Obtain approval and usage rights before adding project screenshots, company marks, private documents, or other third-party assets.
- Never publish proprietary source code, confidential business data, credentials, or personal contact information that has not been approved for publication.
- Use clearly labeled synthetic data for accounting, real-time, API, RAG, and agent demonstrations.

## Engineering quality

- Use accessible semantic HTML, keyboard support, visible focus states, reduced-motion behavior, responsive layouts, and meaningful labels.
- Keep provider credentials server-side. Put limits on public endpoints, WebSocket connections, uploads, AI calls, and contact submissions.
- Keep demos isolated from production systems and external write actions. Agent tools must be allowlisted and safe by default.
- Prefer deterministic unit and integration checks for core logic and Playwright coverage for critical user journeys when those features are implemented.
- Record security and accessibility decisions in the corresponding documentation, including residual limitations.
