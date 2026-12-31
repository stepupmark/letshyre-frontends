import { expect, it } from "vitest"

import { daysSince, formatCurrency, formatLpa, maskId } from "./format"

it("shows only the last characters of an identifier", () => {
  expect(maskId("1234 5678 9012")).toBe("••••••••9012")
  expect(maskId("ABCDE1234F", 2)).toBe("••••••••4F")
  expect(maskId("123")).toBe("123")
  expect(maskId("  ")).toBe("—")
  expect(maskId(null)).toBe("—")
})

it("formats rupees, other currencies and missing amounts", () => {
  expect(formatCurrency(149900)).toBe("₹1,49,900.00")
  expect(formatCurrency("499.5")).toBe("₹499.50")
  expect(formatCurrency(10, "USD")).toBe("$10.00")
  expect(formatCurrency(10, "NOT-A-CODE")).toBe("NOT-A-CODE 10")
  for (const missing of [null, undefined, "", "abc"])
    expect(formatCurrency(missing)).toBe("—")
})

it("shows candidate pay in lakhs, not rupees", () => {
  expect(formatLpa("8.60")).toBe("₹8.6 LPA")
  expect(formatLpa(0)).toBe("₹0 LPA")
  expect(formatLpa(null)).toBeNull()
})

it("counts whole days waited by the calendar, not by 24 hours", () => {
  const now = new Date(2026, 11, 31, 9, 0)
  expect(daysSince(new Date(2026, 11, 30, 23, 0).toISOString(), now)).toBe(1)
  expect(daysSince(new Date(2026, 11, 31, 1, 0).toISOString(), now)).toBe(0)
  expect(daysSince("not a date", now)).toBeNull()
})
