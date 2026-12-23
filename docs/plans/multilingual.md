# Multilingual: fixes and improvements for marketing and the app

Status: phases 0 to 3 and 6 done on 18 Dec 2026; phase 4's app side
done on 23 Dec 2026 (4.1), its backend side open (4.2), phase 5 waits on reviewers. Reviewed 14 Dec 2026 at
`2b2e59c4`.

Covers the 19 locales in `apps/marketing` and `apps/app`, plus the shared code they use in
`packages/i18n`, `packages/blocks` and `tooling/i18n`. The admin panel is English only and out of
scope.

## Summary

The base is good: typed keys, placeholder and plural checks, right-to-left layout, per-page readiness
on marketing, and lazy-loaded catalogs. Four things need attention, in this order:

1. **The wrong thing controls which languages go live in the app.** It now builds
   in English only because three strings added on 9 Dec have no translations. Adding them would turn
   on 18 languages that no native speaker has reviewed. No check reports either problem.
2. **Some translated screens are broken.** Text runs off phone screens in 8 languages, headings
   overlap in Hindi and Malayalam, and Arabic and Urdu scramble dates, ranges and English text.
3. **Numbers, dates and prices follow different rules** on different screens.
4. **No native speaker has reviewed the translations** (confirmed 14 Dec 2026). The app's list wrongly
   says all 19 are reviewed; marketing's correctly says only English is.

| Phase | Outcome                                       | Size     | Depends on        |
| ----- | --------------------------------------------- | -------- | ----------------- |
| 0     | Languages go live only on purpose             | 1 day    | –                 |
| 1     | No cut-off or overlapping text                | 2–3 days | Phase 0           |
| 2     | Numbers, dates and mixed-direction text agree | 3–4 days | Decision 1        |
| 3     | The chosen language follows the visitor       | 1–2 days | –                 |
| 4     | Errors appear in the reader's language        | 2–3 days | Backend, in part  |
| 5     | Translations are consistent and reviewed      | Ongoing  | Reviewers         |
| 6     | Tests keep it that way                        | 1–2 days | Phases 0, 1 and 2 |

Sizes are rough estimates for one developer and leave out review by native speakers.

## Decisions needed

Settled: the app's translations are unreviewed, so `reviewed.json` goes back to `["en"]` (0.1) and each
language returns after its review (5.3). Decision 1 went with the recommendation: 0–9 everywhere.

| #   | Question                                                   | Recommendation                                                                                                                                                                   |
| --- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Which digits should Urdu, Bengali, Hindi and the rest use? | Western digits (0–9) everywhere. Every `{{count}}` already uses them, and they match what people type and see on invoices.                                                       |
| 2   | Formal or informal "you" in each language?                 | Formal in German, Dutch, French and Hindi. Changed on 23 Dec 2026: Spanish, Italian and Korean are less formal in the product and formal on legal pages (docs/i18n-glossary.md). |
| 3   | Which locales get reviewed first?                          | Hindi, Tamil, Telugu, Kannada, Malayalam and Bengali, as the product is sold in India. Arabic and Urdu next, because both need layout checks too.                                |

## Phase 0: control which languages go live

### 0.1 Correct the review list, then translate the missing strings

- **Problem:** `apps/app/app/locales/reviewed.json` lists all 19 locales, but only English is reviewed.
  ADR 0007 says unreviewed translations never reach production users. Today they are held back only by
  luck: 18 locales lack `resume.notResume`, `resume.errorBody` and the plural `resume.missing` in
  `candidateOnboarding`, added in English only by `cf0ea81b`. `readyLocales()` in
  `apps/app/vite.config.ts` drops any locale with a gap, so the build ships `['en']`.
- **Do, in this order:**
  1. Set `reviewed.json` to `["en"]`. This must land before or with the translations, never after.
  2. Write one batch file per locale. Each needs its own plural forms of `resume.missing`, and
     `{{fields}}` must stay in every form.
  3. Run `pnpm i18n:apply:app <batch-dir>`.
- **Check before deploying:** if production was last deployed before 9 Dec, people may be using the
  translated app now. The next deploy would move them to English, with or without this change.
- **Done when:** a normal build ships English only, and a build with `I18N_PREVIEW=1` ships all 19 and
  opens in Hindi when `lh_locale=hi`. Phases 1, 2 and 5 use that preview build.

### 0.2 Fail the build when a language disappears or has gaps

