import { DocumentList } from "@/components/document-list"
import { SectionCard } from "@/components/section-card"

import type { CandidateProfile } from "../schemas/candidates.schema"

export function CandidateDocuments({ profile }: { profile: CandidateProfile }) {
  const documents = [
    { label: "Resume", url: profile.resume },
    { label: "Resignation letter", url: profile.resignation_letter },
    { label: "Experience letter", url: profile.experience_letter },
    { label: "Current offer letter", url: profile.present_offer },
    { label: "Notice period proof", url: profile.notice_period_prof },
  ]
  const uploaded = documents.filter(({ url }) => url)
  const missing = documents.filter(({ url }) => !url)

  return (
    <SectionCard title="Documents">
      <div className="space-y-3">
        {uploaded.length > 0 && (
          <DocumentList
            documents={uploaded}
            className="sm:grid-cols-2 xl:grid-cols-3"
          />
        )}
        {missing.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Not uploaded:{" "}
            {missing.map(({ label }) => label.toLowerCase()).join(", ")}
          </p>
        )}
      </div>
    </SectionCard>
  )
}
