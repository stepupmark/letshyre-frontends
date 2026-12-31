# Admin quality: correct numbers, safe actions, clear hierarchy

Status: all five phases are built and the three unused pages are removed. Audited 31 Dec 2026 at `15e6a367`. Covers `apps/admin` only, plus one
hook that moves from `apps/app` to `packages/blocks`.

Every finding marked **seen** was reproduced in the production build with a mocked API. **Read** means
it was found in the code and not reproduced. Nothing was checked against the live API.

## Summary

The base is solid. All 22 routes open at 768 and 1440px with no console errors and no sideways
scroll, and lint and unit tests pass. KYC approval, the document viewer, price, channel and
maintenance changes, theme and sign-out all work.

It isn't ready for a CEO yet, for three reasons, in this order:

1. **Some numbers are wrong or unexplained.** Missing revenue shows as ₹0.00. Switching year shows
   one year's total under another year's name. An export promises 2,430 rows and delivers 500.
2. **Some risky changes save in one click.** Cutting video retention from 180 to 7 days, or moving a
   gateway to live keys, asks nothing first.
3. **Everything looks equally important.** Titles, card titles, figures and links are all the same
   blue, so nothing leads the eye and links don't stand out.

Fix the first two before any visual work. A better-looking wrong number is worse than a plain one.

| Phase | Outcome                                     | Size | Depends on     |
| ----- | ------------------------------------------- | ---- | -------------- |
| 1     | Numbers are right and risky changes ask     | M    | –              |
| 2     | Filters, dates and tables behave            | M    | –              |
| 3     | One clear visual hierarchy on every page    | M    | –              |
| 4     | A dashboard that answers "how are we doing" | M    | Phases 1 and 3 |
| 5     | Detail and settings pages finished          | S    | Phase 3        |

Each numbered item is one commit. Each phase can ship on its own.

## Phase 1: Numbers and risky changes (built 31 Dec 2026)

| #    | Finding                                                                                                                                                                                            | Fix                                                                                                                                                                   |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1  | **Seen.** A missing or malformed revenue field shows as `₹0.00`. `.catch(0)` in `dashboard.schema.ts:5` hides the fault.                                                                           | Parse to `null` when the value isn't a number and show "—". Keep a real 0 as 0.                                                                                       |
| 1.2  | **Seen.** After picking 2024 the card read "₹12,00,000 in 2024, up 100%" until the data came. That was 2026's total; the real figure was ₹12,000. **Read:** the activity range has the same fault. | Return the year with its data and label the figure from that. While new data loads, show a skeleton for the total and dim the chart (`isPlaceholderData`).            |
| 1.3  | **Seen.** The export dialog says "This downloads 2,430 rows" and the file has 500. Export has no API behind it: the browser pages through the list and stops at 50 pages.                          | **Done.** Removed export from all eight lists, with its CSV code and tests.                                                                                           |
| 1.4  | **Seen.** Video retention 180 → 7 days saves at once, though the field says recordings are deleted after that period.                                                                              | Confirm before saving limits, listing old → new. When retention goes down, say older recordings will be deleted and use the destructive button.                       |
| 1.5  | **Seen.** Editing the name of a gateway whose provider the panel doesn't know (tested with Cashfree) saves it as Razorpay. `toGatewayFormValues` falls back silently.                              | Keep the provider as sent and show it read-only.                                                                                                                      |
| 1.6  | **Seen.** Switching a gateway from sandbox to live asks nothing.                                                                                                                                   | Confirm: "Employers will be charged real money through this gateway."                                                                                                 |
| 1.7  | **Seen.** A coupon used 132 times accepts a limit of 5. A new coupon accepts dates that have already passed. Editing any field moves an end time of 23:59:59 to 23:59:00.                          | Limit can't go below the used count. A new coupon must end in the future. Send dates the admin didn't touch exactly as they came.                                     |
| 1.8  | **Seen.** A duplicate coupon code shows only "Validation failed." The API's reason is in `fieldErrors`, which admin never reads.                                                                   | Put field errors under their fields in the coupon, gateway and limits forms. Elsewhere show the specific reason. Don't show 5xx server text, as the app already does. |
| 1.9  | **Seen.** Pressing Esc in the edit coupon dialog throws the edits away without asking. **Read:** the gateway dialog has the same code.                                                             | Ask before closing an edited form, and keep the dialog open while it saves.                                                                                           |
| 1.10 | **Seen.** When a request fails, the activity cards vanish, the KYC count shows "—" and the search palette says "No results found."                                                                 | Show the error with a retry in all three.                                                                                                                             |

