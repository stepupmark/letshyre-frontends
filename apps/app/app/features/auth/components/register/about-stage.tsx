import { Trans } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { FieldGroup } from "@workspace/ui/components/field"
import { Spinner } from "@workspace/ui/components/spinner"
import { useEffect, useEffectEvent } from "react"
import { useWatch } from "react-hook-form"
import { Link } from "react-router"
import { z } from "zod"

import { TextField } from "@/components/text-field"
import { checkOnBlur } from "@/lib/forms"

import { useAuthForm } from "../../hooks/use-auth-form"
import { suggestEmail } from "../../lib/email-typo"
import { sendEmailCode } from "../../services/auth.service"
import type { Role } from "../../types"
import { FormAlert } from "../shared/form-alert"
import { useSendCode } from "../../mutations/use-send-code"

export function AboutStage({
  role,
  signIn,
  defaults,
  verifiedEmail,
  onDraft,
  onSent,
  onKept,
}: {
  role: Role
  signIn: string
  defaults: { name: string; email: string }
  /** already verified: continuing with it unchanged skips a new code */
  verifiedEmail?: string
  onDraft: (draft: { name: string; draftEmail: string }) => void
  onSent: (values: {
    name: string
    email: string
    emailKey: string
    emailSentAt: number
  }) => void
  onKept: (name: string) => void
}) {
  const employer = role === "Employer"
  const { form, t } = useAuthForm(
    (t) =>
      z.object({
        name: z.string().trim().min(2, t("validation.nameRequired")),
        email: z.email(t("validation.emailInvalid")),
      }),
    defaults
  )
  const { errors } = form.formState

  const draft = useEffectEvent(onDraft)
  useEffect(
    () =>
      form.subscribe({
        formState: { values: true },
        callback: ({ values }) => {
          draft({ name: values.name, draftEmail: values.email })
        },
      }),
    [form]
  )

  const { send, sending, formError } = useSendCode({
    form,
    field: "email",
    send: async (values) => ({
      name: values.name.trim(),
      email: values.email,
      emailKey: await sendEmailCode({
        email: values.email,
        purpose: "Registration",
        role,
      }),
      emailSentAt: Date.now(),
    }),
    onSent,
  })
  const emailTaken = errors.email?.message === t("errors.emailExists")
  const email = useWatch({ control: form.control, name: "email" })
  const suggestion =
    form.formState.touchedFields.email && !errors.email
      ? suggestEmail(email)
      : null

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        void form.handleSubmit((values) => {
          if (values.email === verifiedEmail) onKept(values.name.trim())
          else send(values)
        })(event)
      }}
    >
      {formError && <FormAlert message={formError} />}
      <FieldGroup>
        <TextField
          label={t("fields.name")}
          autoComplete="name"
          autoFocus
          error={errors.name?.message}
          {...checkOnBlur(form, "name")}
        />
        <TextField
          label={t(employer ? "fields.workEmail" : "fields.email")}
          type="email"
          autoComplete="email"
          inputMode="email"
          error={errors.email?.message}
          hint={
            emailTaken ? (
              <Link to={signIn} className="underline underline-offset-4">
                {t("register.signInInstead")}
              </Link>
            ) : suggestion ? (
              <Trans
                t={t}
                i18nKey="register.emailSuggest"
                values={{ email: suggestion }}
                components={{
                  fix: (
                    <button
                      type="button"
                      className="font-medium text-foreground underline underline-offset-4"
                      onClick={() => {
                        form.setValue("email", suggestion, {
                          shouldValidate: true,
                        })
                      }}
                    />
                  ),
                }}
              />
            ) : (
              t("register.emailHint")
            )
          }
          {...checkOnBlur(form, "email")}
        />
      </FieldGroup>
      <Button type="submit" size="lg" disabled={sending}>
        {sending && <Spinner />}
        {sending ? t("register.sending") : t("register.continue")}
      </Button>
    </form>
  )
}
