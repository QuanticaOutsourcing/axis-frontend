"use client"

import type React from "react"
import { FavoritesProvider } from "@/components/favorites-provider"

export function DashboardClientWrapper({ children }: { children: React.ReactNode }) {
  return (
    <FavoritesProvider>
      {children}
    </FavoritesProvider>
  )
}

