import { dirFor } from "@workspace/i18n"
import { useLocale } from "@workspace/i18n/react"
import { useEffect, useRef, type FocusEvent, type KeyboardEvent } from "react"

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }

/** One tab stop for a toolbar; arrow keys, Home and End move between its buttons. */
export function useRovingFocus<T extends HTMLElement>() {
  const rtl = dirFor(useLocale()) === "rtl"
  const ref = useRef<T>(null)
  const current = useRef(0)

  const items = () => [
    ...(ref.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ??
      []),
  ]
  const settle = (list: HTMLElement[]) => {
    current.current = Math.max(0, Math.min(current.current, list.length - 1))
    list.forEach((item, i) => {
      item.tabIndex = i === current.current ? 0 : -1
    })
  }

  // buttons come and go as undo/redo enable, so the tab stop is checked after every render
  useEffect(() => {
    settle(items())
  })

  return {
    ref,
    onFocus: (event: FocusEvent<T>) => {
      const list = items()
      const at = list.indexOf(event.target)
      if (at < 0) return
      current.current = at
      settle(list)
    },
    onKeyDown: (event: KeyboardEvent<T>) => {
      const list = items()
      const step = (STEPS[event.key] ?? 0) * (rtl ? -1 : 1)
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? list.length - 1
            : step
              ? (current.current + step + list.length) % list.length
              : -1
      if (next < 0) return
      event.preventDefault()
      current.current = next
      settle(list)
      list[next]?.focus()
    },
  }
}
