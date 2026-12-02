"use client"

import { useEffect } from "react"

/**
 * Feeds the cursor position to any [data-spot] element as --mx / --my (px),
 * so its CSS glow (.spot in globals.css) sits exactly under the pointer.
 * One delegated listener for the whole page, at most one write per frame.
 */
export function Spotlight() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return
    let frame = 0
    let last: PointerEvent | null = null
    const write = () => {
      frame = 0
      const e = last
      if (!e) return
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-spot]")
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty("--mx", `${e.clientX - r.left}px`)
      el.style.setProperty("--my", `${e.clientY - r.top}px`)
    }
    const onMove = (e: PointerEvent) => {
      last = e
      if (!frame) frame = requestAnimationFrame(write)
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      window.removeEventListener("pointermove", onMove)
      cancelAnimationFrame(frame)
    }
  }, [])
  return null
}
