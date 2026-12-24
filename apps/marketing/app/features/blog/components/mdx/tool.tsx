import { lazy, Suspense, useState, type ComponentType } from "react"

import { LoadBoundary } from "@/components/load-boundary"
import { useHydrated } from "@/hooks/use-hydrated"
import type { TOOLS } from "@/lib/blog/remark-guard"

const kit: Record<
  (typeof TOOLS)[number],
  () => Promise<{ default: ComponentType }>
> = {
  "bonus-clawback": () => import("./tools/bonus-clawback"),
  "commute-cost": () => import("./tools/commute-cost"),
  "ctc-take-home": () => import("./tools/ctc-take-home"),
  "hire-cost": () => import("./tools/hire-cost"),
  "notice-buyout": () => import("./tools/notice-buyout"),
  "offer-compare": () => import("./tools/offer-compare"),
  "salary-hike": () => import("./tools/salary-hike"),
}

// close to the loaded tool's height, so the text below doesn't jump
const placeholder = (
  <div
    aria-hidden
    data-wide=""
    className="my-4 h-96 rounded-xl border sm:h-80"
  />
)

/** A calculator in a post. It needs the reader's input, so it loads in the browser only. */
export function Tool({ name }: { name: keyof typeof kit }) {
  const hydrated = useHydrated()
  const [Loaded, setLoaded] = useState(() => lazy(kit[name]))
  if (!hydrated) return placeholder
  return (
    <LoadBoundary
      onRetry={() => {
        setLoaded(lazy(kit[name]))
      }}
    >
      <Suspense fallback={placeholder}>
        <Loaded />
      </Suspense>
    </LoadBoundary>
  )
}
