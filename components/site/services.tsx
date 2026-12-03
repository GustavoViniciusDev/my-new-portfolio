import { SectionHeading } from "./section-heading"
import { services } from "@/lib/content"

/** Four compact rows: what to buy, in one glance. */
export function Services() {
  return (
    <section id="servicos" aria-labelledby="servicos-title" className="scroll-mt-16 mx-gutter my-[6vh] panel px-[clamp(1.25rem,4vw,4rem)] py-[10vh]">
      <SectionHeading index="02" label={services.label} title={services.title} id="servicos-title" />

      <ol className="mt-[8vh] grid gap-4">
        {services.items.map((service, index) => (
          <li
            key={service.title}
            data-service
            data-spot=""
            className="spot [--spot-color:rgb(255_106_26/0.13)] [--spot-size:340px] transition-colors duration-300 hover:border-accent/35 relative grid gap-6 rounded-card border border-line bg-surface-2 p-4 sm:p-6 md:grid-cols-12 md:items-start md:gap-4 lg:gap-8 lg:p-10"
          >
            <p className="label text-accent md:col-span-1 md:pt-2">{String(index + 1).padStart(2, "0")}</p>
            <h3 className="font-display text-title font-medium md:col-span-5">{service.title}</h3>
            <div className="grid gap-6 md:col-span-5 md:col-start-8">
              <p className="text-lead text-fg-muted">{service.text}</p>
              <ul className="label flex flex-wrap gap-2 text-fg-muted">
                {service.deliverables.map((item) => (
                  <li key={item} className="rounded-full border border-line px-3 py-1.5">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
