"use client"

import { useEffect, useRef, useState, type DragEvent } from "react"
import { useRouter } from "next/navigation"
import { Check, ChevronDown, ChevronUp, GripVertical, Plus } from "lucide-react"
import { SetupShell } from "@/components/workflow-setup/setup-shell"
import { useWorkflowSetup } from "@/components/workflow-setup-provider"
import {
  ATTENTION_SIGNALS,
  CLINICIAN_ROLES,
  PHYSICIAN_DEFAULTS,
  PRIORITY_ITEMS,
  SAFETY_COMMITMENTS,
  SETUP_STEPS,
  SITUATION_QUESTIONS,
  deriveFilterContents,
  filterBucketLabel,
  filterContentLabel,
  formatPrefsSummary,
  hasFilterContents,
  isCatalogPriority,
  withLockedPriorityFirst,
  LOCKED_PRIORITY_ID,
  type AutomationMode,
  type ClinicianRole,
  type PriorityItemId,
  type SituationAction,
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
    setStepIndex,
    goNext,
    goBack,
    completeSetup,
  } = useWorkflowSetup()
  const [customRole, setCustomRole] = useState("")
  const [useCustomRole, setUseCustomRole] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dropInsertAt, setDropInsertAt] = useState<number | null>(null)
  const dragIndexRef = useRef<number | null>(null)
  const dropInsertAtRef = useRef<number | null>(null)
  const [addingFocus, setAddingFocus] = useState(false)
  const [newFocusLabel, setNewFocusLabel] = useState("")
  const [addingUrgent, setAddingUrgent] = useState(false)
  const [newUrgentLabel, setNewUrgentLabel] = useState("")
  const [addingContentFor, setAddingContentFor] = useState<string | null>(null)
  const [newContentLabel, setNewContentLabel] = useState("")

  useEffect(() => {
    if (completed) router.replace("/")
  }, [completed, router])

  useEffect(() => {
    if (stepId !== "priorities") return
    if (hasFilterContents(draft.filterContents)) return
    setDraft((prev) => ({
      ...prev,
      filterContents: deriveFilterContents(prev.situations),
    }))
  }, [stepId, draft.filterContents, setDraft])

  if (completed) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Continuing to Smart View…
      </div>
    )
  }

  if (stepId === "welcome") {
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Welcome, Dr. Chen"
        description="Every person works differently. We'll spend a few minutes learning your inbox workflow."
        hideBack
        continueLabel="Begin Setup"
        onContinue={goNext}
      >
        <ul className="space-y-3 rounded-lg border border-border bg-card p-5 text-base leading-relaxed text-foreground/80">
          <li className="flex gap-3">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Smart View is a new workspace assisting with categorizing your daily messages to save you time and bandwidth.
          </li>
          <li className="flex gap-3">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Your inbox remains as is, one click away.
          </li>
          <li className="flex gap-3">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Your preferences can be modified anytime.
          </li>
        </ul>
      </SetupShell>
    )
  }

  if (stepId === "about") {
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="About you"
        description="Tell us your role."
        onBack={goBack}
        onContinue={() => {
          // Happy-path prototype continues on Physician defaults for non-Physician / Other.
          if (draft.role !== "physician" || useCustomRole) {
            setDraft({
              ...PHYSICIAN_DEFAULTS,
              role: "physician",
            })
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
                  setDraft((prev) => ({ ...prev, role: role.id }))
                }}
                className={cn(
                  "rounded-lg border px-4 py-3.5 text-left text-sm font-medium transition-colors",
                  selected
                    ? "border-primary bg-primary/5 text-foreground"
                    : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-foreground",
                )}
              >
                {role.label}
              </button>
            )
          })}
          <button
            type="button"
            onClick={() => setUseCustomRole(true)}
            className={cn(
              "rounded-lg border px-4 py-3.5 text-left text-sm font-medium transition-colors",
              useCustomRole
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-foreground",
            )}
          >
            Other
          </button>
        </div>

        {useCustomRole && (
          <input
            id="custom-role"
            type="text"
            value={customRole}
            placeholder="Type your role…"
            onChange={(e) => setCustomRole(e.target.value)}
            className="mt-3 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        )}
      </SetupShell>
    )
  }

  if (stepId === "situations") {
    const groups = SITUATION_QUESTIONS.reduce<
      { group: string; questions: typeof SITUATION_QUESTIONS }[]
    >((acc, question) => {
      const existing = acc.find((item) => item.group === question.group)
      if (existing) existing.questions.push(question)
      else acc.push({ group: question.group, questions: [question] })
      return acc
    }, [])

    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Actions"
        description="Tell us how you handle common clinical requests today. These will be the default recommended actions for matching messages."
        onBack={goBack}
        onContinue={() => {
          // Carry situation answers into overlapping outcome questions as a starting point.
          // Prefill Step 4 filter membership from the latest situation actions.
          setDraft((prev) => ({
            ...prev,
            outcomes: {
              "routine-refill": prev.situations["routine-refill"],
              "new-symptoms": prev.situations["new-symptoms"],
              "med-change": prev.situations["med-change"],
            },
            filterContents: deriveFilterContents(prev.situations),
          }))
          goNext()
        }}
      >
        <details className="group mb-8 rounded-lg border border-dashed border-border/80 bg-muted/40 open:pb-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
            What the choices mean
            <ChevronDown
              className="size-4 shrink-0 text-foreground/60 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <dl className="grid gap-3 px-5 text-sm text-foreground/75 sm:grid-cols-2">
            <div>
              <dt className="font-medium text-foreground">Review myself</dt>
              <dd>A thorough personal review before you decide.</dd>
            </div>
            <div>
              <dt className="font-medium text-foreground">Quick approval</dt>
              <dd>
                An instant approve action for routine requests (refills, appointments,
                and similar).
              </dd>
            </div>
            <div>
              <dt className="font-medium text-foreground">Delegate / Route</dt>
              <dd>Hand off to care team or the right clinician.</dd>
            </div>
            <div>
              <dt className="font-medium text-foreground">Auto-send / Other</dt>
              <dd>Follow practice policy, or describe your own approach.</dd>
            </div>
          </dl>
        </details>
        <div className="space-y-8">
          {groups.map(({ group, questions }) => (
            <div
              key={group}
              className="rounded-lg border border-border bg-card px-5 py-6"
            >
              <p className="text-sm font-semibold text-primary">{group}</p>
              <div className="mt-6 flex flex-col gap-10">
                {questions.map((question) => {
                  const choice =
                    draft.situations[question.id] ??
                    PHYSICIAN_DEFAULTS.situations[question.id]
                  return (
                    <ChoiceBlock
                      key={question.id}
                      prompt={question.prompt}
                      options={question.options}
                      value={choice.action}
                      customNote={choice.customNote}
                      bare
                      onSelect={(action) =>
                        setDraft((prev) => ({
                          ...prev,
                          situations: {
                            ...prev.situations,
                            [question.id]: {
                              action,
                              customNote:
                                action === "something-else"
                                  ? prev.situations[question.id]?.customNote
                                  : undefined,
                            },
                          },
                        }))
                      }
                      onCustomNote={(note) =>
                        setDraft((prev) => ({
                          ...prev,
                          situations: {
                            ...prev.situations,
                            [question.id]: {
                              ...(prev.situations[question.id] ??
                                PHYSICIAN_DEFAULTS.situations[question.id]),
                              customNote: note,
                            },
                          },
                        }))
                      }
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </SetupShell>
    )
  }

  if (stepId === "priorities") {
    const order = withLockedPriorityFirst(draft.priorityOrder)
    const hiddenCatalog = PRIORITY_ITEMS.filter(
      (item) => item.id !== LOCKED_PRIORITY_ID && !order.includes(item.id),
    )

    function commitOrder(next: string[]) {
      setDraft((prev) => ({
        ...prev,
        priorityOrder: withLockedPriorityFirst(next),
      }))
    }

    function moveItem(from: number, to: number) {
      if (to < 0 || to >= order.length || from === to) return
      if (order[from] === LOCKED_PRIORITY_ID) return
      // Keep locked urgent clinical concerns pinned at index 0.
      const target = Math.max(to, order[0] === LOCKED_PRIORITY_ID ? 1 : 0)
      if (from === target) return
      const next = [...order]
      const [item] = next.splice(from, 1)
      next.splice(target, 0, item)
      commitOrder(next)
    }

    function moveToInsert(from: number, insertAt: number) {
      if (from < 0 || from >= order.length) return
      if (order[from] === LOCKED_PRIORITY_ID) return
      const minInsert = order[0] === LOCKED_PRIORITY_ID ? 1 : 0
      const clamped = Math.max(Math.min(insertAt, order.length), minInsert)
      if (clamped === from || clamped === from + 1) return
      const next = [...order]
      const [item] = next.splice(from, 1)
      const adjusted = clamped > from ? clamped - 1 : clamped
      next.splice(adjusted, 0, item)
      commitOrder(next)
    }

    function clearDrag() {
      dragIndexRef.current = null
      dropInsertAtRef.current = null
      setDragIndex(null)
      setDropInsertAt(null)
    }

    function setDropInsert(insertAt: number | null) {
      dropInsertAtRef.current = insertAt
      setDropInsertAt(insertAt)
    }

    function updateDropIndicator(
      e: DragEvent<HTMLElement>,
      index: number,
      isLocked: boolean,
    ) {
      const from = dragIndexRef.current
      if (from === null) return
      e.preventDefault()
      e.dataTransfer.dropEffect = "move"
      const minInsert = order[0] === LOCKED_PRIORITY_ID ? 1 : 0
      let insertAt: number
      if (isLocked) {
        insertAt = minInsert
      } else {
        const rect = e.currentTarget.getBoundingClientRect()
        const before = e.clientY < rect.top + rect.height / 2
        insertAt = Math.max(before ? index : index + 1, minInsert)
      }
      // Hide the line when dropping would not change order.
      if (insertAt === from || insertAt === from + 1) {
        setDropInsert(null)
      } else {
        setDropInsert(insertAt)
      }
    }

    const dropLineClassName =
      "pointer-events-none absolute -top-1.5 right-0 left-11 z-10 h-1 rounded-full bg-foreground"

    function hideItem(id: string) {
      if (id === LOCKED_PRIORITY_ID) return
      if (order.length <= 2) return
      commitOrder(order.filter((item) => item !== id))
    }

    function addCatalogItem(id: PriorityItemId) {
      if (id === LOCKED_PRIORITY_ID || order.includes(id)) return
      commitOrder([...order, id])
      setAddingFocus(false)
      setNewFocusLabel("")
    }

    function addCustomFilter(label: string) {
      const trimmed = label.trim()
      if (!trimmed) return
      if (
        order.includes(trimmed) ||
        PRIORITY_ITEMS.some((item) => item.label.toLowerCase() === trimmed.toLowerCase())
      ) {
        return
      }
      setDraft((prev) => ({
        ...prev,
        priorityOrder: withLockedPriorityFirst([...prev.priorityOrder, trimmed]),
        filterContents: {
          ...prev.filterContents,
          [trimmed]: prev.filterContents?.[trimmed] ?? [],
        },
      }))
      setNewFocusLabel("")
      setAddingFocus(false)
    }

    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Filter Categories"
        description="These categories are how Smart View organizes your inbox. Order them by what you want to see first. Items inside each category are the sub-filters that decide where matching messages land."
        onBack={goBack}
        onContinue={() => {
          commitOrder(order)
          goNext()
        }}
      >
        <p className="mb-4 text-sm text-foreground/75">
          Urgent clinical concerns stay first as a clinical safeguard. Add sub-filters so
          automation can categorize work the way you do.
        </p>
        <div className="space-y-3">
          {order.map((id, index) => {
            const label = isCatalogPriority(id)
              ? filterBucketLabel(draft, id)
              : id
            const isLocked = id === LOCKED_PRIORITY_ID
            const isUrgentClinical = isLocked
            // Slot ranks stay put outside each box; content moves between slots.
            const rank = index + 1
            const showDropLineBefore =
              dragIndex !== null && dropInsertAt === index
            return (
              <div
                key={id}
                className="relative flex items-start gap-4"
                onDragOver={(e) => updateDropIndicator(e, index, isLocked)}
                onDrop={(e) => {
                  e.preventDefault()
                  const from = dragIndexRef.current
                  const insertAt = dropInsertAtRef.current
                  if (from === null || insertAt === null) {
                    clearDrag()
                    return
                  }
                  moveToInsert(from, insertAt)
                  clearDrag()
                }}
              >
                {showDropLineBefore ? (
                  <div className={dropLineClassName} aria-hidden="true" />
                ) : null}
                <span
                  className="w-7 shrink-0 pt-4 text-right text-sm font-semibold tabular-nums text-foreground"
                  aria-hidden="true"
                >
                  {rank}
                </span>
                <div
                  className={cn(
                    "min-w-0 flex-1 overflow-hidden rounded-lg border border-border bg-card",
                    !isLocked && dragIndex === index && "opacity-50",
                  )}
                >
                  <div
                    draggable={!isLocked}
                    onDragStart={(e) => {
                      if (isLocked) return
                      e.dataTransfer.effectAllowed = "move"
                      dragIndexRef.current = index
                      setDragIndex(index)
                      setDropInsert(null)
                    }}
                    onDragEnd={clearDrag}
                    className="flex items-center gap-3 px-4 py-3.5"
                  >
                    {isLocked ? (
                      <span className="w-5 shrink-0" aria-hidden="true" />
                    ) : (
                      <span
                        className="cursor-grab text-foreground/70 active:cursor-grabbing"
                        aria-hidden="true"
                      >
                        <GripVertical className="size-5" />
                      </span>
                    )}
                    <span
                      className="flex min-w-0 flex-1 flex-col gap-0.5"
                      aria-label={`Category ${rank}: ${label}`}
                    >
                      <span className="text-xs font-medium text-primary">Category</span>
                      <span className="text-base font-semibold text-foreground">
                        {label}
                      </span>
                    </span>
                    {isLocked ? (
                      <span className="text-sm font-medium text-foreground/70">
                        Always first
                      </span>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Move ${label} up`}
                          disabled={index <= 1}
                          onClick={() => moveItem(index, index - 1)}
                          className="flex size-10 items-center justify-center rounded-md text-foreground/70 hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronUp className="size-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Move ${label} down`}
                          disabled={index === order.length - 1}
                          onClick={() => moveItem(index, index + 1)}
                          className="flex size-10 items-center justify-center rounded-md text-foreground/70 hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronDown className="size-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Hide ${label}`}
                          disabled={order.length <= 2}
                          onClick={() => hideItem(id)}
                          className="rounded-md px-3 py-2 text-sm font-medium text-foreground/70 hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          Hide
                        </button>
                      </div>
                    )}
                  </div>

                  {isUrgentClinical ? (
                    <div className="px-4 pb-4 pt-0">
                      <div className="mt-1 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                        {ATTENTION_SIGNALS.map((signal) => (
                          <label
                            key={signal.id}
                            className="flex items-center gap-3 rounded-md px-2 py-2.5 text-sm text-foreground hover:bg-muted/40"
                          >
                            <input
                              type="checkbox"
                              checked={draft.alwaysAttention[signal.id]}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  alwaysAttention: {
                                    ...prev.alwaysAttention,
                                    [signal.id]: e.target.checked,
                                  },
                                }))
                              }
                              className="size-4 rounded border-border"
                            />
                            {signal.label}
                          </label>
                        ))}
                        {draft.customUrgentLabels.map((urgentLabel) => (
                          <label
                            key={urgentLabel}
                            className="flex items-center gap-3 rounded-md px-2 py-2.5 text-sm text-foreground hover:bg-muted/40"
                          >
                            <input
                              type="checkbox"
                              checked
                              onChange={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  customUrgentLabels:
                                    prev.customUrgentLabels.filter(
                                      (item) => item !== urgentLabel,
                                    ),
                                }))
                              }
                              className="size-4 rounded border-border"
                            />
                            {urgentLabel}
                          </label>
                        ))}
                      </div>

                      {addingUrgent ? (
                        <div className="mt-2 flex gap-2 px-2">
                          <input
                            type="text"
                            value={newUrgentLabel}
                            onChange={(e) => setNewUrgentLabel(e.target.value)}
                            placeholder="Add a clinical concern…"
                            className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                const trimmed = newUrgentLabel.trim()
                                if (!trimmed) return
                                setDraft((prev) => ({
                                  ...prev,
                                  customUrgentLabels:
                                    prev.customUrgentLabels.includes(trimmed)
                                      ? prev.customUrgentLabels
                                      : [...prev.customUrgentLabels, trimmed],
                                }))
                                setNewUrgentLabel("")
                                setAddingUrgent(false)
                              }
                              if (e.key === "Escape") {
                                setNewUrgentLabel("")
                                setAddingUrgent(false)
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const trimmed = newUrgentLabel.trim()
                              if (trimmed) {
                                setDraft((prev) => ({
                                  ...prev,
                                  customUrgentLabels:
                                    prev.customUrgentLabels.includes(trimmed)
                                      ? prev.customUrgentLabels
                                      : [...prev.customUrgentLabels, trimmed],
                                }))
                              }
                              setNewUrgentLabel("")
                              setAddingUrgent(false)
                            }}
                            className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
                          >
                            Add
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingUrgent(true)}
                          className="mt-1 inline-flex items-center gap-1.5 rounded-md px-2 py-2 text-sm font-medium text-primary hover:bg-primary/5"
                        >
                          <Plus className="size-4" aria-hidden="true" />
                          Add sub-filter
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="px-4 pb-4 pt-0">
                      {(draft.filterContents?.[id] ?? []).length === 0 ? (
                        <p className="mt-1 px-2 text-sm text-foreground/75">
                          Nothing from your situations maps here yet — add a sub-filter
                          or hide this category.
                        </p>
                      ) : (
                        <div className="mt-1 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                          {(draft.filterContents?.[id] ?? []).map((entry) => (
                            <label
                              key={entry}
                              className="flex items-center gap-3 rounded-md px-2 py-2.5 text-sm text-foreground hover:bg-muted/40"
                            >
                              <input
                                type="checkbox"
                                checked
                                onChange={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    filterContents: {
                                      ...prev.filterContents,
                                      [id]: (prev.filterContents?.[id] ?? []).filter(
                                        (item) => item !== entry,
                                      ),
                                    },
                                  }))
                                }
                                className="size-4 rounded border-border"
                              />
                              {filterContentLabel(entry)}
                            </label>
                          ))}
                        </div>
                      )}

                      {addingContentFor === id ? (
                        <div className="mt-2 flex gap-2 px-2">
                          <input
                            type="text"
                            value={newContentLabel}
                            onChange={(e) => setNewContentLabel(e.target.value)}
                            placeholder="Add a sub-filter…"
                            className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                const trimmed = newContentLabel.trim()
                                if (!trimmed) return
                                setDraft((prev) => {
                                  const current = prev.filterContents?.[id] ?? []
                                  if (current.includes(trimmed)) return prev
                                  return {
                                    ...prev,
                                    filterContents: {
                                      ...prev.filterContents,
                                      [id]: [...current, trimmed],
                                    },
                                  }
                                })
                                setNewContentLabel("")
                                setAddingContentFor(null)
                              }
                              if (e.key === "Escape") {
                                setNewContentLabel("")
                                setAddingContentFor(null)
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const trimmed = newContentLabel.trim()
                              if (trimmed) {
                                setDraft((prev) => {
                                  const current = prev.filterContents?.[id] ?? []
                                  if (current.includes(trimmed)) return prev
                                  return {
                                    ...prev,
                                    filterContents: {
                                      ...prev.filterContents,
                                      [id]: [...current, trimmed],
                                    },
                                  }
                                })
                              }
                              setNewContentLabel("")
                              setAddingContentFor(null)
                            }}
                            className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
                          >
                            Add
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAddingContentFor(id)
                            setNewContentLabel("")
                          }}
                          className="mt-1 inline-flex items-center gap-1.5 rounded-md px-2 py-2 text-sm font-medium text-primary hover:bg-primary/5"
                        >
                          <Plus className="size-4" aria-hidden="true" />
                          Add sub-filter
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
          {dragIndex !== null && dropInsertAt === order.length ? (
            <div className="relative h-0">
              <div className={dropLineClassName} aria-hidden="true" />
            </div>
          ) : null}
        </div>

        <div className="mt-4 pl-11">
          {addingFocus ? (
            <div className="rounded-lg border border-border bg-card p-4">
              {hiddenCatalog.length > 0 ? (
                <div className="space-y-1">
                  <p className="px-1 text-sm font-semibold text-foreground">
                    Add a category
                  </p>
                  {hiddenCatalog.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => addCatalogItem(item.id)}
                      className="flex w-full items-center rounded-md px-2 py-2.5 text-left text-sm text-foreground hover:bg-muted"
                    >
                      {filterBucketLabel(draft, item.id)}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-1 text-sm text-foreground/75">
                  All suggested categories are already shown. Add a custom one below.
                </p>
              )}
              <div className="mt-2 flex gap-2 border-t border-border px-1 pt-3">
                <input
                  type="text"
                  value={newFocusLabel}
                  onChange={(e) => setNewFocusLabel(e.target.value)}
                  placeholder="Or type a custom category…"
                  className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addCustomFilter(newFocusLabel)
                    }
                    if (e.key === "Escape") {
                      setNewFocusLabel("")
                      setAddingFocus(false)
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => addCustomFilter(newFocusLabel)}
                  className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewFocusLabel("")
                    setAddingFocus(false)
                  }}
                  className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-muted"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddingFocus(true)}
              className="inline-flex items-center gap-1.5 rounded-md px-1 py-2 text-sm font-medium text-primary hover:bg-primary/5"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add category
            </button>
          )}
        </div>
      </SetupShell>
    )
  }

  if (stepId === "automation") {
    const options: {
      id: AutomationMode
      label: string
      detail: string
      recommended?: boolean
    }[] = [
      {
        id: "recommend-only",
        label: "Recommend only",
        detail: "I review everything before action is taken.",
        recommended: true,
      },
      {
        id: "route-high-confidence-admin",
        label: "Assist with routine administrative work",
        detail:
          "High-confidence scheduling and administrative requests can be routed automatically.",
      },
    ]
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Automation"
        description="Choose where automated help should apply for matching messages."
        onBack={goBack}
        onContinue={goNext}
      >
        <div className="space-y-3">
          {options.map((option) => {
            const selected = draft.automationMode === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, automationMode: option.id }))
                }
                className={cn(
                  "w-full rounded-lg border px-5 py-4 text-left transition-colors",
                  selected
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-base font-semibold text-foreground">
                    {option.label}
                  </span>
                  {option.recommended ? (
                    <span className="text-sm font-medium text-primary">
                      Recommended
                    </span>
                  ) : null}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-foreground/75">
                  {option.detail}
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-foreground/75">
          You can change these settings later, or fine-tune them further to match how your
          practice actually works.
        </p>
      </SetupShell>
    )
  }

  return (
    <SetupShell
      stepId={stepId}
      stepIndex={stepIndex}
      title="Preview"
      description="Make sure everything is correct before continuing."
      onBack={goBack}
      continueLabel="Continue to Smart View"
      continueDisabled={!draft.safetyAcknowledged}
      onContinue={() => {
        completeSetup({
          ...draft,
          role: "physician" as ClinicianRole,
          safetyAcknowledged: true,
        })
        router.push("/")
      }}
    >
      <div className="mb-6">
        <div className="space-y-6 rounded-lg border border-border bg-card p-5">
          {formatPrefsSummary(draft).map((section) => (
            <div key={section.id} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-foreground">
                  {section.title}
                </p>
                <button
                  type="button"
                  onClick={() => setStepIndex(SETUP_STEPS.indexOf(section.id))}
                  className="text-sm font-medium text-primary hover:text-primary/80"
                >
                  Edit
                </button>
              </div>
              <ul className="space-y-1.5">
                {section.lines.map((line) => (
                  <li key={line} className="text-sm leading-snug text-foreground/80">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <h3 className="mb-3 text-base font-semibold text-foreground">
        Lastly, we take your settings seriously.
      </h3>
      <ul className="space-y-3 rounded-lg border border-border bg-card p-5">
        {SAFETY_COMMITMENTS.map((item) => (
          <li key={item} className="flex gap-3 text-sm text-foreground">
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
          I&apos;ve reviewed how Smart View will help me and these commitments, and I&apos;m
          ready to continue.
        </span>
      </label>
    </SetupShell>
  )
}

function ChoiceBlock({
  prompt,
  options,
  value,
  customNote,
  onSelect,
  onCustomNote,
  bare = false,
}: {
  prompt: string
  options: { id: SituationAction; label: string }[]
  value: SituationAction
  customNote?: string
  onSelect: (action: SituationAction) => void
  onCustomNote: (note: string) => void
  bare?: boolean
}) {
  return (
    <div
      className={
        bare ? undefined : "rounded-lg border border-border bg-card px-5 py-5"
      }
    >
      <p className="text-base font-medium text-foreground">{prompt}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            className={cn(
              "min-h-10 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors",
              value === option.id
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      {value === "something-else" && (
        <input
          type="text"
          value={customNote ?? ""}
          onChange={(e) => onCustomNote(e.target.value)}
          placeholder="Describe how you usually handle this…"
          className="mt-3 w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      )}
    </div>
  )
}
