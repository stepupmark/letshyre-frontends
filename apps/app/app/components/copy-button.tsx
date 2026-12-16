import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Check, Copy } from "lucide-react"
import * as m from "motion/react-m"
import { useEffect, useState, type Ref } from "react"

import { duration, ease } from "@/lib/motion"

export function CopyButton({
  value,
  label,
  variant = "outline",
  size = "sm",
  className,
  ref,
}: {
  value: string
  label?: string
  variant?: "default" | "outline"
  size?: "default" | "sm"
  className?: string
  ref?: Ref<HTMLButtonElement>
}) {
  const { t } = useTranslation("common")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => {
      setCopied(false)
    }, 2000)
    return () => {
      clearTimeout(id)
    }
  }, [copied])

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      ref={ref}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true)
        })
      }}
    >
      <m.span
        key={String(copied)}
        initial={copied && { scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: duration.fast, ease }}
      >
        {copied ? <Check /> : <Copy />}
      </m.span>
      <span aria-live="polite">
        {copied ? t("copy.copied") : (label ?? t("copy.copy"))}
      </span>
    </Button>
  )
}
