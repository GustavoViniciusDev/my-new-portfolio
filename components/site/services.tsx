import { SectionHeading } from "./section-heading"
import { services } from "@/lib/content"

/** Skeleton: plain stack. Phase 6 makes these stacked sticky cards. */
export function Services() {
  return (
    <section id="servicos" aria-labelledby="servicos-title" className="scroll-mt-16 px-gutter py-[14vh]">
      <SectionHeading index="04" label={services.label} title={services.title} id="servicos-title" />

      <ol className="mt-[8vh] grid gap-4">
        {services.items.map((service, index) => (
          <li
            key={service.title}
            data-service
            className="grid gap-8 rounded-card border border-line bg-surface-1 p-6 md:min-h-[46vh] md:grid-cols-12 md:content-between md:p-12"
          >
            <p className="label text-accent md:col-span-12">{String(index + 1).padStart(2, "0")}</p>
            <h3 className="font-display text-title font-medium md:col-span-6">{service.title}</h3>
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
