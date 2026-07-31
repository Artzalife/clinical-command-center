"use client"

import type { BucketConfig, TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { MessageCard } from "@/components/message-card"
import { cn } from "@/lib/utils"

type BucketSectionProps = {
  bucket: BucketConfig
  messages: TriageMessage[]
  approvedIds: Set<string>
  showHeader: boolean
  onApprove: (id: string, resolvedVia: string) => void
  onEdit: (id: string, text: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
}

export function BucketSection({
  bucket,
  messages,
  approvedIds,
  showHeader,
  onApprove,
  onEdit,
  onRecategorize,
  onReviewChart,
}: BucketSectionProps) {
  const ordered = bucket.stageIds.flatMap((stageId) =>
    messages.filter((m) => m.category === stageId),
  )
  if (ordered.length === 0) return null

  const pendingCount = ordered.filter((m) => !approvedIds.has(m.id)).length
  const tone = TONE_STYLES[bucket.tone]
  const Icon = bucket.icon

  return (
    <section
      aria-labelledby={showHeader ? `bucket-${bucket.id}` : undefined}
      className="scroll-mt-6"
    >
      {showHeader ? (
        <div className="mb-3">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-lg",
                tone.iconWrap,
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
            <h3
              id={`bucket-${bucket.id}`}
              className="text-sm font-semibold text-foreground"
            >
              {bucket.label} ({pendingCount})
            </h3>
            <span className="ml-1 h-px flex-1 bg-border" aria-hidden="true" />
          </div>
          {bucket.description ? (
            <p className="mt-1.5 pl-9 text-xs leading-relaxed text-muted-foreground">
              {bucket.description}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {ordered.map((message) => (
          <MessageCard
            key={message.id}
            message={message}
            approved={approvedIds.has(message.id)}
            onApprove={onApprove}
            onEdit={onEdit}
            onRecategorize={onRecategorize}
            onReviewChart={onReviewChart}
          />
        ))}
      </div>
    </section>
  )
}
