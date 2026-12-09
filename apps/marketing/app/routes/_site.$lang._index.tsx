import { AssistantLauncher } from "@/features/assistant"
import { heroPreload, HomePage, homeJsonLd } from "@/features/home"
import { pageData } from "@/lib/page-data.server"
import { priceSnapshot } from "@/lib/prices.server"
import { pageMeta } from "@/lib/seo/page-meta"

import type { Route } from "./+types/_site.$lang._index"

export const loader = ({ params }: Route.LoaderArgs) => ({
  ...pageData(params.lang, "home"),
  prices: priceSnapshot(),
})

export const meta = pageMeta("home", homeJsonLd)

export const links: Route.LinksFunction = heroPreload

export default function HomeRoute() {
  return (
    <>
      <HomePage />
      <AssistantLauncher />
    </>
  )
}
