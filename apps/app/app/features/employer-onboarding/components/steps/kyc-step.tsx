import { useTranslation } from "@workspace/i18n/react"
import {
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@workspace/ui/components/field"
import type { UseFormReturn } from "react-hook-form"

import { AddressFields } from "@/components/address-fields"

import type { Values } from "../../schemas/onboarding-form.schema"
import { KycDocumentField } from "./kyc-document-field"
import { KycProof } from "./kyc-proof"

export function KycStep({ form }: { form: UseFormReturn<Values> }) {
  const { t } = useTranslation("onboarding")

  return (
    <FieldGroup className="gap-8">
      <FieldGroup className="gap-4">
        <KycDocumentField form={form} />
        <KycProof form={form} />
      </FieldGroup>
      <FieldSet>
        <FieldLegend>{t("fields.address")}</FieldLegend>
        <AddressFields
          form={form}
          labels={{
            line: t("fields.addressLine"),
            city: t("fields.city"),
            state: t("fields.state"),
            pin: t("fields.pin"),
          }}
        />
      </FieldSet>
    </FieldGroup>
  )
}
