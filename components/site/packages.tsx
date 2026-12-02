import { Button, RollLabel } from "@/components/ui/button"
import { SectionHeading } from "./section-heading"
import { packages, whatsappLink } from "@/lib/content"

export function Packages() {
  return (
    <section id="pacotes" aria-labelledby="pacotes-title" className="scroll-mt-16 px-gutter py-[14vh]">
      <SectionHeading index="05" label={packages.label} title={packages.title} id="pacotes-title" />

      <ul className="mt-[8vh] grid gap-4 lg:grid-cols-3">
        {packages.items.map((pack) => (
          <li key={pack.name} data-package className="flex flex-col gap-8 rounded-card border border-line bg-surface-1 p-6 md:p-8">
            <div>
              <h3 className="font-display text-title font-medium">{pack.name}</h3>
              <p className="mt-3 text-fg-muted">{pack.text}</p>
            </div>
            <p className="border-y border-line py-6">
              <span className="label block text-fg-muted">{packages.priceLabel}</span>
              <span className="mt-2 block font-display text-[clamp(2.5rem,4vw,3.5rem)] leading-none font-medium tabular-nums">
                {packages.pricePlaceholder}
              </span>
            </p>
            <ul className="grid gap-3 text-fg-muted">
              {pack.includes.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-fg-muted" />
                  {item}
                </li>
              ))}
            </ul>
            <Button asChild variant="ghost" className="mt-auto self-start">
              <a href={whatsappLink(`Olá, Gustavo! Quero saber sobre o pacote ${pack.name}.`)} target="_blank" rel="noreferrer">
                <RollLabel>{packages.cta}</RollLabel>
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
