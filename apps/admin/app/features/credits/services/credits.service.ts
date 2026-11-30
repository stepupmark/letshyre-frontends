import { apiPath, parseWith } from "@workspace/api"

import { api } from "@/lib/api"

import { creditResponseSchema } from "../schemas/credits.schema"

export const creditsService = {
  async get(signal?: AbortSignal) {
    const data = await api.get("finances/v1/credits_managment/", {
      signal,
    })
    return parseWith(creditResponseSchema, data).data
  },

  async updatePrice(id: string, price: string) {
    const data = await api.put(
      apiPath`finances/v1/credits_managment_detail/${id}/`,
      { credit_value: price }
    )
    return parseWith(creditResponseSchema, data).data
  },
}
