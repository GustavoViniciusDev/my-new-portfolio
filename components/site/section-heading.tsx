import { ScrambleText } from "@/components/motion/scramble-text"
import { TextReveal } from "@/components/motion/text-reveal"
import { cn } from "@/lib/utils"

type SectionHeadingProps = {
  index: string
  label: string
  title: string
  /** id for the h2, referenced by the section's aria-labelledby. */
  id: string
  intro?: string
  className?: string
}

/** "02 — Projetos" label + display title, with an optional intro in the right-hand columns. */
export function SectionHeading({ index, label, title, id, intro, className }: SectionHeadingProps) {
  return (
    <div className={cn("grid gap-6 md:grid-cols-12 md:items-end", className)}>
      <div className="md:col-span-8">
        <p className="label text-fg-muted">
          <span className="text-accent">{index}</span> — <ScrambleText text={label} />
        </p>
        <TextReveal as="h2" id={id} className="mt-5 font-display text-display font-medium">
          {title}
        </TextReveal>
      </div>
      {intro ? <p className="max-w-[38ch] text-fg-muted md:col-span-4 md:justify-self-end">{intro}</p> : null}
    </div>
  )
}
