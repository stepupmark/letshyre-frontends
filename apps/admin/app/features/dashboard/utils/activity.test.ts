import { describe, expect, it } from "vitest"

import { splitActivity } from "./activity"

const days = (...counts: number[]) =>
  counts.map((active_count, i) => ({ date: `2026-11-${i + 1}`, active_count }))

describe("splitActivity", () => {
  it("shows the latest range and compares it with the one before", () => {
    const { shown, change } = splitActivity(days(1, 1, 2, 4), 2)
    expect(shown.map((day) => day.active_count)).toEqual([2, 4])
    expect(change).toBe(200)
  })

  it("has no change when the API returns less than two ranges", () => {
    const { shown, change } = splitActivity(days(3, 5, 7), 2)
    expect(shown.map((day) => day.active_count)).toEqual([5, 7])
    expect(change).toBeNull()
  })
})
