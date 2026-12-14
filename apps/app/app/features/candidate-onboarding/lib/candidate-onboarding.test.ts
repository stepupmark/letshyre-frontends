import { expect, it } from "vitest"

import type { Values } from "../schemas/onboarding-form.schema"
import type { Resume } from "../types"
import { profileForm, yearsOf } from "./candidate-onboarding"

const job = (duration: string) => ({
  role: "",
  company: "",
  description: "",
  duration,
})

it("adds up years and months across jobs, ignoring what it can't read", () => {
  expect(
    yearsOf([job("2 years 6 months"), job("1 Year"), job("8 months")])
  ).toBeCloseTo(4.17, 2)
  expect(yearsOf([job("Jan 2020 – Present")])).toBe(0)
})

it("sends the relieving or offer letter only with a proof type", () => {
  const offer = new File(["%PDF"], "offer.pdf", { type: "application/pdf" })
  const values: Values = {
    gender: "Female",
    dob: "1995-01-01",
    aadhar_number: "234567890124",
    address_line: "",
    address_city: "Kochi",
    address_state: "",
    address_pin: "",
    profile_photo: new File([""], "photo.jpg"),
    present_or_last_working_company: "Acme",
    last_day_of_working: "2026-11-30",
    current_ctc: "8",
    expected_ctc: "9",
    desired_ctc: "10",
    preferred_industry: "IT",
    preferred_locations: [],
    resignation_letter: null,
    experience_letter: null,
    notice_period_proof_type: "",
    present_offer: offer,
  }
  const resume = {
    file: new File([""], "resume.pdf"),
    resumeId: "1",
    role: "Developer",
    otherReason: "",
    review: {
      skills: [],
      education: [],
      experience: [],
      projects: [],
      certifications: [],
    },
  } as unknown as Resume

  expect(profileForm(values, resume).has("notice_period_prof")).toBe(false)
  const sent = profileForm(
    { ...values, notice_period_proof_type: "Offer Letter" },
    resume
  )
  expect(sent.get("notice_period_prof")).toBeInstanceOf(File)
  expect(sent.get("notice_period_prof_type")).toBe("Offer Letter")
  expect(sent.has("present_offer")).toBe(false)
})
