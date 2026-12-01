# apps/admin

The internal admin panel: candidates, employers, KYC, jobs, payments, credits, coupons and platform
settings. Client-only SPA, English only, never indexed (ADR 0015). The root CLAUDE.md applies here
too; README.md has the page walkthrough and hosting needs.

## Differences from the other apps

- English only: copy is written inline and `i18next/no-literal-string` is off. Don't add locales.
- Routes are flat files; the file name is the URL. A list route re-exports `shouldRevalidate` from
  `@/lib/search-params` so typing in a filter doesn't rerun its loader.
- Filters live in the URL through each feature's `search-params.ts`.
- The shell gets the account menu and palette searches as props from `routes/dashboard.tsx`.
  Sidebar entries go in `app/lib/navigation.ts`.
- One module-level `queryClient` in `lib/query/query-client.ts`, not one per render as in the app.
  Loaders prefetch into it and `endSession()` clears it, and both run outside React.
- Toasts and invalidation come from mutation `meta` (`successMessage`, `errorMessage`,
  `invalidates`) through the client's `MutationCache`, so a mutation hook stays a few lines.
  `meta.invalidates` lists only the keys that mutation changed.

These differences are deliberate. Everything else, including import order, follows the app.

## Rules

- Admin supports 768px and wider. Narrower screens get `SmallScreenNotice` instead of the app, so
  don't build phone layouts, card fallbacks or mobile sheets. Check 768, 1280 and 1536px.
- Titles and the active tab are brand blue from `app/app.css`; give text links and headline numbers
  `text-brand-text`, and leave body text on the default ink (ADR 0024).
- Page headers: `PageHeader` on list pages, `DetailPage` on pages with a back link or a single
  record (it also owns the loading and error states). Summary numbers go in a `KpiStrip`, list
  filters in a `FilterBar`, and `DataTable` columns that can go below `lg` get `priority: "low"`.
- Mutations set `meta.successMessage` and `meta.invalidates`; destructive actions go through
  `ConfirmDialog`.
- Tables use `DataTable` with columns typed as `DataTableColumn<T>`.
- User links go through `<ExternalLink>` / `safeUrl()` from `@workspace/api`; personal identifiers through
  `<SensitiveValue>`.
- No new inline scripts: the CSP only allows the hashed ones in `index.html`.
- E2E covers access, session, money, KYC decisions and the CSP smoke, and `screens.spec.ts` opens
  every route at 768px under axe in both themes. Every API call is mocked; `e2e/mocks.ts` holds a
  full set, and a new route goes in its `ROUTES`.

## Budget

`scripts/postbuild.ts` fails the build over 175 kB of initial JS (gzip) and adds `noindex`.
