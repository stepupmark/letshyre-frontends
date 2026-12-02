import { describe, expect, it } from "vitest"
import { z } from "zod"

import { newPasswordShape } from "./password.schema"

const schema = z.object(newPasswordShape((key) => key))
const errorFor = (password: string) =>
  schema.safeParse({ password, confirm: password }).error?.issues[0]?.message

describe("newPasswordShape", () => {
  it("accepts 8 to 24 characters with every character type", () => {
    expect(errorFor("Mango-tr3")).toBeUndefined()
    expect(errorFor("Mango-tree-walk-7-abcdef")).toBeUndefined()
  })

  it("names the first rule a password breaks", () => {
    expect(errorFor("Ma-tr3")).toBe("validation.passwordMin")
    expect(errorFor("Mango-tree-walk-7-abcdefg")).toBe("validation.passwordMax")
    expect(errorFor("mango-tr3")).toBe("validation.passwordUpper")
    expect(errorFor("MANGO-TR3")).toBe("validation.passwordLower")
    expect(errorFor("Mango-tree")).toBe("validation.passwordNumber")
    expect(errorFor("Test12345")).toBe("validation.passwordSymbol")
    expect(errorFor("Password1!")).toBe("validation.passwordCommon")
  })

  it("counts characters, not UTF-16 units, and ignores letter marks as symbols", () => {
    expect(errorFor("Mango-tree-walk-7-abcde😀")).toBeUndefined()
    expect(errorFor("Aपासवर्ड1x")).toBe("validation.passwordSymbol")
  })
})
