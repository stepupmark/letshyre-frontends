import type { ReactNode } from "react"

export function DashboardSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight text-balance">
        {title}
      </h2>
      {children}
    </section>
  )
}
