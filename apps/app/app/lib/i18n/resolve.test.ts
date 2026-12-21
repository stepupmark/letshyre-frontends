// @vitest-environment jsdom

import { expect, test, vi } from "vitest"

import { initialLocale } from "./resolve"

const ready = ["en", "de", "hi"] as const

test("a supported marketing link persists across reloads and keeps checkout state", () => {
  document.cookie = "lh_locale=de; Path=/"
  history.replaceState(
    { idx: 1 },
    "",
    "/employer/billing?checkout=a%2Bb&lang=hi#plans"
  )

  expect(initialLocale(ready, ".letshyre.ai")).toBe("hi")
  expect(location.search + location.hash).toBe("?checkout=a%2Bb#plans")
  expect(history.state).toEqual({ idx: 1 })
  expect(initialLocale(ready)).toBe("hi")
})

test("an unavailable language leaves the saved preference intact", () => {
  document.cookie = "lh_locale=hi; Path=/"
  history.replaceState(null, "", "/?lang=ar")

  expect(initialLocale(ready)).toBe("hi")
  expect(location.search).toBe("")
  expect(document.cookie).toContain("lh_locale=hi")
})

test("browser fallback never replaces an unavailable saved language", () => {
  document.cookie = "lh_locale=ar; Path=/"
  history.replaceState(null, "", "/?lang=xx")
  const languages = vi
    .spyOn(navigator, "languages", "get")
    .mockReturnValue(["fr", "de-AT"])
  try {
    expect(initialLocale(ready)).toBe("de")
    expect(initialLocale(["en"])).toBe("en")
    expect(document.cookie).toContain("lh_locale=ar")
  } finally {
    languages.mockRestore()
  }
})
