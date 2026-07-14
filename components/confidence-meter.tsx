import { cn } from "@/lib/utils"
import type { CategoryTone } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"

type ConfidenceMeterProps = {
  value: number
  tone: CategoryTone
}

export function ConfidenceMeter({ value, tone }: ConfidenceMeterProps) {
  const pct = Math.round(value * 100)
  const styles = TONE_STYLES[tone]
  const segments = 5
  const filled = Math.round(value * segments)

  return (
    <div
      className="flex items-center gap-1.5"
      title={`AI confidence ${pct}%`}
      aria-label={`AI confidence ${pct} percent`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: segments }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-2.5 w-1 rounded-full",
              i < filled ? styles.accentBar : "bg-border",
            )}
          />
        ))}
      </div>
      <span className={cn("text-xs font-semibold tabular-nums", styles.text)}>{pct}%</span>
    </div>
  )
}
