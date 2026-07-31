import Link from "next/link"
import { Activity } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type CommandHeaderProps = {
  physicianName: string
  activeNav?: "overview" | "inbox" | "archive"
  overviewCount?: number
  inboxCount?: number
}

function formatToday(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

export function CommandHeader({
  physicianName,
  activeNav = "overview",
  overviewCount = 15,
  inboxCount = 15,
}: CommandHeaderProps) {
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
                Smartbox MD
              </Link>
            </h1>
            <p className="text-sm text-muted-foreground">
              {physicianName}
              <span className="mx-1.5 text-border" aria-hidden="true">
                ·
              </span>
              <time dateTime={new Date().toISOString().slice(0, 10)}>
                {formatToday()}
              </time>
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1" aria-label="Primary">
          <NavLink href="/" active={activeNav === "overview"}>
            Smart View ({overviewCount})
          </NavLink>
          <NavLink href="/inbox" active={activeNav === "inbox"}>
            Inbox ({inboxCount})
          </NavLink>
        </nav>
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
