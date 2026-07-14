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
  },
  approve: {
    dot: "bg-approve",
    iconWrap: "bg-approve-soft text-approve-foreground",
    softBg: "bg-approve-soft",
    softBorder: "border-approve/25",
    text: "text-approve-foreground",
    accentBar: "bg-approve",
    chip: "bg-approve-soft text-approve-foreground border-approve/20",
    chipActive: "ring-2 ring-approve/40",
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
  },
  waiting: {
    dot: "bg-waiting",
    iconWrap: "bg-waiting-soft text-waiting-foreground",
    softBg: "bg-waiting-soft",
    softBorder: "border-waiting/25",
    text: "text-waiting-foreground",
    accentBar: "bg-waiting",
    chip: "bg-waiting-soft text-waiting-foreground border-waiting/20",
    chipActive: "ring-2 ring-waiting/40",
  },
}
