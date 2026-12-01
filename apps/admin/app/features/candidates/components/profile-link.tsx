import type { ComponentProps } from "react"
import { Link, useLocation } from "react-router"

export function ProfileLink({
  id,
  ...props
}: Omit<ComponentProps<typeof Link>, "to"> & { id: string }) {
  const { search } = useLocation()
  return (
    <Link
      to={`/dashboard/candidates/${id}`}
      state={{ listSearch: search }}
      {...props}
    />
  )
}