Tests: unit tests for 1.1, 1.2 and 1.7; one e2e each for limits and gateways.

## Phase 2: Filters, dates and tables (built 31 Dec 2026)

| #   | Finding                                                                                                                                                                                                       | Fix                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1 | **Seen.** Typing 05-11-2026 in a date filter sends `start_date=0002-11-05` and then clears the field. Only the calendar picker works. Affects Jobs, Payments and Unlocks.                                     | `DateRangeFilter` keeps its own draft and applies it once the year is complete. If the end is before the start, say so instead of sending it. Same rule for min and max amount. |
| 2.2 | **Seen.** Editing the middle of a search moves the cursor to the end after one letter, and two filter changes made together keep only the last one.                                                           | The app fixed the second fault in `d3b54f24` with `useUrlParams`. Move that hook to `packages/blocks`, build admin's `useSearchState` on it, and test both cases.               |
| 2.3 | **Seen.** Back from page 3 of Payments leaves Payments, because every change replaces history.                                                                                                                | Page and filter changes add a history entry. Typing still replaces.                                                                                                             |
| 2.4 | **Seen.** Opening a job loses the list's filters and page. Candidates, employers and KYC keep them.                                                                                                           | Use `ListLink` in `job-columns.tsx:23`.                                                                                                                                         |
| 2.5 | **Seen.** Deleting the only coupon on page 2 shows "No coupons yet" while 10 exist. A KYC page past the end shows "Invalid page." with no way back, which is where clearing the last request on a page leads. | When a page past the end comes back empty or 404, go to the last real page. One fix in the shared list code.                                                                    |
| 2.6 | **Seen.** On a slow connection, page 2 shows page 1's rows under "Showing 11–20" with no sign of loading.                                                                                                     | Dim the rows, set `aria-busy` and keep the old range until the new rows arrive.                                                                                                 |
| 2.7 | **Read.** A month clicked on the dashboard opens Payments with only "Filters 2". Nothing says which two.                                                                                                      | Show each active filter as a removable chip under the toolbar. Put Status in the toolbar itself on Payments and Jobs.                                                           |
| 2.8 | **Seen.** Three payments on different days all read "last week". Logs do the same.                                                                                                                            | Show date and time on Payments, Logs and Unlocks. Keep relative time where age matters, and count days for KYC: "waiting 34 days".                                              |
| 2.9 | **Seen.** A saved view can't be deleted by keyboard, and the sidebar forgets it was collapsed.                                                                                                                | Move delete out of the menu item, and read the `sidebar_state` cookie that is already written.                                                                                  |

Tests: e2e for typed dates, a mid-word edit, Back after paging, and deleting the last row on a page.

## Phase 3: Hierarchy (built 31 Dec 2026)

Rules for the whole panel, applied in the shared components so pages change little:

| Element             | Now                                                           | Change                                                                                                                                  |
| ------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Colour              | Blue on titles, cards, figures and links; revenue in black    | Titles and figures stay blue (ADR 0024); revenue figures stay black, as `063bb278` chose. Size, weight and spacing carry the hierarchy. |
| Headline numbers    | `tabular-nums` stretches the commas: `₹18 , 42 , 500 . 00`    | Normal figures in `KpiStrip`; keep tabular ones in table columns. Drop `.00` from whole amounts.                                        |
| Six-figure strip    | Total revenue runs into the next cell at 1536px               | Never six across. Phase 4 replaces this strip.                                                                                          |
| Section headings    | Same size as the card titles below them (16px)                | Sections `text-lg`, cards stay `text-base`.                                                                                             |
| Table toolbar       | "Views", "View" and a "View" button on every row              | "Saved views" and "Columns". The row's name is the link, on every list.                                                                 |
| Row buttons         | Repeat the name link and float mid-column                     | Remove from Candidates and Employers. Keep "Review" on KYC, aligned to the end.                                                         |
| Names in tables     | Links on some lists, plain text on others                     | Link the employer on Payments. Link the candidate on Unlocks by its `candidate` id.                                                     |
| Label/value lists   | Values with a copy button sit 2px lower than their neighbours | One line height for every value.                                                                                                        |
| Breadcrumb at 768px | Wraps to two lines in the header on detail pages              | One line, truncated. It already names the list, so drop the separate back link where both show.                                         |

