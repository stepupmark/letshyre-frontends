import { Link, useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

import { DetailList } from "@/components/detail-list"
import { DetailPage } from "@/components/detail-page"
import { EmptyState } from "@/components/feedback/empty-state"
import { CompanyKycDetails } from "@/components/company-kyc-details"
import { CompanyAvatar, KycStatusBadge } from "@/components/kyc-status-badge"
import { Copyable } from "@/components/copyable"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { formatDate, formatNumber } from "@/lib/format"

import { employersQueries } from "../queries/employers.queries"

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
          className="size-14"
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
            variant="outline"
            nativeButton={false}
            render={<Link to={`/dashboard/kyc/${kyc.id}`} />}
          >
            Review KYC
          </Button>
        )
      }
    >
      {data && (
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="grid gap-4 xl:col-span-2">
            {kyc ? (
              <CompanyKycDetails kyc={kyc} />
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
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Account</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailList
                items={[
                  { label: "Name", value: data.user_name },
                  {
                    label: "Email",
                    value: <Copyable value={data.email} label="Email" />,
                  },
                  {
                    label: "Phone",
                    value: (
                      <Copyable
                        value={data.phone_number}
                        label="Phone number"
                      />
                    ),
                  },
                  { label: "Role", value: data.role },
                  { label: "Job posts", value: formatNumber(data.job_posts) },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </DetailPage>
  )
}
