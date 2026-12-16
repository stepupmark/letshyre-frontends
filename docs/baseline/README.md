# Production baseline (captured 2026-10-03)

What `https://letshyre.ai` serves **before** the migration. The new marketing build is diffed against
this file. Re-capture with:

```bash
node tooling/baseline/capture-seo.ts          # → seo-baseline.json
```

| File | Contents |
|---|---|
| [seo-baseline.json](./seo-baseline.json) | 153 sitemap URLs (title, description, robots, canonical, hreflang, OG/Twitter, JSON-LD types, FAQ count, `h1` count, `lang`/`dir`) + 15 redirect/fallback probes |
| [url-contract.md](./url-contract.md) | URLs that must keep working, and marketing → app handoff links |

## SEO: what's good (must be preserved)

- 153 indexable URLs: 8 pages × 19 locales, plus `/en/pricing` (English only).
- Every page has a title, description, self-canonical, hreflang set + `x-default`, OG/Twitter tags, JSON-LD and exactly one `h1`. `lang`/`dir` are correct (including `ar`/`ur` RTL).

## SEO: live defects (the new setup must fix, not reproduce)

| # | Defect | Evidence | Fix in the new setup |
|---|---|---|---|
| S1 | **Every canonical and sitemap URL 301-redirects.** Canonicals and `<loc>` use `/en/pricing`, but the server redirects that to `/en/pricing/`. Google reports these as "Page with redirect" and has to reconcile conflicting signals. | 153/153 sitemap URLs return 301 first | Serve the canonical (no trailing slash) directly with 200. A trailing slash 301s to no slash. |
| S2 | **Soft 404s.** Unknown URLs return 200 with the app shell. | `/xx/nonsense`, `/en/does-not-exist`, `/assets/does-not-exist.js` → 200 | Real 404 with a prerendered 404 page. Missing assets → 404. |
| S3 | **Untranslated page serves an empty shell.** | `/hi/pricing` → 200, 4.7 KB, no title or canonical | 302 → `/en/pricing` until the page is ready in that locale. |
| S4 | `/` serves the app shell (`noindex`) instead of redirecting. | `/` → 200 | 301 → `/en`. |

## AI answers: the monthly check

Once a month, ask each question below in ChatGPT search, Perplexity, Gemini, Copilot and Google's
AI Mode. Use a private window, signed out, so personal history doesn't steer the answer. For each
engine, write down whether LetsHyre is cited and which URL. The page in the second column is the
one that should be cited; a post not yet published can't be.

| # | Question | Page that should be cited |
|---|---|---|
| 1 | What is LetsHyre? | `/en` |
| 2 | LetsHyre pricing | `/en/pricing` |
| 3 | Is LetsHyre free for candidates? | `/en/pricing` |
| 4 | How does the LetsHyre AI interview work? | `/en/blogs/first-ai-interview` |
| 5 | How do AI interviews work for hiring in India? | `/en/employer-guide` |
| 6 | AI hiring platforms in India for experienced professionals | `/en` |
| 7 | How can I check a candidate's skills before I interview them? | `/en/blogs/before-you-unlock` |
| 8 | Pay-per-candidate or subscription: which hiring platform model is cheaper? | `/en/blogs/credits-vs-subscription` |
| 9 | How do I prepare for an AI job interview? | `/en/candidate-guide` |
| 10 | LetsHyre desktop app download | `/en/download` |
| 11 | What is CTC in a job offer? | `/en/blogs/glossary/ctc` |
| 12 | What is a notice period buyout? | `/en/blogs/glossary/notice-buyout` |
| 13 | How is gratuity calculated in India? | `/en/blogs/glossary/gratuity` |
| 14 | What is skills-based hiring? | `/en/blogs/glossary/skills-based-hiring` |
| 15 | Which roles are in demand in India's job market right now? | `/en/blogs/india-hiring-2026` |

Keep the questions fixed, so one month compares with the next. Add a question when a new page
should answer one, and don't reword the old ones.

### Results

One row per month. "Cited" counts questions out of 15; list the URLs cited, and note any wrong
facts an engine states about LetsHyre.

| Month | ChatGPT | Perplexity | Gemini | Copilot | AI Mode | Notes |
|---|---|---|---|---|---|---|

### Referrals from AI engines

The site has no analytics, so count visits from the CloudFront standard logs in CloudWatch Logs
(docs/deployment.md §8). Run this in Logs Insights on the marketing log group, over the last 30
days. ChatGPT tags its links with `utm_source=chatgpt.com`; the others send a referrer.

```
parse @message /(?<engine>chatgpt\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai)/
| filter ispresent(engine)
| stats count(*) as visits by engine
| sort visits desc
```

Google's AI Overviews and AI Mode arrive as ordinary google.com visits. Search Console counts them
inside the Web search report and doesn't separate them.
