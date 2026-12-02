"use client"

import { useEffect, type ReactNode } from "react"
import { ReactLenis, useLenis } from "lenis/react"
import "lenis/dist/lenis.css"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { REDUCED_MOTION, useMediaQuery } from "./use-media-query"

/**
 * Drives Lenis from GSAP's ticker (one clock for scroll and ScrollTrigger) and feeds Lenis scroll
 * events to ScrollTrigger. Waits for the Lenis instance: ReactLenis creates it after mount, and
 * without a raf loop Lenis swallows wheel events and the page does not scroll at all.
 */
function LenisGsapBridge() {
  const lenis = useLenis(ScrollTrigger.update)

  useEffect(() => {
    if (!lenis) return
    const update = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    return () => gsap.ticker.remove(update)
  }, [lenis])

  return null
}

/** Lenis smooth scroll (lerp 0.1). Disabled entirely under prefers-reduced-motion: native scroll. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useMediaQuery(REDUCED_MOTION)

  if (reduced) return <>{children}</>

  return (
    <ReactLenis root options={{ lerp: 0.1, autoRaf: false, anchors: true }}>
      <LenisGsapBridge />
      {children}
    </ReactLenis>
  )
}
