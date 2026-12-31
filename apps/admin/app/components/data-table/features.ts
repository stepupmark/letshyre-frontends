import {
  columnVisibilityFeature,
  tableFeatures,
  type CellData,
  type Column,
  type ColumnDef,
  type RowData,
  type Table,
  type TableFeatures,
} from "@tanstack/react-table"

/* eslint-disable @typescript-eslint/no-unused-vars -- must match the library's signature */
declare module "@tanstack/react-table" {
  interface ColumnMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
    TValue extends CellData = CellData,
  > {
    align?: "end"
    /** "low" hides the column below the `lg` breakpoint. */
    priority?: "low"
    width?: number
    /** Column name for the view menu when `header` isn't text. */
    label?: string
  }
}
/* eslint-enable @typescript-eslint/no-unused-vars */

export const dataTableFeatures = tableFeatures({
  columnVisibilityFeature,
})

type Features = typeof dataTableFeatures

export type DataTableColumn<T extends RowData> = ColumnDef<Features, T>
export type DataTableInstance<T extends RowData> = Table<Features, T>
export type DataTableColumnInstance<T extends RowData> = Column<Features, T>
