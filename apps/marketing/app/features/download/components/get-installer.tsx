import { Trans, useTranslation } from "@workspace/i18n/react"
import { useState } from "react"

import { useDetectedOs } from "../hooks/use-detected-os"
import { useWindowsRelease } from "../queries/releases.queries"
import { InstallerLink, ReleaseMeta } from "./installer-link"
import { OtherDevice } from "./other-device"

export function GetInstaller() {
  const { t } = useTranslation("download")
  const detected = useDetectedOs()
  const { release, missing } = useWindowsRelease()
  const [started, setStarted] = useState(false)
  const start = () => {
    setStarted(true)
  }

  return (
    <div className="mt-2 flex flex-col gap-3 max-sm:min-h-44">
      {missing ? (
        <p className="max-w-xl text-pretty">{t("release.none")}</p>
      ) : detected === null || detected === "windows" ? (
        <>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <InstallerLink onStart={start} />
            <a href="#install" className="text-link font-medium">
              {t("seeSteps")}
            </a>
          </div>
          <ReleaseMeta release={release} />
        </>
      ) : (
        <OtherDevice onStart={start} />
      )}
      <p
        role="status"
        className="max-w-xl text-sm text-pretty text-muted-foreground empty:hidden"
      >
        {started && !missing && (
          <>
            <Trans
              t={t}
              i18nKey="started"
              components={{
                again: <InstallerLink inline onStart={start} />,
              }}
            />
            {detected && detected !== "windows" && (
              <a href="#install" className="text-link ms-1 inline-block">
                {t("seeSteps")}
              </a>
            )}
          </>
        )}
      </p>
    </div>
  )
}
