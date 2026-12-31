import { createContext } from "react"

/** Lets a dialog know that the form inside it has unsaved edits. */
export const UnsavedChangesContext = createContext<
  ((unsaved: boolean) => void) | null
>(null)
