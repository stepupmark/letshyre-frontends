import { localePath } from "@workspace/i18n"
import { Trans, useLocale, useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Spinner } from "@workspace/ui/components/spinner"
import type { ComponentProps, SubmitEventHandler } from "react"
import { Link } from "react-router"

import { PAGES } from "@/lib/pages"

export function NewsletterFields({
  id,
  input,
  error,
  pending = false,
  onSubmit,
}: {
  id: string
  input?: ComponentProps<"input">
  error?: string
  pending?: boolean
  onSubmit?: SubmitEventHandler<HTMLFormElement>
}) {
  const { t } = useTranslation("common")
  const lang = useLocale()

  return (
    <form
      noValidate
      className="w-full md:max-w-md md:justify-self-end"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-desc`}
      onSubmit={onSubmit}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-email`} className="sr-only">
          {t("newsletter.emailLabel")}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={`${id}-email`}
            type="email"
            disabled={!onSubmit}
            readOnly={pending}
            autoComplete="email"
            inputMode="email"
            placeholder={t("newsletter.emailPlaceholder")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="h-11 min-w-0 bg-background sm:flex-1"
            {...input}
          />
          <Button
            type="submit"
            size="lg"
            className="site-action h-auto max-w-full py-2 whitespace-normal"
            disabled={!onSubmit || pending}
          >
            {pending && <Spinner aria-hidden />}
            {pending ? t("newsletter.subscribing") : t("newsletter.subscribe")}
          </Button>
        </div>
        {error && (
          <p
            role="alert"
            className="text-sm text-destructive"
            id={`${id}-error`}
          >
            {error}
          </p>
        )}
        <p className="text-xs/5 text-muted-foreground">
          <Trans
            t={t}
            i18nKey="newsletter.privacy"
            components={{
              pp: (
                <Link
                  to={localePath(lang, PAGES.privacy.path)}
                  className="underline underline-offset-4 hover:text-foreground"
                />
              ),
            }}
          />
        </p>
      </div>
    </form>
  )
}
