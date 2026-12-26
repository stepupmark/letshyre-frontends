import { useEffect, useState } from "react"

import { useHydrated } from "./use-hydrated"

/** Copies text to the clipboard; `copied` stays true for two seconds. */
export function useCopy() {
  const [copied, setCopied] = useState(false)
  const clipboard = useHydrated() ? navigator.clipboard : undefined
  const canCopy = typeof clipboard?.writeText === "function"

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => {
      setCopied(false)
    }, 2000)
    return () => {
      clearTimeout(timer)
    }
  }, [copied])

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      return true
    } catch {
      setCopied(false)
      return false
    }
  }

  return { canCopy, copied, copy }
}