- **Problem:** nothing caught this.
  - `lh-i18n report` rounds, so a locale with missing strings still shows 100%.
  - `lh-i18n check` skips missing strings and prints "catalogs are consistent".
  - CI runs neither, and the build drops locales without a message.
- **Do:**
  - `packages/i18n/src/cli.ts`: add `check --complete`, which fails on missing strings and lists them.
    Accept the namespaces to skip, so marketing can leave out `candidateGuide` and `employerGuide`.
    Make `report` round down and print the missing count.
  - `apps/app/scripts/postbuild.ts`: print the locales that shipped, and fail if one in
    `reviewed.json` isn't among them.
  - Add a root `i18n:check` script for both apps. Run it in `.github/workflows/ci.yml`, in
    `pnpm verify`, and in lefthook before a push when a locale file changed.
- **Done when:** deleting one Hindi string makes `pnpm i18n:check` and CI fail and name the string. The
  app build fails too once Hindi is in `reviewed.json`.

### 0.3 Make existing translations editable

- **Problem:** in `tooling/i18n/apply.ts` an existing translation always wins, so it can add strings
  but never correct one. Phase 5 needs corrections. Nothing flags a translation whose English has
  since changed either.
- **Do:** add `--replace`, which overwrites only the keys in the batch. Add a command that lists keys
  whose English changed after the translation did, using git history.
- **Known cases:** a check of five locales (hi, ar, es, de, ta) found 49 such marketing strings, nearly
  all just a change of capitals. Four changed meaning and need new translations: `about` `meta.title`
  and `profileDuration.title`, and `contact` `meta.title` and `form.fields.message`. The app has none.

## Phase 1: text that overflows or overlaps

### 1.1 Overflow on phones

Measured at 360 px wide. Each of these makes the page scroll sideways or cuts text off.

| Screen                            | Locales and overflow (px)                               | Cause and fix                                                                                                                                          |
| --------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| App, `/employer/invitations`      | ml 110, ta 96, fr 34, ru 34, kn 31, ja 29, nl 25, es 11 | Header buttons don't wrap: `flex-wrap` in `components/page-header.tsx`. Tabs: scroll inside their own row in `template-library.tsx`.                   |
| App, `/employer/invitations/log`  | ru 119, ta 49, ml 15                                    | Previous and next buttons in `components/pager.tsx`, so every paged list is at risk. Show icons only below `sm`, keeping the label for screen readers. |
| App, `/candidate/sign-in`         | ml 45, ta 23                                            | `layouts/auth-layout.tsx`: the logo is squashed and the role link is cut off. Make the logo `shrink-0` and move the link under the form on phones.     |
| App, `/employer/jobs/new`         | ml 41                                                   | Long word in the upload heading: `min-w-0` and `wrap-break-word`.                                                                                      |
| App, unknown page                 | ml 20                                                   | Long word in the heading of the 404 screen.                                                                                                            |
| App, `/candidate/interview-guide` | ml 19                                                   | Long word in the "What you need" section.                                                                                                              |
| Marketing, home                   | ta 54, ml 40                                            | Hero heading (ta) and professionals heading (ml).                                                                                                      |
| Marketing, `/pricing`             | ml 35                                                   | Hero, badge and FAQ heading.                                                                                                                           |

The log, post-job and interview guide rows were checked in ta, ml, ru, ar, de and kn only.

For the headings, add `wrap-break-word` to the shared heading components (`components/section.tsx`,
`status-page.tsx`, `page-header.tsx`, `auth-heading.tsx`) and drop one size step on phones for Tamil
and Malayalam through the tokens in 1.2.

