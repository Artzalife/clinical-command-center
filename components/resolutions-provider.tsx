"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  clearPersistedResolutions,
  mergeResolutions,
  messageToResolution,
  type ResolvedAction,
} from "@/lib/resolutions"
import type { TriageMessage } from "@/lib/triage"

type ResolutionsContextValue = {
  approvedIds: Set<string>
  resolutions: ResolvedAction[]
  lastResolvedAt: Date | null
  resolveMessage: (message: TriageMessage, resolvedVia: string) => void
  hydrated: boolean
}

const ResolutionsContext = createContext<ResolutionsContextValue | null>(null)

export function ResolutionsProvider({ children }: { children: ReactNode }) {
  const [approvedIds, setApprovedIds] = useState<Set<string>>(new Set())
  const [storedResolutions, setStoredResolutions] = useState<ResolvedAction[]>([])
  const [lastResolvedAt, setLastResolvedAt] = useState<Date | null>(null)
  const [hydrated, setHydrated] = useState(false)

  // Demo mode: hard refresh starts clean — no persisted handled cards.
  useEffect(() => {
    clearPersistedResolutions()
    setApprovedIds(new Set())
    setStoredResolutions([])
    setLastResolvedAt(null)
    setHydrated(true)
  }, [])

  const resolutions = useMemo(
    () => mergeResolutions(storedResolutions),
    [storedResolutions],
  )

  const resolveMessage = useCallback(
    (message: TriageMessage, resolvedVia: string) => {
      if (approvedIds.has(message.id)) return

      const now = new Date()
      const record = messageToResolution(message, resolvedVia, now)
      const nextIds = new Set(approvedIds).add(message.id)
      const nextStored = [record, ...storedResolutions]

      setApprovedIds(nextIds)
      setStoredResolutions(nextStored)
      setLastResolvedAt(now)
    },
    [approvedIds, storedResolutions],
  )

  return (
    <ResolutionsContext.Provider
      value={{ approvedIds, resolutions, lastResolvedAt, resolveMessage, hydrated }}
    >
      {children}
    </ResolutionsContext.Provider>
  )
}

export function useResolutions() {
  const ctx = useContext(ResolutionsContext)
  if (!ctx) {
    throw new Error("useResolutions must be used within ResolutionsProvider")
  }
  return ctx
}
