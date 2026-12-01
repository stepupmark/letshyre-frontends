import type { ReactNode } from "react"
import { safeUrl } from "@workspace/api"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Separator } from "@workspace/ui/components/separator"

import { DetailList } from "@/components/detail-list"
import { ExternalLink } from "@/components/external-link"
import { SensitiveValue } from "@/components/sensitive-value"
import { Copyable } from "@/components/copyable"
import {
  kycDocumentType,
  registrationNumbers,
  type CompanyKyc,
} from "@/lib/company-kyc"

function WebLink({ href }: { href: string | null | undefined }) {
  return (
    <ExternalLink
      href={href}
      className="text-brand-text underline-offset-4 hover:underline"
      fallback={
        href ? (
          <span className="text-muted-foreground">Invalid link</span>
        ) : null
      }
    >
      {safeUrl(href, { bareDomains: true })
        ?.replace(/^https?:\/\//, "")
        .replace(/\/$/, "")}
    </ExternalLink>
  )
}

export function CompanyCard({
  kyc,
  showIndustry = true,
}: {
  kyc: CompanyKyc
  showIndustry?: boolean
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Company</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {kyc.company_description && (
          <>
            <p className="max-w-prose text-pretty whitespace-pre-line">
              {kyc.company_description}
            </p>
            <Separator />
          </>
        )}
        <DetailList
          items={[
            ...(showIndustry
              ? [{ label: "Industry", value: kyc.company_industry }]
              : []),
            {
              label: "Official email",
              value: <Copyable value={kyc.official_email} label="Email" />,
            },
            {
              label: "Website",
              value: <WebLink href={kyc.company_website || kyc.website_url} />,
            },
            { label: "LinkedIn", value: <WebLink href={kyc.linkedin_url} /> },
            { label: "Address", value: kyc.company_address },
          ]}
        />
      </CardContent>
    </Card>
  )
}

export function RegistrationList({
  kyc,
  stacked = false,
  lead = [],
}: {
  kyc: CompanyKyc
  stacked?: boolean
  lead?: { label: string; value: ReactNode }[]
}) {
  const numbers = registrationNumbers(kyc).map(({ label, name, value }) => {
    const hidden = <SensitiveValue label={name} value={value} />
    return {
      label,
      // a Udyam number is the proof itself, checked by pasting it into the portal
      value:
        value === kyc.udyam_number ? (
          <Copyable value={value} label={name}>
            {hidden}
          </Copyable>
        ) : (
          hidden
        ),
    }
  })

  return (
    <DetailList
      items={[...lead, ...numbers].map((item) => ({ ...item, wide: stacked }))}
    />
  )
}

export function RegistrationCard({
  kyc,
  stacked = false,
}: {
  kyc: CompanyKyc
  stacked?: boolean
}) {
  const type = kycDocumentType(kyc)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registration</CardTitle>
        <CardDescription>
          Hidden by default. Reveal only what you need to verify.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RegistrationList
          kyc={kyc}
          stacked={stacked}
          lead={
            type || !registrationNumbers(kyc).length
              ? [{ label: "Proof of business", value: type }]
              : []
          }
        />
      </CardContent>
    </Card>
  )
}
