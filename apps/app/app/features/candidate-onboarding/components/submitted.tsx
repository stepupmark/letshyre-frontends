import { useTranslation } from "@workspace/i18n/react"
import { Monitor, Play } from "lucide-react"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { SuccessScreen } from "@/components/success-screen"
import { buttonLink } from "@/lib/button-link"

const TIMELINE = [
  { key: "saved", mark: "done" },
  { key: "interview", mark: "current" },
  { key: "apply", mark: "next" },
] as const

/** After the profile is saved: the interview comes next, then applying. */
export function Submitted({ role }: { role: string }) {
  const { t } = useTranslation(["candidateOnboarding", "common"])
  const app = t("common:appName")

  return (
    <SuccessScreen
      title={t("done.title")}
      lead={t("done.lead", { app })}
      nextHeading={t("done.nextHeading")}
      actions={
        <>
          <AppLink
            to={href("/candidate/interview-guide")}
            className={buttonLink({ size: "lg" })}
          >
            <Play />
            {t("done.interview")}
          </AppLink>
          <AppLink
            to={href("/candidate/profile")}
            className={buttonLink({ variant: "outline", size: "lg" })}
          >
            {t("done.profile")}
          </AppLink>
          <p className="flex basis-full items-center gap-2 text-sm text-muted-foreground">
            <Monitor aria-hidden="true" className="size-4 shrink-0" />
            {t("done.desktop", { app })}
          </p>
        </>
      }
      timeline={TIMELINE.map(({ key, mark }) => ({
        key,
        mark,
        title: t(`done.timeline.${key}.title`),
        body: t(`done.timeline.${key}.body`, { role }),
      }))}
    />
  )
}
