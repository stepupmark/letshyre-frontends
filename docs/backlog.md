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

- **M: A paid order can lose its proof.** If verification fails, the Razorpay proof lives only in
  React state, so closing the dialog or reloading loses the retry. Keep `{ order, proof }` in
  `sessionStorage` until verification succeeds, and retry from the billing page on load.
  `features/billing/mutations/use-checkout.ts`. Ask the backend whether a Razorpay webhook credits
  orders when the verify call never arrives.
- **M: `verifyPayment` trusts a missing body.** A `null` or non-object reply counts as verified.
  Parse it with Zod and require `success: true`. `features/billing/services/billing.service.ts:20`
- **M: No captions or transcript on interview recordings** (WCAG 1.2.1). Show the transcript if the
  API has one; otherwise ask the backend for it. `features/candidate/components/recording.tsx:49`,
  `features/candidate/components/scorecard/answer.tsx:64`
- **M: Nothing reports errors from production.** Route errors, `ResponseShapeError`s, unconfirmed
  payments and CSP violations go unseen. Needs a vendor or a first-party endpoint, an ADR, a
  `connect-src` entry and consent handling. CSP `report-to` waits on this too.
- **L: No tests for `useCheckout`.** Cover price change, closing Razorpay, failed verification and
  `retryConfirm`.
- **L: Text below `text-xs`.** `text-[0.625rem]` / `text-[0.6875rem]` in
  `candidate-onboarding/components/preview/profile-card*.tsx` and
  `interview-guide/components/scenes/interview-scenes.tsx`. Raise to `text-xs` or mark decorative
  text `aria-hidden`.

## Admin (`apps/admin`)

Open after checking the November 2026 audit against the code on 2026-11-30.

- **High: Gateway secrets reach the browser.** The API returns `client_secret` in plaintext and the
  form pre-fills it. Needs the backend to return only `has_secret` and treat an empty secret on edit
  as "keep"; then drop the field from `payment-gateways.schema.ts:21` and offer "Replace secret".
- **Medium: CSV export has no confirmation.** One click downloads every matching candidate's email
  and phone. Confirm with the row count first. `components/data-table/data-table-export.tsx:74`
- **Medium: PDFs load in an unsandboxed iframe.** Ask the backend to serve uploads with the right
  `Content-Type`, `nosniff` and `Content-Disposition`. `components/document-preview.tsx:24`
- **Low: Approve-KYC closes its dialog before the request finishes.** Close from `onSuccess`.
  `features/kyc/components/kyc-review-page.tsx:157`
- **Responsive.** The candidates toolbar takes 4–5 rows at 375px; 7-column tables scroll the name
  column away at 768–1280px; charts are about 110px tall on a phone and their month links are
  mouse-only; KYC review puts Approve below the document viewer on mobile; six revenue cards leave
  an orphan row at `xl`.
- **Design.** All headings use `text-brand-text`; walls of `StatCard`s with corner icons; "Active
  today/week/month" link to the unfiltered list; no pending KYC or jobs on the dashboard; wordy nav
  labels in `lib/navigation.ts`; a translucent, blurred header; `text-[13px]` and `text-[11px]`.
- **Decide:** keep or delete the coming-soon routes `dashboard.ai-interview`, `dashboard.matching`
  and `dashboard.notifications`.
- **Code.** The activity section fetches the range and twice the range separately
  (`activity-section.tsx:37`); back button and skeletons are copied across detail pages;
  `align: "right"` / `text-right` in the data table; 30 `/** */` blocks to review against the comment
  rule; no e2e for KYC decisions, payment gateways or export.

## Marketing (`apps/marketing`)

Open after checking the November 2026 audit against the code on 2026-11-30.

- **Backend error text isn't translated.** `features/contact/lib/send-error.ts:15` shows the
  server's 4xx message in English. Map known validation codes to translated keys.
- **`useMemo` without a measured reason** in `features/download/download-page.tsx`. Remove it unless
  a profile shows it helps.
- **Tests to trim.** The launcher greeting timing cases in
  `features/assistant/assistant-launcher.test.tsx` (keep "opens the chat and never greets again"),
  and "ignores sub-pixel overflow" in `layouts/site-header.test.tsx`.
- **Hard-coded drop shadows** with `rgb(15 23 42 / …)` in `features/about/components/art/hire-flow.tsx`.
  They don't change in dark mode.
- **Check, change only if needed:** hydration waits on `requestAnimationFrame` in
  `entry.client.tsx` (look at INP and TBT on throttled mobile); the consent banner and assistant
  launcher sharing the bottom corner at 360px in `en` and `ar`.
- **On hold until the pages are final:** translating the four audience namespaces (`candidates`,
  `employers`, `candidateGuide`, `employerGuide`) and the RTL check that follows.
- **Launch:** Search Console and Bing verified by DNS, then the sitemap resubmitted. The hosting
  steps are in [launch-checklist.md](launch-checklist.md) and [deployment.md](deployment.md).
