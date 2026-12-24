import { type DesktopRelease, desktopDownloadUrl } from "@workspace/api/public"
import { useFormat, useTranslation } from "@workspace/i18n/react"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { DownloadIcon } from "lucide-react"
import type { ReactNode } from "react"

import { env } from "@/lib/env"

const BYTES_PER_MB = 1024 ** 2
const MEGABYTES = { style: "unit", unit: "megabyte" } as const

export function InstallerLink({
  inline = false,
  onStart,
  children,
}: {
  /** A link inside text, for a second try or a computer that can't run the app. */
  inline?: boolean
  onStart: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation("download")

  return (
    <a
      href={desktopDownloadUrl(env.VITE_API_BASE_URL, "windows")}
      onClick={onStart}
      className={
        inline
          ? "text-link"
          : cn(
              buttonVariants({ size: "lg" }),
              "h-auto min-h-12 w-fit max-w-full px-6 py-2 text-start text-base text-balance whitespace-normal"
            )
      }
    >
      {inline ? (
        children
      ) : (
        <>
          <DownloadIcon aria-hidden className="size-5" />
          {t("downloadFor", { os: "Windows" })}
        </>
      )}
    </a>
  )
}

/** Version and size; the line keeps its height while they load. */
export function ReleaseMeta({ release }: { release: DesktopRelease | null }) {
  const { t } = useTranslation("download")
  const format = useFormat()

  // counted the way Windows shows file sizes
  const size =
    release?.sizeBytes &&
    format.number(Math.round(release.sizeBytes / BYTES_PER_MB), MEGABYTES)

  return (
    <p className="min-h-5 text-sm text-muted-foreground">
      {release?.version && t("release.version", { version: release.version })}
      {release?.version && size && " · "}
      {/* keeps "110 MB" in order inside Urdu text */}
      {size && <bdi>{size}</bdi>}
    </p>
  )
}
