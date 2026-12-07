import { useTranslation } from "@workspace/i18n/react"
import { Send } from "lucide-react"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { BackLink } from "@/components/back-link"
import { PageHeader } from "@/components/page-header"
import { SendLog } from "@/features/invitations"
import { buttonLink } from "@/lib/button-link"
import { namespaces } from "@/lib/i18n"

export const handle = { crumb: "invitations" } as const

export const clientMiddleware = [namespaces(["invitations"])]

export default function InvitationLogPage() {
  const { t } = useTranslation(["invitations", "common"])
  return (
    <div className="flex flex-col gap-6">
      <title>{`${t("log.title")} · ${t("common:appName")}`}</title>
      <BackLink to={href("/employer/invitations")}>{t("log.back")}</BackLink>
      <PageHeader
        title={t("log.title")}
        description={t("log.lead")}
        actions={
          <AppLink
            to={href("/employer/invitations/send")}
            className={buttonLink()}
          >
            <Send className="rtl:-scale-x-100" />
            {t("library.send")}
          </AppLink>
        }
      />
      <SendLog />
    </div>
  )
}
