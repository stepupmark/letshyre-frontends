# 0020 · Search and answer engines: what the build guarantees

Accepted 2026-11-04.

## Context

Marketing already prerendered every page with its title, description, canonical, hreflang, Open
Graph tags and JSON-LD, and `scripts/postbuild.ts` checked them. An audit of the built HTML, which is
what crawlers get (most AI crawlers don't run JS), found what was still wrong:

- 146 pages linked through a redirect: to `/<lang>` where that locale has no published home (a 302
  to `/en`), and from `/en/about` and `/en/contact` to `/en/interview-guide` (a 301).
- Home's sitemap `lastmod` moved whenever the home v2 preview changed.
- The JSON-LD nodes stood alone, and the desktop app was named after its download page.
- The app's `index.html` had no `<title>`, so shared links unfurled as a bare URL.

## Decision

- Links go to a page's final URL through `usePagePath`, and postbuild fails a page that links to a
  path that wasn't prerendered.
- `lastmod` comes from the page's own feature folder and locale files, minus preview code.
- One entity graph: Organization, WebSite (with `alternateName: letshyre.ai`, since titles end with
  the domain) and SoftwareApplication nodes with `@id`s that pages point at through `about`.
  Postbuild also checks that `og:url` is the canonical URL and `<html lang>` the page's locale.
- `/llms.txt` is generated from the page registry and English meta, like the sitemap. Google
  doesn't use it; it costs nothing to keep and can't go stale.
- `robots.txt` lets every crawler in, AI ones included. The site's job is to be found and cited.
  AI crawlers are named in two groups, answers (OAI-SearchBot, PerplexityBot, Claude-SearchBot…)
  and training (GPTBot, ClaudeBot, Google-Extended, CCBot…), both allowed, in `AI_CRAWLERS` in
  `scripts/sitemap.ts`, so either can be closed on its own. Decided 2026-12-09. Agents change
  often, so the list is checked monthly (docs/launch-checklist.md, "After launch").
- Prices are in the prerendered HTML for crawlers that don't run JS. `app/lib/price-snapshot.json`
  holds the API's last answer; the home and pricing loaders read it through the API package's own
  parsers, so a snapshot the API couldn't have sent fails the build. The page renders it, then the
  live API replaces it after hydration. Pricing carries an `Offer` per plan and a per-credit
  `UnitPriceSpecification`, home an `AggregateOffer`, all without GST. When prices change, update
  the snapshot in the same change as the API. Decided 2026-12-09.
- `llms.txt` also lists the blog's topic hubs and the glossary with each term's short definition,
  and opens with key facts: plan prices from the price snapshot and the English home and pricing
  FAQ answers. Added 2026-12-16.
- The product is one `#software` node, built by `productSchema()` and identical on home and
  pricing. Postbuild fails when nodes sharing an `@id` differ between pages of one locale, since
  engines merge them. Added 2026-12-16.
- A post can name a `reviewedBy` from `app/lib/blog/authors.ts`. The post shows "Reviewed by" and
  its WebPage carries `reviewedBy`, which is where Google reads it.
- `sitemap.xml` is an index of `sitemap-pages.xml`, `sitemap-blog.xml` and `sitemap-glossary.xml`,
  so Search Console reports each kind of page on its own. IndexNow reads URLs through the index.
- BreadcrumbList only where the page shows the trail: blog posts, topics, tags and glossary terms.
  Top-level pages sit one step under home and show none. Decided 2026-12-09.
- Share images are 1200 × 630, the width Google Discover needs for large previews. Added
  2026-12-16.
- Illustrations with sample people or jobs (`role="img"`) carry `data-nosnippet`, so snippets and
  AI answers don't quote them as fact; postbuild fails one without it. Added 2026-12-16.
- Share titles (`og:title`, `twitter:title`) drop the ` | letshyre.ai` suffix, which
  `og:site_name` already says; the image alt names the logo and the headline the image shows.
- The Organization carries `legalName`, `foundingDate`, `founder`, `address` and `telephone`. They
  come from `app/lib/company.ts`, which the About page and `llms.txt` also read, so the markup
  matches the page. Names and the address aren't translated. Added 2026-12-23.
- Pages in `UNLISTED_PAGES` (previews and retiring pages) and pages in locales not yet reviewed are
  `noindex` and stay out of the sitemap, hreflang and `llms.txt` (ADR 0007).
- The app's shell carries a title and a link preview with no personal data. App pages stay
  `noindex` and crawlable, since crawlers must fetch a page to see its `noindex`; they have no
  descriptions because search never shows them.

## Not done, on purpose

- No `SearchAction` (Google retired the sitelinks search box in 2024) and no `HowTo` (retired 2023).
- FAQPage stays. Google shows it only for a few authoritative sites, but other engines read it,
  and the answers are on the page anyway.
- No `aggregateRating` or reviews until there are real ones to mark up.

## Open

- **IndexNow**, which pings Bing (and the AI search built on it) when pages change, once there is a
  host and a deploy step to run it from.

## Consequences

- A link to a page that isn't published in its locale fails the build. Link through `usePagePath`.
- A new page id must be given an `llms.txt` section, or `null`, before the scripts typecheck.
- Changing the app's `HydrateFallback` must keep its `<title>`; postbuild checks for it.
