import type {
  FieldValues,
  Path,
  PathValue,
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
 * register() that shows an error on blur, not while typing; an empty field
 * waits for submit. `format` rewrites each keystroke, `tidy` the value on blur.
 * Pair with `mode: "onSubmit"` and useLiveErrors, which clears the error once fixed.
 */
export function checkOnBlur<T extends FieldValues>(
  form: UseFormReturn<T>,
  name: Path<T>,
  {
    format,
    tidy,
  }: {
    format?: (value: string) => string
    tidy?: (value: string) => string
  } = {}
): UseFormRegisterReturn<Path<T>> {
  const field = form.register(name, {
    onBlur: (event: { target: { value?: unknown } }) => {
      if (tidy)
        form.setValue(
          name,
          tidy(String(event.target.value)) as PathValue<T, Path<T>>
        )
      if (!form.getValues(name)) return
      afterPress(() => void form.trigger(name))
    },
  })
  if (!format) return field
  return {
    ...field,
    onChange: (event: { target: { value: string } }) => {
      event.target.value = format(event.target.value)
      return field.onChange(event)
    },
  }
}

export interface LiveErrorOptions<T extends FieldValues> {
  /** fields whose check reads this one, e.g. password → confirm */
  recheck?: Partial<Record<Path<T>, Path<T>[]>>
  /** a value still being typed, like half a date, isn't checked yet */
  typing?: (name: Path<T>, value: unknown) => boolean
}

export type LiveForm<T extends FieldValues> = Pick<
  UseFormReturn<T>,
  "subscribe" | "getFieldState" | "getValues" | "trigger"
>

/** Re-checks a field showing an error whenever it, or a field it depends on, changes. */
export function liveErrors<T extends FieldValues>(
  form: LiveForm<T>,
  options: () => LiveErrorOptions<T>
) {
  return form.subscribe({
    formState: { values: true },
    callback: ({ name }) => {
      if (!name) return
      const { recheck, typing } = options()
      const changed = name as Path<T>
      const names = [changed, ...(recheck?.[changed] ?? [])].filter(
        (field) =>
          form.getFieldState(field).error &&
          !typing?.(field, form.getValues(field))
      )
      if (names.length > 0) void form.trigger(names)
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
