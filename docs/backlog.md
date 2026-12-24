# Backlog

Open work that outlived the plan it came from. When a plan in `docs/plans/` is finished, delete it
and move anything still open here. Delete an item once it ships.

## Blog

- **Named authors.** `AUTHORS` in `apps/marketing/app/lib/blog/authors.ts` is empty. Fill it with
  each writer's name, job title, profile link and optional photo; `PostHeader` and the article
  schema already use them. Needs the people's details.
- **Real stories with consent.** Keep a list of hiring managers and candidates who agreed to be
  quoted, use `<Quote>` for their words, and record their permission in the PR. Where an aggregate
  from our own data is safe to share, prefer it to another survey, with a source line.
- **Read-aloud on real voices.** Check the listen button on Chrome desktop with a Google voice at
  0.75×, and on Android. A proposal for a better voice is in
  [plans/blog-voice.md](plans/blog-voice.md).
- **Blog copy in 19 locales.** Still an open question in
  [ADR 0021](adr/0021-marketing-blog.md), not decided.
- **Translation command.** When the first translation is planned, add
  `blog:new --translate <slug> --lang <lang>`, which copies `en.mdx` to `<lang>.mdx` as a draft
  with the same components, imports and `publishedAt`. Don't build it before someone will translate.

## App (`apps/app`)

Open after checking the November 2026 audit against the code on 2026-11-30. Severity: **H** fix
now, **M** fix this cycle, **L** fix when you're next in the file.

- **M: No captions or transcript on interview recordings** (WCAG 1.2.1). Show the transcript if the
  API has one; otherwise ask the backend for it. `features/candidate/components/recording.tsx:49`,
  `features/candidate/components/scorecard/answer.tsx:64`
- **M: Nothing reports errors from production.** Route errors, `ResponseShapeError`s, unconfirmed
  payments and CSP violations go unseen. Needs a vendor or a first-party endpoint, an ADR, a
  `connect-src` entry and consent handling. CSP `report-to` waits on this too.

## Admin (`apps/admin`)

Open after checking the November 2026 audit against the code on 2026-11-30.

- **High: Gateway secrets reach the browser.** The API returns `client_secret` in plaintext and the
  form pre-fills it. Needs the backend to return only `has_secret` and treat an empty secret on edit
  as "keep"; then drop the field from `payment-gateways.schema.ts:21` and offer "Replace secret".
- **Medium: PDFs load in an unsandboxed iframe.** Ask the backend to serve uploads with the right
  `Content-Type`, `nosniff` and `Content-Disposition`. `components/document-preview.tsx:24`
- **Decide:** keep or delete the coming-soon routes `dashboard.ai-interview`, `dashboard.matching`
  and `dashboard.notifications`.
- **Code.** No e2e for payment gateways; add it once the secrets fix above changes the form.

## Marketing (`apps/marketing`)

Open after checking the November 2026 audit against the code on 2026-11-30.

- **Check, change only if needed:** the consent banner and assistant launcher sharing the bottom
  corner at 360px in `en` and `ar`.
- **On hold until the pages are final:** translating the two guide namespaces (`candidateGuide`,
  `employerGuide`) and the RTL check that follows.
- **Launch:** the remaining hosting steps are in [launch-checklist.md](launch-checklist.md) and
  [deployment.md](deployment.md). Search Console and Bing were verified on 17 Dec.

### Download page

Waiting on details we don't have yet. The page leaves them out or uses a stand-in until then.

- **App screenshots.** The hero draws the pre-interview checks in
  `features/download/components/art/app-checks.tsx`. Replace the drawing with real screenshots.
- **Oldest supported Windows version.** Add it to "Before you install".
- **Installer signing.** Confirm whether the installer is code-signed, then make the "What if Windows
  blocks the installer?" answer match what people see.
- **Mac version.** The FAQ says one is planned. Confirm that, or change the answer.
- **File size.** Check that the live API sends `file_size_bytes`; the size stays hidden without it.
- **Translation review.** Native speakers haven't checked the page's copy in the 18 other locales.
