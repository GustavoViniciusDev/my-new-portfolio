import { CurrentYear } from "./current-year"
import { LocalClock } from "./local-clock"
import { footer, nav } from "@/lib/content"
import { site } from "@/lib/site"

export function SiteFooter({ base = "" }: { base?: string }) {
  return (
    <footer className="relative overflow-hidden border-t border-line px-gutter pt-16">
      <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-12">
        <div className="grid content-start gap-2 md:col-span-5">
          <a href={`mailto:${site.email}`} className="text-lead transition-colors hover:text-accent">
            {site.email}
          </a>
          <a href={site.whatsapp.url} target="_blank" rel="noreferrer" className="text-fg-muted transition-colors hover:text-fg">
            WhatsApp {site.whatsapp.display}
          </a>
        </div>
        <nav aria-label="Rodapé" className="md:col-span-3">
          <ul className="grid gap-2">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={`${base}${item.href}`} className="text-fg-muted transition-colors hover:text-fg">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="grid content-start gap-2 md:col-span-2">
          <li>
            <a href={site.social.linkedin} target="_blank" rel="noreferrer" className="text-fg-muted transition-colors hover:text-fg">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={site.social.github} target="_blank" rel="noreferrer" className="text-fg-muted transition-colors hover:text-fg">
              GitHub
            </a>
          </li>
        </ul>
        <LocalClock className="label text-fg-muted md:col-span-2 md:text-right" />
      </div>

      <div className="label mt-16 flex flex-wrap justify-between gap-4 text-fg-muted">
        <span>
          © <CurrentYear /> <span translate="no">{site.name}</span>. {footer.rights}
        </span>
        <a href={`${base}#inicio`} className="transition-colors hover:text-fg">
          {footer.backToTop}
        </a>
      </div>

      {/* Required by the CC BY 4.0 licence of the laptop model (scripts/build-models.mjs). */}
      <p className="label mt-4 text-fg-muted/70">
        Modelo 3D do notebook baseado em{" "}
        <a
          href="https://sketchfab.com/3d-models/macbook-ultra-concept-5e69cb60df5943cb9f45b7285faa179d"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 transition-colors hover:text-fg"
        >
          “MacBook Ultra Concept”
        </a>{" "}
        de{" "}
        <a href="https://sketchfab.com/Ranguel" target="_blank" rel="noreferrer" className="underline underline-offset-2 transition-colors hover:text-fg">
          Ranguel
        </a>
        , licença{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2 transition-colors hover:text-fg">
          CC BY 4.0
        </a>
        .
      </p>

      {/* Wordmark cropped by the bottom edge of the page. */}
      <p
        aria-hidden="true"
        translate="no"
        className="pointer-events-none mt-10 translate-y-[24%] font-display text-[12.7vw] leading-[0.8] font-semibold tracking-[-0.05em] whitespace-nowrap select-none"
      >
        gustavo vinicius
      </p>
    </footer>
  )
}
