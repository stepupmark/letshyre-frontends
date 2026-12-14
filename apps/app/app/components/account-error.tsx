import { clearSession } from "@workspace/auth"
import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { RotateCw } from "lucide-react"
import { useId } from "react"

import { useOnline } from "@/hooks/use-online"

import { ConnectionArt } from "./connection-art"

/**
 * Takes the whole page when the account behind it can't load. Render it inside SessionGate, which
 * asks for the password over this page once the session is cleared.
 */
export function AccountError({
  onRetry,
  retrying,
}: {
  onRetry: () => void
  retrying: boolean
}) {
  const { t } = useTranslation("common")
  const online = useOnline()
  const titleId = useId()
  const title = online
    ? t("accountError.title")
    : t("accountError.offlineTitle")

  return (
    <section
      aria-labelledby={titleId}
      className="grid w-full items-center gap-10 py-6 md:min-h-[60svh] md:grid-cols-2 md:gap-16"
    >
      <title>{`${title} · ${t("appName")}`}</title>
      <div className="flex flex-col items-start gap-6">
        <div role="alert" className="flex flex-col gap-3">
          <h1
            id={titleId}
            className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
          >
            {title}
          </h1>
          <p className="max-w-md text-pretty text-muted-foreground">
            {online ? t("accountError.body") : t("accountError.offlineBody")}
          </p>
        </div>
        {online && (
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button size="lg" onClick={onRetry} disabled={retrying}>
              <RotateCw
                aria-hidden="true"
                className={cn(
                  retrying && "animate-spin motion-reduce:animate-none"
                )}
              />
              {t("state.retry")}
            </Button>
            <Button size="lg" variant="outline" onClick={clearSession}>
              {t("accountError.signIn")}
            </Button>
          </div>
        )}
      </div>

      <div
        aria-hidden="true"
        className="order-first mx-auto flex w-full max-w-72 flex-col gap-1 md:order-last md:max-w-sm"
      >
        <ul className="grid grid-cols-2 text-center text-xs font-medium">
          <li className={cn(!online && "text-muted-foreground")}>
            {t("accountError.device")}
          </li>
          <li className={cn(online && "text-muted-foreground")}>
            {t("appName")}
          </li>
        </ul>
        <ConnectionArt
          broken={online ? "server" : "device"}
          retrying={retrying}
          className="w-full rtl:-scale-x-100"
        />
      </div>
    </section>
  )
}
