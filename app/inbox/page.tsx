"use client"

import { useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { INITIAL_MESSAGES } from "@/lib/triage"
import { CommandHeader } from "@/components/command-header"
import { useWorkflowSetup } from "@/components/workflow-setup-provider"
import { Button } from "@/components/ui/button"

export default function InboxPage() {
  const router = useRouter()
  const { completed } = useWorkflowSetup()

  useEffect(() => {
    if (!completed) router.replace("/setup")
  }, [completed, router])

  const rows = useMemo(
    () =>
      [...INITIAL_MESSAGES].sort((a, b) => a.patient.name.localeCompare(b.patient.name)),
    [],
  )

  if (!completed) {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Opening workflow setup…
      </main>
    )
  }

  return (
    <main className="min-h-screen pb-20">
      <CommandHeader
        total={rows.length}
        resolved={0}
        lastResolvedAt={null}
        physicianName="Dr. Amara Chen"
        showProgress={false}
        activeNav="inbox"
      />

      <div className="mx-auto max-w-[900px] px-8 pt-8">
        <div className="mb-6">
          <h2 className="text-base font-semibold text-foreground">Inbox</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Untriaged portal messages. Open Today&apos;s Overview for AI-assisted routing.
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {rows.map((message, index) => (
            <div
              key={message.id}
              className={
                index === 0
                  ? "flex items-start justify-between gap-4 px-4 py-3.5"
                  : "flex items-start justify-between gap-4 border-t border-border px-4 py-3.5"
              }
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <p className="text-sm font-semibold text-foreground">
                    {message.patient.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{message.receivedAt}</p>
                </div>
                <p className="mt-0.5 truncate text-sm text-foreground">{message.subject}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                  {message.preview}
                </p>
              </div>
              <Button size="sm" variant="outline" disabled title="Demo: limited inbox">
                Open
              </Button>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
