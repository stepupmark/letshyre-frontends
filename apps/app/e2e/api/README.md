# API fixtures

One JSON file per endpoint, named after its path (`/payment/v1/employer_credits/` →
`payment.v1.employer_credits.json`). E2E mocks answer with them and
`app/contracts.test.ts` parses each one with the schema the app uses, so a changed
backend shape fails one clear test.

Files here are hand-written from the legacy app until staging exists (B1). Then replace
them with real responses:

```bash
STAGING_API=https://staging-api.letshyre.ai STAGING_TOKEN=... pnpm --filter app fixtures:capture
```

The script scrubs names, emails, phone numbers and URLs before writing.

Fixtures only prove the schemas match what we wrote down. `app/contracts.live.test.ts` asks the
real API for the same endpoints, read-only, and parses each answer with the same schemas. CI runs
it nightly once `vars.CONTRACT_API` and the `CONTRACT_EMPLOYER_*` and `CONTRACT_CANDIDATE_*`
secrets (a test employer and a test candidate, each with some data) are set. To run it locally:

```bash
CONTRACT_API=https://api.letshyre.ai/ CONTRACT_EMPLOYER_EMAIL=... CONTRACT_EMPLOYER_PASSWORD=... CONTRACT_CANDIDATE_EMAIL=... CONTRACT_CANDIDATE_PASSWORD=... pnpm --filter app exec vitest run app/contracts.live.test.ts
```

New endpoints go into `CONTRACTS` in `app/contracts.ts`, which both tests read.
