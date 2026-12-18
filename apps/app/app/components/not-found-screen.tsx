import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { ArrowLeft } from "lucide-react"
import { useSyncExternalStore } from "react"
import { Link, useLocation, useNavigate } from "react-router"

import { buttonLink } from "@/lib/button-link"

import { NotFoundArt } from "./not-found-art"

// React Router counts entries in this tab; 0 means the visitor arrived here first
const hasHistory = () =>
  ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0
const still = () => () => undefined

export function NotFoundScreen({ home }: { home: string }) {
  const { t } = useTranslation("common")
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const canGoBack = useSyncExternalStore(still, hasHistory, () => false)

  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto grid min-h-[60svh] w-full max-w-5xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-2 md:gap-16 md:py-20"
    >
      <div className="settle flex flex-col items-start gap-6">
        <p className="rounded-full border px-2.5 py-0.5 font-mono text-xs text-muted-foreground tabular-nums">
          {404}
        </p>
        <div className="flex flex-col gap-3">
          <h1
            id="not-found-title"
            className="max-w-full text-2xl font-semibold tracking-tight text-balance wrap-break-word sm:text-3xl"
          >
            {t("notFound.title")}
          </h1>
          <p className="max-w-md text-pretty text-muted-foreground">
            {t("notFound.body")}
          </p>
        </div>
        <dl className="w-full max-w-md rounded-lg border bg-muted/40 px-3 py-2.5">
          <dt className="text-xs text-muted-foreground">
            {t("notFound.address")}
          </dt>
          <dd dir="ltr" className="mt-1 text-start font-mono text-sm break-all">
            {pathname}
          </dd>
        </dl>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Link to={home} className={buttonLink({ size: "lg" })}>
            {t("notFound.goHome")}
          </Link>
          {canGoBack && (
            <Button size="lg" variant="ghost" onClick={() => void navigate(-1)}>
              <ArrowLeft aria-hidden="true" className="rtl:-scale-x-100" />
              {t("notFound.back")}
            </Button>
          )}
        </div>
      </div>
      <NotFoundArt className="order-first mx-auto w-full max-w-56 sm:max-w-72 md:order-last md:max-w-sm" />
    </section>
  )
}
