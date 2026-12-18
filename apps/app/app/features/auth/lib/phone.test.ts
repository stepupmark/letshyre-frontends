import { describe, expect, it } from "vitest"

import { toLocalMobile } from "./phone"

describe("toLocalMobile", () => {
  it("strips spacing, +91 and a trunk 0 from pasted numbers", () => {
    expect(toLocalMobile("+91 98765 43210")).toBe("9876543210")
    expect(toLocalMobile("098765-43210")).toBe("9876543210")
    expect(toLocalMobile("9198765")).toBe("9198765")
    expect(toLocalMobile("٩٨٧٦٥ ۴۳۲۱۰")).toBe("9876543210")
  })
})
