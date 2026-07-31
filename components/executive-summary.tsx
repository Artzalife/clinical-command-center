"use client"

import { useRouter } from "next/navigation"
import { SlidersHorizontal, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { BucketConfig, CategoryId } from "@/lib/triage"
import { UNCATEGORIZED_BUCKET } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { Button } from "@/components/ui/button"
import { useWorkflowSetup } from "@/components/workflow-setup-provider"

type ExecutiveSummaryProps = {
  buckets: BucketConfig[]
  counts: Record<CategoryId, number>
  activeFilter: string | null
  onSelect: (id: string | null) => void
  uncategorizedCount: number
}

export function ExecutiveSummary({
  buckets,
  counts,
  activeFilter,
  onSelect,
  uncategorizedCount,
}: ExecutiveSummaryProps) {
  const router = useRouter()
  const { editSetup } = useWorkflowSetup()
  const uncategorizedTone = TONE_STYLES.uncategorized
  const UncategorizedIcon = UNCATEGORIZED_BUCKET.icon
  const uncategorizedActive = activeFilter === "uncategorized"

  function openSettings() {
    editSetup()
    router.push("/setup")
  }

  return (
    <section aria-label="Message filters" className="mx-auto max-w-[1400px] px-8 pt-4">
      <p className="mb-2 text-sm text-muted-foreground">
        Organized from your priorities
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {buckets.map((bucket) => {
          const tone = TONE_STYLES[bucket.tone]
          const isActive = activeFilter === bucket.id
          const total = bucket.stageIds.reduce(
            (sum, stageId) => sum + (counts[stageId] ?? 0),
            0,
          )
          const Icon = bucket.icon
          return (
            <button
              key={bucket.id}
              type="button"
              aria-pressed={isActive}
              aria-label={`${bucket.label}, ${total} messages`}
              title={bucket.description}
              onClick={() => onSelect(isActive ? null : bucket.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                isActive ? tone.filterActive : "border-border hover:border-foreground/25",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-md",
                  tone.iconWrap,
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-foreground">{bucket.label}</span>
              <span className="text-sm font-semibold tabular-nums text-foreground">{total}</span>
            </button>
          )
        })}

        {uncategorizedCount > 0 || uncategorizedActive ? (
          <button
            type="button"
            aria-pressed={uncategorizedActive}
            aria-label={`Uncategorized, ${uncategorizedCount} messages`}
            onClick={() => onSelect(uncategorizedActive ? null : "uncategorized")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              uncategorizedActive
                ? uncategorizedTone.filterActive
                : "border-dashed border-border hover:border-foreground/30",
            )}
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-md",
                uncategorizedTone.iconWrap,
              )}
            >
              <UncategorizedIcon className="size-3.5" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-foreground">
              {UNCATEGORIZED_BUCKET.label}
            </span>
            <span className="text-sm font-semibold tabular-nums text-foreground">
              {uncategorizedCount}
            </span>
          </button>
        ) : null}

        <div className="ml-auto flex items-center gap-2">
          {activeFilter ? (
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <X className="size-3.5" aria-hidden="true" />
              Clear
            </button>
          ) : null}

          <Button
            type="button"
            variant="secondary"
            onClick={openSettings}
            className="h-auto shrink-0 px-3 py-2"
          >
            <SlidersHorizontal aria-hidden="true" />
            Workflow settings
          </Button>
        </div>
      </div>
    </section>
  )
}
