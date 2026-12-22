# LetsHyre linguistic review guide and tracker

Use this file in Claude Code from the root of `letshyre-frontends`. The multilingual implementation phases 1–6 are complete. Continue the language reviews on **`branch/multilingual`**.

## Start a session

Paste this prompt into Claude Code each time. It works in a fresh session.

> Read @docs/i18n-linguistic-review.md and follow it. Resume the single In progress language, or start the first Pending language if none is in progress. Review both projects, fix the translations, run only relevant checks, generate the external review packet, update this tracker and commit the review. Never touch a Completed language. Stop after one language and report the result.

To choose a language out of order, add “Review Urdu (`ur`) only” or substitute another pending language. If a different review is already in progress, preserve its work and resolve the conflict before switching.

## Progress tracker

**7 of 18 completed · 11 pending · 0 in progress.** Completed reviews cover **23,877 entries**, with **6,794 corrected**. Pending languages have **38,032 entries** at the current baseline.

**Every Completed row is permanently locked.** Never review, edit, regenerate, reformat or stage that language again. This applies to future completions too. Report serious incidental findings separately. English (`en`) is the read-only source. Catalog validators may read all languages.

The two entry columns show the current baseline for open reviews and verified coverage for completed reviews. Fixes count changed translation values, not changed lines. A dash means unreported. Completion records linguistic review only. Native sign-off is tracked separately.

| Language   | Code | Status    | App entries | Marketing entries | App fixes | Marketing fixes | Total fixes | Review reference                                                            |
| ---------- | ---- | --------- | ----------: | ----------------: | --------: | --------------: | ----------: | --------------------------------------------------------------------------- |
| Hindi      | hi   | Completed |       2,141 |             1,270 |       425 |             496 |         921 | `a61f265b`                                                                  |
| Telugu     | te   | Completed |       2,141 |             1,270 |       567 |             348 |         915 | `f9c0f395`                                                                  |
| Tamil      | ta   | Completed |       2,141 |             1,270 |       401 |             408 |         809 | `d4c479f4`                                                                  |
| Kannada    | kn   | Completed |       2,141 |             1,270 |       499 |             423 |         922 | `a71cfe75`                                                                  |
| Malayalam  | ml   | Completed |       2,141 |             1,270 |       535 |             401 |         936 | `795917e9`                                                                  |
| Bengali    | bn   | Completed |       2,141 |             1,270 |       573 |             485 |       1,058 | `fix(i18n): improve Bengali translations across the app and marketing site` |
| Urdu       | ur   | Completed |       2,141 |             1,270 |       744 |             489 |       1,233 | `fix(i18n): improve Urdu translations across the app and marketing site`    |
| Arabic     | ar   | Pending   |       2,413 |             1,290 |         — |               — |           — | —                                                                           |
| French     | fr   | Pending   |       2,209 |             1,275 |         — |               — |           — | —                                                                           |
| Spanish    | es   | Pending   |       2,209 |             1,275 |         — |               — |           — | —                                                                           |
| German     | de   | Pending   |       2,141 |             1,270 |         — |               — |           — | —                                                                           |
| Portuguese | pt   | Pending   |       2,209 |             1,275 |         — |               — |           — | —                                                                           |
| Italian    | it   | Pending   |       2,209 |             1,275 |         — |               — |           — | —                                                                           |
| Dutch      | nl   | Pending   |       2,141 |             1,270 |         — |               — |           — | —                                                                           |
| Russian    | ru   | Pending   |       2,277 |             1,280 |         — |               — |           — | —                                                                           |
| Japanese   | ja   | Pending   |       2,073 |             1,265 |         — |               — |           — | —                                                                           |
| Korean     | ko   | Pending   |       2,073 |             1,265 |         — |               — |           — | —                                                                           |
| Indonesian | id   | Pending   |       2,073 |             1,265 |         — |               — |           — | —                                                                           |

### Active review

None. While reviewing, replace this line with the locale, starting commit, external checkpoint path, completed namespaces, next key and any blockers. Reset it to “None” on completion.

## 1. Establish scope and save progress

