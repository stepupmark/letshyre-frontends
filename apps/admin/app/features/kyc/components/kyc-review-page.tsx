import { ErrorAlert } from "@workspace/blocks/error-alert"
import { useState } from "react"
import { Link, useLocation, useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Check, X } from "lucide-react"
import { AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"

import { CompanyCard } from "@/components/company-kyc-details"
import { ConfirmDialog } from "@/components/feedback/confirm-dialog"
import { DetailPage } from "@/components/detail-page"
import { CompanyAvatar, KycStatusBadge } from "@/components/kyc-status-badge"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { hasKycProof, reviewerName } from "@/lib/company-kyc"
import { formatDate, waitingText } from "@/lib/format"

import { useApproveKyc } from "../mutations/use-review-kyc"
import { kycQueries } from "../queries/kyc.queries"
import { ProofCard } from "./proof-card"
import { RejectKycDialog } from "./reject-kyc-dialog"

export function KycReviewPage() {
  const { id = "" } = useParams()
  // keyed so the next request starts with nothing revealed, opened or decided
  return <KycReview key={id} id={id} />
}

function KycReview({ id }: { id: string }) {
  const state: unknown = useLocation().state
  const kyc = useQuery(kycQueries.detail(id))
  useDocumentTitle(
    kyc.data && `${kyc.data.company_name || "Unnamed company"} · KYC`
  )
  const approve = useApproveKyc()
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [decided, setDecided] = useState(false)
  const pending = useQuery({
    ...kycQueries.list(1, "Pending"),
    enabled: decided,
  })
  const next = decided
    ? pending.data?.results.find((request) => request.id !== id)
    : undefined

  const record = kyc.data
  const name = record?.company_name || "this company"
  const status = record?.kyc_status ?? "Pending"
  const reviewer = status === "Pending" ? null : reviewerName(record)

  return (
    <DetailPage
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
          <span>
            Submitted {formatDate(record?.created_at)}
            {status === "Pending" &&
              record?.created_at &&
              ` · ${waitingText(record.created_at)}`}
            {reviewer &&
              ` · ${status === "Verified" ? "Approved" : "Rejected"} by ${reviewer}`}
          </span>
        </>
      }
      actions={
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
          {status !== "Verified" && (
            <Button
              variant={next ? "outline" : "default"}
              onClick={() => {
                setApproveOpen(true)
              }}
            >
              <Check /> Approve
            </Button>
          )}
          {next && (
            <Button
              nativeButton={false}
              render={<Link to={`/dashboard/kyc/${next.id}`} state={state} />}
            >
              Next pending request <ArrowRight />
            </Button>
          )}
        </>
      }
    >
      {status === "Rejected" && record?.verification_remarks?.trim() && (
        <ErrorAlert className="mb-4">
          <AlertTitle>Rejected</AlertTitle>
          <AlertDescription>{record.verification_remarks}</AlertDescription>
        </ErrorAlert>
      )}

      {record && (
        <div className="grid items-start gap-4 xl:grid-cols-3">
          <ProofCard kyc={record} className="xl:order-last" />
          <div className="xl:col-span-2">
            <CompanyCard kyc={record} />
          </div>
        </div>
      )}

      {record && (
        <>
          <ConfirmDialog
            open={approveOpen}
            onOpenChange={setApproveOpen}
            title={`Approve ${name}?`}
            description={`${
              hasKycProof(record)
                ? "Check the proof first."
                : "No proof of business was submitted."
            } Once approved, the employer can post jobs and unlock candidates right away.`}
            confirmLabel="Approve"
            pending={approve.isPending}
            onConfirm={() => {
              approve.mutate(record.id, {
                onSuccess: () => {
                  setApproveOpen(false)
                  setDecided(true)
                },
              })
            }}
          />
          <RejectKycDialog
            kycId={record.id}
            companyName={name}
            open={rejectOpen}
            onOpenChange={setRejectOpen}
            onRejected={() => {
              setDecided(true)
            }}
          />
        </>
      )}
    </DetailPage>
  )
}
