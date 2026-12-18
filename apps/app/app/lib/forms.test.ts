// @vitest-environment jsdom
import { zodResolver } from "@hookform/resolvers/zod"
import { createFormControl, type UseFormReturn } from "react-hook-form"
import { afterEach, describe, expect, it, vi } from "vitest"
import { z } from "zod"

import {
  afterPress,
  ANY_DIGIT,
  asciiDecimal,
  asciiDigits,
  checkOnBlur,
  liveErrors,
} from "./forms"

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

describe("asciiDigits", () => {
  it("reads every script the app speaks as 0-9, and the code pattern accepts them", () => {
    const typed = ["٧", "۷", "७", "৭", "௭", "౭", "೭", "൭", "7"]
    expect(typed.map(asciiDigits)).toEqual(Array(typed.length).fill("7"))
    expect(typed.every((d) => new RegExp(`^${ANY_DIGIT}$`).test(d))).toBe(true)
    expect(asciiDigits("PIN ५६००३४")).toBe("PIN 560034")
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
    .object({
      email: z
        .string()
        .min(1, "Enter your email")
        .pipe(z.email("Enter a valid email")),
      from: z.string(),
      to: z.string(),
    })
    .refine((v) => v.to > v.from, { path: ["to"], message: "too early" })
  type Values = z.input<typeof schema>

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const setup = () => {
    const windowFocus = vi.spyOn(document, "hasFocus").mockReturnValue(true)
    const form = createFormControl({
      resolver: zodResolver(schema),
      defaultValues: { email: "", from: "2", to: "3" },
      mode: "onSubmit",
    }) as unknown as UseFormReturn<Values>
    liveErrors(form, () => ({ recheck: { from: ["to"] } }))
    const field = checkOnBlur(form, "email")
    const input = document.createElement("input")
    input.name = "email"
    document.body.append(input)
    field.ref(input)
    const type = async (value: string) => {
      input.value = value
      input.dispatchEvent(new Event("input", { bubbles: true }))
      await field.onChange({ target: input, type: "change" })
    }
    const leave = (to: Element | null = null) => {
      const event = { target: input, relatedTarget: to, type: "blur" }
      return field.onBlur(event)
    }
    const tabAway = () => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }))
      return leave()
    }
    const error = (name: keyof Values) =>
      form.getFieldState(name).error?.message
    return { form, type, leave, tabAway, error, windowFocus }
  }

  it("flags a field left empty, hides a message typing would change, and clears it once fixed", async () => {
    const { type, tabAway, leave, error } = setup()
    await tabAway()
    await vi.waitFor(() => {
      expect(error("email")).toBe("Enter your email")
    })

    await type("anna@")
    await vi.waitFor(() => {
      expect(error("email")).toBeUndefined()
    })
    await leave()
    await vi.waitFor(() => {
      expect(error("email")).toBe("Enter a valid email")
    })

    await type("anna@acme.in")
    await vi.waitFor(() => {
      expect(error("email")).toBeUndefined()
    })
  })

  it("doesn't flag a field left for Back, another window, or never used", async () => {
    const { leave, error, windowFocus } = setup()
    const back = document.createElement("button")
    back.formNoValidate = true

    // autofocused and never typed in, then a click elsewhere
    await leave()
    await leave(back)
    windowFocus.mockReturnValue(false)
    await leave()
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(error("email")).toBeUndefined()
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
