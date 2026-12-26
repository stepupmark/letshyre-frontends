import { clearConsent, useConsent } from "@workspace/analytics"
import { useTranslation } from "@workspace/i18n/react"
import { type ComponentType, lazy, Suspense } from "react"

import { useConsentPending } from "@/hooks/use-consent-pending"
import { useHydrated } from "@/hooks/use-hydrated"
import { asksConsent } from "@/lib/analytics"

// without an answer analytics stays off, so a failed load shows nothing instead of an error page
const ConsentPrompt = lazy<ComponentType>(() =>
  import("./consent-prompt").catch(() => ({ default: () => null }))
)

/** Shown after hydration only, so prerendered HTML never contains it. */
export function ConsentGate() {
  const pending = useConsentPending()

  if (!pending) return null

  return (
    <Suspense>
      <ConsentPrompt />
    </Suspense>
  )
}

/** Lets a visitor take back their answer; the banner asks again. */
export function ConsentSettings() {
  const { t } = useTranslation("common")
  const consent = useConsent()
  const hydrated = useHydrated()

  if (!asksConsent || !hydrated || !consent) return null

  return (
    <button
      type="button"
      onClick={clearConsent}
      className="w-fit rounded-sm py-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {t("footer.cookieSettings")}
    </button>
  )
}
