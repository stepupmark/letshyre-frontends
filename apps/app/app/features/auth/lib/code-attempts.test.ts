import { describe, expect, it } from "vitest"

import {
  attempts,
  initialAttempts,
  isLocked,
  MAX_TRIES,
  type AttemptAction,
} from "./code-attempts"

const run = (...actions: AttemptAction[]) =>
  actions.reduce(attempts, initialAttempts)

const wrong = (code: string): AttemptAction[] => [
  { type: "submitted", code },
  { type: "rejected", error: "errors.otpIncorrect" },
]

describe("code attempts", () => {
  it("locks after five wrong codes and a resend unlocks it", () => {
    const tries = ["111111", "222222", "333333", "444444", "555555"]
    const locked = run(...tries.flatMap(wrong))
    expect(locked.failures).toBe(MAX_TRIES)
    expect(isLocked(locked)).toBe(true)

    const fresh = attempts(locked, { type: "resent" })
    expect(isLocked(fresh)).toBe(false)
    expect(fresh.tried).toBeNull()
  })

  it("clears a wrong code for retyping, but not a network error", () => {
    const rejected = run(...wrong("123456"))
    expect(rejected.code).toBe("")
    expect(attempts(rejected, { type: "typed", code: "1" }).error).toBeNull()

    const offline = run(
      { type: "submitted", code: "123456" },
      { type: "rejected", error: "errors.network" }
    )
    expect(offline.failures).toBe(0)
    expect(attempts(offline, { type: "typed", code: "1" }).error).toBe(
      "errors.network"
    )
  })
})
