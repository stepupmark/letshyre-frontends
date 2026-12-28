import { useSyncExternalStore } from "react"

const reduced = "(prefers-reduced-motion: reduce)"
// Keep in sync with the unpin variant in app.css.
const unpinned = `(width < 64rem), (height < 42rem), ${reduced}`

function subscribeTo(query: string) {
  return (onChange: () => void) => {
    const media = window.matchMedia(query)
    media.addEventListener("change", onChange)
    return () => {
      media.removeEventListener("change", onChange)
    }
  }
}

const watchReduced = subscribeTo(reduced)
const watchUnpinned = subscribeTo(unpinned)

export function useStill(onlyWhenPinned: boolean) {
  return useSyncExternalStore(
    onlyWhenPinned ? watchUnpinned : watchReduced,
    () => window.matchMedia(onlyWhenPinned ? unpinned : reduced).matches,
    // Start with stacked scenes so phones can reuse the prerendered content.
    () => onlyWhenPinned
  )
}
