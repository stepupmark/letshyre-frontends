import type { ComponentProps } from "react"
import { Link, useLocation } from "react-router"

export function ListLink(props: ComponentProps<typeof Link>) {
  const { search } = useLocation()
  return <Link state={{ listSearch: search }} {...props} />
}
