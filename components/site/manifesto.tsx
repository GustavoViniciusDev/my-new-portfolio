import { TextReveal } from "@/components/motion/text-reveal"
import { manifesto } from "@/lib/content"
import { site } from "@/lib/site"

export function Manifesto() {
  return (
    <section id="manifesto" aria-label={manifesto.label} className="grid gap-8 mx-gutter my-[6vh] panel px-[clamp(1.25rem,4vw,4rem)] py-[14vh] md:grid-cols-12">
      <p className="label text-fg-muted md:col-span-3">
        <span className="text-accent">01</span> — {manifesto.label}
      </p>
      <div className="md:col-span-9">
        <TextReveal as="p" stagger={0.05} className="font-display text-[clamp(1.75rem,3.4vw,3.25rem)] leading-[1.08] font-medium tracking-[-0.02em]">
          {manifesto.text}
        </TextReveal>
        <p className="mt-12 flex flex-wrap gap-x-3 gap-y-1 text-fg-muted">
          <span translate="no" className="text-fg">
            {site.name}
          </span>
          <span>{manifesto.signature}</span>
        </p>
      </div>
    </section>
  )
}
