import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useLocation } from "react-router"
import {
  FlexRender,
  functionalUpdate,
  useTable,
  type RowData,
  type ColumnVisibilityState,
} from "@tanstack/react-table"
import { HttpError } from "@workspace/api"
import { cn } from "@workspace/ui/lib/utils"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import { useHotkey } from "@/hooks/use-hotkey"
import { useStoredState } from "@/hooks/use-stored-state"

import { DataTableCell, DataTableHead } from "./data-table-cell"
import { DataTablePagination } from "./data-table-pagination"
import { DataTableViewOptions, type Density } from "./data-table-view-options"
import { dataTableFeatures, type DataTableColumn } from "./features"
import { SavedViews } from "./saved-views"

/** The parts of a paged list query the table draws. */
interface ListQuery<TData> {
  data:
    | {
        results: TData[]
        count: number
        total_pages: number
        current_page: number
      }
    | undefined
  isPending: boolean
  isPlaceholderData: boolean
  error: unknown
  refetch: () => unknown
}

interface DataTableProps<TData extends RowData> {
  columns: DataTableColumn<TData>[]
  query: ListQuery<TData>
  getRowId?: (row: TData) => string
  /** 1-based, matches the API. */
  page: number
  onPageChange: (page: number, options?: { replace: boolean }) => void
  empty?: ReactNode
  /** Search and filter controls; also turns on saved views. */
  filters?: ReactNode
  /** The filters in force, shown under the controls. */
  activeFilters?: ReactNode
}

const SKELETON_ROWS = 8

const EMPTY: never[] = []

/** The page to show instead when `page` has no rows left, or null when it's fine. */
function pageToShow(page: number, query: ListQuery<unknown>) {
  if (page <= 1 || query.isPlaceholderData) return null
  if (query.error instanceof HttpError && query.error.status === 404)
    return query.data ? page - 1 : 1
  if (query.data && !query.data.results.length)
    return Math.max(1, Math.min(page - 1, query.data.total_pages))
  return null
}

export function DataTable<TData extends RowData>({
  columns,
  query,
  getRowId,
  page,
  onPageChange,
  empty,
  filters,
  activeFilters,
}: DataTableProps<TData>) {
  const { error, isPlaceholderData } = query
  const data = query.data?.results
  const redirect = pageToShow(page, query)
  const goTo = useEffectEvent(onPageChange)
  useEffect(() => {
    if (redirect !== null) goTo(redirect, { replace: true })
  }, [redirect])

  const { pathname } = useLocation()
  const storageKey = `table:${pathname}:${columns.map((column) => column.id).join(",")}`
  const [columnVisibility, setColumnVisibility] =
    useStoredState<ColumnVisibilityState>(`${storageKey}:columns`, {})
  const [density, setDensity] = useStoredState<Density>(
    `${storageKey}:density`,
    "comfortable"
  )

  const table = useTable({
    features: dataTableFeatures,
    data: data ?? EMPTY,
    columns,
    ...(getRowId && { getRowId }),
    state: { columnVisibility },
    onColumnVisibilityChange: (updater) => {
      setColumnVisibility(functionalUpdate(updater, columnVisibility))
    },
  })

  const columnCount = table.getVisibleLeafColumns().length
  const rows = table.getRowModel().rows
  const bodyRef = useRef<HTMLTableSectionElement>(null)
  // the j/k cursor belongs to one set of rows
  const [cursor, setCursor] = useState({ data, index: -1 })
  const activeRow = cursor.data === data ? cursor.index : -1

  useEffect(() => {
    bodyRef.current?.rows[activeRow]?.scrollIntoView({ block: "nearest" })
  }, [activeRow])

  useHotkey(
    ["j", "k", "Enter"],
    (event) => {
      if (event.key === "Enter") {
        if (activeRow < 0 || (event.target as Element).closest("a, button"))
          return
        bodyRef.current?.rows[activeRow]
          ?.querySelector<HTMLElement>("a[href]")
          ?.click()
        return
      }
      event.preventDefault()
      const step = event.key === "j" ? 1 : -1
      setCursor({
        data,
        index: Math.min(Math.max(activeRow + step, 0), rows.length - 1),
      })
    },
    rows.length > 0
  )

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2">
      {filters}
      <div className="ms-auto flex items-center gap-2">
        {filters && <SavedViews />}
        <DataTableViewOptions
          table={table}
          density={density}
          onDensityChange={setDensity}
        />
      </div>
    </div>
  )

  if (error && !data && redirect === null)
    return (
      <div className="space-y-3">
        {toolbar}
        {activeFilters}
        <ErrorState
          error={error}
          onRetry={() => void query.refetch()}
          className="rounded-lg border"
        />
      </div>
    )

  const emptyState = empty ?? (
    <EmptyState
      title="No results"
      description="Nothing matches this view right now."
    />
  )

  const loading = redirect !== null || (query.isPending && !data)

  return (
    <div className="space-y-3">
      {toolbar}
      {activeFilters}
      <div className="overflow-hidden rounded-lg border">
        <Table
          className={cn(
            density === "compact" && "text-xs [&_td]:py-1 [&_th]:h-8"
          )}
        >
          <TableHeader className="bg-muted">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header, index) => (
                  <DataTableHead
                    key={header.id}
                    style={{ width: header.column.columnDef.meta?.width }}
                    meta={header.column.columnDef.meta}
                    index={index}
                  >
                    {header.isPlaceholder ? null : (
                      <FlexRender header={header} />
                    )}
                  </DataTableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody
            ref={bodyRef}
            aria-busy={isPlaceholderData}
            className="aria-busy:opacity-50"
          >
            {loading ? (
              Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <TableRow key={index}>
                  {table.getVisibleLeafColumns().map((column, cell) => (
                    <DataTableCell
                      key={column.id}
                      meta={column.columnDef.meta}
                      index={cell}
                    >
                      <Skeleton className="h-5 w-full" />
                    </DataTableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length ? (
              rows.map((row, index) => (
                <TableRow
                  key={row.id}
                  data-active={index === activeRow || undefined}
                  className="group/row hover:bg-muted data-active:bg-brand-muted"
                >
                  {row.getVisibleCells().map((cell, cellIndex) => (
                    <DataTableCell
                      key={cell.id}
                      meta={cell.column.columnDef.meta}
                      index={cellIndex}
                    >
                      <FlexRender cell={cell} />
                    </DataTableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columnCount} className="h-48 text-center">
                  {emptyState}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination
        page={page}
        shownPage={query.data?.current_page ?? page}
        pageCount={query.data?.total_pages ?? 1}
        totalCount={query.data?.count}
        rowCount={rows.length}
        onPageChange={onPageChange}
      />
    </div>
  )
}
