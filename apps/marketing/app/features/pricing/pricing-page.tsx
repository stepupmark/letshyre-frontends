import { FurtherReading, type Reading } from "@/components/further-reading"

import { PlanComparisonTable } from "./components/plan-comparison-table"
import { PlanGrid } from "./components/plan-grid"
import { PricingCta } from "./components/pricing-cta"
import { PricingFaq } from "./components/pricing-faq"
import { PricingHero } from "./components/pricing-hero"
import { TopUpPacks } from "./components/top-up-packs"

export function PricingPage({ reading }: { reading: readonly Reading[] }) {
  return (
    <>
      <PricingHero />
      <PlanGrid />
      <PlanComparisonTable />
      <TopUpPacks />
      <PricingFaq />
      <FurtherReading posts={reading} />
      <PricingCta />
    </>
  )
}