Also, the Tamil sidebar cuts off two menu names at desktop width ("Find candidates" and "Unlocked
candidates"). Let them wrap to two lines or use shorter translations.

### 1.2 Line height and letter spacing per script

- **Problem:**
  - Large headings use a line height of 1.0 to 1.15. Hindi and Malayalam marks above and below the
    letters run into the next line; the marketing home hero shows it clearly.
  - `tracking-tight` is used about 60 times in each app. Tighter letter spacing breaks joined scripts
    such as Arabic, Urdu and Devanagari.
- **Do:** these utilities read CSS variables, so a few rules in each app's `app/styles/app.css` fix
  every use without touching components:

  ```css
  :root:lang(hi),
  :root:lang(ta),
  :root:lang(te),
  :root:lang(kn),
  :root:lang(ml),
  :root:lang(bn) {
    --tracking-tight: 0em;
    --leading-tight: 1.4;
    --text-3xl--line-height: 1.35;
    --text-4xl--line-height: 1.3;
    --text-5xl--line-height: 1.3;
    --text-6xl--line-height: 1.3;
    --text-7xl--line-height: 1.3;
  }
  ```

  - Add a matching block for `ar` and `ur`. Urdu may need more height. Tune the values by eye.
  - Sizes with a fixed line height, such as `text-4xl/[1.1]`, ignore those variables. Replace them
    with a `leading-display` token in `section.tsx`, `status-page.tsx`, `about-intro.tsx`,
    `post-header.tsx` and `contact-hero.tsx` (marketing) and `pricing-hero.tsx` (app).

- **Done when:** the hero, section headings and sign-in heading show no touching lines in hi, ml, ta,
  bn, ar and ur at 360 and 1280 px, and English looks exactly as before.

### 1.3 Fonts for other scripts

- **Left as is.** Schibsted Grotesk has Latin letters only, and browsers already fall back to a
  script font for the rest (Nirmala UI on Windows, Noto on Android, Kohinoor and Sangam on Apple).
  Naming them would change nothing. Revisit only if reviewers find a script hard to read, and
  update ADR 0023 then.

## Phase 2: numbers, dates and mixed-direction text

### 2.1 One set of formatters

- **Problem:** about 45 places create their own `Intl` formatter, while `@workspace/i18n` already has
  `formatNumber`, `formatCurrency` and `formatDate`, which the app doesn't use. The results differ:

  | Seen in            | Result                                                                                           |
  | ------------------ | ------------------------------------------------------------------------------------------------ |
  | Urdu billing       | The balance shows `12`, the price on the same page shows `۲٬۴۵۰`                                 |
  | Bengali            | Formatted numbers use Bengali digits, counts inside sentences use 0–9                            |
  | Spanish, Italian   | `INR` in place of `₹`; Indonesian shows `Rs`                                                     |
  | Kannada, Malayalam | `123,456` in place of `1,23,456` where the plain locale is used                                  |
  | English dates      | `Dec 4, 2026` in lists, day first in the date field                                              |
  | Marketing and app  | The same price can look different, because one uses `<locale>-IN` and the other the plain locale |

- **Do:**
  1. In `packages/i18n/src/format.ts`, add one map from locale to `Intl` tag. Indian languages,
     English and Urdu use `-IN`, and all use Western digits (`-u-nu-latn`), subject to decision 1.
  2. Default currency to `currencyDisplay: "narrowSymbol"`, and check `₹` grouping in es, it and id.
  3. Move the app's calls to `useFormat`. Start with money: `features/billing/lib/money.ts`,
     `work-step.tsx`, `profile-format.ts` and `lib/format.ts`. Then dates, then the rest. On marketing,
     move `use-money.ts` and `use-rupees.ts`.
  4. Format numbers inside sentences too: use i18next's number format for `{{count}}`, so 1,200
     doesn't read as 1200.
  5. Add a lint rule that blocks `new Intl.NumberFormat` and `new Intl.DateTimeFormat` in the apps.
- **Test:** a unit test of the locale map with one price, one large count and one date per locale.

### 2.2 Accept local digits

- **Problem:** Arabic, Urdu, Hindi and Bengali keyboards can type their own digits. The date field
  (`components/date-field.tsx`), phone number (`features/auth/lib/phone.ts`), sign-in code
  (`code-input.tsx`), share settings (`share.schema.ts`) and candidate search filters drop or reject
  them. Only pay and Aadhaar convert them, through `asciiDecimal`.
- **Do:** add `asciiDigits` to `app/lib/forms.ts` beside it and call it before any digit check.
- **Test:** `asciiDigits` for the Arabic, Persian, Devanagari and Bengali digits, plus one phone number.

### 2.3 English inside Arabic and Urdu

- **Problem:** seen in the rendered app:
  - The job list shows a date torn apart: `3 · Pune, India` with the month on the far side.
  - `70%+` appears as `+70%`, and `40%–69%` runs backwards.
  - AI notes in English end with the full stop at the front.
- **Do:**
  - Add a `joinFacts` helper in `app/lib` that wraps each part in Unicode isolates (U+2068 and U+2069)
    and joins with " · ". Use it in the 20 or so places that call `.join(" · ")`, starting with
    `recent-jobs.tsx`, `job-card.tsx`, `job-columns.tsx`, `person.tsx` and `unlocked-card.tsx`.
  - Wrap text that comes from the API or a person in `<bdi>` or give it `dir="auto"`: AI notes, job
    descriptions, company details, names and emails inside sentences.
  - Wrap `70%+`, `40%–69%`, `{{min}}+` and similar ranges in the Arabic and Urdu catalogs.
- **Done when:** the dashboard, candidate pool, scorecard and invoices read correctly in ar and ur, as
  confirmed by someone who reads Arabic or Urdu.

### 2.4 Legal dates

- **Problem:** `features/legal/components/legal-header.tsx` formats a date with no time in the reader's
  own time zone. West of UTC it can show the day before, and differ from the prerendered page.
- **Do:** pass `timeZone: "UTC"`.

### What shipped, and what didn't

- English dates now read day first everywhere ("4 Dec 2026"), as they do in India.
- Kannada and Urdu keep Western grouping (1,234,567): that is what CLDR gives `kn-IN` and `ur-IN`.
- Spanish groups four-digit prices without a separator (2450 ₹), per CLDR.
- In Arabic and Urdu every string placed into a sentence is isolated, not only names and emails.
- 2.3 still needs a reader of Arabic or Urdu to confirm the screens.

## Phase 3: keep the language

### 3.1 From marketing to the app

Readers see the benefit once the first locale passes review.

- **Problem:** someone reading `/hi` who never used the language menu has no language cookie, and app
  links carry no language. The app then follows their browser, which is often English.
- **Do:** add `?lang=<locale>` to the links in `apps/marketing/app/lib/app-links.ts`. In
  `apps/app/app/lib/i18n`, use it first, save it to the cookie and remove it from the address.
- **Test:** `resolveLocale` order: link, then cookie, then browser, then English.

### 3.2 Switching language inside the app

- **Problem:** changing language reloads the page. Onboarding and job posting save drafts, but
  registration keeps its answers in memory, so they look likely to be lost. This wasn't tested.
- **Do:** test it. If they are lost, load the new language without a reload, or ask before reloading a
  form with unsaved answers.
- **Also:** give the user menu the searchable language list the other pickers use. It currently lists
  all 19 with no search. Set `lang` and `dir` before the first paint to avoid a left-to-right flash.

### 3.3 Pages missing in a language

- **Problem:** `/hi/candidate-guide` and `/hi/employer-guide` don't exist by design, but they show an
  English 404 marked as Hindi and log a React Router error. Other unknown Hindi addresses correctly
  show a Hindi 404.
- **Do:** show the Hindi 404 with a link to the English guide. `/en/interview-guide` logs the same
  error; fix both in the same change.

### 3.4 A way back

- **Check:** `VITE_LANGUAGE_SWITCHER` must be `true` in production. The app picks a language from the
  browser even when the menu is hidden, so otherwise people can't change it back.

### What shipped, and what didn't

- Switching language reloads the page and keeps registration answers; the about step now also keeps a
  typed email that no code was sent to yet.
- The user menu opens a searchable list in a dialog. `lang` and `dir` are set when `lib/i18n` loads,
  before React renders.
- The 404 file is hydrated as `/404` and the address restored, so a missing guide renders one page
  with a link to the English one, and `/en/interview-guide` links to the candidate guide.
- 3.4 is unconfirmed: the live site shows no language menu, so the repository variable
  `VITE_LANGUAGE_SWITCHER` is probably unset. Someone with access has to set it to `true`.
- A local `apps/app/.env` with `VITE_COOKIE_DOMAIN=.letshyre.ai` makes localhost drop the language
  cookie, so a switch doesn't stick there. Leave it empty for local work.

## Phase 4: errors and server text

The app side is done (4.1). Error codes from the backend (4.2) are still needed: until then the app
recognises reasons by their English wording, so a reworded message falls back to English text.

### 4.1 English messages from the server

- **Problem:** raw server messages appear in every language in:
  - both onboarding forms, company details, team members and job posting
  - email templates, shared links, checkout, coupons and the invitation log
- **Done:** `useServerMessage` in `app/lib/api-error.ts`. An English page shows the server's text.
  Other languages show a translated reason when it's a known one (required, in use, too long, too
  short, file type or size, expired, limit reached). Otherwise they show the translated message
  with the server's text below it, marked `lang="en"`.

