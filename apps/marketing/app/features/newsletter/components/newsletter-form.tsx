import { useTranslation } from "@workspace/i18n/react"
import { lazy, Suspense, useEffect, useId, useRef, useState } from "react"

import { LoadBoundary } from "@/components/load-boundary"

import { NewsletterFields } from "./newsletter-fields"

const SubscribeForm = lazy(() => import("./subscribe-form"))

export function NewsletterForm() {
  const { t } = useTranslation("common")
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const placeholder = <NewsletterFields id={id} />

  useEffect(() => {
    const el = box.current
    if (!el || near) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true)
      },
      { rootMargin: "600px" }
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
    }
  }, [near])

  return (
    <div
      ref={box}
      className="grid grid-cols-1 gap-4 rounded-xl border bg-muted/30 p-4 wrap-anywhere sm:p-6 md:grid-cols-2 md:items-center md:gap-8"
    >
      <div className="flex flex-col gap-1">
        <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
          {t("footer.stayUpdated")}
        </h2>
        <p
          id={`${id}-desc`}
          className="text-sm/6 text-pretty text-muted-foreground"
        >
          {t("footer.newsletterDesc")}
        </p>
      </div>

      {near ? (
        <LoadBoundary>
          <Suspense fallback={placeholder}>
            <SubscribeForm id={id} />
          </Suspense>
        </LoadBoundary>
      ) : (
        placeholder
      )}
    </div>
  )
}
