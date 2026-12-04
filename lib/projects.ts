export type ConceptStyle = "aurum" | "lumiere" | "brasa" | "velocita" | "fresta" | "solum" | "alva"

export type Project = {
  slug: string
  name: string
  kind: "case" | "concept"
  niche: { id: string; label: string }
  tags: string[]
  summary: string
  url?: string
  /** Screen recordings of the live site (npm run capture:cases): desktop for the laptop, mobile for the phone. */
  media?: { video: string; poster: string; still: string; mobileVideo: string; mobilePoster: string }
  /** Concepts render a typographic placeholder in their own visual language until their pages exist. */
  concept?: { style: ConceptStyle; language: string; effect: string }
  /** The concept has its own site under app/conceitos/<slug>/ instead of the generic project page. */
  ownPage?: boolean
  /** Still screenshot for a real case that has no screen recording yet. */
  image?: { desktop: string; mobile: string }
  /** Real cover image for the concept card (replaces the typographic placeholder). */
  cover?: string
}

export const cases: Project[] = [
  {
    slug: "vesuno",
    name: "Vesuno",
    kind: "case",
    niche: { id: "saude", label: "Saúde" },
    tags: ["SaaS", "Identidade liquid", "Landing de lançamento"],
    summary:
      "Gestão para clínicas odontológicas, com agenda por profissional e secretária de IA no WhatsApp. Lançamento em 11 de dezembro de 2026.",
    url: "https://vesuno.com.br",
    media: {
      video: "/cases/vesuno/scroll-720p.mp4",
      poster: "/cases/vesuno/scroll-poster.jpg",
      still: "/cases/vesuno/hero-1440.jpg",
      mobileVideo: "/cases/vesuno/scroll-mobile.mp4",
      mobilePoster: "/cases/vesuno/scroll-mobile-poster.jpg",
    },
  },
  {
    slug: "karyven",
    name: "Karyven",
    kind: "case",
    niche: { id: "tecnologia", label: "Tecnologia" },
    tags: ["Institucional", "Sistema de labels", "Dashboards"],
    summary:
      "Site institucional de uma empresa de engenharia de software. Tom sóbrio e técnico, com demos de dashboard em dados fictícios.",
    url: "https://karyven.com",
    media: {
      video: "/cases/karyven/scroll-720p.mp4",
      poster: "/cases/karyven/scroll-poster.jpg",
      still: "/cases/karyven/hero-1440.jpg",
      mobileVideo: "/cases/karyven/scroll-mobile.mp4",
      mobilePoster: "/cases/karyven/scroll-mobile-poster.jpg",
    },
  },
  {
    slug: "vitor-hugo",
    name: "Vitor Hugo Magalhães",
    kind: "case",
    niche: { id: "saude", label: "Saúde" },
    tags: ["Odontologia", "Dente 3D", "Antes e depois"],
    summary:
      "Site de um cirurgião-dentista em Goiás: dente em 3D no hero, tratamentos, comparador de antes e depois e agendamento direto pelo WhatsApp.",
    url: "https://vitorhugomagalhaes.vercel.app/",
    media: {
      video: "/cases/vitor-hugo/scroll-720p.mp4",
      poster: "/cases/vitor-hugo/scroll-poster.jpg",
      still: "/cases/vitor-hugo/hero-1440.jpg",
      mobileVideo: "/cases/vitor-hugo/scroll-mobile.mp4",
      mobilePoster: "/cases/vitor-hugo/scroll-mobile-poster.jpg",
    },
  },
]

export const concepts: Project[] = [
  {
    slug: "solum",
    name: "Atelier Solum",
    kind: "concept",
    niche: { id: "arquitetura", label: "Arquitetura" },
    tags: ["Arquitetura", "Fotorrealismo", "Scroll cinematográfico"],
    summary:
      "Escritório de arquitetura: um zoom contínuo da paisagem até dentro da casa, com a vista explodida das camadas no caminho.",
    concept: { style: "solum", language: "Pôr do sol, concreto e cumaru", effect: "Zoom contínuo + vista explodida" },
    ownPage: true,
    media: {
      video: "/cases/solum/scroll-720p.mp4",
      poster: "/cases/solum/scroll-poster.jpg",
      still: "/cases/solum/scroll-poster.jpg",
      mobileVideo: "/cases/solum/scroll-mobile.mp4",
      mobilePoster: "/cases/solum/scroll-mobile-poster.jpg",
    },
    cover: "/concepts/solum/capa.jpg",
  },
  {
    slug: "alva",
    name: "Alva Odontologia",
    kind: "concept",
    niche: { id: "saude", label: "Saúde" },
    tags: ["Odontologia", "Clareamento interativo", "Jornada do paciente"],
    summary:
      "Clínica odontológica premium: a primeira visita contada em etapas, um clareamento que acontece no scroll e agendamento direto pelo WhatsApp.",
    concept: { style: "alva", language: "Pedra clara, verde-oliva e luz natural", effect: "Clareamento em WebGL + jornada em etapas" },
    ownPage: true,
    media: {
      video: "/cases/alva/scroll-720p.mp4",
      poster: "/cases/alva/scroll-poster.jpg",
      still: "/cases/alva/scroll-poster.jpg",
      mobileVideo: "/cases/alva/scroll-mobile.mp4",
      mobilePoster: "/cases/alva/scroll-mobile-poster.jpg",
    },
    cover: "/concepts/alva/capa.jpg",
  },
]

/** Featured strip on the home: the cases, then the concepts. */
export const featured: Project[] = [
  ...cases,
  ...concepts.filter((c) => ["solum", "alva"].includes(c.slug)),
]

export const projectHref = (project: Project) =>
  project.kind === "case" ? `/projetos/${project.slug}` : `/conceitos/${project.slug}`
