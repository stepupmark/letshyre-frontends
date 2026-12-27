import { clamp, useMotionValue } from "motion/react"
import { type RefObject, useEffect } from "react"

import { pinProgress } from "../lib/pin"

type End = "pin" | "center" | "bottom"

function progressAt(section: HTMLElement, end: End) {
  if (end === "pin") return pinProgress(section)

  const { top, height } = section.getBoundingClientRect()
  const viewport = document.documentElement.clientHeight
  const distance = end === "center" ? (viewport + height) / 2 : height
  return distance ? clamp(0, 1, (viewport - top) / distance) : 0
}

export function useSceneProgress(
  ref: RefObject<HTMLElement | null>,
  still: boolean,
  end: End
) {
  const progress = useMotionValue(0)

  useEffect(() => {
    const section = ref.current
    if (still || !section) return

    const update = () => {
      progress.set(progressAt(section, end))
    }
    const stop = () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        update()
        if (!entry?.isIntersecting) {
          stop()
          return
        }
        window.addEventListener("scroll", update, { passive: true })
        window.addEventListener("resize", update)
      },
      { rootMargin: "200px 0px" }
    )
    observer.observe(section)
    return () => {
      observer.disconnect()
      stop()
    }
  }, [ref, still, progress, end])

  return progress
}
