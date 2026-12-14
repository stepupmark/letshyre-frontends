import { xhrUpload } from "@workspace/api"
import { beforeEach, expect, it, vi } from "vitest"

import type { Values } from "../schemas/onboarding-form.schema"
import { submitKyc } from "./employer-onboarding.service"

vi.mock("@/lib/api", () => ({ api: {} }))
vi.mock("@workspace/api", async (original) => ({
  ...(await original<object>()),
  xhrUpload: vi.fn(() => Promise.resolve({ data: {} })),
}))

const certificate = new File(["%PDF-1.4"], "coi.pdf", {
  type: "application/pdf",
})

const values: Values = {
  company_logo: new File(["png"], "logo.png", { type: "image/png" }),
  company_name: "Acme Labs",
  company_website: "https://acme.example.com",
  official_email: "hr@acme.example.com",
  company_industry: "Information technology",
  linkedin_url: "https://www.linkedin.com/company/acme",
  company_description: "",
  kyc_document_type: "",
  gst_certificate: undefined,
  registration_certificate: certificate,
  udyam_number: "udyam ts 02 0001234",
  address_line: "1 Hitech City",
  address_city: "Hyderabad",
  address_state: "Telangana",
  address_pin: "500081",
}

const sent = async (choice: Values["kyc_document_type"]) => {
  await submitKyc({ ...values, kyc_document_type: choice }, () => undefined)
  const call = vi.mocked(xhrUpload).mock.lastCall
  if (!call) throw new Error("nothing was sent")
  return call[2]
}

beforeEach(() => {
  vi.clearAllMocks()
})

it("names a certificate of incorporation and sends only its file", async () => {
  const form = await sent("incorporation")
  expect(form.get("business_proof_type")).toBe("certificate_of_incorporation")
  expect(form.get("registration_certificate")).toBeInstanceOf(File)
  expect(form.has("udyam_number")).toBe(false)
})

it("names a Udyam registration and sends only its number", async () => {
  const form = await sent("udyam")
  expect(form.get("business_proof_type")).toBe("udyam_registration_number")
  expect(form.get("udyam_number")).toBe("UDYAM-TS-02-0001234")
  expect(form.has("registration_certificate")).toBe(false)
})
