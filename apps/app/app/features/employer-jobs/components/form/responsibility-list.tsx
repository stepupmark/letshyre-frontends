import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Plus, X } from "lucide-react"
import { useId, type ReactNode } from "react"
import { useController, type UseFormReturn } from "react-hook-form"

import { FieldError } from "@/components/field-error"

import type { JobValues } from "../../lib/job-values"

// pasted JDs often bring their own bullets or numbering
const unbullet = (line: string) =>
  line.replace(/^\s*(?:[-*•·▪◦]|\d+[.)])\s+/, "")

const pastedLines = (data: DataTransfer) =>
  data
    .getData("text/plain")
    .split(/\r?\n/)
    .map((line) => unbullet(line).trim())
    .filter(Boolean)

const splice = (rows: string[], at: number, remove: number, ...add: string[]) =>
  rows.toSpliced(at, remove, ...add)

export function ResponsibilityList({
  form,
  label,
}: {
  form: UseFormReturn<JobValues>
  label: ReactNode
}) {
  const { t } = useTranslation("jobs")
  const id = useId()
  const { field, fieldState } = useController({
    control: form.control,
    name: "responsibilities",
  })
  const rows = field.value === "" ? [""] : field.value.split("\n")
  const error = fieldState.error?.message
  const rowId = (i: number) => `${id}-${String(i)}`

  const update = (next: string[], focus?: number) => {
    field.onChange(next.join("\n"))
    if (focus === undefined) return
    requestAnimationFrame(() => {
      document.getElementById(rowId(focus))?.focus()
    })
  }

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel id={`${id}-label`} htmlFor={rowId(0)}>
        {label}
      </FieldLabel>
      <ol aria-labelledby={`${id}-label`} className="flex flex-col gap-2">
        {rows.map((row, i) => (
          <li key={i} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="w-5 shrink-0 text-end text-sm text-muted-foreground tabular-nums"
            >
              {i + 1}
            </span>
            <Input
              id={rowId(i)}
              ref={i === 0 ? field.ref : undefined}
              value={row}
              aria-label={t("form.responsibility", { n: i + 1 })}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              onBlur={(event) => {
                if (
                  event.relatedTarget?.closest("ol") ===
                  event.currentTarget.closest("ol")
                )
                  return
                field.onBlur()
                if (error) void form.trigger(field.name)
              }}
              onChange={(event) => {
                update(splice(rows, i, 1, event.target.value))
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  update(splice(rows, i + 1, 0, ""), i + 1)
                }
                if (
                  event.key === "Backspace" &&
                  row === "" &&
                  rows.length > 1
                ) {
                  event.preventDefault()
                  update(splice(rows, i, 1), Math.max(0, i - 1))
                }
              }}
              onPaste={(event) => {
                const lines = pastedLines(event.clipboardData)
                if (lines.length < 2) return
                event.preventDefault()
                const keep = row.trim() ? [row] : []
                update(
                  splice(rows, i, 1, ...keep, ...lines),
                  i + keep.length + lines.length - 1
                )
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("form.removeResponsibility", { n: i + 1 })}
              disabled={rows.length === 1 && row === ""}
              onClick={() => {
                update(
                  rows.length === 1 ? [""] : splice(rows, i, 1),
                  Math.min(i, rows.length - 2)
                )
              }}
            >
              <X aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          update([...rows, ""], rows.length)
        }}
      >
        <Plus aria-hidden="true" />
        {t("form.addResponsibility")}
      </Button>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  )
}
