import { Link, useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { safeUrl } from "@workspace/api"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Separator } from "@workspace/ui/components/separator"

import { DetailList } from "@/components/detail-list"
import { DetailPage } from "@/components/detail-page"
import { EmptyState } from "@/components/feedback/empty-state"
import { CompanyCard, RegistrationCard } from "@/components/company-kyc-details"
import { DocumentList } from "@/components/document-viewer"
import { CompanyAvatar, KycStatusBadge } from "@/components/kyc-status-badge"
import { Copyable } from "@/components/copyable"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { kycDocuments, type CompanyKyc } from "@/lib/company-kyc"
import { formatDate, formatNumber } from "@/lib/format"

import { employersQueries } from "../queries/employers.queries"

function DocumentsCard({ kyc }: { kyc: CompanyKyc }) {
  const documents = kycDocuments(kyc)
  const uploaded = documents.filter((doc) => safeUrl(doc.url)).length

  return (
    <Card>
      <CardHeader>
        <CardTitle>Documents</CardTitle>
        <CardDescription className="tabular-nums">
          {uploaded} of {documents.length} uploaded
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DocumentList documents={documents} className="sm:grid-cols-2" />
      </CardContent>
    </Card>
  )
}

function JobCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold tabular-nums">
        {formatNumber(value)}
      </dd>
    </div>
  )
}

export function EmployerProfilePage() {
  const { id = "" } = useParams()
  const employer = useQuery(employersQueries.detail(id))
  useDocumentTitle(
    employer.data &&
      `${employer.data.employer_kyc?.company_name || employer.data.user_name || "Employer"} · Employers`
  )

  const data = employer.data
  const kyc = data?.employer_kyc

  return (
    <DetailPage
      back={{ to: "/dashboard/employers", label: "Employers" }}
      query={employer}
      ready={Boolean(data)}
      title={kyc?.company_name || data?.user_name || "Employer"}
      media={
        <CompanyAvatar
          name={kyc?.company_name ?? data?.user_name}
          logo={kyc?.company_logo}
          className="size-16"
        />
      }
      meta={
        <>
          <KycStatusBadge status={kyc?.kyc_status} />
          <span>
            {kyc?.created_at
              ? `KYC submitted ${formatDate(kyc.created_at)}`
              : "KYC not submitted yet"}
          </span>
        </>
      }
      actions={
        kyc &&
        kyc.kyc_status !== "Verified" && (
          <Button
            nativeButton={false}
            render={<Link to={`/dashboard/kyc/${kyc.id}`} />}
          >
            Review KYC
          </Button>
        )
      }
    >
      {data && (
        <div className="grid items-start gap-4 xl:grid-cols-3">
          <div className="grid gap-4 xl:col-span-2">
            {kyc ? (
              <>
                <CompanyCard kyc={kyc} showIndustry={false} />
                <DocumentsCard kyc={kyc} />
              </>
            ) : (
              <Card>
                <CardContent>
                  <EmptyState
                    title="No company details"
                    description="This employer hasn't completed KYC."
                  />
                </CardContent>
              </Card>
            )}
          </div>
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Account</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="grid grid-cols-2 gap-4">
                  <JobCount
                    label="Jobs posted"
                    value={data.total_jobs_posted}
                  />
                  <JobCount label="Open jobs" value={data.open_jobs_posted} />
                </dl>
                <Separator />
                <DetailList
                  items={[
                    { label: "Name", value: data.user_name, wide: true },
                    {
                      label: "Email",
                      value: <Copyable value={data.email} label="Email" />,
                      wide: true,
                    },
                    { label: "Role", value: data.role, wide: true },
                  ]}
                />
              </CardContent>
            </Card>
            {kyc && <RegistrationCard kyc={kyc} stacked />}
          </div>
        </div>
      )}
    </DetailPage>
  )
}
