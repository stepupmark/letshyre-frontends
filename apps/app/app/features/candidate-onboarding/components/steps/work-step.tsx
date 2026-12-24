import { numberFormat } from "@workspace/i18n"
import { useTranslation } from "@workspace/i18n/react"
import { Badge } from "@workspace/ui/components/badge"
import { Field, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Plus, X } from "lucide-react"
import { useId, useRef, useState, type FocusEvent } from "react"
import { Controller, useWatch, type UseFormReturn } from "react-hook-form"

import { DateField } from "@/components/date-field"
import { IndustryField } from "@/components/industry-field"
import { TextField } from "@/components/text-field"
import { parseIsoDate, relativeDay } from "@/lib/date"
import { formatPercent } from "@/lib/format"
import { asciiDecimal, checkOnBlur, checkOnLeave } from "@/lib/forms"
import { useFieldValid } from "@/hooks/use-field-valid"
import { FieldError } from "@/components/field-error"

import {
  lastDayRange,
  PAY_CHECKS,
  payRaise,
  type Values,
} from "../../schemas/onboarding-form.schema"

export function WorkStep({ form }: { form: UseFormReturn<Values> }) {
  const { t, i18n } = useTranslation("candidateOnboarding")
  const isValid = useFieldValid(form)
  const { errors } = form.formState
  const [now, next, home] = useWatch({
    control: form.control,
    name: ["current_ctc", "expected_ctc", "address_city"],
  })
  const rupee =
    numberFormat(i18n.language, {
      style: "currency",
      currency: "INR",
      currencyDisplay: "narrowSymbol",
    })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? ""
  const example = numberFormat(i18n.language).format(8.5)
  const raise =
    isValid("current_ctc") && isValid("expected_ctc")
      ? payRaise({ current_ctc: now, expected_ctc: next })
      : 0
  const payField = (name: "current_ctc" | "expected_ctc" | "desired_ctc") =>
    checkOnBlur(form, name, { format: asciiDecimal, also: PAY_CHECKS[name] })

  return (
    <FieldGroup>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <TextField
          label={t("work.optional", { label: t("work.company") })}
          autoComplete="organization"
          valid={isValid("present_or_last_working_company")}
          error={errors.present_or_last_working_company?.message}
          {...checkOnBlur(form, "present_or_last_working_company")}
        />
        <Controller
          control={form.control}
          name="last_day_of_working"
          render={({ field }) => {
            const day = parseIsoDate(field.value)
            return (
              <DateField
                label={t("work.optional", { label: t("work.lastDay") })}
                calendar={lastDayRange()}
                note={day ? relativeDay(day, i18n.language) : undefined}
                value={field.value}
                valid={isValid("last_day_of_working")}
                error={errors.last_day_of_working?.message}
                inputRef={field.ref}
                onChange={field.onChange}
                onBlur={(event) => {
                  field.onBlur()
                  checkOnLeave(form, "last_day_of_working")(event)
                }}
              />
            )
          }}
        />
        <TextField
          label={t("work.current")}
          lead={rupee}
          placeholder={example}
          inputMode="decimal"
          className="tabular-nums"
          valid={isValid("current_ctc")}
          error={errors.current_ctc?.message}
          {...payField("current_ctc")}
        />
        <TextField
          label={t("work.expected")}
          lead={rupee}
          placeholder={example}
          labelAside={
            raise > 0 && (
              <span className="pop rounded-full bg-success/12 px-2 py-0.5 text-xs font-semibold text-success tabular-nums">
                {formatPercent(raise, i18n.language, true)}
              </span>
            )
          }
          inputMode="decimal"
          className="tabular-nums"
          valid={isValid("expected_ctc")}
          error={errors.expected_ctc?.message}
          {...payField("expected_ctc")}
        />
        <TextField
          label={t("work.desired")}
          lead={rupee}
          placeholder={example}
          inputMode="decimal"
          className="tabular-nums"
          valid={isValid("desired_ctc")}
          error={errors.desired_ctc?.message}
          {...payField("desired_ctc")}
        />
      </div>
      <Controller
        control={form.control}
        name="preferred_industry"
        render={({ field }) => (
          <IndustryField
            label={t("work.industry")}
            placeholder={t("you.choose")}
            valueKey="label"
            value={field.value}
            error={errors.preferred_industry?.message}
            inputRef={field.ref}
            onChange={field.onChange}
            onBlur={(event) => {
              field.onBlur()
              checkOnLeave(form, "preferred_industry")(event)
            }}
          />
        )}
      />
      <Controller
        control={form.control}
        name="preferred_locations"
        render={({ field }) => (
          <Places
            value={field.value}
            suggest={home.trim()}
            error={errors.preferred_locations?.message}
            onChange={field.onChange}
            onLeave={checkOnLeave(form, "preferred_locations")}
          />
        )}
      />
    </FieldGroup>
  )
}

function Places({
  value,
  suggest,
  error,
  onChange,
  onLeave,
}: {
  value: string[]
  /** offered as a one-tap chip until it's added */
  suggest: string
  error?: string
  onChange: (value: string[]) => void
  onLeave: (event: FocusEvent) => void
}) {
  const { t } = useTranslation("candidateOnboarding")
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState("")
  const addPlaces = (text: string) => {
    const parts = text
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
    if (parts.length === 0) return
    const next = [...value]
    for (const part of parts)
      if (!next.some((p) => p.toLowerCase() === part.toLowerCase()))
        next.push(part)
    onChange(next)
  }
  const add = () => {
    addPlaces(draft)
    setDraft("")
  }
  const offer =
    suggest && !value.some((p) => p.toLowerCase() === suggest.toLowerCase())
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{t("work.places")}</FieldLabel>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {value.map((place) => (
            <li key={place}>
              <Badge variant="secondary" className="gap-1 pe-1">
                {place}
                <button
                  type="button"
                  aria-label={t("work.removePlace", { place })}
                  className="-my-1 grid size-6 place-items-center rounded-full outline-none hover:bg-background focus-visible:ring-3 focus-visible:ring-ring/50"
                  onClick={() => {
                    onChange(value.filter((p) => p !== place))
                    input.current?.focus()
                  }}
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <Input
        id={id}
        ref={input}
        value={draft}
        placeholder={t("work.placesPlaceholder")}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => {
          setDraft(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault()
            add()
          }
        }}
        onBlur={(event) => {
          add()
          onLeave(event)
        }}
      />
      {offer && (
        <div>
          <button
            type="button"
            aria-label={t("work.addPlace", { place: suggest })}
            onClick={() => {
              addPlaces(suggest)
            }}
            className="flex w-fit items-center gap-1 rounded-full border border-dashed px-2.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:border-brand hover:text-brand-text focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
          >
            <Plus className="size-3" aria-hidden="true" />
            {suggest}
          </button>
        </div>
      )}
      <FieldError role="status" id={`${id}-error`}>
        {error}
      </FieldError>
    </Field>
  )
}
