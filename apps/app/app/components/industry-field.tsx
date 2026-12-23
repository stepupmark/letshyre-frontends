import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { useQuery } from "@tanstack/react-query"
import { useId, type FocusEvent, type Ref } from "react"

import { industriesQuery } from "@/lib/industries"

import { FieldError } from "./field-error"

export function IndustryField({
  label,
  placeholder,
  value,
  valueKey = "value",
  error,
  inputRef,
  onChange,
  onBlur,
}: {
  label: string
  placeholder: string
  value: string
  /** what the form stores: the API's id or the label people read */
  valueKey?: "value" | "label"
  error?: string
  inputRef?: Ref<HTMLButtonElement>
  onChange: (value: string) => void
  onBlur?: (event: FocusEvent) => void
}) {
  const { t } = useTranslation("common")
  const id = useId()
  const industries = useQuery(industriesQuery())
  const items = (industries.data ?? []).map((item) => ({
    value: item[valueKey],
    label: item.label,
  }))
  const describedBy =
    [industries.isError && `${id}-failed`, error && `${id}-error`]
      .filter(Boolean)
      .join(" ") || undefined

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={items}
        value={value || null}
        disabled={!industries.data}
        onValueChange={(next) => {
          onChange(next ?? "")
        }}
      >
        <SelectTrigger
          id={id}
          ref={inputRef}
          className="w-full"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          onBlur={onBlur}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        {/* opens below, so the empty box never looks as if the first option were chosen */}
        <SelectContent alignItemWithTrigger={false} className="p-1.5">
          {items.map((item) => (
            <SelectItem
              key={item.value}
              value={item.value}
              className="py-2.5 ps-3"
            >
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {industries.isError && (
        <FieldDescription
          id={`${id}-failed`}
          className="flex flex-wrap items-center gap-x-2"
        >
          {t("industries.failed")}
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0"
            disabled={industries.isRefetching}
            onClick={() => void industries.refetch()}
          >
            {t("state.retry")}
          </Button>
        </FieldDescription>
      )}
      <FieldError role="status" id={`${id}-error`}>
        {error}
      </FieldError>
    </Field>
  )
}
