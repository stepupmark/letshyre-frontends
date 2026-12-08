# 0026 · Candidate pages live under `/candidate`

Accepted 2026-12-08. Supersedes the prefix decision in [0014](./0014-app-route-config.md).

## Context

[0014](./0014-app-route-config.md) kept the legacy `/employee` prefix for candidate pages because
backend emails linked to it. Candidates are not employees, and the code, copy and role already call
them candidates. The app is still in testing, so nobody outside the team holds these links.

## Decision

Every candidate URL moves from `/employee` to `/candidate`: sign-in, register, onboarding and the
dashboard. Route files sit in `routes/candidate/` and the shell in `layouts/candidate-layout.tsx`.
Old `/employee/*` URLs are not redirected.

## Consequences

- Backend emails and assistant answers must link to `/candidate/...` before launch; an `/employee`
  link is now a 404.
- Marketing and the app ship together, since marketing's candidate CTAs point at the new paths.
- The `employee-profile-draft` storage key keeps its name so saved drafts survive.
