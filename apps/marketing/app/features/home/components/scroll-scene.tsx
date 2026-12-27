import { cn } from "@workspace/ui/lib/utils"
import { useMotionValue } from "motion/react"
import { type ComponentProps, type RefObject, useEffect, useRef } from "react"

import { pinProgress } from "../lib/pin"
import { SceneContext, settled } from "./scene-context"
import { useStill } from "./use-still"

export function ScrollScene({
  className,
  children,
  ...props
}: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null)
  const still = useStill(true)
  const progress = usePinProgress(ref, still)

  return (
    <section
      ref={ref}
      className={cn("pin:h-[calc(2*var(--scene-stage))] relative", className)}
      {...props}
    >
      <div className="pin:sticky pin:overflow-hidden pin:top-[calc(4.5rem+max(0px,(100svh-var(--scene-stage))/2))] pin:h-[calc(var(--scene-stage)-4.5rem)]">
        <SceneContext
          key={still ? "still" : "live"}
          value={{ progress: still ? settled : progress, still }}
        >
          {children}
        </SceneContext>
      </div>
    </section>
  )
}

function usePinProgress(ref: RefObject<HTMLElement | null>, still: boolean) {
  const progress = useMotionValue(0)

  useEffect(() => {
    if (still) return
    const update = () => {
      if (ref.current) progress.set(pinProgress(ref.current))
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [ref, progress, still])

  return progress
}
