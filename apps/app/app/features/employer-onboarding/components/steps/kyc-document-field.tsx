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

import { BUSINESS_PROOF, KYC_DOCUMENT_TYPES } from "@/lib/company-ids"
import { checkOnLeave } from "@/lib/forms"
import { FieldError } from "@/components/field-error"

import type { Values } from "../../schemas/onboarding-form.schema"

export function KycDocumentField({ form }: { form: UseFormReturn<Values> }) {
  const { t } = useTranslation("onboarding")
  const id = useId()
  const items = KYC_DOCUMENT_TYPES.map((option) => ({
    value: option,
    label: t(`kyc.options.${option}`),
  }))

  return (
    <Controller
      control={form.control}
      name="kyc_document_type"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={id}>{t("kyc.document")}</FieldLabel>
          <Select
            items={items}
            value={field.value || null}
            onValueChange={(next) => {
              if (!next) return
              field.onChange(next)
              // the last choice's errors don't apply to this one
              form.clearErrors([
                "kyc_document_type",
                ...Object.values(BUSINESS_PROOF),
              ])
            }}
          >
            <SelectTrigger
              id={id}
              ref={field.ref}
              className="w-full"
              aria-invalid={fieldState.invalid}
              aria-describedby={fieldState.error ? `${id}-error` : undefined}
              onBlur={(event) => {
                field.onBlur()
                checkOnLeave(form, "kyc_document_type")(event)
              }}
            >
              <SelectValue placeholder={t("kyc.documentPlaceholder")} />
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
          <FieldError role="status" id={`${id}-error`}>
            {fieldState.error?.message}
          </FieldError>
        </Field>
      )}
    />
  )
}
