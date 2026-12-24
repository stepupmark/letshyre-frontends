# 0028 · Dependencies move weekly, with React held on 19.2

Accepted 2026-12-24.

## Context

Dependabot updated only the GitHub Actions. npm packages moved when someone remembered, and an audit
in December found 4 critical and 28 high advisories in the lockfile, Vite's and React Router's among
them. Checking advisories on every pull request would let a new one block unrelated work.

## Decision

- Dependabot proposes npm updates weekly, 7 days after a release, with minor and patch versions in
  one pull request. Actions keep their 14-day wait.
- CI runs `pnpm audit --prod --audit-level high` nightly, never on a pull request or a deploy.
- An advisory is ignored in `pnpm-workspace.yaml` only with its reason beside it. The one there now,
  `GHSA-mrhx-c7xc-m3w5`, sits in shadcn's CLI and an ESLint plugin, which only read our own files.
- React stays on `~19.2`, because 19.3 puts marketing over its JS budget. React Router deprecates
  `viewTransition` for a replacement that needs 19.3, so lint allows that one deprecated prop.
- TypeScript stays on 6.0 until `typescript-eslint` supports a later version.

## Consequences

- A red nightly audit needs an update or a reasoned ignore; it doesn't stop a deploy.
- Moving to React 19.3 means finding the budget first, then replacing `viewTransition` and removing
  the lint exception and Dependabot's ignore rules.
