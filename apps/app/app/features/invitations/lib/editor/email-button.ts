import { Node } from "@tiptap/react"

import { allowedHref, INVITE_HREF } from "../link"
import {
  BUTTON_TONES,
  BUTTON_WRAP,
  safeStyle,
  styled,
  toneOf,
} from "../email-styles"

export interface EmailButtonOptions {
  onEdit: (pos: number) => void
  editLabel: string
}

export interface ButtonAttributes {
  href: string
  label: string
  style: string
  wrap: string | null
}

export const EmailButton = Node.create<EmailButtonOptions>({
  name: "emailButton",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,

  addOptions: () => ({ onEdit: () => undefined, editLabel: "" }),

  addAttributes: () => ({
    href: { default: "{{invite_link}}" },
    label: { default: "" },
    style: { default: BUTTON_TONES.primary },
    wrap: { default: BUTTON_WRAP },
  }),

  parseHTML: () => [
    {
      tag: "div[data-lh-button]",
      getAttrs: (element) => ({
        href: allowedHref(element.dataset.href ?? "")
          ? element.dataset.href
          : INVITE_HREF,
        label: element.dataset.label ?? "",
        style: safeStyle(element.dataset.style) ?? BUTTON_TONES.primary,
        wrap:
          element.dataset.wrap === undefined
            ? null
            : (safeStyle(element.dataset.wrap) ?? ""),
      }),
    },
  ],

  renderHTML: ({ node }) => {
    const { href, label, style, wrap } = node.attrs as ButtonAttributes
    const anchor = ["a", { href, ...styled(style) }, label] as const
    return wrap === null ? anchor : ["p", styled(wrap), anchor]
  },

  renderText: ({ node }) => (node.attrs as ButtonAttributes).label,

  addNodeView() {
    const { onEdit, editLabel } = this.options
    const editor = this.editor
    return ({ node, getPos }) => {
      const dom = document.createElement("div")
      dom.dataset.emailButton = ""
      dom.contentEditable = "false"
      const button = document.createElement("button")
      button.type = "button"
      let label = ""
      const render = (attributes: ButtonAttributes) => {
        button.dataset.tone = toneOf(attributes.style)
        button.textContent = attributes.label
        label = attributes.label
        sync()
      }
      // a starter template can't be edited, so its button is only a picture of one
      const sync = () => {
        button.disabled = !editor.isEditable
        if (editor.isEditable)
          button.setAttribute("aria-label", `${editLabel}: ${label}`)
        else button.removeAttribute("aria-label")
      }
      render(node.attrs as ButtonAttributes)
      editor.on("transaction", sync)
      button.addEventListener("click", () => {
        if (!editor.isEditable) return
        const pos = getPos()
        if (typeof pos === "number") onEdit(pos)
      })
      dom.append(button)
      return {
        dom,
        update: (next) => {
          if (next.type.name !== "emailButton") return false
          render(next.attrs as ButtonAttributes)
          return true
        },
        stopEvent: (event) =>
          event.target === button && event.type !== "dragstart",
        ignoreMutation: () => true,
        destroy: () => {
          editor.off("transaction", sync)
        },
      }
    }
  },
})
