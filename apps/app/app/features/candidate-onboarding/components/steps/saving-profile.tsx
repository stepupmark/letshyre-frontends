import { useTranslation } from "@workspace/i18n/react"
import { cn } from "@workspace/ui/lib/utils"
import {
  AudioLines,
  Camera,
  Check,
  FileText,
  ScrollText,
  type LucideIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import { FileImage } from "@/components/file-image"
import { RollingText } from "@/components/motion/rolling-text"
import { formatPercent } from "@/lib/format"

import type { ResumeState } from "../../lib/resume-state"
import { sendingStates, type SendingState } from "../../lib/sending"
import {
  shownDocuments,
  type Values,
} from "../../schemas/onboarding-form.schema"

const SLOW_AFTER = 15_000
const RING = 2 * Math.PI * 46

/** The candidate's files travelling into their profile while it's uploaded and saved. */
export function SavingProfile({
  values,
  resume,
  progress,
}: {
  values: Values
  resume: ResumeState
  progress: number
}) {
  const { t, i18n } = useTranslation("candidateOnboarding")
  const building = progress >= 1
  const slow = useSlow(building)

  const letters = shownDocuments(values.notice_period_proof_type)
    .map((name) => values[name])
    .filter((file) => file instanceof File)
  // in the order the request carries them
  const parcels: {
    key: "photo" | "documents" | "resume"
    icon: LucideIcon
    files: File[]
  }[] = [
    { key: "photo", icon: Camera, files: [values.profile_photo] },
    { key: "documents", icon: FileText, files: letters },
    {
      key: "resume",
      icon: ScrollText,
      files: resume.file ? [resume.file] : [],
    },
  ]
  const sent = parcels.filter(({ files }) => files.length > 0)
  const states = sendingStates(
    sent.map(({ files }) => files.reduce((sum, file) => sum + file.size, 0)),
    progress
  )
  const line = !building
    ? t("saving.sending")
    : slow
      ? t("checks.stages.slow")
      : t("saving.building")

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border bg-card">
      <div className="flex flex-col items-center gap-5 bg-brand-muted/50 bg-[radial-gradient(circle,color-mix(in_oklab,var(--brand)_18%,transparent)_1px,transparent_1px)] bg-size-[14px_14px] px-4 pt-6 pb-7">
        <div aria-hidden="true" className="flex w-full max-w-80 flex-col">
          <ul className="flex">
            {sent.map(({ key, icon }, i) => (
              <Parcel
                key={key}
                icon={icon}
                label={t(`steps.${key}`)}
                state={states[i] ?? "waiting"}
              />
            ))}
          </ul>
          <svg viewBox="0 0 320 52" className="w-full rtl:-scale-x-100">
            {sent.map(({ key }, i) => (
              <Trail
                key={key}
                from={(320 / sent.length) * (i + 0.5)}
                state={states[i] ?? "waiting"}
              />
            ))}
          </svg>
          <Portrait
            photo={values.profile_photo}
            progress={progress}
            label={formatPercent(progress, i18n.language)}
          />
        </div>

        <div className="flex flex-col items-center gap-1 text-center">
          <p role="status" className="text-lg font-semibold tracking-tight">
            <RollingText text={line} />
          </p>
          <p className="text-sm text-pretty text-muted-foreground">
            {t("saving.stay")}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 border-t p-4">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-muted text-brand-text"
        >
          <AudioLines className="size-4" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          <p className="font-medium">{t("done.nextHeading")}</p>
          <p className="text-pretty text-muted-foreground">
            {t("done.timeline.interview.body", { role: resume.role })}
          </p>
        </div>
      </div>
    </div>
  )
}

function Parcel({
  icon: Icon,
  label,
  state,
}: {
  icon: LucideIcon
  label: string
  state: SendingState
}) {
  return (
    <li className="flex min-w-0 flex-1 flex-col-reverse items-center justify-start gap-2 px-1">
      <span
        className={cn(
          "relative grid size-12 place-items-center rounded-xl border bg-card transition-opacity duration-300 motion-reduce:transition-none",
          state === "waiting" ? "text-muted-foreground" : "text-brand-text",
          state === "sending" && "border-brand"
        )}
      >
        <Icon className="size-5" />
        {state === "sent" && (
          <span className="pop absolute -inset-e-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-success text-background ring-2 ring-background">
            <Check className="size-3" strokeWidth={3} />
          </span>
        )}
      </span>
      <span className="text-center text-xs font-medium text-balance">
        {label}
      </span>
    </li>
  )
}

function Trail({ from, state }: { from: number; state: SendingState }) {
  return (
    <path
      d={`M${from} 4 C${from} 34 160 18 160 52`}
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      strokeDasharray={state === "sent" ? undefined : "4 6"}
      className={cn(
        state === "waiting" ? "stroke-brand/25" : "stroke-brand",
        state === "sending" && "flow"
      )}
    />
  )
}

function Portrait({
  photo,
  progress,
  label,
}: {
  photo: File
  progress: number
  label: string
}) {
  const building = progress >= 1
  return (
    <div className="relative mx-auto size-28">
      <svg
        viewBox="0 0 100 100"
        className={cn(
          "absolute inset-0 size-full -rotate-90",
          building && "animate-spin motion-reduce:animate-none"
        )}
      >
        <circle
          cx={50}
          cy={50}
          r={46}
          strokeWidth={4}
          className="fill-card stroke-brand/15"
        />
        <circle
          cx={50}
          cy={50}
          r={46}
          fill="none"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={RING * (building ? 0.7 : 1 - progress)}
          className="stroke-brand transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none"
        />
      </svg>
      <FileImage
        file={photo}
        className="absolute inset-2.5 size-[calc(100%-1.25rem)] rounded-full object-cover"
      />
      {!building && (
        <span className="absolute inset-x-0 -bottom-2 mx-auto w-fit rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground tabular-nums">
          {label}
        </span>
      )}
    </div>
  )
}

function useSlow(active: boolean) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => {
      setSlow(true)
    }, SLOW_AFTER)
    return () => {
      clearTimeout(timer)
    }
  }, [active])
  return slow
}
