import { z } from "zod"

export const envelope = <T extends z.ZodType>(data: T) =>
  z.object({
    success: z.boolean().optional(),
    message: z.string().optional(),
    data,
  })

export const paginated = <T extends z.ZodType>(item: T) =>
  z.object({
    count: z.number(),
    total_pages: z.number(),
    current_page: z.number(),
    page_size: z.number().optional(),
    next: z.string().nullish(),
    previous: z.string().nullish(),
    results: z.array(item),
  })

export const id = z.union([z.string(), z.number()]).transform(String)

export const text = z.string().nullish()

export const num = z.number().nullish()

export const list = <T extends z.ZodType>(item: T) =>
  z
    .array(item)
    .nullish()
    .transform((value) => value ?? [])

export const count = num.transform((value) => value ?? 0)
