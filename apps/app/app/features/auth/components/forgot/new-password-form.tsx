import { Button } from "@workspace/ui/components/button"
import { FieldGroup } from "@workspace/ui/components/field"
import { Spinner } from "@workspace/ui/components/spinner"
import { z } from "zod"

import { useAuthForm } from "../../hooks/use-auth-form"
import type { AuthErrorKey } from "../../lib/errors"
import { usePasswordSubmit } from "../../mutations/use-password-submit"
import { newPasswordShape, passwordsMatch } from "../../schemas/password.schema"
import { FormAlert } from "../shared/form-alert"
import { NewPasswordFields } from "../shared/new-password-fields"

export function NewPasswordForm({
  onSave,
  onSaved,
  onLost,
}: {
  onSave: (password: string) => Promise<void>
  onSaved: () => void
  onLost: (key: AuthErrorKey) => void
}) {
  const { form, t } = useAuthForm(
    (t) => z.object(newPasswordShape(t)).refine(...passwordsMatch(t)),
    { password: "", confirm: "" },
    { recheck: { password: ["confirm"] } }
  )

  const save = usePasswordSubmit({
    submit: onSave,
    onDone: onSaved,
    onLost,
    fallback: "errors.resetFailed",
  })

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        void form.handleSubmit((values) => {
          save.mutate(values.password)
        })(event)
      }}
    >
      {save.errorKey && <FormAlert message={t(save.errorKey)} />}
      <FieldGroup>
        <NewPasswordFields form={form} label={t("fields.newPassword")} />
      </FieldGroup>
      <Button type="submit" size="lg" disabled={save.isPending}>
        {save.isPending && <Spinner />}
        {save.isPending ? t("forgot.saving") : t("forgot.save")}
      </Button>
    </form>
  )
}
