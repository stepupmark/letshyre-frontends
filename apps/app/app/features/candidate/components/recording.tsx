import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { RotateCw } from "lucide-react"
import { useRef, useState } from "react"

import { accountStore } from "@/lib/storage"

// signed URLs change on every load, the path doesn't
const storeOf = (src: string) => {
  let path = src
  try {
    path = new URL(src).pathname
  } catch {
    /* not a URL: key on the text itself */
  }
  return accountStore(`recording:${path}`)
}

export function Recording({
  src,
  onRefresh,
}: {
  src: string
  // signed links time out, so a retry asks for a new one when it can
  onRefresh?: () => void
}) {
  const { t } = useTranslation("scorecard")
  const saved = useRef(0)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const position = storeOf(src)

  if (failedSrc === src)
    return (
      <div className="flex flex-col items-start gap-3 rounded-lg border p-4 text-sm">
        <p className="text-muted-foreground">{t("recording.failed")}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setFailedSrc(null)
            onRefresh?.()
          }}
        >
          <RotateCw />
          {t("recording.retry")}
        </Button>
      </div>
    )

  return (
    // recordings come without a caption track
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <video
      controls
      controlsList="nodownload"
      playsInline
      preload="none"
      src={src}
      aria-label={t("recording.heading")}
      className="aspect-video w-full rounded-lg bg-muted print:hidden"
      onLoadedMetadata={(event) => {
        const el = event.currentTarget
        const at = Number(position.read()) || 0
        if (at > 5 && at < el.duration - 5) el.currentTime = at
      }}
      onTimeUpdate={(event) => {
        const at = event.currentTarget.currentTime
        if (Math.abs(at - saved.current) < 5) return
        saved.current = at
        position.write(String(Math.floor(at)))
      }}
      onEnded={() => {
        position.remove()
      }}
      onError={() => {
        setFailedSrc(src)
      }}
    >
      {t("recording.unsupported")}
    </video>
  )
}
