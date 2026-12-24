import { type ReactNode, useId } from "react"

import { Section, SectionHeader } from "@/components/section"

/** A band with its heading beside the content on large screens. */
export function DownloadSection({
  id,
  title,
  aside,
  children,
}: {
  id?: string
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  const titleId = useId()

  return (
    <Section
      id={id}
      aria-labelledby={titleId}
      className="border-b py-12 last:border-b-0 sm:py-16"
    >
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-12">
        <div className="flex flex-col gap-4">
          <SectionHeader
            id={titleId}
            title={
              <span className="long-words:lg:inline-block long-words:lg:text-2xl">
                {title}
              </span>
            }
          />
          {aside}
        </div>
        <div className="lg:col-span-2">{children}</div>
      </div>
    </Section>
  )
}
