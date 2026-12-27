import { cn } from "@workspace/ui/lib/utils"
import { type ComponentProps, useRef } from "react"

import { SceneContext, settled } from "./scene-context"
import { useSceneProgress } from "./use-scene-progress"
import { useStill } from "./use-still"

export function ScrollScene({
  className,
  children,
  ...props
}: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null)
  const still = useStill(true)
  const progress = useSceneProgress(ref, still, "pin")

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
