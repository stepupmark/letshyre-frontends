import { LOCALES } from "@workspace/i18n"
import { expect, it, vi } from "vitest"

import { guideChapter } from "./site"

vi.mock("./env", () => ({ env: { VITE_SITE_URL: "https://example.com" } }))

it.each(LOCALES)("links %s readers to the published guide chapters", (lang) => {
  expect(guideChapter(lang, "prepare")).toBe(
    `https://example.com/${lang}/candidate-guide#what-to-keep-ready`
  )
  expect(guideChapter(lang, "afterInterview")).toBe(
    `https://example.com/${lang}/candidate-guide#after-your-interview`
  )
  expect(guideChapter(lang, "post")).toBe(
    `https://example.com/${lang}/employer-guide#post-a-job`
  )
  expect(guideChapter(lang, "pool")).toBe(
    `https://example.com/${lang}/employer-guide#find-candidates`
  )
  expect(guideChapter(lang, "unlock")).toBe(
    `https://example.com/${lang}/employer-guide#unlock-candidates`
  )
  expect(guideChapter(lang, "team")).toBe(
    `https://example.com/${lang}/employer-guide#bring-your-team`
  )
})
