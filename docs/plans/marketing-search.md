# Marketing search: SEO, answer engines and AI citations

Status: under way. Phase 0: IndexNow fixed; the rest needs account access. Phase 1: 1.1 and 1.4
done, 1.2 and 1.3 wait on decisions 1–3. Phases 2 and 3 done on 16 Dec, with the notes under each
item. Phases 4 and 5 done the same day, with their notes; the first monthly AI answers entry
is still to be written. Audited 16 Dec 2026 at `32e9d5ce`, against the code and the live
site at `https://www.letshyre.ai`.

Covers `apps/marketing` and its edge functions in `infra/cloudfront`. Translation quality and
when each locale gets indexed are in [multilingual.md](multilingual.md) and aren't repeated here.

## Summary

The base is in good shape. ADR 0020 and ADR 0027 already cover most of what a 2026 audit checks
first, and postbuild enforces it on every page:

- Every page is prerendered with its title, description, canonical, hreflang, Open Graph and
  JSON-LD, so crawlers that don't run JS see the full page, FAQ answers included (`<details>`).
- One entity graph (Organization, WebSite, SoftwareApplication) linked by `@id`, plus FAQPage,
  BreadcrumbList, BlogPosting, CollectionPage, DefinedTerm and Offer markup.
- A sitemap index split by kind, `lastmod` from git, hreflang and `x-default` only for reviewed
  locales, and unreviewed locales `noindex`.
- `robots.txt` names AI answer and training crawlers in two groups, `llms.txt` comes from the page
  registry, and IndexNow runs after a deploy.
- The edge redirects `beta.` and `http://`, removes trailing slashes, sends `X-Robots-Tag` off the
  indexed host, returns real 404s, and caches HTML with `must-revalidate`.

No finding stops Google or Bing from crawling or indexing the site. The gaps sit in four areas, in
this order:

1. **One thing is broken in production:** `letshyre.ai/<path>` returns 404 instead of redirecting.
2. **Entity clarity.** Answer engines can't say who runs LetsHyre, where it's based or who writes
   its advice. On two pages the same `@id` describes the product in two different ways.
3. **Answerable content.** Headings are slogans, glossary pages are thin, and demo text such as a
   made-up resume sits in the HTML where snippets and AI answers can quote it.
4. **Share images and speed.** Share images are 1024 px wide, below the 1200 px Google Discover
   needs for large previews. The home page loads about 271 kB of gzipped JS.

| Phase | Outcome                              | Size     | Depends on       |
| ----- | ------------------------------------ | -------- | ---------------- |
| 0     | Nothing broken on the live site      | ½ day    | GoDaddy access   |
| 1     | One clear, consistent entity         | 2–3 days | Decisions 1, 2   |
| 2     | Pages that answer questions directly | 3–5 days | Phase 1, in part |
| 3     | Share images and markup polish       | 1–2 days | –                |
| 4     | A lighter home page                  | 2–4 days | –                |
| 5     | Measure it and keep it that way      | Ongoing  | Phase 0          |

Sizes are rough estimates for one developer.

## Decisions needed

| #   | Question                                                                                                       | Recommendation                                                                                                                                                                                                                                          |
| --- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Which company facts may the site state? Legal name, city, founding year, founders.                             | Publish at least the legal name, the city (the terms already name Hyderabad courts) and the founding year. ADR 0020 left them out only because the site didn't state them. Once a page says them, the Organization can carry them.                      |
| 2   | Who signs or reviews the money and employment-law posts (gratuity, labour codes, ESOPs, notice buyouts, CTC)?  | One named reviewer with a relevant background, such as an HR lead or a chartered accountant, on every post about pay, tax or labour law. These are "your money" topics, where Google weighs who wrote the advice most. The backlog already tracks this. |
| 3   | The About page may be retired (see the memory note on unfinished pages). Where do the company facts live then? | Keep a page whose job is the company: About, or a short "Company" section on home. Answer engines need one page to cite for "who is behind LetsHyre".                                                                                                   |
| 4   | Settled 2026-12-16: GoDaddy can't keep the path, so bare paths 404 and that's accepted for now (ADR 0027).     | First check GoDaddy's forwarding options for one that keeps the path. If there's none, decide whether a path-less redirect to home is acceptable. Very few links use the bare domain with a path today.                                                 |

