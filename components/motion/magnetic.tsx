"use client"

import { useRef, type ReactNode } from "react"
import { gsap, useGSAP } from "@/lib/gsap"
import { FINE_POINTER_MOTION } from "./use-media-query"
import { cn } from "@/lib/utils"

type MagneticProps = {
  children: ReactNode
  /** Maximum pull in px (brief: ≤ 12). */
  strength?: number
  className?: string
}

/**
 * Pulls its child toward the pointer (max `strength` px) and springs back on leave.
 * Fine pointers without reduced motion only; elsewhere it is a plain inline-block wrapper.
 */
export function Magnetic({ children, strength = 12, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()

      mm.add(FINE_POINTER_MOTION, () => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "expo.out" })
        const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "expo.out" })
        const clamp = gsap.utils.clamp(-strength, strength)
        let rect = el.getBoundingClientRect()

        // Measure on enter, before any offset is applied, so the pull does not feed back into itself.
        const onEnter = () => {
          gsap.set(el, { x: 0, y: 0 })
          rect = el.getBoundingClientRect()
        }
        const onMove = (e: PointerEvent) => {
          xTo(clamp((e.clientX - (rect.left + rect.width / 2)) * 0.35))
          yTo(clamp((e.clientY - (rect.top + rect.height / 2)) * 0.35))
        }
        const onLeave = () => {
          xTo(0)
          yTo(0)
        }

        el.addEventListener("pointerenter", onEnter)
        el.addEventListener("pointermove", onMove)
        el.addEventListener("pointerleave", onLeave)
        return () => {
          el.removeEventListener("pointerenter", onEnter)
          el.removeEventListener("pointermove", onMove)
          el.removeEventListener("pointerleave", onLeave)
        }
      })

      return () => mm.revert()
    },
    { scope: ref, dependencies: [strength] },
  )

  return (
    <span ref={ref} className={cn("inline-block will-change-transform", className)}>
      {children}
    </span>
  )
}
