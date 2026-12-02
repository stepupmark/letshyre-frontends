import type {
  FieldValues,
  Path,
  UseFormRegisterReturn,
  UseFormReturn,
} from "react-hook-form"

let pressing = false
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", () => (pressing = true), true)
  const release = () => (pressing = false)
  document.addEventListener("pointerup", release, true)
  document.addEventListener("pointercancel", release, true)
}

/**
 * Runs `check` after a press that took focus away has finished. An error that
 * appears or clears on blur moves the layout, and doing that between pointerdown
 * and click makes the click land beside the button that was pressed.
 */
export function afterPress(check: () => void) {
  if (!pressing) {
    check()
    return
  }
  document.addEventListener(
    "pointerup",
    () => {
      // the click fires after pointerup, in the same task
      setTimeout(check)
    },
    { once: true, capture: true }
  )
}

/**
 * register() that waits for blur to show an error, then clears it as soon as the
 * value is fixed. Leaving an empty field isn't an error until submit. Pair with
 * `mode: "onSubmit"`.
 */
export function checkOnBlur<T extends FieldValues>(
  form: UseFormReturn<T>,
  name: Path<T>
): UseFormRegisterReturn<Path<T>> {
  return form.register(name, {
    onBlur: (event: { target: { value?: unknown } }) => {
      if (!event.target.value) return
      afterPress(() => void form.trigger(name))
    },
    onChange: () => {
      if (form.getFieldState(name).error) void form.trigger(name)
    },
  })
}

const DIGIT = /\p{Nd}/u

/** "٨٫٥" or "8,5" → "8.5", whatever keyboard it was typed on. */
export function asciiDecimal(text: string) {
  return text
    .replace(/\p{Nd}/gu, (digit) => {
      const code = digit.codePointAt(0) ?? 0
      // every script's digits run 0–9 in order, so the run's start is its zero
      let zero = code
      while (DIGIT.test(String.fromCodePoint(zero - 1))) zero--
      return String((code - zero) % 10)
    })
    .replace(/[,٫]/g, ".")
}
