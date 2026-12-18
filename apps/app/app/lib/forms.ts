import type {
  FieldValues,
  Path,
  PathValue,
  UseFormRegisterReturn,
  UseFormReturn,
} from "react-hook-form"

let pressing = false
let pressed: Element | null = null
let tabbing = false
// fields the person moved into or typed in, as opposed to autofocus
const engaged = new WeakSet<EventTarget>()

if (typeof document !== "undefined") {
  const on = <K extends keyof DocumentEventMap>(
    type: K,
    listener: (event: DocumentEventMap[K]) => void
  ) => {
    document.addEventListener(type, listener, true)
  }
  on("pointerdown", (event) => {
    pressing = true
    pressed = event.target instanceof Element ? event.target : null
  })
  const release = () => {
    pressing = false
    pressed = null
  }
  on("pointerup", release)
  on("pointercancel", release)
  on("keydown", (event) => {
    if (event.key !== "Tab") return
    tabbing = true
    setTimeout(() => (tabbing = false))
  })
  on("focusin", (event) => {
    if ((pressing || tabbing) && event.target) engaged.add(event.target)
  })
  on("input", (event) => {
    if (event.target) engaged.add(event.target)
  })
}

const AWAY =
  '[formnovalidate], a[href], [data-slot="dialog-close"], [data-slot="sheet-close"]'

/**
 * Whether leaving a field should check it. Not when the window lost focus,
 * focus went to Back, Cancel or a link, stayed inside the field (its own
 * buttons, a dropdown's list), or the field was autofocused and never used.
 */
export function leftOnPurpose(event: {
  target: EventTarget | null
  relatedTarget?: EventTarget | null
}) {
  if (!document.hasFocus()) return false
  const from = event.target instanceof Element ? event.target : null
  const to = event.relatedTarget instanceof Element ? event.relatedTarget : null
  if (to?.closest(AWAY) || pressed?.closest(AWAY)) return false
  if (from?.getAttribute("aria-expanded") === "true") return false
  if (to && from?.closest('[data-slot="field"]')?.contains(to)) return false
  return !from || engaged.has(from) || tabbing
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
 * For a control that isn't a plain input (a select, a date, a list): checks it
 * when the person leaves it, empty or not.
 */
export function checkOnLeave<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, "trigger">,
  name: Path<T>
) {
  return (event?: Parameters<typeof leftOnPurpose>[0]) => {
    if (event && !leftOnPurpose(event)) return
    afterPress(() => void form.trigger(name))
  }
}

/**
 * register() that checks a field when it's left, empty or not, never while
 * typing. `format` rewrites each keystroke, `tidy` the value on blur, and `also`
 * names filled fields whose rule compares against this one. Pair with
 * `mode: "onSubmit"` and useLiveErrors, which clears the error once fixed.
 */
export function checkOnBlur<T extends FieldValues>(
  form: UseFormReturn<T>,
  name: Path<T>,
  {
    format,
    tidy,
    also = [],
  }: {
    format?: (value: string) => string
    tidy?: (value: string) => string
    also?: Path<T>[]
  } = {}
): UseFormRegisterReturn<Path<T>> {
  const field = form.register(name, {
    onBlur: (event: {
      target: EventTarget & { value?: unknown }
      relatedTarget?: EventTarget | null
    }) => {
      if (tidy)
        form.setValue(
          name,
          tidy(String(event.target.value)) as PathValue<T, Path<T>>
        )
      if (!leftOnPurpose(event)) return
      const filled = also.filter(
        (other) => form.getFieldState(other).isTouched && form.getValues(other)
      )
      afterPress(() => void form.trigger([name, ...filled]))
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
}

export type LiveForm<T extends FieldValues> = Pick<
  UseFormReturn<T>,
  "subscribe" | "getFieldState" | "trigger" | "clearErrors"
>

/**
 * Re-checks a field showing an error whenever it, or a field it depends on,
 * changes. Typing only ever clears an error: one that would turn into a
 * different message is hidden until the field is left.
 */
export function liveErrors<T extends FieldValues>(
  form: LiveForm<T>,
  options: () => LiveErrorOptions<T>
) {
  return form.subscribe({
    formState: { values: true },
    callback: ({ name }) => {
      if (!name) return
      const changed = name as Path<T>
      const shown = new Map(
        [changed, ...(options().recheck?.[changed] ?? [])].flatMap((field) => {
          const message = form.getFieldState(field).error?.message
          return message === undefined ? [] : [[field, message] as const]
        })
      )
      if (shown.size === 0) return
      void form.trigger([...shown.keys()]).then(() => {
        for (const [field, message] of shown) {
          const now = form.getFieldState(field).error?.message
          if (now !== undefined && now !== message) form.clearErrors(field)
        }
      })
    },
  })
}

const DIGIT = /\p{Nd}/u

/** "٩٨٧٦٥" or "৯৮৭৬৫" → "98765", whatever keyboard it was typed on. */
export function asciiDigits(text: string) {
  return text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0) ?? 0
    // every script's digits run 0–9 in order, so the run's start is its zero
    let zero = code
    while (DIGIT.test(String.fromCodePoint(zero - 1))) zero--
    return String((code - zero) % 10)
  })
}

/** "٨٫٥" or "8,5" → "8.5". */
export const asciiDecimal = (text: string) =>
  asciiDigits(text).replace(/[,٫]/g, ".")

// for patterns that can't use \p{Nd}: ASCII, Arabic, Persian and the Indic scripts the app speaks
export const ANY_DIGIT =
  "[0-9\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u09E6-\u09EF\u0BE6-\u0BEF\u0C66-\u0C6F\u0CE6-\u0CEF\u0D66-\u0D6F]"
