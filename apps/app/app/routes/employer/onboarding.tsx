import { useSession } from "@workspace/auth/react"
import { useTranslation } from "@workspace/i18n/react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
import { href, Navigate } from "react-router"

import { AccountError } from "@/components/account-error"
import { companyQuery, hasBusinessProof } from "@/features/company-profile"
import { OnboardingForm, Submitted } from "@/features/employer-onboarding"

export default function EmployerOnboarding() {
  const company = useQuery(companyQuery())
  const [submitted, setSubmitted] = useState(false)

  if (!company.data)
    // a retry is pending again, so the count keeps the error on screen until it loads
    return company.errorUpdateCount === 0 ? (
      <div aria-busy="true" className="min-h-96" />
    ) : (
      <AccountError
        onRetry={() => void company.refetch()}
        retrying={company.isFetching}
      />
    )
  // after a submit the refreshed profile has a proof, and the thank-you screen has to stay
  if (!submitted && hasBusinessProof(company.data))
    return <Navigate to={href("/employer/dashboard")} replace />

  return (
    <Onboarding
      submitted={submitted}
      onSubmitted={() => {
        setSubmitted(true)
      }}
    />
  )
}

function Onboarding({
  submitted,
  onSubmitted,
}: {
  submitted: boolean
  onSubmitted: () => void
}) {
  const { t } = useTranslation(["onboarding", "common"])
  const session = useSession()
  const queryClient = useQueryClient()
  const heading = useRef<HTMLHeadingElement>(null)
  const email =
    session.status === "signed-in" && typeof session.user.email === "string"
      ? session.user.email
      : ""

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <title>{`${t("title")} · ${t("common:appName")}`}</title>
      {submitted ? (
        <Submitted email={email} />
      ) : (
        <div className="flex flex-col gap-10">
          <header className="flex max-w-2xl flex-col gap-3">
            <p className="text-sm font-medium text-brand-text">
              {t("eyebrow")}
            </p>
            <h1
              tabIndex={-1}
              ref={heading}
              className="text-3xl font-semibold tracking-tight text-balance outline-none sm:text-4xl"
            >
              {t("title")}
            </h1>
            <p className="text-base text-pretty text-muted-foreground">
              {t("lead")}
            </p>
          </header>
          <OnboardingForm
            email={email}
            onSubmitted={() => {
              onSubmitted()
              // the dashboard gate reads this profile; a stale copy would send them back here
              void queryClient.invalidateQueries({
                queryKey: companyQuery().queryKey,
              })
            }}
          />
        </div>
      )}
    </>
  )
}
