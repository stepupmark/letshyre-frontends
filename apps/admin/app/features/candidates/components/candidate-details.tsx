import { Copyable } from "@/components/copyable"
import { DetailList } from "@/components/detail-list"
import { SectionCard } from "@/components/section-card"
import { SensitiveValue } from "@/components/sensitive-value"
import { formatDate, formatLpa } from "@/lib/format"

import type { CandidateProfile } from "../schemas/candidates.schema"

function years(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return null
  return `${value} ${Number(value) === 1 ? "year" : "years"}`
}

export function CandidateDetails({ profile }: { profile: CandidateProfile }) {
  return (
    <>
      <SectionCard title="Personal">
        <DetailList
          items={[
            {
              label: "Email",
              wide: true,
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
            { label: "Address", value: profile.address, wide: true },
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
              label: "Total experience",
              value: years(profile.total_experience_years),
            },
            { label: "Current CTC", value: formatLpa(profile.current_ctc) },
            { label: "Expected CTC", value: formatLpa(profile.expected_ctc) },
            { label: "Desired CTC", value: formatLpa(profile.desired_ctc) },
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
    </>
  )
}
