import { useTranslation } from "@workspace/i18n/react"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useId } from "react"
import { Controller, useWatch, type UseFormReturn } from "react-hook-form"

import { IndustryField } from "@/components/industry-field"
import { TextField } from "@/components/text-field"
import { checkOnBlur, checkOnLeave } from "@/lib/forms"
import { useFieldValid } from "@/hooks/use-field-valid"
import { withScheme } from "@/lib/company-ids"
import { FieldError } from "@/components/field-error"

import { DESCRIPTION, type Values } from "../../schemas/onboarding-form.schema"
import { LogoField } from "./logo-field"

export function CompanyStep({ form }: { form: UseFormReturn<Values> }) {
  const { t } = useTranslation("onboarding")
  const id = useId()
  const isValid = useFieldValid(form)
  const { errors } = form.formState
  const description = useWatch({
    control: form.control,
    name: "company_description",
  })

  const urlField = (name: "company_website" | "linkedin_url") =>
    checkOnBlur(form, name, { tidy: withScheme })

  return (
    <FieldGroup className="gap-8">
      <FieldSet>
        <FieldGroup>
          <TextField
            label={t("fields.companyName")}
            autoComplete="organization"
            maxLength={100}
            valid={isValid("company_name")}
            error={errors.company_name?.message}
            {...checkOnBlur(form, "company_name")}
          />
          <Controller
            control={form.control}
            name="company_industry"
            render={({ field }) => (
              <IndustryField
                label={t("fields.industry")}
                placeholder={t("fields.industryPlaceholder")}
                value={field.value}
                error={errors.company_industry?.message}
                inputRef={field.ref}
                onChange={field.onChange}
                onBlur={(event) => {
                  field.onBlur()
                  checkOnLeave(form, "company_industry")(event)
                }}
              />
            )}
          />
          <LogoField form={form} />
          <Field data-invalid={Boolean(errors.company_description)}>
            <FieldLabel htmlFor={`${id}-description`}>
              {t("fields.description")}
            </FieldLabel>
            <Textarea
              id={`${id}-description`}
              rows={6}
              maxLength={DESCRIPTION.max}
              className="field-sizing-content min-h-32"
              aria-invalid={Boolean(errors.company_description)}
              aria-describedby={[
                `${id}-description-count`,
                errors.company_description && `${id}-description-error`,
              ]
                .filter(Boolean)
                .join(" ")}
              {...checkOnBlur(form, "company_description")}
            />
            <FieldDescription
              id={`${id}-description-count`}
              className="flex justify-between gap-3"
            >
              <span>{t("fields.descriptionHint")}</span>
              <span className="shrink-0 tabular-nums">
                {t("fields.descriptionCount", {
                  count: description.length,
                  limit:
                    description.length < DESCRIPTION.min
                      ? DESCRIPTION.min
                      : DESCRIPTION.max,
                })}
              </span>
            </FieldDescription>
            <FieldError role="status" id={`${id}-description-error`}>
              {errors.company_description?.message}
            </FieldError>
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldGroup>
          <TextField
            label={t("fields.website")}
            type="url"
            autoComplete="url"
            inputMode="url"
            valid={isValid("company_website")}
            error={errors.company_website?.message}
            {...urlField("company_website")}
          />
          <TextField
            label={t("fields.linkedin")}
            type="url"
            inputMode="url"
            valid={isValid("linkedin_url")}
            error={errors.linkedin_url?.message}
            {...urlField("linkedin_url")}
          />
          <TextField
            label={t("fields.officialEmail")}
            type="email"
            autoComplete="email"
            valid={isValid("official_email")}
            error={errors.official_email?.message}
            {...checkOnBlur(form, "official_email")}
          />
        </FieldGroup>
      </FieldSet>
    </FieldGroup>
  )
}
