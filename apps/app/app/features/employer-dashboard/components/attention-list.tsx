import { useTranslation } from "@workspace/i18n/react"
import { BriefcaseBusiness, Clock, Coins, FilePlus2 } from "lucide-react"
import * as m from "motion/react-m"
import { useId } from "react"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { buttonLink } from "@/lib/button-link"
import { duration, ease } from "@/lib/motion"

import type { Attention } from "../lib/employer-dashboard"

export function AttentionList({
  items,
  credits,
  closedJobs,
}: {
  items: Attention[]
  credits: number | undefined
  closedJobs: number
}) {
  const { t } = useTranslation("dashboard")
  const id = useId()
  if (items.length === 0) return null

  const view = (item: Attention) => {
    switch (item.key) {
      case "creditsOut":
        return {
          icon: <Coins />,
          title: t("attention.creditsOut.title"),
          body: t("attention.creditsOut.body"),
          action: t("attention.addCredits"),
          to: href("/employer/billing"),
        }
      case "creditsLow":
        return {
          icon: <Coins />,
          title: t("attention.creditsLow.title"),
          body: t("attention.creditsLow.body", { count: credits ?? 0 }),
          action: t("attention.addCredits"),
          to: href("/employer/billing"),
        }
      case "noOpenJobs":
        return {
          icon: <BriefcaseBusiness />,
          title: t("attention.noOpenJobs.title"),
          body: t("attention.noOpenJobs.body", { count: closedJobs }),
          action: t("attention.viewJobs"),
          to: `${href("/employer/jobs")}?status=closed`,
        }
      case "noJobs":
        return {
          icon: <FilePlus2 />,
          title: t("attention.noJobs.title"),
          body: t("attention.noJobs.body"),
          action: t("attention.postJob"),
          to: href("/employer/jobs/new"),
        }
      case "closing": {
        const { id: jobId, title: job, days } = item.job
        return {
          icon: <Clock />,
          title:
            days === 0
              ? t("attention.closing.today", { job })
              : t("attention.closing.title", { job, count: days }),
          body: t("attention.closing.body"),
          action: t("attention.extend"),
          to: href("/employer/jobs/:jobId/edit", { jobId }),
        }
      }
    }
  }

  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-base font-semibold tracking-tight">
        {t("attention.heading")}
      </h2>
      <ul className="divide-y rounded-lg border bg-card">
        {items.map((entry, i) => {
          const item = view(entry)
          return (
            <m.li
              key={entry.key === "closing" ? entry.job.id : entry.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: duration.base, ease, delay: i * 0.05 }}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-warning-muted text-warning [&_svg]:size-4"
              >
                {item.icon}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
                <span className="font-medium">{item.title}</span>
                <span className="text-pretty text-muted-foreground">
                  {item.body}
                </span>
              </span>
              <AppLink
                to={item.to}
                className={buttonLink({
                  variant: "outline",
                  size: "sm",
                  className: "max-sm:w-full",
                })}
              >
                {item.action}
              </AppLink>
            </m.li>
          )
        })}
      </ul>
    </section>
  )
}
