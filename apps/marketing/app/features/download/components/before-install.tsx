import { Trans, useTranslation } from "@workspace/i18n/react"
import { MonitorIcon, UserRoundCheckIcon, WifiIcon } from "lucide-react"
import { Link } from "react-router"

import { useAppLinks } from "@/hooks/use-app-links"

import { DownloadSection } from "./download-section"

const NEEDS = [
  { id: "computer", icon: MonitorIcon },
  { id: "profile", icon: UserRoundCheckIcon },
  { id: "internet", icon: WifiIcon },
] as const

export function BeforeInstall() {
  const { t } = useTranslation("download")
  const links = useAppLinks()

  return (
    <DownloadSection title={t("before.title")}>
      <ul className="flex flex-col divide-y">
        {NEEDS.map(({ id, icon: Icon }) => (
          <li key={id} className="flex gap-4 py-5 first:pt-0 last:pb-0">
            <Icon aria-hidden className="mt-1 size-5 shrink-0 text-brand" />
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="text-lg/7 font-semibold tracking-tight wrap-break-word">
                {t(`before.${id}.title`)}
              </h3>
              <p className="max-w-prose text-base/6 text-pretty text-muted-foreground">
                <Trans
                  t={t}
                  i18nKey={`before.${id}.desc`}
                  components={{
                    register: (
                      <Link
                        to={links.candidateRegister}
                        reloadDocument
                        className="text-link"
                      />
                    ),
                  }}
                />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </DownloadSection>
  )
}
