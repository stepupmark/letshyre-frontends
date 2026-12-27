import { type PriceStatus } from "@workspace/pricing"
import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { useState } from "react"

export function PriceNotice({
  status,
  onRetry,
  isRetrying,
}: {
  status: PriceStatus
  onRetry: () => void
  isRetrying: boolean
}) {
  const { t } = useTranslation("pricing")

  // remount the message after each failed retry so screen readers announce it again
  const [attempt, setAttempt] = useState(0)
  const [wasRetrying, setWasRetrying] = useState(isRetrying)
  if (isRetrying !== wasRetrying) {
    setWasRetrying(isRetrying)
    if (!isRetrying) setAttempt((n) => n + 1)
  }

  if (status !== "error" && status !== "offline") return null

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border p-3 sm:gap-4 sm:p-5">
      <div
        key={attempt}
        role="alert"
        className="flex min-w-0 flex-col gap-1 wrap-anywhere"
      >
        <p className="font-medium">{t(`prices.${status}.title`)}</p>
        <p className="text-sm text-muted-foreground">
          {t(`prices.${status}.body`)}
        </p>
      </div>
      <Button
        variant="outline"
        size="lg"
        aria-disabled={isRetrying || undefined}
        onClick={() => {
          if (!isRetrying) onRetry()
        }}
        className="site-action h-auto max-w-1/3 shrink-0 py-2 wrap-anywhere whitespace-normal aria-disabled:opacity-70"
      >
        {isRetrying ? t("prices.retrying") : t("prices.retry")}
      </Button>
    </div>
  )
}
