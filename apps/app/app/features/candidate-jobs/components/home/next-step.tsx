import { useTranslation } from "@workspace/i18n/react"
import { useId } from "react"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { buttonLink } from "@/lib/button-link"

/** Applying needs a finished interview, so that comes first. */
export function NextStep({ interviewed }: { interviewed: boolean }) {
  const { t } = useTranslation("candidateJobs")
  const id = useId()
  const step = interviewed
    ? {
        title: t("home.applyTitle"),
        body: t("home.applyBody"),
        action: t("next.findJobs"),
        to: href("/candidate/jobs"),
      }
    : {
        title: t("apply.needsInterviewTitle"),
        body: t("apply.needsInterviewBody"),
        action: t("apply.takeInterview"),
        to: href("/candidate/interview-guide"),
      }

  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-lg font-semibold tracking-tight">
        {t("home.nextStep")}
      </h2>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-lg border bg-card p-5">
        <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
          <p className="font-medium text-pretty">{step.title}</p>
          <p className="text-sm text-pretty text-muted-foreground">
            {step.body}
          </p>
        </div>
        <AppLink
          to={step.to}
          className={buttonLink({ size: "lg", className: "max-sm:w-full" })}
        >
          {step.action}
        </AppLink>
      </div>
    </section>
  )
}
