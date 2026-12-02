import { projectsSection } from "@/lib/content"
import { cn } from "@/lib/utils"

/** Visible "Conceito" label: concepts are never presented as client work (brief §13). */
export function ConceptBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "label inline-flex items-center rounded-full border border-line-strong bg-base/70 px-3 py-1.5 text-fg backdrop-blur",
        className,
      )}
    >
      {projectsSection.conceptBadge}
    </span>
  )
}
