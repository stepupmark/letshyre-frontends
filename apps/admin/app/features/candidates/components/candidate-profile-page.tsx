import { useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"

import { DetailPage } from "@/components/detail-page"
import { useDocumentTitle } from "@/hooks/use-document-title"

import { candidatesQueries } from "../queries/candidates.queries"
import { CandidateDetails } from "./candidate-details"
import { CandidateDocuments } from "./candidate-documents"
import { CandidateHistory } from "./candidate-history"
import { CandidatePhoto } from "./candidate-photo"

export function CandidateProfilePage() {
  const { id = "" } = useParams()
  const profile = useQuery(candidatesQueries.profile(id))
  useDocumentTitle(
    profile.data && `${profile.data.name || "Unnamed candidate"} · Candidates`
  )
  const data = profile.data

  return (
    <DetailPage
      query={profile}
      ready={Boolean(data)}
      title={data?.name || "Unnamed candidate"}
      media={
        data && <CandidatePhoto name={data.name} url={data.profile_photo} />
      }
      meta={
        data &&
        [data.role, data.location, `${data.profile_completion_score}% complete`]
          .filter(Boolean)
          .join(" · ")
      }
    >
      {data && (
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="xl:col-span-3">
            <CandidateDocuments profile={data} />
          </div>
          <div className="grid h-fit gap-4 xl:order-last">
            <CandidateDetails profile={data} />
          </div>
          <div className="grid h-fit gap-4 xl:col-span-2">
            <CandidateHistory profile={data} />
          </div>
        </div>
      )}
    </DetailPage>
  )
}