## Findings

Severity: **High** costs traffic or citations now. **Medium** limits how well pages rank or get
quoted. **Low** is polish. Nothing rates Critical: no finding blocks crawling or indexing.

### High

| ID  | Finding                                                                                                                                                                                                                                                                                                                                                                                                                               | Where                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| H1  | **Bare-domain deep links 404.** `https://letshyre.ai/en/pricing` and `http://letshyre.ai/en/pricing` return 404 from GoDaddy's forwarder (`Server: awselb/2.0`). Only `/` forwards, and it drops the path. The launch checklist requires a 301 that keeps the path. A link anyone shares without `www` is lost.                                                                                                                       | GoDaddy forwarding; [launch-checklist.md](../launch-checklist.md) "Production"; ADR 0027 "Consequences"               |
| H2  | **The same `@id` describes the product in two ways.** `#software` on home is named "LetsHyre — AI Hiring Platform for Experienced Professionals" and carries an `AggregateOffer` for 3 offers. On pricing it's named "LetsHyre", has a different description and URL, and lists 4 offers. Search and answer engines merge nodes by `@id`, so they see contradictory facts. Postbuild checks that `@id`s resolve, not that they agree. | `app/features/home/lib/home-json-ld.ts:27`, `app/features/pricing/lib/pricing-json-ld.ts:31`, `scripts/seo-checks.ts` |
| H3  | **No company facts anywhere.** The Organization node has a name, logo, `sameAs` and a support email, but no description, legal name, location or founding date, because no page states them. The About copy is generic ("Redefining hiring with AI-powered interviews", a mission and a vision) and names no people or place. AI answers to "who is behind LetsHyre" or "is LetsHyre legit" have nothing to cite.                     | `app/lib/seo/schema.ts:8`, `app/locales/en/about.json`, `app/features/about/`                                         |
| H4  | **No named authors on money and law advice.** `AUTHORS` is empty, so every post is by the Organization. Posts on gratuity, labour codes, ESOPs, notice buyouts and CTC are "your money" topics. For these, Google's quality guidelines and AI engines both favour a named, qualified writer or reviewer. The `reviewedBy` support already exists.                                                                                     | `app/lib/blog/authors.ts`, `content/blog/*/en.mdx`, [backlog.md](../backlog.md) "Named authors"                       |

### Medium

