import { zodResolver } from "@hookform/resolvers/zod"
import { HttpError } from "@workspace/api"
import { useTranslation } from "@workspace/i18n/react"
import { useMemo, useRef, useState, type ReactNode } from "react"
import { Controller, useForm } from "react-hook-form"

import { DraftSaved } from "@/components/draft-saved"
import { Wizard, type WizardStep } from "@/components/wizard"
import { useStepErrors } from "@/hooks/use-step-errors"
import { useUnloadWarning } from "@/hooks/use-unload-warning"
import { useLiveErrors } from "@/hooks/use-live-errors"

import { useDocumentChecks } from "../hooks/use-document-checks"
import {
  discardDraft,
  draftFiles,
  startingDraft,
  useDraftAutosave,
  useStoredFiles,
} from "../hooks/use-onboarding-draft"
import { profileForm } from "../lib/candidate-onboarding"
import type { ResumeState } from "../lib/resume-state"
import {
  makeSchema,
  MESSAGES,
  PAY_CHECKS,
  STEPS,
  type Messages,
  type StepId,
  type Values,
} from "../schemas/onboarding-form.schema"
import { useSubmitProfile } from "../mutations/use-onboarding-submit"
import { ProfilePreview } from "./preview/profile-preview"
import { PhotoStep } from "./steps/photo-step"
import { ResumeStep } from "./steps/resume-step"
import { ReviewStep } from "./steps/review-step"
import { DocumentsStep } from "./steps/documents-step"
import { WorkStep } from "./steps/work-step"
import { YouStep } from "./steps/you-step"

// the API's names for fields the form keeps differently
const ALIASES: Record<string, keyof Values> = {
  location: "address_city",
  address: "address_line",
  notice_period_prof_type: "notice_period_proof_type",
  notice_period_prof: "present_offer",
}
const RESUME_FIELDS = [
  "resume",
  "resume_id",
  "selected_role",
  "role",
  "role_other_reason",
]

const fieldOf = (name: string) => ALIASES[name] ?? name

