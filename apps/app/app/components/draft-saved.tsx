import { useTranslation } from "@workspace/i18n/react"
import { Check } from "lucide-react"
import { useEffect, useState } from "react"

import { deviceStore } from "@/lib/storage"

const announced = deviceStore("draft-announced", "session")

/** Shown on every save; read out once a session so it doesn't interrupt typing. */
export function DraftSaved({ saves }: { saves: number }) {
  const { t } = useTranslation("common")
  const [heardBefore] = useState(() => announced.read() !== null)
  const announce = saves > 0 && !heardBefore

  useEffect(() => {
    if (!announce) return
    announced.write("1")
  }, [announce])

  return (
    <>
      <p
        aria-hidden="true"
        className="flex h-5 items-center gap-1.5 text-xs text-muted-foreground"
      >
        {saves > 0 && (
          <>
            <Check
              key={saves}
              className="pop size-3.5 text-success"
              strokeWidth={2.5}
            />
            {t("wizard.draftSaved")}
          </>
        )}
      </p>
      <p role="status" className="sr-only">
        {announce ? t("wizard.draftSaved") : ""}
      </p>
    </>
  )
}
