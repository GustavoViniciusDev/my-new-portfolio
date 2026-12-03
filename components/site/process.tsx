import { SectionHeading } from "./section-heading"
import { process } from "@/lib/content"

/** Skeleton: static timeline. Phase 6 lights each step as it scrolls in. */
export function Process() {
  return (
    <section id="processo" aria-labelledby="processo-title" className="scroll-mt-16 mx-gutter my-[6vh] panel px-[clamp(1.25rem,4vw,4rem)] py-[10vh]">
      <SectionHeading index="03" label={process.label} title={process.title} id="processo-title" />

      <ol className="mt-[8vh] grid gap-10 sm:grid-cols-2 xl:grid-cols-4 md:gap-6">
        {process.steps.map((step, index) => (
          <li key={step.title} data-step className="relative border-l border-line pl-6 md:border-t md:border-l-0 md:pt-8 md:pl-0">
            <span
              aria-hidden="true"
              className="absolute top-0 -left-[5px] size-[9px] rounded-full border border-line-strong bg-base md:-top-[5px] md:left-0"
            />
            <p className="label text-fg-muted">{String(index + 1).padStart(2, "0")}</p>
            <h3 className="mt-3 font-display text-2xl font-medium">{step.title}</h3>
            <p className="mt-3 max-w-[30ch] text-fg-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
