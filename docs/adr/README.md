# Architecture decisions

One file per decision: what we chose, why, and what it costs. A decision that changes gets a new
record that supersedes the old one; old records stay as written.

| #                                           | Decision                                                    | Status                                                     |
| ------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------- |
| [0001](./0001-monorepo.md)                  | pnpm + Turborepo monorepo with `@workspace/*` packages      | Accepted                                                   |
| [0002](./0002-react-router-rendering.md)    | React Router 8: prerendered marketing, SPA app              | Accepted                                                   |
| [0003](./0003-shadcn-defaults.md)           | shadcn defaults, never edited; status tokens beside them    | Accepted                                                   |
| [0004](./0004-incremental-rollout.md)       | Incremental rollout on `letshyre.ai`; subdomain later       | Superseded by [0022](./0022-hosting-s3-cloudfront.md)      |
| [0005](./0005-session-storage.md)           | Tokens stay in `localStorage` under the legacy keys         | Superseded by [0025](./0025-cookie-sessions.md)            |
| [0006](./0006-data-layer.md)                | `ky` + Zod-parsed responses, TanStack Query, RHF + Zod      | Accepted                                                   |
| [0007](./0007-i18n-readiness.md)            | A locale ships whole and reviewed, or not at all            | Accepted                                                   |
| [0008](./0008-motion.md)                    | Motion only where it explains a change                      | Accepted                                                   |
| [0009](./0009-one-sign-in.md)               | One sign-in page for both roles                             | Superseded by [0017](./0017-auth-screens.md)               |
| [0010](./0010-setup-checklist.md)           | Setup checklist and tips instead of a modal tour            | Accepted                                                   |
| [0011](./0011-data-tables.md)               | `@tanstack/react-table` for every table                     | Accepted                                                   |
| [0012](./0012-csp-hashes.md)                | Hash-based CSP, report-only until a clean week              | Accepted                                                   |
| [0013](./0013-marketing-file-routes.md)     | File-based routing for marketing                            | Accepted                                                   |
| [0014](./0014-app-route-config.md)          | The app keeps its explicit `routes.ts`                      | Accepted; prefix by [0026](./0026-candidate-url-prefix.md) |
| [0015](./0015-admin-app.md)                 | The admin panel joins the monorepo as `apps/admin`          | Accepted; typeface by [0023](./0023-one-typeface.md)       |
| [0016](./0016-feature-folders.md)           | Features are split into layer folders                       | Accepted                                                   |
| [0017](./0017-auth-screens.md)              | Auth screens: role pages, one typeface, drawn illustrations | Accepted; typeface by [0023](./0023-one-typeface.md)       |
| [0018](./0018-launcher-idle-loop.md)        | The marketing chat launcher may loop                        | Accepted                                                   |
| [0019](./0019-email-template-editor.md)     | Tiptap edits invitation email templates                     | Accepted                                                   |
| [0020](./0020-search-and-answer-engines.md) | Search and answer engines: what the build guarantees        | Accepted                                                   |
| [0021](./0021-marketing-blog.md)            | The blog: MDX files, prerendered in marketing               | Accepted                                                   |
| [0022](./0022-hosting-s3-cloudfront.md)     | Hosting on S3 and CloudFront, three origins, no redirects   | Accepted                                                   |
| [0023](./0023-one-typeface.md)              | Schibsted Grotesk in every app                              | Accepted                                                   |
| [0024](./0024-admin-brand-text.md)          | Brand-coloured text in admin                                | Accepted                                                   |
| [0025](./0025-cookie-sessions.md)           | Refresh token in a cookie, access token in memory           | Accepted                                                   |
| [0026](./0026-candidate-url-prefix.md)      | Candidate pages live under `/candidate`                     | Accepted                                                   |
| [0027](./0027-www-canonical-host.md)        | Marketing's canonical host is `www.letshyre.ai`             | Accepted                                                   |
| [0028](./0028-dependency-upkeep.md)         | Dependencies move weekly, with React held on 19.2           | Accepted                                                   |
| [0029](./0029-candidate-home.md)            | Candidates land on a home page                              | Accepted                                                   |
