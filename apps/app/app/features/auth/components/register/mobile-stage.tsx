import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@workspace/ui/components/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@workspace/ui/components/input-group"
import { Spinner } from "@workspace/ui/components/spinner"
import { Check } from "lucide-react"
import { useEffect, useId } from "react"
import { useWatch } from "react-hook-form"
import { z } from "zod"

import { checkOnBlur } from "@/lib/forms"

import { useAuthForm } from "../../hooks/use-auth-form"
import { MOBILE, toLocalMobile } from "../../lib/phone"
import { sendMobileCode, verifyMobileCode } from "../../services/auth.service"
import { CodeStep } from "../shared/code-step"
import type { AuthErrorKey } from "../../lib/errors"
import { FormAlert } from "../shared/form-alert"
import { maskPhone } from "../../lib/mask"
import { useSendCode } from "../../mutations/use-send-code"

const COUNTRY_CODE = "+91"

/** Number and code on one screen; the code step appears once a code is sent. */
export function MobileStage({
  phone,
  mobileKey,
  sentAt,
  verified,
  onSent,
  onChangeNumber,
  onVerified,
  onLost,
}: {
  phone: string
  mobileKey: string
  sentAt?: number
  verified: boolean
  onSent: (values: {
    phone: string
    mobileKey: string
    mobileSentAt: number
  }) => void
  onChangeNumber: () => void
  onVerified: () => void
  onLost: (key: AuthErrorKey) => void
}) {
  const id = useId()
  const sent = Boolean(mobileKey)
  const { form, t } = useAuthForm(
    (t) =>
      z.object({
        phone: z.string().regex(MOBILE, t("validation.mobileInvalid")),
      }),
    { phone }
  )
  const error = form.formState.errors.phone?.message
  const phoneField = checkOnBlur(form, "phone")
  const valid = MOBILE.test(useWatch({ control: form.control, name: "phone" }))

  useEffect(() => {
    if (!sent) form.setFocus("phone")
  }, [sent, form])

  const sendCode = useSendCode({
    form,
    field: "phone",
    send: async (values) => ({
      phone: values.phone,
      mobileKey: await sendMobileCode(values.phone),
      mobileSentAt: Date.now(),
    }),
    onSent,
  })

  return (
    <div className="flex flex-col gap-6">
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          void form.handleSubmit((values) => {
            sendCode.send(values)
          })(event)
        }}
      >
        {sendCode.formError && <FormAlert message={sendCode.formError} />}
        <Field data-invalid={Boolean(error)}>
          <FieldLabel htmlFor={id}>{t("fields.mobile")}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>{COUNTRY_CODE}</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id={id}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              readOnly={sent}
              aria-invalid={Boolean(error)}
              aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
              {...phoneField}
              onChange={(event) => {
                event.target.value = toLocalMobile(event.target.value)
                void phoneField.onChange(event)
                if (/^[0-5]/.test(event.target.value))
                  void form.trigger("phone")
              }}
            />
            {valid && !error && (
              <InputGroupAddon align="inline-end">
                <Check
                  aria-hidden="true"
                  strokeWidth={2.5}
                  className="pop text-success"
                />
              </InputGroupAddon>
            )}
          </InputGroup>
          <FieldDescription id={`${id}-hint`}>
            {t("register.mobileHint")}
          </FieldDescription>
          <FieldError id={`${id}-error`}>{error}</FieldError>
        </Field>
        {!sent && (
          <Button type="submit" size="lg" disabled={sendCode.sending}>
            {sendCode.sending && <Spinner />}
            {sendCode.sending ? t("register.sending") : t("register.sendCode")}
          </Button>
        )}
      </form>

      {sent && (
        <CodeStep
          destination={maskPhone(phone)}
          sentAt={sentAt}
          onChangeDestination={onChangeNumber}
          verify={(code) => verifyMobileCode({ phone, key: mobileKey, code })}
          resend={async () => {
            onSent({
              phone,
              mobileKey: await sendMobileCode(phone),
              mobileSentAt: Date.now(),
            })
          }}
          alreadyVerified={verified}
          onVerified={onVerified}
          onLost={onLost}
        />
      )}
    </div>
  )
}
