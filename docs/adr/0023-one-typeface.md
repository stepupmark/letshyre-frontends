# 0023 · Schibsted Grotesk in every app

Accepted 2026-11-30. Replaces the typeface in [0017](./0017-auth-screens.md) and
[0015](./0015-admin-app.md).

## Context

Marketing switched from the shared Outfit to Schibsted Grotesk because the blog needs a real italic,
and Outfit has none. The app and admin stayed on Outfit, so a visitor who signs up from the site
lands in a product set in a different face. The invitation editor in the app also lets employers
write italics, which Outfit can only fake by slanting the letters.

## Decision

- Marketing, the app and admin all set `--font-sans` to Schibsted Grotesk in their own `app.css`,
  self-hosted from `@fontsource-variable/schibsted-grotesk` (a catalog dependency).
- `packages/ui` keeps importing Outfit, because the shadcn CLI owns it. The browser never downloads
  Outfit, since no element uses it.
- Each app preloads the Latin file. The app also loads the italic file, which the browser fetches
  only when italic text is on screen. Admin has no italic text and loads only the normal file.
- Each app resets `font-variant-numeric` on `::marker`, because Schibsted's tabular figures widen
  the full stop in "1.".
- Auth screens still use one typeface (0017); it is now this one.

## Consequences

- Schibsted, like Outfit, covers only Latin and Latin Extended. Locales in other scripts show the
  system font, as before.
- Schibsted's lightest weight is 400. Weights below `font-normal` render at 400.
- A new app copies `app/styles/` from `apps/app` (docs/new-app.md), override included.
