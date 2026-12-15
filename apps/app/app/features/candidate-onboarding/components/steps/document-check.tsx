import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { Check, FileUp, LoaderCircle, Minus, RotateCw, X } from "lucide-react"
import { useEffect, useState } from "react"

import { RollingText } from "@/components/motion/rolling-text"
import { Shake } from "@/components/motion/shake"

import type { CheckState } from "../../hooks/use-document-checks"
import type { DocumentType } from "../../lib/document-check"

export function CheckBadge({ check }: { check: CheckState | undefined }) {
  if (!check) return null
  if (check.status === "checking")
    return (
      <>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
        >
          <span className="skim absolute inset-x-1.5 top-0 h-0.5 rounded-full bg-brand motion-reduce:hidden" />
        </span>
        <span className="absolute -inset-e-1 -bottom-1 grid size-4.5 place-items-center rounded-full bg-background ring-2 ring-background">
          <LoaderCircle className="size-3.5 animate-spin text-brand-text motion-reduce:animate-none" />
        </span>
      </>
    )
  const verified = check.status === "done" && check.kind === "verified"
  const mismatch = check.status === "done" && check.kind === "mismatch"
  const Icon = verified ? Check : mismatch ? X : Minus
  return (
    <span
      key={verified ? "verified" : mismatch ? "mismatch" : "failed"}
      className={cn(
        "pop absolute -inset-e-1 -bottom-1 grid size-4.5 place-items-center rounded-full text-background ring-2 ring-background",
        verified ? "bg-success" : mismatch ? "bg-danger" : "bg-muted-foreground"
      )}
    >
      <Icon className="size-3" strokeWidth={3} />
    </span>
  )
}

export function CheckStatus({
  check,
  replace,
  remove,
}: {
  check: CheckState | undefined
  replace: () => void
  remove: () => void
}) {
  const { t } = useTranslation("candidateOnboarding")
  const stage = useStage(check?.status === "checking")
  if (!check) return null

  const verified = check.status === "done" && check.kind === "verified"
  const line =
    check.status === "checking"
      ? t(`checks.stages.${stage}`)
      : check.status === "failed"
        ? t("checks.unchecked")
        : check.kind === "verified"
          ? t("checks.verified")
          : t("checks.needsAttention")

  return (
    <div className="flex flex-col gap-2 ps-13.5">
      <div className="flex flex-wrap items-center gap-2">
        <p
          role="status"
          className={cn(
            "text-xs",
            check.status === "checking"
              ? "text-muted-foreground"
              : verified
                ? "font-medium text-success"
                : "font-medium text-danger"
          )}
        >
          <RollingText text={line} />
        </p>
        {check.status === "failed" && (
          <>
            <Button
              variant="outline"
              size="xs"
              data-retry
              onClick={check.retry}
            >
              <RotateCw />
              {t("checks.retry")}
            </Button>
            <Button variant="ghost" size="xs" onClick={remove}>
              {t("checks.remove")}
            </Button>
          </>
        )}
      </div>

      {check.status === "done" && check.kind === "mismatch" && (
        <Shake error={t("checks.needsAttention")}>
          <Mismatch
            expected={check.expected}
            detected={check.detected}
            replace={replace}
            remove={remove}
          />
        </Shake>
      )}
    </div>
  )
}

function Mismatch({
  expected,
  detected,
  replace,
  remove,
}: {
  expected: DocumentType | null
  detected: DocumentType | null
  replace: () => void
  remove: () => void
}) {
  const { t } = useTranslation("candidateOnboarding")
  const otherType = detected && expected && detected !== expected

  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-lg bg-danger-muted px-3 py-2.5 text-sm"
    >
      <p className="font-medium text-balance">
        {otherType ? t("checks.wrongType") : t("checks.notVerified")}
      </p>
      {otherType ? (
        <p className="text-xs">
          {t("checks.found", {
            detected: t(`checks.types.${detected}`),
            expected: t(`checks.types.${expected}`),
          })}
        </p>
      ) : (
        expected && (
          <p className="text-xs">
            {t("checks.expected", {
              expected: t(`checks.types.${expected}`),
            })}
          </p>
        )
      )}
      <div className="flex flex-wrap gap-2 pt-1">
        <Button variant="outline" size="sm" data-replace onClick={replace}>
          <FileUp />
          {t("checks.replace")}
        </Button>
        <Button variant="ghost" size="sm" onClick={remove}>
          {t("checks.remove")}
        </Button>
      </div>
    </div>
  )
}

const STAGES = ["reading", "details", "slow"] as const

// the API answers once; these follow what it reads, not real progress
function useStage(active: boolean) {
  const [stage, setStage] = useState(0)
  useEffect(() => {
    if (!active) return
    const timers = [4_000, 15_000].map((ms, i) =>
      setTimeout(() => {
        setStage(i + 1)
      }, ms)
    )
    return () => {
      timers.forEach(clearTimeout)
      setStage(0)
    }
  }, [active])
  return STAGES[stage] ?? "reading"
}