| ID  | Finding                                                                                                                                                                                                                                                                                                                                                                                             | Where                                                                                                                                        |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | **Share images are 1024 × 535.** Google Discover needs images at least 1200 px wide for large previews, even with `max-image-preview:large`, and LinkedIn recommends 1200 × 627. This covers the page images and every post's `og.jpg`.                                                                                                                                                             | `scripts/share-images.ts:12`, `scripts/blog-og.ts`, `app/lib/seo/meta.ts:93`, `public/og/*.jpg`, `content/blog/*/og.jpg`                     |
| M2  | **Demo content can be quoted as fact.** The hero's sample resume ("Vyshnavi Rao, Frontend engineer · 7 years"), the sample job and the match cards are real text in the HTML. Snippets and AI answers can lift them, for example as if a named person were a LetsHyre candidate. Nothing on the site uses `data-nosnippet`.                                                                         | `app/features/home/components/hero-resume.tsx`, `journey-cards.tsx`, `app/components/art/`, `app/features/*/components/art/`                 |
| M3  | **Headings are slogans, not answers.** Home's h2s are "From job post to first call.", "Pay only for the people you want to meet." and "Questions, answered.". Answer engines split pages at headings and quote what follows, so a heading that names the topic ("How LetsHyre pricing works") gets matched to more questions. The one plain definition of LetsHyre sits in the FAQ near the bottom. | `app/locales/en/home.json`, `app/features/home/components/`                                                                                  |
| M4  | **Glossary term pages are thin and their titles miss the query.** A term page is a short definition plus a list of posts, about 330 words including the header and footer. The title reads "CTC, hiring glossary", while people search "what is CTC" or "CTC meaning". The 15 near-empty pages are what Google's scaled-content guidance warns about.                                               | `app/locales/en/blog.json:10` (`termTitle`), `content/glossary/*/en.mdx`, `app/lib/seo/blog-pages-meta.ts:90`                                |
| M5  | **Few contextual internal links.** Home links to 11 internal URLs, all from the header, footer and CTAs. Pricing and the guides don't link to the posts that explain them, such as `credits-vs-subscription` and `before-you-unlock`. The glossary is linked only from inside the blog.                                                                                                             | `app/layouts/site-footer-links.ts`, `app/features/pricing/pricing-page.tsx`, `app/features/employer-guide/`, `app/features/candidate-guide/` |
| M6  | **The home page is heavy for a landing page.** Measured live, the 47 modules it preloads come to about 271 kB gzipped, close to the 280 kB budget. Lighthouse only warns on performance, LCP and TBT, and nothing tracks INP. The backlog already flags hydration waiting on `requestAnimationFrame`.                                                                                               | `scripts/postbuild.ts:48`, `lighthouserc.cjs:34`, `app/features/home/`, `app/entry.client.tsx`                                               |
| M7  | **Launch steps that aren't confirmed.** The checklist still has Search Console and Bing verification, sitemap submission, the Rich Results Test, and setting `INDEXNOW_KEY` open. The audit couldn't check them from outside. Without them there's no coverage, hreflang or Core Web Vitals field data, and Bing (which also feeds Copilot) learns about pages slowly.                              | [launch-checklist.md](../launch-checklist.md), `.github/workflows/deploy.yml:199`                                                            |

### Low

| ID  | Finding                                                                                                                                                                                                                                                           | Where                                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| L1  | `llms.txt` lists pages but no facts. It skips home and has nothing on who the product is for, the free credits, the price per unlock, payment in INR or the Windows-only app. Google doesn't read it. Some AI tools do, and it's generated, so it can't go stale. | `scripts/llms.ts:17`, `scripts/postbuild.ts` (llms block)                  |
| L2  | Post dates are date-only (`2026-12-14`). Google recommends a full ISO 8601 time with a time zone on `datePublished` and `dateModified`, and on `article:*_time`.                                                                                                  | `app/lib/seo/post-meta.ts`, `app/lib/seo/schema.ts` (`blogPostingSchema`)  |
| L3  | `DefinedTerm.inDefinedTermSet` is a bare URL rather than a reference to the glossary's DefinedTermSet node. The blog WebPage also lacks `primaryImageOfPage` and `breadcrumb`.                                                                                    | `app/lib/seo/blog-schema.ts:42`, `app/lib/seo/schema.ts` (`webPageSchema`) |
| L4  | WebSite and Organization `url` is `https://www.letshyre.ai`, which 301s to `/en`. Google picks the site name from the home page's WebSite markup, so check after launch that the results show "LetsHyre", and use the trailing-slash form Google's examples use.  | `app/lib/seo/schema.ts:13`, `:30`                                          |
| L5  | WebSite `inLanguage` lists all 19 locales, though 18 are `noindex`. `og:locale` is `en_US` for a product sold in India, where `en_IN` is more accurate.                                                                                                           | `app/lib/seo/schema.ts:31`, `packages/i18n/src/config.ts:73` (`OG_LOCALE`) |
| L6  | Some descriptions differ from their page: the AboutPage `description` differs from its meta description, and the desktop app's SoftwareApplication says only "Get the LetsHyre desktop app for Windows."                                                          | `app/features/about/`, `app/features/download/lib/download-json-ld.ts`     |
| L7  | The AI crawler list in `robots.txt` was last set on 9 Dec. Agents change often, and Meta-ExternalFetcher is missing, for example. Everything falls under `User-agent: *` anyway, so this only affects which groups could be blocked one at a time.                | `scripts/sitemap.ts:100`                                                   |

