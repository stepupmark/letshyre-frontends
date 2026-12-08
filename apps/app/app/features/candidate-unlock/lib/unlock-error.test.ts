import { HttpError, NetworkError } from "@workspace/api"
import { expect, test } from "vitest"

import { unlockProblem } from "./unlock-error"

const refused = (message: string) =>
  new HttpError(400, { success: false, message })

test("a refusal for credits is told apart from one for an earlier unlock", () => {
  expect(unlockProblem(refused("Insufficient credits."))).toBe("noCredits")
  expect(unlockProblem(refused("Not enough balance to unlock."))).toBe(
    "noCredits"
  )
  expect(
    unlockProblem(refused("Already unlocked, no credits were deducted."))
  ).toBe("alreadyUnlocked")
})

test("outages and unknown refusals are not mistaken for either", () => {
  expect(unlockProblem(new NetworkError("offline"))).toBe("network")
  expect(unlockProblem(new HttpError(500, {}))).toBe("other")
  expect(unlockProblem(refused("Candidate not found."))).toBe("other")
})
