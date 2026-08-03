"use client"

import { useEffect, useRef, useState, type DragEvent } from "react"
import { useRouter } from "next/navigation"
import { Menu } from "@base-ui/react/menu"
import { Check, GripVertical, MoreHorizontal, Pin, Plus } from "lucide-react"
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
  ACTION_HELP,
  deriveFilterContents,
  filterContentLabel,
  formatPrefsSummary,
  hasFilterContents,
  isCustomFilter,
  nextDuplicateCategoryId,
  resolveCategoryLabel,
  unassignedSituationIds,
  withLockedPriorityFirst,
  LOCKED_PRIORITY_ID,
  type AutomationMode,
  type ClinicianRole,
  type PriorityItemId,
  type SituationAction,
  type SituationId,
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
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")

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
        description="We'll use your role as a starting point for tailoring your workflow."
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
        description="Choose the action you'd usually take for each request. We'll recommend that action when similar messages arrive."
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
      if (insertAt === from || insertAt === from + 1) {
        setDropInsert(null)
      } else {
        setDropInsert(insertAt)
      }
    }

    const dropLineClassName =
      "pointer-events-none absolute -top-1.5 right-0 left-0 z-10 h-1 rounded-full bg-foreground"

    function hideItem(id: string) {
      if (id === LOCKED_PRIORITY_ID) return
      if (order.length <= 2) return
      commitOrder(order.filter((item) => item !== id))
    }

    function deleteItem(id: string) {
      if (!isCustomFilter(id)) return
      if (order.length <= 2) return
      setDraft((prev) => {
        const { [id]: _removedContents, ...restContents } = prev.filterContents ?? {}
        const { [id]: _removedLabel, ...restLabels } = prev.categoryLabels ?? {}
        return {
          ...prev,
          priorityOrder: withLockedPriorityFirst(
            prev.priorityOrder.filter((item) => item !== id),
          ),
          filterContents: restContents,
          categoryLabels: restLabels,
        }
      })
    }

    function duplicateItem(id: string) {
      if (id === LOCKED_PRIORITY_ID) return
      const newId = nextDuplicateCategoryId(draft, id)
      const sourceContents =
        id === LOCKED_PRIORITY_ID ? [] : [...(draft.filterContents?.[id] ?? [])]
      setDraft((prev) => {
        const current = withLockedPriorityFirst(prev.priorityOrder)
        const at = current.indexOf(id)
        const nextOrder = [...current]
        nextOrder.splice(at < 0 ? nextOrder.length : at + 1, 0, newId)
        return {
          ...prev,
          priorityOrder: withLockedPriorityFirst(nextOrder),
          filterContents: {
            ...prev.filterContents,
            [newId]: sourceContents,
          },
        }
      })
    }

    function commitRename(id: string) {
      const trimmed = renameValue.trim()
      setRenamingId(null)
      setRenameValue("")
      if (!trimmed) return
      const current = resolveCategoryLabel(draft, id)
      if (trimmed === current) return
      setDraft((prev) => ({
        ...prev,
        categoryLabels: {
          ...prev.categoryLabels,
          [id]: trimmed,
        },
      }))
    }

    function startRename(id: string) {
      setRenamingId(id)
      setRenameValue(resolveCategoryLabel(draft, id))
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

    function removeSituationFromCategory(categoryId: string, entry: string) {
      setDraft((prev) => ({
        ...prev,
        filterContents: {
          ...prev.filterContents,
          [categoryId]: (prev.filterContents?.[categoryId] ?? []).filter(
            (item) => item !== entry,
          ),
        },
      }))
    }

    function assignSituationToCategory(situationId: SituationId, categoryId: string) {
      if (categoryId === LOCKED_PRIORITY_ID) return
      setDraft((prev) => {
        const nextContents: Record<string, string[]> = {
          ...prev.filterContents,
        }
        for (const key of Object.keys(nextContents)) {
          if (key === LOCKED_PRIORITY_ID) continue
          nextContents[key] = (nextContents[key] ?? []).filter(
            (item) => item !== situationId,
          )
        }
        const target = nextContents[categoryId] ?? []
        nextContents[categoryId] = target.includes(situationId)
          ? target
          : [...target, situationId]
        return {
          ...prev,
          filterContents: nextContents,
        }
      })
    }

    const unassigned = unassignedSituationIds(draft.filterContents)
    const assignableCategories = order.filter((id) => id !== LOCKED_PRIORITY_ID)

    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Organize your inbox"
        description="Now let's organize the requests you just configured into the sections you'd like to see in your inbox."
        onBack={goBack}
        onContinue={() => {
          commitOrder(order)
          goNext()
        }}
      >
        <div className="space-y-3">
          {order.map((id, index) => {
            const label = resolveCategoryLabel(draft, id)
            const isLocked = id === LOCKED_PRIORITY_ID
            const isCustom = isCustomFilter(id)
            const isUrgentClinical = isLocked
            const showDropLineBefore =
              dragIndex !== null && dropInsertAt === index
            const canHide = !isLocked && order.length > 2
            const canDelete = isCustom && order.length > 2
            return (
              <div
                key={id}
                className="relative"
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
                <div
                  className={cn(
                    "overflow-hidden rounded-lg border border-border bg-card",
                    !isLocked && dragIndex === index && "opacity-50",
                  )}
                >
                  <div
                    draggable={!isLocked && renamingId !== id}
                    onDragStart={(e) => {
                      if (isLocked || renamingId === id) return
                      e.dataTransfer.effectAllowed = "move"
                      dragIndexRef.current = index
                      setDragIndex(index)
                      setDropInsert(null)
                    }}
                    onDragEnd={clearDrag}
                    className="flex items-center gap-3 px-4 py-3.5"
                  >
                    {isLocked ? (
                      <span
                        className="flex w-5 shrink-0 items-center justify-center text-foreground/70"
                        aria-label="Pinned first"
                      >
                        <Pin className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    ) : (
                      <span
                        className="cursor-grab text-foreground/70 active:cursor-grabbing"
                        aria-hidden="true"
                      >
                        <GripVertical className="size-5" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      {renamingId === id ? (
                        <input
                          autoFocus
                          type="text"
                          value={renameValue}
                          aria-label={`Rename ${label}`}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={() => commitRename(id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault()
                              commitRename(id)
                            }
                            if (e.key === "Escape") {
                              setRenamingId(null)
                              setRenameValue("")
                            }
                          }}
                          className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-base font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                        />
                      ) : (
                        <span
                          className="block text-base font-semibold text-foreground"
                          aria-label={label}
                        >
                          {label}
                        </span>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Menu.Root>
                        <Menu.Trigger
                          aria-label={`Actions for ${label}`}
                          className="inline-flex size-9 items-center justify-center rounded-md text-foreground/70 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                        >
                          <MoreHorizontal className="size-5" aria-hidden="true" />
                        </Menu.Trigger>
                        <Menu.Portal>
                          <Menu.Positioner className="z-50 outline-none" sideOffset={4}>
                            <Menu.Popup className="min-w-[10rem] origin-[var(--transform-origin)] rounded-md border border-border bg-card py-1 shadow-md outline-none">
                              <Menu.Item
                                onClick={() => startRename(id)}
                                className="cursor-pointer px-3 py-2 text-sm text-foreground outline-none data-[highlighted]:bg-muted"
                              >
                                Rename
                              </Menu.Item>
                              {!isLocked ? (
                                <>
                                  <Menu.Item
                                    disabled={!canHide}
                                    onClick={() => hideItem(id)}
                                    className="cursor-pointer px-3 py-2 text-sm text-foreground outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-muted"
                                  >
                                    Hide
                                  </Menu.Item>
                                  <Menu.Item
                                    onClick={() => duplicateItem(id)}
                                    className="cursor-pointer px-3 py-2 text-sm text-foreground outline-none data-[highlighted]:bg-muted"
                                  >
                                    Duplicate
                                  </Menu.Item>
                                  {isCustom ? (
                                    <Menu.Item
                                      disabled={!canDelete}
                                      onClick={() => deleteItem(id)}
                                      className="cursor-pointer px-3 py-2 text-sm text-foreground outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-muted"
                                    >
                                      Delete
                                    </Menu.Item>
                                  ) : null}
                                </>
                              ) : null}
                            </Menu.Popup>
                          </Menu.Positioner>
                        </Menu.Portal>
                      </Menu.Root>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-0">
                    <p className="px-2 text-xs font-medium uppercase tracking-wide text-foreground/55">
                      Includes
                    </p>
                    {isUrgentClinical ? (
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
                        {addingUrgent ? (
                          <div className="flex gap-2 px-2 py-1.5 sm:col-span-2">
                            <input
                              type="text"
                              value={newUrgentLabel}
                              onChange={(e) => setNewUrgentLabel(e.target.value)}
                              placeholder="Add another example…"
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
                            className="inline-flex items-center gap-1.5 rounded-md px-2 py-2.5 text-sm font-medium text-primary hover:bg-primary/5"
                          >
                            <Plus className="size-4" aria-hidden="true" />
                            Add another example
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="mt-1 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                        {(draft.filterContents?.[id] ?? []).length === 0 &&
                        addingContentFor !== id ? (
                          <p className="px-2 py-2.5 text-sm text-foreground/75 sm:col-span-2">
                            No requests in this section yet.
                          </p>
                        ) : null}
                        {(draft.filterContents?.[id] ?? []).map((entry) => (
                          <label
                            key={entry}
                            className="flex items-center gap-3 rounded-md px-2 py-2.5 text-sm text-foreground hover:bg-muted/40"
                          >
                            <input
                              type="checkbox"
                              checked
                              onChange={() => removeSituationFromCategory(id, entry)}
                              className="size-4 shrink-0 rounded border-border"
                            />
                            {filterContentLabel(entry)}
                          </label>
                        ))}
                        {addingContentFor === id ? (
                          <div className="flex gap-2 px-2 py-1.5 sm:col-span-2">
                            <input
                              type="text"
                              value={newContentLabel}
                              onChange={(e) => setNewContentLabel(e.target.value)}
                              placeholder="Add another example…"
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
                            className="inline-flex items-center gap-1.5 rounded-md px-2 py-2.5 text-sm font-medium text-primary hover:bg-primary/5"
                          >
                            <Plus className="size-4" aria-hidden="true" />
                            Add another example
                          </button>
                        )}
                      </div>
                    )}
                  </div>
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

        {unassigned.length > 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-border bg-muted/30 p-4">
            <p className="text-sm font-semibold text-foreground">Unassigned</p>
            <p className="mt-1 text-sm text-foreground/70">
              Requests from Actions that aren&apos;t in a section yet.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
              {unassigned.map((situationId) => (
                <div
                  key={situationId}
                  className="flex flex-wrap items-baseline rounded-md px-2 py-2.5 text-sm text-foreground"
                >
                  <span>{filterContentLabel(situationId)}</span>
                  {assignableCategories.length > 0 ? (
                    <Menu.Root>
                      <Menu.Trigger
                        aria-label={`Add ${filterContentLabel(situationId)} to a category`}
                        className="ml-1.5 rounded-md px-1 py-0.5 text-xs font-medium text-primary outline-none hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        Add to Category
                      </Menu.Trigger>
                      <Menu.Portal>
                        <Menu.Positioner className="z-50 outline-none" sideOffset={4}>
                          <Menu.Popup className="min-w-[11rem] origin-[var(--transform-origin)] rounded-md border border-border bg-card py-1 shadow-md outline-none">
                            {assignableCategories.map((categoryId) => (
                              <Menu.Item
                                key={categoryId}
                                onClick={() =>
                                  assignSituationToCategory(situationId, categoryId)
                                }
                                className="cursor-pointer px-3 py-2 text-sm text-foreground outline-none data-[highlighted]:bg-muted"
                              >
                                {resolveCategoryLabel(draft, categoryId)}
                              </Menu.Item>
                            ))}
                          </Menu.Popup>
                        </Menu.Positioner>
                      </Menu.Portal>
                    </Menu.Root>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-4">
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
                      {resolveCategoryLabel(draft, item.id)}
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
    }[] = [
      {
        id: "recommend-only",
        label: "Recommend only",
        detail:
          "Every message stays in your review. Smart View recommends the next step.",
      },
      {
        id: "route-high-confidence-admin",
        label: "Assist with routine administrative work",
        detail:
          "For routine scheduling and administrative requests you're comfortable with, Smart View can prepare the next step. You stay in control of what requires your review.",
      },
    ]
    return (
      <SetupShell
        stepId={stepId}
        stepIndex={stepIndex}
        title="Automation"
        description="Choose how you'd like Smart View to assist with different types of work."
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
                <span className="block text-base font-semibold text-foreground">
                  {option.label}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-foreground/75">
                  {option.detail}
                </span>
              </button>
            )
          })}
        </div>
      </SetupShell>
    )
  }

  return (
    <SetupShell
      stepId={stepId}
      stepIndex={stepIndex}
      title="Final review"
      description="Review your workflow preferences before getting started."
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
            title={ACTION_HELP[option.id]}
            aria-label={`${option.label}. ${ACTION_HELP[option.id]}`}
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
