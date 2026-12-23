import { useTranslation } from "@workspace/i18n/react"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { useId } from "react"
import { Controller, type UseFormReturn } from "react-hook-form"

import { checkOnLeave } from "@/lib/forms"
import { FieldError } from "@/components/field-error"

import type { Values } from "../../schemas/onboarding-form.schema"

type ChoiceName = "gender" | "notice_period_proof_type"

export function ChoiceField({
  form,
  name,
  label,
  items,
  none,
  onChange,
}: {
  form: UseFormReturn<Values>
  name: ChoiceName
  label: string
  items: { value: string; label: string }[]
  /** for an optional choice: a first option that clears it */
  none?: string
  onChange?: (value: string) => void
}) {
  const { t } = useTranslation("candidateOnboarding")
  const id = useId()
  const error = form.formState.errors[name]?.message
  const options = none ? [{ value: null, label: none }, ...items] : items

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <Field data-invalid={Boolean(error)}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Select
            items={options}
            value={field.value || null}
            onValueChange={(value) => {
              field.onChange(value ?? "")
              onChange?.(value ?? "")
            }}
          >
            <SelectTrigger
              id={id}
              ref={field.ref}
              className="w-full"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              onBlur={(event) => {
                field.onBlur()
                checkOnLeave(form, name)(event)
              }}
            >
              <SelectValue placeholder={t("you.choose")} />
            </SelectTrigger>
            <SelectContent>
              {options.map((item) => (
                <SelectItem key={item.label} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError role="status" id={`${id}-error`}>
            {error}
          </FieldError>
        </Field>
      )}
    />
  )
}
