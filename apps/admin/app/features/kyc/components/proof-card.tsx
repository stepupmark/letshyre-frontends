import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

import { RegistrationList } from "@/components/company-kyc-details"
import { DocumentList } from "@/components/document-viewer"
import {
  kycDocuments,
  kycDocumentType,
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
  const type = kycDocumentType(kyc)

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Proof of business</CardTitle>
        {type && <CardDescription>{type}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">
        {documents.length > 0 && <DocumentList documents={documents} />}
        {numbers.length > 0 && <RegistrationList kyc={kyc} stacked />}
        {!documents.length && !numbers.length && (
          <p className="text-sm text-muted-foreground">No proof submitted.</p>
        )}
      </CardContent>
    </Card>
  )
}
