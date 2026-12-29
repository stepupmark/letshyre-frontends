import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { RotateCw } from "lucide-react"

import type { Failure } from "../../lib/recording"

export function RecordingFailure({
  kind,
  onRetry,
}: {
  kind: Failure
  onRetry: () => void
}) {
  const { t } = useTranslation("scorecard")

  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border p-4 text-sm print:hidden">
      <p className="text-pretty text-muted-foreground">
        {kind === "expired"
          ? t("recording.expired")
          : kind === "unsupported"
            ? `${t("recording.unsupported")} ${t("recording.otherBrowser")}`
            : t("recording.failed")}
      </p>
      {kind !== "unsupported" && (
        <Button
          variant="outline"
          size="sm"
          className="max-sm:h-11"
          onClick={onRetry}
        >
          <RotateCw />
          {t("recording.retry")}
        </Button>
      )}
    </div>
  )
}
