import { useTranslation } from "@workspace/i18n/react"

import { clock, isoDuration } from "../../lib/recording"

export function RecordingLength({ seconds }: { seconds: number }) {
  const { t } = useTranslation("scorecard")

  return (
    <time
      dateTime={isoDuration(seconds)}
      className="shrink-0 pt-1 text-sm text-muted-foreground"
    >
      {t("recording.length", { time: clock(seconds) })}
    </time>
  )
}
