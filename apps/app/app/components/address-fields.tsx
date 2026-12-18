import { FieldGroup } from "@workspace/ui/components/field"
import type { FieldValues, Path, UseFormReturn } from "react-hook-form"

import { TextField } from "@/components/text-field"
import { useFieldValid } from "@/hooks/use-field-valid"
import type { AddressValues } from "@/lib/address"
import { asciiDigits, checkOnBlur } from "@/lib/forms"

export function AddressFields<T extends AddressValues & FieldValues>({
  form,
  labels,
}: {
  form: UseFormReturn<T>
  labels: Record<"line" | "city" | "state" | "pin", string>
}) {
  const isValid = useFieldValid(form)
  const field = (
    name: keyof AddressValues,
    format?: (value: string) => string
  ) => {
    const path = name as Path<T>
    return {
      valid: isValid(path),
      error: form.formState.errors[name]?.message as string | undefined,
      ...checkOnBlur(form, path, { format }),
    }
  }

  return (
    <FieldGroup className="gap-4">
      <TextField
        label={labels.line}
        autoComplete="address-line1"
        {...field("address_line")}
      />
      <TextField
        label={labels.city}
        autoComplete="address-level2"
        {...field("address_city")}
      />
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
        <TextField
          label={labels.state}
          autoComplete="address-level1"
          {...field("address_state")}
        />
        <TextField
          label={labels.pin}
          autoComplete="postal-code"
          inputMode="numeric"
          maxLength={6}
          className="tabular-nums"
          {...field("address_pin", asciiDigits)}
        />
      </div>
    </FieldGroup>
  )
}
