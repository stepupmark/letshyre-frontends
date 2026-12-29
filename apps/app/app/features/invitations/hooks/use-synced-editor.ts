import type { Editor } from "@tiptap/react"
import { useEffect, useRef } from "react"

/** Keeps a live editor in step with props, without rebuilding it and losing the text. */
export function useSyncedEditor(
  editor: Editor | null,
  {
    editable,
    invalid,
    describedBy,
    extra = {},
  }: {
    editable: boolean
    invalid: boolean
    describedBy?: string
    extra?: Record<string, string>
  }
) {
  const more = JSON.stringify(extra)
  const previous = useRef<string[]>([])

  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    if (editor.isEditable !== editable) {
      editor.setEditable(editable, false)
      // node views only hear about it through a transaction
      editor.view.dispatch(editor.state.tr)
    }
    const { editorProps } = editor.options
    const attributes = Object.fromEntries(
      Object.entries(
        typeof editorProps.attributes === "object" ? editorProps.attributes : {}
      ).filter(([key]) => !previous.current.includes(key))
    )
    const added = JSON.parse(more) as Record<string, string>
    previous.current = Object.keys(added)
    editor.setOptions({
      editorProps: {
        ...editorProps,
        attributes: {
          ...attributes,
          ...added,
          "aria-invalid": String(invalid),
          "aria-readonly": String(!editable),
          "aria-describedby": describedBy ?? "",
        },
      },
    })
  }, [editor, editable, invalid, describedBy, more])
}
