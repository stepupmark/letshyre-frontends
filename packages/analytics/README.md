# @workspace/analytics

The visitor's answer to the cookie banner. No analytics tool is connected yet.

```ts
configureConsent({ cookieDomain: ".letshyre.ai" })
```

The decision lives in the `lh_consent` cookie (`{ v: 1, analytics, ts }`, six months, shared across subdomains). `useConsent()` returns `null` until the visitor chooses, which is when the consent banner shows.

A tool added later must load only when `useConsent()?.analytics` is true, stop when it's withdrawn, and have its origins added to the site's CSP (ADR 0012).
