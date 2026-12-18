import type { ReactNode } from "react"

import { useAppLinks } from "@/hooks/use-app-links"

export function RegisterLink({ children }: { children?: ReactNode }) {
  const links = useAppLinks()
  return (
    <a href={links.candidateRegister} className="text-link">
      {children}
    </a>
  )
}
