/**
 * A prospect demo: one config file per business in lib/demos/data/, served at /p/<slug>.
 * Everything optional falls back to the niche's defaults in lib/demos/themes.ts.
 */
export type Niche = "odonto" | "estetica" | "arquitetura" | "imobiliaria"

export type DemoService = { title: string; description: string }
export type DemoFact = { value: string; label: string }
export type DemoStep = { title: string; text: string }
/** Only real reviews, copied from the business's own Google profile, with the author's first name. */
export type DemoReview = { author: string; text: string }

export type Demo = {
  /** URL segment: lowercase, digits and hyphens. */
  slug: string
  niche: Niche
  /** "novo" = the business has no site; "reestilizacao" = it has one and this is the redesign. */
  mode: "novo" | "reestilizacao"
  /** ISO date the demo was made. */
  createdAt: string
  /** ISO date after which /p/<slug> redirects to the portfolio. Leave out to keep it up. */
  expiresAt?: string
  /** True only for the fictional showcase demos: hides the "made for" line. */
  isShowcase?: boolean

  business: {
    name: string
    /** Short form for the header, when the name is long. */
    shortName?: string
    city: string
    neighborhood?: string
    address?: string
    /** Digits only, with country code: 5511999999999. */
    whatsapp?: string
    phoneDisplay?: string
    instagram?: string
    /** One line per row, e.g. "Seg a sex, 8h às 18h". */
    hours?: string[]
    /** Professional registration shown in the footer (CRO, CAU, CRECI). */
    registration?: string
  }

  hero: { title: string; subtitle: string }
  services?: DemoService[]
  about?: { title: string; text: string; facts?: DemoFact[] }
  steps?: DemoStep[]
  google?: { rating: number; reviews: number }
  reviews?: DemoReview[]
  cta?: { title: string; text: string }

  /** Photos in public/demos/<slug>/ (from the business's own profile), or full https URLs. */
  images?: { hero?: string; about?: string; gallery?: string[] }
}
