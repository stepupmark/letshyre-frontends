import { HttpError } from "@workspace/api"
import { expect, it } from "vitest"

import { getErrorMessage } from "./errors"

const message = (status: number, body: unknown) =>
  getErrorMessage(new HttpError(status, body), "Fallback")

it("prefers the specific reason over a generic message", () => {
  const code = ["A coupon with this code already exists."]
  expect(
    message(400, { message: "Validation failed.", errors: { code } })
  ).toBe(code[0])
  expect(message(400, { status: "error", message: "Invalid page." })).toBe(
    "Invalid page."
  )
  expect(message(400, { error: "not_allowed", message: "Not allowed." })).toBe(
    "Not allowed."
  )
})

it("doesn't show the text of a server fault", () => {
  expect(message(500, { message: "relation coupon does not exist" })).toBe(
    "Fallback"
  )
})
