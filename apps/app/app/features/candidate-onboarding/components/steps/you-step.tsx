import { numberFormat } from "@workspace/i18n"
import { useTranslation } from "@workspace/i18n/react"
import { FieldGroup } from "@workspace/ui/components/field"
import { Controller, type UseFormReturn } from "react-hook-form"

import { AddressFields } from "@/components/address-fields"
import { DateField } from "@/components/date-field"
import { TextField } from "@/components/text-field"
import { parseIsoDate, startOfToday, yearsBetween } from "@/lib/date"
import { asciiDecimal, checkOnBlur, checkOnLeave } from "@/lib/forms"
import { useFieldValid } from "@/hooks/use-field-valid"

import { GENDERS, type Values } from "../../schemas/onboarding-form.schema"
import { ChoiceField } from "./choice-field"

const formatAadhaar = (value: string) =>
  asciiDecimal(value)
    .replace(/\D/g, "")
    .slice(0, 12)
    .replace(/(\d{4})(?=\d)/g, "$1 ")

export function YouStep({ form }: { form: UseFormReturn<Values> }) {
  const { t, i18n } = useTranslation("candidateOnboarding")
  const isValid = useFieldValid(form)
  const leaveDob = checkOnLeave(form, "dob")
  const { errors } = form.formState
  const ageNote = (dob: string) => {
    const born = parseIsoDate(dob)
    const age = born && yearsBetween(born, startOfToday())
    return age !== null && age >= 0 && age < 100
      ? numberFormat(i18n.language, {
          style: "unit",
          unit: "year",
          unitDisplay: "long",
        }).format(age)
      : undefined
  }

  return (
    <FieldGroup>
      <div className="grid gap-6 sm:grid-cols-2">
        <ChoiceField
          form={form}
          name="gender"
          label={t("you.gender")}
          items={GENDERS.map((g) => ({
            value: g,
            label: t(`you.genders.${g}`),
          }))}
        />
        <Controller
          control={form.control}
          name="dob"
          render={({ field }) => (
            <DateField
              label={t("you.dob")}
              autoComplete="bday"
              note={ageNote(field.value)}
              value={field.value}
              valid={isValid("dob")}
              error={errors.dob?.message}
              inputRef={field.ref}
              onChange={field.onChange}
              onBlur={(event) => {
                field.onBlur()
                leaveDob(event)
              }}
            />
          )}
        />
      </div>
      <TextField
        label={t("you.aadhaar")}
        inputMode="numeric"
        autoComplete="off"
        maxLength={14}
        dir="ltr"
        className="tabular-nums"
        valid={isValid("aadhar_number")}
        error={errors.aadhar_number?.message}
        {...checkOnBlur(form, "aadhar_number", { format: formatAadhaar })}
      />
      <AddressFields
        form={form}
        labels={{
          line: t("you.addressLine"),
          city: t("you.city"),
          state: t("you.state"),
          pin: t("you.pin"),
        }}
      />
    </FieldGroup>
  )
}
