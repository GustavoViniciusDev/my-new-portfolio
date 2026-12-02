"use client"

import { useSyncExternalStore } from "react"

/** Subscribes to a media query. Returns false during SSR and the first client render. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query)
      mq.addEventListener("change", onChange)
      return () => mq.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export const FINE_POINTER_MOTION = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
