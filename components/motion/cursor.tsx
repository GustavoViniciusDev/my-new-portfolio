"use client"

import { useRef } from "react"
import { gsap, useGSAP } from "@/lib/gsap"
import { FINE_POINTER_MOTION, useMediaQuery } from "./use-media-query"

/**
 * Custom cursor: 8px dot + ring. The ring grows and shows a label over any element with
 * data-cursor="Ver case" (or "Play"), and swells slightly over plain links and buttons.
 * Only on fine pointers without reduced motion; the native cursor stays everywhere else.
 * Keyboard focus is untouched (outline comes from :focus-visible).
 */
export function Cursor() {
  const enabled = useMediaQuery(FINE_POINTER_MOTION)
  const root = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      if (!enabled || !root.current || !dot.current || !ring.current || !label.current) return
      const html = document.documentElement
      const rootEl = root.current
      const ringEl = ring.current
      const labelEl = label.current
      html.classList.add("has-cursor")

      const dotX = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3.out" })
      const dotY = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3.out" })
      const ringX = gsap.quickTo(ringEl, "x", { duration: 0.55, ease: "expo.out" })
      const ringY = gsap.quickTo(ringEl, "y", { duration: 0.55, ease: "expo.out" })

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return
        rootEl.dataset.visible = "true"
        dotX(e.clientX)
        dotY(e.clientY)
        ringX(e.clientX)
        ringY(e.clientY)
      }

      const onOver = (e: PointerEvent) => {
        const target = e.target instanceof Element ? e.target : null
        const labelled = target?.closest<HTMLElement>("[data-cursor]")
        if (labelled) {
          labelEl.textContent = labelled.dataset.cursor ?? ""
          rootEl.dataset.state = "label"
          return
        }
        rootEl.dataset.state = target?.closest("a, button, [role='button']") ? "hover" : "idle"
      }

      const onLeave = () => {
        rootEl.dataset.visible = "false"
      }
      const onDown = () => {
        rootEl.dataset.pressed = "true"
      }
      const onUp = () => {
        rootEl.dataset.pressed = "false"
      }

      window.addEventListener("pointermove", onMove, { passive: true })
      document.addEventListener("pointerover", onOver, { passive: true })
      document.documentElement.addEventListener("pointerleave", onLeave)
      window.addEventListener("pointerdown", onDown)
      window.addEventListener("pointerup", onUp)

      return () => {
        html.classList.remove("has-cursor")
        window.removeEventListener("pointermove", onMove)
        document.removeEventListener("pointerover", onOver)
        document.documentElement.removeEventListener("pointerleave", onLeave)
        window.removeEventListener("pointerdown", onDown)
        window.removeEventListener("pointerup", onUp)
      }
    },
    { dependencies: [enabled] },
  )

  if (!enabled) return null

  return (
    // The root is not positioned, so each fixed child blends (difference) against the page itself.
    <div ref={root} data-visible="false" data-state="idle" aria-hidden="true" className="cursor-root">
      <div ref={ring} className="cursor-ring">
        <div className="cursor-circle">
          <span ref={label} className="cursor-label" />
        </div>
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  )
}
