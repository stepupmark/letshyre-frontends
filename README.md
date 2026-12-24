# LetsHyre frontend

The web frontends for [letshyre.ai](https://letshyre.ai), a hiring platform for employers and
candidates. A pnpm + Turborepo monorepo on Node 24 and pnpm 10, deployed as static builds to AWS
S3 and CloudFront.

**Full technical documentation: [docs/technical-documentation.md](docs/technical-documentation.md)**

## Apps

| App                                  | What it is                                              | Production         | Dev                     |
| ------------------------------------ | ------------------------------------------------------- | ------------------ | ----------------------- |
| [`apps/marketing`](apps/marketing)   | Public site and blog, prerendered in 19 locales         | `beta.letshyre.ai` | `http://localhost:5173` |
| [`apps/app`](apps/app)               | Employer and candidate dashboards, sign-in and register | `app.letshyre.ai`  | `http://localhost:5174` |
| [`apps/admin`](apps/admin/README.md) | Internal admin panel, English only, never indexed       | `adm.letshyre.ai`  | `http://localhost:5175` |

Shared packages live in `packages/`: `ui` (shadcn, never edited), `blocks`, `api`, `auth`, `i18n`,
`pricing`, `analytics`, `eslint-config` and `typescript-config`. Deploy scripts are in `tooling/deploy/`,
edge functions in `infra/cloudfront/`.

**Stack:** React 19.2, React Router 8.5 (`ssr: false`), Vite 8, TanStack Query, React Hook Form +
Zod, Tailwind 4, shadcn/ui, i18next, Vitest, Playwright.

## Getting started

```bash
pnpm install
cp apps/<app>/.env.example apps/<app>/.env
pnpm --filter <app> dev
```

`<app>` is `marketing`, `app` or `admin`. Every app validates its `VITE_*` variables at build time
and fails fast on a missing one.

## Scripts

Run from the repository root.

| Script                        | Does                                                      |
| ----------------------------- | --------------------------------------------------------- |
| `pnpm lint` / `typecheck`     | Every workspace, through Turbo                            |
| `pnpm build`                  | Every app; each postbuild checks its CSP and JS budget    |
| `pnpm test` / `pnpm test:e2e` | Vitest / Playwright against the built apps                |
| `pnpm test:edge`              | The CloudFront Functions in `infra/cloudfront`            |
| `pnpm test:deploy`            | The deploy tooling in `tooling/deploy`                    |
| `pnpm verify`                 | What CI runs: all of the above plus `ui:drift` and `knip` |

## Deployment

Merging to `main` runs the **Deploy** workflow (`.github/workflows/deploy.yml`): CI, then a build
and deploy of each app whose code changed since its last successful deployment. Each app has its
own private S3 bucket and CloudFront distribution. A nightly run rebuilds marketing at the live
commit so scheduled blog posts go live.

- **Manual deploy:** Actions → Deploy → Run workflow, then pick an app or `all`.
- **Rollback:** re-run the `deploy` job of the last good Deploy run. It ships that run's build,
  which is kept for 30 days.
- **Dry run locally:** `node tooling/deploy/deploy.ts --app marketing --dry-run --offline`.

See [technical documentation §11](docs/technical-documentation.md#11-deployment) for the pipeline
and runbooks, and [deployment.md](docs/deployment.md) for the full hosting design.

## Contributing

Commits follow Conventional Commits with lowercase subjects and a scope from
`commitlint.config.js`; lefthook formats staged files and checks the message. Pull requests need
the `ci` check to pass. Contributor rules are in [`CLAUDE.md`](CLAUDE.md) and each app's own
`CLAUDE.md`.

## Docs

- [Technical documentation](docs/technical-documentation.md): architecture, configuration, build,
  CI/CD, deployment, security and operations.
- [Deployment design](docs/deployment.md): S3 + CloudFront hosting, console setup and the
  `letshyre.ai` cutover runbook.
- [Architecture decisions](docs/adr/README.md): why things are the way they are.
- [Starting a new app](docs/new-app.md) and the [app design checklist](docs/design/app-design.md).
- [Marketing launch checklist](docs/launch-checklist.md).
- [Production baseline](docs/baseline/README.md) and the [URL contract](docs/baseline/url-contract.md)
  the marketing e2e tests hold the site to.
- [Token storage](docs/security/token-storage.md).
- [Backlog](docs/backlog.md): open work carried over from finished plans and audits.
- [Active plans](docs/plans/README.md): proposals still being decided or built.
