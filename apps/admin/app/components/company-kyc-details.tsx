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
import { kycDocumentType, type CompanyKyc } from "@/lib/company-kyc"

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

export function RegistrationCard({
  kyc,
  stacked = false,
}: {
  kyc: CompanyKyc
  stacked?: boolean
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Registration</CardTitle>
        <CardDescription>
          Hidden by default. Reveal only what you need to verify.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DetailList
          items={registrationItems(kyc).map((item) => ({
            ...item,
            wide: stacked,
          }))}
        />
      </CardContent>
    </Card>
  )
}

function registrationItems(kyc: CompanyKyc) {
  const type = kycDocumentType(kyc)
  const numbers = [
    ["Udyam number", "Udyam number", kyc.udyam_number],
    [
      "Registration number",
      "registration number",
      kyc.company_registration_number,
    ],
    ["GST number", "GST number", kyc.gst_number],
    ["PAN", "PAN", kyc.pan_number],
  ] as const
  const given = numbers.filter(([, , value]) => value)
  return [
    ...(type || !given.length
      ? [{ label: "Proof of business", value: type }]
      : []),
    ...given.map(([label, name, value]) => ({
      label,
      value: <SensitiveValue label={name} value={value} />,
    })),
  ]
}
