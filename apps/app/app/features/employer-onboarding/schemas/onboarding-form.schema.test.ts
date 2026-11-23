import { describe, expect, it } from "vitest"

import { makeSchema, type Messages } from "./onboarding-form.schema"

// each message is its own key, so the test can tell which one fired
const { schema } = makeSchema(
  new Proxy({} as Messages, { get: (_, key) => String(key) })
)

const LEGAL = [
  "company_registration_number",
  "pan_number",
  "gst_number",
  "address_line",
  "address_city",
  "address_state",
  "address_pin",
]

// the form always holds strings; documents aren't picked yet on this step
const EMPTY = {
  company_name: "",
  company_website: "",
  official_email: "",
  company_industry: "",
  linkedin_url: "",
  company_description: "",
}

const messages = (values: Record<string, string>) => {
  const result = schema.safeParse({ ...EMPTY, ...values })
  if (result.success) return {}
  return Object.fromEntries(
    result.error.issues
      .filter((issue) => LEGAL.includes(String(issue.path[0])))
      .toReversed()
      .map((issue) => [issue.path.join("."), issue.message])
  )
}

const legal = {
  company_registration_number: "U72900TG2024PTC123456",
  pan_number: "ABCDE1234F",
  gst_number: "36ABCDE1234F1Z5",
  address_line: "12 Hitech City",
  address_city: "Hyderabad",
  address_state: "Telangana",
  address_pin: "500081",
}

describe("onboarding legal step", () => {
  it("asks for a value when a field is empty, not for its format", () => {
    expect(
      messages({
        company_registration_number: "",
        pan_number: "",
        gst_number: "",
        address_line: "  ",
        address_city: "",
        address_state: "",
        address_pin: "",
      })
    ).toEqual({
      company_registration_number: "registrationRequired",
      pan_number: "panRequired",
      gst_number: "gstRequired",
      address_line: "addressRequired",
      address_city: "cityRequired",
      address_state: "stateRequired",
      address_pin: "pinRequired",
    })
  })

  it("wants the GSTIN to carry the PAN", () => {
    expect(messages(legal)).toEqual({})
    expect(messages({ ...legal, pan_number: "ABCDE1234G" })).toEqual({
      gst_number: "gstPan",
    })
  })
})
