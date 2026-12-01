import { safeUrl } from "@workspace/api"
import { useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"

import { DetailPage } from "@/components/detail-page"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { initials } from "@/lib/format"

import { candidatesQueries } from "../queries/candidates.queries"
import { CandidateDetails } from "./candidate-details"
import { CandidateHistory } from "./candidate-history"

export function CandidateProfilePage() {
  const { id = "" } = useParams()
  const profile = useQuery(candidatesQueries.profile(id))
  useDocumentTitle(
    profile.data && `${profile.data.name || "Unnamed candidate"} · Candidates`
  )
  const data = profile.data

  return (
    <DetailPage
      back={{ to: "/dashboard/candidates", label: "Candidates" }}
      query={profile}
      ready={Boolean(data)}
      title={data?.name || "Unnamed candidate"}
      media={
        <Avatar className="size-14">
          <AvatarImage src={safeUrl(data?.profile_photo) ?? undefined} alt="" />
          <AvatarFallback className="text-foreground">
            {initials(data?.name)}
          </AvatarFallback>
        </Avatar>
      }
      meta={[data?.role, `${data?.profile_completion_score}% complete`]
        .filter(Boolean)
        .join(" · ")}
    >
      {data && (
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="grid h-fit gap-4 xl:col-span-2">
            <CandidateHistory profile={data} />
          </div>
          <div className="grid h-fit gap-4">
            <CandidateDetails profile={data} />
          </div>
        </div>
      )}
    </DetailPage>
  )
}
