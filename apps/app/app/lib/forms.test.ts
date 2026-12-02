// @vitest-environment jsdom
import { zodResolver } from "@hookform/resolvers/zod"
import { createFormControl, type UseFormReturn } from "react-hook-form"
import { afterEach, describe, expect, it, vi } from "vitest"
import { z } from "zod"

import { afterPress, asciiDecimal, checkOnBlur } from "./forms"

const press = (type: "pointerdown" | "pointerup") => {
  document.dispatchEvent(new Event(type))
}

describe("afterPress", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("checks at once when focus leaves without a press, e.g. by Tab", () => {
    const check = vi.fn()
    afterPress(check)
    expect(check).toHaveBeenCalledOnce()
  })

  it("waits until the press that took focus has been released and clicked", () => {
    vi.useFakeTimers()
    const check = vi.fn()
    press("pointerdown")
    afterPress(check)
    expect(check).not.toHaveBeenCalled()

    press("pointerup")
    expect(check).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(check).toHaveBeenCalledOnce()

    afterPress(check)
    expect(check).toHaveBeenCalledTimes(2)
  })
})

describe("asciiDecimal", () => {
  it("reads native digits and decimal commas as an ASCII decimal", () => {
    expect(asciiDecimal("8,5")).toBe("8.5")
    expect(asciiDecimal("١٢٫٥")).toBe("12.5")
    expect(asciiDecimal("১৬")).toBe("16")
    expect(asciiDecimal("१८.७५")).toBe("18.75")
  })
})

describe("checkOnBlur", () => {
  const setup = () => {
    const form = createFormControl({
      resolver: zodResolver(z.object({ email: z.email("bad") })),
      defaultValues: { email: "" },
      mode: "onSubmit",
    }) as unknown as UseFormReturn<{ email: string }>
    const field = checkOnBlur(form, "email")
    const input = document.createElement("input")
    input.name = "email"
    field.ref(input)
    const type = async (value: string) => {
      input.value = value
      await field.onChange({ target: input, type: "change" })
    }
    const leave = () => field.onBlur({ target: input, type: "blur" })
    const error = () => form.getFieldState("email").error?.message
    return { form, type, leave, error }
  }

  it("stays quiet while typing, flags on blur, and clears the moment it's fixed", async () => {
    const { type, leave, error } = setup()
    await type("anna@gmail")
    expect(error()).toBeUndefined()

    await leave()
    await vi.waitFor(() => {
      expect(error()).toBe("bad")
    })

    await type("anna@gmail.com")
    await vi.waitFor(() => {
      expect(error()).toBeUndefined()
    })
  })

  it("clears a server error once the field is edited", async () => {
    const { form, type, error } = setup()
    await type("taken@acme.in")
    form.setError("email", { message: "exists" })

    await type("free@acme.in")
    await vi.waitFor(() => {
      expect(error()).toBeUndefined()
    })
  })
})
