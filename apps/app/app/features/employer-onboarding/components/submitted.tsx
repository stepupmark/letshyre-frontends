import { useTranslation } from "@workspace/i18n/react"
import { useQuery } from "@tanstack/react-query"
import { href } from "react-router"

import { AppLink } from "@/components/app-link"
import { SuccessScreen, type TimelineMark } from "@/components/success-screen"
import { buttonLink } from "@/lib/button-link"

import { kycStatusQuery } from "../queries/kyc-status.queries"
import type { ReviewState } from "../schemas/kyc-status.schema"

const TIMELINE: Record<
  ReviewState,
  {
    key: "submitted" | "review" | "rejected" | "verified"
    mark: TimelineMark
  }[]
> = {
  pending: [
    { key: "submitted", mark: "done" },
    { key: "review", mark: "current" },
    { key: "verified", mark: "next" },
  ],
  rejected: [
    { key: "submitted", mark: "done" },
    { key: "rejected", mark: "attention" },
    { key: "verified", mark: "next" },
  ],
  verified: [
    { key: "submitted", mark: "done" },
    { key: "review", mark: "done" },
    { key: "verified", mark: "done" },
  ],
}

/** After submitting: where the review stands, and what to do meanwhile. */
export function Submitted({ email }: { email: string }) {
  const { t } = useTranslation("onboarding")
  const status = useQuery(kycStatusQuery())

  return (
    <SuccessScreen
      title={t("done.title")}
      lead={t("done.lead")}
      nextHeading={t("done.nextHeading")}
      actions={
        <>
          <AppLink
            to={href("/employer/jobs/new")}
            className={buttonLink({ size: "lg" })}
          >
            {t("done.postJob")}
          </AppLink>
          <AppLink
            to={href("/employer/dashboard")}
            className={buttonLink({ variant: "outline", size: "lg" })}
          >
            {t("done.dashboard")}
          </AppLink>
        </>
      }
      timeline={TIMELINE[status.data ?? "pending"].map(({ key, mark }) => ({
        key,
        mark,
        title: t(`done.timeline.${key}.title`),
        body: (
          <WithEmail
            text={t(`done.timeline.${key}.body`, { email })}
            email={email}
          />
        ),
        extra: mark === "attention" && (
          <AppLink
            to={href("/employer/company")}
            className="w-fit text-sm font-medium text-brand-text underline underline-offset-4"
          >
            {t("done.fixDetails")}
          </AppLink>
        ),
      }))}
    />
  )
}

/** Picks the address out of a translated sentence so it reads as one unit. */
function WithEmail({ text, email }: { text: string; email: string }) {
  const at = email ? text.indexOf(email) : -1
  if (at === -1) return text
  return (
    <>
      {text.slice(0, at)}
      <span className="font-medium break-all text-foreground">{email}</span>
      {text.slice(at + email.length)}
    </>
  )
}
