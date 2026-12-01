import { useState } from "react"
import { safeUrl } from "@workspace/api"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

import { RegistrationList } from "@/components/company-kyc-details"
import { DocumentRow } from "@/components/document-list"
import { DocumentViewerDialog } from "@/components/document-viewer"
import {
  kycDocuments,
  registrationNumbers,
  type CompanyKyc,
} from "@/lib/company-kyc"

export function ProofCard({
  kyc,
  className,
}: {
  kyc: CompanyKyc
  className?: string
}) {
  const documents = kycDocuments(kyc)
  const numbers = registrationNumbers(kyc)
  const unmatched = numbers.filter(
    (number) => !documents.some((doc) => doc.label === number.proves)
  )
  const [viewing, setViewing] = useState<number | null>(null)
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set())

  const view = (index: number | null) => {
    setViewing(index)
    const doc = index === null ? undefined : documents[index]
    if (doc && safeUrl(doc.url))
      setOpened((current) => new Set(current).add(doc.label))
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Proof of business</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {documents.length > 0 && (
          <div className="grid gap-2">
            {documents.map((doc, index) => {
              const matched = numbers.filter(
                (number) => number.proves === doc.label
              )
              return (
                <DocumentRow
                  key={doc.label}
                  document={doc}
                  opened={opened.has(doc.label)}
                  onView={() => {
                    view(index)
                  }}
                >
                  {matched.length > 0 && (
                    <RegistrationList numbers={matched} stacked />
                  )}
                </DocumentRow>
              )
            })}
          </div>
        )}
        {unmatched.length > 0 && (
          <RegistrationList numbers={unmatched} stacked />
        )}
        {!documents.length && !numbers.length && (
          <p className="text-sm text-muted-foreground">No proof submitted.</p>
        )}
      </CardContent>
      <DocumentViewerDialog
        documents={documents}
        index={viewing}
        onIndexChange={view}
        aside={
          <RegistrationList
            numbers={numbers}
            lead={[
              { label: "Company name", value: kyc.company_name },
              { label: "Address", value: kyc.company_address },
            ]}
            stacked
          />
        }
      />
    </Card>
  )
}
