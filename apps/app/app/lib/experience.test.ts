import { describe, expect, it } from "vitest"

import { formatYearsMonths, toApiYears, yearsFromApi } from "./experience"

describe("yearsFromApi", () => {
  it("reads years.months", () => {
    expect(yearsFromApi("3.6")).toBe(3.5)
    expect(yearsFromApi("3.11")).toBeCloseTo(3 + 11 / 12)
    expect(yearsFromApi("1.10")).toBeCloseTo(1 + 10 / 12)
    expect(yearsFromApi("3")).toBe(3)
  })

  it("reads a padded trailing zero as the month it pads", () => {
    expect(yearsFromApi("3.50")).toBeCloseTo(3 + 5 / 12)
    expect(yearsFromApi(1.7)).toBeCloseTo(1 + 7 / 12)
  })

  it("treats any other impossible month count as decimal years", () => {
    expect(yearsFromApi("4.75")).toBe(4.75)
  })

  it("returns null for missing or malformed values", () => {
    expect(yearsFromApi(null)).toBeNull()
    expect(yearsFromApi("")).toBeNull()
    expect(yearsFromApi("abc")).toBeNull()
  })
})

describe("toApiYears", () => {
  it("writes whole months as years.months", () => {
    expect(toApiYears(41)).toBe("3.5")
    expect(toApiYears(47)).toBe("3.11")
    expect(toApiYears(8)).toBe("0.8")
    expect(toApiYears(24)).toBe("2.0")
  })
})

describe("formatYearsMonths", () => {
  it("shows the years.months value as sent", () => {
    const shown = (raw: string) =>
      formatYearsMonths(yearsFromApi(raw) ?? 0, "en")
    expect(shown("3.6")).toBe("3.6 years")
    expect(shown("3.11")).toBe("3.11 years")
    expect(shown("3.10")).toBe("3.10 years")
    expect(shown("3.50")).toBe("3.5 years")
    expect(shown("0.9")).toBe("9 months")
    expect(shown("0.11")).toBe("11 months")
    expect(shown("0.1")).toBe("1 month")
    expect(shown("1.0")).toBe("1 year")
    expect(shown("0")).toBeNull()
    expect(formatYearsMonths(3.5, "en", "short")).toBe("3.6 yrs")
    expect(formatYearsMonths(0.75, "en", "short")).toBe("9 mths")
  })
})
