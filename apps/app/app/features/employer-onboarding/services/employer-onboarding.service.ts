import { payloadOf, xhrUpload } from "@workspace/api"

import { api } from "@/lib/api"
import {
  BUSINESS_PROOF,
  BUSINESS_PROOF_TYPE,
  formatUdyam,
} from "@/lib/company-ids"
import { joinAddress } from "@/lib/address"

import type { Values } from "../schemas/onboarding-form.schema"

/** Everything in one multipart PATCH, with only the proof that was chosen. */
export async function submitKyc(
  values: Values,
  onProgress: (fraction: number) => void
) {
  const {
    address_line: _line,
    address_city: _city,
    address_state: _state,
    address_pin: _pin,
    gst_certificate,
    registration_certificate,
    udyam_number,
    kyc_document_type: choice,
    ...rest
  } = values
  const form = new FormData()
  for (const [key, value] of Object.entries(rest)) form.append(key, value)
  if (choice) form.append("business_proof_type", BUSINESS_PROOF_TYPE[choice])
  const proof =
    choice &&
    {
      gst_certificate,
      registration_certificate,
      udyam_number: formatUdyam(udyam_number),
    }[BUSINESS_PROOF[choice]]
  if (choice && proof) form.append(BUSINESS_PROOF[choice], proof)
  form.append("company_address", joinAddress(values))
  return payloadOf(
    await xhrUpload(api, "user/v1/employer_kyc/", form, {
      method: "PATCH",
      onProgress,
    })
  )
}
