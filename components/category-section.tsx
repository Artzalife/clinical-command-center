"use client"

import { cn } from "@/lib/utils"
import type { CategoryConfig, TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"
import { MessageCard } from "@/components/message-card"

type CategorySectionProps = {
  category: CategoryConfig
  messages: TriageMessage[]
  approvedIds: Set<string>
  onApprove: (id: string, resolvedVia: string) => void
  onEdit: (id: string, text: string) => void
  onRecategorize: (message: TriageMessage) => void
  onReviewChart: (message: TriageMessage) => void
  /** Quieter heading when nested under a parent bucket. */
  nested?: boolean
}

export function CategorySection({
  category,
  messages,
  approvedIds,
  onApprove,
  onEdit,
  onRecategorize,
  onReviewChart,
  nested = false,
}: CategorySectionProps) {
  const pendingCount = messages.filter((m) => !approvedIds.has(m.id)).length
  if (messages.length === 0) return null
  const tone = TONE_STYLES[category.tone]
  const Icon = category.icon

  return (
    <section aria-labelledby={`section-${category.id}`} className="scroll-mt-6">
      <div className={cn("mb-4 flex items-center gap-3", nested && "mb-3")}>
        <span
          className={cn(
            "flex items-center justify-center rounded-lg",
            nested ? "size-7" : "size-8",
            tone.iconWrap,
          )}
        >
          <Icon className={cn(nested ? "size-3.5" : "size-4")} aria-hidden="true" />
        </span>
        <h3
          id={`section-${category.id}`}
          className={cn(
            "font-semibold text-foreground",
            nested ? "text-sm" : "text-base",
          )}
        >
          {category.label}
        </h3>
        <span
          className={cn(
            "flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-semibold",
            tone.iconWrap,
          )}
        >
          {pendingCount}
        </span>
        <span className="ml-1 h-px flex-1 bg-border" aria-hidden="true" />
        <span className="text-xs text-muted-foreground">{category.description}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {messages.map((message) => (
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