export function CandidateOnboarding({
  name,
  onDone,
}: {
  name: string
  onDone: (role: string) => void
}) {
  const { t } = useTranslation(["candidateOnboarding", "common"])
  const [start] = useState(startingDraft)
  const resumeBox = useRef<HTMLDivElement>(null)
  const [resume, setResume] = useState<ResumeState>(start.resume)
  const [resumeError, setResumeError] = useState<string>()
  const [current, setCurrent] = useState<StepId>("you")
  const [progress, setProgress] = useState(0)
  const [failed, setFailed] = useState<string | null>(null)

  const { schema, isDone } = useMemo(
    () =>
      makeSchema(
        Object.fromEntries(
          MESSAGES.map((key) => [key, t(`errors.${key}`)])
        ) as Messages
      ),
    [t]
  )
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: start.values,
    mode: "onSubmit",
  })
  useLiveErrors(form, { recheck: PAY_CHECKS })
  const checks = useDocumentChecks(form.control)
  const saves = useDraftAutosave(form, resume)
  const restored = useStoredFiles(form, (file) => {
    setResume((prev) => (prev.review ? { ...prev, file } : prev))
  })

  const { goTo, showFirst, focusIn, stepOf } = useStepErrors({
    form,
    steps: STEPS,
    current,
  })

  const resumeProblem = (state = resume) =>
    !state.review
      ? t("errors.resume")
      : !state.role.trim()
        ? t("errors.role")
        : state.custom && !state.otherReason.trim()
          ? t("errors.reason")
          : undefined

  const submit = useSubmitProfile({
    onProgress: setProgress,
    onSubmitted: () => {
      discardDraft()
      onDone(resume.role)
    },
    onFailed: (error) => {
      setProgress(0)
      const fields = error instanceof HttpError ? error.fieldErrors : undefined
      const entries = Object.entries(fields ?? {})
      const forResume = entries.find(([field]) =>
        RESUME_FIELDS.includes(field)
      )?.[1]
      const known = entries
        .map(([field, message]) => [fieldOf(field), message] as const)
        .filter(([field]) => stepOf(field))
      for (const [field, message] of known)
        form.setError(field as keyof Values, { message })
      setResumeError(forResume)
      const moved = showFirst(known.map(([field]) => field))
      if (!moved && forResume) goTo("resume")
      const unknown = entries.some(
        ([field]) => !RESUME_FIELDS.includes(field) && !stepOf(fieldOf(field))
      )
      if ((!moved && !forResume) || unknown)
        setFailed(
          error instanceof HttpError && error.backendMessage
            ? error.backendMessage
            : t("submitFailed")
        )
    },
  })

  // the upload can't resume, so leaving mid-way needs a second thought
  useUnloadWarning(submit.isPending)

  // after the error renders, so the control it points at is the one focused
  const focusLater = (selector: string, root: ParentNode | null = document) => {
    requestAnimationFrame(() => {
      root?.querySelector<HTMLElement>(selector)?.focus()
    })
  }

  const fieldsStep = (
    id: keyof typeof STEPS,
    content: ReactNode
  ): WizardStep<StepId> => ({
    id,
    title: t(`steps.${id}`),
    validate: () => form.trigger([...STEPS[id]], { shouldFocus: true }),
    isComplete: () => isDone(id, form.getValues()),
    content: <div ref={focusIn(id)}>{content}</div>,
  })

  const pickPhoto = (file: File) => {
    form.setValue("profile_photo", file)
    void draftFiles.save("profile_photo", file)
  }

  const changeResume = (next: ResumeState) => {
    if (next.file !== resume.file) void draftFiles.save("resume", next.file)
    setResume(next)
    setResumeError((shown) => shown && resumeProblem(next))
  }

  const steps: WizardStep<StepId>[] = [
    fieldsStep("you", <YouStep form={form} />),
    fieldsStep(
      "photo",
      <Controller
        control={form.control}
        name="profile_photo"
        render={({ field }) => (
          <PhotoStep
            photo={field.value instanceof File ? field.value : null}
            error={form.formState.errors.profile_photo?.message}
            inputRef={field.ref}
            onChange={pickPhoto}
          />
        )}
      />
    ),
    fieldsStep("work", <WorkStep form={form} />),
    {
      ...fieldsStep("documents", <DocumentsStep form={form} checks={checks} />),
      validate: async () => {
        if (!(await form.trigger([...STEPS.documents], { shouldFocus: true })))
          return false
        if ((await checks.settle()).length === 0) return true
        focusLater("[data-replace], [data-retry]")
        return false
      },
      isComplete: () =>
        isDone("documents", form.getValues()) && checks.blocking.length === 0,
    },
    {
      id: "resume",
      title: t("steps.resume"),
      validate: () => {
        const problem = resumeProblem()
        setResumeError(problem)
        if (problem)
          focusLater(
            '[aria-invalid="true"], input[type="file"], [role="radio"][tabindex="0"]',
            resumeBox.current
          )
        return problem === undefined
      },
      isComplete: () => resumeProblem() === undefined,
      content: (
        <div ref={resumeBox}>
          <ResumeStep
            value={resume}
            error={resumeError}
            onChange={changeResume}
          />
        </div>
      ),
    },
    {
      id: "review",
      title: t("steps.review"),
      content: (
        <ReviewStep
          form={form}
          resume={resume}
          attention={checks.blocking.length}
          pending={submit.isPending}
          progress={progress}
          failed={failed}
          onEdit={goTo}
        />
      ),
    },
  ]

  const preview = { control: form.control, resume, name, step: current }

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-20">
      <div className="flex flex-col gap-4">
        {/* wait for stored files, or a refresh would bounce back to the photo step */}
        {restored ? (
          <Wizard
            steps={steps}
            hideHeadings
            pending={submit.isPending}
            onStepChange={setCurrent}
            onFinish={() =>
              form.handleSubmit(
                async (values) => {
                  setFailed(null)
                  if ((await checks.settle()).length > 0) {
                    goTo("documents")
                    return
                  }
                  const problem = resumeProblem()
                  if (problem) {
                    setResumeError(problem)
                    goTo("resume")
                    return
                  }
                  const { review } = resume
                  if (!review) return
                  submit.mutate(() =>
                    profileForm(values, {
                      file: resume.file,
                      resumeId: resume.resumeId,
                      role: resume.role,
                      otherReason: resume.custom ? resume.otherReason : "",
                      review,
                    })
                  )
                },
                (invalid) => {
                  showFirst(Object.keys(invalid))
                }
              )()
            }
          />
        ) : (
          <div className="min-h-96" />
        )}
        <DraftSaved saves={saves} />
      </div>
      <div className="sticky top-24 -mt-20 hidden lg:block">
        <ProfilePreview {...preview} />
      </div>
    </div>
  )
}
