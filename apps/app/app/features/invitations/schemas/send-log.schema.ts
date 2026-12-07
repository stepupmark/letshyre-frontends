import { paginated, unwrap } from "@workspace/api"
import { z } from "zod"

const sendLogSchema = z.looseObject({
  id: z.string(),
  email: z.string(),
  subject: z.string(),
  template_name: z.string().nullish(),
  // kept a string so a status the backend adds later shows instead of failing the page
  otp_status: z.string(),
  error_detail: z.string().nullish(),
  created_at: z.string(),
})

export type SendLog = z.infer<typeof sendLogSchema>

export const parseSendLogPage = unwrap(paginated(sendLogSchema))