### Checked and fine

- **Crawling and indexing:** `robots.txt`, the sitemap index (7 blog and 16 glossary URLs today),
  `x-default`, self-referencing canonicals, `og:url`, and `<html lang>` and `dir` on every page.
- **Non-production:** `beta.` 301s to `www`, and a noindex build still allows crawling so
  crawlers can see the `noindex`. `.data`, `search.json` and `feed.xml` send `X-Robots-Tag`.
- **Edge:** HTTPS and HSTS, `/en/` → `/en`, real 404s with the prerendered page, correct
  `Content-Type` with charsets, hashed assets `immutable`, and HTTP/2 and HTTP/3.
- **Headings and accessibility:** one `h1` per page (postbuild checks it), alt text on every
  image, a skip link, a `main` landmark, and axe in e2e with Lighthouse accessibility ≥ 0.95.
- **Translations:** unreviewed locales are `noindex` and left out of hreflang and the sitemap
  (`/hi` checked live). This stays until review, per multilingual.md phase 5.
- **Retired schema types stay out:** no HowTo, no SearchAction, no ratings without real reviews.

### JobPosting doesn't apply

JobPosting markup belongs only on a public page for one open job that a job seeker can apply
from. Marketing has no such pages: jobs live behind sign-in in the app, and candidates are matched
rather than applying from a listing. Adding JobPosting to marketing pages would break Google's
job posting guidelines. Public job pages would be a product decision of their own, with hiring
details on the page, expiry dates and removal of filled jobs. They're out of scope here.

## Phase 0: nothing broken on the live site

### 0.1 Redirect the bare domain with its path (H1)

- **Done as far as GoDaddy allows:** `letshyre.ai/` 301s to `https://www.letshyre.ai/`, but paths
  still 404 and no forwarding setting keeps them. Accepted for now and recorded in ADR 0027,
  the launch checklist and docs/deployment.md.

- **Do:** in GoDaddy, look for a forwarding option that keeps the path, set as a permanent 301
  to `https://www.letshyre.ai`. If GoDaddy has none, record decision 4 in ADR 0027 and in the
  launch checklist, so the checklist doesn't claim a redirect that can't exist.
- **Files:** `docs/adr/0027-www-canonical-host.md`, `docs/launch-checklist.md`,
  `docs/deployment.md` §10.
- **Verify:** `curl -sI https://letshyre.ai/en/pricing` and `curl -sI http://letshyre.ai/en/pricing`
  both return `301` with `Location: https://www.letshyre.ai/en/pricing`.

### 0.2 Finish the search console steps (M7)

- **Done 16 Dec:** IndexNow had never sent anything. `INDEXNOW_KEY` is set in CI, but Turbo's
  strict env mode dropped it from the build, so postbuild never wrote the key file and the deploy
  step found `/<key>.txt` missing. `turbo.json` now lists it in the build task's `env`.
- **Done 17 Dec:** `letshyre.ai` is a Domain property in Search Console, verified by DNS TXT,
  with the sitemap submitted and indexing requested for `/en`. Bing imported it from Search
  Console. Old bare-domain pages (`letshyre.ai/en`, `/bn/`) still show as indexed; they return
  404 and drop out on recrawl. Don't use the Removals tool on them: it also hides the `www` pages.
- **Do:** run the Rich Results Test on `/en`, `/en/pricing`, `/en/download`, one post and one
  glossary term.
- **Files:** `turbo.json`, then ticking items in `docs/launch-checklist.md`.
- **Verify:** both consoles list the three child sitemaps as read without errors. The deploy log
  shows "indexnow: sent N url(s)". `https://www.letshyre.ai/<key>.txt` returns the key.

