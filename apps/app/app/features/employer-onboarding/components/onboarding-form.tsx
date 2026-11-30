import { zodResolver } from "@hookform/resolvers/zod"
import { HttpError } from "@workspace/api"
import { useTranslation } from "@workspace/i18n/react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { useSearchParams } from "react-router"

import { DraftSaved } from "@/components/draft-saved"
import { Wizard, type WizardStep } from "@/components/wizard"
import { useUnloadWarning } from "@/hooks/use-unload-warning"

import {
  discardDraft,
  startingDraft,
  useDraftAutosave,
  useStoredFiles,
} from "../hooks/use-onboarding-draft"
import {
  makeSchema,
  MESSAGES,
  STEPS,
  type Messages,
  type StepId,
  type Values,
} from "../schemas/onboarding-form.schema"
import { useSubmitKyc } from "../mutations/use-submit-kyc"
import { OnboardingPreview } from "./preview/onboarding-preview"
import { CompanyStep } from "./steps/company-step"
import { KycStep } from "./steps/kyc-step"
import { OverviewStep } from "./steps/overview-step"

// the API reports the address under the single field it stores
const fieldOf = (name: string) =>
  name === "company_address" ? "address_line" : name

const stepOf = (name: string) =>
  (Object.keys(STEPS) as StepId[]).find((id) =>
    (STEPS[id] as readonly string[]).includes(fieldOf(name))
  )

const ORDER: readonly string[] = [...STEPS.company, ...STEPS.kyc]

const firstOf = (names: string[]) =>
  names
    .map(fieldOf)
    .filter((name) => ORDER.includes(name))
    .sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))[0] as
    keyof Values | undefined

export function OnboardingForm({
  email,
  onSubmitted,
}: {
  email: string
  onSubmitted: () => void
}) {
  const { t } = useTranslation("onboarding")
  const [, setParams] = useSearchParams()
  const [progress, setProgress] = useState(0)
  const [current, setCurrent] = useState<StepId>("company")

  const { schema, isComplete } = useMemo(
    () =>
      makeSchema(
        Object.fromEntries(
          MESSAGES.map((key) => [key, t(`validation.${key}`)])
        ) as Messages
      ),
    [t]
  )
  const [start] = useState(() => startingDraft(email))
  const [failed, setFailed] = useState<string | null>(null)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: start,
    mode: "onSubmit",
  })
  const saves = useDraftAutosave(form)
  const restored = useStoredFiles(form)
  const [pendingFocus, setPendingFocus] = useState<keyof Values | null>(null)

  const goTo = (step: StepId) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set("step", step)
        return next
      },
      { preventScrollReset: true }
    )
  }

  // a step mounts after the previous one animates out, so the field is focused from its step
  const focusIn = (step: StepId) => (element: HTMLDivElement | null) => {
    if (!element || !pendingFocus || stepOf(pendingFocus) !== step) return
    setPendingFocus(null)
    form.setFocus(pendingFocus)
  }

  const showFirstError = (names: string[]) => {
    const name = firstOf(names)
    const step = name && stepOf(name)
    if (!name || !step) return false
    if (step === current) {
      form.setFocus(name)
    } else {
      setPendingFocus(name)
      goTo(step)
    }
    return true
  }

  const submit = useSubmitKyc({
    onProgress: setProgress,
    onSubmitted: () => {
      discardDraft()
      onSubmitted()
    },
    onFailed: (error) => {
      setProgress(0)
      const fields = error instanceof HttpError ? error.fieldErrors : undefined
      const entries = Object.entries(fields ?? {})
      const known = entries.filter(([name]) => stepOf(name))
      for (const [name, message] of known)
        form.setError(fieldOf(name) as keyof Values, { message })
      const moved = showFirstError(known.map(([name]) => name))
      if (!moved || known.length < entries.length)
        setFailed(
          error instanceof HttpError && error.backendMessage
            ? error.backendMessage
            : t("submitFailed")
        )
    },
  })

  const validate = (step: StepId) => () =>
    form.trigger([...STEPS[step]], { shouldFocus: true })

  const complete = (step: StepId) => () => isComplete(step, form.getValues())

  // the upload can't resume, so leaving mid-way needs a second thought
  useUnloadWarning(submit.isPending)

  const steps: WizardStep<StepId>[] = [
    {
      id: "company",
      title: t("steps.company"),
      validate: validate("company"),
      isComplete: complete("company"),
      content: (
        <div ref={focusIn("company")}>
          <CompanyStep form={form} />
        </div>
      ),
    },
    {
      id: "kyc",
      title: t("steps.kyc"),
      validate: validate("kyc"),
      isComplete: complete("kyc"),
      content: (
        <div ref={focusIn("kyc")}>
          <KycStep form={form} />
        </div>
      ),
    },
    {
      id: "overview",
      title: t("steps.overview"),
      content: (
        <OverviewStep
          form={form}
          pending={submit.isPending}
          progress={progress}
          failed={failed}
          onEdit={goTo}
        />
      ),
    },
  ]

  // files come back from IndexedDB a moment after load; until then every step with one looks unfinished
  if (!restored) return null

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-20">
      <div className="flex flex-col gap-4">
        <Wizard
          steps={steps}
          hideHeadings
          finishLabel={t("overview.submit")}
          pending={submit.isPending}
          onStepChange={setCurrent}
          onFinish={() =>
            form.handleSubmit(
              (values) => {
                setFailed(null)
                submit.mutate(values)
              },
              (invalid) => {
                showFirstError(Object.keys(invalid))
              }
            )()
          }
        />
        <DraftSaved saves={saves} />
      </div>
      <div className="sticky top-24 hidden lg:block">
        <OnboardingPreview form={form} step={current} />
      </div>
    </div>
  )
}
