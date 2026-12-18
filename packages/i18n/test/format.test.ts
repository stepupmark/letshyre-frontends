import { describe, expect, it } from "vitest"

import { LOCALES } from "../src/config.ts"
import { getI18n, addMessages } from "../src/create-i18n.ts"
import { formatCurrency, formatDate, formatNumber } from "../src/format.ts"

const december = new Date(Date.UTC(2026, 11, 4))

describe("formatters", () => {
  it.each(LOCALES)("shows ₹, 0-9 digits and the year in %s", (locale) => {
    const price = formatCurrency(locale, 2450, "INR", {
      maximumFractionDigits: 0,
    })
    expect(price).toContain("₹")
    expect(price).not.toMatch(/INR|Rs/)
    expect(formatNumber(locale, 1234567)).toMatch(
      /^1\D?2\D?3\D?4\D?5\D?6\D?7$|^12\D34\D567$/
    )
    expect(
      formatDate(locale, december, { dateStyle: "medium", timeZone: "UTC" })
    ).toMatch(/2026/)
  })

  it("groups India's languages in lakhs and keeps Latin digits in Bengali and Urdu", () => {
    expect(formatNumber("hi", 1234567)).toBe("12,34,567")
    expect(formatNumber("bn", 1234567)).toBe("12,34,567")
    expect(formatNumber("ur", 1250)).toBe("1,250")
    expect(formatNumber("ar", 1250)).toBe("1,250")
    expect(formatCurrency("en", 499)).toBe("₹499.00")
    expect(
      formatDate("en", december, { dateStyle: "medium", timeZone: "UTC" })
    ).toBe("4 Dec 2026")
  })

  it("groups counts inside sentences but leaves other numbers alone", () => {
    addMessages({ hi: { t: { jobs_other: "{{count}} नौकरियाँ, {{year}}" } } })
    expect(getI18n("hi").t("t:jobs", { count: 125000, year: 2026 })).toBe(
      "1,25,000 नौकरियाँ, 2026"
    )
  })

  it("isolates a name inside an Arabic sentence so it keeps its own direction", () => {
    addMessages({
      ar: { t: { hi: "مرحبا {{name}}." } },
      en: { t: { hi: "Hi {{name}}." } },
    })
    expect(getI18n("ar").t("t:hi", { name: "Asha M." })).toBe(
      "مرحبا \u2068Asha M.\u2069."
    )
    expect(getI18n("en").t("t:hi", { name: "Asha M." })).toBe("Hi Asha M..")
  })
})