## Phase 1: one clear, consistent entity

### 1.1 Define `#software` in one place (H2)

- **Do:** add one `productSchema()` to `app/lib/seo/schema.ts` that both pages call, with the
  name "LetsHyre", one description and `url` pointing at `/en`. Home keeps it with an
  `AggregateOffer`. Pricing adds its `Offer`s to the same node instead of renaming it. In
  `scripts/seo-checks.ts`, add a cross-page check: every node with the same `@id` must have the
  same `name`, `url` and `description` on every page it appears.
- **Files:** `app/lib/seo/schema.ts`, `app/features/home/lib/home-json-ld.ts`,
  `app/features/pricing/lib/pricing-json-ld.ts`, `scripts/seo-checks.ts`, `scripts/postbuild.ts`,
  `app/lib/seo/schema.test.ts`.
- **Verify:** `pnpm --filter marketing exec vitest run app/lib/seo/schema.test.ts`. Then
  `pnpm --filter marketing build`: postbuild fails if the names are made to differ again, and
  passes as built.

### 1.2 State the company facts (H3, decisions 1 and 3)

- **Do:** add a short "Company" block to the About page (or wherever decision 3 puts it): legal
  name, city, founding year, founders with links to their profiles, and what LetsHyre does in two
  sentences. Then give the Organization a `description`, `legalName`, `foundingDate`, `address`
  (city and country), `areaServed: India` and `founder`, all read from the same copy so the
  markup matches the page. Add `sameAs` profiles that exist outside the site, such as Crunchbase
  or a Wikidata item, once they exist. Update ADR 0020's "Not done, on purpose".
- **Files:** `app/locales/en/about.json` (and the 18 other locales through `pnpm i18n:apply`),
  `app/features/about/`, `app/lib/seo/site.ts`, `app/lib/seo/schema.ts`,
  `docs/adr/0020-search-and-answer-engines.md`.
- **Verify:** the Rich Results Test and validator.schema.org show the Organization with no
  warnings. `pnpm e2e:marketing e2e/seo.spec.ts e2e/about.spec.ts` passes, with
  `e2e/seo-allowlist.ts` updated for the changed JSON-LD.

### 1.3 Name a writer or reviewer on advice posts (H4, decision 2)

- **Do:** fill `AUTHORS` with photo, job title and a LinkedIn URL. Set `reviewedBy` on every post
  tagged with pay, tax or labour law, and `author` where a person wrote it. Make `pnpm blog:check`
  fail when a post in those topics has no `reviewedBy`.
- **Files:** `app/lib/blog/authors.ts`, `public/authors/`, `content/blog/*/en.mdx`,
  `scripts/blog-lint.ts`, `scripts/blog-lint.test.ts`.
- **Verify:** `pnpm --filter marketing exec vitest run scripts/blog-lint.test.ts`. A built post
  shows "Reviewed by", and its WebPage JSON-LD carries `reviewedBy` with a `Person`.

### 1.4 Put the facts into `llms.txt` (L1)

- **Do:** add a "Key facts" section generated from the same sources as the pages: the price
  snapshot (free credits, price per unlock, INR, no subscription), the audiences, the platforms
  and, after 1.2, the company facts. Nothing typed by hand, so it can't drift.
- **Files:** `scripts/llms.ts`, `scripts/postbuild.ts`, a new `scripts/llms.test.ts`.
- **Verify:** the new test, then `pnpm --filter marketing build` and read `build/client/llms.txt`.

## Phase 2: pages that answer questions directly

Copy changes to home touch all 19 locales and go through `pnpm i18n:apply`. Blog and glossary
content is English only.

### 2.1 Descriptive headings and a definition near the top (M3)

- **Done:** each home section's eyebrow is now part of its `h2` ("How it works From job post to
  first call."), and professionals and the FAQ got eyebrows of their own. The hero already says
  what LetsHyre is, so no new definition block was added.

