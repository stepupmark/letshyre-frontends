const { existsSync } = require("node:fs")

const PORT = 4180
const PAGES = [
  "",
  "/pricing",
  "/employer-guide",
  "/candidate-guide",
  "/download",
  "/contact",
  "/terms",
  "/blogs",
  "/blogs/why-we-built-letshyre",
  "/blogs/glossary/applicant-tracking-system",
]

// Arabic joins once it's translated, so RTL layout gets measured too; Hindi home stands in for
// the other scripts the site ships. CI splits the run by LH_LOCALES.
const only = process.env.LH_LOCALES?.split(",")
const urls = [
  ...["en", "ar"].flatMap((lang) => PAGES.map((page) => `/${lang}${page}`)),
  "/hi",
]
  .filter((path) => !only || only.includes(path.split("/")[1]))
  .filter((path) => existsSync(`build/client${path}/index.html`))
  .map((path) => `http://localhost:${PORT}${path}`)

const ASSERTIONS = {
  "categories:accessibility": ["error", { minScore: 0.95 }],
  "categories:best-practices": ["error", { minScore: 0.95 }],
  "categories:seo": ["error", { minScore: 1 }],
  "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
  // targets, not gates yet: hydrating React on slow 4G keeps these short of them
  "categories:performance": ["warn", { minScore: 0.9 }],
  "largest-contentful-paint": ["warn", { maxNumericValue: 2000 }],
  "total-blocking-time": ["warn", { maxNumericValue: 200 }],
}

module.exports = {
  ci: {
    collect: {
      url: urls,
      startServerCommand: `node e2e/serve.ts ${PORT}`,
      startServerReadyPattern: "serving",
      // what fails the check (accessibility, SEO, best practices, layout shift) is steady run to
      // run; the timing scores that vary only warn
      numberOfRuns: 1,
      settings: {
        // non-production builds are noindex on purpose; postbuild checks robots per environment
        skipAudits: ["is-crawlable"],
      },
    },
    assert: {
      assertMatrix: [
        { matchingUrlPattern: "^(?!.*/pricing$)", assertions: ASSERTIONS },
        {
          // home fails on a regression; the warnings above keep the targets in view. Simulated
          // slow 4G read 4.9 s LCP and ~130 ms TBT here in December 2026
          matchingUrlPattern: "/en$",
          assertions: {
            "largest-contentful-paint": ["error", { maxNumericValue: 5500 }],
            "total-blocking-time": ["error", { maxNumericValue: 300 }],
          },
        },
        {
          // the live API refuses localhost, so the refresh over the price snapshot logs an error
          matchingUrlPattern: "/pricing$",
          assertions: {
            ...ASSERTIONS,
            "categories:best-practices": ["warn", { minScore: 0.95 }],
            "cumulative-layout-shift": ["warn", { maxNumericValue: 0.05 }],
          },
        },
      ],
    },
    upload: { target: "filesystem", outputDir: "lighthouse-report" },
  },
}
