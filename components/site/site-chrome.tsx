"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

/** Concept sites and prospect demos (/p/) that bring their own look: the portfolio's backdrop, grain and cursor stay off there. */
const IMMERSIVE_ROUTES = ["/conceitos/fresta", "/p/"]

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (IMMERSIVE_ROUTES.some((route) => pathname?.startsWith(route))) return null
  return <>{children}</>
}
