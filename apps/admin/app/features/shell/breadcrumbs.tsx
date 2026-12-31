import { Fragment } from "react"
import { Link, useMatches } from "react-router"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb"

import { useListSearch } from "@/hooks/use-list-search"

interface RouteHandle {
  breadcrumb?: string
  /** For flat detail routes whose list page isn't a parent match. */
  parent?: { label: string; path: string }
}

interface Crumb {
  label: string
  path: string
}

export function Breadcrumbs() {
  const listSearch = useListSearch()
  const crumbs = useMatches().flatMap((match): Crumb[] => {
    const handle = match.handle as RouteHandle | undefined
    if (!handle?.breadcrumb) return []
    const own = { label: handle.breadcrumb, path: match.pathname }
    return handle.parent ? [handle.parent, own] : [own]
  })

  if (!crumbs.length) return null

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((crumb, index) => (
          <Fragment key={crumb.path}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem
              className={index < crumbs.length - 1 ? "shrink-0" : "min-w-0"}
            >
              {index < crumbs.length - 1 ? (
                <BreadcrumbLink
                  className="text-brand-text underline-offset-4 hover:text-brand-text hover:underline"
                  render={
                    <Link
                      to={
                        index === crumbs.length - 2
                          ? `${crumb.path}${listSearch}`
                          : crumb.path
                      }
                    />
                  }
                >
                  {crumb.label}
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage className="truncate">
                  {crumb.label}
                </BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
