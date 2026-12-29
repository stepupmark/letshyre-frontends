import { useEffect, useState } from "react"

const LINE = 0.3

/** The last chapter to cross the upper third of the screen. */
export function useActiveChapter(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? "")
  const key = ids.join(",")

  useEffect(() => {
    if (!key) return
    const update = () => {
      const chapters = key.split(",").map((id) => ({
        id,
        top: document.getElementById(id)?.getBoundingClientRect().top ?? 0,
      }))
      const line = innerHeight * LINE
      const below = chapters.filter(({ top }) => top > line)
      const crossed = chapters.findLast(({ top }) => top <= line)
      const atEnd =
        scrollY > 0 &&
        innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      // the page can end before a short closing chapter reaches the line
      const end = atEnd
        ? (below.find(({ id }) => `#${id}` === location.hash) ?? below.at(-1))
        : undefined
      const next = end ?? crossed
      if (next) setActive(next.id)
    }
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("hashchange", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("hashchange", update)
    }
  }, [key])

  return active
}
