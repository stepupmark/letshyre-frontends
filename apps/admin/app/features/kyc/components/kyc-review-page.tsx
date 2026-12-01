import { useState } from "react"
import { useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { Check, X } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"

import {
  DocumentViewer,
  DocumentViewerDialog,
} from "@/components/document-viewer"
import { ConfirmDialog } from "@/components/feedback/confirm-dialog"
import { DetailPage } from "@/components/detail-page"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { useMediaQuery } from "@/hooks/use-media-query"
import { formatDate } from "@/lib/format"
import { kycDocuments } from "@/lib/company-kyc"
import { useSearchState } from "@/lib/search-params"
import { CompanyCard, RegistrationCard } from "@/components/company-kyc-details"
import { CompanyAvatar, KycStatusBadge } from "@/components/kyc-status-badge"

import { useApproveKyc } from "../mutations/use-review-kyc"
import { kycQueries } from "../queries/kyc.queries"
import { readKycReviewParams } from "../search-params"
import { RejectKycDialog } from "./reject-kyc-dialog"

// below this the details and documents become tabs, so neither is a long scroll away
const WIDE = "(min-width: 1024px)"

export function KycReviewPage() {
  const { id = "" } = useParams()
  const kyc = useQuery(kycQueries.detail(id))
  useDocumentTitle(
    kyc.data && `${kyc.data.company_name || "Unnamed company"} · KYC`
  )
  const approve = useApproveKyc()
  const wide = useMediaQuery(WIDE)
  const [{ view }, setParams] = useSearchState(readKycReviewParams)
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [documentIndex, setDocumentIndex] = useState(0)
  const [expanded, setExpanded] = useState<number | null>(null)

  const record = kyc.data
  const name = record?.company_name || "this company"
  const status = record?.kyc_status ?? "Pending"
  const documents = record ? kycDocuments(record) : []

  const decision = status !== "Verified" && (
    <>
      {status === "Pending" && (
        <Button
          variant="outline"
          onClick={() => {
            setRejectOpen(true)
          }}
        >
          <X /> Reject
        </Button>
      )}
      <Button
        onClick={() => {
          setApproveOpen(true)
        }}
      >
        <Check /> Approve
      </Button>
    </>
  )

  const details = record && (
    <div className="grid gap-4">
      <CompanyCard kyc={record} />
      <RegistrationCard kyc={record} />
    </div>
  )
  const viewer = (
    <DocumentViewer
      documents={documents}
      index={documentIndex}
      onIndexChange={setDocumentIndex}
      onExpand={() => {
        setExpanded(documentIndex)
      }}
      className="h-[70svh] lg:sticky lg:top-20 lg:h-[calc(100svh-7rem)]"
    />
  )

  return (
    <DetailPage
      back={{ to: "/dashboard/kyc", label: "KYC requests" }}
      query={kyc}
      ready={Boolean(record)}
      title={record?.company_name || "Unnamed company"}
      media={
        <CompanyAvatar
          name={record?.company_name}
          logo={record?.company_logo}
          className="size-14"
        />
      }
      meta={
        <>
          <KycStatusBadge status={status} />
          <span>Submitted {formatDate(record?.created_at)}</span>
        </>
      }
      actions={wide && decision}
    >
      {status === "Rejected" && record?.verification_remarks?.trim() && (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Rejected</AlertTitle>
          <AlertDescription>{record.verification_remarks}</AlertDescription>
        </Alert>
      )}

      {wide ? (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          {details}
          {viewer}
        </div>
      ) : (
        <Tabs
          value={view}
          onValueChange={(next) => {
            setParams({ view: next === "details" ? null : String(next) })
          }}
        >
          <div className="sticky top-14 z-20 -mx-4 mb-4 flex items-center justify-between gap-2 border-b bg-background px-4 py-2 md:-mx-6 md:px-6">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            {decision && <div className="flex gap-2">{decision}</div>}
          </div>
          <TabsContent value="details">{details}</TabsContent>
          <TabsContent value="documents">{viewer}</TabsContent>
        </Tabs>
      )}

      <DocumentViewerDialog
        documents={documents}
        index={expanded}
        onIndexChange={(index) => {
          setExpanded(index)
          if (index !== null) setDocumentIndex(index)
        }}
      />

      {record && (
        <>
          <ConfirmDialog
            open={approveOpen}
            onOpenChange={setApproveOpen}
            title={`Approve ${name}?`}
            description="Check every document first. The employer can start posting jobs and unlocking candidates right away."
            confirmLabel="Approve"
            pending={approve.isPending}
            onConfirm={() => {
              approve.mutate(record.id, {
                onSuccess: () => {
                  setApproveOpen(false)
                },
              })
            }}
          />
          <RejectKycDialog
            kycId={record.id}
            companyName={name}
            open={rejectOpen}
            onOpenChange={setRejectOpen}
          />
        </>
      )}
    </DetailPage>
  )
}
