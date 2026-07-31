import type { CategoryTone } from "@/lib/triage"

type ToneStyle = {
  dot: string
  iconWrap: string
  softBg: string
  softBorder: string
  text: string
  accentBar: string
  chip: string
  chipActive: string
  /** Pressed/active filter tile: 2px outline in tone color, no fill */
  filterActive: string
}

export const TONE_STYLES: Record<CategoryTone, ToneStyle> = {
  attention: {
    dot: "bg-attention",
    iconWrap: "bg-attention-soft text-attention-foreground",
    softBg: "bg-attention-soft",
    softBorder: "border-attention/25",
    text: "text-attention-foreground",
    accentBar: "bg-attention",
    chip: "bg-attention-soft text-attention-foreground border-attention/20",
    chipActive: "ring-2 ring-attention/40",
    filterActive: "border-2 border-attention bg-card",
  },
  review: {
    dot: "bg-review",
    iconWrap: "bg-review-soft text-review-foreground",
    softBg: "bg-review-soft",
    softBorder: "border-review/25",
    text: "text-review-foreground",
    accentBar: "bg-review",
    chip: "bg-review-soft text-review-foreground border-review/20",
    chipActive: "ring-2 ring-review/40",
    filterActive: "border-2 border-review bg-card",
  },
  refill: {
    dot: "bg-approve",
    iconWrap: "bg-approve-soft text-approve-foreground",
    softBg: "bg-approve-soft",
    softBorder: "border-approve/25",
    text: "text-approve-foreground",
    accentBar: "bg-approve",
    chip: "bg-approve-soft text-approve-foreground border-approve/20",
    chipActive: "ring-2 ring-approve/40",
    filterActive: "border-2 border-approve bg-card",
  },
  visit: {
    dot: "bg-primary",
    iconWrap: "bg-accent text-accent-foreground",
    softBg: "bg-accent",
    softBorder: "border-primary/25",
    text: "text-primary",
    accentBar: "bg-primary",
    chip: "bg-accent text-accent-foreground border-primary/20",
    chipActive: "ring-2 ring-primary/40",
    filterActive: "border-2 border-primary bg-card",
  },
  clarification: {
    dot: "bg-review",
    iconWrap: "bg-review-soft text-review-foreground",
    softBg: "bg-review-soft",
    softBorder: "border-review/25",
    text: "text-review-foreground",
    accentBar: "bg-review",
    chip: "bg-review-soft text-review-foreground border-review/20",
    chipActive: "ring-2 ring-review/40",
    filterActive: "border-2 border-review bg-card",
  },
  routed: {
    dot: "bg-routed",
    iconWrap: "bg-routed-soft text-routed-foreground",
    softBg: "bg-routed-soft",
    softBorder: "border-routed/25",
    text: "text-routed-foreground",
    accentBar: "bg-routed",
    chip: "bg-routed-soft text-routed-foreground border-routed/20",
    chipActive: "ring-2 ring-routed/40",
    filterActive: "border-2 border-routed bg-card",
  },
  /** Neutral / non-priority — grey chrome with AA-friendly contrast on white. */
  uncategorized: {
    dot: "bg-foreground/45",
    iconWrap: "bg-muted text-foreground",
    softBg: "bg-muted",
    softBorder: "border-border",
    text: "text-foreground",
    accentBar: "bg-foreground/35",
    chip: "bg-muted text-foreground border-border",
    chipActive: "ring-2 ring-foreground/25",
    filterActive: "border-2 border-foreground/50 bg-card",
  },
}
