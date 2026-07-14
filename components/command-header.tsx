import { Activity, ShieldCheck, Sparkles } from "lucide-react"

type CommandHeaderProps = {
  total: number
  autoHandled: number
  physicianName: string
}

export function CommandHeader({ total, autoHandled, physicianName }: CommandHeaderProps) {
  return (
    <header className="border-b border-border bg-card/70 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-8 py-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Activity className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Clinical Command Center
            </h1>
            <p className="text-sm text-muted-foreground">
              {physicianName} · Internal Medicine
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            <span className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{autoHandled}</span> pre-sorted by AI
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-approve/25 bg-approve-soft px-3.5 py-1.5">
            <ShieldCheck className="size-3.5 text-approve-foreground" aria-hidden="true" />
            <span className="text-sm text-approve-foreground">
              <span className="font-semibold">{total}</span> messages triaged
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
