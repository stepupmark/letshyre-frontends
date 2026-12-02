import { useTranslation } from "@workspace/i18n/react"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { CircleAlert } from "lucide-react"
import { useEffect, useEffectEvent, useState } from "react"
import { Link } from "react-router"

import { resetPassword, verifyEmailCode } from "../../services/auth.service"
import { CodeStep } from "../shared/code-step"
import type { AuthErrorKey } from "../../lib/errors"
import {
  FORGOT_FLOW,
  FORGOT_STEPS,
  forgotReachable,
  forgotRevisit,
} from "../../lib/forgot"
import { type ForgotAnswers, type ForgotStep } from "../../types"
import { maskEmail } from "../../lib/mask"
import { StepFrame } from "../shared/step-frame"
import { useFlow } from "../../hooks/use-flow"
import { EmailForm } from "./email-form"
import { NO_ACCOUNT, sendResetCode } from "./reset-code"
import { NewPasswordForm } from "./new-password-form"

export function ForgotFlow({
  signIn,
  onDone,
}: {
  /** the sign-in page they came from */
  signIn: string
  onDone: (email: string) => void
}) {
  const { t } = useTranslation("auth")
  const flow = useFlow<ForgotStep, ForgotAnswers>(
    FORGOT_FLOW,
    FORGOT_STEPS,
    forgotReachable
  )
  const { step, data } = flow
  const [restartReason, setRestartReason] = useState<AuthErrorKey | null>(null)
  const email = data.email ?? ""

  const clearOnRevisit = useEffectEvent(() => {
    const patch = forgotRevisit(step, data)
    if (patch) flow.update(patch)
  })
  useEffect(() => {
    clearOnRevisit()
  }, [step])

  const restart = (key: AuthErrorKey) => {
    flow.update({ key: "", verified: false })
    setRestartReason(key)
    flow.go("email", { replace: true })
  }

  const frame = {
    stepKey: step,
    direction: flow.direction,
    stages: [t("fields.email"), t("forgot.codeStage"), t("fields.newPassword")],
    current: flow.index,
    onBack: flow.index > 0 ? flow.back : undefined,
  }

  switch (step) {
    case "email":
      return (
        <StepFrame
          {...frame}
          title={t("forgot.title")}
          description={t("forgot.lead")}
        >
          {restartReason && (
            <Alert>
              <CircleAlert />
              <AlertDescription>{t(restartReason)}</AlertDescription>
            </Alert>
          )}
          <EmailForm
            defaultEmail={email}
            onSent={(values) => {
              setRestartReason(null)
              flow.update({ ...values, verified: false })
              flow.go("code")
            }}
          />
          <Link
            to={signIn}
            className="w-fit text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {t("forgot.backToSignIn")}
          </Link>
        </StepFrame>
      )

    case "code":
      return (
        <StepFrame {...frame} title={t("forgot.codeTitle")}>
          <CodeStep
            destination={maskEmail(email)}
            email={email}
            sentAt={data.sentAt}
            hint={t("code.spamHint")}
            onChangeDestination={() => {
              flow.go("email")
            }}
            verify={(code) =>
              data.key === NO_ACCOUNT
                ? Promise.reject(new Error(NO_ACCOUNT))
                : verifyEmailCode({
                    email,
                    key: data.key ?? "",
                    code,
                    purpose: "Forgot Password",
                  })
            }
            resend={async () => {
              flow.update({
                key: await sendResetCode(email),
                sentAt: Date.now(),
              })
            }}
            onVerified={() => {
              flow.update({ verified: true })
              flow.go("password")
            }}
            onLost={restart}
          />
        </StepFrame>
      )

    case "password":
      return (
        <StepFrame
          {...frame}
          title={t("forgot.passwordTitle")}
          description={t("forgot.passwordLead")}
        >
          <NewPasswordForm
            onSave={async (password) => {
              await resetPassword({ email, key: data.key ?? "", password })
            }}
            onSaved={() => {
              flow.forget()
              onDone(email)
            }}
            onLost={restart}
          />
        </StepFrame>
      )
  }
}
