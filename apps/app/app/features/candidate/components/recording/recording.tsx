import { useTranslation } from "@workspace/i18n/react"

import { useRecording } from "../../hooks/use-recording"
import { RecordingFailure } from "./recording-failure"

export function Recording({
  src,
  onRefresh,
  onDuration,
}: {
  src: string
  // signed links time out, so a retry asks for a new one when it can
  onRefresh?: () => void
  onDuration?: (seconds: number) => void
}) {
  const { t } = useTranslation("scorecard")
  const { handlers, failure, retry } = useRecording({
    src,
    onRefresh,
    onDuration,
  })

  if (failure) return <RecordingFailure kind={failure} onRetry={retry} />

  return (
    // recordings come without a caption track
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <video
      controls
      controlsList="nodownload"
      playsInline
      preload="metadata"
      src={src}
      aria-label={t("recording.heading")}
      className="aspect-video w-full rounded-lg bg-muted print:hidden"
      {...handlers}
    >
      {t("recording.unsupported")}
    </video>
  )
}
