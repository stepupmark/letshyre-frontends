import { FurtherReading, type Reading } from "@/components/further-reading"

import { PlanComparisonTable } from "./components/plan-comparison-table"
import { PlanGrid } from "./components/plan-grid"
import { PricingCta } from "./components/pricing-cta"
import { PricingFaq } from "./components/pricing-faq"
import { PricingHero } from "./components/pricing-hero"
import { TopUpPacks } from "./components/top-up-packs"
import { usePlans } from "./hooks/use-plans"

export function PricingPage({ reading }: { reading: readonly Reading[] }) {
  const pricing = usePlans()
  return (
    <>
      <PricingHero />
      <PlanGrid pricing={pricing} />
      <PlanComparisonTable plans={pricing.plans} />
      <TopUpPacks pricing={pricing} />
      <PricingFaq />
      <FurtherReading posts={reading} />
      <PricingCta />
    </>
  )
}
