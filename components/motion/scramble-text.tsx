"use client"

import { useRef, type ElementType } from "react"
import { gsap, useGSAP } from "@/lib/gsap"

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

type ScrambleTextProps = {
  text: string
  as?: "span" | "p" | "div" | "li"
  className?: string
  /** Scramble once when it enters the viewport. */
  onView?: boolean
  /** Scramble again on hover of the closest link/button (or itself). */
  onHover?: boolean
  duration?: number
  delay?: number
}

/**
 * GSAP ScrambleText for mono labels, section numbers and menu items.
 * Screen readers get the clean text; the animated copy is aria-hidden. Off under reduced motion.
 */
export function ScrambleText({ text, as = "span", className, onView = true, onHover = true, duration = 0.8, delay = 0 }: ScrambleTextProps) {
  const ref = useRef<HTMLElement>(null)
  const inner = useRef<HTMLSpanElement>(null)
  const Tag = as as ElementType

  useGSAP(
    () => {
      const host = ref.current
      const el = inner.current
      if (!host || !el) return
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const scramble = { text, chars: CHARS, speed: 0.6, revealDelay: duration * 0.3 }

        if (onView) {
          gsap.to(el, {
            delay,
            duration,
            ease: "none",
            scrambleText: scramble,
            scrollTrigger: { trigger: host, start: "top 92%", once: true },
          })
        }

        if (!onHover) return
        const target = host.closest<HTMLElement>("a, button") ?? host
        const canHover = window.matchMedia("(hover: hover)")
        const onEnter = () => {
          if (canHover.matches) gsap.to(el, { duration, ease: "none", overwrite: true, scrambleText: scramble })
        }
        target.addEventListener("pointerenter", onEnter)
        return () => {
          target.removeEventListener("pointerenter", onEnter)
          gsap.killTweensOf(el)
        }
      })

      return () => mm.revert()
    },
    { scope: ref, dependencies: [text] },
  )

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span ref={inner} aria-hidden="true">
        {text}
      </span>
    </Tag>
  )
}
