import { lazy, Suspense } from "react"

import { LoadBoundary } from "@/components/load-boundary"
import { HomePage, homeJsonLd } from "@/features/home"
import { useHydrated } from "@/hooks/use-hydrated"
import { homeData } from "@/lib/page-data.server"
import { priceSnapshot } from "@/lib/prices.server"
import { pageMeta } from "@/lib/seo/page-meta"

import type { Route } from "./+types/_site.$lang._index"

// the launcher can't be used before hydration, so it stays out of the first load
const AssistantLauncher = lazy(() =>
  import("@/features/assistant").then((m) => ({ default: m.AssistantLauncher }))
)

export const loader = ({ params }: Route.LoaderArgs) => ({
  ...homeData(params.lang),
  prices: priceSnapshot(),
})

export const meta = pageMeta("home", homeJsonLd)

export default function HomeRoute({ loaderData }: Route.ComponentProps) {
  const hydrated = useHydrated()

  return (
    <>
      <HomePage />
      {hydrated && loaderData.assistant && (
        <LoadBoundary fallback={null}>
          <Suspense>
            <AssistantLauncher />
          </Suspense>
        </LoadBoundary>
      )}
    </>
  )
}
