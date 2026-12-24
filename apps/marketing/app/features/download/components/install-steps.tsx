import { useFormat, useTranslation } from "@workspace/i18n/react"

import { useWindowsRelease } from "../queries/releases.queries"
import { DownloadSection } from "./download-section"

const STEPS = ["run", "signIn", "take"] as const

export function InstallSteps() {
  const { t } = useTranslation("download")
  const format = useFormat()
  const { release } = useWindowsRelease()

  return (
    <DownloadSection id="install" title={t("install.title")}>
      <ol className="flex flex-col">
        {STEPS.map((id, index) => (
          <li key={id} className="group/step flex gap-4">
            <div aria-hidden className="flex flex-col items-center">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-muted text-sm font-semibold text-brand-text tabular-nums">
                {format.number(index + 1)}
              </span>
              <span className="w-px flex-1 bg-border group-last/step:hidden" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1 pb-8 group-last/step:pb-0">
              <h3 className="text-lg/8 font-semibold tracking-tight wrap-break-word">
                {t(`install.${id}.title`)}
              </h3>
              <p className="max-w-prose text-base/6 text-pretty text-muted-foreground">
                {t(`install.${id}.body`)}
              </p>
              {id === "run" && release?.filename && (
                <bdi
                  dir="ltr"
                  className="mt-2 w-fit max-w-full rounded-lg border bg-muted/40 px-3 py-1.5 text-sm wrap-anywhere"
                >
                  {release.filename}
                </bdi>
              )}
            </div>
          </li>
        ))}
      </ol>
    </DownloadSection>
  )
}
