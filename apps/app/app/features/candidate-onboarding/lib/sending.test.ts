import { expect, it } from "vitest"

import { sendingStates } from "./sending"

it("marks each file from how much of the upload has gone", () => {
  const sizes = [100, 300, 600]
  expect(sendingStates(sizes, 0)).toEqual(["sending", "waiting", "waiting"])
  expect(sendingStates(sizes, 0.2)).toEqual(["sent", "sending", "waiting"])
  expect(sendingStates(sizes, 0.99)).toEqual(["sent", "sent", "sending"])
  expect(sendingStates(sizes, 1)).toEqual(["sent", "sent", "sent"])
})