- **Do:** keep the slogans as display lines, but give each home section a heading that names its
  topic: how it works, what candidates are, pricing, FAQ. Place a two-sentence definition of
  LetsHyre (what it is, who it's for, how you pay) under the hero, as plain text. Do the same on
  pricing ("How LetsHyre pricing works").
- **Files:** `app/locales/*/home.json`, `app/locales/*/pricing.json`,
  `app/features/home/components/`, `app/features/pricing/components/pricing-hero.tsx`.
- **Verify:** `pnpm e2e:marketing e2e/home.spec.ts e2e/pricing.spec.ts e2e/i18n.spec.ts`. The
  built HTML's heading outline reads as a list of topics. Arabic still lays out correctly.

### 2.2 Keep demo content out of snippets (M2)

- **Done:** the hero resume and journey cards carry `data-nosnippet`, and postbuild fails any
  `role="img"` illustration without it. The employer guide's worked examples ("Unlock one
  interview for Meera") are real explanations and stay quotable.

- **Do:** add `data-nosnippet` to the wrapper of every illustration that shows sample people,
  resumes, jobs or scores. `aria-hidden` already hides some from screen readers; this hides them
  from search snippets and Google's AI features.
- **Files:** `app/features/home/components/hero-resume.tsx`, `journey-cards.tsx`, `proof.tsx`,
  the `components/art/` folders in each feature.
- **Verify:** `pnpm --filter marketing build`, then check that "Vyshnavi Rao" in
  `build/client/en/index.html` sits inside an element with `data-nosnippet`. A small postbuild
  check can hold this: sample names from `home.json` must not appear outside such an element.

### 2.3 Glossary pages worth landing on (M4)

- **Done in part:** term titles read "CTC: what it means". The terms already carry worked
  examples, so making them longer waits for the named reviewer in 1.3, since most are about pay
  and labour law.

- **Do:** change `termTitle` to the question people search for, such as "What is CTC? Meaning
  and example". Extend each term to a full answer: the definition first, a worked example with
  Indian figures, a common mistake, related terms and one cited source. Merge or drop terms
  that can't support that. The page model already supports sources.
- **Files:** `app/locales/en/blog.json`, `content/glossary/*/en.mdx`,
  `app/features/blog/term-page.tsx`, `app/lib/seo/blog-pages-meta.ts`.
- **Verify:** `pnpm --filter marketing blog:check`, `pnpm e2e:marketing e2e/blog.spec.ts`, and
  postbuild's title width check. Each term page has at least one h2 below the definition.

### 2.4 Contextual internal links (M5)

- **Done in part:** pricing and both guides end with "Further reading", picked in
  `FURTHER_READING` in `app/lib/pages.ts`. Each post shows once it's published in that locale.
  The glossary stays out of the footer: it exists only in English, and footer links are gated by
  page id.

- **Do:** add a "Read more" block to pricing and each guide that links to two or three posts on
  the same subject, chosen in the page registry rather than in components. Add the glossary to the
  footer's Company column. Link glossary terms from the guides where they're first used.
- **Files:** `app/lib/pages.ts` or a small `related` map in `app/lib/`,
  `app/features/pricing/pricing-page.tsx`, `app/features/employer-guide/`,
  `app/features/candidate-guide/`, `app/layouts/site-footer-links.ts`, `app/locales/*/common.json`.
- **Verify:** `pnpm --filter marketing build`. Postbuild already fails a link to a page that
  wasn't prerendered, so a post scheduled for later can't be linked early. Count the unique
  internal links on `/en/pricing` before and after.

## Phase 3: share images and markup polish

### 3.1 1200 × 630 share images (M1)

- **Done:** posts are redrawn at 1200 × 630. The page images in `public/og` have no source in the
  repo, so they were scaled up from 1024 × 535. Re-export them from the design file when you can.

- **Do:** generate page and post share images at 1200 × 630 and update the width and height
  tags. Regenerate the existing images with the scripts.
- **Files:** `scripts/share-images.ts`, `scripts/blog-og.ts`, `app/lib/seo/meta.ts`,
  `public/og/*.jpg`, `content/blog/*/og.jpg`.
- **Verify:** `pnpm --filter marketing build` (postbuild checks `og:image` exists). Check the
  file sizes with `file public/og/*.jpg`. Test a post URL in LinkedIn's Post Inspector after
  deploy.

### 3.2 Markup details (L2, L3, L4, L5, L6)

- **Done, apart from two items:** `inDefinedTermSet` stays a URL, because a reference to another
  page's `@id` fails postbuild's same-page check and a URL is valid. AboutPage keeps its own
  description, like every other page's `schemaDescription`.

- **Do:**
  - Write post dates as full ISO times with `+05:30`.
  - Give the glossary's DefinedTermSet an `@id` and point terms at it.
  - Add `primaryImageOfPage` and `breadcrumb` references to post WebPages.
  - Use the trailing slash on the WebSite and Organization `url`.
  - List only indexable locales in WebSite `inLanguage`.
  - Use `en_IN` for `og:locale`; it's shared with the app, so check its share cards.
  - Align the AboutPage and desktop app descriptions with their meta descriptions.
- **Files:** `app/lib/seo/schema.ts`, `app/lib/seo/blog-schema.ts`, `app/lib/seo/post-meta.ts`,
  `app/lib/seo/blog-pages-meta.ts`, `app/features/download/lib/download-json-ld.ts`,
  `app/features/about/`, `packages/i18n/src/config.ts`.
- **Verify:** `pnpm --filter marketing exec vitest run app/lib/seo/schema.test.ts`, the build,
  `pnpm e2e:marketing e2e/seo.spec.ts` with allowlist entries for each intended change, and the
  Rich Results Test on one post and one term.

### 3.3 Keep the crawler list current (L7)

- **Done:** Meta-ExternalFetcher and Google-CloudVertexBot were added to the answers group.

- **Do:** add the agents published since 9 Dec, such as Meta-ExternalFetcher, and a dated note
  in ADR 0020 saying the list is reviewed each quarter.
- **Files:** `scripts/sitemap.ts`, `docs/adr/0020-search-and-answer-engines.md`.
- **Verify:** `pnpm --filter marketing build`, then read `build/client/robots.txt`.

## Phase 4: a lighter home page (M6)

- **Done:** home's initial JS went from 266 to 254 kB, and simulated mobile LCP from 5.7 to 4.9 s.
  - The shell every page shares is most of the weight: Terms alone loads 233 kB. So the savings
    came from code loaded before it was needed: the toaster now lives on the post page, the only
    one that toasts; the assistant launcher loads after hydration; the newsletter form's
    validation loads as the footer nears; and the icon link points at the 11 kB `icon-192.png`
    instead of the 52 kB `favicon.png`.
  - The home sections stay in the first load. Their text has to be in the prerendered HTML, and a
    prerendered `Suspense` needs inline scripts the CSP blocks.
  - Hydrating at once instead of after the first frame made no difference over three runs, so
    `entry.client.tsx` keeps its delay and the backlog item is closed.
  - Home has its own 260 kB budget. The site-wide 280 kB stays, because Contact is 270 kB with
    its form.
  - Lighthouse fails `/en` over 5.5 s LCP or 300 ms TBT, and still warns at the 2 s and 200 ms
    targets. On a local server Lighthouse counts every early request as blocking first paint, so
    every page reads 3.5 to 4 s FCP; Search Console's field data is the real measure.
  - Changing the 48 script preloads isn't worth it. On the live page at 1.6 Mbps and 150 ms, loading
    the CSS first and the scripts at low priority painted at 1.9 s against 2.0 s (median of eight
    runs), within the noise. Dropping the preloads made the page usable about 2 s later. Merging
    the chunks would save 18 kB, about 0.1 s.

- **Do:** find what the home route loads before first paint with the Vite bundle report. The
  likely candidates are motion, the scroll scene, pointer effects and the assistant launcher.
  Lazy-load whatever the first screen doesn't need. Then lower `JS_BUDGET` to the new size plus a
  small margin, and make `largest-contentful-paint` and `total-blocking-time` errors for `/en`.
  Check the `requestAnimationFrame` hydration item from the backlog at the same time.
- **Files:** `app/features/home/`, `app/features/assistant/`, `app/entry.client.tsx`,
  `scripts/postbuild.ts`, `lighthouserc.cjs`.
- **Verify:** `pnpm --filter marketing build` prints the initial JS per page.
  `pnpm --filter marketing lighthouse` passes the stricter assertions. After deploy, the Search
  Console Core Web Vitals report shows "Good" INP and LCP on mobile once it has data.

## Phase 5: measure it and keep it that way

- **Done:** the question list, results log and a Logs Insights query for AI referrals are in
  `docs/baseline/README.md`. The weekly and monthly checks are in the launch checklist under
  "After launch". The site has no analytics, so referrals come from the CloudFront logs.
  - The entity check (1.1) and the illustration check (2.2) run in every postbuild. The byline
    check waits on 1.3.
  - Not yet: the first monthly entry. Asking 15 questions in five engines, signed out in a private
    window, is a person's job; the live site is already indexable, so it can start now.

- **Search consoles:** check each week for the first month, then monthly. Look at coverage,
  hreflang errors, the "Page with redirect" report (only `http://`, bare-domain and `beta.` URLs
  belong there) and Core Web Vitals.
- **AI answers:** keep a fixed list of about 15 questions, such as "what is LetsHyre", "LetsHyre
  pricing", "how do AI interviews work for hiring in India" and "what is CTC". Ask them each month
  in ChatGPT search, Perplexity, Gemini, Copilot and Google's AI Mode. Record whether LetsHyre is
  cited and which URL. Track referrals from those engines in analytics.
- **Guards:** the checks added in 1.1, 1.3 and 2.2 run in every build, so the entity, the advice
  bylines and the demo content stay correct as pages change.
- **Files:** `docs/launch-checklist.md` ("First 7 days"), and the question list in a new section
  of `docs/baseline/README.md`.
- **Verify:** the first monthly entry is written down, with the date and results.

## Not doing

- **JobPosting** on marketing pages, for the reasons above.
- **HowTo, SearchAction and ratings,** per ADR 0020.
- **`llms-full.txt` or Markdown copies of pages.** No major engine has said it uses them, and the
  prerendered HTML already gives crawlers the full text.
- **Indexing translated pages,** which waits for native review (multilingual.md 5.3).
- **Comparison pages** ("LetsHyre vs …"). They can earn citations, but they're a content and
  legal decision to make first, not an SEO fix.

## How this was checked

- Read the SEO code (`app/lib/seo/`, `app/lib/pages.ts`, `scripts/postbuild.ts`,
  `scripts/seo-checks.ts`, `scripts/sitemap.ts`, `scripts/llms.ts`, `scripts/indexnow.ts`), the
  edge functions and host file, ADRs 0020 and 0027, `docs/deployment.md` and the launch checklist.
- Fetched the live site on 16 Dec 2026 and checked the redirects for `/`, the bare domain,
  `http://`, `beta.` and trailing slashes. Checked the headers on HTML, files and the 404, plus
  `robots.txt`, all four sitemaps and `llms.txt`.
- Parsed the live HTML of 13 English pages and `/hi`: title, description, robots, JSON-LD types
  and content, heading outline, words, image alt text and internal links.
- Measured the home page's preloaded JS live: 47 modules, about 271 kB gzipped.

**Not checked:**

- Search Console, Bing Webmaster Tools and the IndexNow key. These need account access.
- Google's Rich Results Test, Core Web Vitals field data, and real phones.
- How the site appears in AI answers today (the baseline for phase 5).
- GoDaddy's forwarding settings.
