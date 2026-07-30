import Link from "next/link"
import { Activity, Check, Clock } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type CommandHeaderProps = {
  total: number
  resolved: number
  lastResolvedAt: Date | null
  physicianName: string
  showProgress?: boolean
  slaLabel?: string
  activeNav?: "overview" | "inbox" | "archive"
}

function formatResolvedTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

export function CommandHeader({
  total,
  resolved,
  lastResolvedAt,
  physicianName,
  showProgress = true,
  slaLabel,
  activeNav = "overview",
}: CommandHeaderProps) {
  const complete = showProgress && total > 0 && resolved >= total
  const Icon = complete ? Check : Clock

  return (
    <header className="border-b border-border bg-card/70 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-8 py-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Activity className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              <Link href="/" className="transition-colors hover:text-primary">
                Today&apos;s Overview
              </Link>
            </h1>
            <p className="text-sm text-muted-foreground">
              {physicianName} · Internal Medicine
              {slaLabel ? ` · ${slaLabel}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex items-center gap-1" aria-label="Primary">
            <NavLink href="/" active={activeNav === "overview"}>
              Overview
            </NavLink>
            <NavLink href="/inbox" active={activeNav === "inbox"}>
              Inbox
            </NavLink>
            <NavLink href="/archive" active={activeNav === "archive"}>
              Archive
            </NavLink>
          </nav>

          {showProgress && (
            <div
              className={cn(
                "flex items-center gap-2 rounded-full border px-3.5 py-1.5",
                complete
                  ? "border-approve/25 bg-approve-soft"
                  : "border-border bg-muted/50",
              )}
              aria-live="polite"
            >
              <Icon
                className={cn(
                  "size-3.5 shrink-0",
                  complete ? "text-approve-foreground" : "text-muted-foreground",
                )}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "text-sm",
                  complete ? "text-approve-foreground" : "text-muted-foreground",
                )}
              >
                <span className="font-semibold text-foreground">
                  {resolved} of {total}
                </span>{" "}
                resolved
                {lastResolvedAt && (
                  <>
                    {" "}
                    <span className="text-muted-foreground/80" aria-hidden="true">
                      ·
                    </span>{" "}
                    <time dateTime={lastResolvedAt.toISOString()}>
                      {formatResolvedTime(lastResolvedAt)}
                    </time>
                  </>
                )}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ variant: "ghost", size: "sm" }),
        active
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  )
}
