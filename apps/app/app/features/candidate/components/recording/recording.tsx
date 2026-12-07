import { useTranslation } from "@workspace/i18n/react"

import { useRecording } from "../../hooks/use-recording"
import { RecordingControls } from "./recording-controls"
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
  const { attach, handlers, onKeyDown, ...player } = useRecording({
    src,
    onRefresh,
    onDuration,
  })

  if (player.failure)
    return <RecordingFailure kind={player.failure} onRetry={player.retry} />

  return (
    <div className="flex flex-col gap-3 print:hidden">
      {/* recordings come without a caption track */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={attach}
        controls
        controlsList="nodownload"
        playsInline
        preload="metadata"
        src={src}
        aria-label={t("recording.heading")}
        aria-keyshortcuts="ArrowLeft ArrowRight J K L Home End"
        className="aspect-video w-full rounded-lg bg-muted"
        onKeyDown={onKeyDown}
        {...handlers}
      >
        {t("recording.unsupported")}
      </video>
      <RecordingControls player={player} />
    </div>
  )
}
