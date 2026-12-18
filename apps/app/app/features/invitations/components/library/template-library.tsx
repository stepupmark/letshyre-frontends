import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@workspace/ui/components/dropdown-menu"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { useQuery } from "@tanstack/react-query"
import { Copy, History, Send, Trash2 } from "lucide-react"
import * as m from "motion/react-m"
import { useId, useState } from "react"
import { href, useSearchParams } from "react-router"

import { AppLink } from "@/components/app-link"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { EmptyState } from "@/components/empty-state"
import { PageHeader } from "@/components/page-header"
import { QueryState } from "@/components/query-state"
import { buttonLink } from "@/lib/button-link"
import { duration, ease } from "@/lib/motion"
import { useGo } from "@/lib/navigation"

import { useDeleteTemplate } from "../../mutations/use-delete-template"
import { templatesQuery } from "../../queries/templates.queries"
import type { Template } from "../../schemas/template.schema"
import { EnvelopeArt } from "../art/envelope-art"
import { CopyDialog } from "./copy-dialog"
import { CardGrid, CardItem, CardMenu, Panel } from "./library-parts"
import { LibrarySkeleton } from "./library-skeleton"
import { TemplateCard } from "./template-card"

const TAB = "tab"
const YOURS = "yours"
const LETSHYRE = "letshyre"

export function TemplateLibrary() {
  const { t } = useTranslation("invitations")
  const templates = useQuery(templatesQuery())
  const go = useGo()
  const [copying, setCopying] = useState<Template | null>(null)
  // kept after the dialog closes so its title doesn't empty mid-animation
  const [deleting, setDeleting] = useState<Template | null>(null)
  const [confirming, setConfirming] = useState(false)
  const remove = useDeleteTemplate({
    onDeleted: () => {
      setConfirming(false)
    },
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        actions={
          <>
            <AppLink
              to={href("/employer/invitations/log")}
              className={buttonLink({ variant: "outline" })}
            >
              <History />
              {t("library.log")}
            </AppLink>
            <AppLink
              to={href("/employer/invitations/send")}
              className={buttonLink()}
            >
              <Send className="rtl:-scale-x-100" />
              {t("library.send")}
            </AppLink>
          </>
        }
      />

      <QueryState
        query={templates}
        skeleton={<LibrarySkeleton />}
        error={{
          title: t("library.errorTitle"),
          body: t("library.errorRetry"),
        }}
      >
        {(list) => (
          <>
            <LibraryTabs
              owned={list.filter((template) => !template.is_system)}
              starters={list.filter((template) => template.is_system)}
              onCopy={setCopying}
              onDelete={(template) => {
                setDeleting(template)
                setConfirming(true)
              }}
            />
            {copying && (
              <CopyDialog
                source={copying}
                taken={list.map((template) => template.name)}
                onClose={() => {
                  setCopying(null)
                }}
                onCopied={(copy) => {
                  go(
                    href("/employer/invitations/templates/:templateId", {
                      templateId: copy.id,
                    })
                  )
                }}
              />
            )}
          </>
        )}
      </QueryState>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("delete.title", { name: deleting?.name ?? "" })}
        description={t("delete.note")}
        confirmLabel={t("delete.confirm")}
        destructive
        pending={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting)
        }}
      />
    </div>
  )
}

function LibraryTabs({
  owned,
  starters,
  onCopy,
  onDelete,
}: {
  owned: Template[]
  starters: Template[]
  onCopy: (template: Template) => void
  onDelete: (template: Template) => void
}) {
  const { t } = useTranslation("invitations")
  const [params, setParams] = useSearchParams()
  const indicator = useId()
  const asked = params.get(TAB)
  const tab =
    asked === YOURS || asked === LETSHYRE
      ? asked
      : owned.length > 0
        ? YOURS
        : LETSHYRE
  const open = (next: string) => {
    setParams(
      (prev) => {
        const search = new URLSearchParams(prev)
        search.set(TAB, next)
        return search
      },
      { replace: true, preventScrollReset: true }
    )
  }
  const tabs = [
    {
      value: LETSHYRE,
      label: t("library.tabs.letshyre"),
      count: starters.length,
    },
    { value: YOURS, label: t("library.tabs.yours"), count: owned.length },
  ]

  return (
    <Tabs
      value={tab}
      onValueChange={(next) => {
        open(String(next))
      }}
      className="gap-6"
    >
      <TabsList
        variant="line"
        aria-label={t("library.tabs.label")}
        className="h-auto w-full justify-start gap-6 rounded-none border-b p-0"
      >
        {tabs.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="h-auto min-w-0 flex-initial cursor-pointer gap-2 px-0 pt-1 pb-3 text-start text-sm whitespace-normal after:hidden data-active:text-brand-text"
          >
            {item.label}
            <span className="shrink-0 rounded-full bg-muted px-2 text-xs text-muted-foreground tabular-nums">
              {item.count}
            </span>
            {item.value === tab && (
              <m.span
                layoutId={indicator}
                aria-hidden="true"
                transition={{ duration: duration.base, ease }}
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand"
              />
            )}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value={YOURS}>
        <Panel>
          {owned.length === 0 ? (
            <EmptyState
              art={<EnvelopeArt />}
              title={t("library.emptyTitle")}
              description={t("library.emptyHint")}
              action={
                <Button
                  onClick={() => {
                    open(LETSHYRE)
                  }}
                >
                  {t("library.emptyAction")}
                </Button>
              }
            />
          ) : (
            <CardGrid>
              {owned.map((template) => (
                <CardItem key={template.id}>
                  <TemplateCard
                    template={template}
                    menu={
                      <CardMenu name={template.name}>
                        <DropdownMenuItem
                          onClick={() => {
                            onCopy(template)
                          }}
                        >
                          <Copy />
                          {t("library.copy")}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => {
                            onDelete(template)
                          }}
                        >
                          <Trash2 />
                          {t("library.delete")}
                        </DropdownMenuItem>
                      </CardMenu>
                    }
                  />
                </CardItem>
              ))}
            </CardGrid>
          )}
        </Panel>
      </TabsContent>

      <TabsContent value={LETSHYRE}>
        <Panel>
          <CardGrid>
            {starters.map((template) => (
              <CardItem key={template.id}>
                <TemplateCard
                  template={template}
                  secondary={
                    <Button
                      variant="outline"
                      onClick={() => {
                        onCopy(template)
                      }}
                    >
                      <Copy />
                      {t("library.copy")}
                    </Button>
                  }
                />
              </CardItem>
            ))}
          </CardGrid>
        </Panel>
      </TabsContent>
    </Tabs>
  )
}