### 4.2 Work for the backend team

| Needed                                                     | Why                                                                                    |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| A stable error code on every error                         | `features/auth/lib/errors.ts` matches English sentences, so a wording change breaks it |
| The user's language saved on the account                   | Codes, invitations and emails go out in English                                        |
| `Accept-Language` support for the assistant and scorecards | AI text is English in every language                                                   |
| Codes for industries, roles and plan descriptions          | The app can then translate "For teams hiring every week"                               |

**Don't send `Accept-Language` before the error codes exist.** Translated error text would break the
sign-in error handling.

Until then, mark English API text with `lang="en"` so screen readers pronounce it properly.

## Phase 5: translation quality and review

### 5.1 Glossary and tone

- **Problem:**
  - "Credits" has four different words in Arabic. Out of 353 short English strings used more than
    once, 50 to 76 have more than one translation in each of hi, te, ta, ar, ja, fr, es and de. Some are right for
    their context.
  - Spanish, Dutch and German mix formal and informal "you" between sections.
  - Hindi spells the same word two ways (जाँचें and जांचें).
- **Do:** write `docs/i18n-glossary.md` with about 40 product terms (credit, unlock, scorecard,
  candidate, interview, match and so on), the tone from decision 2, and words that stay in English.
  Apply it with `--replace` from 0.3, one locale per change.

