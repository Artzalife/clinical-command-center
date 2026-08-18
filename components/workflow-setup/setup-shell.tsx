"use client"

import { useEffect } from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  SETUP_STEPS,
  SETUP_STEP_LABELS,
  SETUP_STEP_SHORT_LABELS,
  type SetupStepId,
} from "@/lib/workflow-setup"
import { cn } from "@/lib/utils"

/** Numbered progress steps — Welcome is a pre-step intro, not counted. */
const PROGRESS_STEPS = SETUP_STEPS.filter((id) => id !== "welcome")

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
  stepIndex: _stepIndex,
  title,
  description,
  children,
  onBack,
  onContinue,
  continueLabel = "Continue",
  continueDisabled = false,
  hideBack = false,
}: SetupShellProps) {
  const isWelcome = stepId === "welcome"
  const progressIndex = isWelcome
    ? -1
    : PROGRESS_STEPS.indexOf(stepId)
  const progressValue = progressIndex + 1
  const progressMax = PROGRESS_STEPS.length
  const fillPercent = isWelcome
    ? 0
    : (progressValue / progressMax) * 100

  useEffect(() => {
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body) {
      active.blur()
    }
    window.scrollTo(0, 0)
  }, [stepId])

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1000px] flex-col px-8 py-10">
      <div className="mb-8">
        <nav aria-label="Setup progress" className="w-fit max-w-full">
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={progressMax}
            aria-valuenow={isWelcome ? 0 : progressValue}
            aria-valuetext={
              isWelcome
                ? `Introduction. ${progressMax} setup steps ahead.`
                : `Step ${progressValue} of ${progressMax}: ${SETUP_STEP_LABELS[stepId]}`
            }
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
              style={{ width: `${fillPercent}%` }}
            />
          </div>
          <ol className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {PROGRESS_STEPS.map((id, index) => {
              const isCurrent = !isWelcome && index === progressIndex
              const isComplete = !isWelcome && index < progressIndex
              return (
                <li
                  key={id}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-sm whitespace-nowrap",
                    isCurrent && "font-semibold text-primary",
                    isComplete && "font-normal text-foreground",
                    !isCurrent && !isComplete && "font-normal text-foreground/55",
                  )}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {isComplete ? (
                    <span
                      className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-primary"
                      aria-hidden="true"
                    >
                      <Check className="size-2.5 stroke-[3] text-primary-foreground" />
                    </span>
                  ) : (
                    <span className="tabular-nums">{index + 1}.</span>
                  )}
                  {SETUP_STEP_SHORT_LABELS[id]}
                </li>
              )
            })}
          </ol>
          <p className="sr-only">
            {isWelcome
              ? `Introduction. ${progressMax} setup steps ahead.`
              : `Step ${progressValue} of ${progressMax}: ${SETUP_STEP_LABELS[stepId]}`}
          </p>
        </nav>
      </div>

      <div className="flex-1">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description ? (
          <p className="mt-3 text-base leading-relaxed text-foreground/75">{description}</p>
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
