"use client"

import { useRef, type CSSProperties, type ElementType, type ReactNode } from "react"
import { gsap, SplitText, useGSAP } from "@/lib/gsap"

type TextRevealProps = {
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span"
  children: ReactNode
  className?: string
  id?: string
  style?: CSSProperties
  /** Seconds before the first line starts. */
  delay?: number
  /** Seconds between lines (brief: 0.08). */
  stagger?: number
  /** "mount" plays immediately (hero); "scroll" plays once when 12% into the viewport. */
  trigger?: "mount" | "scroll"
}

/**
 * Vertical Cut Reveal: each line rises out of its own mask (SplitText lines + mask).
 * Reduced motion gets a short opacity fade instead. Text is hidden by CSS until split (no flash),
 * and stays visible when JS is unavailable.
 */
export function TextReveal({ as = "div", children, className, id, style, delay = 0, stagger = 0.08, trigger = "scroll" }: TextRevealProps) {
  const ref = useRef<HTMLElement>(null)
  const Tag = as as ElementType

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: reduce)", () => {
        el.dataset.revealed = "true"
        gsap.from(el, { opacity: 0, duration: 0.6, ease: "power1.out", delay })
      })

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "reveal-line",
          autoSplit: true,
          onSplit(self) {
            el.dataset.revealed = "true"
            return gsap.from(self.lines, {
              yPercent: 120,
              duration: 1.1,
              ease: "expo.out",
              stagger,
              delay,
              scrollTrigger: trigger === "scroll" ? { trigger: el, start: "top 88%", once: true } : undefined,
            })
          },
        })
        return () => split.revert()
      })

      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} id={id} data-text-reveal="" className={className} style={style}>
      {children}
    </Tag>
  )
}
