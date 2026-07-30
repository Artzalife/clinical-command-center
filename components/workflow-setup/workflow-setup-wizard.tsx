"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Check } from "lucide-react"
import { SetupShell } from "@/components/workflow-setup/setup-shell"
import { useWorkflowSetup } from "@/components/workflow-setup-provider"
import {
  CLINICIAN_ROLES,
  MESSAGE_TYPES,
  OWNER_OPTIONS,
  PHYSICIAN_DEFAULTS,
  SAFETY_COMMITMENTS,
  type ApprovalMode,
  type AutomationMode,
  type ClinicianRole,
  type OwnerRole,
  type ResponseSla,
} from "@/lib/workflow-setup"
import { cn } from "@/lib/utils"

export function WorkflowSetupWizard() {
  const router = useRouter()
  const {
    completed,
    draft,
    stepId,
    stepIndex,
    setDraft,
    goNext,
    goBack,
    completeSetup,
  } = useWorkflowSetup()
  const [customRole, setCustomRole] = useState("")
  const [useCustomRole, setUseCustomRole] = useState(false)

  useEffect(() => {
    if (completed) router.replace("/")
  }, [completed, router])

  if (completed) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Continuing to Today&apos;s Overview…
      </div>
    )
  }

  if (stepId === "welcome") {
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Welcome, Dr. Chen"
        description="We know every practice works differently. We'll take a few minutes to learn how your organization handles messages before anything starts assisting your day."
        hideBack
        continueLabel="Begin Setup"
        onContinue={goNext}
      >
        <ul className="space-y-3 rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">
          <li className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Setup follows your existing workflow — it doesn&apos;t invent a new one.
          </li>
          <li className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            You stay in control of clinical decisions at every step.
          </li>
          <li className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Start conservative; you can always adjust later.
          </li>
        </ul>
      </SetupShell>
    )
  }

  if (stepId === "role") {
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Select your role"
        description="Choose the role that best matches how you work day to day. This helps tailor routing and ownership to your team."
        onBack={goBack}
        onContinue={() => {
          // Happy-path prototype always continues on Physician workflow defaults.
          if (draft.role !== "physician" || useCustomRole) {
            setDraft({ ...PHYSICIAN_DEFAULTS, role: "physician" })
          }
          goNext()
        }}
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {CLINICIAN_ROLES.map((role) => {
            const selected = !useCustomRole && draft.role === role.id
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => {
                  setUseCustomRole(false)
                  setDraft((prev) => ({
                    ...prev,
                    role: role.id,
                  }))
                }}
                className={cn(
                  "rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors",
                  selected
                    ? "border-primary bg-primary/5 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {role.label}
              </button>
            )
          })}
        </div>

        <div className="mt-5">
          <label
            htmlFor="custom-role"
            className="block text-sm font-medium text-foreground"
          >
            Don&apos;t see your role?
          </label>
          <p className="mt-1 text-xs text-muted-foreground">
            Tell us what you do — setup can adapt across a wide range of care-team roles.
          </p>
          <input
            id="custom-role"
            type="text"
            value={customRole}
            placeholder="e.g. Care coordinator, Triage nurse, Practice manager"
            onFocus={() => setUseCustomRole(true)}
            onChange={(e) => {
              setUseCustomRole(true)
              setCustomRole(e.target.value)
            }}
            className={cn(
              "mt-2 w-full rounded-lg border bg-card px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring/50",
              useCustomRole ? "border-primary" : "border-border",
            )}
          />
        </div>
      </SetupShell>
    )
  }

  if (stepId === "ownership") {
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Message ownership"
        description="Choose who handles common message types. These preferences become the routing categories in Today's Overview."
        onBack={goBack}
        onContinue={goNext}
      >
        <div className="overflow-hidden rounded-lg border border-border">
          {MESSAGE_TYPES.map((type, index) => (
            <div
              key={type.id}
              className={cn(
                "flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
                index > 0 && "border-t border-border",
              )}
            >
              <span className="text-sm font-medium text-foreground">{type.label}</span>
              <OwnerSelect
                value={draft.ownership[type.id]}
                onChange={(owner) =>
                  setDraft((prev) => ({
                    ...prev,
                    ownership: { ...prev.ownership, [type.id]: owner },
                  }))
                }
              />
            </div>
          ))}
        </div>
      </SetupShell>
    )
  }

  if (stepId === "appointments") {
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Appointment policies"
        description="Choose when AI should recommend scheduling instead of messaging. Each rule can run automatically or require approval."
        onBack={goBack}
        onContinue={goNext}
      >
        <div className="space-y-3">
          {draft.appointmentPolicies.map((policy) => (
            <div
              key={policy.id}
              className="rounded-lg border border-border bg-card px-4 py-3"
            >
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={policy.enabled}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      appointmentPolicies: prev.appointmentPolicies.map((p) =>
                        p.id === policy.id ? { ...p, enabled: e.target.checked } : p,
                      ),
                    }))
                  }
                  className="mt-1 size-4 rounded border-border"
                />
                <span className="flex-1">
                  <span className="block text-sm font-medium text-foreground">
                    {policy.label}
                  </span>
                  {policy.enabled && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {([
                        ["human-in-loop", "Needs approval"],
                        ["automatic", "Automatic"],
                      ] as [ApprovalMode, string][]).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              appointmentPolicies: prev.appointmentPolicies.map((p) =>
                                p.id === policy.id ? { ...p, mode } : p,
                              ),
                            }))
                          }
                          className={cn(
                            "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                            policy.mode === mode
                              ? "border-primary bg-primary/5 text-foreground"
                              : "border-border text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </span>
              </label>
            </div>
          ))}
        </div>
      </SetupShell>
    )
  }

  if (stepId === "response") {
    const options: { id: ResponseSla; label: string }[] = [
      { id: "24-hours", label: "24 hours" },
      { id: "48-hours", label: "48 hours" },
      { id: "3-business-days", label: "3 business days" },
      { id: "custom", label: "Custom" },
    ]
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Response expectations"
        description="Choose the timeframe your organization aims to answer patient messages. We'll show a simple countdown so nothing quietly ages in the queue."
        onBack={goBack}
        onContinue={goNext}
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  responseSla: option.id,
                  customSlaHours:
                    option.id === "custom" ? (prev.customSlaHours ?? 36) : prev.customSlaHours,
                }))
              }
              className={cn(
                "rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors",
                draft.responseSla === option.id
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        {draft.responseSla === "custom" && (
          <label className="mt-4 block text-sm text-muted-foreground">
            Custom hours
            <input
              type="number"
              min={1}
              max={168}
              value={draft.customSlaHours ?? 36}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  customSlaHours: Number(e.target.value) || 36,
                }))
              }
              className="mt-1.5 block w-full rounded-md border border-border bg-card px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </label>
        )}
      </SetupShell>
    )
  }

  if (stepId === "automation") {
    const options: { id: AutomationMode; label: string; detail: string }[] = [
      {
        id: "recommend-only",
        label: "Recommend Only",
        detail: "Suggestions only — nothing moves without your say-so.",
      },
      {
        id: "route-high-confidence-admin",
        label: "Route High Confidence Administrative Messages",
        detail: "Clear admin requests (like rescheduling) can go to staff. Clinical stays with you.",
      },
      {
        id: "org-approved-auto-routing",
        label: "Organization Approved Auto Routing",
        detail: "Use the routing rules your organization has already signed off on.",
      },
    ]
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Automation preferences"
        description="You're in charge of how much help you want. Whatever you choose, the AI will stay inside these guardrails — and it will never make a clinical decision for you."
        onBack={goBack}
        onContinue={goNext}
      >
        <div className="space-y-2">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() =>
                setDraft((prev) => ({ ...prev, automationMode: option.id }))
              }
              className={cn(
                "w-full rounded-lg border px-4 py-3 text-left transition-colors",
                draft.automationMode === option.id
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-primary/40",
              )}
            >
              <span className="block text-sm font-medium text-foreground">
                {option.label}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                {option.detail}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          You can change these settings later, or fine-tune them further to match how your practice actually works.
        </p>
      </SetupShell>
    )
  }

  // safety
  return (
    <SetupShell
      stepId={stepId}
      stepIndex={stepIndex}
      title="A few promises we keep"
      description="Before we start, we want you to know exactly where the line is. These aren't features — they're commitments."
      onBack={goBack}
      continueLabel="Continue to Today's Overview"
      continueDisabled={!draft.safetyAcknowledged}
      onContinue={() => {
        completeSetup({ ...draft, role: "physician" as ClinicianRole, safetyAcknowledged: true })
        router.push("/")
      }}
    >
      <ul className="space-y-3 rounded-lg border border-border bg-card p-5">
        {SAFETY_COMMITMENTS.map((item) => (
          <li key={item} className="flex gap-2 text-sm text-foreground">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      <label className="mt-6 flex items-start gap-3 text-sm text-foreground">
        <input
          type="checkbox"
          checked={draft.safetyAcknowledged}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, safetyAcknowledged: e.target.checked }))
          }
          className="mt-0.5 size-4 rounded border-border"
        />
        <span>
          I&apos;ve read these commitments and I&apos;m ready to continue with this workflow.
        </span>
      </label>
    </SetupShell>
  )
}

function OwnerSelect({
  value,
  onChange,
}: {
  value: OwnerRole
  onChange: (owner: OwnerRole) => void
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as OwnerRole)}
      className="rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      aria-label="Assign ownership"
    >
      {OWNER_OPTIONS.map((owner) => (
        <option key={owner} value={owner}>
          {owner}
        </option>
      ))}
    </select>
  )
}
