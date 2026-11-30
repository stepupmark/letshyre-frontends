import { apiPath, parseWith } from "@workspace/api"

import { api } from "@/lib/api"
import type { KycStatus } from "@/lib/company-kyc"

import {
  kycDetailResponseSchema,
  kycListResponseSchema,
} from "../schemas/kyc.schema"

const detailUrl = (id: string) =>
  apiPath`user/v1/admin_kyc_management_detail/${id}/`

export const kycService = {
  async list(page: number, status: KycStatus, signal?: AbortSignal) {
    const data = await api.get("user/v1/admin_kyc_management/", {
      query: { page, kyc_status: status },
      signal,
    })
    return parseWith(kycListResponseSchema, data).data
  },

  async detail(id: string, signal?: AbortSignal) {
    const data = await api.get(detailUrl(id), { signal })
    return parseWith(kycDetailResponseSchema, data).data
  },

  async review(
    id: string,
    status: Exclude<KycStatus, "Pending">,
    remarks = ""
  ) {
    // empty remarks go as a space, which the API has always been sent
    await api.patch(detailUrl(id), {
      kyc_status: status,
      verification_remarks: remarks || " ",
    })
  },
}
