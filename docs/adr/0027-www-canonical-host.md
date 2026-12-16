# 0027 · Marketing's canonical host is `www.letshyre.ai`

Accepted 2026-12-09. Settles [0022](./0022-hosting-s3-cloudfront.md)'s "later `letshyre.ai`" and
decision D in docs/deployment.md §11.

## Context

Marketing runs on `beta.letshyre.ai` and moves when it's complete. The `letshyre.ai` zone is at
GoDaddy, which can't put a CNAME or ALIAS on the apex, so the bare domain can't point at
CloudFront. Moving the zone to Route 53 or Cloudflare would allow it; the team keeps DNS at GoDaddy.
The host had also been a constant in the edge function, so the move meant hand-editing code that
no test covered, and nothing checked that the build, the deploy target and the edge agreed.

## Decision

- `https://www.letshyre.ai` is the canonical marketing host. GoDaddy's domain forwarding sends
  the bare `letshyre.ai` to it with a 301; `beta.` 301s to it from CloudFront. Brand text, page
  titles and the WebSite `alternateName` keep saying "letshyre.ai".
- `infra/cloudfront/marketing-hosts.json` holds the canonical host, hosts served during the move
  and the one host search engines may index. `pnpm cloudfront:hosts` writes it into
  `marketing-router.js` and `headers.js`; `pnpm test:edge` fails when they differ.
- The deploy's preflight refuses a marketing build whose `VITE_SITE_URL` isn't on `SITE_HOST`,
  whose host the edge redirects away, or whose indexing the edge disagrees with.
- IndexNow sends nothing until the live host serves the build's key file and an indexable `/en`.
- The edge sends `X-Robots-Tag: noindex` on every marketing host except the indexed one, and on
  `.data`, `search.json` and `feed.xml` responses.

## Consequences

- The move is the runbook in docs/deployment.md §10: three stages of one JSON file, plus
  variables and DNS.
- HSTS `preload` is off the table while the apex forwards, since GoDaddy's forwarder doesn't send
  our HSTS header.
- GoDaddy's forwarding redirects only `letshyre.ai/`; a bare URL with a path gets a 404. Accepted
  on 2026-12-16, since every canonical, link and sitemap entry uses `www`. The fixes, if it starts
  to matter, are in docs/deployment.md, decision D.
