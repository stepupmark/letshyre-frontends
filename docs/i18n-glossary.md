# Translation and review guide

Use the same wording for the same action across marketing and the app. Prefer short verbs on buttons. Keep the product name **LetsHyre** and the spelling of Windows, macOS, LinkedIn, React and TypeScript. Preserve URLs, addresses, shortcuts, file extensions and identifiers such as GSTIN and PAN.

## Form of address and digits

| Language                     | Product and marketing    | Legal pages                 |
| ---------------------------- | ------------------------ | --------------------------- |
| German, Dutch, French, Hindi | Formal: Sie, u, vous, आप | The same                    |
| Spanish                      | Informal: tú             | Formal: usted               |
| Italian                      | Informal: tu             | Formal: Lei, Suo, La        |
| Korean                       | Polite: 해요체 (있어요)  | Formal: 합니다체 (있습니다) |

Legal pages are the privacy policy, terms and refund policy, with their page titles and
descriptions. In Korean, set phrases such as 감사합니다, the consent line 동의합니다 and quoted resume
text keep their usual form.

Write digits as 0–9 in every language, including Bengali.

## Terms

| English term                     | Meaning to preserve                                                                                  |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Candidate, applicant             | A candidate is a professional in the hiring pool. An applicant has applied to a specific role.       |
| Employer, recruiter              | Distinguish the hiring organization from the person using its account.                               |
| Job, role, match                 | A job is a listing. A role describes the work. A match connects a candidate to a role.               |
| Credit, balance                  | A credit is a unit spent on unlocks. The balance is the number remaining.                            |
| Unlock, pay per unlock           | Access a candidate's profile, scorecard and recording. The charge applies per unlock.                |
| Result-as-a-Service              | Keep in English, like SaaS. The result is an unlocked candidate, not a hire.                         |
| Plan, top-up, checkout           | A plan is a credit package. A top-up adds credits. Checkout completes the purchase.                  |
| Interview, invitation, recording | Keep the session, the request to participate and the saved video distinct.                           |
| Scorecard, score, skill          | The scorecard summarizes an assessment. A score rates performance. A skill is what was assessed.     |
| Profile, resume, shortlist       | Distinguish account details, the candidate's document and the employer's saved selection.            |
| Address, email address           | Use the general postal address label unless the field specifically asks for email or street details. |
| Terms and conditions             | Match the document heading in the footer, page title and breadcrumb.                                 |
| Download the app                 | Use the same action in the footer and interview guide.                                               |

## Checking a change

Run `pnpm i18n:check` for blocking checks and `node tooling/i18n/quality.ts` for the JSON report. Pass `app` or `marketing` to report on one project. Use a full Git checkout for history. CI publishes the report as `i18n-quality`.

- **ready** describes a namespace's structural completeness. The two marketing audience guides are intentionally English-only.
- **stale** lists keys whose English changed more recently than the translation. Check meaning in context. Keep a correct translation even when the history flag remains.
- **possibleEnglish** identifies identical strings for inspection. Shared words and example names can be valid.
- **review** tracks the project's release approval separately. English is the source.

Keep interpolation variables and their occurrence counts. Tags such as `<0>` and `<hl>` must balance. Reorder them as the language requires. A plural form may spell out the count. Check the localized page in preview before approval.

## Recording native review

After native review, update the project's existing list in `apps/app/app/locales/reviewed.json` or `apps/marketing/app/lib/pages.ts`. In the same change add a record under the project and language code in `tooling/i18n/reviews.json`. Copy the locale's `revisions` from the report. Include `reviewer` and `date` (YYYY-MM-DD).

The revisions cover every namespace except the two English-only guides. When the English or the translation of a namespace changes, CI's report shows the review as `expired` and deployment stops, naming the namespaces. Have a native speaker check those, then copy their new revisions and update the reviewer and date. The other revisions stay as they are.

Run `node tooling/i18n/quality.ts --verify` to check the records. Never refresh a record solely to clear a failed check.

## Phase 3 copy review

The 13 history flags were checked against the English changes. These editorial decisions do not grant native approval.

| Keys                                                                                                                            | Decision                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `about:why.cards.payPerUnlock.title`, `contact:form.successTitle`                                                               | Shortened the pricing label and removed emphatic punctuation from confirmation messages.                                            |
| `common:footer.links.downloadApp`, `interview:cta.button`                                                                       | Aligned the two download actions in each language.                                                                                  |
| `common:footer.links.terms`, `legalTerms:terms.title`, `legalTerms:meta.title`, `legalTerms:meta.name`, `legalTerms:meta.crumb` | Aligned inconsistent labels. Kept existing translations where replacing “&” with “and” in English did not affect the local wording. |
| `common:notFound.goHome`, `common:error.goHome`                                                                                 | “Go Home” and “Go to home” lead to the same action. Existing translations already match.                                            |
| `candidateOnboarding:you.addressLine`                                                                                           | The flagged translations already mean “Address” without a street restriction.                                                       |
| `matches:errorTitle`                                                                                                            | The flagged Spanish, Russian, Portuguese and Italian messages already refer to candidates.                                          |
