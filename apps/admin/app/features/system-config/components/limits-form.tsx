import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { LoaderCircle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@workspace/ui/components/input-group"

import { ConfirmDialog } from "@/components/feedback/confirm-dialog"
import { UnsavedChangesGuard } from "@/components/unsaved-changes-guard"
import { useFieldErrors } from "@/hooks/use-field-errors"
import { formatNumber } from "@/lib/format"

import { useUpdateSystemConfig } from "../mutations/use-update-system-config"
import {
  limitsSchema,
  type LimitsInput,
  type SystemConfig,
} from "../schemas/system-config.schema"

const FIELDS: {
  name: keyof LimitsInput
  label: string
  description: string
  unit: string
}[] = [
  {
    name: "max_file_upload_size_mb",
    label: "Max file upload size",
    description: "Largest single file a user can upload.",
    unit: "MB",
  },
  {
    name: "api_rate_limit_per_min",
    label: "API rate limit",
    description: "Requests allowed per client each minute.",
    unit: "req/min",
  },
  {
    name: "default_video_retention_days",
    label: "Video retention",
    description: "Recorded videos are deleted after this period.",
    unit: "days",
  },
]

const API_FIELDS: Record<string, keyof LimitsInput> = Object.fromEntries(
  FIELDS.map(({ name }) => [name, name])
)

interface Change {
  name: keyof LimitsInput
  label: string
  unit: string
  from: number
  to: number
}

export function LimitsForm({ config }: { config: SystemConfig }) {
  const update = useUpdateSystemConfig()
  const form = useForm<LimitsInput>({
    resolver: zodResolver(limitsSchema),
    values: {
      max_file_upload_size_mb: config.max_file_upload_size_mb,
      api_rate_limit_per_min: config.api_rate_limit_per_min,
      default_video_retention_days: config.default_video_retention_days,
    },
  })

  useFieldErrors(form.setError, update.error, API_FIELDS)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [changes, setChanges] = useState<Change[]>([])
  const retention = changes.find(
    ({ name, from, to }) => name === "default_video_retention_days" && to < from
  )

  const submit = form.handleSubmit((values) => {
    setChanges(
      FIELDS.filter(({ name }) => values[name] !== config[name]).map(
        ({ name, label, unit }) => ({
          name,
          label,
          unit,
          from: config[name],
          to: values[name],
        })
      )
    )
    setConfirmOpen(true)
  })

  return (
    <Card>
      <form
        noValidate
        onSubmit={(event) => {
          void submit(event)
        }}
      >
        <UnsavedChangesGuard when={form.formState.isDirty} />
        <CardHeader>
          <CardTitle>Resource limits</CardTitle>
          <CardDescription>
            Upload, rate and retention limits for the whole platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-4">
          <FieldGroup className="grid gap-6 md:grid-cols-3">
            {FIELDS.map(({ name, label, description, unit }) => {
              const error = form.formState.errors[name]
              return (
                <Field key={name} data-invalid={Boolean(error)}>
                  <FieldLabel htmlFor={name}>{label}</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={name}
                      type="number"
                      inputMode="numeric"
                      aria-invalid={Boolean(error)}
                      {...form.register(name, { valueAsNumber: true })}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>{unit}</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  {error ? (
                    <FieldError errors={[error]} />
                  ) : (
                    <FieldDescription>{description}</FieldDescription>
                  )}
                </Field>
              )
            })}
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={!form.formState.isDirty || update.isPending}
            onClick={() => {
              form.reset()
            }}
          >
            Discard
          </Button>
          <Button
            type="submit"
            disabled={!form.formState.isDirty || update.isPending}
          >
            {update.isPending && <LoaderCircle className="animate-spin" />}
            Save changes
          </Button>
        </CardFooter>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={retention ? "Delete older recordings?" : "Change these limits?"}
        description={
          retention
            ? `Recordings older than ${formatNumber(retention.to)} days will be deleted.`
            : "The new limits apply to the whole platform."
        }
        confirmLabel={retention ? "Save and delete" : "Save changes"}
        destructive={Boolean(retention)}
        pending={update.isPending}
        onConfirm={() => {
          update.mutate(
            Object.fromEntries(changes.map(({ name, to }) => [name, to])),
            {
              onSettled: () => {
                setConfirmOpen(false)
              },
            }
          )
        }}
      >
        <dl className="space-y-2 text-sm">
          {changes.map(({ name, label, unit, from, to }) => (
            <div key={name} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="tabular-nums">
                {formatNumber(from)} → {formatNumber(to)} {unit}
              </dd>
            </div>
          ))}
        </dl>
      </ConfirmDialog>
    </Card>
  )
}
