import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { z } from "zod"

import { TextField } from "@/components/text-field"
import { checkOnBlur } from "@/lib/forms"

import { useAuthForm } from "../../hooks/use-auth-form"
import { useSendCode } from "../../mutations/use-send-code"
import { FormAlert } from "../shared/form-alert"
import { sendResetCode } from "./reset-code"

export function EmailForm({
  defaultEmail,
  onSent,
}: {
  defaultEmail: string
  onSent: (values: { email: string; key: string; sentAt: number }) => void
}) {
  const { form, t } = useAuthForm(
    (t) => z.object({ email: z.email(t("validation.emailInvalid")) }),
    { email: defaultEmail }
  )
  const { send, sending, formError } = useSendCode({
    form,
    field: "email",
    send: async ({ email }) => ({
      email,
      key: await sendResetCode(email),
      sentAt: Date.now(),
    }),
    onSent,
  })

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        void form.handleSubmit((values) => {
          send(values)
        })(event)
      }}
    >
      {formError && <FormAlert message={formError} />}
      <TextField
        label={t("fields.email")}
        type="email"
        autoComplete="email"
        inputMode="email"
        autoFocus
        error={form.formState.errors.email?.message}
        {...checkOnBlur(form, "email")}
      />
      <Button type="submit" size="lg" disabled={sending}>
        {sending && <Spinner />}
        {sending ? t("register.sending") : t("forgot.sendCode")}
      </Button>
    </form>
  )
}
