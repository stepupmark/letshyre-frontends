import { Trans, useTranslation } from "@workspace/i18n/react"
import { useState } from "react"

import { useDetectedOs } from "../hooks/use-detected-os"
import { useWindowsRelease } from "../queries/releases.queries"
import { InstallerLink, ReleaseMeta } from "./installer-link"
import { OtherDevice } from "./other-device"

/** Prerendered as the Windows button, so the installer is there before any script or API call. */
export function GetInstaller() {
  const { t } = useTranslation("download")
  const detected = useDetectedOs()
  const { release, missing } = useWindowsRelease()
  const [started, setStarted] = useState(false)
  const start = () => {
    setStarted(true)
  }

  return (
    <div className="mt-4 flex flex-col gap-3 pointer-coarse:min-h-40">
      {missing ? (
        <p className="max-w-xl text-pretty">{t("release.none")}</p>
      ) : detected === null || detected === "windows" ? (
        <>
          <InstallerLink onStart={start} />
          <ReleaseMeta release={release} />
        </>
      ) : (
        <OtherDevice onStart={start} />
      )}
      <p
        role="status"
        className="max-w-xl text-sm text-pretty text-muted-foreground empty:hidden"
      >
        {started && (
          <>
            <Trans
              t={t}
              i18nKey="started"
              components={{
                again: <InstallerLink inline onStart={start} />,
              }}
            />{" "}
            <a href="#install" className="text-link inline-block">
              {t("seeSteps")}
            </a>
          </>
        )}
      </p>
    </div>
  )
}
