import { useTranslation } from "@workspace/i18n/react"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { SuccessScreen } from "@/components/success-screen"
import { buttonLink } from "@/lib/button-link"

const TIMELINE = [
  { key: "saved", mark: "done" },
  { key: "matching", mark: "current" },
  { key: "interview", mark: "next" },
] as const

/** After the profile is saved: what happens now, and where to go. */
export function Submitted({ role }: { role: string }) {
  const { t } = useTranslation("candidateOnboarding")

  return (
    <SuccessScreen
      title={t("done.title")}
      lead={t("done.lead")}
      nextHeading={t("done.nextHeading")}
      actions={
        <>
          <AppLink
            to={href("/employee/jobs")}
            className={buttonLink({ size: "lg" })}
          >
            {t("done.matches")}
          </AppLink>
          <AppLink
            to={href("/employee/profile")}
            className={buttonLink({ variant: "outline", size: "lg" })}
          >
            {t("done.profile")}
          </AppLink>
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
