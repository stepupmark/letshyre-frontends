import { describe, expect, it } from "vitest"

import { sendStatusOf } from "./send-status"

describe("sendStatusOf", () => {
  it("reads the backend's labels whatever their case", () => {
    expect(sendStatusOf("Sent")).toBe("sent")
    expect(sendStatusOf(" FAILED ")).toBe("failed")
  })

  it("keeps a status it doesn't know apart from a sent one", () => {
    expect(sendStatusOf("Queued")).toBe("other")
    expect(sendStatusOf("")).toBe("other")
  })
})
