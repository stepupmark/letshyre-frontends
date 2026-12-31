import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

import { maskId } from "@/lib/format"

export function SensitiveValue({
  value,
  label,
}: {
  value: string | null | undefined
  label: string
}) {
  const [visible, setVisible] = useState(false)
  if (!value) return <span className="text-muted-foreground">—</span>

  return (
    <span className="inline-flex items-center gap-1 align-top">
      <span className="font-mono">{visible ? value : maskId(value)}</span>
      <Button
        variant="ghost"
        size="icon-xs"
        className="-my-0.5"
        aria-label={visible ? `Hide ${label}` : `Show ${label}`}
        onClick={() => {
          setVisible((current) => !current)
        }}
      >
        {visible ? <EyeOff /> : <Eye />}
      </Button>
    </span>
  )
}
