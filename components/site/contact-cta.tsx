import { Magnetic } from "@/components/motion/magnetic"
import { TextReveal } from "@/components/motion/text-reveal"
import { Button, RollLabel } from "@/components/ui/button"
import { contact, whatsappLink } from "@/lib/content"
import { site } from "@/lib/site"

function Marquee({ words }: { words: readonly string[] }) {
  // Two identical halves; the track slides by -50% for a seamless loop. Phase 6 ties speed to scroll velocity.
  const half = (copy: number) => (
    <ul aria-hidden={copy > 0 ? "true" : undefined} className="flex shrink-0 items-center">
      {[...words, ...words].map((word, index) => (
        <li key={`${copy}-${index}`} className="flex items-center">
          <span className={index % 2 ? "marquee-outline" : undefined}>{word}</span>
          <span aria-hidden="true" className="mx-[0.35em] inline-block size-[0.14em] rounded-full bg-accent" />
        </li>
      ))}
    </ul>
  )

  return (
    <div className="overflow-hidden py-4">
      <div className="marquee-track flex w-max font-display text-[clamp(3rem,9vw,9rem)] leading-none font-semibold uppercase">
        {half(0)}
        {half(1)}
      </div>
    </div>
  )
}

export function ContactCta() {
  return (
    <section id="contato" aria-labelledby="contato-title" className="scroll-mt-16 overflow-hidden mx-gutter my-[6vh] panel py-[12vh]">
      <div className="px-gutter">
        <p className="label text-fg-muted">
          <span className="text-accent">05</span> — {contact.label}
        </p>
        <TextReveal as="h2" id="contato-title" className="mt-6 font-display text-hero font-semibold text-balance uppercase">
          {contact.title}
        </TextReveal>
      </div>

      <div className="my-[10vh]">
        <Marquee words={contact.marquee} />
      </div>

      <div className="grid gap-8 px-gutter md:grid-cols-12 md:items-end">
        <p className="max-w-[30ch] text-lead text-fg-muted md:col-span-5">{contact.text}</p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 md:col-span-7 md:justify-end">
          <Magnetic>
            <Button asChild size="lg">
              <a href={whatsappLink(contact.whatsappMessage)} target="_blank" rel="noreferrer">
                <RollLabel>{contact.whatsappCta}</RollLabel>
              </a>
            </Button>
          </Magnetic>
          <Button asChild variant="link" className="max-w-full min-w-0 text-lead whitespace-normal [overflow-wrap:anywhere]">
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </Button>
        </div>
      </div>
    </section>
  )
}
