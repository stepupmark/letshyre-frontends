import { useTranslation } from "@workspace/i18n/react"
import { lazy, Suspense, useEffect, useId, useRef, useState } from "react"

import { NewsletterFields } from "./newsletter-fields"

// keeps react-hook-form, zod and the API client out of every page's initial JS; a prerendered
// Suspense needs inline scripts the CSP blocks, so it loads in the browser, as the footer nears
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
      className="grid gap-4 rounded-2xl border bg-background p-5 sm:p-6 md:grid-cols-2 md:items-center md:gap-8"
    >
      <div className="flex flex-col gap-1">
        <h2 id={`${id}-title`} className="text-sm font-semibold">
          {t("footer.stayUpdated")}
        </h2>
        <p id={`${id}-desc`} className="text-sm text-muted-foreground">
          {t("footer.newsletterDesc")}
        </p>
      </div>

      {near ? (
        <Suspense fallback={placeholder}>
          <SubscribeForm id={id} />
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  )
}
