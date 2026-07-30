"use client"

import { Button } from "@/components/ui/button"
import { SETUP_STEPS, SETUP_STEP_LABELS, type SetupStepId } from "@/lib/workflow-setup"
import { cn } from "@/lib/utils"

type SetupShellProps = {
  stepId: SetupStepId
  stepIndex: number
  title: string
  description?: string
  children: React.ReactNode
  onBack?: () => void
  onContinue: () => void
  continueLabel?: string
  continueDisabled?: boolean
  hideBack?: boolean
}

export function SetupShell({
  stepId,
  stepIndex,
  title,
  description,
  children,
  onBack,
  onContinue,
  continueLabel = "Continue",
  continueDisabled = false,
  hideBack = false,
}: SetupShellProps) {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-6 py-10">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Workflow setup
        </p>
        <div className="mt-3 flex gap-1.5" aria-label="Setup progress">
          {SETUP_STEPS.map((id, index) => (
            <div
              key={id}
              className={cn(
                "h-1 flex-1 rounded-full",
                index <= stepIndex ? "bg-primary" : "bg-border",
              )}
              title={SETUP_STEP_LABELS[id]}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Step {stepIndex + 1} of {SETUP_STEPS.length} · {SETUP_STEP_LABELS[stepId]}
        </p>
      </div>

      <div className="flex-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-8">{children}</div>
      </div>

      <div className="mt-10 flex items-center justify-between gap-3 border-t border-border pt-6">
        {hideBack ? (
          <span />
        ) : (
          <Button type="button" variant="ghost" onClick={onBack}>
            Back
          </Button>
        )}
        <Button
          type="button"
          size="lg"
          disabled={continueDisabled}
          onClick={onContinue}
          className="min-w-[10rem]"
        >
          {continueLabel}
        </Button>
      </div>
    </div>
  )
}
