import { z } from "zod"

export const makeMemberSchema = (
  m: { name: string; email: string },
  password: z.ZodType<string, string>
) =>
  z.object({
    full_name: z.string().trim().min(2, m.name).max(100, m.name),
    email: z.email(m.email),
    password,
  })
export type MemberValues = z.infer<ReturnType<typeof makeMemberSchema>>
