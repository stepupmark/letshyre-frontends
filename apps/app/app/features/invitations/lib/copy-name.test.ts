import { expect, test } from "vitest"

import { copyName } from "./copy-name"

test("a copy's name skips taken ones and stays within the limit", () => {
  expect(copyName("Invite", ["invite (copy)"], "(copy)", 120)).toBe(
    "Invite (copy) 2"
  )
  const long = copyName("x".repeat(120), [], "(copy)", 120)
  expect(long).toHaveLength(120)
  expect(long.endsWith(" (copy)")).toBe(true)
})
