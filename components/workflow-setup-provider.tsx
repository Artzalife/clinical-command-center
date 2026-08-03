"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  PHYSICIAN_DEFAULTS,
  SETUP_STEPS,
  withLockedPriorityFirst,
  type SetupStepId,
  type WorkflowPrefs,
} from "@/lib/workflow-setup"

type WorkflowSetupContextValue = {
  prefs: WorkflowPrefs | null
  draft: WorkflowPrefs
  completed: boolean
  stepIndex: number
  stepId: SetupStepId
  setDraft: (updater: WorkflowPrefs | ((prev: WorkflowPrefs) => WorkflowPrefs)) => void
  setStepIndex: (index: number) => void
  goNext: () => void
  goBack: () => void
  completeSetup: (prefs?: WorkflowPrefs) => void
  editSetup: () => void
  resetSetup: () => void
}

const WorkflowSetupContext = createContext<WorkflowSetupContextValue | null>(null)

export function WorkflowSetupProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<WorkflowPrefs | null>(null)
  const [draft, setDraftState] = useState<WorkflowPrefs>(PHYSICIAN_DEFAULTS)
  const [completed, setCompleted] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)

  const setDraft = useCallback(
    (updater: WorkflowPrefs | ((prev: WorkflowPrefs) => WorkflowPrefs)) => {
      setDraftState((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater
        return {
          ...PHYSICIAN_DEFAULTS,
          ...next,
          situations: { ...PHYSICIAN_DEFAULTS.situations, ...next.situations },
          outcomes: { ...PHYSICIAN_DEFAULTS.outcomes, ...next.outcomes },
          priorityOrder: withLockedPriorityFirst(
            next.priorityOrder && next.priorityOrder.length > 0
              ? next.priorityOrder
              : PHYSICIAN_DEFAULTS.priorityOrder,
          ),
          alwaysAttention: {
            ...PHYSICIAN_DEFAULTS.alwaysAttention,
            ...next.alwaysAttention,
          },
          customUrgentLabels:
            next.customUrgentLabels ?? PHYSICIAN_DEFAULTS.customUrgentLabels,
          filterContents: {
            ...PHYSICIAN_DEFAULTS.filterContents,
            ...next.filterContents,
          },
          categoryLabels: {
            ...PHYSICIAN_DEFAULTS.categoryLabels,
            ...next.categoryLabels,
          },
        }
      })
    },
    [],
  )

  const goNext = useCallback(() => {
    setStepIndex((i) => Math.min(i + 1, SETUP_STEPS.length - 1))
  }, [])

  const goBack = useCallback(() => {
    setStepIndex((i) => Math.max(i - 1, 0))
  }, [])

  const completeSetup = useCallback((next?: WorkflowPrefs) => {
    const finalPrefs = { ...(next ?? draft), safetyAcknowledged: true }
    setDraftState(finalPrefs)
    setPrefs(finalPrefs)
    setCompleted(true)
  }, [draft])

  const editSetup = useCallback(() => {
    setDraftState((prev) => prefs ?? prev)
    setCompleted(false)
    // Step 3 (1-based): Common situations — back still reaches About / Welcome.
    setStepIndex(SETUP_STEPS.indexOf("situations"))
  }, [prefs])

  const resetSetup = useCallback(() => {
    setPrefs(null)
    setDraftState(PHYSICIAN_DEFAULTS)
    setCompleted(false)
    setStepIndex(0)
  }, [])

  const value = useMemo<WorkflowSetupContextValue>(
    () => ({
      prefs,
      draft,
      completed,
      stepIndex,
      stepId: SETUP_STEPS[stepIndex],
      setDraft,
      setStepIndex,
      goNext,
      goBack,
      completeSetup,
      editSetup,
      resetSetup,
    }),
    [
      prefs,
      draft,
      completed,
      stepIndex,
      setDraft,
      goNext,
      goBack,
      completeSetup,
      editSetup,
      resetSetup,
    ],
  )

  return (
    <WorkflowSetupContext.Provider value={value}>
      {children}
    </WorkflowSetupContext.Provider>
  )
}

export function useWorkflowSetup() {
  const ctx = useContext(WorkflowSetupContext)
  if (!ctx) {
    throw new Error("useWorkflowSetup must be used within WorkflowSetupProvider")
  }
  return ctx
}
