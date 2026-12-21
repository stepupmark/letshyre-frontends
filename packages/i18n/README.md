# @workspace/i18n

Locale model, i18next setup, formatters and catalog checks shared by every app.

| Import                  | What                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `@workspace/i18n`       | `LOCALES`, `dirFor`, `localePath`, `getI18n`, `addMessages`, `createCatalogLoader`, `format*`, `lh_locale` cookie |
| `@workspace/i18n/react` | `<I18nProvider lang messages>`, `useLocale`, `useFormat`, `useTranslation`, `Trans`                               |
| `@workspace/i18n/node`  | `computeReadiness`, `checkCatalog`, `findUnusedKeys` (build time only)                                            |

## Catalogs

Each app keeps `locales/<locale>/<namespace>.json`. English is the source; other locales may lag.

```ts
const loadMessages = createCatalogLoader(
  import.meta.glob("../locales/*/*.json", { import: "default" })
)
const messages = await loadMessages(lang, ["common", "home"]) // English comes along as the fallback
```

Pass `messages` to `<I18nProvider>`. Keys are typed by declaring `CustomTypeOptions.resources` from the English catalogs in the app.

## Readiness

Each required namespace must have complete, nonblank translations with valid values, balanced tags, matching variables and locale-specific plural forms. Invalid English blocks the build. Marketing publishes complete pages and indexes reviewed languages. The app ships reviewed languages with all namespaces complete.

## CLI

```bash
lh-i18n check --locales app/locales
lh-i18n check --complete --skip candidateGuide --locales app/locales
lh-i18n report --locales app/locales
lh-i18n readiness --locales app/locales --pages app/lib/pages.ts
lh-i18n unused --locales app/locales --src app
```

`check` fails on invalid translations and extra keys. With `--complete` it also fails on missing keys, except in the namespaces given to `--skip`. `pnpm i18n:check` runs it for both apps in CI and before a push.

Run `pnpm i18n:quality` for the per-language JSON report. See the [review guide](../../docs/i18n-glossary.md) for terminology, history flags and approval revisions.

Set `configureI18n({ pseudo: true })` in development to render pseudo-localized copy.
