import type { CategoryTone } from "@/lib/triage"

type ToneStyle = {
  /** Colored icon glyph — the primary hint of category color */
  icon: string
  /** Small colored status dot */
  dot: string
  /** Confidence meter fill */
  meter: string
  /** Active/selected ring accent */
  ring: string
}

export const TONE_STYLES: Record<CategoryTone, ToneStyle> = {
  attention: {
    icon: "text-attention",
    dot: "bg-attention",
    meter: "bg-attention",
    ring: "ring-attention/40",
  },
  review: {
    icon: "text-review",
    dot: "bg-review",
    meter: "bg-review",
    ring: "ring-review/40",
  },
  approve: {
    icon: "text-approve",
    dot: "bg-approve",
    meter: "bg-approve",
    ring: "ring-approve/40",
  },
  routed: {
    icon: "text-routed",
    dot: "bg-routed",
    meter: "bg-routed",
    ring: "ring-routed/40",
  },
  waiting: {
    icon: "text-waiting",
    dot: "bg-waiting",
    meter: "bg-waiting",
    ring: "ring-waiting/40",
  },
}
