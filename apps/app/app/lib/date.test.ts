import { expect, it } from "vitest"

import { formatDate, parseIsoDate } from "./date"

it("accepts only days that exist on the calendar", () => {
  expect(parseIsoDate("2024-02-29")).toEqual(new Date(2024, 1, 29))
  expect(parseIsoDate("2023-02-29")).toBeNull()
  expect(parseIsoDate("1999-04-31")).toBeNull()
  expect(parseIsoDate("1999-4-1")).toBeNull()
  expect(parseIsoDate("1999--12")).toBeNull()
})

it("shows a date-only value as that day, whatever the time zone", () => {
  const zone = process.env.TZ
  process.env.TZ = "America/New_York"
  expect(formatDate("2026-12-31", "en")).toBe("31 Dec 2026")
  process.env.TZ = zone
})

it("gives null for a missing or unreadable date instead of throwing", () => {
  expect(formatDate("not a date", "en")).toBeNull()
  expect(formatDate(null, "en")).toBeNull()
})
