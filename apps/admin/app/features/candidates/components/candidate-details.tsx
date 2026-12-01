import { Copyable } from "@/components/copyable"
import { DetailList } from "@/components/detail-list"
import { DocumentList } from "@/components/document-viewer"
import { SectionCard } from "@/components/section-card"
import { SensitiveValue } from "@/components/sensitive-value"
import { TagList } from "@/components/tag-list"
import { formatCurrency, formatDate } from "@/lib/format"

import type { CandidateProfile } from "../schemas/candidates.schema"
import { Empty } from "./profile-sections"

export function CandidateDetails({ profile }: { profile: CandidateProfile }) {
  const documents = [
    { label: "Resume", url: profile.resume_url },
    { label: "Resignation letter", url: profile.resignation_letter },
    { label: "Experience letter", url: profile.experience_letter },
    { label: "Current offer letter", url: profile.present_offer },
    { label: "Notice period proof", url: profile.notice_period_prof },
  ]

  return (
    <>
      <SectionCard title="Personal">
        <DetailList
          items={[
            {
              label: "Email",
              value: <Copyable value={profile.email} label="Email" />,
            },
            {
              label: "Phone",
              value: (
                <Copyable value={profile.phone_number} label="Phone number" />
              ),
            },
            {
              label: "Date of birth",
              value: profile.dob && formatDate(profile.dob),
            },
            { label: "Gender", value: profile.gender },
            { label: "Location", value: profile.location },
            { label: "Address", value: profile.address },
            {
              label: "Aadhaar",
              value: (
                <SensitiveValue label="Aadhaar" value={profile.aadhar_number} />
              ),
            },
            { label: "Joined", value: formatDate(profile.created_at) },
          ]}
        />
      </SectionCard>

      <SectionCard title="Job preferences">
        <DetailList
          items={[
            { label: "Industry", value: profile.preferred_industry },
            {
              label: "Locations",
              value: profile.preferred_locations.join(", "),
            },
            {
              label: "Current CTC",
              value: profile.current_ctc && formatCurrency(profile.current_ctc),
            },
            {
              label: "Expected CTC",
              value:
                profile.expected_ctc && formatCurrency(profile.expected_ctc),
            },
            { label: "Notice period", value: profile.notice_period },
            {
              label: "Last company",
              value: profile.present_or_last_working_company,
            },
            {
              label: "Last working day",
              value:
                profile.last_day_of_working &&
                formatDate(profile.last_day_of_working),
            },
          ]}
        />
      </SectionCard>

      <SectionCard title="Skills">
        {profile.skills.length ? (
          <TagList items={profile.skills} />
        ) : (
          <Empty>No skills added.</Empty>
        )}
      </SectionCard>

      <SectionCard title="Documents">
        <DocumentList documents={documents} />
      </SectionCard>
    </>
  )
}