### 5.2 Strings still in English

- "2021 – now" on the home page, in 18 locales.
- "All rights reserved." in Japanese and Korean.
- The two audience guides stay English until their content is final.

### 5.3 Native review

App availability and marketing indexing have separate approvals. Follow the
[review procedure](../i18n-glossary.md#recording-native-review) for each project.

## Phase 6 — Controlled rollout

Start with English and Hindi. Keep Hindi in app preview and leave its published marketing
pages out of search until the corresponding review is recorded. Suggested later groups are
Telugu, Tamil, Kannada and Malayalam, then Bengali, Urdu and Arabic, then French, Spanish,
German, Portuguese, Italian and Dutch, then Japanese, Korean, Indonesian and Russian.

1. Run `node tooling/i18n/quality.ts`. Give the reviewer the English and translated copy,
   and the flagged keys. Check sign-in, billing, legal and error text first.
2. Use a local review build with `VITE_ENV=staging`, `I18N_PREVIEW=1`,
   `VITE_LANGUAGE_SWITCHER=true` and `VITE_INDEXABLE=false`. Use localhost URLs and an empty
   cookie domain. The beta marketing host shares the live app and cannot isolate a preview.
3. Verify sign-in, dashboard, invitations and billing on a phone-width screen. Switch
   languages on pricing, follow registration into the app and return to the marketing root.
   Check that the saved language survives and the app retains entered form values.
4. Record each sign-off separately, with the report's `revisions`. Run `node tooling/i18n/quality.ts --verify`. Build with
   `VITE_ENV=production` and `I18N_PREVIEW` unset. Compare the app's emitted catalogs with
   its approved list. Check marketing canonicals, robots, hreflang and sitemap membership
   against its own approvals. Untranslated guides must still return 404.
5. After deployment, check the smoke results for the saved-language redirect and localized
   home page. Watch for missing keys, failed catalog requests and sign-in or checkout errors.
   If a release regresses, redeploy the affected project's last good artifact and revert
   its approval change before the next build. Leave the other project's approvals intact.

## Later

- Share images are English only. Generate them per locale once a locale is reviewed and indexed.
- Review fixed plurals such as "{{min}}–{{max}} yrs" and "Up to {{max}} days" (17 found) in languages
  with several plural forms.
- `lh-i18n unused` reports 187 app and 145 marketing keys, mostly keys built at run time. It needs an
  allowlist before it's useful.

## How this was checked

- Read the i18n code in both apps and `packages/i18n`, and scanned every catalog for missing strings,
  placeholders, wrong scripts, terms and tone.
- Ran the app build's own readiness function: 1 of 19 locales complete.
- Rendered both sites with test data. Marketing: 7 pages in 19 locales at 360 and 1280 px. The app: 15
  screens in the same locales and widths, and 18 more at 360 px in 6 locales. Because the app ships
  English only today, this used a temporary copy with the three missing strings filled in.

**Not checked:**

- The live site, and the production value of `VITE_LANGUAGE_SWITCHER`.
- Real phones. Fonts came from Windows, so line heights and overflow will differ a little on Android
  and iOS.
- The meaning of the translations. Counts of terms and tone come from text matching, so treat them as
  a guide for reviewers.
- Screens behind real data, such as payment, resume upload and recording playback.
