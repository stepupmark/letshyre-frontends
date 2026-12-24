import type { ReactNode } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"

import { UnsavedChangesGuard } from "@/components/unsaved-changes-guard"

import {
  couponFormSchema,
  type CouponFormValues,
  type CouponPayload,
} from "../schemas/coupons.schema"
import { EMPTY_COUPON, toCouponPayload } from "../utils/coupon-values"

const DISCOUNT_TYPES = {
  flat: "Flat amount (₹)",
  percentage: "Percentage (%)",
}

interface CouponFormProps {
  id: string
  defaultValues?: CouponFormValues
  onSubmit: (payload: CouponPayload) => void
  /** The last save was refused, so the edits still need keeping. */
  failed: boolean
  footer: ReactNode
}

export function CouponForm({
  id,
  defaultValues = EMPTY_COUPON,
  onSubmit,
  failed,
  footer,
}: CouponFormProps) {
  const form = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues,
  })
  const discountType = useWatch({
    control: form.control,
    name: "discount_type",
  })
  const { errors } = form.formState

  return (
    <form
      id={id}
      noValidate
      onSubmit={(event) => {
        void form.handleSubmit((values) => {
          onSubmit(toCouponPayload(values))
        })(event)
      }}
    >
      <UnsavedChangesGuard
        when={
          form.formState.isDirty &&
          (failed || !form.formState.isSubmitSuccessful)
        }
      />
      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.code)}>
          <FieldLabel htmlFor={`${id}-code`}>Code</FieldLabel>
          <Input
            id={`${id}-code`}
            placeholder="WELCOME50"
            className="font-mono uppercase"
            autoComplete="off"
            aria-invalid={Boolean(errors.code)}
            {...form.register("code")}
          />
          {errors.code ? (
            <FieldError errors={[errors.code]} />
          ) : (
            <FieldDescription>Letters, numbers, - and _.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors.usage_limit)}>
          <FieldLabel htmlFor={`${id}-usage`}>Usage limit</FieldLabel>
          <Input
            id={`${id}-usage`}
            type="number"
            min={1}
            inputMode="numeric"
            aria-invalid={Boolean(errors.usage_limit)}
            {...form.register("usage_limit")}
          />
          <FieldError errors={[errors.usage_limit]} />
        </Field>

        <Field>
          <FieldLabel htmlFor={`${id}-type`}>Discount type</FieldLabel>
          <Controller
            control={form.control}
            name="discount_type"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                items={DISCOUNT_TYPES}
              >
                <SelectTrigger id={`${id}-type`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(DISCOUNT_TYPES).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>

        <Field data-invalid={Boolean(errors.discount_value)}>
          <FieldLabel htmlFor={`${id}-value`}>
            Discount {discountType === "flat" ? "(₹)" : "(%)"}
          </FieldLabel>
          <Input
            id={`${id}-value`}
            type="number"
            step="0.01"
            min={0}
            inputMode="decimal"
            aria-invalid={Boolean(errors.discount_value)}
            {...form.register("discount_value")}
          />
          <FieldError errors={[errors.discount_value]} />
        </Field>

        <Field data-invalid={Boolean(errors.start_date)}>
          <FieldLabel htmlFor={`${id}-start`}>Starts</FieldLabel>
          <Input
            id={`${id}-start`}
            type="datetime-local"
            aria-invalid={Boolean(errors.start_date)}
            {...form.register("start_date")}
          />
          <FieldError errors={[errors.start_date]} />
        </Field>

        <Field data-invalid={Boolean(errors.end_date)}>
          <FieldLabel htmlFor={`${id}-end`}>Ends</FieldLabel>
          <Input
            id={`${id}-end`}
            type="datetime-local"
            aria-invalid={Boolean(errors.end_date)}
            {...form.register("end_date")}
          />
          <FieldError errors={[errors.end_date]} />
        </Field>
      </FieldGroup>
      {footer}
    </form>
  )
}
