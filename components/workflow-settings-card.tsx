"use client"

import { useRouter } from "next/navigation"
import { SlidersHorizontal } from "lucide-react"
import { useWorkflowSetup } from "@/components/workflow-setup-provider"

type WorkflowSettingsCardProps = {
  priorityLabel: string
  slaLabel: string
  automationLabel: string
}

export function WorkflowSettingsCard({
  priorityLabel,
  slaLabel,
  automationLabel,
}: WorkflowSettingsCardProps) {
  const router = useRouter()
  const { editSetup } = useWorkflowSetup()

  function openSettings() {
    editSetup()
    router.push("/setup")
  }

  return (
    <section
      aria-label="Workflow settings"
      className="mx-auto max-w-[1400px] px-8 pt-4"
    >
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="flex min-w-0 flex-1 gap-3 rounded-lg border border-border bg-card px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">
              Assembled from your workflow · Prioritizing{" "}
              {priorityLabel.toLowerCase()}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {slaLabel} · {automationLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openSettings}
          className="flex w-full items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:w-auto sm:min-w-[13.5rem]"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground">
              Workflow settings
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Retune routing & priorities
            </span>
          </span>
        </button>
      </div>
    </section>
  )
}
