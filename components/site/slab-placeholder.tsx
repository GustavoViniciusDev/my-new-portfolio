import Link from "next/link"
import { LoopVideo } from "./loop-video"
import { cn } from "@/lib/utils"
import styles from "./slab-placeholder.module.css"

type SlabPlaceholderProps = {
  href: string
  label: string
  video: string
  poster: string
  className?: string
}

/** Glass screen showing a real site recording. CSS stand-in until the R3F Slab (Phase 3–4). */
export function SlabPlaceholder({ href, label, video, poster, className }: SlabPlaceholderProps) {
  return (
    <Link href={href} aria-label={label} data-cursor="Ver case" className={cn("relative block", styles.root, className)}>
      <span className={styles.glow} aria-hidden="true" />
      <span className={styles.slab}>
        <span className={styles.screen}>
          <LoopVideo src={video} poster={poster} />
        </span>
      </span>
    </Link>
  )
}
