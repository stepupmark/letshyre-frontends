import { describe, expect, it, vi } from "vitest"
import { z } from "zod"

import { payloadOf, rowsOf, unwrap } from "../src/envelope.ts"
import { HttpError, ResponseShapeError } from "../src/errors.ts"

const read = unwrap(z.object({ n: z.number() }))

describe("unwrap", () => {
  it("returns parsed data", () => {
    expect(read({ success: true, data: { n: 1, extra: true } })).toEqual({
      n: 1,
    })
  })

  it("throws HttpError for success: false", () => {
    expect(() => read({ success: false, message: "Nope" })).toThrow(HttpError)
    expect(() => read({ success: false, message: "Nope" })).toThrow("Nope")
  })

  it("throws ResponseShapeError for a missing envelope or wrong data", () => {
    expect(() => read({ n: 1 })).toThrow(ResponseShapeError)
    expect(() => read({ success: true, data: { n: "1" } })).toThrow(
      ResponseShapeError
    )
  })
})

it("drops rows that don't fit, but never reads a broken list as empty", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined)
  const rows = rowsOf(z.object({ id: z.number() }))
  expect(rows.parse([{ id: 1 }, { id: "x" }])).toEqual([{ id: 1 }])
  expect(warn).toHaveBeenCalledOnce()
  expect(rows.parse([])).toEqual([])
  expect(rows.safeParse([{ id: "x" }]).success).toBe(false)
  expect(rows.safeParse(undefined).success).toBe(false)
  warn.mockRestore()
})

describe("payloadOf", () => {
  it("opens an envelope or passes a bare payload through", () => {
    expect(payloadOf({ success: true, data: [1] })).toEqual([1])
    expect(payloadOf({ results: [] })).toEqual({ results: [] })
    expect(payloadOf([1, 2])).toEqual([1, 2])
    expect(payloadOf(null)).toBeNull()
  })

  it("throws HttpError for success: false, even without data", () => {
    expect(() => payloadOf({ success: false, message: "No credits" })).toThrow(
      "No credits"
    )
  })
})
