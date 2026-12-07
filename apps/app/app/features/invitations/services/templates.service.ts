import { acknowledge, apiPath } from "@workspace/api"

import { api } from "@/lib/api"

import type { Recipient } from "../lib/recipients"
import { parseSendLogPage } from "../schemas/send-log.schema"
import {
  parsePreview,
  parseSent,
  parseTemplate,
  parseTemplatePage,
  type Template,
} from "../schemas/template.schema"

const BASE = "commonapp/v1/employer/email_templates/"

export interface TemplateChanges {
  name?: string
  subject_template?: string
  body_html_template?: string
}

// the editor and send steps look templates up in this list, so it must hold every one
export async function listTemplates() {
  const all: Template[] = []
  for (let page = 1; ; page++) {
    const { results, next } = parseTemplatePage(
      await api.get(BASE, { query: { page_size: 100, page } })
    )
    all.push(...results)
    if (!next || results.length === 0) return all
  }
}

export const copyTemplate = async (sourceId: string, name: string) =>
  parseTemplate(await api.post(BASE, { source_template_id: sourceId, name }))

export const updateTemplate = async (id: string, changes: TemplateChanges) =>
  parseTemplate(
    await api.patch(
      apiPath`commonapp/v1/employer/email_templates/${id}/`,
      changes
    )
  )

export const deleteTemplate = async (id: string) =>
  acknowledge(
    await api.delete(apiPath`commonapp/v1/employer/email_templates/${id}/`)
  )

export const previewTemplate = async (id: string) =>
  parsePreview(
    await api.get(apiPath`commonapp/v1/employer/email_templates/${id}/`)
  )

export const sendInvitations = async (
  id: string,
  body: { recipients: Recipient[]; job_role: string }
) =>
  parseSent(
    await api.post(
      apiPath`commonapp/v1/employer/email_templates/${id}/send/`,
      body
    )
  )

export const listSendLogs = async (page: number, limit: number) =>
  parseSendLogPage(
    await api.get(`${BASE}send_logs/`, { query: { page, limit } })
  )
