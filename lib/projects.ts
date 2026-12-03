export type ConceptStyle = "aurum" | "lumiere" | "brasa" | "velocita" | "fresta" | "solum"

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
    image: { desktop: "/cases/vitor-hugo/hero-1440.jpg", mobile: "/cases/vitor-hugo/hero-390.jpg" },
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
    slug: "aurum-residences",
    name: "Aurum Residences",
    kind: "concept",
    niche: { id: "imobiliario", label: "Imobiliário" },
    tags: ["Alto padrão", "Maquete 3D", "Scroll"],
    summary: "Lançamento imobiliário de alto padrão: preto e dourado, tipografia monumental, o prédio girando no scroll.",
    concept: { style: "aurum", language: "Preto + dourado, tipografia monumental", effect: "Prédio 3D girando no scroll" },
  },
  {
    slug: "clinica-lumiere",
    name: "Clínica Lumière",
    kind: "concept",
    niche: { id: "saude", label: "Saúde" },
    tags: ["Estética", "Editorial", "Liquid"],
    summary: "Clínica de estética premium: clara, calma e editorial, com uma forma líquida suave acompanhando a leitura.",
    concept: { style: "lumiere", language: "Claro, calmo, editorial", effect: "Liquid sculpture suave" },
  },
  {
    slug: "brasa",
    name: "Brasa",
    kind: "concept",
    niche: { id: "gastronomia", label: "Gastronomia" },
    tags: ["Restaurante autoral", "Fotografia", "Editorial"],
    summary: "Restaurante autoral: fotografia em tela cheia e um editorial quente, com o prato crescendo até ocupar a tela.",
    concept: { style: "brasa", language: "Foto em tela cheia, editorial quente", effect: "Media expansion + zoom parallax" },
  },
  {
    slug: "velocita-motors",
    name: "Velocità Motors",
    kind: "concept",
    niche: { id: "automotivo", label: "Automotivo" },
    tags: ["Concessionária", "360°", "Performance"],
    summary: "Concessionária de esportivos: preto puro, uma faixa de cor e o carro girando 360° guiado pelo scroll.",
    concept: { style: "velocita", language: "Preto puro + faixa de acento", effect: "Hero scrub 360° do carro" },
  },
]

/** Featured strip on the home: both cases, then three concepts (brief §8). */
export const featured: Project[] = [
  ...cases,
  ...concepts.filter((c) => ["solum", "clinica-lumiere", "velocita-motors"].includes(c.slug)),
]

export const projectHref = (project: Project) =>
  project.kind === "case" ? `/projetos/${project.slug}` : `/conceitos/${project.slug}`
