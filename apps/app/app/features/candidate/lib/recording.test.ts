import { describe, expect, it } from "vitest"

import {
  clock,
  failureOf,
  isoDuration,
  linkExpiry,
  parseSpeed,
  stepSpeed,
  typeOfLink,
} from "./recording"

describe("clock", () => {
  it("shows minutes and seconds, and hours only when there are some", () => {
    expect(clock(0)).toBe("0:00")
    expect(clock(75.9)).toBe("1:15")
    expect(clock(3725)).toBe("1:02:05")
    expect(isoDuration(3725)).toBe("PT1H2M5S")
  })
})

describe("speed", () => {
  it("falls back to normal speed for anything off the list", () => {
    expect(parseSpeed("1.5")).toBe(1.5)
    expect(parseSpeed("3")).toBe(1)
    expect(parseSpeed(null)).toBe(1)
  })

  it("steps along the list and stops at either end", () => {
    expect(stepSpeed(1, 1)).toBe(1.25)
    expect(stepSpeed(2, 1)).toBe(2)
    expect(stepSpeed(0.75, -1)).toBe(0.75)
  })
})

describe("linkExpiry", () => {
  it("reads a SigV4 link's signing time plus its lifetime", () => {
    const src =
      "https://bucket.s3.amazonaws.com/r/31.mp4?X-Amz-Date=20261207T101500Z&X-Amz-Expires=3600&X-Amz-Signature=x"
    expect(linkExpiry(src)).toBe(Date.parse("2026-12-07T11:15:00Z"))
  })

  it("reads a SigV2 link's end time", () => {
    expect(
      linkExpiry("https://bucket.s3.amazonaws.com/31.mp4?Expires=1796000000")
    ).toBe(1_796_000_000_000)
  })

  it("returns null for links that don't say", () => {
    expect(linkExpiry("https://api.letshyre.ai/recordings/31.mp4")).toBeNull()
    expect(
      linkExpiry(
        "https://b.s3.amazonaws.com/31.mp4?X-Amz-Date=garbage&X-Amz-Expires=60"
      )
    ).toBeNull()
    expect(linkExpiry("not a url")).toBeNull()
  })
})

describe("failureOf", () => {
  const expiry = Date.parse("2026-12-07T11:15:00Z")

  it("blames an expired link before anything else", () => {
    expect(
      failureOf({ code: 4, expiry, now: expiry + 1, playable: false })
    ).toBe("expired")
  })

  it("calls a file the browser can't decode or can't play unsupported", () => {
    expect(
      failureOf({ code: 3, expiry, now: expiry - 1, playable: true })
    ).toBe("unsupported")
    expect(failureOf({ code: 4, expiry: null, now: 0, playable: false })).toBe(
      "unsupported"
    )
  })

  it("leaves everything else as a failed load that a retry may fix", () => {
    expect(failureOf({ code: 2, expiry: null, now: 0, playable: null })).toBe(
      "failed"
    )
    expect(failureOf({ code: 4, expiry: null, now: 0, playable: true })).toBe(
      "failed"
    )
  })
})

describe("typeOfLink", () => {
  it("reads the type from the path, not the query", () => {
    expect(
      typeOfLink("https://b.s3.amazonaws.com/a/31.WEBM?X-Amz-Expires=60")
    ).toBe("video/webm")
    expect(typeOfLink("https://b.s3.amazonaws.com/a/31")).toBeNull()
  })
})
