/** Tab-separated lines, so a spreadsheet reads like pasted text. Only text cells can hold a name or an email. */
export const rowsToText = (rows: readonly (readonly unknown[])[]) =>
  rows
    .map((row) =>
      row
        .map((cell) =>
          typeof cell === "string" ? cell.replace(/\s+/g, " ") : ""
        )
        .join("\t")
    )
    .join("\n")

const isSpreadsheet = (file: File) => file.name.toLowerCase().endsWith(".xlsx")

/** Text of a .csv or .txt file, or the first sheet of an .xlsx file. */
export async function readRecipientFile(file: File) {
  if (!isSpreadsheet(file)) return file.text()
  // the browser build reads in a blob: worker, which the CSP blocks
  const { readSheet } = await import("read-excel-file/universal")
  return rowsToText(await readSheet(file))
}
