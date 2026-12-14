import { act, renderHook } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it } from "vitest"

import {
  clearConsent,
  configureConsent,
  parseConsent,
  readConsent,
  setConsent,
  useConsent,
} from "../src/index.ts"

afterEach(() => {
  clearConsent()
  configureConsent({})
})

describe("consent cookie", () => {
  it("round-trips the decision", () => {
    expect(readConsent()).toBeNull()
    setConsent(true)
    expect(readConsent()).toMatchObject({ v: 1, analytics: true })
    expect(readConsent()).toBe(readConsent())
  })

  it("can be withdrawn so the banner asks again", () => {
    setConsent(true)
    clearConsent()
    expect(readConsent()).toBeNull()
  })

  it("can be withdrawn when the cookie is shared across subdomains", () => {
    configureConsent({ cookieDomain: ".letshyre.ai" })
    setConsent(true)
    expect(readConsent()).toMatchObject({ analytics: true })
    clearConsent()
    expect(readConsent()).toBeNull()
  })

  it("ignores malformed values", () => {
    expect(parseConsent("lh_consent=%7Bbroken")).toBeNull()
    expect(
      parseConsent(
        `lh_consent=${encodeURIComponent('{"v":2,"analytics":true,"ts":1}')}`
      )
    ).toBeNull()
    expect(parseConsent("other=1")).toBeNull()
  })

  it("is undecided while prerendering", () => {
    setConsent(true)
    function Probe() {
      return <p>{String(useConsent()?.analytics)}</p>
    }
    expect(renderToString(<Probe />)).toBe("<p>undefined</p>")
  })

  it("updates subscribers", () => {
    const { result, unmount } = renderHook(() => useConsent())
    expect(result.current).toBeNull()
    act(() => {
      setConsent(true)
    })
    expect(result.current?.analytics).toBe(true)
    act(() => {
      setConsent(false)
    })
    expect(result.current?.analytics).toBe(false)
    unmount()
  })
})