1. Read applicable `AGENTS.md` files, [the translation glossary](i18n-glossary.md), localization documentation and relevant project scripts. Inspect `git status -sb`, `git branch --show-current` and `git log -1 --oneline`. Confirm the existing branch. Do not create or switch branches, merge, rebase, reset, discard user work or push.
2. Read the tracker and check the selected locale's Git history for a completed review. If already completed, skip it. If the tracker and history disagree, reconcile the record before editing. Never repeat a completed review.
3. Limit changes to this tracker and the selected locale under `apps/app/app/locales/<code>/` and `apps/marketing/app/locales/<code>/`. Preserve unrelated work. Never run two editors against the same working tree concurrently. Keep scripts, checkpoints and packets outside the repository.
4. Compare each project with its sibling `en/` catalog. Enumerate all files and flattened keys, including arrays and plural variants. The repository exports `flatten` from `packages/i18n/src/node/checks.ts`. Count each target value once per key. Plural forms vary by locale. Match locale-specific forms to the corresponding English meaning. Respect the existing English-only marketing guides policy.
5. Change only the selected row to **In progress**. Record the baseline commit and actual counts. Update the summary. For a resumed review, retain the original baseline and reconcile saved work with the current files.
6. Keep a coverage checklist by project, namespace and key outside the repo. Save progress after each namespace. On interruption or context compaction, record the next unfinished key here and resume from it. Leave partial work **In progress**. Never claim coverage for skipped entries.

## 2. Review each entry in context

Read every English and target-language pair. Inspect the React component when the speaker, action, variable, fragment order or screen is ambiguous. Review repeated strings in each context. Automated comparisons help find issues but cannot establish linguistic coverage. Keep correct translations and avoid blanket replacements.

- **Language** — Check meaning, omissions, tense, grammar, agreement, gender, plurals, spelling, punctuation and natural word order. Use concise professional speech, appropriate formality and consistent terminology across both products. Avoid literal phrasing, excessive transliteration and unnecessary English.
- **Interface** — Review headings, buttons, forms, errors, empty states, accessibility labels, invitations, SEO titles and descriptions. Read split fragments together in rendered order, including linked terms and highlighted text. Check spacing around inserted values and whether translated labels match the controls users see.
- **Recruitment** — Distinguish employer, recruiter, candidate, applicant and job seeker. Separate job listing, role, match, application and applicant. Candidates participate in interviews. Interviewers conduct them. Keep shortlisted, selected, hired and rejected distinct. Separate interview scores, match scores, scorecards, invitations and recordings.
- **Transactions** — A credit unlocks access to information. Employers pay for unlocks. Distinguish balance, top-up, price, payment and invoice. Check current, expected and desired salary, notice period and joining availability. Verify senders and recipients, countdown timing, suspension and deletion.
- **Legal and billing** — Check privacy, consent, camera, microphone, screen capture, recordings, data sharing, retention, liability, governing law, GST and refunds against the current source. Preserve qualifications such as “may”, “generally”, “subject to” and “up to”. Keep duplicate payments distinct from fraud. Keep eligibility, review, approval and payout separate. Never invent obligations, guarantees or advice.
- **Numbers** — Where present, verify 10 free credits, up to 90 days of profile availability, up to three interview attempts, 7 days to request a refund and 7–14 business days for review. Preserve one-time charges, non-expiring credits and no automatic renewal. Follow the English source if product terms change.

### Language-specific checks

| Languages                                              | Additional checks                                                                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Bengali                                                | Use idiomatic professional Bengali. Check recruitment terms and avoid Hindi-influenced phrasing.                                      |
| Urdu and Arabic                                        | Verify RTL layout, mixed English and native text, numbers, currencies, punctuation, placeholders, reading order and all plural forms. |
| French, Spanish, German, Portuguese, Italian and Dutch | Check articles, agreement, accents, regional vocabulary and consistent professional address.                                          |
| Russian                                                | Check case after numbers, plural categories, gender, verb aspect and formal address.                                                  |
| Japanese and Korean                                    | Keep professional politeness levels consistent. Check spacing, natural UI verbs and sentence endings.                                 |
| Indonesian                                             | Use professional Indonesian with consistent pronouns, verb forms and technical vocabulary.                                            |

Preserve the existing regional variant. Use established technical terms where appropriate.

### Protect the translation contract

