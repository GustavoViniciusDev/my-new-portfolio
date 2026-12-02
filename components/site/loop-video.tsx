"use client"

import { useEffect, useRef } from "react"
import { REDUCED_MOTION, useMediaQuery } from "@/components/motion/use-media-query"
import { cn } from "@/lib/utils"

type LoopVideoProps = {
  src: string
  poster: string
  className?: string
}

/**
 * Muted decorative loop. Plays only while on screen; stays on its poster under reduced motion.
 * Hidden from assistive tech: the surrounding link or heading carries the meaning.
 */
export function LoopVideo({ src, poster, className }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = useMediaQuery(REDUCED_MOTION)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      el.pause()
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {})
        else el.pause()
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced, src])

  return (
    <video
      ref={ref}
      className={cn("block size-full object-cover object-top", className)}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    />
  )
}
