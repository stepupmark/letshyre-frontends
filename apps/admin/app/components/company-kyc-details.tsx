import type { ReactNode } from "react"
import { safeUrl } from "@workspace/api"
import { TriangleAlert } from "lucide-react"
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
  isLinkedInAdminLink,
  kycDocumentType,
  registrationNumbers,
  type CompanyKyc,
  type RegistrationNumber,
} from "@/lib/company-kyc"

function WebLink({
  href,
  text,
}: {
  href: string | null | undefined
  /** Shown instead of the address, where the address says little. */
  text?: string
}) {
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
      {text ??
        safeUrl(href, { bareDomains: true })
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
            {
              label: "LinkedIn",
              value: (
                <>
                  <WebLink href={kyc.linkedin_url} text="View LinkedIn page" />
                  {isLinkedInAdminLink(kyc.linkedin_url) && (
                    <span className="mt-1 flex items-center gap-1 text-xs text-warning">
                      <TriangleAlert className="size-3.5 shrink-0" />
                      Admin page link, which only the company can open.
                    </span>
                  )}
                </>
              ),
            },
            { label: "Address", value: kyc.company_address },
          ]}
        />
        {kyc.company_description && (
          <>
            <Separator />
            <p className="max-w-prose text-pretty whitespace-pre-line">
              {kyc.company_description}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export function RegistrationList({
  numbers,
  stacked = false,
  lead = [],
}: {
  numbers: RegistrationNumber[]
  stacked?: boolean
  lead?: { label: string; value: ReactNode }[]
}) {
  const items = numbers.map(({ label, value }) => ({
    label,
    value: (
      <Copyable value={value} label={label} pinned>
        <SensitiveValue label={label} value={value} />
      </Copyable>
    ),
  }))

  return (
    <DetailList
      items={[...lead, ...items].map((item) => ({ ...item, wide: stacked }))}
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
  const numbers = registrationNumbers(kyc)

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
          numbers={numbers}
          stacked={stacked}
          lead={
            type || !numbers.length
              ? [{ label: "Proof of business", value: type }]
              : []
          }
        />
      </CardContent>
    </Card>
  )
}
