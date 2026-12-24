# LetsHyre Frontend: Technical Documentation

| Field         | Value                                                          |
| ------------- | -------------------------------------------------------------- |
| System        | letshyre.ai web frontends (marketing, app, admin)              |
| Repository    | `letshyre-frontends` (pnpm + Turborepo monorepo)               |
| Hosting       | AWS S3 + CloudFront, deployed by GitHub Actions                |
| Audience      | Engineers, reviewers, release owners, on-call                  |
| Last reviewed | 2026-11-23                                                     |
| Related       | [Deployment design](deployment.md), [ADR index](adr/README.md) |

This document describes how the frontend system is built, tested, configured, deployed and
operated. It summarises the system as a whole and links to the detailed sources. Where this
document and a linked source disagree, the source wins: the ADRs record decisions, and
[deployment.md](deployment.md) holds the full hosting design and console steps.

## Contents

1. [System overview](#1-system-overview)
2. [Architecture](#2-architecture)
3. [Technology stack](#3-technology-stack)
4. [Repository structure](#4-repository-structure)
5. [Application architecture](#5-application-architecture)
6. [Local development](#6-local-development)
7. [Configuration and environments](#7-configuration-and-environments)
8. [Build pipeline](#8-build-pipeline)
9. [Quality gates and testing](#9-quality-gates-and-testing)
10. [Continuous integration](#10-continuous-integration)
11. [Deployment](#11-deployment)
12. [Hosting infrastructure](#12-hosting-infrastructure)
13. [Security](#13-security)
14. [Performance](#14-performance)
15. [Accessibility](#15-accessibility)
16. [Observability](#16-observability)
17. [Operational runbooks](#17-operational-runbooks)
18. [Troubleshooting](#18-troubleshooting)
19. [Reference](#19-reference)
20. [Glossary](#20-glossary)
21. [Document history](#21-document-history)

---

## 1. System overview

letshyre.ai is a hiring platform for employers and candidates. This repository holds its three
web frontends. The backend API (`api.letshyre.ai`) lives elsewhere; every app talks to it over
HTTPS.

| App         | Purpose                                                  | Rendering                         | Production host                             | Locales |
| ----------- | -------------------------------------------------------- | --------------------------------- | ------------------------------------------- | ------- |
| `marketing` | Public website, blog, pricing, guides                    | Prerendered static HTML (~250 pp) | `beta.letshyre.ai` (moves to `letshyre.ai`) | 19      |
| `app`       | Sign-in, registration, employer and candidate dashboards | Client-only SPA                   | `app.letshyre.ai`                           | 19      |
| `admin`     | Internal admin panel for staff                           | Client-only SPA                   | `adm.letshyre.ai`                           | English |

Design properties the rest of this document depends on:

- **Static output only.** No app runs a server in production. Every build is a folder of files
  served from S3 through CloudFront (ADR 0002, ADR 0022).
- **One origin per app.** Marketing, app and admin are separate origins, so marketing's
  third-party scripts never share `localStorage` with the session tokens (ADR 0005, ADR 0022).
- **Build-time configuration.** `VITE_*` values are inlined into the bundle; changing one means
  rebuilding and redeploying.
- **Hash-based CSP.** Every inline script and style is allowed by hash; the policy is generated at
  build time and delivered by the edge (ADR 0012).

## 2. Architecture

### 2.1 Context

```
                ┌───────────────────────── Browser ─────────────────────────┐
                │                                                            │
   beta.letshyre.ai            app.letshyre.ai             adm.letshyre.ai    │
        │                            │                            │           │
        ▼                            ▼                            ▼           │
 ┌──────────────┐            ┌──────────────┐            ┌──────────────┐     │
 │ CloudFront   │            │ CloudFront   │            │ CloudFront   │     │
 │ + WAF        │            │ + WAF        │            │ + WAF        │     │
 │ + Functions  │            │ + Functions  │            │ + Functions  │     │
 └──────┬───────┘            └──────┬───────┘            └──────┬───────┘     │
        │ OAC                       │ OAC                       │ OAC         │
        ▼                           ▼                           ▼             │
   S3 (marketing)              S3 (app)                    S3 (admin)         │
                                                                              │
                ──────────── HTTPS + CORS ─────────────►  api.letshyre.ai ◄───┘
                                                          (separate service)
```

The browser loads static files from CloudFront and calls the API directly. CloudFront Functions
handle routing, redirects and security headers at the edge; there is no Lambda@Edge and no
origin server.

### 2.2 Delivery flow

```
 Developer ──PR──► GitHub ──► CI (lint, typecheck, unit tests, builds, Lighthouse)
                                │
                     merge to main
                                │
                                ▼
                  Deploy workflow: verify ─► plan ─► build ─► deploy ─► smoke test
                                                        │          │
                                                 artifact (30 d)   ├─► S3 upload (phased)
                                                                   ├─► CloudFront invalidation
                                                                   └─► GitHub deployment record
```

## 3. Technology stack

| Concern          | Choice                                                        |
| ---------------- | ------------------------------------------------------------- |
| Runtime          | Node 24 (`.nvmrc`), pnpm 10, Turborepo 2                      |
| Language         | TypeScript `~6.0.3`                                           |
| UI               | React `~19.2`, React Router 8.5 (`ssr: false`), Vite 8        |
| Data             | TanStack Query 5, `ky`, Zod 4 at every response edge          |
| Forms            | React Hook Form + Zod                                         |
| Tables           | TanStack Table                                                |
| Styling          | Tailwind 4 (CSS-first), shadcn/ui on Base UI, lucide icons    |
| Motion           | `motion` via `LazyMotion` and `m` only                        |
| i18n             | i18next with typed keys, 19 locales                           |
| Notifications    | Sonner                                                        |
| Unit tests       | Vitest, Testing Library, MSW                                  |
| End-to-end tests | Playwright + axe, against production builds                   |
| Lint and format  | ESLint 10 with local rules, Prettier (sorts Tailwind classes) |
| Git hooks        | lefthook, commitlint (Conventional Commits)                   |
| Hosting          | AWS S3, CloudFront, CloudFront Functions, WAF, ACM            |
| CI/CD            | GitHub Actions, actions pinned to commit SHAs, Dependabot     |

Shared dependency versions live once in the `catalog:` section of `pnpm-workspace.yaml`. Installs
refuse packages published in the last 24 hours (`minimumReleaseAge`). React is held at 19.2
because 19.3 pushes marketing over its JS budget.

## 4. Repository structure

```
apps/
  marketing/              public site, file-based routes, MDX blog in content/
  app/                    dashboards, explicit app/routes.ts
  admin/                  admin panel
packages/
  ui/                     shadcn components and theme tokens (CLI-owned, never hand-edited)
  blocks/                 shared app pieces: logo, theme provider, error screen, consent
  api/                    fetch client, uploads, error types, table params, safeUrl
  auth/                   session keys, token refresh, role guards, safeNext
  i18n/                   catalog loader, readiness checks, locale cookie, typed keys
  pricing/                plans, top-up packs and price states, for marketing and the app
  analytics/              cookie consent choice; no tracker connected
  eslint-config/          base, react and react-router-app presets plus local rules
  typescript-config/      shared tsconfigs
tooling/
  deploy/                 deploy, smoke, preflight, affected-app and deployment-record scripts
  i18n/                   applies translations to all locales with placeholder checks
  baseline/               SEO baseline capture
  csp.ts                  CSP hashing shared by every postbuild
  ui-drift.ts             fails when packages/ui differs from the shadcn registry
infra/cloudfront/         CloudFront Functions and their tests
docs/                     ADRs, deployment design, design standard, security, checklists
.github/                  workflows, shared setup action, Dependabot, PR template
```

Packages export TypeScript source and are compiled by each app's Vite build; nothing is
published. A package exists only when more than one app needs it or it marks a real boundary.
Adding an app follows [new-app.md](new-app.md).

## 5. Application architecture

### 5.1 Layering

Inside each app, imports flow one way, enforced by ESLint:

```
routes / layouts  →  features (via index.ts)  →  components / hooks / lib
```

Inside a feature (ADR 0016):

```
components → hooks → queries / mutations → services → schemas / lib / types
```

- Features never import each other; shared code moves to `app/components`, `app/hooks` or
  `app/lib`.
- Cross-folder imports use the `@/` alias.
- Packages never read app configuration or create their own HTTP client; the app passes it in.

### 5.2 Data access

| Layer        | Responsibility                                                                  |
| ------------ | ------------------------------------------------------------------------------- |
| `services/`  | HTTP calls through the app's `@/lib/api` client; every response parsed with Zod |
| `schemas/`   | Response and form schemas                                                       |
| `queries/`   | Query keys and `queryOptions`; no inline keys anywhere else                     |
| `mutations/` | One `useMutation` hook per action; invalidates only what it changed             |

Server data stays in the TanStack Query cache, never copied into context or component state.
Every async surface handles loading, empty, error and retry states.

### 5.3 Rendering and routing

- **Marketing** uses file-based routes (ADR 0013) and is prerendered per locale at build time.
  Each page ships as `<locale>/<path>/index.html` plus a `.data` file React Router fetches on
  client-side navigation.
- **App** keeps an explicit `routes.ts` (ADR 0014). Every route path is served the same
  `index.html` shell by the edge.
- **Admin** is an SPA like the app, English only and never indexed (ADR 0015).

### 5.4 Session and authentication

Access and refresh tokens are stored in `localStorage` under the legacy keys (ADR 0005,
[token-storage.md](security/token-storage.md)). `@workspace/auth` handles refresh and role guards.
Redirect targets go through `safeNext`; user-supplied links go through `safeUrl`. Authorisation is
enforced by the API; the admin panel has no network allowlist, so the API's admin-role checks are
the security boundary for staff data.

### 5.5 Internationalisation

English in `app/locales/en/` is the source of truth and keys are typed. Copy changes go into all
19 locales in the same change via `pnpm i18n:apply` or `pnpm i18n:apply:app`, which validate
placeholders and plurals. A locale ships complete and reviewed or falls back to English (ADR
0007). Layouts use logical CSS properties so Arabic and Urdu mirror correctly.

## 6. Local development

### 6.1 Prerequisites

- Node 24 (match `.nvmrc`)
- pnpm 10 (`corepack enable` picks up the version in `package.json`)
- Git with full history (marketing's sitemap reads `git log`)

### 6.2 Setup

```bash
pnpm install                                    # also installs lefthook hooks
cp apps/marketing/.env.example apps/marketing/.env
cp apps/app/.env.example apps/app/.env
cp apps/admin/.env.example apps/admin/.env
```

### 6.3 Running

| Command                       | URL                     |
| ----------------------------- | ----------------------- |
| `pnpm --filter marketing dev` | `http://localhost:5173` |
| `pnpm --filter app dev`       | `http://localhost:5174` |
| `pnpm --filter admin dev`     | `http://localhost:5175` |
| `pnpm dev`                    | all three via Turbo     |

To serve a production build locally with the same routing and headers rules as the edge:

```bash
pnpm --filter marketing build
pnpm --filter marketing preview     # node e2e/serve.ts
```

### 6.4 Workspace commands

Run from the repository root so Turbo handles ordering and caching.

| Command                            | Does                                                     |
| ---------------------------------- | -------------------------------------------------------- |
| `pnpm lint` / `typecheck` / `test` | Every workspace                                          |
| `pnpm build`                       | Every app, with CSP and JS budget checks                 |
| `pnpm test:e2e`                    | Playwright against the builds                            |
| `pnpm check`                       | lint + typecheck + test                                  |
| `pnpm verify`                      | Everything CI runs                                       |
| `pnpm format`                      | Prettier                                                 |
| `pnpm ui:drift`                    | Fails if a `packages/ui` component differs from upstream |
| `pnpm test:edge`                   | Tests the CloudFront Functions                           |
| `pnpm test:deploy`                 | Tests the deploy tooling                                 |
| `pnpm knip`                        | Unused files, exports and dependencies                   |

## 7. Configuration and environments

### 7.1 Build-time variables

`VITE_*` variables are inlined into the JavaScript at build time. They are public, not secrets.
Each app validates them in `app/lib/env.schema.ts` and the build fails on a missing or invalid
value.

| Variable                 | marketing | app | admin | Meaning                                                   |
| ------------------------ | :-------: | :-: | :---: | --------------------------------------------------------- |
| `VITE_ENV`               |     ✓     |  ✓  |       | `production`, `staging` or `development`                  |
| `VITE_SITE_URL`          |     ✓     |  ✓  |       | Marketing origin; used in canonicals, sitemap, links      |
| `VITE_APP_URL`           |     ✓     |  ✓  |       | App origin                                                |
| `VITE_API_BASE_URL`      |     ✓     |  ✓  |   ✓   | API origin; HTTPS required for production admin builds    |
| `VITE_COOKIE_DOMAIN`     |     ✓     |  ✓  |       | `.letshyre.ai` in production, empty on localhost          |
| `VITE_INDEXABLE`         |     ✓     |     |       | `false` on beta; only a production build may be `true`    |
| `VITE_LANGUAGE_SWITCHER` |     ✓     |  ✓  |       | `true` shows language menus                               |
| `VITE_PSEUDO_LOCALE`     |           |  ✓  |       | `true` pseudo-translates the dev server; builds ignore it |
| `INDEXNOW_KEY`           |     ✓     |     |       | IndexNow key; only used once marketing is indexable       |

Adding a variable means updating the app's `env.schema.ts`, its `.env.example`, the `env` block
in `.github/workflows/ci.yml`, and the build `env` in `.github/workflows/deploy.yml`.

### 7.2 Environments

| Environment | Where                  | Notes                                                            |
| ----------- | ---------------------- | ---------------------------------------------------------------- |
| Development | Local machine          | `VITE_ENV=development`; calls the real API unless mocked         |
| CI          | GitHub Actions         | Fixed `development` values in `ci.yml`; e2e mocks every API call |
| Production  | AWS, three GitHub envs | `marketing-production`, `app-production`, `admin-production`     |

There is no staging environment yet. Every deploy setting is scoped to a GitHub environment, so
staging can be added as new environments without changing the design.

### 7.3 Where production values live

| Kind                       | Location                                         | Examples                                                                                |
| -------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Build variables            | GitHub repository variables                      | `VITE_ENV`, `VITE_SITE_URL`, `VITE_INDEXABLE`                                           |
| Deploy variables (per app) | GitHub environment variables, `main` branch only | `AWS_REGION`, `BUCKET`, `DISTRIBUTION_ID`, `CLOUDFRONT_DOMAIN`, `SITE_HOST`, `CSP_MODE` |
| Secrets                    | GitHub repository secrets                        | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` (IAM user `gha-deploy`)                    |

Current production values are tabulated in [deployment.md §6](deployment.md#6-environment-per-app).

## 8. Build pipeline

Each app builds with `react-router build` followed by `node scripts/postbuild.ts`. Turbo builds
workspace dependencies first and caches outputs under `build/**`.

| Step            | marketing                                                       | app / admin                 |
| --------------- | --------------------------------------------------------------- | --------------------------- |
| Compile         | Vite production bundle with hashed assets in `/assets/`         | same                        |
| Prerender       | Every page in every shipped locale, plus `.data` files          | none (single `index.html`)  |
| Generated files | `sitemap.xml`, `robots.txt`, `llms.txt`, RSS feed, search index | none                        |
| CSP             | `build/csp.map`, one policy per HTML path                       | `build/csp.map`, one policy |
| Checks          | JS budget, CSP size ≤ 1.8 KB, SEO checks                        | JS budget                   |

Build output is `apps/<app>/build/client/` plus `apps/<app>/build/csp.map`; these two are what the
deploy uploads. Marketing builds run with `--concurrency=1` in CI because parallel prerenders hit
React Router's fixed 10-second timeout.

## 9. Quality gates and testing

### 9.1 Gates by stage

| Stage      | Gate                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| Pre-commit | Prettier on staged files (lefthook)                                                                   |
| Commit     | commitlint: Conventional Commits, lowercase subject, scope from `commitlint.config.js`                |
| Pre-push   | `turbo run lint typecheck --affected`; tooling lint and typecheck when `tooling/` or `infra/` changed |
| CI         | lint, typecheck, unit tests, tooling checks, `ui:drift`, `knip`, builds, Lighthouse                   |
| Build      | CSP generation and JS budgets (postbuild)                                                             |
| Deploy     | Preflight settings check, bucket ownership check, post-deploy smoke test                              |

### 9.2 Test strategy

| Level      | Tooling                   | Scope                                                                                                       |
| ---------- | ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Unit       | Vitest + Testing Library  | Behaviour that matters: money, credits, session, permissions, dates, parsing                                |
| Package    | Vitest + MSW              | HTTP behaviour of `api`, `auth` and other packages                                                          |
| End-to-end | Playwright + axe          | Critical journeys against production builds; every API call mocked from `e2e/api/`; fails on CSP violations |
| Edge       | `node --test`             | Every CloudFront Function request/response case (`infra/cloudfront/functions.test.ts`)                      |
| Deploy     | `node --test`             | Content types, cache headers, upload phases, fingerprints, asset pruning, affected-app selection            |
| Smoke      | `tooling/deploy/smoke.ts` | Live routing, status codes and headers after every deploy                                                   |

Run only the tests for what changed:

```bash
pnpm --filter app exec vitest run app/lib/date.test.ts
pnpm --filter app exec playwright test e2e/interview-guide.spec.ts --project=chromium
```

CI runs the app's smoke, auth, roles, billing and unlocked specs on Chromium when the app changes,
and every spec of every app nightly. Run the journeys a change touches locally.

## 10. Continuous integration

Workflow: `.github/workflows/ci.yml`.

| Trigger                   | Scope                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| Pull request              | Apps affected by the change (`turbo ls --affected`); all apps if `.github/` or `tooling/` changed |
| Push to `migration/**`    | All apps                                                                                          |
| Called by Deploy (`main`) | All apps                                                                                          |

| Job          | Does                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `changes`    | Works out which apps are affected                                                                   |
| `checks`     | Lint, typecheck, unit tests, tooling lint/typecheck, `test:edge`, `test:deploy`, `ui:drift`, `knip` |
| `build`      | One matrix job per affected app                                                                     |
| `lighthouse` | Marketing only, when affected; report kept 14 days                                                  |
| `ci`         | Aggregates the others; this is the required status check for branch protection                      |

A separate `blog.yml` checks MDX posts and their links on pull requests that touch
`apps/marketing/content/**`.

Supply-chain rules: every action is pinned to a full commit SHA; Dependabot proposes updates
weekly, actions after a 14-day cooldown and npm packages after 7; workflows start with `permissions: {}` or `contents: read` and
each job requests only what it needs.

## 11. Deployment

Workflow: `.github/workflows/deploy.yml`. Full design: [deployment.md §5–§7](deployment.md#5-what-goes-into-s3-and-how-its-cached).

### 11.1 Triggers

| Trigger                      | What ships                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------- |
| Push to `main`               | Each app whose inputs changed since its last successful deployment, at the pushed commit       |
| Nightly, 00:30 UTC           | Marketing only, rebuilt at the commit that is already live, so future-dated blog posts publish |
| Manual (`workflow_dispatch`) | The chosen app, or `all`, at the selected branch's commit                                      |

Shared packages, the lockfile and deploy tooling count as changes for every app. Docs,
`infra/cloudfront` and CI-only changes deploy nothing. Comparing against the last deployed commit
(not `HEAD~1`) means a failed deploy is picked up by the next push.

### 11.2 Jobs

| Job      | Permissions          | Does                                                                                          |
| -------- | -------------------- | --------------------------------------------------------------------------------------------- |
| `verify` | `contents: read`     | Runs the whole of `ci.yml`. Skipped on the nightly run, which rebuilds a verified commit      |
| `plan`   | `deployments: read`  | `tooling/deploy/affected.ts` selects apps and commits                                         |
| `build`  | `contents: read`     | One job per app; no AWS access; uploads `build/client` and `csp.map` as an artifact (30 days) |
| `deploy` | `deployments: write` | One job per app, in parallel, in its `<app>-production` environment                           |

Inside each `deploy` job:

1. `preflight.ts` validates `AWS_REGION`, `BUCKET`, `DISTRIBUTION_ID`, `SITE_HOST`,
   `CLOUDFRONT_DOMAIN` and `CSP_MODE`.
2. Downloads the build artifact and signs in to AWS as `gha-deploy`.
3. `deploy.ts --dry-run` decides whether anything would change.
4. `record.ts start` opens a GitHub deployment record for the built commit (only if needed).
5. `deploy.ts` uploads and invalidates (see 11.3).
6. `record.ts finish` marks the record live, or failed if the upload failed or was cancelled.
7. `smoke.ts` checks the live site.
8. On an indexable marketing build, IndexNow is notified.

Only one deploy runs at a time (`concurrency: deploy-production`) and a running deploy is never
cancelled. One app's failed build does not block the others.

### 11.3 Upload algorithm (`tooling/deploy/deploy.ts`)

1. Read the bucket listing and `_deploy/manifest.json`. Refuse a bucket whose manifest names a
   different app, or a non-empty bucket with no manifest (unless `--adopt`).
2. Upload in four ordered phases, 16 files at a time, stopping on the first failure:
   new `/assets/*` → public files → `.data` → HTML with CSP metadata.
   Non-asset files upload only when their fingerprint (bytes, content type, cache header, CSP)
   changed.
3. Delete objects that left the build, except `/assets/*`.
4. If anything changed, invalidate `/*` and wait for completion.
5. Prune assets retired more than 30 days ago.
6. Write the new manifest last, so a half-finished deploy is redone next time.

Content types come from one explicit table; an unknown extension fails the deploy. Markdown
files, the marketing root `index.html`, `*.xml.data` and `*.json.data` are never uploaded.

### 11.4 Caching

| Files                                  | `Cache-Control`                                         |
| -------------------------------------- | ------------------------------------------------------- |
| `/assets/*` (content-hashed)           | `public, max-age=31536000, immutable`                   |
| HTML, `.data`, sitemap, robots, feeds  | `public, max-age=0, s-maxage=31536000, must-revalidate` |
| Unhashed public files (`og/*`, images) | `public, max-age=86400, s-maxage=31536000`              |

Browsers revalidate HTML on every visit; the edge keeps it until the deploy's invalidation. Old
assets stay for 30 days so tabs opened before a deploy keep loading their chunks; each app also
reloads once on `vite:preloadError`.

### 11.5 Running a deploy locally (dry run)

No AWS access needed:

```bash
pnpm --filter marketing build
node tooling/deploy/deploy.ts --app marketing --dry-run --offline
```

### 11.6 Rollback

| Scenario          | Action                                                                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bad release       | Open the last good **Deploy** run in GitHub and re-run its `deploy` job. It ships that run's artifact (kept 30 days) in about two minutes and records that commit as live |
| Bad edge function | Re-publish the last committed version from `infra/cloudfront/` in the CloudFront console                                                                                  |
| Artifact expired  | Revert the commit on `main`; the push deploys the reverted build                                                                                                          |
| Last resort       | Restore objects from S3 versioning (noncurrent versions kept 30 days)                                                                                                     |

The nightly build rebuilds the live commit, so a rollback stays in place until the next push to
`main`.

## 12. Hosting infrastructure

Infrastructure is managed in the AWS console (ADR 0022, decision C). Function source code and
distribution config snapshots are committed under `infra/cloudfront/` so changes are reviewed.

| Resource             | Configuration                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S3 buckets           | One per app; Block Public Access on; bucket-owner-enforced; SSE-S3; versioning on; noncurrent versions expire after 30 days; no static website hosting                          |
| CloudFront           | One distribution per app; S3 REST origin with Origin Access Control; HTTPS only; GET/HEAD; managed `CachingOptimized`; HTTP/2 and HTTP/3; IPv6                                  |
| TLS                  | ACM certificate in `us-east-1` for `letshyre.ai` and `*.letshyre.ai`; TLS 1.2 minimum                                                                                           |
| CloudFront Functions | `marketing-router`, `app-router`, `admin-router` (viewer request); `<app>-headers` (viewer response)                                                                            |
| WAF                  | Rate-based rule per IP plus AWS IP reputation list                                                                                                                              |
| DNS                  | GoDaddy; CNAMEs for `beta`, `app`, `adm` to each distribution                                                                                                                   |
| IAM                  | User `gha-deploy`: S3 list/get/put/delete on the three buckets, CloudFront create/get invalidation on the three distributions. It cannot change distributions, functions or WAF |
| Pricing plans        | Marketing: flat-rate Pro; app: pay-as-you-go; admin: flat-rate Free                                                                                                             |

### 12.1 Edge routing

**Marketing router**, in order: wrong host → 301 to canonical host; `/` or `/index.html` → private 302 to the published `lh_locale` homepage or `/en`;
`…/index.html` → 301 bare path; trailing slash → 301 without it; known file extension → pass
through; `/:locale/...` → rewrite to `…/index.html`; anything else → S3 404 and the prerendered
404 page. Query strings are kept on every redirect.

**App and admin router**: wrong host → 301; `/assets/*` and a short allowlist of root files pass
through (a missing file is a real 404, never the HTML shell); every other path is rewritten to
`/index.html`.

The complete request/response matrix is in [deployment.md §4.6](deployment.md#46-marketing-every-kind-of-request-and-its-answer)
and is covered by `pnpm test:edge`.

## 13. Security

| Control                     | Implementation                                                                                                                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content Security Policy     | Hash-based, generated per page at build time, stored as `x-amz-meta-csp`, emitted by the headers function. `CSP_MODE` switches report-only/enforce without a rebuild (ADR 0012, ADR 0022) |
| Transport                   | HTTPS only, HSTS, TLS 1.2+                                                                                                                                                                |
| Framing                     | `X-Frame-Options: DENY` and `frame-ancestors 'none'`                                                                                                                                      |
| Other headers               | `nosniff`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Permissions-Policy` per app                                                                                                  |
| Indexing                    | `X-Robots-Tag: noindex, nofollow` on app, admin and beta marketing                                                                                                                        |
| Origin isolation            | Separate origin per app; S3 reachable only through CloudFront OAC                                                                                                                         |
| Session tokens              | Refresh token in an HttpOnly cookie, access token in memory ([token-storage.md](security/token-storage.md))                                                                               |
| Untrusted URLs              | `safeUrl` for user links, `safeNext` for redirect targets                                                                                                                                 |
| Input and response handling | Zod parsing of every API response                                                                                                                                                         |
| Supply chain                | SHA-pinned actions, Dependabot with cooldown, 24-hour install delay, `onlyBuiltDependencies` allowlist                                                                                    |
| CI privileges               | Least-privilege job permissions; build jobs have no AWS access; deploy never builds                                                                                                       |
| Credentials                 | One IAM access key pair in GitHub secrets, rotated every 90 days                                                                                                                          |

**Access key rotation** (every 90 days, or immediately on suspected leak): create a second key for
`gha-deploy`, update both GitHub secrets, run a manual deploy, then deactivate and delete the old
key.

## 14. Performance

| Budget (initial JS, gzip) | Limit                       | Enforced by            |
| ------------------------- | --------------------------- | ---------------------- |
| marketing                 | 280 kB, plus 60 kB per page | `scripts/postbuild.ts` |
| app                       | 180 kB                      | `scripts/postbuild.ts` |
| admin                     | 175 kB                      | `scripts/postbuild.ts` |

A build over budget fails. Anything a first screen does not need is lazy-loaded. Lighthouse runs
in CI whenever marketing is affected. Motion is limited to `transform` and `opacity` with
durations of 120/200/320 ms (ADR 0008).

## 15. Accessibility

The target is WCAG 2.2 AA in all three apps, in light and dark themes, left-to-right and
right-to-left. The full standard and the manual test script are in
[accessibility.md](accessibility.md).

| Control            | Implementation                                                                                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automated checks   | Every Playwright test runs axe on the page it ends on (`checkAxe` in each app's `e2e/fixtures.ts`), plus `axe(page)` at key states such as an open dialog |
| Rule sets          | Marketing: WCAG 2.0–2.2 A and AA tags. App and admin: every axe rule, including best practices                                                            |
| Focus management   | After client navigation, `useRouteFocus` (`@workspace/blocks`) moves focus to the page's `h1` or `#main`                                                  |
| Right-to-left      | Logical CSS properties only, so Arabic and Urdu mirror; directional icons flip with `rtl:-scale-x-100`                                                    |
| Reduced motion     | All motion respects `prefers-reduced-motion`; CSS animations carry `motion-reduce:` variants                                                              |
| Icon-only controls | Must have an `aria-label`                                                                                                                                 |
| Authentication     | Password and code fields accept paste and autofill; no puzzles (WCAG 3.3.8)                                                                               |

Criteria axe cannot check (focus not obscured, dragging, consistent help, redundant entry) are
tracked in [accessibility.md](accessibility.md). A manual screen reader pass with NVDA and
VoiceOver is required before a major release and after changing a shell, form or dialog.

## 16. Observability

| Signal                  | Source                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| Deploy status           | GitHub Deploy runs and GitHub deployment records per environment                                                |
| Post-deploy correctness | Smoke test result in the deploy job                                                                             |
| Edge errors             | CloudWatch alarms per distribution: `5xxErrorRate` > 1% for 5 min; marketing `4xxErrorRate` jump after a deploy |
| Access logs             | Marketing standard logs to CloudWatch Logs, 90-day retention                                                    |
| WAF                     | Blocked-request metrics                                                                                         |
| CSP                     | No reporting endpoint yet; browser console during UAT                                                           |
| Cost                    | AWS Budgets alert at $30/month                                                                                  |

## 17. Operational runbooks

### 17.1 Ship a change

1. Open a pull request; wait for the `ci` check.
2. Run Playwright locally for any journey the change touches.
3. Merge to `main`. The Deploy workflow verifies, builds and ships the affected apps.
4. Confirm the deploy job's smoke test passed and the environment shows the new commit.

### 17.2 Deploy one app manually

GitHub → Actions → **Deploy** → **Run workflow** → choose branch and `app` (`marketing`, `app`,
`admin` or `all`). CI runs first.

### 17.3 Enforce CSP

After a week of report-only with no violations: set the environment variable `CSP_MODE=enforce`
on that app's environment and run a manual deploy for it. Every HTML file re-uploads with the new
mode. Revert by setting `report-only` and redeploying.

### 17.4 Change an edge function

1. Edit the function in `infra/cloudfront/` and add cases to `functions.test.ts`.
2. `pnpm test:edge`.
3. In the CloudFront console, paste the code into the function, test, publish.
4. Commit the change and refresh the distribution config snapshot.

### 17.5 Change a build variable

Update the GitHub repository variable, then run a manual deploy of the affected apps. Values are
baked into the bundle, so nothing changes until the rebuild ships.

### 17.6 Move marketing from `beta.letshyre.ai` to `letshyre.ai`

Follow [deployment.md §10](deployment.md#10-runbook-betaletshyreai--letshyreai). Open item: GoDaddy
cannot place a CNAME or ALIAS on the apex, so the DNS approach must be decided first
([deployment.md §11, decision D](deployment.md#11-decisions-settled-2026-11-18)).

## 18. Troubleshooting

| Symptom                                       | Likely cause and fix                                                                                      |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Build fails with a Zod error about `VITE_*`   | Missing or invalid variable; check the app's `env.schema.ts` and `.env`                                   |
| Build fails on JS budget                      | New code in the initial bundle; lazy-load it                                                              |
| Build fails on CSP size                       | A page policy exceeds 1.8 KB (S3 metadata limit); reduce inline scripts on that page                      |
| Marketing prerender times out                 | Parallel prerenders; build with `--concurrency=1`                                                         |
| Preflight fails                               | An environment variable is missing or malformed; the message names it and an example                      |
| Deploy refuses the bucket                     | Manifest names another app (wrong `BUCKET`), or bucket has files and no manifest (`--adopt`)              |
| Deploy fails on an unknown extension          | Add the type to the content-type table in `tooling/deploy/files.ts`, or keep the file out of `public/`    |
| "Failed to fetch dynamically imported module" | Very old tab after a deploy; the app reloads once automatically. If persistent, check `/assets/*` routing |
| Raw `x-amz-meta-*` headers in a response      | Headers function not attached to that behavior; check the distribution's function associations            |
| Smoke test fails but files uploaded           | Release is live; investigate edge config, then roll back by re-running the last good deploy job           |
| Deployment record stuck "in progress"         | Run was killed outside the workflow's control; the next deploy compares with the last success             |

## 19. Reference

| Topic                            | Document                                               |
| -------------------------------- | ------------------------------------------------------ |
| Architecture decisions           | [adr/README.md](adr/README.md)                         |
| Hosting design and console setup | [deployment.md](deployment.md)                         |
| URL contract                     | [baseline/url-contract.md](baseline/url-contract.md)   |
| Production SEO baseline          | [baseline/README.md](baseline/README.md)               |
| Token storage                    | [security/token-storage.md](security/token-storage.md) |
| Marketing launch checklist       | [launch-checklist.md](launch-checklist.md)             |
| App design standard              | [design/app-design.md](design/app-design.md)           |
| Accessibility                    | [accessibility.md](accessibility.md)                   |
| Blog style                       | [blog-style.md](blog-style.md)                         |
| Adding an app                    | [new-app.md](new-app.md)                               |
| Open work (backlog)              | [backlog.md](backlog.md)                               |
| Active plans                     | [plans/README.md](plans/README.md)                     |
| Contributor rules                | [`CLAUDE.md`](../CLAUDE.md) and each app's `CLAUDE.md` |

## 20. Glossary

| Term                | Meaning                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| ACM                 | AWS Certificate Manager. Issues the TLS certificate; CloudFront reads it only from `us-east-1`                                               |
| Affected app        | An app whose inputs changed since its last successful deployment (deploy) or since the PR's base (CI), worked out by Turbo and `affected.ts` |
| Artifact            | The build output (`build/client` and `csp.map`) a build job uploads to GitHub and the deploy job ships; kept 30 days                         |
| Catalog             | The `catalog:` block in `pnpm-workspace.yaml` that holds shared dependency versions once                                                     |
| CloudFront Function | Lightweight JavaScript that CloudFront runs at the edge on each viewer request or response; used here for routing and headers                |
| CSP                 | Content Security Policy. Here it allows inline code by SHA-256 hash, generated at build time                                                 |
| CSP mode            | `report-only` (violations are reported, nothing is blocked) or `enforce` (violations are blocked); set by `CSP_MODE` at deploy time          |
| `csp.map`           | Build output that maps each HTML path to its policy; the deploy writes each entry into S3 metadata                                           |
| `.data` file        | Per-page loader data React Router fetches on client-side navigation in marketing; not content-hashed, so cached like HTML                    |
| Deploy manifest     | `_deploy/manifest.json` in each bucket: the owning app, the live commit, each file's fingerprint and retired assets                          |
| Deployment record   | A GitHub deployment written by `record.ts` with the commit that was actually built                                                           |
| Fingerprint         | Hash of a file's bytes, content type, cache header and CSP; the deploy uploads a file only when it changed                                   |
| Invalidation        | A CloudFront request to drop cached copies (`/*`) so the edge fetches the new release                                                        |
| OAC                 | Origin Access Control. Lets only the CloudFront distribution read the private S3 bucket                                                      |
| Prerender           | Rendering each marketing page to static HTML at build time, per locale                                                                       |
| Shell               | The single `index.html` of the app and admin SPAs, served for every route path                                                               |
| Smoke test          | `smoke.ts`: HTTP checks of routing, status codes and headers on the live host after each deploy                                              |
| SPA                 | Single-page application: one HTML shell, routing done in the browser                                                                         |
| WAF                 | AWS Web Application Firewall; here a per-IP rate limit and the AWS IP reputation list                                                        |

## 21. Document history

| Version | Date       | Change                                                      |
| ------- | ---------- | ----------------------------------------------------------- |
| 1.1     | 2026-11-23 | Added accessibility, glossary and document history sections |
| 1.0     | 2026-11-23 | First version                                               |
