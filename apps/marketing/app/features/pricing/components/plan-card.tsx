import { type PricingPlan, usePlanCopy } from "@workspace/pricing"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Badge } from "@workspace/ui/components/badge"
import { buttonVariants } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { CheckIcon } from "lucide-react"
import { Link } from "react-router"

import { planHref } from "../lib/checkout-url"
import { Price } from "./price"

function PlanLink({ plan, label }: { plan: PricingPlan; label: string }) {
  const lang = useLocale()
  if (plan.billing === "credits" && plan.price === null) return null
  const link = planHref(plan, lang)

  return (
    <Link
      to={link.href}
      reloadDocument={!link.internal}
      className={cn(
        buttonVariants({
          variant: plan.featured ? "default" : "outline",
          size: "lg",
        }),
        "h-auto min-h-11 w-full py-2 text-center whitespace-normal",
        !plan.featured && "border-foreground/20 hover:border-brand"
      )}
    >
      {label}
    </Link>
  )
}

export function PlanCard({
  plan,
  pending,
}: {
  plan: PricingPlan
  pending: boolean
}) {
  const { t } = useTranslation("pricing")
  const copy = usePlanCopy()
  const custom = plan.billing === "custom"

  const features = custom
    ? t("plans.custom.features", { returnObjects: true })
    : [t("plans.noExpiry"), plan.topUps && t("plans.topUps")].filter(
        (feature) => typeof feature === "string"
      )

  return (
    <Card
      data-featured={plan.featured || undefined}
      className="row-span-4 grid grid-cols-1 grid-rows-subgrid gap-0 py-0 wrap-anywhere data-featured:bg-brand-muted/40 data-featured:ring-2 data-featured:ring-brand"
    >
      <CardHeader className="gap-1 px-6 pt-6 not-[:lang(en)]:flex not-[:lang(en)]:flex-wrap not-[:lang(en)]:content-start">
        <CardTitle className="grow">
          <h3 className="text-lg font-semibold">{copy.name(plan)}</h3>
        </CardTitle>
        <CardDescription className="order-last w-full">
          {copy.audience(plan)}
        </CardDescription>
        {plan.featured && (
          <CardAction className="not-[:lang(en)]:self-center">
            <Badge className="not-[:lang(en)]:h-auto not-[:lang(en)]:shrink not-[:lang(en)]:text-center not-[:lang(en)]:whitespace-normal">
              {copy.badge(plan)}
            </Badge>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="px-6 pt-5">
        <div className="flex flex-col items-start gap-1">
          {custom ? (
            <span className="text-4xl font-semibold tracking-tight xl:[:lang(kn),:lang(ml)]:text-2xl">
              {t("plans.custom.price")}
            </span>
          ) : (
            <Price
              amount={plan.price}
              pending={pending}
              className={
                plan.featured && plan.price !== null
                  ? "text-4xl text-brand"
                  : "text-4xl"
              }
            />
          )}
          <span className="text-sm text-muted-foreground">
            {copy.priceNote(plan)}
          </span>
        </div>
        {plan.credits !== null && (
          <p className="mt-2 text-base font-semibold">
            {t("plans.credits", { count: plan.credits })}
          </p>
        )}
      </CardContent>

      <CardFooter className="items-end border-t-0 bg-transparent px-6 pt-4 pb-0">
        <PlanLink plan={plan} label={copy.cta(plan)} />
      </CardFooter>

      <CardContent className="px-6 pt-4 pb-5">
        <ul className="flex flex-col gap-2.5 border-t pt-4">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-sm">
              <CheckIcon
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-brand"
              />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
