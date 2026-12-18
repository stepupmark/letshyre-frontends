import { expect, test } from "vitest"

import { resolveLocale } from "./resolve"

const ready = ["en", "de", "hi"] as const

test("the site's link wins, then the saved choice, then the browser, then English", () => {
  const languages = ["de-DE"]
  expect(resolveLocale({ linked: "hi", saved: "de", languages, ready })).toBe(
    "hi"
  )
  expect(resolveLocale({ linked: null, saved: "hi", languages, ready })).toBe(
    "hi"
  )
  expect(
    resolveLocale({ saved: null, languages: ["fr-FR", "de-AT"], ready })
  ).toBe("de")
  expect(resolveLocale({ saved: null, languages: ["fr"], ready })).toBe("en")
})

test("a language the app doesn't ship falls through to the next choice", () => {
  expect(
    resolveLocale({ linked: "ar", saved: "hi", languages: [], ready })
  ).toBe("hi")
  expect(
    resolveLocale({ linked: "xx", saved: "ar", languages: ["ar"], ready })
  ).toBe("en")
})
