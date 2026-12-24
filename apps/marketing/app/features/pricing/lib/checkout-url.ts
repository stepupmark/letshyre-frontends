import { type Locale, localePath } from "@workspace/i18n"
import type { PricingPlan } from "@workspace/api/plans"

import { appLinks } from "@/lib/app-links"
import { PAGES } from "@/lib/pages"

const topUpKey = (credits: number) => `${credits}-credits`

export const salesContactPath = (lang: Locale) =>
  `${localePath(lang, PAGES.contact.path)}?topic=sales`

/** Free signs up, Custom talks to sales on this site, paid plans check out in the app. */
export function planHref(
  plan: Pick<PricingPlan, "id" | "billing">,
  lang: Locale
): { href: string; internal: boolean } {
  switch (plan.billing) {
    case "free":
      return { href: appLinks(lang).employerRegister, internal: false }
    case "custom":
      return { href: salesContactPath(lang), internal: true }
    case "credits":
      return { href: appLinks(lang).checkout(plan.id), internal: false }
  }
}

export const topUpHref = (credits: number, lang: Locale) =>
  appLinks(lang).checkout(topUpKey(credits))
