import { Fragment } from "react"
import { Magnetic } from "@/components/motion/magnetic"
import { TextReveal } from "@/components/motion/text-reveal"
import { Button, RollLabel } from "@/components/ui/button"
import { SlabPlaceholder } from "./slab-placeholder"
import { hero } from "@/lib/content"
import { cases } from "@/lib/projects"

export function Hero() {
  const lead = cases[0]

  return (
    <section id="inicio" aria-labelledby="hero-title" className="relative grid min-h-svh grid-rows-[auto_1fr_auto] gap-8 px-gutter pt-24 pb-10">
      <div className="label flex justify-between gap-4 text-fg-muted">
        <span>{hero.kicker}</span>
        <span className="hidden sm:inline">{hero.location}</span>
      </div>

      <div className="relative grid content-center gap-8 md:block md:self-center">
        <TextReveal
          as="h1"
          id="hero-title"
          trigger="mount"
          delay={0.1}
          className="relative z-[1] font-display text-hero font-semibold uppercase"
        >
          {hero.title.map((line, index) => (
            <Fragment key={line}>
              <span className={index === 1 ? "block md:pl-[12vw]" : "block"}>{line}</span>{" "}
            </Fragment>
          ))}
        </TextReveal>

        {lead.media ? (
          <SlabPlaceholder
            href={`/projetos/${lead.slug}`}
            label={`Ver o case ${lead.name}`}
            video={lead.media.video}
            poster={lead.media.poster}
            className="z-[2] w-full md:absolute md:top-1/2 md:right-0 md:w-[min(40vw,600px)] md:-translate-y-[34%]"
          />
        ) : null}
      </div>

      <div className="relative z-[3] grid gap-6 md:grid-cols-12 md:items-end">
        <p className="max-w-[34ch] text-lead text-fg-muted md:col-span-5">{hero.subtitle}</p>
        <div className="flex flex-wrap gap-3 md:col-span-7 md:justify-end">
          <Magnetic>
            <Button asChild size="lg">
              <a href="#contato">
                <RollLabel>{hero.primaryCta}</RollLabel>
              </a>
            </Button>
          </Magnetic>
          <Magnetic>
            <Button asChild size="lg" variant="ghost">
              <a href="#projetos">
                <RollLabel>{hero.secondaryCta}</RollLabel>
              </a>
            </Button>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