Space: keep 40px between sections and 24px inside groups. Forms stay narrow; an empty right side on
Credits or Settings is fine and shouldn't be filled.

## Phase 4: Dashboard (built 31 Dec 2026)

Today it is 2,650px tall at 1440px. One KYC number takes a full-width section and repeats the sidebar
badge, six revenue figures carry equal weight, and two 450px charts push the rest off screen. The
order below uses only data the panel already loads:

```
Dashboard
24 KYC requests are waiting                                     Review →   (hidden at 0)

Revenue        This month ₹3,12,000     This week ₹86,000     Today ₹12,500
┌ Monthly revenue        2026 ▾ ┐ ┌ All time ───────────┐
│ 240px chart                   │ │ Revenue · orders ·  │
│                               │ │ average · credits   │
└───────────────────────────────┘ └─────────────────────┘
Candidates     Active today 48          This week 312         This month 1,180
┌ Daily active           7 14 30 ───────────────────────┐
└───────────────────────────────────────────────────────┘
AI interviews  Score by role, highest first          Pass rate 74%
Top skills                                           Top technologies
```

- This month leads at `text-3xl`; the others are smaller. All-time figures become a quiet side list.
- Charts get a fixed 240px height. Months that haven't happened yet are empty and not clickable.
- Score by role: sort it, show the top 8 with their score, and print how many candidates each average
  covers. The API sends that count and the page ignores it. One interview shouldn't look like a trend.
- Round the pass rate: 74%, not 73.98%.

## Phase 5: Pages (built 31 Dec 2026)

- **Candidate:** move the resume and other documents to the top; today they're last. List only the
  uploaded files, then "Not uploaded: …" on one line. Fix the uneven document rows. Hide empty sections.
- **Job:** write "From 5 LPA" or "Up to 5 LPA" when only one end is known. The company, employer and
  applicant count stay off the page, because job detail doesn't send them (decided).
- **Payments:** show both amounts, "Without GST" (`amount_paid`) and "With GST" (`total_with_gst`), with
  "—" when one is missing (decided).
- **KYC:** use one name, "KYC requests". Show who made the decision; the API sends `verified_by` and
  nothing displays it.
- **Unlocks:** one row of four figures instead of two rows of eight, so the table starts higher. Hide
  low-priority columns at 768px, where score and resume are off screen now.
- **Settings:** remove "Background tasks run on the … queue", which means nothing to an admin. Say what
  each channel stops when it's turned off. Show a banner on every page while maintenance mode is on;
  today no other page mentions it.

## Settled on 31 Dec 2026

- Titles and headline figures stay brand blue, so ADR 0024 stands.
- The AI interviews, Matching and Notifications pages are deleted.
- Export is removed.
- Payments shows the amount without and with GST.
- Job detail doesn't send the company, employer or applicant count, so the job page skips them.
- Plan prices are based on the credit price, so the preview on Credits stays.
- The dashboard's revenue totals don't include GST. The dashboard doesn't mention it.
- `candidate` on an unlock is the candidate's profile id. The panel has parsed it since the start but
  never used it.
- Employers, KYC, coupons and logs can't be searched, and no list can be sorted, so neither is added.
- A verified employer can't be un-verified, and the panel won't offer it.

## Questions for the API

Still open. None of them blocks phase 1.

1. Is "this week" Monday to today or the last 7 days? The dashboard links to Monday to today.
2. Does the Pending payment filter include "Created"? Are pending KYC requests sent oldest first?

Already known and still open: gateway secrets reach the browser (backlog), and the CSP would block
photos and resumes served from S3. Widen it before setting `CSP_MODE=enforce` for admin.

## Left alone on purpose

- No new charts, gradients, illustrations or motion. The panel needs less competing for attention.
- No phone layout, and no approval steps for jobs or candidates; both were decided.
- No new dependency. Initial JS is 169.4 kB of a 175 kB budget.
- Sidebar structure, dark theme, KYC review layout and the document viewer. They work.

## Not checked

The live API, the sign-in and password reset forms, Firefox and Safari, screen readers, and the repo's
own Playwright suite. Rejecting a KYC request and adding or deleting a gateway were read, not run.