- Keep JSON keys, nesting, arrays, order, namespaces, plural forms, newlines and intentional boundary spaces. Preserve all variables and occurrence counts, including `{{name}}`, `{{count}}`, `{{amount}}`, `{{date}}`, `{{total}}`, `{{company}}` and `{{role}}`.
- Preserve balanced markup such as `<hl>`, `<strong>`, `<terms>`, `<privacy>`, `<refund>` and `<0>`. Reorder segments only as grammar requires. Check that links still describe the right destination.
- Preserve URLs, email addresses, shortcuts, file extensions, numbers, currency symbols, example names and identifiers. Keep LetsHyre, Windows, macOS, LinkedIn, Razorpay, React, TypeScript, GST, GSTIN, PAN, Aadhaar, UPI, CTC, LPA, PDF and plan names Free, Pro and Business where used. Preserve exact desktop controls such as “Take Interview” when referring to the English button.
- Leave architecture, dependencies, shared CSS, components, behavior, English copy and release configuration unchanged. Report issues requiring changes outside the assigned scope separately.

## 3. Validate only the affected work

Run these read-only catalog checks from the repository root. Inspect the current scripts first. The second command excludes the English-only guides.

```sh
node packages/i18n/src/cli.ts check --complete --locales apps/app/app/locales
node packages/i18n/src/cli.ts check --complete --skip candidateGuide,employerGuide --locales apps/marketing/app/locales
node tooling/i18n/quality.ts --verify
git diff --check
```

Use `node tooling/i18n/quality.ts` for the report. Inspect selected-locale issues, stale keys and possible English leftovers. Check flags against context and explain valid exceptions. Never change correct wording just to clear a flag. Verify keys, placeholders, tags, numbers, spaces and plural forms against the baseline.

Use existing local preview and relevant Playwright cases in `apps/app/e2e/locales.spec.ts` and `apps/marketing/e2e/smoke.spec.ts`. Filter by exact locale and affected route or test title. Confirm the filter selected the intended cases. Never run a full suite. Use local preview for unapproved locales and verify the actual document language to catch English fallback.

- Check affected app screens such as employer and candidate sign-in, dashboard, billing, invitations, onboarding, job posting and scorecards.
- Check affected marketing pages such as Home, About, Pricing, Contact, Download, Interview Guide, Terms, Privacy and Refund Policy.
- Verify rendered headings, buttons, linked sentences and mobile wrapping at 360px. Check RTL where applicable. Fix wording-related overflow with natural phrasing and retest the affected pages. Report any unavailable checks honestly.
- Avoid permanent tests for copy-only edits. Only add critical regression coverage when truly needed and authorized. Remove only clearly redundant tests within scope. Avoid unrelated cleanup and unnecessary comments. Keep essential comments short and human-written.

## 4. Keep native approval separate

Never invent reviewers, dates, approvals or revision hashes. Leave production availability and SEO indexing unchanged. Do not edit `apps/app/app/locales/reviewed.json`, `apps/marketing/app/lib/pages.ts`, `tooling/i18n/reviews.json` or other release gates. Never refresh approval hashes to silence a check. Record independent approval as pending unless separately documented.

## 5. Generate the review packet

Create a standalone searchable HTML file outside the repository named `<Language>-review-revised.html`. Use the original baseline commit and final files. Include separate project sections, namespace, key, English source, final translation, expandable previous wording, highlighted corrections, a changed-only filter, critical sections, counts, source and translation revision hashes where available, and native review status. Escape HTML and preserve RTL and whitespace. Verify search, row counts and filtered counts against the catalog comparison. Do not commit this packet.

## 6. Update this tracker and commit once

1. Compare final values with the starting commit by project, namespace and key. Count changed keys once, regardless of formatting. Confirm every entry was reviewed, the packet agrees with the counts and required checks passed. If blocked, leave the row **In progress**, document the blocker and stop short of a completion commit.
2. In the same commit as the translations, change only the active row to **Completed**. Enter actual coverage and fixes for each project and their combined fixes. In Review reference enter the exact commit subject below, substituting the language. A commit cannot contain its own final hash. Report the resulting hash in chat. Keep all earlier Completed rows unchanged.
3. Recalculate the summary from the rows, including counts by status, completed coverage, corrections and pending entries. Clear the Active review section back to “None”. The newly completed language is now locked. The next session starts with the first Pending row.
4. Review `git diff` and the staged file list. Stage only intended files for the selected locale and this tracker. Preserve any unrelated staged work. Run `git diff --cached --check`. Use one commit per language, even when only the tracker changed. Do not include assistant names, generated-by text or AI co-author trailers.

```text
fix(i18n): improve <Language> translations across the app and marketing site
```

5. Confirm `git log -1 --oneline` and `git status -sb`. Check the committed paths. Report the branch, hash, file count, working tree status, counts by project, significant corrections with examples, targeted checks, layout findings, remaining warnings, native approval status, packet path and updated completed and remaining languages. Stop after one review.
