// @vitest-environment jsdom
import { zodResolver } from "@hookform/resolvers/zod"
import { createFormControl, type UseFormReturn } from "react-hook-form"
import { afterEach, describe, expect, it, vi } from "vitest"
import { z } from "zod"

import { afterPress, asciiDecimal, checkOnBlur, liveErrors } from "./forms"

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

describe("checkOnBlur with liveErrors", () => {
  const schema = z
    .object({ date: z.iso.date("bad date"), from: z.string(), to: z.string() })
    .refine((v) => v.to > v.from, { path: ["to"], message: "too early" })
  type Values = z.input<typeof schema>

  const setup = () => {
    const form = createFormControl({
      resolver: zodResolver(schema),
      defaultValues: { date: "", from: "2", to: "3" },
      mode: "onSubmit",
    }) as unknown as UseFormReturn<Values>
    liveErrors(form, () => ({
      recheck: { from: ["to"] },
      typing: (name, value) => name === "date" && String(value).length < 10,
    }))
    const field = checkOnBlur(form, "date")
    const input = document.createElement("input")
    input.name = "date"
    field.ref(input)
    const type = async (value: string) => {
      input.value = value
      await field.onChange({ target: input, type: "change" })
    }
    const leave = () => field.onBlur({ target: input, type: "blur" })
    const error = (name: keyof Values) =>
      form.getFieldState(name).error?.message
    return { form, type, leave, error }
  }

  it("stays quiet while typing, flags on blur, and clears the moment it's fixed", async () => {
    const { type, leave, error } = setup()
    await type("2026-13-01")
    expect(error("date")).toBeUndefined()

    await leave()
    await vi.waitFor(() => {
      expect(error("date")).toBe("bad date")
    })

    // half a date keeps the old message instead of judging it mid-typing
    await type("2026-1")
    expect(error("date")).toBe("bad date")
    await type("2026-11-01")
    await vi.waitFor(() => {
      expect(error("date")).toBeUndefined()
    })
  })

  it("re-checks a field whose rule reads the one that changed", async () => {
    const { form, error } = setup()
    form.setValue("from", "5")
    await form.trigger("to")
    expect(error("to")).toBe("too early")

    form.setValue("from", "1")
    await vi.waitFor(() => {
      expect(error("to")).toBeUndefined()
    })
  })
})
