"use client"

import type { ReactNode } from "react"
import { ResolutionsProvider } from "@/components/resolutions-provider"

export function AppProviders({ children }: { children: ReactNode }) {
  return <ResolutionsProvider>{children}</ResolutionsProvider>
}
