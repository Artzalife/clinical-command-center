import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { INITIAL_MESSAGES } from "@/lib/triage"
import { VariantA } from "@/components/card-variants/variant-a"
import { VariantB } from "@/components/card-variants/variant-b"
import { VariantC } from "@/components/card-variants/variant-c"

// Representative messages: one that needs attention (reply-led, no approve)
// and one ready to approve (approve CTA) so the adaptive action is visible.
const attention = INITIAL_MESSAGES.find((m) => m.id === "m1")!
const approve = INITIAL_MESSAGES.find((m) => m.id === "m5")!

const OPTIONS = [
  {
    id: "A",
    name: "Option A — Focused reply",
    blurb:
      "Spacious. Leads with the message, always-visible reply composer, reasoning tucked behind a Reason disclosure.",
    Variant: VariantA,
  },
  {
    id: "B",
    name: "Option B — Compact triage row",
    blurb:
      "Dense and scannable with a thin category rail. Reply composer stays collapsed until you choose to act.",
    Variant: VariantB,
  },
  {
    id: "C",
    name: "Option C — Split panel",
    blurb:
      "Two columns: conversation on the left, a quiet action rail on the right with confidence, tags, and reason.",
    Variant: VariantC,
  },
] as const

export default function CardOptionsPage() {
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto max-w-[900px] px-6 py-10">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to command center
        </Link>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          Choose a card design
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Each option drops AI phrasing, keeps the helpful tags visible, hides the reason behind a
          show/hide disclosure, and gives the physician a place to reply. The primary button adapts —
          notice it reads <span className="font-medium text-foreground">Reply</span> for the attention
          case and <span className="font-medium text-foreground">Approve &amp; send</span> for the
          refill. Tell me which option you&apos;d like and I&apos;ll apply it across the app.
        </p>

        <div className="mt-10 flex flex-col gap-14">
          {OPTIONS.map(({ id, name, blurb, Variant }) => (
            <section key={id}>
              <div className="mb-4">
                <h2 className="text-base font-semibold text-foreground">{name}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{blurb}</p>
              </div>
              <div className="flex flex-col gap-4">
                <Variant message={attention} />
                <Variant message={approve} />
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
