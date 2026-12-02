import { payloadOf, xhrUpload } from "@workspace/api"

import { api } from "@/lib/api"
import { formatUdyam } from "@/lib/company-ids"
import { joinAddress } from "@/lib/address"

import { PROOF, type Values } from "../schemas/onboarding-form.schema"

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
    ...rest
  } = values
  const form = new FormData()
  for (const [key, value] of Object.entries(rest)) form.append(key, value)
  const choice = values.kyc_document_type
  const proof =
    choice &&
    {
      gst_certificate,
      registration_certificate,
      udyam_number: formatUdyam(udyam_number),
    }[PROOF[choice]]
  if (choice && proof) form.append(PROOF[choice], proof)
  form.append("company_address", joinAddress(values))
  return payloadOf(
    await xhrUpload(api, "user/v1/employer_kyc/", form, {
      method: "PATCH",
      onProgress,
    })
  )
}
