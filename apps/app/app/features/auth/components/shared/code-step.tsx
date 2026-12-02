import { Trans, useTranslation } from "@workspace/i18n/react"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { ArrowUpRight, Check, ShieldAlert } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { useEffect, useEffectEvent, useId, useReducer } from "react"

import { Shake } from "@/components/motion/shake"

import { useSecondsLeft } from "../../hooks/use-seconds-left"
import { attempts, initialAttempts, isLocked } from "../../lib/code-attempts"
import { authErrorKey, type AuthErrorKey } from "../../lib/errors"
import { inboxFor } from "../../lib/identity"
import { useResendCode, useVerifyCode } from "../../mutations/use-code-check"
import { CodeInput } from "./code-input"
import { ResendTimer } from "./resend-timer"

const LENGTH = 6
const RESEND_AFTER = 30

/**
 * A code sent by email or SMS. The last digit submits; a rejected code isn't
 * retried until it changes, and a correct one shows as verified before moving on.
 */
export function CodeStep({
  destination,
  email,
  sentAt = 0,
  hint,
  onChangeDestination,
  verify,
  resend,
  alreadyVerified = false,
  onVerified,
  onLost,
}: {
  destination: string
  /** for the open-your-inbox shortcut */
  email?: string
  sentAt?: number
  hint?: string
  onChangeDestination: () => void
  verify: (code: string) => Promise<unknown>
  resend: () => Promise<unknown>
  /** coming back to a step that's done: no code to type, just continue */
  alreadyVerified?: boolean
  onVerified: () => void
  /** the code's session is gone; the flow should start again */
  onLost: (key: AuthErrorKey) => void
}) {
  const { t } = useTranslation("auth")
  const id = useId()
  const reduce = useReducedMotion()
  const [state, dispatch] = useReducer(attempts, initialAttempts)
  const { code, tried, error, resent } = state
  const wait = useSecondsLeft(sentAt + RESEND_AFTER * 1000, RESEND_AFTER)
  const locked = isLocked(state)
  const inbox = email ? inboxFor(email) : null

  const check = useVerifyCode(verify)
  const verified = check.isSuccess

  const proceed = useEffectEvent(onVerified)
  useEffect(() => {
    if (!verified) return
    // long enough to see it turn green
    const timer = setTimeout(proceed, reduce ? 0 : 700)
    return () => {
      clearTimeout(timer)
    }
  }, [verified, reduce])

  const again = useResendCode({
    resend,
    onSent: () => {
      dispatch({ type: "resent" })
    },
    onFailed: (key) => {
      dispatch({ type: "resendFailed", error: key })
    },
  })

  const submit = (value: string) => {
    if (locked || check.isPending || verified) return
    if (value.length !== LENGTH) {
      dispatch({ type: "incomplete" })
      return
    }
    dispatch({ type: "submitted", code: value })
    check.mutate(value, {
      onError: (err) => {
        const key = authErrorKey(err, "errors.otpIncorrect")
        if (key === "errors.otpSessionInvalid") {
          onLost(key)
          return
        }
        dispatch({ type: "rejected", error: key })
      },
    })
  }

  if (alreadyVerified)
    return (
      <div className="flex flex-col gap-6">
        <SentTo destination={destination} onChange={onChangeDestination} />
        <p className="flex items-center gap-2 text-sm font-medium text-success">
          <Check aria-hidden="true" strokeWidth={2.5} className="size-4" />
          {t("code.verified")}
        </p>
        <Button type="button" size="lg" onClick={onVerified}>
          {t("register.continue")}
        </Button>
      </div>
    )

  const message = !locked && error ? t(error) : undefined
  const describedBy = locked
    ? `${id}-locked`
    : message
      ? `${id}-error`
      : `${id}-hint`

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        submit(code)
      }}
    >
      <SentTo destination={destination} onChange={onChangeDestination} />

      {locked && (
        <Alert id={`${id}-locked`} variant="destructive" role="alert">
          <ShieldAlert />
          <AlertDescription>{t("code.locked")}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2.5">
        <label htmlFor={id} className="text-sm font-medium">
          {t("code.label")}
        </label>
        <Shake error={message}>
          <CodeInput
            id={id}
            length={LENGTH}
            value={code}
            state={verified ? "verified" : message ? "invalid" : "idle"}
            disabled={locked || verified}
            describedBy={describedBy}
            onChange={(value) => {
              dispatch({ type: "typed", code: value })
            }}
            onComplete={(value) => {
              if (value !== tried) submit(value)
            }}
          />
        </Shake>
        {message ? (
          <p id={`${id}-error`} role="alert" className="text-sm text-danger">
            {message}
          </p>
        ) : (
          <p
            id={`${id}-hint`}
            aria-live="polite"
            className="text-sm text-muted-foreground"
          >
            {resent ? t("code.resent") : hint}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={locked || check.isPending || verified}
        className={verified ? "disabled:opacity-100" : undefined}
      >
        {check.isPending && <Spinner />}
        {verified && <Check className="pop" strokeWidth={3} />}
        <span role={verified ? "status" : undefined}>
          {verified
            ? t("code.verified")
            : check.isPending
              ? t("code.verifying")
              : t("code.verify")}
        </span>
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
        {wait > 0 ? (
          <ResendTimer seconds={wait} total={RESEND_AFTER} />
        ) : (
          <Button
            type="button"
            variant="link"
            className="h-auto p-0"
            disabled={again.isPending}
            onClick={() => {
              again.mutate()
            }}
          >
            {again.isPending ? t("code.resending") : t("code.resend")}
          </Button>
        )}
        {inbox && (
          <a
            href={inbox.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
          >
            {t("code.openInbox", { provider: inbox.provider })}
            <ArrowUpRight
              className="size-3.5 rtl:-scale-x-100"
              aria-hidden="true"
            />
          </a>
        )}
      </div>
    </form>
  )
}

function SentTo({
  destination,
  onChange,
}: {
  destination: string
  onChange: () => void
}) {
  const { t } = useTranslation("auth")
  return (
    <p className="-mt-2 text-muted-foreground">
      <Trans
        t={t}
        i18nKey="code.sentTo"
        values={{ destination }}
        components={{
          strong: <strong className="font-medium break-all text-foreground" />,
        }}
      />{" "}
      <Button
        type="button"
        variant="link"
        className="h-auto p-0 align-baseline text-base"
        onClick={onChange}
      >
        {t("code.change")}
      </Button>
    </p>
  )
}
