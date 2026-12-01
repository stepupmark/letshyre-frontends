# 0024 · Brand-coloured text in admin

Accepted 2026-12-01. Narrows the neutral text of [0003](./0003-shadcn-defaults.md) for admin only.

## Context

The shadcn theme sets every text colour to a pure grey, so admin pages read as black and white.
Brand blue reached only primary buttons, active items and a few links.

## Decision

- `apps/admin/app/app.css` overrides the text tokens: navy ink for body text and blue-grey for
  secondary text, in both themes. `packages/ui` is not edited.
- Titles and the active tab use `--brand-text`, set by one rule each in the same file.
- Links and headline numbers take `text-brand-text` where they are written.
- Body text is not brand blue, so links and actions still stand out.
- Status colours keep their meaning.

## Consequences

- Marketing and the app are unchanged, so admin text differs from them.
- A new text link or headline number needs `text-brand-text`; titles and tabs get it on their own.
