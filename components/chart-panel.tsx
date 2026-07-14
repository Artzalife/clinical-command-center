"use client"

import { useEffect } from "react"
import { X, Pill, HeartPulse, ClipboardList, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCategory, type TriageMessage } from "@/lib/triage"
import { TONE_STYLES } from "@/components/tone-styles"

type ChartPanelProps = {
  message: TriageMessage | null
  onClose: () => void
}

export function ChartPanel({ message, onClose }: ChartPanelProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    if (message) document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [message, onClose])

  if (!message) return null

  const category = getCategory(message.category)
  const tone = TONE_STYLES[category.tone]

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close chart"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="chart-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-border bg-card shadow-lg"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
              {message.patient.initials}
            </span>
            <div>
              <h2 id="chart-title" className="text-base font-semibold text-foreground">
                {message.patient.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                {message.patient.age}
                {message.patient.sex} · {message.patient.mrn}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close chart">
            <X aria-hidden="true" />
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <ChartSection icon={ClipboardList} title="Clinical summary">
            <p className="text-sm leading-relaxed text-foreground/90">{message.patient.summary}</p>
          </ChartSection>

          <ChartSection icon={Pill} title="Active medications">
            <ul className="space-y-1.5">
              {message.patient.meds.map((med) => (
                <li
                  key={med}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground/90"
                >
                  {med}
                </li>
              ))}
            </ul>
          </ChartSection>

          <ChartSection icon={HeartPulse} title="Recent vitals & activity">
            <p className="text-sm leading-relaxed text-foreground/90">
              {message.patient.recentVitals}
            </p>
          </ChartSection>

          <ChartSection icon={Sparkles} title="Why AI recommended this">
            <div className="rounded-xl border border-border bg-muted/50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <span className={cn("size-2 rounded-full", tone.dot)} aria-hidden="true" />
                {category.label}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                {message.recommendation}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {message.reasoning.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-md border border-border bg-card/80 px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </ChartSection>

          <ChartSection icon={ClipboardList} title="Patient message">
            <p className="text-sm font-medium text-foreground">{message.subject}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{message.preview}</p>
          </ChartSection>
        </div>
      </aside>
    </div>
  )
}

function ChartSection({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Pill
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <div className="mb-2 flex items-center gap-2">
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </h3>
      </div>
      {children}
    </section>
  )
}
