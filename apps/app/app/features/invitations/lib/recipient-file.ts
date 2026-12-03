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

/** Excel's "Unicode text" export is UTF-16 and older Windows CSVs are Windows-1252; reading either as UTF-8 garbles every line. */
export function decodeText(bytes: Uint8Array) {
  const [a, b] = bytes
  if (a === 0xff && b === 0xfe) return new TextDecoder("utf-16le").decode(bytes)
  if (a === 0xfe && b === 0xff) return new TextDecoder("utf-16be").decode(bytes)
  if (a !== undefined && a !== 0 && b === 0)
    return new TextDecoder("utf-16le").decode(bytes)
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder("windows-1252").decode(bytes)
  }
}

export const SAMPLE_FILE = {
  name: "candidates.csv",
  href: `data:text/csv;charset=utf-8,${encodeURIComponent(
    "name,email\nJane Doe,jane@example.com\nJohn Smith,john@example.com\n"
  )}`,
}

export class ReaderUnavailable extends Error {}

const isSpreadsheet = (file: File) => file.name.toLowerCase().endsWith(".xlsx")

export async function readRecipientFile(file: File) {
  if (!isSpreadsheet(file))
    return decodeText(new Uint8Array(await file.arrayBuffer()))
  // the browser build reads in a blob: worker, which the CSP blocks
  const { readSheet } = await import("read-excel-file/universal").catch(
    (cause: unknown) => {
      throw new ReaderUnavailable("spreadsheet reader failed to load", {
        cause,
      })
    }
  )
  return rowsToText(await readSheet(file))
}
