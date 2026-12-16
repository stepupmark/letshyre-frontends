import { PricingPage, pricingJsonLd } from "@/features/pricing"
import { pageData } from "@/lib/page-data.server"
import { priceSnapshot } from "@/lib/prices.server"
import { pageMeta } from "@/lib/seo/page-meta"

import type { Route } from "./+types/_site.$lang.pricing"

export const loader = ({ params }: Route.LoaderArgs) => ({
  ...pageData(params.lang, "pricing"),
  prices: priceSnapshot(),
})

export const meta = pageMeta("pricing", pricingJsonLd)

export default function Page({ loaderData }: Route.ComponentProps) {
  return <PricingPage reading={loaderData.reading} />
}
