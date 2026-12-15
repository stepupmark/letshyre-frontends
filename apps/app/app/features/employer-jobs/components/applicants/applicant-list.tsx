import { safeUrl } from "@workspace/api"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"

import { StatusBadge } from "@/components/status-badge"
import { initialsOf } from "@/lib/format"
import { relativeTime } from "@/lib/relative-time"

import { statusOf } from "../../lib/applicants"
import type { Applicant } from "../../schemas/employer-jobs.schema"

export function ApplicantList({
  applicants,
  stale,
  labelledBy,
}: {
  applicants: Applicant[]
  stale: boolean
  labelledBy: string
}) {
  return (
    <ul
      aria-labelledby={labelledBy}
      aria-busy={stale}
      className={cn(
        "flex flex-col divide-y rounded-xl border transition-opacity duration-200",
        stale && "opacity-70"
      )}
    >
      {applicants.map((applicant) => (
        <li key={applicant.id}>
          <ApplicantRow applicant={applicant} />
        </li>
      ))}
    </ul>
  )
}

function ApplicantRow({ applicant }: { applicant: Applicant }) {
  const { t } = useTranslation("jobs")
  const locale = useLocale()
  const name =
    applicant.name && applicant.name.trim() !== ""
      ? applicant.name.trim()
      : t("applicants.unnamed")
  const photo = safeUrl(applicant.profile_photo)
  const status = statusOf(applicant.status)

  return (
    <div className="flex items-center gap-4 px-4 py-3">
      <Avatar className="size-11">
        {photo && <AvatarImage src={photo} alt="" />}
        <AvatarFallback className="bg-brand-muted text-sm font-semibold text-brand-text">
          {initialsOf(name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate font-medium">{name}</p>
        {applicant.created_at && (
          <p className="text-sm text-muted-foreground">
            <time dateTime={applicant.created_at}>
              {t("applicants.appliedOn", {
                when: relativeTime(applicant.created_at, locale),
              })}
            </time>
          </p>
        )}
      </div>
      <StatusBadge tone={status.tone}>
        {status.key ? t(`applicants.status.${status.key}`) : status.text}
      </StatusBadge>
    </div>
  )
}

export function ApplicantsSkeleton() {
  return (
    <ul className="flex flex-col divide-y rounded-xl border">
      {[0, 1, 2].map((i) => (
        <li key={i} className="flex items-center gap-4 px-4 py-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
        </li>
      ))}
    </ul>
  )
}
