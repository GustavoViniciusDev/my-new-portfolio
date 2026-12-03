import { Button, RollLabel } from "@/components/ui/button"
import { SectionHeading } from "./section-heading"
import { packages, whatsappLink } from "@/lib/content"
import { cn } from "@/lib/utils"

export function Packages() {
  return (
    <section id="planos" aria-labelledby="planos-title" className="scroll-mt-16 mx-gutter my-[6vh] panel px-[clamp(1.25rem,4vw,4rem)] py-[10vh]">
      <SectionHeading index="04" label={packages.label} title={packages.title} intro={packages.intro} id="planos-title" />

      <ul className="mt-[8vh] grid gap-4 xl:grid-cols-3 xl:items-stretch">
        {packages.items.map((pack) => (
          <li
            key={pack.name}
            data-package
            data-spot=""
            className={cn(
              "spot [--spot-color:rgb(255_106_26/0.13)] [--spot-size:340px] transition-colors duration-300 hover:border-accent/35 relative flex flex-col gap-8 rounded-card border p-4 sm:p-6 xl:p-8",
              pack.featured ? "border-accent/60 bg-[#1d1d22] xl:-my-4 xl:py-12" : "border-line bg-surface-2",
            )}
          >
            {pack.featured && "badge" in pack ? (
              <span className="label absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-on-accent md:left-8">{pack.badge}</span>
            ) : null}
            <div>
              <h3 translate="no" className="label text-accent">
                {pack.name}
              </h3>
              <p className="mt-3 font-display text-title font-medium">{pack.subtitle}</p>
            </div>
            <p className="border-y border-line py-6">
              <span className="label block min-h-[1lh] text-fg-muted">{pack.prefix}</span>
              <span className="mt-2 block font-display text-[clamp(2.5rem,4vw,3.5rem)] leading-none font-medium tabular-nums">
                {pack.price}
              </span>
            </p>
            <ul className="grid gap-3 text-fg-muted">
              {pack.includes.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className={cn("mt-[0.6em] size-1.5 shrink-0 rounded-full", pack.featured ? "bg-accent" : "bg-fg-muted")} />
                  {item}
                </li>
              ))}
            </ul>
            <p className="label mt-auto text-fg-muted">
              {packages.deadlineLabel}: <span className="text-fg">{pack.deadline}</span>
            </p>
            <Button asChild variant={pack.featured ? "primary" : "ghost"} className="self-start">
              <a href={whatsappLink(`Olá, Gustavo! Quero saber sobre o plano ${pack.name}.`)} target="_blank" rel="noreferrer">
                <RollLabel>{pack.featured ? packages.featuredCta : packages.cta}</RollLabel>
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
